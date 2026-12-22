import { useEffect, useRef } from "react";
import { Doom } from "./Art";
import { lokiGrid, lokiPalette } from "./grids";
import { Portrait } from "./Select";
import { taunts } from "./taunts";
import type { Content } from "./content";
import type { Fighter } from "./roster";
import tree from "../artwork/world-tree.png";
import "./tree.css";

export function Loki() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    lokiGrid.forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (v === ".") return;
        c.fillStyle = lokiPalette[Number(v)];
        c.fillRect(x, y, 1, 1);
      }),
    );
  }, []);
  return (
    <canvas
      className="loki"
      ref={ref}
      width={30}
      height={27}
      role="img"
      aria-label="Loki"
    />
  );
}

export function WorldTree({
  fighter,
  taking,
  choose,
  data,
  goal,
  personalised,
  chosenAction,
  onPickAction,
}: {
  fighter: Fighter;
  taking: boolean;
  choose: (help: boolean) => void;
  data?: Content;
  goal?: string;
  personalised?: boolean;
  chosenAction?: string;
  onPickAction?: (action: string) => void;
}) {
  return (
    <section className="treeScene" aria-label="The World Tree">
      <img
        className="yggdrasil"
        src={tree}
        alt="The World Tree lit by the northern lights"
      />
      <h2>The World Tree</h2>
      <div className="rootStage">
        <Doom pose={taking ? "victory" : "power"} />
        <Portrait id={fighter} />
        <Loki />
        <svg
          className="heart"
          viewBox="0 0 11 10"
          aria-label="Loki’s heart"
          role="img"
        >
          <path
            fill="#ff3063"
            d="M1 1h1V0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1Z"
          />
          <path fill="#ffd7dc" d="M2 2h2v1H3v1H2Z" />
        </svg>
      </div>
      <div className="decision">
        <p>
          <b>Doctor Goon</b>
          {taunts[fighter].demand}
        </p>
        {data && (
          <div
            className={
              "echoGrid " + (personalised ? "is-personalised" : "is-sample")
            }
          >
            <div className="echoColumn echoDoubts">
              <span className="echoHeading">
                DOCTOR GOON WEAPONISES YOUR DOUBTS
                {personalised && goal?.trim() ? ` · “${goal.trim()}”` : ""}
              </span>
              <blockquote className="goonChallenge">
                “{data.lines[1]}”
              </blockquote>
              <ul className="doubtList">
                {data.doubts.map((doubt, idx) => (
                  <li key={idx}>✕ {doubt}</li>
                ))}
              </ul>
            </div>
            <div className="echoColumn echoActions">
              <span className="echoHeading">
                PRACTICAL ACTIONS — PICK YOUR ANCHOR
              </span>
              <div className="anchorList">
                {data.actions.map((act, idx) => {
                  const badge = ["✦", "◆", "★"][idx] ?? "•";
                  const selected = chosenAction === act;
                  return (
                    <button
                      type="button"
                      key={idx}
                      disabled={taking}
                      aria-pressed={selected}
                      className={"anchorChip" + (selected ? " selected" : "")}
                      onClick={() => onPickAction?.(act)}
                    >
                      <span>{badge}</span> {act}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        <p>
          <b>Loki</b>My heart keeps these branches alive. You can still say no.
        </p>
        <div className="choiceButtons">
          <button disabled={taking} onClick={() => choose(true)}>
            Help Doctor Goon take the heart
          </button>
          <button disabled={taking} onClick={() => choose(false)}>
            Refuse and protect Loki
          </button>
        </div>
      </div>
    </section>
  );
}
