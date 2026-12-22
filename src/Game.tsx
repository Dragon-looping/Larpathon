import { taunts } from "./taunts";
import { Loki, WorldTree } from "./WorldTree";
import tree from "../artwork/world-tree.png";
import { Select, Portrait } from "./Select";
import { remember, remembered, roster } from "./roster";
import { TitleScene } from "./TitleScene";
import { useEffect, useRef, useState } from "react";
import { Landscape, Doom, type Pose } from "./Art";
import { enable, mute, tone } from "./audio";
import { sample, titles, valid } from "./content";
import { colors } from "./physics";
import { Void } from "./Void";
import { TrialBattle } from "./trials/TrialBattle";
import { VictoryEnding } from "./trials/VictoryEnding";
import { TabsDiscovery } from "./tabs/TabsDiscovery";
import "./game.css";

const positions = [
  [3, 8],
  [63, 6],
  [4, 48],
  [65, 52],
  [18, 17],
  [53, 35],
  [34, 21],
  [26, 32],
];
const symbols = ["✦", "◆", "★"];
function shuffled() {
  const a = [0, 1, 2, 3, 4, 5];
  for (let i = 5; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function Game() {
  const [runId, setRunId] = useState(0);
  function restartFromBeginning() {
    try {
      localStorage.removeItem("touchgrass.fighter");
    } catch {
      /* Storage may be blocked in private or sandboxed contexts. */
    }
    setRunId((n) => n + 1);
  }
  return <GameSession key={runId} resetAll={restartFromBeginning} />;
}

function GameSession({ resetAll }: { resetAll: () => void }) {
  const [fighter, choose] = useState(remembered);
  const [personal, custom] = useState(false);
  const [runSource, setRunSource] = useState<
    "sample" | "loading" | "personalised" | "fallback"
  >("sample");
  const [goalHint, setGoalHint] = useState("");
  const [chosenAction, setChosenAction] = useState("");
  const [phase, set] = useState("boot"),
    [goal, input] = useState(""),
    [data, content] = useState(sample);
  const [copies, duplicate] = useState<number[]>(Array(8).fill(0));
  const closed = copies.reduce((a, b) => a + b, 0);
  const [time, clock] = useState(0),
    [muted, sound] = useState(false);
  const [hidden, hide] = useState<number[]>([]),
    [msg, say] = useState(""),
    [wrong, discard] = useState<number[]>([]);
  const [saved, save] = useState<string[]>([]),
    [order] = useState(shuffled),
    [stats, end] = useState({ falls: 0, longest: 0, ledge: 0, jumps: 0 });
  const [pose, act] = useState<Pose>("thinking");
  const [articles, openArticle] = useState(0);
  const distractions = [
    { name: "Closing multiplying tabs", n: closed },
    { name: "Opening headlines", n: articles },
    { name: "Taking the bait", n: wrong.length },
  ].sort((a, b) => b.n - a.n)[0];
  const controller = useRef<AbortController | null>(null);
  const unmountedRef = useRef(false);
  const goalInputRef = useRef<HTMLInputElement>(null);
  const launchedRef = useRef(false);
  const six = [...data.actions, ...data.doubts, data.distraction];
  const lost = phase === "loss";
  const finished = lost || phase === "saved";
  const roast = taunts[fighter];
  const select = phase === "pick" || phase === "fold";

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      controller.current?.abort();
    };
  }, []);

  function requestPersonalContent(trimmedGoal: string) {
    controller.current?.abort();
    const ac = new AbortController();
    controller.current = ac;
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      ac.abort();
    }, 9500);
    fetch("/api/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goal: trimmedGoal }),
      signal: ac.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((v) => {
        if (!ac.signal.aborted && valid(v)) content(v);
        if (!unmountedRef.current && controller.current === ac) {
          setRunSource(valid(v) ? "personalised" : "fallback");
        }
      })
      .catch(() => {
        if (
          !unmountedRef.current &&
          controller.current === ac &&
          (!ac.signal.aborted || timedOut)
        ) {
          setRunSource("fallback");
        }
      })
      .finally(() => clearTimeout(timeout));
  }

  function start(wantPersonal: boolean) {
    enable();
    tone(490);
    const trimmed = goal.trim();
    if (wantPersonal && location.protocol !== "file:") {
      if (!trimmed) {
        setGoalHint(
          "Tell Doctor Goon what you've been putting off, or choose Play Sample Run.",
        );
        goalInputRef.current?.focus();
        return;
      }
      setGoalHint("");
      custom(true);
      setRunSource("loading");
      set("select");
      requestPersonalContent(trimmed);
      return;
    }
    setGoalHint("");
    custom(false);
    setRunSource("sample");
    set("select");
  }
  function launchRun() {
    set("tabs");
    tone(740, 0.3);
    if (
      personal &&
      goal.trim() &&
      location.protocol !== "file:" &&
      runSource === "sample"
    ) {
      setRunSource("loading");
      requestPersonalContent(goal.trim());
    }
  }
  function pick(i: number) {
    if (phase !== "pick" || saved.includes(six[i]) || wrong.includes(i)) return;
    if (i >= 3) {
      discard([...wrong, i]);
      act(wrong.length ? "angry" : "annoyed");
      say(roast.bait);
      tone(140);
      return;
    }
    save([...saved, six[i]]);
    tone(440 + saved.length * 110, 0.3);
    act(saved.length === 2 ? "power" : "impressed");
    say(
      saved.length === 2
        ? "Three useful ideas. Even I concede the point."
        : saved.length === 1
          ? "Twice in succession. Perhaps it was no accident."
          : data.lines[1],
    );
    if (saved.length === 2) set("fold");
  }
  useEffect(() => {
    if (phase === "tabs") {
      const t = setInterval(() => clock((n) => n + 1), 1000);
      return () => clearInterval(t);
    }
    if (phase === "freeze" || phase === "fold") {
      const t = setTimeout(
        () => {
          say("");
          set(phase === "freeze" ? "pick" : "void");
        },
        phase === "freeze" ? 950 : 1300,
      );
      return () => clearTimeout(t);
    }
    if (phase === "taking" || phase === "blackout") {
      const take = phase === "taking";
      if (take) tone(92, 1.3);
      const timer = setTimeout(
        () => set(take ? "loss" : "saved"),
        take ? 1550 : 2200,
      );
      return () => clearTimeout(timer);
    }
    if (phase === "loss") {
      tone(82, 1.5);
      tone(123, 1.25);
    }
    if (phase === "tree") {
      tone(220, 1.4);
      tone(329, 1.7);
    }
    if (phase === "saved") {
      tone(261, 0.99);
      tone(330, 1.1);
      tone(392, 1.4);
    }
  }, [phase]);
  useEffect(() => {
    if (phase !== "pick") return;
    function key(e: KeyboardEvent) {
      if (/^[1-6]$/.test(e.key)) pick(order[+e.key - 1]);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [phase, order, saved, wrong, data, fighter]);
  const launch = () => {
    if (launchedRef.current || hidden.length < positions.length) return;
    launchedRef.current = true;
    set("launch");
    tone(94, 0.4);
  };
  const launchReady = hidden.length === positions.length;
  useEffect(() => {
    if (phase === "tabs" && launchReady) {
      tone(523, 0.2);
      tone(659, 0.28);
    }
  }, [phase, launchReady]);
  const hint = launchReady
    ? "You cleared every tab... and uncovered what I hid beneath my seal."
    : time >= 17
      ? "Every window hides the way out. Minimise them all with −."
      : msg
        ? msg
        : runSource === "personalised"
          ? data.lines[0]
          : time >= 9
            ? "Still drowning in noise? Clear every browser window."
            : roast.tabs;
  if (phase === "blackout")
    return (
      <div
        className="blackout"
        role="status"
        aria-label="You refused Doctor Goon. The world falls silent."
      />
    );
  return (
    <main className={finished ? "ascension " + phase : phase}>
      {(phase === "tabs" || select || lost) && <Landscape ascend={lost} />}
      <header>
        <strong>Touch Grass</strong>
        {phase === "tabs" && <b>{47 + closed} OPEN TABS</b>}
        {!["boot", "select"].includes(phase) && (
          <div className="selected" data-fighter={fighter}>
            <Portrait id={fighter} />
            <span>{roster.find((f) => f.id === fighter)?.name}</span>
          </div>
        )}
        {phase !== "boot" && (
          <span
            className={"aiStatusPill status-" + runSource}
            aria-live="polite"
          >
            {runSource === "loading"
              ? "Doctor Goon is studying your goal…"
              : runSource === "personalised"
                ? `Personalised: ${goal.trim()}`
                : runSource === "fallback"
                  ? "Sample Fallback (AI unavailable)"
                  : location.protocol === "file:"
                    ? "Offline Sample Run"
                    : "Sample Run"}
          </span>
        )}
        <div className="tools">
          {phase !== "boot" && (
            <button
              aria-label="Restart game"
              title="Restart game"
              onClick={resetAll}
            >
              ↻
            </button>
          )}
          <button
            title={muted ? "Turn sound on" : "Mute sound"}
            aria-label={muted ? "Turn sound on" : "Mute sound"}
            onClick={() => {
              enable();
              sound(mute());
              tone(520);
            }}
          >
            <svg viewBox="0 0 24 24">
              <path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor" />
              <path
                d={muted ? "M16 9l6 6m0-6-6 6" : "M15 8q4 4 0 8m3-11q7 7 0 14"}
                stroke="currentColor"
                fill="none"
                strokeWidth="2"
              />
            </svg>
          </button>
          <button
            title="Fullscreen"
            aria-label="Fullscreen"
            onClick={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen?.().catch(() => {})
            }
          >
            <svg viewBox="0 0 24 24">
              <path
                stroke="currentColor"
                strokeWidth="2.5"
                fill="none"
                d="M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15"
              />
            </svg>
          </button>
        </div>
      </header>
      {phase === "select" && (
        <Select
          current={fighter}
          back={() => set("boot")}
          confirm={(id) => {
            remember(id);
            choose(id);
            launchRun();
          }}
        />
      )}
      {phase === "boot" && (
        <>
          <TitleScene />
          <section className="intro">
            <h1>
              TOUCH<span>GRASS</span>
            </h1>
            <p className="story">
              Doctor Goon is stealing everyone&apos;s cookies while humanity is
              busy staring at screens. You&apos;ve got 47 tabs, one mission,
              and absolutely no excuse. Stop Doctor Goon, save the cookies, and
              touch grass.
            </p>
            <p className="mission">
              YOUR MISSION: STOP DOCTOR GOON. SAVE THE COOKIES. TOUCH GRASS.
            </p>

            <form
              className="panel"
              onSubmit={(e) => {
                e.preventDefault();
                start(true);
              }}
            >
              <div className="inside">
                {location.protocol !== "file:" ? (
                  <>
                    <label htmlFor="goal">
                      What have you been putting off?
                    </label>
                    <input
                      ref={goalInputRef}
                      id="goal"
                      placeholder="e.g. Learning Python, Building my first startup..."
                      maxLength={120}
                      value={goal}
                      onChange={(e) => {
                        input(e.target.value);
                        if (goalHint) setGoalHint("");
                      }}
                    />
                    <small className="goalExamples">
                      Examples: Learning Python · Building my first startup ·
                      Getting better at programming · Preparing for my exams ·
                      Finishing a personal project
                    </small>
                    {goalHint && (
                      <p className="goalHint" role="alert">
                        {goalHint}
                      </p>
                    )}
                    <div className="actions">
                      <button type="submit" className="primary">
                        START MY PERSONAL JOURNEY
                      </button>
                      <button type="button" onClick={() => start(false)}>
                        PLAY SAMPLE RUN
                      </button>
                    </div>
                    <small>
                      Goals go to Gemini to personalise your run. Leave out
                      personal details.
                    </small>
                  </>
                ) : (
                  <>
                    <p className="offlineNote">
                      Offline edition active — running with sample content.
                      Open the online version for Gemini personalisation.
                    </p>
                    <div className="actions">
                      <button
                        type="button"
                        className="primary"
                        onClick={() => start(false)}
                      >
                        PLAY SAMPLE RUN
                      </button>
                    </div>
                  </>
                )}
              </div>
            </form>
          </section>
        </>
      )}
      {phase === "tabs" && (
        <>
          {!launchReady ? (
            <div className="goonObstruction" aria-hidden>
              <strong>DOCTOR GOON’S SEAL</strong>
              <span>Clear all {positions.length} browser windows ({positions.length - hidden.length} left)</span>
            </div>
          ) : (
            <button
              className="launchBtn primary revealed"
              onClick={launch}
            >
              ▶ LAUNCH
            </button>
          )}
          {positions.map(([left, top], i) => {
            if (hidden.includes(i)) return null;
            const list = [...titles, ...six].filter((_, j) => j % 8 === i);
            const n = copies[i];
            if (n) {
              list.splice(i % list.length, 1);
              for (let j = 0; j <= Math.min(n, 6); j++)
                list.unshift(titles[(n * 7 + i + j) % titles.length]);
            }
            const isPersonalDistraction = i === 7 && runSource === "personalised";
            const title = n
              ? list[0]
              : i === 7
                ? data.distraction
                : runSource === "personalised" && i === 3
                  ? data.doubts[0]
                  : runSource === "personalised" && i === 5
                    ? data.doubts[1]
                    : runSource === "personalised" && i === 1
                      ? data.actions[0]
                      : list[i % list.length];
            return (
              <article
                key={i}
                className={
                  "panel popup" +
                  (isPersonalDistraction ? " targetedPopup" : "")
                }
                style={{
                  left: "min(" + left + "%, 100% - var(--window))",
                  top: "max(47px, " + top + "%)",
                  animationDelay: i * 0.12 + "s",
                }}
              >
                <div
                  className="bar"
                  onPointerDown={(e) => {
                    if ((e.target as HTMLElement).closest("button")) return;
                    const win = e.currentTarget.parentElement!,
                      dx = e.clientX - win.offsetLeft,
                      dy = e.clientY - win.offsetTop;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    e.currentTarget.onpointermove = (ev) => {
                      if (
                        !win.firstElementChild?.hasPointerCapture(ev.pointerId)
                      )
                        return;
                      win.style.left =
                        Math.max(
                          0,
                          Math.min(
                            innerWidth - win.offsetWidth,
                            ev.clientX - dx,
                          ),
                        ) + "px";
                      win.style.top =
                        Math.max(
                          40,
                          Math.min(innerHeight - 80, ev.clientY - dy),
                        ) + "px";
                      if (
                        Math.abs(
                          win.offsetLeft + win.offsetWidth / 2 - innerWidth / 2,
                        ) >
                          win.offsetWidth * 0.6 + 45 ||
                        Math.abs(
                          win.offsetTop +
                            win.offsetHeight / 2 -
                            innerHeight * 0.47,
                        ) >
                          win.offsetHeight * 0.5 + 35
                      )
                        win.dataset.moved = "true";
                    };
                    e.currentTarget.onpointerup = () => {
                      if (win.dataset.moved && i >= 6) hide((h) => [...h, i]);
                    };
                  }}
                >
                  <span>▣ browser_{i + 1}</span>
                  <div>
                    <button
                      aria-label={"Minimise window " + (i + 1)}
                      onClick={() => hide((h) => [...h, i])}
                    >
                      −
                    </button>
                    <button
                      aria-label="Close tab"
                      onClick={() => {
                        duplicate((a) =>
                          a.map((v, j) => (j === i ? v + 1 : v)),
                        );
                        tone(180);
                        say(
                          closed === 0
                            ? roast.close
                            : closed >= 3
                              ? "Your machine buckles under your magnificent incompetence."
                              : data.lines[0],
                        );
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
                <div className="strip">
                  {list.map((t, k) => (
                    <span key={k} title={t}>
                      {t}
                    </span>
                  ))}
                </div>
                <button
                  key={n}
                  className="headline"
                  onClick={() => {
                    openArticle((n) => n + 1);
                    say(data.lines[0]);
                    tone(265);
                  }}
                >
                  {title}
                </button>
              </article>
            );
          })}
          <aside>
            <Doom
              pose={
                launchReady
                  ? "impressed"
                  : closed >= 4
                    ? "angry"
                    : closed > 1
                      ? "laughing"
                      : closed || time > 8
                        ? "annoyed"
                        : "idle"
              }
            />
            <span key={closed}>
              {personal && goal.trim() && (
                <em className="asideGoalTag">
                  {runSource === "loading"
                    ? "ANALYSING YOUR EXCUSE… "
                    : `YOUR GOAL: “${goal.trim()}” — `}
                </em>
              )}
              {hint}
            </span>
          </aside>
        </>
      )}
      {phase === "launch" && (
        <TabsDiscovery fighter={fighter} onComplete={() => set("tree")} />
      )}
      {phase === "freeze" && <h2>Excellent. Doctor Goon’s trial begins.</h2>}
      {select && (
        <section className="choose">
          <h2>Stop the noise</h2>
          <p>Save three things you can do. Click, press 1–6 or drag to Doctor Goon.</p>
          <div className="choices">
            {order.map((i, j) => (
              <button
                key={i}
                draggable
                onDragStart={(e) =>
                  e.dataTransfer.setData("text/plain", String(i))
                }
                onClick={() => pick(i)}
                disabled={saved.includes(six[i]) || wrong.includes(i)}
                className={wrong.length >= 2 && i < 3 ? "lit" : ""}
              >
                <small>▣ tab_0{j + 1}</small>
                {six[i]}
              </button>
            ))}
          </div>
          <div
            className="examiner"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData("text/plain");
              if (/^[0-5]$/.test(id)) pick(+id);
            }}
          >
            <Doom pose={pose} />
            {msg || "Strip away the rhetoric. Which orders can you execute?"}
          </div>
          <div className="slots">
            {colors.map((color, i) => (
              <div
                key={i}
                style={saved[i] ? { background: color, color: "#19172c" } : {}}
              >
                {symbols[i]} {saved[i] || "· · ·"}
              </div>
            ))}
          </div>
        </section>
      )}
      {phase === "void" && (
        <Void
          fighter={fighter}
          cards={saved}
          doubts={data.doubts}
          finish={(n) => {
            end(n);
            set("tree");
          }}
        />
      )}
      {(phase === "tree" || phase === "taking") && (
        <WorldTree
          fighter={fighter}
          taking={phase === "taking"}
          choose={(help) => set(help ? "taking" : "trial")}
          data={data}
          goal={goal}
          personalised={runSource === "personalised"}
          chosenAction={chosenAction}
          onPickAction={setChosenAction}
        />
      )}
      {phase === "trial" && (
        <TrialBattle
          fighter={fighter}
          onVictory={() => set("victory")}
          onRestartRun={resetAll}
        />
      )}
      {phase === "victory" && (
        <VictoryEnding
          fighterName={roster.find((f) => f.id === fighter)?.name ?? fighter}
          goal={goal}
          data={data}
          runSource={runSource}
          chosenAction={chosenAction}
        />
      )}
      {finished && (
        <>
          {!lost && <img className="yggdrasil" src={tree} alt="" />}
          <div className="throne">
            {lost ? <Doom pose="victory" /> : <Loki />}
            <p>
              {lost
                ? "Doctor Goon took Loki’s heart. Every branch of the World Tree went dark."
                : "Loki’s heart beats again. One by one, the lights return to the World Tree."}
            </p>
          </div>
          <section className="panel report">
            <div className="bar">
              {lost ? "Doctor Goon wins" : "Loki survives"} ·{" "}
              {runSource === "personalised"
                ? "Personalised run"
                : runSource === "fallback"
                  ? "Sample fallback run (AI unavailable)"
                  : "Sample run"}
            </div>
            <div className="inside">
              <h2>{lost ? "You lost" : "THE WORLD TREE LIVES"}</h2>
              <div className="reportGameplan">
                <h3>YOUR PERSONAL GAMEPLAN</h3>
                <dl>
                  <dt>Goal entered</dt>
                  <dd>
                    {goal.trim() ||
                      "No personal goal entered (built-in sample run)"}
                  </dd>
                  <dt>Personalised summary</dt>
                  <dd>
                    {runSource === "personalised"
                      ? `You faced Doctor Goon's tailored distraction (“${data.distraction}”) and doubts (“${data.doubts[0]}”) around your goal.${chosenAction ? ` Anchor chosen: “${chosenAction}”.` : ""}`
                      : runSource === "fallback"
                        ? `AI personalisation was unavailable for “${goal.trim()}”, so Doctor Goon ran sample encounters instead.`
                        : "Played with built-in sample content."}
                  </dd>
                  <dt>Greatest distraction</dt>
                  <dd>
                    {distractions.n
                      ? distractions.name + " × " + distractions.n
                      : "No distractions selected."}
                  </dd>
                  {saved.length > 0 ? (
                    <>
                      <dt>Best decision</dt>
                      <dd>
                        Your first order became solid ground. “{saved[0]}”
                      </dd>
                      <dt>Longest pause in the Void</dt>
                      <dd>
                        {stats.longest >= 30
                          ? (stats.longest / 60).toFixed(1) +
                            " s on ledge " +
                            (stats.ledge + 1)
                          : "No stop longer than half a second."}
                      </dd>
                      <dt>Void conquered</dt>
                      <dd>
                        {stats.jumps} jumps · {stats.falls}{" "}
                        {stats.falls === 1 ? "fall" : "falls"} · Shared leap
                        complete
                      </dd>
                    </>
                  ) : (
                    <>
                      <dt>Path discovered</dt>
                      <dd>You found the hidden drop to the World Tree.</dd>
                    </>
                  )}
                  <dt>Your next 24 hours</dt>
                  <dd className="nextStepCallout">{data.action}</dd>
                </dl>
              </div>
              <strong>
                {lost
                  ? "You filtered every voice except mine. — Doctor Goon"
                  : "The last voice you had to question was his. — Loki"}
              </strong>
              <button className="primary" onClick={resetAll}>
                Play again ↻
              </button>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
