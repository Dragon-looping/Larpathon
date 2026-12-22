import { useEffect, useRef, useState } from "react";
import tree from "../../artwork/world-tree.png";
import { tone } from "../audio";
import { sample, type Content } from "../content";
import { Loki } from "../WorldTree";
import "./ending.css";

export const FINAL_MESSAGES = [
  "You don't have to live like this forever.",
  "People will tell you that you should be doing something else. That you're wasting your time. That you aren't going anywhere.",
  "But you don't have to listen to every voice around you.",
  "Stop getting distracted. Stop waiting for the perfect moment.",
  "Start focusing on your work.",
  "Build something. Learn something. Fail. Try again.",
  "You don't need to prove yourself to everyone.",
  "Just keep showing up. Keep working. Keep creating.",
  "Eventually, you'll make something meaningful.",
] as const;

export const FINAL_TITLE = "MIDLARP";

type Stage =
  | "darkness_open"
  | "restore"
  | "messages"
  | "gameplan"
  | "darkness"
  | "midlarp";

export interface EndingGameplanProps {
  fighterName?: string;
  goal?: string;
  data?: Content;
  runSource?: "sample" | "loading" | "personalised" | "fallback";
  chosenAction?: string;
}

export function VictoryEnding({
  fighterName = "Champion",
  goal = "",
  data = sample,
  runSource = "sample",
  chosenAction = "",
}: EndingGameplanProps = {}) {
  const [stage, setStage] = useState<Stage>("darkness_open");
  const [msgIndex, setMsgIndex] = useState(0);
  const [fading, setFading] = useState(false);
  const [showExit, setShowExit] = useState(false);
  const [exited, setExited] = useState(false);
  const exitTimerRef = useRef<number | null>(null);

  const isPersonalised = runSource === "personalised";
  const isFallback = runSource === "fallback";
  const trimmedGoal = goal.trim();

  useEffect(() => {
    tone(196, 1.1);
    return () => {
      if (exitTimerRef.current !== null) clearTimeout(exitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (stage === "darkness_open") {
      const t = window.setTimeout(() => {
        setStage("restore");
        tone(261, 1.0);
        tone(329, 1.2);
        tone(392, 1.5);
      }, 1000);
      return () => clearTimeout(t);
    }

    if (stage === "restore") {
      const t = window.setTimeout(() => {
        setStage("messages");
        setMsgIndex(0);
        setFading(false);
        tone(293, 0.9);
      }, 3900);
      return () => clearTimeout(t);
    }

    if (stage === "messages") {
      const current = FINAL_MESSAGES[msgIndex];
      const holdMs = Math.max(2800, Math.min(4600, 1700 + current.length * 28));
      const fadeTimer = window.setTimeout(() => setFading(true), holdMs - 650);
      const nextTimer = window.setTimeout(() => {
        if (msgIndex + 1 < FINAL_MESSAGES.length) {
          setMsgIndex((i) => i + 1);
          setFading(false);
          tone(261 + ((msgIndex + 1) % 3) * 33, 0.7);
        } else {
          setStage("gameplan");
          tone(329, 1.0);
        }
      }, holdMs);
      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(nextTimer);
      };
    }

    if (stage === "darkness") {
      const t = window.setTimeout(() => {
        setStage("midlarp");
        tone(196, 1.8);
        tone(293, 2.1);
        tone(392, 2.5);
      }, 1100);
      return () => clearTimeout(t);
    }

    if (stage === "midlarp" && !showExit) {
      const t = window.setTimeout(() => {
        setShowExit(true);
      }, 1100);
      return () => clearTimeout(t);
    }
  }, [stage, msgIndex, showExit]);

  function handleExitGame() {
    if (exited) return;
    try {
      window.close();
    } catch {
      // Browser prevented programmatic tab closing.
    }
    if (exitTimerRef.current !== null) clearTimeout(exitTimerRef.current);
    exitTimerRef.current = window.setTimeout(() => {
      if (!window.closed) {
        setExited(true);
      }
    }, 80);
  }

  return (
    <section
      className={"victoryEnding stage-" + stage}
      aria-label="World Tree Restoration and Final Ending"
    >
      {(stage === "restore" || stage === "messages" || stage === "gameplan") && (
        <div className="endingParticles" aria-hidden>
          {Array.from({ length: 28 }, (_, i) => (
            <span
              key={i}
              style={{
                left: ((i * 37) % 100) + "%",
                animationDelay: (i % 7) * 0.45 + "s",
                animationDuration: 5 + (i % 4) * 1.4 + "s",
              }}
            />
          ))}
        </div>
      )}

      {(stage === "messages" || stage === "gameplan") && (
        <img
          className="endingTreeBackdrop"
          src={tree}
          alt=""
          aria-hidden="true"
        />
      )}

      {stage === "restore" && (
        <div className="restoreScene">
          <img
            className="restoreTree"
            src={tree}
            alt="The World Tree restored in emerald light"
          />
          <div className="restoreLoki">
            <Loki />
          </div>
          <div className="restoreCaption">
            <h2>THE WORLD TREE LIVES.</h2>
            <p>
              Loki survives. One by one, the emerald lights return to every
              branch.
            </p>
          </div>
        </div>
      )}

      {stage === "messages" && (
        <div
          className={"messageStage " + (fading ? "fadeOut" : "fadeIn")}
          key={msgIndex}
          aria-live="polite"
        >
          <p>{FINAL_MESSAGES[msgIndex]}</p>
        </div>
      )}

      {stage === "gameplan" && (
        <div
          className="gameplanCard"
          role="region"
          aria-label="Your Personal Gameplan"
        >
          <div className="gameplanBadgeRow">
            <span
              className={
                "gameplanBadge " +
                (isPersonalised
                  ? "badgePersonalised"
                  : isFallback
                    ? "badgeFallback"
                    : "badgeSample")
              }
            >
              {isPersonalised
                ? "AI PERSONALISED RUN"
                : isFallback
                  ? "SAMPLE FALLBACK RUN (AI UNAVAILABLE)"
                  : "SAMPLE RUN"}
            </span>
          </div>
          <h2>YOUR PERSONAL GAMEPLAN</h2>
          <dl className="gameplanList">
            <dt>YOUR GOAL</dt>
            <dd>
              {trimmedGoal || "Ship something real instead of hoarding tabs"}
            </dd>
            <dt>SUMMARY</dt>
            <dd>
              {isPersonalised
                ? `Playing as ${fighterName}, you closed Doctor Goon's tailored bait (“${data.distraction}”), faced your own doubts, and protected Loki.${chosenAction ? ` Anchor chosen: “${chosenAction}”.` : ""}`
                : isFallback
                  ? `AI personalisation was unavailable during this run, so sample encounters stood in for your goal (“${trimmedGoal}”). Playing as ${fighterName}, you still defeated Doctor Goon.${chosenAction ? ` Anchor chosen: “${chosenAction}”.` : ""}`
                  : `Completed the sample journey as ${fighterName} and restored the World Tree.${chosenAction ? ` Anchor chosen: “${chosenAction}”.` : ""}`}
            </dd>
            <dt>PRACTICAL ACTIONS</dt>
            <dd className="gameplanActions">
              {data.actions.map((act, idx) => (
                <span
                  key={idx}
                  className={chosenAction === act ? "picked" : ""}
                >
                  {["✦", "◆", "★"][idx]} {act}
                </span>
              ))}
            </dd>
            <dt>YOUR NEXT 24 HOURS</dt>
            <dd className="gameplanNextStep">{data.action}</dd>
          </dl>
          <button
            type="button"
            className="gameplanContinue"
            onClick={() => setStage("darkness")}
          >
            CONTINUE →
          </button>
        </div>
      )}

      {stage === "darkness" && <div className="darkFade" aria-hidden />}

      {stage === "midlarp" && (
        <div className="midlarpStage" role="status" aria-label={FINAL_TITLE}>
          <h1>{FINAL_TITLE}</h1>
          {showExit && !exited && (
            <button
              type="button"
              className="exitGameBtn"
              onClick={handleExitGame}
            >
              EXIT GAME
            </button>
          )}
          {exited && (
            <p className="exitNotice">You can close this tab now.</p>
          )}
        </div>
      )}
    </section>
  );
}
