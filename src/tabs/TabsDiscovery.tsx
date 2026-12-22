import { useEffect, useRef, useState } from "react";
import treeImg from "../../artwork/world-tree.png";
import { tone } from "../audio";
import { drawFighter } from "../fighters";
import { voidLayers } from "../pixels";
import type { Fighter } from "../roster";
import {
  createDiscoveryState,
  DISCOVERY_LEDGES,
  START_SEAL_LEDGE,
  stepDiscovery,
} from "./discoveryPhysics";
import "./tabsDiscovery.css";

export function TabsDiscovery({
  fighter,
  onComplete,
}: {
  fighter: Fighter;
  onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keys = useRef(new Set<string>());
  const sRef = useRef(createDiscoveryState());
  const completedRef = useRef(false);
  const [phaseLabel, setPhaseLabel] = useState<"launch" | "explore" | "fall">(
    "launch",
  );

  useEffect(() => {
    const canvas = canvasRef.current!;
    const c = canvas.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const held = keys.current;
    const s = sRef.current;
    const layers = voidLayers();

    const worldTree = new Image();
    worldTree.src = treeImg;

    let frame = 0;
    let last = performance.now();
    let acc = 0;
    let prevMode = s.mode;
    let prevEnd = s.reachedEnd;
    let prevClue = s.discoveredClue;

    const skyMotes = Array.from({ length: 44 }, (_, i) => ({
      x: (i * 89) % 2400,
      y: (i * 53) % 540,
      vy: 0.4 + (i % 4) * 0.25,
      size: 1 + (i % 3),
      alpha: 0.2 + (i % 5) * 0.1,
    }));

    const gapMotes = Array.from({ length: 16 }, (_, i) => ({
      x: 54 + ((i * 19) % 86),
      y: 372 + ((i * 29) % 150),
      vy: 0.65 + (i % 3) * 0.35,
    }));

    tone(523, 0.22);
    tone(659, 0.3);

    const down = (e: KeyboardEvent) => {
      if (s.mode !== "explore") return;
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
        e.preventDefault();
        if (!e.repeat) s.buffer = 8;
      }
      held.add(e.code);
    };
    const up = (e: KeyboardEvent) => held.delete(e.code);
    const blur = () => held.clear();

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);

    function label(
      text: string,
      lx: number,
      ly: number,
      color = "#faf6ff",
      size = 16,
    ) {
      c.font = `bold ${size}px "JetBrains Mono", monospace`;
      c.fillStyle = color;
      c.textAlign = "center";
      c.fillText(text, lx, ly, 860);
    }

    function drawScene() {
      c.imageSmoothingEnabled = false;
      c.drawImage(layers.sky, 0, 0, 960, 540);

      if (s.mode === "fall") {
        const progress = Math.min(1, s.camY / 880);
        const grad = c.createLinearGradient(0, 0, 0, 540);
        grad.addColorStop(0, "rgba(4, 9, 16, 0.45)");
        grad.addColorStop(1, `rgba(12, 74, 54, ${0.22 + progress * 0.68})`);
        c.fillStyle = grad;
        c.fillRect(0, 0, 960, 540);

        if (worldTree.complete && progress > 0.14) {
          c.save();
          const reveal = Math.min(1, (progress - 0.14) / 0.86);
          c.globalAlpha = reveal;
          const scale = 0.68 + reveal * 0.36;
          const tw = 580 * scale;
          const th = 435 * scale;
          const tx = 480 - tw / 2;
          const ty = 555 - th * reveal;
          c.drawImage(worldTree, tx, ty, tw, th);

          const vignette = c.createRadialGradient(
            480,
            ty + th * 0.5,
            tw * 0.25,
            480,
            ty + th * 0.5,
            tw * 0.66,
          );
          vignette.addColorStop(0, "rgba(5, 10, 14, 0)");
          vignette.addColorStop(1, "rgba(5, 10, 14, 0.92)");
          c.fillStyle = vignette;
          c.fillRect(tx - 20, ty - 20, tw + 40, th + 40);
          c.restore();
        }

        for (const m of skyMotes) {
          const sy = (540 - ((m.y + s.camY * 1.4) % 540) + 540) % 540;
          const sx = m.x % 960;
          c.fillStyle = `rgba(78, 255, 168, ${Math.min(1, m.alpha + progress * 0.45)})`;
          c.fillRect(Math.round(sx), Math.round(sy), m.size, m.size * 2);
        }

        const fallPlayerY = Math.min(350, 125 + progress * 210);
        drawFighter(
          c,
          fighter,
          480,
          fallPlayerY,
          s.face,
          false,
          true,
          reduced ? 0 : s.tick,
          100,
          s.vy,
        );

        label(
          progress < 0.48 ? "BENEATH THE SURFACE..." : "THE WORLD TREE",
          480,
          72,
          "#77ffbc",
          18,
        );
        return;
      }

      c.save();
      c.translate(-Math.round(s.camX), 0);

      for (const m of skyMotes) {
        c.fillStyle = `rgba(170, 240, 210, ${m.alpha})`;
        c.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
      }

      if (!s.reachedEnd) {
        const seal = layers.rock(START_SEAL_LEDGE.w, 9);
        c.drawImage(seal, START_SEAL_LEDGE.x - 20, START_SEAL_LEDGE.y - 20);
        c.fillStyle = "#192234";
        c.fillRect(36, 265, 14, 108);
      } else {
        const pulse = 0.16 + 0.12 * Math.sin(s.tick * 0.06);
        const glow = c.createLinearGradient(0, 370, 0, 540);
        glow.addColorStop(0, `rgba(0, 255, 136, ${pulse})`);
        glow.addColorStop(1, "rgba(0, 255, 136, 0)");
        c.fillStyle = glow;
        c.fillRect(46, 370, 98, 170);

        for (const gm of gapMotes) {
          const py = 370 + ((gm.y - 370 + s.tick * gm.vy) % 165);
          c.fillStyle = "rgba(119, 255, 188, 0.55)";
          c.fillRect(Math.round(gm.x), Math.round(py), 2, 4);
        }
      }

      for (let i = 0; i < DISCOVERY_LEDGES.length; i++) {
        const l = DISCOVERY_LEDGES[i];
        const tile = layers.rock(l.w, i);
        c.drawImage(tile, l.x - 20, l.y - 20);
      }

      // Forward endpoint storytelling: broken path & distant unreachable silhouette
      c.fillStyle = "#1f2a3d";
      c.fillRect(1930, 200, 12, 92);
      c.fillStyle = "#ff6b7b";
      c.fillRect(1928, 200, 3, 92);
      c.fillStyle = "#2b2447";
      c.fillRect(1965, 308, 26, 12);
      c.fillRect(2015, 336, 18, 10);
      c.fillRect(2060, 372, 14, 8);
      const portalGlow = c.createRadialGradient(2230, 240, 8, 2230, 240, 68);
      portalGlow.addColorStop(0, "rgba(0, 255, 136, 0.35)");
      portalGlow.addColorStop(1, "rgba(0, 255, 136, 0)");
      c.fillStyle = portalGlow;
      c.fillRect(2160, 170, 140, 140);
      c.strokeStyle = "rgba(119, 255, 188, 0.45)";
      c.lineWidth = 2;
      c.strokeRect(2210, 195, 40, 90);

      const walking =
        s.mode === "explore" &&
        s.on >= 0 &&
        (held.has("ArrowLeft") ||
          held.has("ArrowRight") ||
          held.has("KeyA") ||
          held.has("KeyD"));

      drawFighter(
        c,
        fighter,
        s.x,
        s.y,
        s.face,
        walking,
        s.on < 0,
        reduced ? 0 : s.tick,
        reduced ? 100 : Math.max(0, s.tick - s.landAt),
        s.vy,
      );
      c.restore();

      if (s.mode === "launch") {
        label("LAUNCHING...", 480, 72, "#77ffbc", 17);
      } else if (s.discoveredClue) {
        label(
          "You've spent all this time looking up. Have you ever wondered what's beneath you?",
          480,
          72,
          "#77ffbc",
          15,
        );
      } else if (s.reachedEnd) {
        label(
          "The bridge ends here. There is no path forward.",
          480,
          72,
          "#eed082",
          16,
        );
      }

      label("←  →  Move     SPACE  Jump", 480, 512, "#b8c2c8", 13);

      canvas.dataset.mode = s.mode;
      canvas.dataset.x = String(Math.round(s.x));
      canvas.dataset.reachedEnd = String(s.reachedEnd);
      canvas.dataset.clue = String(s.discoveredClue);
    }

    function tick(now: number) {
      acc += Math.min(50, now - last);
      last = now;
      const dir =
        s.mode === "explore"
          ? Number(held.has("ArrowRight") || held.has("KeyD")) -
            Number(held.has("ArrowLeft") || held.has("KeyA"))
          : 0;

      while (acc >= 1000 / 60) {
        acc -= 1000 / 60;
        const wasOn = s.on;
        stepDiscovery(s, dir, reduced);

        if (prevMode !== s.mode) {
          prevMode = s.mode;
          setPhaseLabel(s.mode);
          if (s.mode === "explore") tone(294, 0.22);
          if (s.mode === "fall") {
            held.clear();
            tone(220, 0.45);
            tone(165, 0.7);
          }
        }
        if (s.mode === "explore" && wasOn < 0 && s.on >= 0) {
          tone(260 + s.on * 24, 0.14);
        }
        if (!prevEnd && s.reachedEnd) {
          prevEnd = true;
          tone(185, 0.35);
        }
        if (!prevClue && s.discoveredClue) {
          prevClue = true;
          tone(330, 0.35);
        }
        if (s.mode === "fall" && s.tick === 95) {
          tone(261, 0.75);
          tone(329, 0.95);
        }
        if (s.done && !completedRef.current) {
          completedRef.current = true;
          onComplete();
          return;
        }
      }

      drawScene();
      if (!completedRef.current) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [fighter, onComplete]);

  return (
    <section
      className={"tabsDiscovery mode-" + phaseLabel}
      aria-label="Launch and Hidden World Tree Discovery"
    >
      <canvas
        ref={canvasRef}
        width={960}
        height={540}
        style={{ width: "100%", display: "block" }}
      />
      {phaseLabel === "explore" && (
        <div className="touch">
          {["ArrowLeft", "ArrowRight", "Space"].map((k, i) => (
            <button
              key={k}
              type="button"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                if (i === 2) sRef.current.buffer = 8;
                else keys.current.add(k);
              }}
              onLostPointerCapture={() => keys.current.delete(k)}
            >
              {["◀", "▶", "Jump"][i]}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
