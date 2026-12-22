import { motion } from "./motion";
import shang from "../artwork/shang.png?inline";
import { drawPlayer } from "./player";
import { falconGrid, falconPalette, thorGrid, thorPalette } from "./grids";
import type { Fighter } from "./roster";

function sheet(w: number, h: number) {
  const a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  return a;
}
function grid(rows: string[], palette: string[]) {
  const sprite = sheet(rows[0].length, rows.length);
  const ctx = sprite.getContext("2d")!;
  rows.forEach((row, y) =>
    [...row].forEach((cell, x) => {
      if (cell === ".") return;
      ctx.fillStyle = palette[+cell];
      ctx.fillRect(x, y, 1, 1);
    }),
  );
  return sprite;
}
const shangSprite = sheet(156, 156);
const image = new Image();
image.onload = () => {
  const c = shangSprite.getContext("2d")!;
  c.drawImage(image, 14, 12, 156, 156, 0, 0, 156, 156);
  // The sheet label sits in the negative space between the boots.
  c.clearRect(32, 144, 64, 12);
};
image.src = shang;
export const ready = image.decode();
const sprites = {
  shang: shangSprite,
  falcon: grid(falconGrid, falconPalette),
  thor: grid(thorGrid, thorPalette),
};

// World units match the original player. The origin is the contact point under the boots.
export function drawFighter(
  c: CanvasRenderingContext2D,
  id: Fighter,
  x: number,
  y: number,
  face: number,
  walking: boolean,
  air: boolean,
  t: number,
  landing: number,
  vy?: number,
) {
  c.save();
  c.imageSmoothingEnabled = false;
  c.translate(Math.round(x), Math.round(y));
  c.scale(face, 1);
  if (vy !== undefined) motion(c, id, t, walking, air, landing, vy);
  if (id === "iron") {
    drawPlayer(c, 0, 0, 1, walking, air, t, landing);
    c.restore();
    return;
  }
  const sprite = sprites[id];
  const [speed, length, depth, recovery] = {
    shang: [0.43, 4, 8, 8],
    falcon: [0.29, 2, 4, 12],
    thor: [0.23, 3, 11, 14],
  }[id];
  const stride = walking ? Math.round(Math.sin(t * speed) * length) : 0;
  const compression =
    !air && landing < recovery
      ? Math.round(depth * (1 - landing / recovery) ** 2)
      : 0;
  const h = (id === "thor" ? 52 : 46) - compression;
  const w =
    (id === "thor" ? 56 : id === "falcon" ? 52 : 46) +
    2 * Math.floor(compression / 4);
  const body = Math.floor(h * 0.77);
  const cut = Math.floor((sprite.height * body) / h);
  const mid = Math.floor(sprite.width / 2);
  const bob =
    id === "falcon" && walking
      ? 3 + Math.round(2 * Math.sin(t * speed))
      : Math.abs(stride);
  c.drawImage(sprite, 0, 0, sprite.width, cut, -w / 2, -h - bob, w, body + 1);
  for (const side of [-1, 1]) {
    const from = side < 0 ? 0 : mid;
    const end = side < 0 ? mid : sprite.width;
    const dx = side * stride;
    const lift = air && id === "falcon" ? 5 : Math.max(0, -dx);
    c.drawImage(
      sprite,
      from,
      cut,
      end - from,
      sprite.height - cut,
      (side < 0 ? -w / 2 : 0) + dx,
      -h + body - bob,
      w / 2,
      h - body + bob - lift,
    );
  }
  c.restore();
}
