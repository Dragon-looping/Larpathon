export type Difficulty = "easy" | "moderate" | "difficult" | "final";

export type Tier = "BAD" | "AVERAGE" | "GOOD" | "EXCELLENT";

export interface RubricConcept {
  label: string;
  terms: string[];
  weight: number;
  isReasoning?: boolean;
}

export interface Misconception {
  label: string;
  terms: string[];
  penalty: number;
}

export interface QuestionRubric {
  concepts: RubricConcept[];
  misconceptions?: Misconception[];
  minWordsForReasoning?: number;
}

export interface TrialQuestion {
  id: string;
  difficulty: Difficulty;
  prompt: string;
  rubric: QuestionRubric;
}

export interface TierConfig {
  minScore: number;
  bossDamage: number;
  playerDamage: number;
}

export const COMBAT_BALANCE = {
  playerMaxHp: 100,
  bossMaxHp: 250,
  totalRounds: 4,
  tiers: {
    EXCELLENT: { minScore: 80, bossDamage: 100, playerDamage: 0 },
    GOOD: { minScore: 50, bossDamage: 65, playerDamage: 10 },
    AVERAGE: { minScore: 25, bossDamage: 30, playerDamage: 20 },
    BAD: { minScore: 0, bossDamage: 0, playerDamage: 35 },
  } satisfies Record<Tier, TierConfig>,
} as const;

export interface EvaluationResult {
  score: number;
  tier: Tier;
  bossDamage: number;
  playerDamage: number;
  matchedConcepts: string[];
  missingConcepts: string[];
  feedback: string;
  stuffed: boolean;
}

const STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "but",
  "by",
  "for",
  "from",
  "if",
  "in",
  "into",
  "is",
  "it",
  "of",
  "on",
  "or",
  "so",
  "that",
  "the",
  "their",
  "then",
  "there",
  "they",
  "this",
  "to",
  "use",
  "using",
  "we",
  "with",
  "you",
  "your",
]);

// These can frame a list without explaining how its items relate.
const LIST_FILLER = new Set(
  "i we would could should start by considering consider think about suggest recommend my answer is the a an and or plus also for this particular problem question solution task".split(" "),
);

export function normalizeAnswer(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9+#.\s/-]/g, " ")
    .replace(/[./-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      dp[j] =
        a[i - 1] === b[j - 1]
          ? prev
          : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = temp;
    }
  }
  return dp[b.length];
}

function tokenMatches(token: string, target: string): boolean {
  if (token === target) return true;
  if (target.length >= 5 && editDistance(token, target) <= 1) return true;
  if (target.length >= 8 && editDistance(token, target) <= 2) return true;
  return false;
}

function matchesTerm(tokens: string[], term: string, misconception = false): boolean {
  const normTerm = normalizeAnswer(term);
  if (!normTerm) return false;
  const termWords = normTerm.split(" ");
  for (let i = 0; i <= tokens.length - termWords.length; i++) {
    // A warning against a bad approach is not a recommendation.
    if (misconception && /\b(?:avoid|never|dont|do not|without|instead of|rather than)(?: a| the)?$/.test(
      tokens.slice(Math.max(0, i - 3), i).join(" "),
    )) continue;
    let all = true;
    for (let j = 0; j < termWords.length; j++) {
      if (!tokenMatches(tokens[i + j], termWords[j])) {
        all = false;
        break;
      }
    }
    if (all) return true;
  }
  return false;
}

export function scoreToTier(score: number): Tier {
  if (score >= COMBAT_BALANCE.tiers.EXCELLENT.minScore) return "EXCELLENT";
  if (score >= COMBAT_BALANCE.tiers.GOOD.minScore) return "GOOD";
  if (score >= COMBAT_BALANCE.tiers.AVERAGE.minScore) return "AVERAGE";
  return "BAD";
}

