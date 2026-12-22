export interface DiscoveryLedge {
  x: number;
  y: number;
  w: number;
}

// Forward progression left-to-right (all gaps <= 90 px, all height steps <= 30 px
// so every jump is smoothly traversable both forward AND in reverse).
export const DISCOVERY_LEDGES: DiscoveryLedge[] = [
  { x: 150, y: 370, w: 270 }, // 0: Starting platform (secret gap opens to its left once forward end is reached)
  { x: 505, y: 345, w: 190 }, // 1
  { x: 785, y: 315, w: 200 }, // 2
  { x: 1075, y: 345, w: 210 }, // 3
  { x: 1375, y: 315, w: 195 }, // 4
  { x: 1660, y: 290, w: 280 }, // 5: Forward endpoint (broken bridge / sealed chasm beyond x=1940)
];

// Solid stone cover over the left drop until the player reaches the forward endpoint.
export const START_SEAL_LEDGE: DiscoveryLedge = { x: 40, y: 370, w: 112 };

export interface DiscoveryState {
  mode: "launch" | "explore" | "fall";
  x: number;
  y: number;
  vy: number;
  face: number;
  on: number;
  safe: number;
  grace: number;
  buffer: number;
  camX: number;
  camY: number;
  tick: number;
  landAt: number;
  reachedEnd: boolean;
  discoveredClue: boolean;
  done: boolean;
}

export function createDiscoveryState(): DiscoveryState {
  return {
    mode: "launch",
    x: 200,
    y: 420,
    vy: -490,
    face: 1,
    on: -1,
    safe: 0,
    grace: 0,
    buffer: 0,
    camX: 0,
    camY: 0,
    tick: 0,
    landAt: -100,
    reachedEnd: false,
    discoveredClue: false,
    done: false,
  };
}

export function stepDiscovery(
  s: DiscoveryState,
  dir: number,
  reduced = false,
): void {
  s.tick++;

  if (s.mode === "launch") {
    s.x = Math.min(255, s.x + 1.5);
    s.vy += 24;
    const oldY = s.y;
    s.y += s.vy / 60;
    const start = DISCOVERY_LEDGES[0];
    if ((s.vy >= 0 && oldY <= start.y && s.y >= start.y) || s.tick > 90) {
      s.y = start.y;
      s.vy = 0;
      s.on = 0;
      s.safe = 0;
      s.grace = 6;
      s.mode = "explore";
      s.tick = 0;
      s.landAt = 0;
    }
    return;
  }

  if (s.mode === "fall") {
    s.vy = Math.min(450, s.vy + 10);
    s.y += s.vy / 60;
    s.camY = Math.min(920, s.camY + (reduced ? 10 : 5.2));
    if (s.tick >= (reduced ? 95 : 185)) {
      s.done = true;
    }
    return;
  }

  // mode === "explore"
  if (dir !== 0) s.face = dir;
  if (s.on >= 0) s.grace = 6;
  if (s.buffer > 0 && s.grace > 0) {
    s.vy = -540;
    s.grace = 0;
    s.buffer = 0;
    s.on = -1;
  }
  if (s.buffer > 0) s.buffer--;
  if (s.grace > 0) s.grace--;

  const minX = s.reachedEnd ? 65 : 155;
  const maxX = 1925;
  s.x = Math.max(minX, Math.min(maxX, s.x + dir * 4));

  s.vy += 25;
  const oldY = s.y;
  s.y += s.vy / 60;
  s.on = -1;

  const activeLedges = s.reachedEnd
    ? DISCOVERY_LEDGES
    : [START_SEAL_LEDGE, ...DISCOVERY_LEDGES];

  for (let i = 0; i < activeLedges.length; i++) {
    const p = activeLedges[i];
    if (
      s.vy >= 0 &&
      oldY <= p.y &&
      s.y >= p.y &&
      s.x >= p.x - 6 &&
      s.x <= p.x + p.w + 6
    ) {
      if (s.vy > 60) s.landAt = s.tick;
      s.y = p.y;
      s.vy = 0;
      const ledgeIndex = s.reachedEnd ? i : i - 1;
      s.on = ledgeIndex;
      if (ledgeIndex >= 0) s.safe = ledgeIndex;
    }
  }

  if (s.on === DISCOVERY_LEDGES.length - 1 && s.x >= 1700) {
    s.reachedEnd = true;
  }

  if (s.reachedEnd && s.x < 430) {
    s.discoveredClue = true;
  }

  // Secret drop near the starting area: only open after reaching the forward end
  if (s.reachedEnd && s.x < 142 && s.y >= 382) {
    s.mode = "fall";
    s.tick = 0;
    s.vy = 180;
    s.buffer = 0;
    return;
  }

  // Recover accidental falls cleanly onto the last safe platform
  if (s.y > 540) {
    const p = DISCOVERY_LEDGES[s.safe];
    s.x = p.x + p.w / 2;
    s.y = p.y;
    s.vy = 0;
    s.on = s.safe;
    s.landAt = s.tick;
  }

  s.camX += (Math.max(0, Math.min(1060, s.x - 360)) - s.camX) * 0.1;
}
