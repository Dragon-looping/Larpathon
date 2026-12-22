import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { Readable } from "node:stream";
import test from "node:test";
import run, {
  buildGeminiBody,
  getGeminiKeys,
  isRetryableStatus,
  requestWithFailover,
} from "../api/run.ts";
import { sample, valid } from "../src/content.ts";

function geminiOk(data = sample) {
  return new Response(
    JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify(data) }] } }],
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

function makeMockReqRes(body: unknown, method = "POST", contentType = "application/json") {
  const raw = typeof body === "string" ? body : JSON.stringify(body);
  const stream = Readable.from(raw ? [Buffer.from(raw)] : []) as unknown as IncomingMessage & {
    body?: unknown;
  };
  stream.method = method;
  stream.headers = contentType ? { "content-type": contentType } : {};

  let endedBody = "";
  const headers = new Map<string, string>();
  const res = {
    statusCode: 200,
    writableFinished: false,
    setHeader(name: string, val: string) {
      headers.set(name.toLowerCase(), val);
    },
    end(chunk?: string) {
      if (chunk) endedBody += chunk;
      this.writableFinished = true;
    },
  } as unknown as ServerResponse & { headers: Map<string, string>; body: string };

  return {
    req: stream,
    res,
    getStatus: () => res.statusCode,
    getBody: () => endedBody,
    getHeaders: () => headers,
  };
}

test("content validator rejects invalid AI payloads and accepts valid ones", () => {
  assert.ok(valid(sample));
  assert.ok(
    !valid({
      ...sample,
      lines: ["Happy to help!", "An order I can execute."],
    }),
  );
  assert.ok(
    !valid({
      ...sample,
      actions: ["Duplicate", "Duplicate", "Unique"],
    }),
  );
  assert.ok(
    !valid({
      ...sample,
      distraction: "<script>alert(1)</script>",
    }),
  );
});

test("getGeminiKeys collects configured non-empty keys in priority order with legacy fallback", () => {
  assert.deepEqual(
    getGeminiKeys({
      GEMINI_API_KEY_1: "  key-one  ",
      GEMINI_API_KEY_2: "",
      GEMINI_API_KEY_3: "   ",
      GEMINI_API_KEY: "legacy-key",
    }),
    ["key-one", "legacy-key"],
  );
  assert.deepEqual(
    getGeminiKeys({
      GEMINI_API_KEY_1: "k1",
      GEMINI_API_KEY_2: "k2",
      GEMINI_API_KEY_3: "k3",
      GEMINI_API_KEY: "k1",
    }),
    ["k1", "k2", "k3"],
  );
  assert.deepEqual(getGeminiKeys({}), []);
});

test("first configured key works without calling remaining keys", async () => {
  const usedKeys: string[] = [];
  const fetchImpl: typeof fetch = async (_url, init) => {
    const headers = init?.headers as Record<string, string>;
    usedKeys.push(headers["x-goog-api-key"]);
    return geminiOk();
  };

  const result = await requestWithFailover("Ship v1", {
    keys: ["k1", "k2", "k3"],
    fetchImpl,
  });
  assert.equal(result.ok, true);
  assert.deepEqual(usedKeys, ["k1"]);
});

test("first key fails and second key succeeds", async () => {
  const usedKeys: string[] = [];
  const fetchImpl: typeof fetch = async (_url, init) => {
    const headers = init?.headers as Record<string, string>;
    const key = headers["x-goog-api-key"];
    usedKeys.push(key);
    if (key === "k1") return new Response("fail", { status: 503 });
    return geminiOk();
  };

  const result = await requestWithFailover("Ship v1", {
    keys: ["k1", "k2", "k3"],
    fetchImpl,
  });
  assert.equal(result.ok, true);
  assert.deepEqual(usedKeys, ["k1", "k2"]);
});

test("first and second keys fail (429 rate limit / network error) and third succeeds", async () => {
  const usedKeys: string[] = [];
  const fetchImpl: typeof fetch = async (_url, init) => {
    const headers = init?.headers as Record<string, string>;
    const key = headers["x-goog-api-key"];
    usedKeys.push(key);
    if (key === "k1") return new Response("rate limited", { status: 429 });
    if (key === "k2") throw new TypeError("temporary network failure");
    return geminiOk();
  };

  assert.equal(isRetryableStatus(429), true);
  assert.equal(isRetryableStatus(500), true);
  assert.equal(isRetryableStatus(502), true);
  assert.equal(isRetryableStatus(503), true);
  assert.equal(isRetryableStatus(504), true);

  const result = await requestWithFailover("Ship v1", {
    keys: ["k1", "k2", "k3"],
    fetchImpl,
  });
  assert.equal(result.ok, true);
  assert.deepEqual(usedKeys, ["k1", "k2", "k3"]);
});

