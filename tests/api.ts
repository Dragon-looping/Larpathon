import assert from "node:assert/strict";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import test from "node:test";
import { pathToFileURL } from "node:url";
import ts from "typescript";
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

test("POST /api/run returns 200 with security headers and hides sensitive data on success", async () => {
  const { req, res, getStatus, getBody, getHeaders } = makeMockReqRes({
    goal: "Learn Python",
  });
  req.headers["x-vercel-forwarded-for"] = "203.0.113.10";
  const store = new Map();

  await run(req, res, {
    env: { GEMINI_API_KEY_1: "super-secret-gemini-key" },
    rateLimitStore: store,
    fetchImpl: async () => geminiOk(),
  });

  assert.equal(getStatus(), 200);
  assert.equal(getHeaders().get("cache-control"), "no-store");
  assert.equal(getHeaders().get("x-content-type-options"), "nosniff");
  assert.equal(getHeaders().get("content-type"), "application/json");
  assert.ok(valid(JSON.parse(getBody())));
  assert.ok(!getBody().includes("super-secret-gemini-key"));
});

test("in-memory fallback rate limiter blocks repeated abuse with 429 and resets after window", async () => {
  let nowMs = 1_000_000;
  let geminiCalls = 0;
  const store = new Map();
  const fetchImpl: typeof fetch = async () => {
    geminiCalls++;
    return geminiOk();
  };

  for (let i = 0; i < 3; i++) {
    const { req, res, getStatus, getHeaders } = makeMockReqRes({
      goal: "Ship feature",
    });
    req.headers["x-real-ip"] = "198.51.100.77";
    await run(req, res, {
      env: { GEMINI_API_KEY_1: "k1" },
      fetchImpl,
      rateLimitStore: store,
      rateLimitMax: 2,
      rateLimitWindowSec: 60,
      now: () => nowMs,
    });
    if (i < 2) {
      assert.equal(getStatus(), 200);
    } else {
      assert.equal(getStatus(), 429);
      assert.ok(Number(getHeaders().get("retry-after")) >= 1);
    }
  }
  assert.equal(geminiCalls, 2);

  nowMs += 61_000;
  const { req, res, getStatus } = makeMockReqRes({ goal: "Ship feature" });
  req.headers["x-real-ip"] = "198.51.100.77";
  await run(req, res, {
    env: { GEMINI_API_KEY_1: "k1" },
    fetchImpl,
    rateLimitStore: store,
    rateLimitMax: 2,
    rateLimitWindowSec: 60,
    now: () => nowMs,
  });
  assert.equal(getStatus(), 200);
});

