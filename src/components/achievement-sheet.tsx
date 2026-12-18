import { useState } from "react";
import {
  CRYSTAL_NAME,
  GOALS,
  crewDetail,
  goalProgress,
  type AchievementSave,
  type Goal,
  type Tally,
  type UnlockFlags,
} from "@/game/achievements";
import { runnerLabel } from "@/game/runners";

function CrystalMark() {
  return <img className="rail-crystal-mark" src="/brand/diamond-skull.png" alt="" />;
}

function crewLine(tally: Tally, unlocked: UnlockFlags) {
  const parts = [
    `${runnerLabel("APECAT")} ${tally.rides.APECAT}`,
    `${runnerLabel("BOGGY")} ${tally.rides.BOGGY}`,
    `${runnerLabel("GIMBO")} ${tally.rides.GIMBO}`,
    `${runnerLabel("XMASAPECAT")} ${tally.rides.XMASAPECAT}`,
  ];
  if (unlocked.pinky) parts.push(`${runnerLabel("PINKY")} ${tally.rides.PINKY}`);
  if (unlocked.koko) parts.push(`${runnerLabel("KOKO")} ${tally.rides.KOKO}`);
  if (unlocked.spooky) parts.push(`${runnerLabel("SPOOKY")} ${tally.rides.SPOOKY}`);
  if (unlocked.ramdawg) parts.push(`${runnerLabel("RAMDAWG")} ${tally.rides.RAMDAWG}`);
  if (unlocked.otter) parts.push(`${runnerLabel("OTTER")} ${tally.rides.OTTER}`);
  if (unlocked.figge) parts.push(`${runnerLabel("FIGGE")} ${tally.rides.FIGGE}`);
  if (unlocked.thehodlr) parts.push(`${runnerLabel("THEHODLR")} ${tally.rides.THEHODLR}`);
  if (unlocked.afterape) parts.push(`${runnerLabel("AFTERAPE")} ${tally.rides.AFTERAPE}`);
  if (unlocked.deadbeaver) parts.push(`${runnerLabel("DEADBEAVER")} ${tally.rides.DEADBEAVER}`);
  if (unlocked.quit) parts.push(`${runnerLabel("QUIT")} ${tally.rides.QUIT}`);
  if (unlocked.dupes) parts.push(`${runnerLabel("DUPES")} ${tally.rides.DUPES}`);
  if (unlocked.boggybond) parts.push(`${runnerLabel("BOGGYBOND")} ${tally.rides.BOGGYBOND}`);
  if (unlocked.gigatron) parts.push(`${runnerLabel("GIGATRON")} ${tally.rides.GIGATRON}`);
  if (unlocked.gimbopope) parts.push(`${runnerLabel("GIMBOPOPE")} ${tally.rides.GIMBOPOPE}`);
  if (unlocked.goldfinger) parts.push(`${runnerLabel("GOLDFINGER")} ${tally.rides.GOLDFINGER}`);
  if (unlocked.beeple) parts.push(`${runnerLabel("BEEPLE")} ${tally.rides.BEEPLE}`);
  if (unlocked.saint) parts.push(`${runnerLabel("SAINT")} ${tally.rides.SAINT}`);
  if (unlocked.dibs) parts.push(`${runnerLabel("DIBS")} ${tally.rides.DIBS}`);
  if (unlocked.slimshady) parts.push(`${runnerLabel("SLIMSHADY")} ${tally.rides.SLIMSHADY}`);
  if (unlocked.lilredmercy) parts.push(`${runnerLabel("LILREDMERCY")} ${tally.rides.LILREDMERCY}`);
  if (unlocked.blacknicholson) parts.push(`${runnerLabel("BLACKNICHOLSON")} ${tally.rides.BLACKNICHOLSON}`);
  if (unlocked.grimyfrankie) parts.push(`${runnerLabel("GRIMYFRANKIE")} ${tally.rides.GRIMYFRANKIE}`);
  if (unlocked.dpuck) parts.push(`${runnerLabel("DPUCK")} ${tally.rides.DPUCK}`);
  if (unlocked.ryoshipain) parts.push(`${runnerLabel("RYOSHIPAIN")} ${tally.rides.RYOSHIPAIN}`);
  if (unlocked.jafbot) parts.push(`${runnerLabel("JAFBOT")} ${tally.rides.JAFBOT}`);
  if (unlocked.j4van) parts.push(`${runnerLabel("J4VAN")} ${tally.rides.J4VAN}`);
  if (unlocked.lampseternal) parts.push(`${runnerLabel("LAMPSETERNAL")} ${tally.rides.LAMPSETERNAL}`);
  if (unlocked.chris) parts.push(`${runnerLabel("CHRIS")} ${tally.rides.CHRIS}`);
  if (unlocked.boggymosiac) parts.push(`${runnerLabel("BOGGYMOSIAC")} ${tally.rides.BOGGYMOSIAC}`);
  if (unlocked.boggyclaus) parts.push(`${runnerLabel("BOGGYCLAUS")} ${tally.rides.BOGGYCLAUS}`);
  if (unlocked.blackbull) parts.push(`${runnerLabel("BLACKBULL")} ${tally.rides.BLACKBULL}`);
  if (unlocked.soltrain) parts.push(`${runnerLabel("SOLTRAIN")} ${tally.rides.SOLTRAIN}`);
  if (unlocked.dippy) parts.push(`${runnerLabel("DIPPY")} ${tally.rides.DIPPY}`);
  if (unlocked.cz) parts.push(`${runnerLabel("CZ")} ${tally.rides.CZ}`);
  if (unlocked.gma) parts.push(`${runnerLabel("GMA")} ${tally.rides.GMA}`);
  if (unlocked.gmamutant) parts.push(`${runnerLabel("GMAMUTANT")} ${tally.rides.GMAMUTANT}`);
  if (unlocked.sammi) parts.push(`${runnerLabel("SAMMI")} ${tally.rides.SAMMI}`);
  if (unlocked.raf) parts.push(`${runnerLabel("RAF")} ${tally.rides.RAF}`);
  if (unlocked.rara) parts.push(`${runnerLabel("RARA")} ${tally.rides.RARA}`);
  if (unlocked.adamweitsman) parts.push(`${runnerLabel("ADAMWEITSMAN")} ${tally.rides.ADAMWEITSMAN}`);
  if (unlocked.diiirk) parts.push(`${runnerLabel("DIIIRK")} ${tally.rides.DIIIRK}`);
  if (unlocked.nina) parts.push(`${runnerLabel("NINA")} ${tally.rides.NINA}`);
  if (unlocked.jokerolykos) parts.push(`${runnerLabel("JOKEROLYKOS")} ${tally.rides.JOKEROLYKOS}`);
  if (unlocked.aiogytttv) parts.push(`${runnerLabel("AIOGYTTTV")} ${tally.rides.AIOGYTTTV}`);
  if (unlocked.squiddy) parts.push(`${runnerLabel("SQUIDDY")} ${tally.rides.SQUIDDY}`);
  if (unlocked.three69) parts.push(`${runnerLabel("THREE69")} ${tally.rides.THREE69}`);
  if (unlocked.abpeth) parts.push(`${runnerLabel("ABPETH")} ${tally.rides.ABPETH}`);
  if (unlocked.jokersmutant) parts.push(`${runnerLabel("JOKERSMUTANT")} ${tally.rides.JOKERSMUTANT}`);
  if (unlocked.elien) parts.push(`${runnerLabel("ELIEN")} ${tally.rides.ELIEN}`);
  if (unlocked.pointfarmcap) parts.push(`${runnerLabel("POINTFARMCAP")} ${tally.rides.POINTFARMCAP}`);
  if (unlocked.junaidsprincess) parts.push(`${runnerLabel("JUNAIDSPRINCESS")} ${tally.rides.JUNAIDSPRINCESS}`);
  if (unlocked.frostyz) parts.push(`${runnerLabel("FROSTYZ")} ${tally.rides.FROSTYZ}`);
  if (unlocked.gratefulape) parts.push(`${runnerLabel("GRATEFULAPE")} ${tally.rides.GRATEFULAPE}`);
  if (unlocked.tjthecreator) parts.push(`${runnerLabel("TJTHECREATOR")} ${tally.rides.TJTHECREATOR}`);
  if (unlocked.lampshade) parts.push(`${runnerLabel("LAMPSHADE")} ${tally.rides.LAMPSHADE}`);
  if (unlocked.tropical) parts.push(`${runnerLabel("TROPICAL")} ${tally.rides.TROPICAL}`);
  if (unlocked.minister) parts.push(`${runnerLabel("MINISTER")} ${tally.rides.MINISTER}`);
  if (unlocked.lampeye) parts.push(`${runnerLabel("LAMPEYE")} ${tally.rides.LAMPEYE}`);
  if (unlocked.mrblack) parts.push(`${runnerLabel("MRBLACK")} ${tally.rides.MRBLACK}`);
  return ` · ${parts.join(" · ")}`;
}

