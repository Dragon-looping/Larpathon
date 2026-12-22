import type { Fighter } from "./roster";

export const taunts: Record<
  Fighter,
  Record<
    "tabs" | "close" | "bait" | "idle" | "fall" | "land" | "demand",
    string
  >
> = {
  shang: {
    tabs: "Forty-seven tabs, Shaun. Surely one of your search algorithms can find Launch.",
    close: "Excellent. You’ve invented exponential tab growth.",
    bait: "You can balance a binary tree, yet you fell for that branch?",
    idle: "Still computing the optimal first step?",
    fall: "A textbook demonstration of stack overflow.",
    land: "Constant time. Almost worthy of Doctor Goon.",
    demand: "One cut, Shaun. Remove the heart and prune the tree.",
  },
  falcon: {
    tabs: "SON, stop role-playing a senior engineer. Find Launch beneath those windows.",
    close: "Two new tabs. A truly immersive simulation of a sprint.",
    bait: "Lovely presentation. Did you remember to connect the backend?",
    idle: "Are you waiting for your landing page to load?",
    fall: "You deployed directly into the abyss.",
    land: "At last, a landing page that works.",
    demand: "One final deployment, SON. Fly Loki’s heart to me.",
  },
  iron: {
    tabs: "Howard Potts, you bought forty-seven tabs. See if your budget stretches to finding Launch.",
    close: "You’ve doubled your cloud bill. An impressive business model.",
    bait: "Unlimited tokens and you still bought that answer?",
    idle: "Waiting for your assistant to write the jump?",
    fall: "Gravity declined your credit card.",
    land: "A successful launch. How many GPUs did it cost?",
    demand: "One last acquisition, Howard Potts. Take Loki’s heart for me.",
  },
  thor: {
    tabs: "Forty-seven tabs, Odinson. Find Launch. Try to resist hitting the monitor.",
    close: "One swing, two more tabs. Shall we try a smaller hammer?",
    bait: "A thousand confidence points. Zero second opinions.",
    idle: "The platform will not merge its own pull request.",
    fall: "Your confidence landed. You did not.",
    land: "It worked. I presume neither of us knows why.",
    demand: "Prove yourself worthy, Odinson. Bring me your brother’s heart.",
  },
};
