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

export function valid(v) {
  if (!v || typeof v !== "object") return false;
  const c = v;
  const str = (s, n) =>
    typeof s === "string" &&
    s.trim().length > 2 &&
    s.length <= n &&
    !/[<>\r\n]/.test(s);
  const list = (a, n, len) =>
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
