import portrait from "../artwork/doom.png";
export const poses = [
  "idle",
  "annoyed",
  "laughing",
  "angry",
  "thinking",
  "impressed",
  "power",
  "victory",
  "jumping",
  "defeated",
] as const;
export type Pose = (typeof poses)[number];
// Sample the supplied illustration once at sprite resolution. Keep white armour
// by keying only the light background connected to the outside of the frame.
function drawPortrait(image: HTMLImageElement) {
  const size = 256;
  const layer = document.createElement("canvas");
  layer.width = layer.height = size;
  const ctx = layer.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, size, size);
  const frame = ctx.getImageData(0, 0, size, size);
  const pixels = frame.data;
  const queue = [0];
  while (queue.length) {
    const i = queue.pop()!;
    if (i < 0 || i >= pixels.length || !pixels[i + 3]) continue;
    const x = (i / 4) % size,
      y = Math.floor(i / 4 / size);
    // Keep the gauntlet silhouette separate from the reference's printed glow.
    const edge =
      y < 73
        ? 126
        : y < 82
          ? 113
          : y < 88
            ? 105 - (y - 82)
            : y < 94
              ? 99 - (y - 88)
              : y < 99
                ? 94
                : y < 106
                  ? 98
                  : y < 109
                    ? 101
                    : 114;
    const outside = x < edge;
    if (!outside && Math.min(pixels[i], pixels[i + 1], pixels[i + 2]) < 137)
      continue;
    pixels[i + 3] = 0;
    queue.push(i - 4, i + 4, i - size * 4, i + size * 4);
  }
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
    const green = g > r * 1.12 && g > b * 1.13;
    const rgb = green ? [r * 0.54, g * 1.16, b + g * 0.28] : [r, g, b];
    for (let j = 0; j < 3; j++) pixels[i + j] = Math.round(rgb[j] / 24) * 24;
  }
  ctx.putImageData(frame, 0, 0);
  return layer;
}

// Split along the shoulder seam and the outline of the hood, keeping the
// underlayer dark at the joints when the head turns or the hand rises.
function split(layer: HTMLCanvasElement, outline: number[][]) {
  const piece = document.createElement("canvas");
  piece.width = piece.height = 256;
  const c = piece.getContext("2d")!;
  const path = new Path2D();
  for (const [x, y] of outline) path.lineTo(x, y);
  path.closePath();
  c.clip(path);
  c.drawImage(layer, 0, 0);
  const body = layer.getContext("2d")!;
  body.globalCompositeOperation = "destination-out";
  body.fill(path);
  body.globalCompositeOperation = "source-over";
  return piece;
}
function rig(image: HTMLImageElement) {
  const body = drawPortrait(image);
  const hand = split(body, [
    [84, 78],
    [131, 69],
    [143, 91],
    [132, 106],
    [88, 115],
  ]);
  const hood = split(body, [
    [147, 0],
    [206, 0],
    [205, 40],
    [191, 43],
    [168, 54],
    [147, 49],
  ]);
  return { body, hand, hood };
}
let sprite: ReturnType<typeof rig> | undefined;
const image = new Image();
image.onload = () => {
  sprite = rig(image);
};
image.src = portrait;

export function renderDoom(
  canvas: HTMLCanvasElement,
  pose: Pose,
  time: number,
) {
  if (!sprite) return;
  if (!canvas.dataset.ready) canvas.dataset.ready = "true";
  const ctx = canvas.getContext("2d")!;
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(canvas.width / 256, canvas.height / 256);
  ctx.imageSmoothingQuality = "high";
  const beat = Math.sin(time * 3);
  const flying = pose === "jumping";
  const power = pose === "power" || pose === "victory";
  const tired = pose === "defeated";
  const lift =
    pose === "laughing"
      ? Math.abs(Math.sin(time * 10)) * 7
      : power
        ? 3 + beat * 2
        : beat * 1.6;
  const angle =
    {
      idle: 0,
      annoyed: -0.13,
      laughing: 0.06,
      angry: 0.21,
      thinking: -0.24,
      impressed: 0.12,
      power: 0.36,
      victory: 0.43,
      jumping: 0.19,
      defeated: -0.42,
    }[pose] +
    beat * 0.045;
  ctx.translate(0, -lift);
  ctx.scale(1, 1 + lift / 248);
  ctx.fillStyle = "#09160f";
  ctx.fillRect(153, 39, 33, 19);
  ctx.fillRect(130, 80, 16, 11);
  // Animate only the free edge of the cloak. The boots stay planted.
  ctx.drawImage(sprite.body, 0, 0, 221, 256, 0, 0, 221, 256);
  for (let y = 0; y < 256; y += 4) {
    const amount = Math.max(0, (y - 103) / 153);
    const width =
      35 + amount * (Math.sin(time * 5 - y * 0.052) * 9 + (flying ? 13 : 0));
    ctx.drawImage(sprite.body, 221, y, 35, 4, 221, y, width, 4);
  }
  ctx.save();
  ctx.translate(169, 48);
  ctx.rotate(
    tired
      ? -0.28
      : pose === "thinking"
        ? -0.16
        : pose === "laughing"
          ? 0.16
          : pose === "annoyed"
            ? -0.1
            : 0,
  );
  ctx.translate(-169, -48 + (tired ? 8 : pose === "impressed" ? -3 : 0));
  ctx.drawImage(sprite.hood, 0, 0);
  if (pose === "angry" || power) {
    ctx.fillStyle = pose === "angry" ? "#ff853d" : "#77ffbc";
    ctx.fillRect(163, 28, 4, 2);
    ctx.fillRect(171, 27, 4, 2);
  }
  ctx.restore();
  ctx.translate(134, 87);
  ctx.rotate(angle);
  ctx.translate(-134, -87);
  ctx.save();
  const strength = tired
    ? 0.33
    : power
      ? 1.04
      : pose === "angry"
        ? 1.1
        : pose === "thinking"
          ? 0.67
          : 1;
  ctx.translate(65, 110 + Math.round(Math.sin(time * 2) * 2));
  ctx.scale(strength + 0.036 * beat, strength + 0.036 * beat);
  const x = 0,
    y = 0;
  const light = ctx.createRadialGradient(x, y, 1, x, y, 62);
  light.addColorStop(0, "#eeffff");
  light.addColorStop(0.13, "#19ffab");
  light.addColorStop(0.38, "#026a4c");
  light.addColorStop(0.54, "#0ee88588");
  light.addColorStop(1, "#00ee8800");
  ctx.fillStyle = light;
  ctx.fillRect(-62, -62, 124, 124);
  for (let i = 0; i < 440; i++) {
    const angle = i * 0.026 + time * 0.35;
    const radius = i < 240 ? 32 + Math.sin(angle * 7 + time * 3) * 1.5 : 20;
    ctx.fillStyle = i < 240 ? (i % 4 ? "#75ffce" : "#f4fff9") : "#15dd94";
    if (i < 240 || i % 12 < 8)
      ctx.fillRect(
        Math.round(x + Math.cos(angle) * radius),
        Math.round(y + Math.sin(angle) * radius),
        1,
        1,
      );
  }
  for (let i = 0; i < 39; i++) {
    const a = i * 2.4 + time * 0.12,
      d = 37 + ((i * 7) % 23);
    ctx.fillStyle = i % 3 ? "#15e795" : "#a3ffce";
    ctx.fillRect(
      Math.round(x + Math.cos(a) * d),
      Math.round(y + Math.sin(a) * d),
      1,
      1,
    );
  }

  ctx.restore();
  ctx.drawImage(sprite.hand, 0, 0);
  ctx.restore();
}
