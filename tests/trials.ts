import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { roster } from "../src/roster.ts";
import {
  applyTrialRound,
  COMBAT_BALANCE,
  createTrialState,
  evaluateAnswer,
  normalizeAnswer,
  scoreToTier,
} from "../src/trials/evaluator.ts";
import {
  questionBanks,
  selectTrialQuestions,
} from "../src/trials/questions.ts";

test("all four character question banks have at least 4 distinct progressive questions", () => {
  for (const f of roster) {
    const bank = questionBanks[f.id];
    assert.ok(bank.length >= 4, `${f.name} should have >= 4 questions`);
    const ids = new Set(bank.map((q) => q.id));
    assert.equal(ids.size, bank.length, `${f.name} has duplicate question IDs`);
  }
});

test("selectTrialQuestions returns 4 progressive non-repeating questions", () => {
  for (const f of roster) {
    const picked = selectTrialQuestions(f.id);
    assert.equal(picked.length, 4);
    assert.deepEqual(
      picked.map((q) => q.difficulty),
      ["easy", "moderate", "difficult", "final"],
    );
    assert.equal(new Set(picked.map((q) => q.id)).size, 4);
  }
});

test("answer normalization handles casing, whitespace, and punctuation", () => {
  assert.equal(
    normalizeAnswer("  Use a   HASH-MAP,  and   subtract!  "),
    "use a hash map and subtract",
  );
  assert.equal(normalizeAnswer("O(1)   time..."), "o 1 time");
});

test("synonym handling and alternative valid answers score highly", () => {
  const prodQuestion = questionBanks.falcon.find(
    (q) => q.id === "son-final-1",
  )!;
  const alt1 = evaluateAnswer(
    "First check the logs and stack trace in Sentry, roll back the bad deploy to mitigate, reproduce the root cause, and test a fix before redeploying.",
    prodQuestion.rubric,
  );
  const alt2 = evaluateAnswer(
    "Inspect error monitoring console logs, revert to the previous version, isolate the bug to find the root cause, and verify on staging before deploy.",
    prodQuestion.rubric,
  );
  assert.equal(alt1.tier, "EXCELLENT");
  assert.equal(alt2.tier, "EXCELLENT");
  assert.ok(alt1.score >= 80 && alt2.score >= 80);
});

test("scoring tiers map to exact boundaries and damage values", () => {
  assert.equal(scoreToTier(0), "BAD");
  assert.equal(scoreToTier(24), "BAD");
  assert.equal(scoreToTier(25), "AVERAGE");
  assert.equal(scoreToTier(49), "AVERAGE");
  assert.equal(scoreToTier(50), "GOOD");
  assert.equal(scoreToTier(79), "GOOD");
  assert.equal(scoreToTier(80), "EXCELLENT");
  assert.equal(scoreToTier(100), "EXCELLENT");

  assert.equal(COMBAT_BALANCE.tiers.BAD.bossDamage, 0);
  assert.equal(COMBAT_BALANCE.tiers.BAD.playerDamage, 35);
  assert.equal(COMBAT_BALANCE.tiers.AVERAGE.bossDamage, 30);
  assert.equal(COMBAT_BALANCE.tiers.AVERAGE.playerDamage, 20);
  assert.equal(COMBAT_BALANCE.tiers.GOOD.bossDamage, 65);
  assert.equal(COMBAT_BALANCE.tiers.GOOD.playerDamage, 10);
  assert.equal(COMBAT_BALANCE.tiers.EXCELLENT.bossDamage, 100);
  assert.equal(COMBAT_BALANCE.tiers.EXCELLENT.playerDamage, 0);
});

test("empty answers and keyword stuffing are penalized", () => {
  const q = questionBanks.shang[0];
  const empty = evaluateAnswer("   \n\t  ", q.rubric);
  assert.equal(empty.score, 0);
  assert.equal(empty.tier, "BAD");
  assert.equal(empty.playerDamage, 35);

  const stuffed = evaluateAnswer(
    "hashmap hashmap hashmap complement complement complement iterate iterate",
    q.rubric,
  );
  assert.ok(stuffed.stuffed, "Repetitive keyword stuffing should be flagged");
  assert.ok(
    stuffed.score < 50,
    `Stuffed answer should not reach GOOD/EXCELLENT (got ${stuffed.score})`,
  );
});

test("evaluation is strictly deterministic across repeated calls", () => {
  const q = questionBanks.iron[0];
  const ans =
    "Set rate limits and a token budget cap, add a max iterations stop condition to break the loop, and rotate the key.";
  const first = evaluateAnswer(ans, q.rubric);
  for (let i = 0; i < 5; i++) {
    assert.deepEqual(evaluateAnswer(ans, q.rubric), first);
  }
});

test("player death triggers defeat after three BAD answers", () => {
  const qs = selectTrialQuestions("thor", () => 0);
  let state = createTrialState();
  assert.equal(state.playerHp, 100);
  assert.equal(state.bossHp, 250);

  for (let i = 0; i < 3; i++) {
    state = applyTrialRound(state, qs[i], "i have no idea");
  }
  assert.equal(state.status, "defeat");
  assert.equal(state.defeatReason, "ko");
  assert.equal(state.playerHp, 0);
});