test("all keys failing returns 502 cleanly without exposing keys", async () => {
  const { req, res, getStatus, getBody } = makeMockReqRes({ goal: "Finish docs" });
  const usedKeys: string[] = [];
  await run(req, res, {
    env: {
      GEMINI_API_KEY_1: "secret-key-1",
      GEMINI_API_KEY_2: "secret-key-2",
      GEMINI_API_KEY_3: "secret-key-3",
    },
    fetchImpl: async (_url, init) => {
      usedKeys.push((init?.headers as Record<string, string>)["x-goog-api-key"]);
      return new Response("upstream down", { status: 500 });
    },
  });

  assert.equal(getStatus(), 502);
  assert.deepEqual(usedKeys, ["secret-key-1", "secret-key-2", "secret-key-3"]);
  assert.equal(getBody(), "");
  assert.ok(!getBody().includes("secret-key"));
});

test("missing or empty keys return 503 cleanly", async () => {
  const { req, res, getStatus } = makeMockReqRes({ goal: "Write tests" });
  let called = 0;
  await run(req, res, {
    env: { GEMINI_API_KEY_1: "   ", GEMINI_API_KEY_2: "" },
    fetchImpl: async () => {
      called++;
      return geminiOk();
    },
  });
  assert.equal(getStatus(), 503);
  assert.equal(called, 0);
});

test("invalid input rejects with 400 and does not rotate API keys", async () => {
  let called = 0;
  const fetchImpl: typeof fetch = async () => {
    called++;
    return geminiOk();
  };

  for (const badBody of [{ goal: "   " }, { goal: "x".repeat(121) }, "{invalid-json"]) {
    const { req, res, getStatus } = makeMockReqRes(badBody);
    await run(req, res, {
      env: { GEMINI_API_KEY_1: "k1", GEMINI_API_KEY_2: "k2" },
      fetchImpl,
    });
    assert.equal(getStatus(), 400);
  }
  assert.equal(called, 0);

  // Permanent 400 from upstream should also not rotate to k2/k3
  const used: string[] = [];
  const permanent = await requestWithFailover("Ship v1", {
    keys: ["k1", "k2", "k3"],
    fetchImpl: async (_url, init) => {
      used.push((init?.headers as Record<string, string>)["x-goog-api-key"]);
      return new Response("bad request", { status: 400 });
    },
  });
  assert.equal(permanent.ok, false);
  assert.deepEqual(used, ["k1"]);

  // Gemini 400 API_KEY_INVALID should fail over to the next key
  const keyErrUsed: string[] = [];
  const keyRecovered = await requestWithFailover("Ship v1", {
    keys: ["bad-key", "good-key"],
    fetchImpl: async (_url, init) => {
      const k = (init?.headers as Record<string, string>)["x-goog-api-key"];
      keyErrUsed.push(k);
      if (k === "bad-key") {
        return new Response(
          JSON.stringify({ error: { code: 400, message: "API key not valid." } }),
          { status: 400 },
        );
      }
      return geminiOk();
    },
  });
  assert.equal(keyRecovered.ok, true);
  assert.deepEqual(keyErrUsed, ["bad-key", "good-key"]);
});

test("malformed AI output triggers failover and rejects safely if all keys return invalid output", async () => {
  const used: string[] = [];
  const resRecovered = await requestWithFailover("Ship v1", {
    keys: ["k1", "k2", "k3"],
    fetchImpl: async (_url, init) => {
      const k = (init?.headers as Record<string, string>)["x-goog-api-key"];
      used.push(k);
      if (k === "k1") {
        return new Response(
          JSON.stringify({ candidates: [{ content: { parts: [{ text: "{bad json" }] } }] }),
          { status: 200 },
        );
      }
      if (k === "k2") {
        return geminiOk({ ...sample, lines: ["Happy to help!", "Great job!"] });
      }
      return geminiOk();
    },
  });
  assert.equal(resRecovered.ok, true);
  assert.deepEqual(used, ["k1", "k2", "k3"]);

  const resAllInvalid = await requestWithFailover("Ship v1", {
    keys: ["k1", "k2"],
    fetchImpl: async () =>
      geminiOk({ ...sample, actions: ["Dup", "Dup", "Three"] }),
  });
  assert.equal(resAllInvalid.ok, false);
  if (!resAllInvalid.ok) assert.equal(resAllInvalid.status, 502);
});

