import { useEffect, useRef, useState, type CSSProperties } from "react";
import { tone } from "./audio";
import { roster, type Fighter } from "./roster";
import { ready, drawFighter } from "./fighters";
import "./select.css";

export function Portrait({
  id,
  large = false,
}: {
  id: Fighter;
  large?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      c = canvas.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0,
      stopped = false,
      start = 0,
      previous = -100;
    const draw = (now: number) => {
      if (stopped) return;
      if (!start) start = now;
      if (now - previous > 40) {
        previous = now;
        const t = reduce || !large ? 0 : (now - start) / 1000;
        const enter = t && t < 0.42 ? Math.sin((Math.PI * t) / 0.42) : 0;
        c.clearRect(0, 0, 120, 100);
        c.save();
        c.translate(60, 80);
        if (large) {
          if (id === "iron") {
            c.strokeStyle = "#ffc440b0";
            c.lineWidth = 0.6;
            for (const r of [35, 39]) {
              c.beginPath();
              c.setLineDash([5, 2, 1, 2]);
              c.lineDashOffset = t * r * 0.3;
              c.arc(0, -25, r, 0, Math.PI * 2);
              c.stroke();
            }
            c.setLineDash([]);
            for (let i = 1; i <= 34; i++) {
              c.fillStyle = i % 3 ? "#ffcb46" : "#fff4b5";
              c.fillRect(
                Math.floor(47 * Math.sin(77 * i + t * 0.28)),
                9 - Math.floor((i * 23 + t * 14) % 80),
                i % 4 ? 1 : 2,
                1,
              );
            }
            c.translate(0, -4 - Math.round(Math.sin(t * 3) * 2));
          } else if (id === "shang") {
            c.translate(-Math.round(enter * 10), 0);
            for (let i = 0; i < 10; i++) {
              const a = i * 0.6283 + t * 1.7;
              c.strokeStyle = i % 2 ? "#ff8341" : "#ffdf7a";
              c.beginPath();
              c.arc(
                Math.floor(38 * Math.cos(a)),
                Math.floor(-23 + 15 * Math.sin(a)),
                2 + enter,
                0,
                Math.PI * 2,
              );
              c.stroke();
            }
          } else if (id === "falcon") {
            c.translate(0, -8 - Math.round(Math.sin(t * 4) * 4 + enter * 8));
            c.fillStyle = "#6deaff";
            for (let i = 0; i < 12; i++)
              c.fillRect(
                (i % 2 ? 1 : -1) * (23 + i * 2),
                Math.floor((i * 13 + t * 63) % 51) - 51,
                1,
                6,
              );
          } else if (id === "thor") {
            c.translate(0, Math.round(enter * 4));
            if (reduce || t % 2.2 < 0.32) {
              c.shadowBlur = 5;
              c.shadowColor = "#98baff";
              c.strokeStyle = "#e7edff";
              c.beginPath();
              c.moveTo(3, -80);
              c.lineTo(18, -68);
              c.lineTo(8, -65);
              c.lineTo(16, -46);
              c.stroke();
              c.shadowBlur = 0;
            }
          }
        }
        if (!large) {
          c.translate(0, 11);
          c.scale(1.7, 1.7);
        }
        drawFighter(
          c,
          id,
          0,
          0,
          1,
          false,
          large && id === "iron",
          Math.floor(t * 60),
          100,
        );
        c.restore();
      }
      if (large && !reduce) frame = requestAnimationFrame(draw);
    };
    if (id === "shang") void ready.then(() => draw(performance.now()));
    else draw(performance.now());
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
    };
  }, [id, large]);
  return (
    <canvas
      ref={ref}
      width="120"
      height="100"
      className="portrait"
      aria-hidden
    />
  );
}

export function Select({
  current,
  confirm,
  back,
}: {
  current: Fighter;
  confirm: (id: Fighter) => void;
  back: () => void;
}) {
  const [index, choose] = useState(() =>
    roster.findIndex((f) => f.id === current),
  );
  const hero = roster[index];
  const rows = useRef<HTMLDivElement>(null);
  function select(i: number) {
    choose(i);
    tone(280 + i * 74, 0.08);
  }
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Escape") {
        back();
        return;
      }
      if (
        e.key === "Enter" &&
        !e.repeat &&
        (!(e.target instanceof HTMLButtonElement) ||
          rows.current?.contains(e.target))
      ) {
        e.preventDefault();
        confirm(hero.id);
        return;
      }
      const delta = ["ArrowLeft", "ArrowUp"].includes(e.key)
        ? -1
        : ["ArrowDown", "ArrowRight"].includes(e.key)
          ? 1
          : 0;
      if (!delta && !/^[1-4]$/.test(e.key)) return;
      e.preventDefault();
      const i = delta ? (index + delta + 4) % 4 : +e.key - 1;
      select(i);
      rows.current
        ?.querySelectorAll("button")
        [i].focus({ preventScroll: true });
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [index, back, confirm]);
  return (
    <section
      className="roster"
      style={{ "--accent": hero.color } as CSSProperties}
    >
      <h1>Choose your developer</h1>
      <div className="duel">
        <div className={"arena " + hero.id} key={hero.id}>
          <div className="floor" />
          <Portrait id={hero.id} large />
          {hero.id === "iron" && <span className="hud">AI ∞</span>}
          <blockquote>“{hero.quote}”</blockquote>
        </div>
        <div className="dossier" aria-live="polite">
          <h2>{hero.name}</h2>
          <h3>{hero.title}</h3>
          <p>
            {hero.skill} {hero.personality}
          </p>
          <div key={hero.id}>
            {Object.entries(hero.stats).map(([name, value]) => (
              <div className="stat" key={name}>
                <span>{name}</span>
                <div className="track">
                  <i
                    style={{
                      width:
                        (typeof value === "number"
                          ? Math.min(value, 100)
                          : 100) + "%",
                    }}
                  />
                </div>
                <b>{value === "Unlimited" ? "∞ Unlimited" : value}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="lineup" ref={rows}>
        {roster.map((f, i) => (
          <button
            type="button"
            key={f.id}
            aria-pressed={index === i}
            onClick={() => select(i)}
          >
            <Portrait id={f.id} />
            <span>{f.name}</span>
            <small>{index === i ? "P1" : "0" + (i + 1)}</small>
          </button>
        ))}
      </div>
      <div className="lock">
        <button onClick={back}>← Back</button>
        <span>← → Select &nbsp; Enter Confirm</span>
        <button className="primary" onClick={() => confirm(hero.id)}>
          Choose {hero.name} ▶
        </button>
      </div>
    </section>
  );
}
