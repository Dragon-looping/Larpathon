import type { Fighter } from "./roster";

// All effects are local to the player's foot position and follow simulation ticks.
export function motion(
  c: CanvasRenderingContext2D,
  id: Fighter,
  t: number,
  run: boolean,
  air: boolean,
  age: number,
  vy: number,
) {
  const phase = t * { shang: 0.43, falcon: 0.29, iron: 0.34, thor: 0.23 }[id];
  const step = run ? Math.sin(phase) : 0;
  const impact = !air && age < 18 ? 1 - age / 18 : 0;
  const progress = Math.max(0, Math.min(1, (vy + 515) / 1050));
  function streak(color: string, ...points: number[]) {
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2)
      c.lineTo(Math.round(points[i]), Math.round(points[i + 1]));
    c.stroke();
  }
  function ring(color: string, r: number, y: number, flat: number) {
    c.beginPath();
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.ellipse(0, y, r, r * flat, 0, 0, Math.PI * 2);
    c.stroke();
  }
  if (!t) return;
  c.save();
  if (impact) {
    c.globalAlpha = impact;
    const d = 5 + age * 2.6;
    for (const side of [-1, 1]) {
      const a = side * d;
      if (id === "shang") {
        ring("#ffba4e", d + side * 3, -3, 0.2);
      } else if (id === "falcon") {
        for (let i = 0; i < 3; i++)
          streak(
            "#b7f6ff",
            a,
            -3 - i * 4,
            a + side * 15,
            -7 - i * 5,
            a + side * 18,
            -14 - i * 5,
          );
      } else if (id === "iron") {
        for (let i = 0; i < 6; i++) {
          c.fillStyle = i % 2 ? "#ffd682" : "#67ebff";
          c.fillRect(
            Math.round(a * (0.5 + i * 0.16)),
            Math.round(-Math.sin(age * 0.17) * (i + 2) * 3),
            3,
            3,
          );
        }
      } else {
        streak(
          "#c6baff",
          0,
          -3,
          a * 0.4,
          -8,
          a * 0.5,
          -3,
          a,
          -12,
          a * 1.25,
          -9,
        );
        if (age < 6)
          streak(
            "#89cdff",
            a,
            -8,
            side * 24,
            -32,
            side * 12,
            -38,
            side * 32,
            -88,
          );
      }
    }
  }
  c.restore();
  if (id === "shang") {
    if (run || air) {
      for (let i = 0; i < 5; i++) {
        const a = phase + i * 0.65;
        c.strokeStyle = i % 2 ? "#ff9446" : "#ffe49c";
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(
          air ? 26 * Math.cos(a) : -17 - i * 4,
          -23 + Math.sin(a) * (air ? 24 : 6),
          2,
          0,
          2 * Math.PI,
        );
        c.stroke();
      }
    }
    if (air) {
      c.translate(0, -23);
      c.rotate(progress * 2 * Math.PI);
      c.translate(0, 23);
    } else c.transform(1, 0, -0.14 * Math.abs(step), 1, 0, 0);
  } else if (id === "falcon") {
    if (run || air) {
      const spread = air ? 1 : 0.45;
      for (const side of [-1, 1]) {
        const tip = -24 - spread * (13 + Math.sin(phase) * 11);
        for (let k = 0; k < 3; k++) {
          c.fillStyle = ["#df4044", "#abbecd", "#537487"][k];
          c.beginPath();
          c.moveTo(side * 10, -24 + k * 3);
          c.lineTo(side * (23 + spread * 14 - k * 4), tip + k * 6);
          c.lineTo(side * 17, -17 + k * 3);
          c.fill();
        }
      }
      if (air) streak("#8edcff", -23, -15, -41, -10, -52, -11);
    }
    if (air) c.transform(1, 0, -0.22, 1, 0, 0);
  } else if (id === "iron") {
    if (run) {
      for (let i = 0; i < 3; i++)
        streak(
          i === 1 ? "#e5ffff" : "#4daeff",
          -6,
          -5 - i * 3,
          -23 - 5 * step,
          -6 - i * 3,
        );
      c.transform(1, 0, -0.15, 1, 0, 0);
    }
    if (air) {
      c.transform(1, 0, -0.16 * (1 - progress), 1, 0, 0);
      for (const side of [-1, 1]) {
        const x = side * 12;
        c.fillStyle = "#238bff";
        c.fillRect(
          x - 2,
          1,
          4,
          Math.round(15 - 6 * progress + 3 * Math.sin(phase)),
        );
        c.fillStyle = "#deffff";
        c.fillRect(x - 1, 0, 2, 9);
      }
    }
  } else {
    if (air || run) {
      const pulse = Math.sin(phase * 2) * 3;
      streak("#84c4ff", 14, -45, 24, -50 + pulse, 20, -55, 31, -60 + pulse);
      if (air) streak("#cdb1ff", 13, -47, 3, -63, 9, -61, -8, -80);
    }
    if (air) {
      c.translate(0, -26);
      c.rotate(-0.33 + 0.95 * progress);
      c.translate(0, 26);
    } else if (run) c.transform(1, 0, 0.05 * step, 1, 0, 0);
  }
}