export function evaluateAnswer(
  answer: string,
  rubric: QuestionRubric,
): EvaluationResult {
  const normalized = normalizeAnswer(answer);
  if (!normalized) {
    return {
      score: 0,
      tier: "BAD",
      bossDamage: COMBAT_BALANCE.tiers.BAD.bossDamage,
      playerDamage: COMBAT_BALANCE.tiers.BAD.playerDamage,
      matchedConcepts: [],
      missingConcepts: rubric.concepts.map((c) => c.label),
      feedback: "Empty response. Provide a concrete explanation.",
      stuffed: false,
    };
  }

  const tokens = normalized.split(" ").filter(Boolean);
  const substantive = tokens.filter((t) => !STOPWORDS.has(t));
  const uniqueSubstantive = new Set(substantive);
  const repetitionRatio =
    substantive.length > 0 ? uniqueSubstantive.size / substantive.length : 0;

  let earnedWeight = 0;
  let totalWeight = 0;
  const matchedConcepts: string[] = [];
  const missingConcepts: string[] = [];

  for (const concept of rubric.concepts) {
    totalWeight += concept.weight;
    const hit = concept.terms.some((term) =>
      matchesTerm(tokens, term),
    );
    if (hit) {
      earnedWeight += concept.weight;
      matchedConcepts.push(concept.label);
    } else {
      missingConcepts.push(concept.label);
    }
  }

  let penalty = 0;
  const hitMisconceptions: string[] = [];
  for (const m of rubric.misconceptions ?? []) {
    if (m.terms.some((term) => matchesTerm(tokens, term, true))) {
      penalty += m.penalty;
      hitMisconceptions.push(m.label);
    }
  }

  let rawScore = totalWeight > 0 ? (earnedWeight / totalWeight) * 100 : 0;

  // Safeguard against keyword stuffing:
  // 1) Heavy repetition of the same buzzwords
  // 2) Short, fragmented keyword lists lacking reasoning/explanation
  const minWords = rubric.minWordsForReasoning ?? 6;
  const hasConnectiveOrVerb =
    tokens.length >= minWords &&
    (substantive.length >= 4 || uniqueSubstantive.size >= 4);
  // Long lists of distinct synonyms evade the repetition check.
  const rubricWords = new Set(rubric.concepts.flatMap((concept) =>
    concept.terms.flatMap((term) => normalizeAnswer(term).split(" ")),
  ));
  const stuffed =
    (matchedConcepts.length >= 2 &&
      tokens.every((word) => rubricWords.has(word) || LIST_FILLER.has(word))) ||
    (substantive.length >= 6 && repetitionRatio < 0.48) ||
    (matchedConcepts.length >= 2 && !hasConnectiveOrVerb);

  if (stuffed) {
    rawScore = Math.min(rawScore * 0.45, 35);
  }

  const score = Math.max(0, Math.min(100, Math.round(rawScore - penalty)));
  const tier = scoreToTier(score);
  const { bossDamage, playerDamage } = COMBAT_BALANCE.tiers[tier];

  const parts: string[] = [];
  if (matchedConcepts.length > 0) {
    parts.push("Covered: " + matchedConcepts.slice(0, 3).join(", ") + ".");
  }
  if (missingConcepts.length > 0 && tier !== "EXCELLENT") {
    parts.push("Missing: " + missingConcepts.slice(0, 2).join(", ") + ".");
  }
  if (hitMisconceptions.length > 0) {
    parts.push("Flawed premise: " + hitMisconceptions[0] + ".");
  }
  if (stuffed) {
    parts.push("Explain your reasoning instead of listing keywords.");
  }

  return {
    score,
    tier,
    bossDamage,
    playerDamage,
    matchedConcepts,
    missingConcepts,
    feedback: parts.join(" ") || "Insufficient technical reasoning.",
    stuffed,
  };
}

export interface TrialState {
  round: number;
  playerHp: number;
  bossHp: number;
  status: "active" | "victory" | "defeat";
  defeatReason?: "ko" | "final_attack";
  lastEvaluation?: EvaluationResult;
}

export function createTrialState(): TrialState {
  return {
    round: 1,
    playerHp: COMBAT_BALANCE.playerMaxHp,
    bossHp: COMBAT_BALANCE.bossMaxHp,
    status: "active",
  };
}

export function applyTrialRound(
  state: TrialState,
  question: TrialQuestion,
  answer: string,
): TrialState {
  if (state.status !== "active") return state;
  const evaluation = evaluateAnswer(answer, question.rubric);
  const bossHp = Math.max(0, state.bossHp - evaluation.bossDamage);
  const playerHp = Math.max(0, state.playerHp - evaluation.playerDamage);

  if (bossHp === 0) {
    return {
      round: state.round,
      playerHp,
      bossHp: 0,
      status: "victory",
      lastEvaluation: evaluation,
    };
  }
  if (playerHp === 0) {
    return {
      round: state.round,
      playerHp: 0,
      bossHp,
      status: "defeat",
      defeatReason: "ko",
      lastEvaluation: evaluation,
    };
  }
  if (state.round >= COMBAT_BALANCE.totalRounds) {
    return {
      round: state.round,
      playerHp: 0,
      bossHp,
      status: "defeat",
      defeatReason: "final_attack",
      lastEvaluation: evaluation,
    };
  }
  return {
    round: state.round + 1,
    playerHp,
    bossHp,
    status: "active",
    lastEvaluation: evaluation,
  };
}