function GoalRow({
  goal,
  tally,
  claimed,
  unlocked,
}: {
  goal: Goal;
  tally: Tally;
  claimed: boolean;
  unlocked: UnlockFlags;
}) {
  const current = goalProgress(goal, tally, unlocked);
  const done = claimed;
  const width = `${Math.round((current / goal.target) * 100)}%`;
  return (
    <li className={done ? "rail-goal is-done" : "rail-goal"}>
      <div className="rail-goal-top">
        <strong>{goal.title}</strong>
        <span>{done ? "Paid" : `${goal.skulls} skull${goal.skulls === 1 ? "" : "s"}`}</span>
      </div>
      <p>{goal.id === "week-crew" ? crewDetail(unlocked) : goal.detail}</p>
      <div className="rail-goal-bar" aria-hidden="true">
        <span style={{ width }} />
      </div>
      <p className="rail-goal-count">
        {current.toLocaleString()} / {goal.target.toLocaleString()}
        {goal.id === "week-crew" ? crewLine(tally, unlocked) : ""}
      </p>
    </li>
  );
}

function SkullBalance({ save }: { save: AchievementSave }) {
  return (
    <div className="rail-crystal">
      <CrystalMark />
      <div>
        <p className="rail-kicker">{CRYSTAL_NAME}</p>
        <strong>{save.skulls.toLocaleString()}</strong>
            <p>Earned by finishing runs, and every 100 Shield, Magnet, and Surge skulls. No cash value.</p>
      </div>
    </div>
  );
}

