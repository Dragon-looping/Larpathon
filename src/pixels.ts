// Pixel primitives from artwork/void.html. Static layers are cached outside the simulation.

const { round, floor, sin } = Math;
function paint(c: CanvasRenderingContext2D) {
  let seed = 479;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function box(x: number, y: number, w: number, h: number, k: string) {
    c.fillStyle = k;
    c.fillRect(round(x), round(y), w, h);
  }
  function dot(x: number, y: number, k: string) {
    box(x, y, 1, 1, k);
  }
  function line(x: number, y: number, X: number, Y: number, k: string) {
    let n = Math.max(Math.abs(X - x), Math.abs(Y - y), 1);
    for (let i = 0; i <= n; i++)
      dot(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, k);
  }
  function glow(x: number, y: number, w: number, h: number, k: string) {
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    let g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, k);
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  function stars() {
    box(0, 0, 512, 288, "#070819");
    glow(234, 182, 340, 225, "#302356");
    glow(379, 165, 188, 125, "#33246064");
    for (let i = 0; i < 575; i++) {
      let x = r() * 512,
        y = r() * 288;
      c.globalAlpha = 0.18 + 0.77 * r();
      dot(x, y, i % 3 ? "#c3bafa" : "#fffaff");
      if (i % 41 === 0) {
        box(x - 1, y, 3, 1, "#9183d6");
        box(x, y - 1, 1, 3, "#9183d6");
        dot(x, y, "white");
        glow(x, y, 6, 6, "#ad8eff55");
      }
    }
    c.globalAlpha = 1;
  }
  function ledge(x: number, y: number, w: number, h: number) {
    glow(x + w / 2, y, w * 0.73, 24, "#8ccc4e26");
    for (let i = 0; i < w;) {
      let size = Math.min(w - i, 3 + floor(r() * 10)),
        d = round(
          h *
            (0.44 + r() * 0.35 + sin(i * 0.17) * 0.17) *
            Math.min(1, 0.45 + Math.min(i, w - i) / 22),
        );
      box(x + i, y, size, d, "#0a0a20");
      box(x + i, y, size - 1, floor(d * 0.68), "#201937");
      box(x + i, y, size - 2, floor(d * 0.48), "#392958");
      box(x + i, y, 1, floor(d * 0.75), "#51406f");
      if (r() < 0.36) box(x + i + 1, y + d + 3 + r() * 6, 2, 2, "#564484");
      i += size;
    }
    for (let i = 0; i < w; i++) {
      let a = x + i,
        t = round(1 + r() * 2 + (r() < 0.23 ? r() * 4 : 0));
      box(a, y, 1, 6 + floor(r() * 4), "#142434");
      box(a, y, 1, 3 + floor(r() * 3), "#347240");
      box(a, y - 1, 1, 3 + floor(r() * 2), "#84ca37");
      box(a, y - t, 1, t, r() < 0.6 ? "#b8f646" : "#80d239");
      dot(a, y - t, "#e3ff85");
      if (r() < 0.13) line(a, y - 2, a + 2, y - t - 2, "#b4fb4c");
      if (r() < 0.07)
        for (let j = 0; j < r() * 18; j++)
          box(
            a + sin(j * 0.55),
            y + 3 + j,
            1 + (j % 2),
            1,
            j < 5 ? "#669e3c" : "#275040",
          );
    }
    box(x, y - 1, w, 1, "#c7ff55");
  }

  return { stars, ledge };
}
function layer(w: number, h: number) {
  const surface = document.createElement("canvas");
  surface.width = w;
  surface.height = h;
  return surface;
}
export function voidLayers() {
  const sky = layer(512, 288);
  paint(sky.getContext("2d")!).stars();
  const tiles = new Map<string, HTMLCanvasElement>();
  return {
    sky,
    rock(width: number, index: number) {
      const key = width + "-" + index;
      let tile = tiles.get(key);
      if (!tile) {
        tile = layer(width + 40, 110);
        const ctx = tile.getContext("2d")!;
        ctx.scale(2, 2);
        paint(ctx).ledge(10, 10, width / 2, index % 2 ? 28 : 37);
        tiles.set(key, tile);
      }
      return tile;
    },
  };
}