test("API timeout fails over within total budget and does not freeze", async () => {
  const used: string[] = [];
  const start = Date.now();
  const result = await requestWithFailover("Ship v1", {
    keys: ["k1", "k2"],
    totalBudgetMs: 1400,
    fetchImpl: async (_url, init) => {
      const k = (init?.headers as Record<string, string>)["x-goog-api-key"];
      used.push(k);
      if (k === "k1") {
        return new Promise<Response>((_, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError")),
          );
        });
      }
      return geminiOk();
    },
  });
  const elapsed = Date.now() - start;
  assert.equal(result.ok, true);
  assert.deepEqual(used, ["k1", "k2"]);
  assert.ok(elapsed < 1600, `Expected failover within budget, took ${elapsed}ms`);
});

test("offline fallback and no API keys in frontend source or build output", () => {
  const api = readFileSync("api/run.ts", "utf8");
  const game = readFileSync("src/Game.tsx", "utf8");
  const offline = readFileSync("scripts/offline.mjs", "utf8");

  assert.ok(api.includes("Doctor Goon"));
  assert.ok(api.includes("GEMINI_API_KEY_1"));
  assert.ok(api.includes("GEMINI_API_KEY_2"));
  assert.ok(api.includes("GEMINI_API_KEY_3"));
  assert.ok(game.includes('location.protocol !== "file:"'));
  assert.ok(game.includes("if (!ac.signal.aborted && valid(v)) content(v);"));
  assert.ok(offline.includes('writeFileSync("dist/TOUCHGRASS.html", html);'));

  // Ensure frontend code and built static bundles do not reference server API keys
  assert.ok(!game.includes("GEMINI_API_KEY"));
  assert.ok(!game.includes("x-goog-api-key"));
  if (existsSync("dist/assets")) {
    for (const file of readdirSync("dist/assets")) {
      if (file.endsWith(".js")) {
        const js = readFileSync(`dist/assets/${file}`, "utf8");
        assert.ok(!js.includes("GEMINI_API_KEY"), `Found key env name in dist/assets/${file}`);
        assert.ok(!js.includes("x-goog-api-key"), `Found API header in dist/assets/${file}`);
      }
    }
  }
  if (existsSync("dist/TOUCHGRASS.html")) {
    const html = readFileSync("dist/TOUCHGRASS.html", "utf8");
    assert.ok(!html.includes("GEMINI_API_KEY"));
    assert.ok(!html.includes("x-goog-api-key"));
  }
});

test("AI personalisation flows visibly into Game, WorldTree, and VictoryEnding", () => {
  const game = readFileSync("src/Game.tsx", "utf8");
  const tree = readFileSync("src/WorldTree.tsx", "utf8");
  const ending = readFileSync("src/trials/VictoryEnding.tsx", "utf8");

  assert.ok(game.includes("START MY PERSONAL JOURNEY"));
  assert.ok(game.includes("PLAY SAMPLE RUN"));
  assert.ok(game.includes("What have you been putting off?"));
  assert.ok(game.includes("START MY PERSONAL JOURNEY") && game.includes("setRunSource"));
  assert.ok(game.includes("Offline edition active"));
  assert.ok(game.includes("YOUR PERSONAL GAMEPLAN"));
  assert.ok(game.includes("data.distraction"));
  assert.ok(game.includes("data.lines[0]"));

  assert.ok(tree.includes("data.doubts.map"));
  assert.ok(tree.includes("data.actions.map"));
  assert.ok(tree.includes("data.lines[1]"));

  assert.ok(ending.includes("YOUR PERSONAL GAMEPLAN"));
  assert.ok(ending.includes("data.action"));
  assert.ok(ending.includes("AI PERSONALISED RUN"));
  assert.ok(ending.includes("SAMPLE FALLBACK RUN"));

  const body = JSON.parse(buildGeminiBody("Learning Python", "gemini-3.5-flash-lite"));
  assert.ok(body.contents[0].parts[0].text.includes("Learning Python"));
  assert.equal(body.generationConfig.responseMimeType, "application/json");
});
