export const colors = ["#00ff88", "#b8c2c8", "#d5b15a"];
export function world(cards: string[]) {
  let x = 60;
  const ledges = [
    370, 370, 318, 355, 300, 260, 302, 344, 300, 265, 310, 310, 310,
  ].map((y, i) => {
    const card = [0, 4, 9].indexOf(i);
    const w = card >= 0 ? 300 : i === 12 ? 520 : 180;
    const p = {
      x,
      y,
      w,
      title: cards[card],
      color: colors[card] || "#4fc99a",
      visible: i === 0,
      age: 0,
      grass: 0,
      hit: false,
    };
    x += w + [0, 86, 94, 85, 86, 102, 110, 90, 80, 110, 82, 285, 0][i];
    return p;
  });
  return {
    ledges,
    x: 140,
    y: 370,
    vy: 0,
    on: 0,
    safe: 0,
    grace: 6,
    buffer: 0,
    falls: 0,
    idle: 0,
    leap: false,
    done: false,
    cam: 0,
    t: 0,
  };
}
export type World = ReturnType<typeof world>;
export function step(s: World, dir: number) {
  const a = s.ledges,
    end = a[12],
    edge = a[11];
  s.t++;
  s.idle = dir || s.on < 0 ? 0 : s.idle + 1;
  if (s.on >= 0) s.grace = 6;
  if (s.buffer > 0 && s.grace > 0) {
    s.vy = -540;
    s.grace = s.buffer = 0;
    s.on = -1;
  }
  if (s.buffer) s.buffer--;
  if (s.grace) s.grace--;
  if (!s.leap && s.safe === 11 && s.on < 0 && s.vy < 0 && s.x >= edge.x - 6) {
    s.leap = true;
    end.x = s.x + 227;
  }
  const crossing = s.leap && s.safe === 11;
  s.x = Math.max(70, s.x + (crossing ? 7 : dir * 4));
  if (s.safe === 11 && !s.leap && s.on === 11)
    s.x = Math.min(s.x, edge.x + edge.w - 10);
  s.vy += 25;
  const old = s.y;
  s.y += s.vy / 60;
  s.on = -1;
  let landed = false;
  a.forEach((p, i) => {
    if (i < 12 && dir > 0 && s.x > p.x - 205) p.visible = true;
    if (i === 12 && crossing && s.vy > 315) p.visible = true;
    if (!p.visible) return;
    p.age++;
    if (p.hit) p.grass = Math.min(1, p.grass + 0.035);
    if (
      s.vy >= 0 &&
      old <= p.y &&
      s.y >= p.y &&
      s.x >= p.x - 6 &&
      s.x <= p.x + p.w + 6
    ) {
      landed = s.vy > 60;
      s.y = p.y;
      s.vy = 0;
      s.on = s.safe = i;
      p.hit = true;
    }
  });
  if (s.y > 580) {
    const p = a[s.safe];
    s.x = p.x + p.w - 55;
    s.y = p.y;
    s.vy = 0;
    s.on = s.safe;
    s.falls++;
    if (s.falls % 2 === 0 && s.safe < 11) p.w = a[s.safe + 1].x - p.x - 36;
  }
  s.cam += (Math.max(0, s.x - 325) - s.cam) * 0.09;
  s.done = s.on === 12 && s.x > end.x + 245;
  return landed;
}
