import { useEffect, useRef, useState } from "react";
import { Doom, type Pose } from "../Art";
import { tone } from "../audio";
import { roster, type Fighter } from "../roster";
import { Portrait } from "../Select";
import {
  applyTrialRound,
  COMBAT_BALANCE,
  createTrialState,
  type EvaluationResult,
  type Tier,
  type TrialState,
} from "./evaluator";
import { selectTrialQuestions } from "./questions";
import "./trial.css";

const TIER_REACTIONS: Record<Tier, string> = {
  BAD: "THAT ANSWER WAS SO BAD I THINK MY ARMOUR JUST LOST RESPECT FOR YOU.",
  AVERAGE: "MEDIOCRITY. THE ONLY CONSTANT IN YOUR DEVELOPMENT CAREER.",
  GOOD: "HMM. YOU MAY ACTUALLY HAVE READ THE DOCUMENTATION.",
  EXCELLENT: "WHAT?! THAT... THAT WAS ACTUALLY IMPRESSIVE!",
};

const CHARACTER_QUIPS: Record<Fighter, Record<Tier, string>> = {
  shang: {
    BAD: "Shaun, even bubble sort has more direction than that.",
    AVERAGE: "Acceptable complexity, Shaun. Unacceptable ambition.",
    GOOD: "Clean logic, Shaun. You might actually survive an interview.",
    EXCELLENT: "Shaun! A golden algorithm strike worthy of the masters!",
  },
  falcon: {
    BAD: "You cannot LARP your way out of that one, SON.",
    AVERAGE: "Nice CSS wings, SON. Pity the logic barely left the ground.",
    GOOD: "Sharp frontend instincts, SON. Keep flying.",
    EXCELLENT: "SON! That aerial wind strike nearly blew my cloak off!",
  },
  iron: {
    BAD: "All those unlimited tokens and you produced THAT, Howard Potts?",
    AVERAGE: "Howard Potts, you just threw cloud budget at a paper cut.",
    GOOD: "Solid architecture, Howard Potts. Almost worth the invoice.",
    EXCELLENT: "Howard Potts! That repulsor blast cracked my gauntlet!",
  },
  thor: {
    BAD: "One thousand confidence points and zero accuracy, Odinson.",
    AVERAGE: "You swung the hammer, Odinson, and grazed the edge.",
    GOOD: "Worthy reasoning, Odinson. Your stack trace approves.",
    EXCELLENT: "Odinson! That lightning hammer strike shook the citadel!",
  },
};

const EXCELLENT_ATTACK_NAMES: Record<Fighter, string> = {
  shang: "GOLDEN ALGORITHM STRIKE!",
  falcon: "AERIAL WIND ATTACK!",
  iron: "REPULSOR BLAST!",
  thor: "LIGHTNING HAMMER STRIKE!",
};

const DIFFICULTY_LABELS = ["EASY", "MODERATE", "DIFFICULT", "FINAL CHALLENGE"];

const ROUND_ESCALATION = [
  "Show me you deserve to protect the World Tree, apprentice.",
  "Adequate warm-up. Let us see how you handle real pressure.",
  "My patience thins. Answer with precision or fall.",
  "THE FINAL TRIAL. GIVE EVERYTHING OR PERISH!",
];

export const GOON_INTRO_LINE = "Hell answers to me.";
export const GOON_PHASE_LINE = "Your people are living stolen lives.";
export const GOON_DOOMSDAY_LINE =
  "Break my armour if you dare... yet a darker eclipse is already rising beyond this world. When Doomsday arrives, there will be nowhere left to hide.";
export const GOON_DEFEAT_SHOCK_LINE =
  "IMPOSSIBLE... YOU WERE SUPPOSED TO BE USELESS.";
export const GOON_FINAL_WORDS = "TOUCH GRASS.";

type BossCinematic =
  | { kind: "intro"; step: "darkness" | "line" }
  | { kind: "phase"; step: "line" | "doomsday" }
  | null;

type VictoryBeat = "shock" | "final_word" | null;