test("boss death triggers victory after three EXCELLENT answers", () => {
  const qs = selectTrialQuestions("shang", () => 0);
  const excellentAnswers = [
    "Use a hash map to store seen values, compute the complement target minus current, and check in a single pass.",
    "Use two pointers moving at fast and slow speeds (one step vs two steps); if they collide there is a cycle in O(1) space.",
    "Convert recursion to an iterative loop using an explicit stack on the heap so the call stack never overflows.",
  ];
  let state = createTrialState();
  for (let i = 0; i < 3; i++) {
    state = applyTrialRound(state, qs[i], excellentAnswers[i]);
  }
  assert.equal(state.status, "victory");
  assert.equal(state.bossHp, 0);
  assert.equal(state.playerHp, 100);
});

test("surviving four rounds with Doctor Goon still alive triggers final attack defeat", () => {
  const qs = selectTrialQuestions("falcon", () => 0);
  let state = createTrialState();
  // Four AVERAGE answers: 4 * 30 = 120 boss dmg (130 HP left), 4 * 20 = 80 player dmg (20 HP left)
  const avgAnswers = [
    "Use display flex with a parent container to position it properly.",
    "Use React profiler to inspect why the component keeps re-rendering.",
    "Check the network tab in devtools to see why assets return 404.",
    "Check the error logs and monitoring to see what is crashing.",
  ];
  for (let i = 0; i < 4; i++) {
    state = applyTrialRound(state, qs[i], avgAnswers[i]);
  }
  assert.equal(state.round, 4);
  assert.equal(state.status, "defeat");
  assert.equal(state.defeatReason, "final_attack");
  assert.ok(state.bossHp > 0 && state.bossHp < 250);
  assert.equal(state.playerHp, 0);
});

test("trials module and WorldTree integration work offline without Gemini or network", () => {
  const evaluatorSrc = readFileSync("src/trials/evaluator.ts", "utf8");
  const questionsSrc = readFileSync("src/trials/questions.ts", "utf8");
  const battleSrc = readFileSync("src/trials/TrialBattle.tsx", "utf8");
  const endingSrc = readFileSync("src/trials/VictoryEnding.tsx", "utf8");
  const gameSrc = readFileSync("src/Game.tsx", "utf8");

  for (const src of [evaluatorSrc, questionsSrc, battleSrc, endingSrc]) {
    assert.ok(!src.includes("fetch("), "Trials must not make network calls");
    assert.ok(!src.includes("gemini"), "Trials must not depend on Gemini");
  }
  assert.ok(battleSrc.includes("Hell answers to me."));
  assert.ok(battleSrc.includes("Your people are living stolen lives."));
  assert.ok(battleSrc.includes("Doomsday"));
  assert.ok(
    battleSrc.includes("IMPOSSIBLE... YOU WERE SUPPOSED TO BE USELESS."),
  );
  assert.ok(battleSrc.includes('"TOUCH GRASS."'));
  assert.ok(!battleSrc.includes("RETRY THE FOUR TRIALS"));
  assert.ok(endingSrc.includes("THE WORLD TREE LIVES."));
  assert.ok(endingSrc.includes('FINAL_TITLE = "MIDLARP"'));
  assert.ok(endingSrc.includes("EXIT GAME"));
  assert.ok(endingSrc.includes("You can close this tab now."));
  assert.ok(
    endingSrc.includes("You don't have to live like this forever.") &&
      endingSrc.includes("People will tell you that you should be doing something else.") &&
      endingSrc.includes("But you don't have to listen to every voice around you.") &&
      endingSrc.includes("Stop getting distracted. Stop waiting for the perfect moment.") &&
      endingSrc.includes("Start focusing on your work.") &&
      endingSrc.includes("Build something. Learn something. Fail. Try again.") &&
      endingSrc.includes("You don't need to prove yourself to everyone.") &&
      endingSrc.includes("Just keep showing up. Keep working. Keep creating.") &&
      endingSrc.includes("Eventually, you'll make something meaningful."),
  );
  assert.ok(gameSrc.includes('set(help ? "taking" : "trial")'));
  assert.ok(gameSrc.includes('localStorage.removeItem("touchgrass.fighter")'));
});

test("distinct rubric keyword dumps cannot earn EXCELLENT in any bank", () => {
  for (const question of Object.values(questionBanks).flat()) {
    const { rubric } = question;
    const dump = rubric.concepts.flatMap(c => c.terms).join(", ");
    assert.notEqual(evaluateAnswer(dump, rubric).tier, "EXCELLENT", question.id);
    const list = rubric.concepts.map(c => c.terms[0]).join(" and ");
    const padded = "I would start by considering " + list + " for this particular problem";
    assert.notEqual(evaluateAnswer(padded, rubric).tier, "EXCELLENT", question.id);
  }
});

test("rounding alone does not also earn credit for a billing fix", () => {
  const result = evaluateAnswer(
    "Floating point rounding causes this issue in billing",
    questionBanks.thor[0].rubric,
  );
  assert.equal(result.matchedConcepts.length, 1);
});

test("warning against a force push does not incur the force push penalty", () => {
  const rubric = questionBanks.thor[1].rubric;
  const base = "Use git revert on a branch and test the fix. ";
  assert.equal(evaluateAnswer(base + "Avoid force push main", rubric).score, 100);
  assert.equal(evaluateAnswer(base + "Force push main", rubric).score, 70);
});
