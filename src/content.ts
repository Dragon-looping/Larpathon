export const sample = {
  actions: ["Sketch one screen", "Pick one button", "Make the button work"],
  doubts: ["Everyone else shipped already", "What if nobody uses it?"],
  distraction: "The ultimate productivity setup",
  lines: [
    "Shall I summon the entire court to choose a typeface?",
    "An order I can execute. How refreshingly rare.",
  ],
  action:
    "Spend 20 minutes sketching one screen. Show what changes when someone presses the main button.",
};
export type Content = typeof sample;
export function valid(v: unknown): v is Content {
  if (!v || typeof v !== "object") return false;
  const c = v as Content;
  const str = (s: unknown, n: number) =>
    typeof s === "string" &&
    s.trim().length > 2 &&
    s.length <= n &&
    !/[<>\r\n]/.test(s);
  const list = (a: unknown, n: number, len: number) =>
    Array.isArray(a) && a.length === n && a.every((x) => str(x, len));
  return (
    list(c.actions, 3, 42) &&
    list(c.doubts, 2, 42) &&
    str(c.distraction, 42) &&
    list(c.lines, 2, 80) &&
    !c.lines.some((line) =>
      /happy to help|as an ai|great job|how can i help|you.ve got this/i.test(
        line,
      ),
    ) &&
    str(c.action, 160) &&
    new Set(
      [...c.actions, ...c.doubts, c.distraction].map((t) =>
        t.trim().toLowerCase(),
      ),
    ).size === 6
  );
}
export const titles = [
  "AI WILL REPLACE YOU",
  "Learn 12 frameworks first",
  "Your friend just got placed",
  "You are already behind",
  "Is coding dead?",
  "How to wake up at 4 AM",
  "One more tutorial",
  "The perfect desk setup",
  "10 habits of billionaires",
  "Everyone is building in public",
  "How I made $1M at 16",
  "Stop wasting time! (4h video)",
  "A roadmap for roadmaps",
  "New course just dropped",
  "Inbox (9,999+)",
  "This meeting could be a tab",
  "Learn everything in 7 days",
  "The hustle never sleeps",
  "Do you even network?",
  "Plan your planning system",
  "How to focus in 91 steps",
  "Your free trial expired",
  "Top 50 productivity apps",
  "Buy a better keyboard",
  "Another new JS framework",
  "You need a personal brand",
  "Why your portfolio is wrong",
  "Update required",
  "The algorithm hates you",
  "What if you chose wrong?",
  "Only 3 seats left!",
  "Never stop scrolling",
  "Do you have a backup plan?",
  "Resume_final_final_v8.pdf",
  "Best notes app tier list",
  "Should I start tomorrow?",
  "You have 87 unread tips",
  "Optimize your morning",
  "What successful people eat",
  "Why you need a newsletter",
  "Cat learns TypeScript",
];