export function TrialBattle({
  fighter,
  onVictory,
  onRestartRun,
}: {
  fighter: Fighter;
  onVictory: () => void;
  onRestartRun: () => void;
}) {
  const [questions] = useState(() => selectTrialQuestions(fighter));
  const [battle, setBattle] = useState<TrialState>(createTrialState);
  const [answer, setAnswer] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [cinematic, setCinematic] = useState<BossCinematic>({
    kind: "intro",
    step: "darkness",
  });
  const [phaseShown, setPhaseShown] = useState(false);
  const [victoryBeat, setVictoryBeat] = useState<VictoryBeat>(null);
  const [feedback, setFeedback] = useState<{
    result: EvaluationResult;
    roundIndex: number;
  } | null>(null);
  const timerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const hero = roster.find((f) => f.id === fighter)!;
  const currentQuestion = questions[battle.round - 1];

  useEffect(() => {
    tone(98, 0.9);
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!cinematic) return;
    if (cinematic.kind === "intro" && cinematic.step === "darkness") {
      const t = window.setTimeout(() => {
        setCinematic({ kind: "intro", step: "line" });
        tone(110, 0.75);
        tone(165, 0.95);
      }, 950);
      return () => clearTimeout(t);
    }
    if (cinematic.kind === "intro" && cinematic.step === "line") {
      const t = window.setTimeout(() => setCinematic(null), 2800);
      return () => clearTimeout(t);
    }
    if (cinematic.kind === "phase" && cinematic.step === "line") {
      const t = window.setTimeout(() => {
        setCinematic({ kind: "phase", step: "doomsday" });
        tone(92, 1.0);
        tone(138, 1.2);
      }, 2800);
      return () => clearTimeout(t);
    }
    if (cinematic.kind === "phase" && cinematic.step === "doomsday") {
      const t = window.setTimeout(() => setCinematic(null), 3500);
      return () => clearTimeout(t);
    }
  }, [cinematic]);

  useEffect(() => {
    if (!victoryBeat) return;
    if (victoryBeat === "shock") {
      const t = window.setTimeout(() => {
        setVictoryBeat("final_word");
        tone(98, 1.0);
        tone(146, 0.9);
      }, 2200);
      return () => clearTimeout(t);
    }
    const t = window.setTimeout(() => {
      onVictory();
    }, 2300);
    return () => clearTimeout(t);
  }, [victoryBeat, onVictory]);

  useEffect(() => {
    if (cinematic === null && !evaluating && battle.status === "active") {
      inputRef.current?.focus();
    }
  }, [cinematic, evaluating, battle.round, battle.status]);

  function advanceCinematic() {
    if (!cinematic) return;
    if (cinematic.kind === "intro" && cinematic.step === "line") {
      setCinematic(null);
      return;
    }
    if (cinematic.kind === "phase" && cinematic.step === "line") {
      setCinematic({ kind: "phase", step: "doomsday" });
      tone(92, 1.0);
      tone(138, 1.2);
      return;
    }
    if (cinematic.kind === "phase" && cinematic.step === "doomsday") {
      setCinematic(null);
    }
  }

  function handleSubmit() {
    if (
      cinematic !== null ||
      evaluating ||
      battle.status !== "active" ||
      !answer.trim()
    )
      return;
    setEvaluating(true);
    const roundIndex = battle.round - 1;
    const next = applyTrialRound(battle, currentQuestion, answer);
    const result = next.lastEvaluation!;
    setBattle(next);
    setFeedback({ result, roundIndex });

    if (result.tier === "EXCELLENT") {
      tone(587, 0.25);
      tone(880, 0.35);
    } else if (result.tier === "GOOD") {
      tone(440, 0.22);
    } else if (result.tier === "AVERAGE") {
      tone(294, 0.22);
    } else {
      tone(130, 0.35);
    }

    if (next.status === "victory") {
      tone(196, 0.6);
      tone(130, 0.8);
      setEvaluating(false);
      setVictoryBeat("shock");
      return;
    }

    if (next.status === "defeat") tone(92, 0.9);

    timerRef.current = window.setTimeout(() => {
      setAnswer("");
      setEvaluating(false);
      if (
        next.status === "active" &&
        !phaseShown &&
        (next.round >= 3 || next.bossHp <= 150)
      ) {
        setPhaseShown(true);
        setCinematic({ kind: "phase", step: "line" });
        tone(123, 0.7);
        tone(185, 0.9);
      }
    }, 1500);
  }

  const tier = feedback?.result.tier;
  const goonPose: Pose =
    battle.status === "victory"
      ? "defeated"
      : battle.status === "defeat"
        ? "victory"
        : evaluating && tier === "EXCELLENT"
          ? "annoyed"
          : evaluating && tier === "BAD"
            ? "laughing"
            : battle.round >= 3 || phaseShown
              ? "power"
              : "angry";

  const goonDialogue =
    battle.status === "victory"
      ? victoryBeat === "final_word"
        ? GOON_FINAL_WORDS
        : GOON_DEFEAT_SHOCK_LINE
      : battle.status === "defeat"
        ? battle.defeatReason === "final_attack"
          ? "Four rounds survived, yet I still stand! Witness Doctor Goon's final strike — you are defeated!"
          : "Your defenses crumbled! Doctor Goon claims Loki's heart!"
        : feedback
          ? `${TIER_REACTIONS[feedback.result.tier]} ${CHARACTER_QUIPS[fighter][feedback.result.tier]}`
          : ROUND_ESCALATION[battle.round - 1];

  const playerPct = Math.round(
    (battle.playerHp / COMBAT_BALANCE.playerMaxHp) * 100,
  );
  const bossPct = Math.round((battle.bossHp / COMBAT_BALANCE.bossMaxHp) * 100);

  return (
    <section
      className={
        "trialScene " +
        (tier ? "tier-" + tier.toLowerCase() + " " : "") +
        (evaluating ? "animating " : "") +
        (cinematic ? "in-cinematic " : "") +
        ("status-" + battle.status)
      }
      data-fighter={fighter}
      aria-label="Doctor Goon: The Four Trials"
    >
      {cinematic ? (
        <div
          className={
            "bossCinematic kind-" + cinematic.kind + " step-" + cinematic.step
          }
          role="dialog"
          aria-live="polite"
          aria-label="Doctor Goon Encounter"
        >
          <div className="cinematicAura" aria-hidden />
          <div className="cinematicBossFigure">
            <Doom pose={cinematic.step === "darkness" || cinematic.step === "doomsday" ? "power" : "angry"} />
          </div>
          {cinematic.kind === "intro" && cinematic.step === "line" && (
            <div className="cinematicQuote" key="intro-line">
              <small>DOCTOR GOON</small>
              <blockquote>“{GOON_INTRO_LINE}”</blockquote>
              <button
                type="button"
                className="cinematicContinue"
                onClick={advanceCinematic}
              >
                FACE THE TRIALS →
              </button>
            </div>
          )}
          {cinematic.kind === "phase" && cinematic.step === "line" && (
            <div className="cinematicQuote phaseQuote" key="phase-line">
              <small>DOCTOR GOON — PHASE II</small>
              <blockquote>“{GOON_PHASE_LINE}”</blockquote>
              <button
                type="button"
                className="cinematicContinue"
                onClick={advanceCinematic}
              >
                CONTINUE →
              </button>
            </div>
          )}
          {cinematic.kind === "phase" && cinematic.step === "doomsday" && (
            <div className="cinematicQuote doomsdayQuote" key="phase-doomsday">
              <small>OMEN OF DOOMSDAY</small>
              <blockquote>“{GOON_DOOMSDAY_LINE}”</blockquote>
              <button
                type="button"
                className="cinematicContinue"
                onClick={advanceCinematic}
              >
                RESUME BATTLE →
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="trialHeader">
            <div className="hpCard playerHp">
              <div className="hpMeta">
                <strong>{hero.name}</strong>
                <span>
                  {battle.playerHp} / {COMBAT_BALANCE.playerMaxHp} HP
                </span>
              </div>
              <div className="hpTrack">
                <div className="hpFill" style={{ width: playerPct + "%" }} />
              </div>
            </div>

            <div className="roundBadge">
              <span>ROUND {battle.round}/4</span>
              <small>{DIFFICULTY_LABELS[battle.round - 1]}</small>
            </div>

            <div className="hpCard bossHp">
              <div className="hpMeta">
                <strong>Doctor Goon</strong>
                <span>
                  {battle.bossHp} / {COMBAT_BALANCE.bossMaxHp} HP
                </span>
              </div>
              <div className="hpTrack">
                <div className="hpFill" style={{ width: bossPct + "%" }} />
              </div>
            </div>
          </div>

          <div className="trialArena">
            <div className="combatant playerSide">
              <Portrait id={fighter} large />
              {feedback && feedback.result.playerDamage > 0 && (
                <span
                  className="dmgFloat playerDmg"
                  key={"p-" + feedback.roundIndex}
                >
                  -{feedback.result.playerDamage} HP
                </span>
              )}
            </div>

            <div className="combatCenter">
              {feedback && (
                <div
                  className={"evalBanner " + feedback.result.tier.toLowerCase()}
                  key={"eval-" + feedback.roundIndex}
                >
                  <strong>{feedback.result.tier}</strong>
                  <span>Score: {feedback.result.score}/100</span>
                  {feedback.result.tier === "EXCELLENT" && (
                    <em>{EXCELLENT_ATTACK_NAMES[fighter]}</em>
                  )}
                  <small>{feedback.result.feedback}</small>
                </div>
              )}
              {evaluating && tier && (
                <div
                  className={
                    "attackFx fx-" + fighter + " fx-" + tier.toLowerCase()
                  }
                  aria-hidden
                />
              )}
            </div>

            <div className="combatant bossSide">
              <Doom pose={goonPose} />
              {feedback && feedback.result.bossDamage > 0 && (
                <span
                  className="dmgFloat bossDmg"
                  key={"b-" + feedback.roundIndex}
                >
                  -{feedback.result.bossDamage} HP
                </span>
              )}
            </div>
          </div>

          <div className="goonPanel">
            <div className="goonVoice">
              <b>Doctor Goon</b>
              <p>{goonDialogue}</p>
            </div>

            {battle.status === "active" && currentQuestion && (
              <>
                <blockquote className="trialPrompt">
                  “{currentQuestion.prompt}”
                </blockquote>
                <form
                  className="answerForm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmit();
                  }}
                >
                  <textarea
                    ref={inputRef}
                    rows={3}
                    value={answer}
                    disabled={evaluating}
                    placeholder="Defend your intelligence, apprentice..."
                    onChange={(e) => setAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit();
                      }
                    }}
                  />
                  <div className="answerActions">
                    <small>Enter to submit · Shift+Enter for new line</small>
                    <button
                      type="submit"
                      className="primary"
                      disabled={evaluating || !answer.trim()}
                    >
                      {evaluating ? "EVALUATING..." : "SUBMIT ANSWER"}
                    </button>
                  </div>
                </form>
              </>
            )}

            {battle.status === "victory" && (
              <div className="trialOutcome victoryOutcome">
                <h3>VICTORY — DOCTOR GOON IS DEFEATED</h3>
                <p>
                  {victoryBeat === "final_word"
                    ? `Doctor Goon whispers his final words: “${GOON_FINAL_WORDS}”`
                    : `Doctor Goon staggers back: “${GOON_DEFEAT_SHOCK_LINE}”`}
                </p>
              </div>
            )}

            {battle.status === "defeat" && (
              <div className="trialOutcome defeatOutcome">
                <h3>DEFEATED BY DOCTOR GOON</h3>
                <p>
                  {battle.defeatReason === "final_attack"
                    ? "You endured four rounds, but Doctor Goon's remaining power overwhelmed you."
                    : "Doctor Goon's retaliation shattered your defenses."}
                </p>
                <div className="outcomeButtons">
                  <button
                    type="button"
                    className="primary"
                    onClick={onRestartRun}
                  >
                    RESTART GAME ↻
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