export function AchievementSheet({
  save,
  onClose,
}: {
  save: AchievementSave;
  onClose: () => void;
}) {
  const [pane, setPane] = useState<"daily" | "weekly" | null>(null);
  const unlocked = {
    pinky: save.pinky,
    koko: save.koko,
    spooky: save.spooky,
    ramdawg: save.ramdawg,
    otter: save.otter,
    figge: save.figge,
    thehodlr: save.thehodlr,
    afterape: save.afterape,
    deadbeaver: save.deadbeaver,
    quit: save.quit,
    dupes: save.dupes,
    boggybond: save.boggybond,
    gigatron: save.gigatron,
    gimbopope: save.gimbopope,
    goldfinger: save.goldfinger,
    beeple: save.beeple,
    saint: save.saint,
    dibs: save.dibs,
    slimshady: save.slimshady,
    lilredmercy: save.lilredmercy,
    blacknicholson: save.blacknicholson,
    grimyfrankie: save.grimyfrankie,
    dpuck: save.dpuck,
    ryoshipain: save.ryoshipain,
    jafbot: save.jafbot,
    j4van: save.j4van,
    lampseternal: save.lampseternal,
    chris: save.chris,
    boggymosiac: save.boggymosiac,
    boggyclaus: save.boggyclaus,
    blackbull: save.blackbull,
    soltrain: save.soltrain,
    dippy: save.dippy,
    cz: save.cz,
    gma: save.gma,
    gmamutant: save.gmamutant,
    sammi: save.sammi,
    raf: save.raf,
    rara: save.rara,
    adamweitsman: save.adamweitsman,
    diiirk: save.diiirk,
    nina: save.nina,
    jokerolykos: save.jokerolykos,
    aiogytttv: save.aiogytttv,
    squiddy: save.squiddy,
    three69: save.three69,
    abpeth: save.abpeth,
    jokersmutant: save.jokersmutant,
    elien: save.elien,
    pointfarmcap: save.pointfarmcap,
    junaidsprincess: save.junaidsprincess,
    frostyz: save.frostyz,
    gratefulape: save.gratefulape,
    tjthecreator: save.tjthecreator,
    lampshade: save.lampshade,
    tropical: save.tropical,
    minister: save.minister,
    lampeye: save.lampeye,
    mrblack: save.mrblack,
  };
  const daily = GOALS.filter((goal) => goal.period === "daily");
  const weekly = GOALS.filter((goal) => goal.period === "weekly");
  return (
    <div className="rail-sheet">
      <div className="rail-stats-windows rail-achieve-windows" data-pane={pane ?? ""}>
        <div className="rail-stats-switch">
          <div className="rail-stats-switch-row">
            <button type="button" className={pane === "daily" ? "is-on" : ""} onClick={() => setPane("daily")}>
              Daily
            </button>
            <button
              type="button"
              className={pane === "weekly" ? "is-personal is-on" : "is-personal"}
              onClick={() => setPane("weekly")}
            >
              Weekly
            </button>
          </div>
          <button type="button" className="rail-stats-switch-close" onClick={onClose}>
            Close
          </button>
        </div>
        <section className="rail-card rail-board rail-stats-window rail-achieve-window rail-achieve-daily">
          <div className="rail-board-head">
            <p className="rail-kicker">Daily</p>
            <button type="button" onClick={onClose}>
              Close
            </button>
          </div>
          <SkullBalance save={save} />
          <p className="rail-sub">Resets at midnight UTC.</p>
          <ul className="rail-goals">
            {daily.map((goal) => (
              <GoalRow
                key={goal.id}
                goal={goal}
                tally={save.daily}
                claimed={save.claims.includes(`${save.dailyKey}:${goal.id}`)}
                unlocked={unlocked}
              />
            ))}
          </ul>
        </section>
        <section className="rail-card rail-board rail-stats-window rail-stats-personal rail-achieve-window rail-achieve-weekly">
          <div className="rail-board-head">
            <p className="rail-kicker">Weekly</p>
            <button type="button" onClick={onClose}>
              Close
            </button>
          </div>
          <p className="rail-sub">Resets Monday at midnight UTC.</p>
          <ul className="rail-goals">
            {weekly.map((goal) => (
              <GoalRow
                key={goal.id}
                goal={goal}
                tally={save.weekly}
                claimed={save.claims.includes(`${save.weeklyKey}:${goal.id}`)}
                unlocked={unlocked}
              />
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
