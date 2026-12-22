export const roster = [
  {
    id: "shang",
    name: "Shaun",
    title: "The DSA Warrior",
    color: "#ff9455",
    skill: "Data Structures and Algorithms.",
    personality: "Disciplined, intelligent, precise.",
    stats: { DSA: 95, "Problem Solving": 98, "Full Stack": 65, Debugging: 90 },
    quote: "I don't need brute force. I have a better algorithm.",
  },
  {
    id: "falcon",
    name: "SON",
    title: "The LARP Legend",
    color: "#59e8ff",
    skill: "LARPing, aerial movement and frontend creativity.",
    personality: "An improviser who commits to the bit, even in production.",
    stats: { LARPing: 99, Frontend: 85, Deployment: 90, Backend: 60 },
    quote: "Works on my machine. Literally. I'm flying away.",
  },
  {
    id: "iron",
    name: "Howard Potts",
    title: "The Billionaire Developer",
    color: "#ffd15b",
    skill: "Full-stack engineering, AI and unlimited resources.",
    personality: "Brilliant, impatient and suspiciously relaxed about billing.",
    stats: {
      "AI Tokens": "Unlimited",
      "Cloud Budget": "Unlimited",
      "Full Stack": 99,
      Debugging: 100,
    },
    quote: "I don't fix bugs. I buy the company that made them.",
  },
  {
    id: "thor",
    name: "Odinson",
    title: "The Average Developer",
    color: "#bfa0ff",
    skill: "A little bit of everything, confidence above all else.",
    personality:
      "Fearless in code review. Trusts his gut and the occasional stack trace.",
    stats: { DSA: 55, "Full Stack": 60, Debugging: 50, Confidence: 1000 },
    quote: "I have no idea what this code does. But it is worthy.",
  },
] as const;
export type Fighter = (typeof roster)[number]["id"];
const key = "touchgrass.fighter";
export function remembered(): Fighter {
  try {
    const id = localStorage.getItem(key);
    return roster.find((f) => f.id === id)?.id ?? "shang";
  } catch {
    return "shang";
  }
}
export function remember(id: Fighter) {
  try {
    localStorage.setItem(key, id);
  } catch {
    /* Session state still holds the choice when storage is blocked. */
  }
}
