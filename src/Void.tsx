import { taunts } from "./taunts";
import { voidLayers } from "./pixels";
import { renderDoom, type Pose } from "./doom";
import { drawFighter } from "./fighters";
import type { Fighter } from "./roster";
import { useEffect, useRef, useState } from "react";
import { world, step } from "./physics";
import { tone } from "./audio";
export function Void({
  fighter,
  cards,
  doubts,
  finish,
}: {
  fighter: Fighter;
  cards: string[];
  doubts: string[];
  finish: (n: {
    falls: number;
    longest: number;
    ledge: number;
    jumps: number;
  }) => void;
}) {
  const stats = useRef({ falls: 0, longest: 0, ledge: 0, jumps: 0 }).current;
  const ref = useRef<HTMLCanvasElement>(null),
    keys = useRef(new Set<string>()),
    paused = useRef(false);
  const [pause, setPause] = useState(false);
  const s = useRef(world(cards)).current;
  const toggle = (v: boolean) => {
    paused.current = v;
    keys.current.clear();
    setPause(v);
  };
  useEffect(() => {
    const canvas = ref.current!,
      c = canvas.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const held = keys.current;
    const roast = taunts[fighter];
    let frame = 0,
      last = performance.now(),
      acc = 0,
      edgeTime = 0;
    let lastPose: Pose = "idle",
      fallAt = -100,
      landAt = -100,
      impact = -10000,
      zoom = 1,
      trail = 68;
    const actor = document.createElement("canvas");
    actor.width = actor.height = 48;
    let face = 1,
      lastFrame = -1;
    const layers = voidLayers();
    c.imageSmoothingEnabled = false;
    const down = (e: KeyboardEvent) => {
      if (e.code === "Escape" && !e.repeat) toggle(!paused.current);
      if (paused.current) return;
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
        e.preventDefault();
        if (!e.repeat) s.buffer = 8;
      }
      held.add(e.code);
    };
    const up = (e: KeyboardEvent) => held.delete(e.code);
    const blur = () => toggle(true);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    const box = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = col;
      c.fillRect(Math.round(x), Math.round(y), w, h);
    };
    function label(
      t: string,
      x: number,
      y: number,
      col = "#faf6ff",
      size = 17,
      width = 850,
    ) {
      c.font = "bold " + size + 'px "JetBrains Mono",monospace';
      c.fillStyle = col;
      c.textAlign = "center";
      c.fillText(t, x, y, width);
    }
    const particles: {
      x: number;
      y: number;
      v: number;
      u: number;
      life: number;
    }[] = [];
    let still = 0;
    function tick(now: number) {
      const flying = s.leap && s.safe === 11;
      const since = now - impact;
      acc +=
        since < 360
          ? 0
          : Math.min(50, now - last) * (flying && !reduced ? 0.41 : 1);
      last = now;
      frame = requestAnimationFrame(tick);
      if (paused.current) {
        acc = 0;
        return;
      }
      const dir =
        Number(held.has("ArrowRight") || held.has("KeyD")) -
        Number(held.has("ArrowLeft") || held.has("KeyA"));
      while (acc >= 1000 / 60) {
        acc -= 1000 / 60;
        const before = s.leap,
          falls = s.falls,
          prevX = s.x,
          vy = s.vy;
        if (step(s, dir)) {
          landAt = s.t;
          if (s.safe === 12 && impact < 0) {
            impact = now;
            acc = 0;
            tone(98, 1.6);
            tone(196, 1);
          }
          tone(s.safe === 12 ? 523 : 294 + s.safe * 20, 0.23);
          if (!reduced)
            for (let j = 0; j < (s.safe === 12 ? 96 : 22); j++)
              particles.push({
                x: s.x,
                y: s.y,
                v: (Math.random() - 0.5) * (s.safe === 12 ? 18 : 6),
                u: Math.random() * (s.safe === 12 ? -10 : -4),
                life: 26,
              });
        }
        if (s.vy < 0 && vy >= 0) {
          stats.jumps++;
          // A retry immediately interrupts the previous fall reaction and dialogue.
          fallAt = -Infinity;
        }
        still = s.on >= 0 && s.x === prevX ? still + 1 : 0;
        if (still > stats.longest) {
          stats.longest = still;
          stats.ledge = s.safe;
        }
        if (s.falls > falls) fallAt = s.t;
        if (!before && s.leap) tone(330, 0.8);
        if (s.safe === 11) edgeTime++;
        for (const p of particles) {
          p.x += p.v;
          p.y += p.u;
          p.u += 0.15;
          p.life--;
        }
        while (particles[0]?.life <= 0) particles.shift();
        if (s.done) {
          cancelAnimationFrame(frame);
          finish({ ...stats, falls: s.falls });
          return;
        }
      }
      c.drawImage(layers.sky, 0, 0, 960, 540);
      if (s.idle > 180 && s.safe < 11)
        doubts.forEach((d, i) => {
          if (s.idle > 180 + i * 90)
            label(d, 480 + i * 100, 145 + i * 40, "#df9ebf");
        });
      c.save();
      zoom += ((!reduced && (flying || since < 360) ? 1.26 : 1) - zoom) * 0.09;
      c.translate(400, 270);
      c.scale(zoom, zoom);
      c.translate(-400 - Math.round(s.cam), -270);
      for (const p of s.ledges) {
        if (!p.visible) continue;
        const { x, y, w, color } = p;
        c.save();
        if (!reduced && p.age < 10) {
          c.globalAlpha = 0.3 + p.age * 0.07;
          c.translate(0, 10 - p.age);
        }
        const index = s.ledges.indexOf(p);
        const tile = layers.rock(w, index);
        const depth = p.title ? 35 : 0;
        // Keep the grass on the physical surface. Extend the rock beneath the rescued text.
        if (depth)
          c.drawImage(
            tile,
            0,
            26,
            tile.width,
            tile.height - 26,
            x - 20,
            y + depth + 6,
            tile.width,
            tile.height - 26,
          );
        c.drawImage(
          tile,
          0,
          0,
          tile.width,
          p.title ? 28 : tile.height,
          x - 20,
          y - 20,
          tile.width,
          p.title ? 28 : tile.height,
        );
        if (p.grass > 0) box(x, y, w * p.grass, 2, "#d9ff72");
        if (p.title) {
          box(x, y + 8, w, 35, "#15132e");
          box(x, y + 40, w, 3, color);
          label(
            ["✦", "◆", "★"][cards.indexOf(p.title)] + " " + p.title,
            x + w / 2,
            y + 29,
            "#eaffb6",
            16,
            w - 14,
          );
        }
        c.restore();
      }
      for (const p of particles) box(p.x, p.y, 4, 4, "#39ffac");
      const { x, y } = s;
      const edge = s.safe === 11 && !s.leap;
      const mood: Pose =
        s.safe === 12
          ? "victory"
          : edge
            ? "power"
            : s.t - fallAt < 70
              ? "defeated"
              : s.on < 0
                ? "jumping"
                : s.idle > 180
                  ? "annoyed"
                  : s.t - landAt < 36
                    ? "impressed"
                    : "idle";
      const spriteFrame = reduced ? 0 : Math.floor(s.t / 4);
      if (
        lastPose !== mood ||
        lastFrame !== spriteFrame ||
        !actor.dataset.ready
      ) {
        lastFrame = spriteFrame;
        lastPose = mood;
        canvas.dataset.pose = mood;
        renderDoom(actor, mood, spriteFrame / 15);
      }
      trail +=
        ((x < 124 ? -85 : edge ? Math.min(125, x - s.ledges[11].x + 70) : 70) -
          trail) *
        0.14;
      const companionX = Math.max(40, x - trail);
      const bob = reduced ? 0 : Math.round(Math.sin(s.t * 0.065) * 2);
      c.save();
      c.translate(Math.round(companionX), Math.round(y) - 93 + bob);
      // Face the player with the casting hand. The boots are at row 46.
      c.scale(trail < 0 ? 1 : -1, 1);
      c.drawImage(actor, -66, 0, 96, 96);
      c.restore();
      if (dir) face = dir;
      if (s.leap && s.safe === 11) face = 1;
      drawFighter(
        c,
        fighter,
        x,
        y,
        face,
        !!dir && s.on >= 0,
        s.on < 0,
        reduced ? 0 : s.t,
        reduced ? 100 : s.t - landAt,
        s.vy,
      );

      if (!reduced && since < 980) {
        const progress = since / 980;
        c.strokeStyle = "rgba(0,255,136," + (1 - progress) + ")";
        c.lineWidth = 5;
        c.beginPath();
        c.arc(x, y, 12 + progress * 315, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
      if (edge) {
        label("Even Doctor Goon cannot see beyond this edge.", 480, 102);
        if (edgeTime > 52)
          label(
            "YOU HAVE COME THIS FAR. DO NOT FALTER NOW.",
            480,
            146,
            "#eed082",
            21,
          );
        label("Jump together ↑", 530, 246, "#00ff88", 15);
      } else if (s.safe === 12)
        label("THE WORLD TREE AWAITS →", 480, 108, "#ffd77a", 23);
      else if (s.leap) label("WITH ME, APPRENTICE!", 480, 86, "#00ff88", 24);
      else if (s.t - fallAt < 85) label(roast.fall, 480, 88);
      else if (s.idle > 180) label(roast.idle, 480, 88);
      else if (s.safe === 0)
        label("Welcome to the Void. Move, apprentice.", 480, 88);
      else if (s.t - landAt < 55 && s.safe % 3 === 0)
        label(roast.land, 480, 88);
      else if (s.safe === 1) label("Reality yields to action. Jump.", 480, 88);
      label(
        "←  →  Move     SPACE  Jump     ESC  Pause",
        480,
        505,
        "#b8c2c8",
        14,
      );
      canvas.dataset.ledge = String(s.safe);

      canvas.dataset.edge = String(
        s.on < 0 ? -1 : s.ledges[s.on].x + s.ledges[s.on].w - s.x,
      );
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [s, cards, doubts, finish, fighter]);
  return (
    <div className="void">
      <canvas
        ref={ref}
        data-fighter={fighter}
        width="960"
        height="540"
        style={{ width: "100%", display: "block" }}
      />

      {pause && (
        <button className="resume" onClick={() => toggle(false)}>
          Resume
        </button>
      )}
      <div className="touch">
        {["ArrowLeft", "ArrowRight", "Space"].map((k, i) => (
          <button
            key={k}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              if (i === 2) s.buffer = 8;
              else keys.current.add(k);
            }}
            onLostPointerCapture={() => keys.current.delete(k)}
          >
            {["◀", "▶", "Jump"][i]}
          </button>
        ))}
      </div>
    </div>
  );
}
