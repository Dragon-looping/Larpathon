// One character per cell of the supplied grid, with the paper and guides omitted.
const palette: Record<string, string> = {
  K: "#080713",
  R: "#ff2334",
  D: "#ac2339",
  Y: "#ffdf34",
  O: "#bd6036",
  S: "#9da7b0",
  M: "#37334d",
  W: "#faffff",
  B: "#244dd4",
  C: "#39cfff",
};
const suit = [
  "......KKKKK.....",
  ".....KRRRRRK....",
  "....KRROORRRK...",
  "....KMOYYRORYK..",
  "....KOMYYYYYYK..",
  "....RMOYWWYWWK..",
  "....KRRYYYYYYK..",
  "....KRROYYYYYK..",
  "..KRSKRRYKKYK...",
  ".KDSSRKRYYYSRK..",
  ".KYYSRKKKKKSRRYK",
  "KRYSKORWWROKMYRK",
  "KRKMKORWWROKMRKK",
  "KKYMKOMMMMOKMYKK",
  "KSOMKRRSSRRKMOSK",
  ".KKKKRRMMRRKKKK.",
  "...KRYMDDMYRK...",
  "...KSRYDDYRSK...",
  "..KRYSMKKMSYRK..",
  "..KRYMK..KMYRK..",
  "KMRRMYK..KYMRRMK",
  "KKKKKK....KKKKKK",
];
export function drawPlayer(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  face: number,
  walking: boolean,
  air: boolean,
  t: number,
  landing: number,
) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(2 * face, 2);
  const step = walking ? Math.round(2 * Math.sin(t * 0.34)) : 0;
  const crouch = landing < 6 ? 2 : 0;
  const bounce = air ? 0 : crouch - (Math.abs(step) === 2 ? 1 : 0);
  function pixel(ch: string, u: number, v: number) {
    if (ch === ".") return;
    c.fillStyle = palette[ch];
    c.fillRect(u - 8, v - 22, 1, 1);
  }
  const flicker = Math.floor(t / 3) % 3;
  for (let j = 0; j < 2; j++) {
    const offset = j ? 1 : -1;
    if (air) {
      for (let i = 0; i < 5 + flicker; i++) {
        const u = (j ? 12 : 2) + offset - Math.floor(i / 3) * offset;
        pixel("B", u, 22 + i);
        if (i < 4) pixel(i ? "C" : "W", u + 1, 22 + i);
        if (i < 2) pixel("B", u + 2, 22 + i);
      }
    }
  }
  c.fillStyle = palette.K;
  c.fillRect(-5, -11 + bounce, 10, 6);
  suit.forEach((row, v) => {
    for (let u = 0; u < row.length; u++) {
      const side = u < 8 ? -1 : 1;
      const arm = v >= 10 && v <= 15 && (u < 4 || u > 11);
      const leg = v >= 18;
      const shift = arm
        ? air
          ? side
          : -side * Math.round(step / 2)
        : leg
          ? air
            ? side
            : side * Math.round(step / 2)
          : 0;
      const rise = leg
        ? air
          ? 0
          : Math.min(0, side * step)
        : bounce - (arm && air ? 1 : 0);
      pixel(row[u], u + shift, v + rise);
    }
  });
  if (air) {
    for (const u of [-1, 14]) {
      pixel("W", u + 1, 15);
      pixel("C", u + 1, 16);
      pixel("B", u + 1, 17 + (flicker % 2));
    }
  }
  c.restore();
}
