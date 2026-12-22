import { useRef, useEffect } from "react";
import { renderDoom, type Pose } from "./doom";
export type { Pose } from "./doom";
export function Doom({
  pose = "idle",
  title = false,
}: {
  pose?: Pose;
  title?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const size = title ? 256 : pose === "victory" ? 192 : 96;
  useEffect(() => {
    const node = ref.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0,
      prev = -100;
    function tick(now: number) {
      if (now - prev >= 60) {
        prev = now;
        renderDoom(node, pose, reduced ? 0 : (now - start) / 1000);
      }
      if (!reduced || !node.dataset.ready) frame = requestAnimationFrame(tick);
    }
    tick(start);
    return () => cancelAnimationFrame(frame);
  }, [pose, title]);
  return (
    <canvas
      ref={ref}
      className={title ? "sovereign" : "doom " + pose}
      width={size}
      height={size}
      data-pose={pose}
      aria-label={"Doctor Goon, " + pose}
      role="img"
    />
  );
}
export function Landscape({ ascend }: { ascend: boolean }) {
  return (
    <svg
      className={"sky " + (ascend ? "kingdom" : "")}
      viewBox="0 0 1440 850"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <radialGradient id="aura">
          <stop stopColor="#3a9971" />
          <stop offset=".47" stopColor="#0b382c" />
          <stop offset="1" stopColor="#060b0d" />
        </radialGradient>
      </defs>
      <rect width="1440" height="850" fill="url(#aura)" />
      <g stroke="#a6d5af" opacity=".23">
        {Array.from({ length: 52 }, (_, i) => (
          <path key={i} d={"M720 840L" + (i * 74 - 1200) + " 0"} />
        ))}
      </g>
      <g className="citadel">
        {Array.from({ length: 40 }, (_, i) => {
          const h = 95 + ((i * 139) % 320);
          return (
            <g
              transform={"translate(" + i * 38 + " " + (850 - h) + ")"}
              key={i}
            >
              <path
                d="M0 500V0L15 -21 20 -83 24 -21 42 0V500"
                stroke="#856f38"
                fill={i % 2 ? "#0b241e" : "#091513"}
              />
              <path
                d="M19 0V380M8 37V83M30 37V83"
                stroke={ascend ? "#f6cb71" : "#11674c"}
                strokeWidth="3"
              />
            </g>
          );
        })}
      </g>
      {Array.from({ length: 124 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 239) % 1440}
          cy={(i * i * 59) % 850}
          r={(i % 4) * 0.62}
          fill={i % 3 ? "#00ff88" : "#ffdc77"}
        />
      ))}
    </svg>
  );
}