test("distributed Upstash Redis rate limiter enforces limit across instances without calling Gemini", async () => {
  let redisCount = 0;
  let geminiCalls = 0;
  const seenAuth: string[] = [];

  const fetchImpl: typeof fetch = async (url, init) => {
    const target = String(url);
    if (target.includes("redis.example.com/pipeline")) {
      const headers = init?.headers as Record<string, string>;
      seenAuth.push(headers.Authorization);
      redisCount += 1;
      return new Response(
        JSON.stringify([{ result: redisCount }, { result: 1 }, { result: 45 }]),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }
    geminiCalls++;
    return geminiOk();
  };

  for (let i = 0; i < 3; i++) {
    const { req, res, getStatus, getBody, getHeaders } = makeMockReqRes({
      goal: "Build startup",
    });
    req.headers["x-vercel-forwarded-for"] = "192.0.2.55";
    await run(req, res, {
      env: {
        GEMINI_API_KEY_1: "k1",
        UPSTASH_REDIS_REST_URL: "https://redis.example.com",
        UPSTASH_REDIS_REST_TOKEN: "redis-secret-token",
        RATE_LIMIT_MAX: "2",
        RATE_LIMIT_WINDOW_SEC: "60",
      },
      fetchImpl,
      rateLimitStore: new Map(),
    });
    if (i < 2) {
      assert.equal(getStatus(), 200);
    } else {
      assert.equal(getStatus(), 429);
      assert.equal(getHeaders().get("retry-after"), "45");
      assert.equal(getBody(), "");
      assert.ok(!getBody().includes("redis-secret-token"));
    }
  }
  assert.equal(geminiCalls, 2);
  assert.equal(seenAuth.length, 3);
  assert.ok(seenAuth.every((a) => a === "Bearer redis-secret-token"));
});

test("oversized bodies (streaming, pre-parsed req.body, and Content-Length) return 413 cleanly", async () => {
  let geminiCalls = 0;
  const fetchImpl: typeof fetch = async () => {
    geminiCalls++;
    return geminiOk();
  };
  const env = { GEMINI_API_KEY_1: "k1" };

  // 1. Streaming body over 2048 bytes
  const bigRaw = JSON.stringify({ goal: "Valid goal", pad: "a".repeat(2100) });
  const streamCase = makeMockReqRes(bigRaw);
  await run(streamCase.req, streamCase.res, { env, fetchImpl, rateLimitStore: new Map() });
  assert.equal(streamCase.getStatus(), 413);
  assert.equal(streamCase.getBody(), "");

  // 2. Pre-parsed object req.body over 2048 bytes (Vercel Node serverless behavior)
  const preObjCase = makeMockReqRes("");
  preObjCase.req.body = { goal: "Valid goal", extra: "b".repeat(2100) };
  await run(preObjCase.req, preObjCase.res, { env, fetchImpl, rateLimitStore: new Map() });
  assert.equal(preObjCase.getStatus(), 413);

  // 3. Pre-populated string req.body over 2048 bytes
  const preStrCase = makeMockReqRes("");
  preStrCase.req.body = bigRaw;
  await run(preStrCase.req, preStrCase.res, { env, fetchImpl, rateLimitStore: new Map() });
  assert.equal(preStrCase.getStatus(), 413);

  // 4. Declared Content-Length over limit
  const clCase = makeMockReqRes({ goal: "Valid goal" });
  clCase.req.headers["content-length"] = "5000";
  await run(clCase.req, clCase.res, { env, fetchImpl, rateLimitStore: new Map() });
  assert.equal(clCase.getStatus(), 413);

  assert.equal(geminiCalls, 0);
});

test("stalled body stream times out with 408 and malformed requests return 400 with empty body", async () => {
  const stalled = new Readable({ read() {} }) as unknown as IncomingMessage;
  stalled.method = "POST";
  stalled.headers = { "content-type": "application/json" };
  const timeoutRes = makeMockReqRes("").res;
  let statusCode = 200;
  Object.defineProperty(timeoutRes, "statusCode", {
    get: () => statusCode,
    set: (v: number) => {
      statusCode = v;
    },
  });

  await run(stalled, timeoutRes, {
    env: { GEMINI_API_KEY_1: "k1" },
    bodyTimeoutMs: 40,
    rateLimitStore: new Map(),
  });
  assert.equal(statusCode, 408);

  // Wrong method, content-type prefix attack, and non-object JSON payload
  for (const [method, ct, body] of [
    ["GET", "application/json", { goal: "hi" }],
    ["POST", "application/json-evil", { goal: "hi" }],
    ["POST", "application/json", ["not", "an", "object"]],
  ] as const) {
    const c = makeMockReqRes(body, method, ct);
    await run(c.req, c.res, { env: { GEMINI_API_KEY_1: "k1" }, rateLimitStore: new Map() });
    assert.equal(c.getStatus(), 400);
    assert.equal(c.getBody(), "");
  }
});

test("API module has no .ts cross-directory imports and runs compiled without src/", async () => {
  const apiSrc = readFileSync("api/run.ts", "utf8");
  assert.ok(
    !/from\s+["'][^"']*\.tsx?["']/.test(apiSrc),
    "api/run.ts must not import .ts/.tsx specifiers that break compiled Vercel ESM runtime",
  );
  assert.ok(
    !/from\s+["']\.\.\/src\//.test(apiSrc),
    "api/run.ts must not import outside api/ across unbundled serverless boundaries",
  );

  const stageRoot = mkdtempSync(join(tmpdir(), "touchgrass-vercel-sim-"));
  try {
    const apiDir = join(stageRoot, "api");
    mkdirSync(apiDir, { recursive: true });
    writeFileSync(
      join(stageRoot, "package.json"),
      JSON.stringify({ type: "module" }),
    );
    copyFileSync("api/_content.mjs", join(apiDir, "_content.mjs"));

    const compiled = ts.transpileModule(apiSrc, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      },
    });
    const runJsPath = join(apiDir, "run.js");
    writeFileSync(runJsPath, compiled.outputText);

    const mod = (await import(pathToFileURL(runJsPath).href)) as {
      default: typeof run;
    };
    const { req, res, getStatus, getBody } = makeMockReqRes({
      goal: "Verify Vercel ESM resolution",
    });
    await mod.default(req, res, {
      env: { GEMINI_API_KEY_1: "k1" },
      rateLimitStore: new Map(),
      fetchImpl: async () => geminiOk(),
    });
    assert.equal(getStatus(), 200);
    assert.ok(valid(JSON.parse(getBody())));
  } finally {
    rmSync(stageRoot, { recursive: true, force: true });
  }
});
