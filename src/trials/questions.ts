import type { Fighter } from "../roster";
import type { Difficulty, TrialQuestion } from "./evaluator";

export const questionBanks: Record<Fighter, TrialQuestion[]> = {
  shang: [
    {
      id: "shaun-easy-1",
      difficulty: "easy",
      prompt:
        "YOU NEED TO CHECK IF ANY TWO NUMBERS IN AN UNSORTED ARRAY SUM TO A TARGET IN O(N) TIME. HOW DO YOU DO IT, APPRENTICE?",
      rubric: {
        concepts: [
          {
            label: "hash map or set lookup",
            terms: ["hash map", "hashmap", "hash set", "hashset", "dictionary", "object", "set", "map"],
            weight: 45,
          },
          {
            label: "complement calculation",
            terms: ["complement", "target minus", "difference", "subtract", "target -", "needed"],
            weight: 35,
          },
          {
            label: "single pass check and store",
            terms: ["iterate", "loop", "single pass", "one pass", "check if", "store", "insert"],
            weight: 20,
          },
        ],
        misconceptions: [
          {
            label: "nested loop is O(n^2)",
            terms: ["nested loop", "double loop", "brute force"],
            penalty: 30,
          },
        ],
      },
    },
    {
      id: "shaun-easy-2",
      difficulty: "easy",
      prompt:
        "YOUR STACK OF UNDO ACTIONS IS GROWING FOREVER AND REVERSING IN THE WRONG ORDER. WHICH DATA STRUCTURE DO YOU ACTUALLY NEED AND WHY?",
      rubric: {
        concepts: [
          {
            label: "stack LIFO order",
            terms: ["stack", "lifo", "last in first out"],
            weight: 45,
          },
          {
            label: "push and pop operations",
            terms: ["push", "pop", "top", "most recent", "latest"],
            weight: 35,
          },
          {
            label: "O(1) operations or memory cap",
            terms: ["o(1)", "constant time", "limit", "cap", "bounded", "trim"],
            weight: 20,
          },
        ],
        misconceptions: [
          {
            label: "queue is FIFO not LIFO",
            terms: ["fifo", "first in first out"],
            penalty: 25,
          },
        ],
      },
    },
    {
      id: "shaun-mod-1",
      difficulty: "moderate",
      prompt:
        "A LINKED LIST IN YOUR PRODUCTION SERVICE HAS A CYCLE THAT FREEZES THE WORKER. HOW DO YOU DETECT IT IN O(1) EXTRA SPACE?",
      rubric: {
        concepts: [
          {
            label: "two pointers (fast and slow)",
            terms: ["two pointer", "two pointers", "fast and slow", "slow and fast", "tortoise", "hare", "floyd"],
            weight: 50,
          },
          {
            label: "different speeds (1 vs 2 steps)",
            terms: ["one step", "two step", "twice as fast", "2x", "advance"],
            weight: 25,
          },
          {
            label: "collision indicates cycle",
            terms: ["meet", "collide", "equal", "same node", "overlap", "null"],
            weight: 25,
          },
        ],
        misconceptions: [
          {
            label: "hash set uses O(n) space",
            terms: ["hash set", "visited set", "o(n) space"],
            penalty: 25,
          },
        ],
      },
    },
    {
      id: "shaun-mod-2",
      difficulty: "moderate",
      prompt:
        "BINARY SEARCH ON YOUR SORTED LOGS KEEPS INFINITE-LOOPING ON TWO ELEMENTS. WHAT WENT WRONG AND HOW DO YOU FIX IT?",
      rubric: {
        concepts: [
          {
            label: "midpoint rounding or bounds update",
            terms: ["mid", "midpoint", "left", "right", "low", "high", "boundary", "off by one"],
            weight: 40,
          },
          {
            label: "shrinking search space properly",
            terms: ["mid + 1", "mid - 1", "exclude mid", "shrink", "progress"],
            weight: 40,
          },
          {
            label: "loop termination condition",
            terms: ["while", "left <= right", "left < right", "terminate", "overflow"],
            weight: 20,
          },
        ],
      },
    },
    {
      id: "shaun-diff-1",
      difficulty: "difficult",
      prompt:
        "YOUR RECURSIVE TREE TRAVERSAL BLOWS THE CALL STACK ON A MILLION-NODE SKEWED TREE. HOW DO YOU SOLVE IT WITHOUT CRASHING?",
      rubric: {
        concepts: [
          {
            label: "iterative traversal",
            terms: ["iterative", "iteration", "loop", "without recursion", "convert recursion"],
            weight: 40,
          },
          {
            label: "explicit heap stack or queue",
            terms: ["explicit stack", "manual stack", "stack", "queue", "morris"],
            weight: 40,
          },
          {
            label: "avoiding call stack overflow",
            terms: ["call stack", "stack overflow", "heap", "depth", "skewed"],
            weight: 20,
          },
        ],
      },
    },
    {
      id: "shaun-diff-2",
      difficulty: "difficult",
      prompt:
        "YOU MUST MERGE K SORTED STREAMS OF TELEMETRY EVENTS IN REAL TIME. WHAT ALGORITHM AND DATA STRUCTURE DO YOU USE?",
      rubric: {
        concepts: [
          {
            label: "min-heap / priority queue",
            terms: ["min heap", "min-heap", "heap", "priority queue"],
            weight: 45,
          },
          {
            label: "push heads and extract minimum",
            terms: ["smallest", "minimum", "pop", "extract", "push next", "k elements"],
            weight: 35,
          },
          {
            label: "O(N log K) complexity",
            terms: ["log k", "n log k", "divide and conquer", "merge"],
            weight: 20,
          },
        ],
      },
    },
    {
      id: "shaun-final-1",
      difficulty: "final",
      prompt:
        "FINAL TRIAL: DESIGN AN LRU CACHE WITH O(1) GET AND PUT. WHICH TWO DATA STRUCTURES COMBINE TO MAKE THIS POSSIBLE?",
      rubric: {
        concepts: [
          {
            label: "hash map for O(1) key lookup",
            terms: ["hash map", "hashmap", "dictionary", "map", "object"],
            weight: 35,
          },
          {
            label: "doubly linked list for O(1) order updates",
            terms: ["doubly linked list", "linked list", "dll", "prev and next"],
            weight: 35,
          },
          {
            label: "evict tail and move accessed node to head",
            terms: ["evict", "least recently used", "head", "tail", "move to front", "capacity"],
            weight: 30,
          },
        ],
      },
    },
    {
      id: "shaun-final-2",
      difficulty: "final",
      prompt:
        "FINAL TRIAL: YOUR DYNAMIC PROGRAMMING SOLUTION TAKES O(N^2) SPACE AND TIMES OUT ON MEMORY. HOW DO YOU OPTIMIZE IT?",
      rubric: {
        concepts: [
          {
            label: "rolling array / 1D state compression",
            terms: ["rolling array", "1d", "one dimensional", "two rows", "previous row", "space optimization", "compress"],
            weight: 45,
          },
          {
            label: "dependency analysis on prior states",
            terms: ["only depends on", "previous", "transition", "overwrite", "reverse order"],
            weight: 35,
          },
          {
            label: "reduce space to O(N) or O(1)",
            terms: ["o(n)", "o(1)", "constant space", "linear space", "reuse"],
            weight: 20,
          },
        ],
      },
    },
  ],

  falcon: [
    {
      id: "son-easy-1",
      difficulty: "easy",
      prompt:
        "YOUR BUTTON IS SUPPOSED TO BE CENTERED IN THE HERO BANNER, YET IT IS FLOATING IN THE TOP-LEFT CORNER LIKE A LOST DRONE. HOW DO YOU CENTER IT IN CSS?",
      rubric: {
        concepts: [
          {
            label: "flexbox or CSS grid",
            terms: ["flex", "flexbox", "grid", "display flex", "display grid"],
            weight: 45,
          },
          {
            label: "alignment properties",
            terms: ["justify content", "align items", "place items", "center", "margin auto"],
            weight: 40,
          },
          {
            label: "parent container dimensions",
            terms: ["parent", "container", "height", "width"],
            weight: 15,
          },
        ],
      },
    },
    {
      id: "son-easy-2",
      difficulty: "easy",
      prompt:
        "YOU LARPED AS A SENIOR ENGINEER AND PUSHED A 4MB UNCOMPRESSED PNG INTO THE HERO SECTION. USERS ON MOBILE ARE WEEPING. HOW DO YOU FIX IT?",
      rubric: {
        concepts: [
          {
            label: "modern image formats & compression",
            terms: ["webp", "avif", "compress", "optimize", "resize", "smaller"],
            weight: 40,
          },
          {
            label: "responsive images or lazy loading",
            terms: ["srcset", "lazy", "loading lazy", "responsive", "sizes"],
            weight: 35,
          },
          {
            label: "CDN or caching",
            terms: ["cdn", "cache", "width", "height", "layout shift"],
            weight: 25,
          },
        ],
      },
    },
    {
      id: "son-mod-1",
      difficulty: "moderate",
      prompt:
        "YOUR REACT COMPONENT RE-RENDERS 60 TIMES A SECOND AND DROPS FRAMES WHEN THE USER TYPES IN ONE INPUT. HOW DO YOU DIAGNOSE AND FIX IT?",
      rubric: {
        concepts: [
          {
            label: "profile with DevTools",
            terms: ["devtools", "profiler", "react profiler", "measure", "inspect"],
            weight: 30,
          },
          {
            label: "isolate state or memoize",
            terms: ["memo", "usememo", "usecallback", "local state", "move state down", "split component", "debounce"],
            weight: 45,
          },
          {
            label: "avoid unnecessary parent re-renders",
            terms: ["re-render", "rerender", "parent", "prop", "reference"],
            weight: 25,
          },
        ],
      },
    },
    {
      id: "son-mod-2",
      difficulty: "moderate",
      prompt:
        "YOUR DROPDOWN MENU IS TRAPPED BEHIND A SIBLING CARD EVEN THOUGH YOU SET Z-INDEX: 999999. WHY IS CSS MOCKING YOU?",
      rubric: {
        concepts: [
          {
            label: "stacking context",
            terms: ["stacking context", "parent context", "isolated"],
            weight: 45,
          },
          {
            label: "triggers like transform, opacity, or overflow",
            terms: ["transform", "opacity", "position", "overflow", "overflow hidden", "filter", "isolation"],
            weight: 35,
          },
          {
            label: "portal or reorder DOM / fix parent",
            terms: ["portal", "createportal", "body", "dom", "remove transform", "raise parent"],
            weight: 20,
          },
        ],
      },
    },
    {
      id: "son-diff-1",
      difficulty: "difficult",
      prompt:
        "YOUR DEPLOYED SITE WORKS ON YOUR LAPTOP BUT SHOWS A BLANK WHITE SCREEN IN PRODUCTION WITH 404 ASSET ERRORS. WHAT DO YOU CHECK?",
      rubric: {
        concepts: [
          {
            label: "console and network tab inspection",
            terms: ["network", "console", "devtools", "404", "mime"],
            weight: 30,
          },
          {
            label: "base path / public URL configuration",
            terms: ["base", "base path", "relative path", "vite", "public", "subpath", "routing"],
            weight: 45,
          },
          {
            label: "SPA fallback / build output verification",
            terms: ["dist", "build", "index.html", "rewrite", "fallback", "cache"],
            weight: 25,
          },
        ],
      },
    },
    {
      id: "son-diff-2",
      difficulty: "difficult",
      prompt:
        "USERS REPORT THAT YOUR MODAL CANNOT BE CLOSED WITH THE KEYBOARD AND SCREEN READERS ANNOUNCE NOTHING. HOW DO YOU MAKE IT ACCESSIBLE?",
      rubric: {
        concepts: [
          {
            label: "ARIA dialog semantics",
            terms: ["role dialog", "aria-modal", "aria-labelledby", "aria", "dialog"],
            weight: 35,
          },
          {
            label: "focus management & trap",
            terms: ["focus", "focus trap", "restore focus", "tab", "initial focus"],
            weight: 35,
          },
          {
            label: "Escape key & accessible close button",
            terms: ["escape", "esc", "keyboard", "button", "aria-label"],
            weight: 30,
          },
        ],
      },
    },
    {
      id: "son-final-1",
      difficulty: "final",
      prompt:
        "FINAL TRIAL: YOUR APPLICATION IS CRASHING IN PRODUCTION. YOU HAVE FIVE MINUTES BEFORE THE CLIENT NOTICES. WHAT DO YOU DO, APPRENTICE?",
      rubric: {
        concepts: [
          {
            label: "check logs and error monitoring",
            terms: ["log", "logs", "sentry", "monitoring", "console", "error", "stack trace"],
            weight: 25,
          },
          {
            label: "rollback bad deploy or mitigate impact",
            terms: ["rollback", "roll back", "revert", "previous version", "feature flag", "hotfix"],
            weight: 30,
          },
          {
            label: "reproduce and find root cause",
            terms: ["reproduce", "root cause", "debug", "isolate", "trace"],
            weight: 25,
          },
          {
            label: "test fix before redeploying",
            terms: ["test", "verify", "staging", "redeploy", "deploy"],
            weight: 20,
          },
        ],
      },
    },
    {
      id: "son-final-2",
      difficulty: "final",
      prompt:
        "FINAL TRIAL: CORE WEB VITALS SHOW SEVERE CUMULATIVE LAYOUT SHIFT (CLS) AND SLOW INP ON MOBILE. HOW DO YOU FIX BOTH?",
      rubric: {
        concepts: [
          {
            label: "reserve dimensions for media/fonts (CLS)",
            terms: ["width", "height", "aspect ratio", "skeleton", "placeholder", "font-display", "reserve space"],
            weight: 40,
          },
          {
            label: "break up long tasks / reduce main-thread work (INP)",
            terms: ["long task", "main thread", "yield", "debounce", "code split", "lazy", "worker", "inp"],
            weight: 40,
          },
          {
            label: "measure with Lighthouse or Web Vitals",
            terms: ["lighthouse", "performance", "trace", "profile", "cls"],
            weight: 20,
          },
        ],
      },
    },
  ],

  iron: [
    {
      id: "howard-easy-1",
      difficulty: "easy",
      prompt:
        "YOUR AI AGENT JUST BURNED $4,000 IN TOKENS IN TEN MINUTES CALLING ITS OWN ENDPOINT IN A LOOP. HOW DO YOU STOP THIS IMMEDIATELY?",
      rubric: {
        concepts: [
          {
            label: "rate limits, budget caps, or circuit breaker",
            terms: ["rate limit", "budget", "cap", "quota", "circuit breaker", "kill switch", "max tokens", "timeout"],
            weight: 45,
          },
          {
            label: "loop detection / max iterations",
            terms: ["max iteration", "max steps", "depth limit", "cycle", "loop", "stop condition"],
            weight: 35,
          },
          {
            label: "revoke key or disable endpoint",
            terms: ["revoke", "disable", "rotate", "block", "alert"],
            weight: 20,
          },
        ],
      },
    },
    {
      id: "howard-easy-2",
      difficulty: "easy",
      prompt:
        "YOU HARDCODED YOUR GEMINI API KEY IN A FRONTEND REACT COMPONENT AND PUSHED IT TO GITHUB. WHAT DO YOU DO RIGHT NOW?",
      rubric: {
        concepts: [
          {
            label: "revoke and rotate the exposed key",
            terms: ["revoke", "rotate", "regenerate", "delete key", "invalidate"],
            weight: 45,
          },
          {
            label: "move calls to backend / server proxy",
            terms: ["backend", "server", "proxy", "api route", "serverless", "env"],
            weight: 40,
          },
          {
            label: "scrub git history",
            terms: ["git history", "bfg", "filter-repo", "commit"],
            weight: 15,
          },
        ],
      },
    },
    {
      id: "howard-mod-1",
      difficulty: "moderate",
      prompt:
        "YOUR LLM ENDPOINT OCCASIONALLY RETURNS MALFORMED JSON OR CHATTER THAT CRASHES YOUR PARSER. HOW DO YOU MAKE IT PRODUCTION-SAFE?",
      rubric: {
        concepts: [
          {
            label: "structured output / JSON schema",
            terms: ["schema", "structured output", "response schema", "json mode", "mime type"],
            weight: 35,
          },
          {
            label: "runtime validation (e.g. Zod)",
            terms: ["validate", "validation", "zod", "try catch", "parse", "type guard"],
            weight: 35,
          },
          {
            label: "deterministic fallback or retry",
            terms: ["fallback", "default", "retry", "graceful", "timeout"],
            weight: 30,
          },
        ],
      },
    },
    {
      id: "howard-mod-2",
      difficulty: "moderate",
      prompt:
        "YOUR POSTGRES QUERY TAKES 9 SECONDS ON THE ORDERS TABLE UNDER LOAD. HOW DO YOU DIAGNOSE AND SPEED IT UP WITHOUT BUYING A BIGGER CLUSTER?",
      rubric: {
        concepts: [
          {
            label: "EXPLAIN ANALYZE query plan",
            terms: ["explain", "explain analyze", "query plan", "seq scan", "slow query"],
            weight: 35,
          },
          {
            label: "add appropriate indexes",
            terms: ["index", "composite index", "btree", "covering index"],
            weight: 40,
          },
          {
            label: "pagination, N+1 fix, or caching",
            terms: ["pagination", "limit", "n+1", "join", "cache", "redis", "select"],
            weight: 25,
          },
        ],
      },
    },
    {
      id: "howard-diff-1",
      difficulty: "difficult",
      prompt:
        "USERS DOUBLE-CLICK YOUR CHECKOUT BUTTON AND GET CHARGED TWICE. HOW DO YOU DESIGN THE API SO RETRIES NEVER DOUBLE-CHARGE?",
      rubric: {
        concepts: [
          {
            label: "idempotency key",
            terms: ["idempotency", "idempotent", "idempotency key", "unique key", "dedupe", "deduplicate"],
            weight: 50,
          },
          {
            label: "database transaction / unique constraint",
            terms: ["transaction", "unique constraint", "lock", "atomic", "db"],
            weight: 30,
          },
          {
            label: "return cached result & disable UI button",
            terms: ["cached response", "disable button", "409", "status"],
            weight: 20,
          },
        ],
      },
    },
    {
      id: "howard-diff-2",
      difficulty: "difficult",
      prompt:
        "YOUR RAG PIPELINE RETRIEVES OUTDATED DOCS AND HALLUCINATES ANSWERS WITH HIGH CONFIDENCE. HOW DO YOU FIX BOTH RETRIEVAL AND GROUNDING?",
      rubric: {
        concepts: [
          {
            label: "chunking, metadata filtering & re-indexing",
            terms: ["chunk", "metadata", "timestamp", "version", "reindex", "hybrid search", "rerank"],
            weight: 40,
          },
          {
            label: "strict grounding & citations",
            terms: ["grounding", "cite", "citation", "context only", "abstain", "i dont know", "prompt"],
            weight: 35,
          },
          {
            label: "evaluation / retrieval metrics",
            terms: ["eval", "evaluate", "recall", "precision", "threshold", "similarity"],
            weight: 25,
          },
        ],
      },
    },
    {
      id: "howard-final-1",
      difficulty: "final",
      prompt:
        "FINAL TRIAL: YOUR MICROSERVICES ARE EXPERIENCING A CASCADING FAILURE DURING A TRAFFIC SPIKE. HOW DO YOU STABILIZE THE SYSTEM?",
      rubric: {
        concepts: [
          {
            label: "circuit breakers & fail fast",
            terms: ["circuit breaker", "fail fast", "timeout", "shed load", "load shedding"],
            weight: 35,
          },
          {
            label: "exponential backoff with jitter",
            terms: ["backoff", "exponential backoff", "jitter", "retry"],
            weight: 30,
          },
          {
            label: "queues, caching, or graceful degradation",
            terms: ["queue", "rate limit", "degrade", "fallback", "cache", "autoscale"],
            weight: 35,
          },
        ],
      },
    },
    {
      id: "howard-final-2",
      difficulty: "final",
      prompt:
        "FINAL TRIAL: DESIGN A MULTI-TENANT AI GATEWAY THAT PREVENTS ONE CUSTOMER FROM EXHAUSTING YOUR GPU QUOTA OR LEAKING DATA TO ANOTHER.",
      rubric: {
        concepts: [
          {
            label: "per-tenant rate/token quotas",
            terms: ["per tenant", "tenant", "rate limit", "token budget", "quota", "fairness"],
            weight: 35,
          },
          {
            label: "tenant data & cache isolation",
            terms: ["isolate", "isolation", "namespace", "row level", "auth", "acl", "pii"],
            weight: 35,
          },
          {
            label: "observability, routing & fallback models",
            terms: ["audit", "telemetry", "metrics", "fallback model", "queue", "priority"],
            weight: 30,
          },
        ],
      },
    },
  ],

  thor: [
    {
      id: "odinson-easy-1",
      difficulty: "easy",
      prompt:
        "YOU SWORE THE CODE WORKED, YET `0.1 + 0.2 === 0.3` JUST RETURNED FALSE AND BROKE BILLING. WHY DID THAT HAPPEN AND HOW DO YOU FIX IT?",
      rubric: {
        concepts: [
          {
            label: "floating-point precision error",
            terms: ["float", "floating point", "ieee 754", "binary", "precision", "rounding"],
            weight: 50,
          },
          {
            label: "use integers/cents or epsilon/decimal",
            terms: ["cents", "integer", "decimal", "bigdecimal", "epsilon", "round", "tofixed"],
            weight: 50,
          },
        ],
      },
    },
    {
      id: "odinson-easy-2",
      difficulty: "easy",
      prompt:
        "YOU MERGED YOUR OWN PULL REQUEST WITH ZERO REVIEWS AND BROKE MAIN. HOW DO YOU RECOVER CLEANLY WITHOUT PANIC-DELETING THE REPO?",
      rubric: {
        concepts: [
          {
            label: "git revert to undo safely",
            terms: ["git revert", "revert", "new commit"],
            weight: 50,
          },
          {
            label: "avoid rewriting shared history (force push)",
            terms: ["avoid force push", "dont force push", "shared history", "preserve history", "branch"],
            weight: 30,
          },
          {
            label: "re-test and open a reviewed PR",
            terms: ["test", "review", "pull request", "pr", "ci"],
            weight: 20,
          },
        ],
        misconceptions: [
          {
            label: "force pushing main destroys shared history",
            terms: ["git push --force", "force push main"],
            penalty: 30,
          },
        ],
      },
    },
    {
      id: "odinson-mod-1",
      difficulty: "moderate",
      prompt:
        "YOUR ASYNC FUNCTION LOGS `PROMISE { <PENDING> }` INSTEAD OF THE USER DATA AND YOU BLAMED THE DATABASE. WHAT DID YOU FORGET?",
      rubric: {
        concepts: [
          {
            label: "await or .then() the promise",
            terms: ["await", "then", "resolve", "promise"],
            weight: 55,
          },
          {
            label: "async caller & error handling",
            terms: ["async", "try catch", "catch", "reject", "unhandled"],
            weight: 45,
          },
        ],
      },
    },
    {
      id: "odinson-mod-2",
      difficulty: "moderate",
      prompt:
        "YOUR CODE PASSES EVERY UNIT TEST ON YOUR MACHINE, YET FAILS IMMEDIATELY IN CI. GIVE THREE REAL REASONS WHY.",
      rubric: {
        concepts: [
          {
            label: "missing env vars or secrets",
            terms: ["env", "environment variable", "secret", "config", ".env"],
            weight: 35,
          },
          {
            label: "OS / case-sensitivity / node version differences",
            terms: ["linux", "windows", "case sensitive", "version", "node version", "dependency", "lockfile"],
            weight: 35,
          },
          {
            label: "uncommitted files, timing, or dirty local state",
            terms: ["uncommitted", "cache", "timezone", "race condition", "port", "database"],
            weight: 30,
          },
        ],
      },
    },
    {
      id: "odinson-diff-1",
      difficulty: "difficult",
      prompt:
        "YOU CAUGHT AN EXCEPTION WITH AN EMPTY `CATCH {}` BLOCK BECAUSE 'IT STOPPED THE CRASH'. WHY IS THAT A DISASTER AND WHAT SHOULD YOU DO?",
      rubric: {
        concepts: [
          {
            label: "silently hides bugs and corrupts state",
            terms: ["hide", "silent", "swallow", "corrupt", "debug", "invisible", "unknown state"],
            weight: 40,
          },
          {
            label: "log context or rethrow",
            terms: ["log", "rethrow", "throw", "report", "monitoring", "error"],
            weight: 35,
          },
          {
            label: "handle specific recoverable errors",
            terms: ["specific", "recover", "fallback", "user feedback", "graceful"],
            weight: 25,
          },
        ],
      },
    },
    {
      id: "odinson-diff-2",
      difficulty: "difficult",
      prompt:
        "A USER PASTED `'; DROP TABLE USERS; --` INTO YOUR SEARCH BOX AND YOUR CONFIDENCE VANISHED. HOW DO YOU PREVENT SQL INJECTION?",
      rubric: {
        concepts: [
          {
            label: "parameterized queries / prepared statements",
            terms: ["parameterized", "prepared statement", "bind", "placeholder", "orm"],
            weight: 60,
          },
          {
            label: "never concatenate user input into SQL",
            terms: ["concatenate", "string interpolation", "separate code and data", "validate", "least privilege"],
            weight: 40,
          },
        ],
        misconceptions: [
          {
            label: "client-side validation alone is insufficient",
            terms: ["frontend only", "client side only"],
            penalty: 25,
          },
        ],
      },
    },
    {
      id: "odinson-final-1",
      difficulty: "final",
      prompt:
        "FINAL TRIAL: YOUR APPLICATION WORKS IN DEV, CRASHES IN PRODUCTION, AND YOU HAVE NO IDEA WHY. WALK ME THROUGH A SYSTEMATIC DEBUG PLAN.",
      rubric: {
        concepts: [
          {
            label: "inspect logs, metrics, and recent changes",
            terms: ["log", "logs", "diff", "recent deploy", "commit", "metrics", "stack trace"],
            weight: 35,
          },
          {
            label: "reproduce & isolate the failing component",
            terms: ["reproduce", "isolate", "minimal", "binary search", "environment", "config"],
            weight: 35,
          },
          {
            label: "mitigate (rollback), verify fix, add regression test",
            terms: ["rollback", "fix", "test", "regression", "verify"],
            weight: 30,
          },
        ],
      },
    },
    {
      id: "odinson-final-2",
      difficulty: "final",
      prompt:
        "FINAL TRIAL: TWO REQUESTS READ THE SAME ACCOUNT BALANCE OF $100 AND BOTH WITHDRAW $80 AT THE EXACT SAME TIME. EXPLAIN THE BUG AND THE FIX.",
      rubric: {
        concepts: [
          {
            label: "race condition / TOCTOU",
            terms: ["race condition", "concurrency", "simultaneous", "toctou", "lost update"],
            weight: 40,
          },
          {
            label: "database transaction with locking or atomic update",
            terms: ["transaction", "lock", "for update", "atomic", "optimistic locking", "serializable", "mutex"],
            weight: 45,
          },
          {
            label: "constraint check (>= 0)",
            terms: ["constraint", "check", "negative", "balance"],
            weight: 15,
          },
        ],
      },
    },
  ],
};

const order: Difficulty[] = ["easy", "moderate", "difficult", "final"];

export function selectTrialQuestions(
  fighter: Fighter,
  rng: () => number = Math.random,
): TrialQuestion[] {
  const bank = questionBanks[fighter];
  const chosen: TrialQuestion[] = [];
  const usedIds = new Set<string>();

  for (const diff of order) {
    const pool = bank.filter((q) => q.difficulty === diff && !usedIds.has(q.id));
    const pick = pool[Math.floor(rng() * pool.length)] ?? pool[0];
    if (pick) {
      usedIds.add(pick.id);
      chosen.push(pick);
    }
  }
  return chosen;
}
