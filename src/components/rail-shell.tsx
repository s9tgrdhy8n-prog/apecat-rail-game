import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pause, Play, Bell, BellOff, Volume2, VolumeX, SkipForward } from "lucide-react";
import { AchievementSheet } from "@/components/achievement-sheet";
import {
  adoptServerAchievements,
  AFTERAPE_COST,
  BOGGYBOND_COST,
  DEADBEAVER_COST,
  DUPES_COST,
  FIGGE_COST,
  GIGATRON_COST,
  GIMBOPOPE_COST,
  GOLDFINGER_COST,
  BEEPLE_COST,
  SAINT_COST,
  DIBS_COST,
  SLIMSHADY_COST,
  LILREDMERCY_COST,
  BLACKNICHOLSON_COST,
  GRIMYFRANKIE_COST,
  DPUCK_COST,
  RYOSHIPAIN_COST,
  JAFBOT_COST,
  J4VAN_COST,
  LAMPSETERNAL_COST,
  CHRIS_COST,
  BOGGYMOSIAC_COST,
  BOGGYCLAUS_COST,
  BLACKBULL_COST,
  SOLTRAIN_COST,
  DIPPY_COST,
  CZ_COST,
  GMA_COST,
  GMAMUTANT_COST,
  SAMMI_COST,
  RAF_COST,
  RARA_COST,
  ADAMWEITSMAN_COST,
  DIIIRK_COST,
  NINA_COST,
  JOKEROLYKOS_COST,
  AIOGYTTTV_COST,
  SQUIDDY_COST,
  THREE69_COST,
  ABPETH_COST,
  JOKERSMUTANT_COST,
  ELIEN_COST,
  POINTFARMCAP_COST,
  JUNAIDSPRINCESS_COST,
  FROSTYZ_COST,
  GRATEFULAPE_COST,
  TJTHECREATOR_COST,
  LAMPSHADE_COST,
  TROPICAL_COST,
  MINISTER_COST,
  LAMPEYE_COST,
  MRBLACK_COST,
  GOALS,
  KOKO_COST,
  OTTER_COST,
  PINKY_COST,
  QUIT_COST,
  RAMDAWG_COST,
  SPOOKY_COST,
  THEHODLR_COST,
  type AchievementSave,
  type AchievementSnapshot,
  type Goal,
} from "@/game/achievements";
import { RailVs } from "@/components/rail-vs";
import { RunnerStage } from "@/components/runner-stage";
import { EMPTY_HUD, type Hud, type Nudge, type RailApi, type RunnerName, type StageBundle } from "@/game/types";
import { beginRun, claimName, claimReward, EMPTY_SKULLS, getBoard, getGhost, getStatBoard, getStats, loginName, recordPlay, setPassword as savePassword, submitRun, syncDiamonds, tickRun, unlockRunner, type BoardPeriod, type BoardState, type RailStats, type SkullCounts, type StatBoard, type StatMetric } from "@/game/board";
import { encodeGhost } from "@/game/replay";
import { ensurePlayerToken, forgetPlayerToken } from "@/game/player-token";
import { GAME_VERSION } from "@/game/version";
import { runnerHandle, runnerLabel } from "@/game/runners";
const COIN_ICON = "/brand/apecat-coin-face.png";
const DIAMOND_ICON = "/brand/diamond-skull.png";
const DIAMOND_MARK = "/brand/diamond-skull-clear.png";

const SKULLS: { id: keyof SkullCounts; name: string; src: string; blurb: string }[] = [
  {
    id: "shield",
    name: "Shield",
    src: "/brand/skull-shield.png",
    blurb: "One free hit. It stays until that hit, and the rings circle you the whole time. That hit also clears Magnet and Surge.",
  },
  {
    id: "magnet",
    name: "Magnet",
    src: "/brand/skull-magnet.png",
    blurb: "Lasts 8 seconds. Grabs coins beside you, above you when you run under them, and below you when you jump over. Picking up another Magnet sets the clock back to 8. Stacks with Surge.",
  },
  {
    id: "surge",
    name: "Surge",
    src: "/brand/skull-surge.png",
    blurb: "Lasts 8 seconds and doubles coin points. Picking up another Surge sets the clock back to 8. Stacks with Magnet until a Shield hit.",
  },
];

function DiamondCollected({ count }: { count: number }) {
  return (
    <>
      <h3 className="rail-kicker">Diamond Skulls collected</h3>
      <ul className="rail-skulls">
        <li>
          <img className="rail-diamond-stat" src={DIAMOND_ICON} alt="" />
          <span>Diamond Skulls</span>
          <strong>{count.toLocaleString()}</strong>
        </li>
      </ul>
    </>
  );
}

function SkullCountsList({ counts }: { counts: SkullCounts }) {
  return (
    <ul className="rail-skulls">
      {SKULLS.map((skull) => (
        <li key={skull.id}>
          <img src={skull.src} alt="" />
          <span>{skull.name}</span>
          <strong>{counts[skull.id].toLocaleString()}</strong>
        </li>
      ))}
    </ul>
  );
}

const RUNNERS: { name: RunnerName; src: string }[] = [
  { name: "APECAT", src: "/brand/apecat.jpg" },
  { name: "BOGGY", src: "/brand/boggy.jpg" },
  { name: "GIMBO", src: "/brand/gimbo.jpg" },
  { name: "PINKY", src: "/brand/pinky.png" },
  { name: "KOKO", src: "/brand/koko.png" },
  { name: "SPOOKY", src: "/brand/spooky.png" },
  { name: "RAMDAWG", src: "/brand/ramdawg.png" },
  { name: "OTTER", src: "/brand/otter.png" },
  { name: "FIGGE", src: "/brand/figge.png" },
  { name: "THEHODLR", src: "/brand/thehodlr.png" },
  { name: "AFTERAPE", src: "/brand/afterape.png" },
  { name: "DEADBEAVER", src: "/brand/deadbeaver.png" },
  { name: "QUIT", src: "/brand/quit.png" },
  { name: "DUPES", src: "/brand/dupes.png" },
  { name: "BOGGYBOND", src: "/brand/boggybond.png" },
  { name: "GIGATRON", src: "/brand/gigatron.png" },
  { name: "GIMBOPOPE", src: "/brand/gimbopope.png" },
  { name: "GOLDFINGER", src: "/brand/goldfinger.jpg" },
  { name: "BEEPLE", src: "/brand/beeple.jpg" },
  { name: "SAINT", src: "/brand/saint.jpg" },
  { name: "DIBS", src: "/brand/dibs.jpg" },
  { name: "SLIMSHADY", src: "/brand/slimshady.jpg" },
  { name: "LILREDMERCY", src: "/brand/lilredmercy.jpg" },
  { name: "BLACKNICHOLSON", src: "/brand/blacknicholson.jpg" },
  { name: "GRIMYFRANKIE", src: "/brand/grimyfrankie.jpg" },
  { name: "DPUCK", src: "/brand/dpuck.jpg" },
  { name: "RYOSHIPAIN", src: "/brand/ryoshipain.jpg" },
  { name: "JAFBOT", src: "/brand/jafbot.jpg" },
  { name: "J4VAN", src: "/brand/j4van.jpg" },
  { name: "LAMPSETERNAL", src: "/brand/lampseternal.jpg" },
  { name: "CHRIS", src: "/brand/chris.jpg" },
  { name: "BOGGYMOSIAC", src: "/brand/boggymosiac.jpg" },
  { name: "BOGGYCLAUS", src: "/brand/boggyclaus.jpg" },
  { name: "BLACKBULL", src: "/brand/blackbull.jpg" },
  { name: "SOLTRAIN", src: "/brand/soltrain.jpg" },
  { name: "DIPPY", src: "/brand/dippy.jpg" },
  { name: "CZ", src: "/brand/cz.jpg" },
  { name: "GMA", src: "/brand/gma.jpg" },
  { name: "GMAMUTANT", src: "/brand/gmamutant.jpg" },
  { name: "SAMMI", src: "/brand/sammi.jpg" },
  { name: "RAF", src: "/brand/raf.jpg" },
  { name: "RARA", src: "/brand/rara.jpg" },
  { name: "ADAMWEITSMAN", src: "/brand/adamweitsman.jpg" },
  { name: "DIIIRK", src: "/brand/diiirk.jpg" },
  { name: "NINA", src: "/brand/nina.jpg" },
  { name: "JOKEROLYKOS", src: "/brand/jokerolykos.jpg" },
  { name: "AIOGYTTTV", src: "/brand/aiogytttv.jpg" },
  { name: "SQUIDDY", src: "/brand/squiddy.jpg" },
  { name: "THREE69", src: "/brand/three69.jpg" },
  { name: "ABPETH", src: "/brand/abpeth.jpg" },
  { name: "JOKERSMUTANT", src: "/brand/jokersmutant.jpg" },
  { name: "ELIEN", src: "/brand/elien.jpg" },
  { name: "XMASAPECAT", src: "/brand/xmasapecat.jpg" },
  { name: "POINTFARMCAP", src: "/brand/pointfarmcap.jpg" },
  { name: "JUNAIDSPRINCESS", src: "/brand/junaidsprincess.jpg" },
  { name: "FROSTYZ", src: "/brand/frostyz.jpg" },
  { name: "GRATEFULAPE", src: "/brand/gratefulape.jpg" },
  { name: "TJTHECREATOR", src: "/brand/tjthecreator.jpg" },
  { name: "LAMPSHADE", src: "/brand/lampshade.jpg" },
  { name: "TROPICAL", src: "/brand/tropical.jpg" },
  { name: "MINISTER", src: "/brand/minister.jpg" },
  { name: "LAMPEYE", src: "/brand/lampeye.jpg" },
  { name: "MRBLACK", src: "/brand/mrblack.jpg" },
];
const KIDS_SPEEDS = [
  { id: "1", label: "1×", mult: 1 },
  { id: "2", label: "2×", mult: 2 },
  { id: "3", label: "3×", mult: 3 },
  { id: "4", label: "4×", mult: 4 },
  { id: "5", label: "5×", mult: 5 },
] as const;

type PracticeRun = { score: number; meters: number; runner: RunnerName };

const MOBILE_KEY = "apecat-rail-mobile";
const QUIET_KEY = "apecat-rail-quiet";
const CLEAR_KEY = "apecat-rail-clear";
const PERIODS: { id: BoardPeriod; label: string }[] = [
  { id: "day", label: "Daily" },
  { id: "week", label: "Weekly" },
  { id: "month", label: "Monthly" },
  { id: "all", label: "All-time" },
];
const STAT_METRICS: { id: StatMetric; label: string }[] = [
  { id: "time", label: "Playtime" },
  { id: "skulls", label: "Skulls" },
  { id: "coins", label: "Coins" },
];

function formatPlay(total: number) {
  const seconds = Math.max(0, Math.floor(total));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${secs}s`;
  return `${secs}s`;
}

function formatStat(metric: StatMetric, value: number) {
  if (metric === "time") return formatPlay(value);
  return value.toLocaleString();
}

function PeriodTabs({ value, onPick }: { value: BoardPeriod; onPick: (period: BoardPeriod) => void }) {
  return (
    <div className="rail-period" role="group" aria-label="Time window">
      {PERIODS.map((period) => (
        <button key={period.id} type="button" className={value === period.id ? "is-on" : ""} onClick={() => onPick(period.id)}>
          {period.label}
        </button>
      ))}
    </div>
  );
}

function RunnerTimes({ rows }: { rows: { name: string; seconds: number }[] }) {
  return (
    <div className="rail-runner-times">
      <dl className="rail-stats">
        {rows.map((row) => (
          <div key={row.name}>
            <dt>{runnerLabel(row.name)}</dt>
            <dd>{formatPlay(row.seconds)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const HUD_TICK = new Set<keyof Hud>([
  "coins",
  "meters",
  "score",
  "speed",
  "seconds",
  "magnetLeft",
  "surgeLeft",
]);

function sameHudShell(a: Hud, b: Hud) {
  for (const key of Object.keys(a) as (keyof Hud)[]) {
    if (HUD_TICK.has(key)) continue;
    if (a[key] !== b[key]) return false;
  }
  return true;
}

function RunFigures({
  hud,
  quiet,
  onQuiet,
  sink,
}: {
  hud: Hud;
  quiet: boolean;
  onQuiet: () => void;
  sink: { current: (next: Hud) => void };
}) {
  const [live, setLive] = useState(hud);
  sink.current = (next) => setLive(next);
  useLayoutEffect(() => {
    setLive(hud);
  }, [hud]);
  useLayoutEffect(() => {
    return () => {
      sink.current = () => {};
    };
  }, [sink]);
  return (
    <>
      <div className="rail-stat rail-stat-coins" aria-label={`${live.coins} $APECAT COIN collected`}>
        <img className="rail-coin-icon" src={COIN_ICON} alt="" />
        <strong>{live.coins}</strong>
      </div>
      <div className="rail-stat rail-stat-mid">
        <strong>{live.meters}m</strong>
        <span>{live.score.toLocaleString()} pts</span>
        <span className="rail-buff-row">
          {live.buff ? (
            <span className="rail-buffs">
              {live.buff
                .split(/\s+/)
                .filter(Boolean)
                .map((bit) => (
                  <span
                    key={bit}
                    className="rail-buff"
                    data-buff={bit.startsWith("x") ? "combo" : bit.toLowerCase()}
                  >
                    {bit}
                    {bit === "MAGNET" && live.magnetLeft > 0 ? ` ${live.magnetLeft}` : ""}
                    {bit === "SURGE" && live.surgeLeft > 0 ? ` ${live.surgeLeft}` : ""}
                  </span>
                ))}
            </span>
          ) : null}
          <button
            type="button"
            className={quiet ? "rail-quiet is-on" : "rail-quiet"}
            aria-pressed={quiet}
            aria-label={quiet ? "Show collect notices" : "Hide collect notices"}
            onClick={onQuiet}
          >
            {quiet ? <BellOff size={14} /> : <Bell size={14} />}
          </button>
        </span>
      </div>
    </>
  );
}

export function RailShell() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const apiRef = useRef<RailApi | null>(null);
  const swipe = useRef<{
    x: number;
    y: number;
    id: number;
    held: "jump" | "slide" | null;
    used: boolean;
  } | null>(null);
  const jumpDown = useRef(false);
  const slideDown = useRef(false);
  const [hud, setHud] = useState<Hud>(EMPTY_HUD);
  const [token, setToken] = useState("");
  const [board, setBoard] = useState<BoardState | null>(null);
  const [boardOpen, setBoardOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [statsPane, setStatsPane] = useState<"global" | "personal" | "boards" | null>(null);
  const [boardPeriod, setBoardPeriod] = useState<BoardPeriod>("all");
  const [statMetric, setStatMetric] = useState<StatMetric>("time");
  const [statPeriod, setStatPeriod] = useState<BoardPeriod>("all");
  const [statBoard, setStatBoard] = useState<StatBoard | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [clearScreen, setClearScreen] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);
  const [achOpen, setAchOpen] = useState(false);
  const [ach, setAch] = useState<AchievementSave | null>(null);
  const [justEarned, setJustEarned] = useState<Goal[]>([]);
  const [pickupFill, setPickupFill] = useState(0);
  const [diamondPop, setDiamondPop] = useState(0);
  const [bankedThisRun, setBankedThisRun] = useState(0);
  const seenBundles = useRef(0);
  const [pinkyUnlocked, setPinkyUnlocked] = useState(false);
  const [kokoUnlocked, setKokoUnlocked] = useState(false);
  const [spookyUnlocked, setSpookyUnlocked] = useState(false);
  const [ramdawgUnlocked, setRamdawgUnlocked] = useState(false);
  const [otterUnlocked, setOtterUnlocked] = useState(false);
  const [figgeUnlocked, setFiggeUnlocked] = useState(false);
  const [thehodlrUnlocked, setThehodlrUnlocked] = useState(false);
  const [afterapeUnlocked, setAfterapeUnlocked] = useState(false);
  const [deadbeaverUnlocked, setDeadbeaverUnlocked] = useState(false);
  const [quitUnlocked, setQuitUnlocked] = useState(false);
  const [dupesUnlocked, setDupesUnlocked] = useState(false);
  const [boggybondUnlocked, setBoggybondUnlocked] = useState(false);
  const [gigatronUnlocked, setGigatronUnlocked] = useState(false);
  const [gimbopopeUnlocked, setGimbopopeUnlocked] = useState(false);
  const [goldfingerUnlocked, setGoldfingerUnlocked] = useState(false);
  const [beepleUnlocked, setBeepleUnlocked] = useState(false);
  const [saintUnlocked, setSaintUnlocked] = useState(false);
  const [dibsUnlocked, setDibsUnlocked] = useState(false);
  const [slimshadyUnlocked, setSlimshadyUnlocked] = useState(false);
  const [lilredmercyUnlocked, setLilredmercyUnlocked] = useState(false);
  const [blacknicholsonUnlocked, setBlacknicholsonUnlocked] = useState(false);
  const [grimyfrankieUnlocked, setGrimyfrankieUnlocked] = useState(false);
  const [dpuckUnlocked, setDpuckUnlocked] = useState(false);
  const [ryoshipainUnlocked, setRyoshipainUnlocked] = useState(false);
  const [jafbotUnlocked, setJafbotUnlocked] = useState(false);
  const [j4vanUnlocked, setJ4vanUnlocked] = useState(false);
  const [lampseternalUnlocked, setLampseternalUnlocked] = useState(false);
  const [chrisUnlocked, setChrisUnlocked] = useState(false);
  const [boggymosiacUnlocked, setBoggymosiacUnlocked] = useState(false);
  const [boggyclausUnlocked, setBoggyclausUnlocked] = useState(false);
  const [blackbullUnlocked, setBlackbullUnlocked] = useState(false);
  const [soltrainUnlocked, setSoltrainUnlocked] = useState(false);
  const [dippyUnlocked, setDippyUnlocked] = useState(false);
  const [czUnlocked, setCzUnlocked] = useState(false);
  const [gmaUnlocked, setGmaUnlocked] = useState(false);
  const [gmamutantUnlocked, setGmamutantUnlocked] = useState(false);
  const [sammiUnlocked, setSammiUnlocked] = useState(false);
  const [rafUnlocked, setRafUnlocked] = useState(false);
  const [raraUnlocked, setRaraUnlocked] = useState(false);
  const [adamweitsmanUnlocked, setAdamweitsmanUnlocked] = useState(false);
  const [diiirkUnlocked, setDiiirkUnlocked] = useState(false);
  const [ninaUnlocked, setNinaUnlocked] = useState(false);
  const [jokerolykosUnlocked, setJokerolykosUnlocked] = useState(false);
  const [aiogytttvUnlocked, setAiogytttvUnlocked] = useState(false);
  const [squiddyUnlocked, setSquiddyUnlocked] = useState(false);
  const [three69Unlocked, setThree69Unlocked] = useState(false);
  const [abpethUnlocked, setAbpethUnlocked] = useState(false);
  const [jokersmutantUnlocked, setJokersmutantUnlocked] = useState(false);
  const [elienUnlocked, setElienUnlocked] = useState(false);
  const [pointfarmcapUnlocked, setPointfarmcapUnlocked] = useState(false);
  const [junaidsprincessUnlocked, setJunaidsprincessUnlocked] = useState(false);
  const [frostyzUnlocked, setFrostyzUnlocked] = useState(false);
  const [gratefulapeUnlocked, setGratefulapeUnlocked] = useState(false);
  const [tjthecreatorUnlocked, setTjthecreatorUnlocked] = useState(false);
  const [lampshadeUnlocked, setLampshadeUnlocked] = useState(false);
  const [tropicalUnlocked, setTropicalUnlocked] = useState(false);
  const [ministerUnlocked, setMinisterUnlocked] = useState(false);
  const [lampeyeUnlocked, setLampeyeUnlocked] = useState(false);
  const [mrblackUnlocked, setMrblackUnlocked] = useState(false);
  const [stats, setStats] = useState<RailStats | null>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [authMode, setAuthMode] = useState<"claim" | "login">("claim");
  const [nameError, setNameError] = useState("");
  const [claiming, setClaiming] = useState(false);
  const [rewardOpen, setRewardOpen] = useState(false);
  const [rewardBusy, setRewardBusy] = useState(false);
  const [rewardNote, setRewardNote] = useState("");
  const [mobile, setMobile] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [stage, setStage] = useState<StageBundle | null>(null);
  const [practice, setPractice] = useState(false);
  const [kidsOpen, setKidsOpen] = useState(false);
  const [vsOpen, setVsOpen] = useState(false);
  const [vsHelp, setVsHelp] = useState(false);
  const [vsCode, setVsCode] = useState<string | null>(null);
  const [railApi, setRailApi] = useState<RailApi | null>(null);
  const [kidsStyle, setKidsStyle] = useState<"dodge" | "full">("dodge");
  const [kidsSpeed, setKidsSpeed] = useState<(typeof KIDS_SPEEDS)[number]["id"]>("1");
  const [sessionRuns, setSessionRuns] = useState<PracticeRun[]>([]);
  const posted = useRef(new Set<number>());
  const pinkyRef = useRef(false);
  const kokoRef = useRef(false);
  const spookyRef = useRef(false);
  const ramdawgRef = useRef(false);
  const otterRef = useRef(false);
  const figgeRef = useRef(false);
  const thehodlrRef = useRef(false);
  const afterapeRef = useRef(false);
  const deadbeaverRef = useRef(false);
  const quitRef = useRef(false);
  const dupesRef = useRef(false);
  const boggybondRef = useRef(false);
  const gigatronRef = useRef(false);
  const gimbopopeRef = useRef(false);
  const goldfingerRef = useRef(false);
  const beepleRef = useRef(false);
  const saintRef = useRef(false);
  const dibsRef = useRef(false);
  const slimshadyRef = useRef(false);
  const lilredmercyRef = useRef(false);
  const blacknicholsonRef = useRef(false);
  const grimyfrankieRef = useRef(false);
  const dpuckRef = useRef(false);
  const ryoshipainRef = useRef(false);
  const jafbotRef = useRef(false);
  const j4vanRef = useRef(false);
  const lampseternalRef = useRef(false);
  const chrisRef = useRef(false);
  const boggymosiacRef = useRef(false);
  const boggyclausRef = useRef(false);
  const blackbullRef = useRef(false);
  const soltrainRef = useRef(false);
  const dippyRef = useRef(false);
  const czRef = useRef(false);
  const gmaRef = useRef(false);
  const gmamutantRef = useRef(false);
  const sammiRef = useRef(false);
  const rafRef = useRef(false);
  const raraRef = useRef(false);
  const adamweitsmanRef = useRef(false);
  const diiirkRef = useRef(false);
  const ninaRef = useRef(false);
  const jokerolykosRef = useRef(false);
  const aiogytttvRef = useRef(false);
  const squiddyRef = useRef(false);
  const three69Ref = useRef(false);
  const abpethRef = useRef(false);
  const jokersmutantRef = useRef(false);
  const elienRef = useRef(false);
  const pointfarmcapRef = useRef(false);
  const junaidsprincessRef = useRef(false);
  const frostyzRef = useRef(false);
  const gratefulapeRef = useRef(false);
  const tjthecreatorRef = useRef(false);
  const lampshadeRef = useRef(false);
  const tropicalRef = useRef(false);
  const ministerRef = useRef(false);
  const lampeyeRef = useRef(false);
  const mrblackRef = useRef(false);
  const settle = useRef<Promise<unknown>>(Promise.resolve());
  const arming = useRef(false);
  const practiceRef = useRef(false);
  const practicePosted = useRef(new Set<number>());
  practiceRef.current = practice;
  const hudRef = useRef(hud);
  const shellHud = useRef(hud);
  const figuresSink = useRef<(next: Hud) => void>(() => {});
  const acceptHud = useRef<(next: Hud) => void>(() => {});
  acceptHud.current = (next: Hud) => {
    hudRef.current = next;
    if (sameHudShell(shellHud.current, next)) {
      figuresSink.current(next);
      return;
    }
    shellHud.current = next;
    setHud(next);
  };

  useEffect(() => {
    const open = stage != null && hud.phase === "menu";
    apiRef.current?.holdStage(open);
    return () => apiRef.current?.holdStage(false);
  }, [stage, hud.phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let dead = false;
    let dispose = () => {};
    void import("@/game/mount-rail").then(({ mountRail }) => {
      if (dead) return;
      const handle = mountRail(canvas, (next) => acceptHud.current(next));
      apiRef.current = handle.api;
      setRailApi(handle.api);
      dispose = () => {
        handle.dispose();
        apiRef.current = null;
        setRailApi(null);
      };
    });
    return () => {
      dead = true;
      dispose();
    };
  }, []);

  function applyWallet(nextToken: string, res: AchievementSnapshot & { earned?: { id: string }[]; fill?: number }, runSerial = 0) {
    const save = adoptServerAchievements(nextToken, res);
    setAch(save);
    setPinkyUnlocked(save.pinky);
    pinkyRef.current = save.pinky;
    apiRef.current?.setPinkyUnlocked(save.pinky);
    setKokoUnlocked(save.koko);
    kokoRef.current = save.koko;
    apiRef.current?.setKokoUnlocked(save.koko);
    setSpookyUnlocked(save.spooky);
    spookyRef.current = save.spooky;
    apiRef.current?.setSpookyUnlocked(save.spooky);
    setRamdawgUnlocked(save.ramdawg);
    ramdawgRef.current = save.ramdawg;
    apiRef.current?.setRamdawgUnlocked(save.ramdawg);
    setOtterUnlocked(save.otter);
    otterRef.current = save.otter;
    apiRef.current?.setOtterUnlocked(save.otter);
    setFiggeUnlocked(save.figge);
    figgeRef.current = save.figge;
    apiRef.current?.setFiggeUnlocked(save.figge);
    setThehodlrUnlocked(save.thehodlr);
    thehodlrRef.current = save.thehodlr;
    apiRef.current?.setThehodlrUnlocked(save.thehodlr);
    setAfterapeUnlocked(save.afterape);
    afterapeRef.current = save.afterape;
    apiRef.current?.setAfterapeUnlocked(save.afterape);
    setDeadbeaverUnlocked(save.deadbeaver);
    deadbeaverRef.current = save.deadbeaver;
    apiRef.current?.setDeadbeaverUnlocked(save.deadbeaver);
    setQuitUnlocked(save.quit);
    quitRef.current = save.quit;
    apiRef.current?.setQuitUnlocked(save.quit);
    setDupesUnlocked(save.dupes);
    dupesRef.current = save.dupes;
    apiRef.current?.setDupesUnlocked(save.dupes);
    setBoggybondUnlocked(save.boggybond);
    boggybondRef.current = save.boggybond;
    apiRef.current?.setBoggybondUnlocked(save.boggybond);
    setGigatronUnlocked(save.gigatron);
    gigatronRef.current = save.gigatron;
    apiRef.current?.setGigatronUnlocked(save.gigatron);
    setGimbopopeUnlocked(save.gimbopope);
    gimbopopeRef.current = save.gimbopope;
    apiRef.current?.setGimbopopeUnlocked(save.gimbopope);
    setGoldfingerUnlocked(save.goldfinger);
    goldfingerRef.current = save.goldfinger;
    apiRef.current?.setGoldfingerUnlocked(save.goldfinger);
    setBeepleUnlocked(save.beeple);
    beepleRef.current = save.beeple;
    apiRef.current?.setBeepleUnlocked(save.beeple);
    setSaintUnlocked(save.saint);
    saintRef.current = save.saint;
    apiRef.current?.setSaintUnlocked(save.saint);
    setDibsUnlocked(save.dibs);
    dibsRef.current = save.dibs;
    apiRef.current?.setDibsUnlocked(save.dibs);
    setSlimshadyUnlocked(save.slimshady);
    slimshadyRef.current = save.slimshady;
    apiRef.current?.setSlimshadyUnlocked(save.slimshady);
    setLilredmercyUnlocked(save.lilredmercy);
    lilredmercyRef.current = save.lilredmercy;
    apiRef.current?.setLilredmercyUnlocked(save.lilredmercy);
    setBlacknicholsonUnlocked(save.blacknicholson);
    blacknicholsonRef.current = save.blacknicholson;
    apiRef.current?.setBlacknicholsonUnlocked(save.blacknicholson);
    setGrimyfrankieUnlocked(save.grimyfrankie);
    grimyfrankieRef.current = save.grimyfrankie;
    apiRef.current?.setGrimyfrankieUnlocked(save.grimyfrankie);
    setDpuckUnlocked(save.dpuck);
    dpuckRef.current = save.dpuck;
    apiRef.current?.setDpuckUnlocked(save.dpuck);
    setRyoshipainUnlocked(save.ryoshipain);
    ryoshipainRef.current = save.ryoshipain;
    apiRef.current?.setRyoshipainUnlocked(save.ryoshipain);
    setJafbotUnlocked(save.jafbot);
    jafbotRef.current = save.jafbot;
    apiRef.current?.setJafbotUnlocked(save.jafbot);
    setJ4vanUnlocked(save.j4van);
    j4vanRef.current = save.j4van;
    apiRef.current?.setJ4vanUnlocked(save.j4van);
    setLampseternalUnlocked(save.lampseternal);
    lampseternalRef.current = save.lampseternal;
    apiRef.current?.setLampseternalUnlocked(save.lampseternal);
    setChrisUnlocked(save.chris);
    chrisRef.current = save.chris;
    apiRef.current?.setChrisUnlocked(save.chris);
    setBoggymosiacUnlocked(save.boggymosiac);
    boggymosiacRef.current = save.boggymosiac;
    apiRef.current?.setBoggymosiacUnlocked(save.boggymosiac);
    setBoggyclausUnlocked(save.boggyclaus);
    boggyclausRef.current = save.boggyclaus;
    apiRef.current?.setBoggyclausUnlocked(save.boggyclaus);
    setBlackbullUnlocked(save.blackbull);
    blackbullRef.current = save.blackbull;
    apiRef.current?.setBlackbullUnlocked(save.blackbull);
    setSoltrainUnlocked(save.soltrain);
    soltrainRef.current = save.soltrain;
    apiRef.current?.setSoltrainUnlocked(save.soltrain);
    setDippyUnlocked(save.dippy);
    dippyRef.current = save.dippy;
    apiRef.current?.setDippyUnlocked(save.dippy);
    setCzUnlocked(save.cz);
    czRef.current = save.cz;
    apiRef.current?.setCzUnlocked(save.cz);
    setGmaUnlocked(save.gma);
    gmaRef.current = save.gma;
    apiRef.current?.setGmaUnlocked(save.gma);
    setGmamutantUnlocked(save.gmamutant);
    gmamutantRef.current = save.gmamutant;
    apiRef.current?.setGmamutantUnlocked(save.gmamutant);
    setSammiUnlocked(save.sammi);
    sammiRef.current = save.sammi;
    apiRef.current?.setSammiUnlocked(save.sammi);
    setRafUnlocked(save.raf);
    rafRef.current = save.raf;
    apiRef.current?.setRafUnlocked(save.raf);
    setRaraUnlocked(save.rara);
    raraRef.current = save.rara;
    apiRef.current?.setRaraUnlocked(save.rara);
    setAdamweitsmanUnlocked(save.adamweitsman);
    adamweitsmanRef.current = save.adamweitsman;
    apiRef.current?.setAdamweitsmanUnlocked(save.adamweitsman);
    setDiiirkUnlocked(save.diiirk);
    diiirkRef.current = save.diiirk;
    apiRef.current?.setDiiirkUnlocked(save.diiirk);
    setNinaUnlocked(save.nina);
    ninaRef.current = save.nina;
    apiRef.current?.setNinaUnlocked(save.nina);
    setJokerolykosUnlocked(save.jokerolykos);
    jokerolykosRef.current = save.jokerolykos;
    apiRef.current?.setJokerolykosUnlocked(save.jokerolykos);
    setAiogytttvUnlocked(save.aiogytttv);
    aiogytttvRef.current = save.aiogytttv;
    apiRef.current?.setAiogytttvUnlocked(save.aiogytttv);
    setSquiddyUnlocked(save.squiddy);
    squiddyRef.current = save.squiddy;
    apiRef.current?.setSquiddyUnlocked(save.squiddy);
    setThree69Unlocked(save.three69);
    three69Ref.current = save.three69;
    apiRef.current?.setThree69Unlocked(save.three69);
    setAbpethUnlocked(save.abpeth);
    abpethRef.current = save.abpeth;
    apiRef.current?.setAbpethUnlocked(save.abpeth);
    setJokersmutantUnlocked(save.jokersmutant);
    jokersmutantRef.current = save.jokersmutant;
    apiRef.current?.setJokersmutantUnlocked(save.jokersmutant);
    setElienUnlocked(save.elien);
    elienRef.current = save.elien;
    apiRef.current?.setElienUnlocked(save.elien);
    setPointfarmcapUnlocked(save.pointfarmcap);
    pointfarmcapRef.current = save.pointfarmcap;
    apiRef.current?.setPointfarmcapUnlocked(save.pointfarmcap);
    setJunaidsprincessUnlocked(save.junaidsprincess);
    junaidsprincessRef.current = save.junaidsprincess;
    apiRef.current?.setJunaidsprincessUnlocked(save.junaidsprincess);
    setFrostyzUnlocked(save.frostyz);
    frostyzRef.current = save.frostyz;
    apiRef.current?.setFrostyzUnlocked(save.frostyz);
    setGratefulapeUnlocked(save.gratefulape);
    gratefulapeRef.current = save.gratefulape;
    apiRef.current?.setGratefulapeUnlocked(save.gratefulape);
    setTjthecreatorUnlocked(save.tjthecreator);
    tjthecreatorRef.current = save.tjthecreator;
    apiRef.current?.setTjthecreatorUnlocked(save.tjthecreator);
    setLampshadeUnlocked(save.lampshade);
    lampshadeRef.current = save.lampshade;
    apiRef.current?.setLampshadeUnlocked(save.lampshade);
    setTropicalUnlocked(save.tropical);
    tropicalRef.current = save.tropical;
    apiRef.current?.setTropicalUnlocked(save.tropical);
    setMinisterUnlocked(save.minister);
    ministerRef.current = save.minister;
    apiRef.current?.setMinisterUnlocked(save.minister);
    setLampeyeUnlocked(save.lampeye);
    lampeyeRef.current = save.lampeye;
    apiRef.current?.setLampeyeUnlocked(save.lampeye);
    setMrblackUnlocked(save.mrblack);
    mrblackRef.current = save.mrblack;
    apiRef.current?.setMrblackUnlocked(save.mrblack);
    if (typeof res.fill === "number") setPickupFill(Math.max(0, Math.min(99, Math.floor(res.fill))));
    if (runSerial > 0) {
      const live = hudRef.current;
      setBankedThisRun(live.shields + live.magnets + live.surges);
    }
    const earned = GOALS.filter((goal) => res.earned?.some((item) => item.id === goal.id));
    if (earned.length > 0) setJustEarned(earned);
  }

  useEffect(() => {
    const next = ensurePlayerToken();
    setToken(next);
    setPinkyUnlocked(false);
    pinkyRef.current = false;
    setKokoUnlocked(false);
    kokoRef.current = false;
    setSpookyUnlocked(false);
    spookyRef.current = false;
    setRamdawgUnlocked(false);
    ramdawgRef.current = false;
    setOtterUnlocked(false);
    otterRef.current = false;
    setFiggeUnlocked(false);
    figgeRef.current = false;
    setThehodlrUnlocked(false);
    thehodlrRef.current = false;
    setAfterapeUnlocked(false);
    afterapeRef.current = false;
    setDeadbeaverUnlocked(false);
    deadbeaverRef.current = false;
    setQuitUnlocked(false);
    quitRef.current = false;
    setDupesUnlocked(false);
    dupesRef.current = false;
    setBoggybondUnlocked(false);
    boggybondRef.current = false;
    setGigatronUnlocked(false);
    gigatronRef.current = false;
    setGimbopopeUnlocked(false);
    gimbopopeRef.current = false;
    setGoldfingerUnlocked(false);
    goldfingerRef.current = false;
    setBeepleUnlocked(false);
    beepleRef.current = false;
    setSaintUnlocked(false);
    saintRef.current = false;
    setDibsUnlocked(false);
    dibsRef.current = false;
    setSlimshadyUnlocked(false);
    slimshadyRef.current = false;
    setLilredmercyUnlocked(false);
    lilredmercyRef.current = false;
    setBlacknicholsonUnlocked(false);
    blacknicholsonRef.current = false;
    setGrimyfrankieUnlocked(false);
    grimyfrankieRef.current = false;
    setDpuckUnlocked(false);
    dpuckRef.current = false;
    setRyoshipainUnlocked(false);
    ryoshipainRef.current = false;
    setJafbotUnlocked(false);
    jafbotRef.current = false;
    setJ4vanUnlocked(false);
    j4vanRef.current = false;
    setLampseternalUnlocked(false);
    lampseternalRef.current = false;
    setChrisUnlocked(false);
    chrisRef.current = false;
    setBoggymosiacUnlocked(false);
    boggymosiacRef.current = false;
    setBoggyclausUnlocked(false);
    boggyclausRef.current = false;
    setBlackbullUnlocked(false);
    blackbullRef.current = false;
    setSoltrainUnlocked(false);
    soltrainRef.current = false;
    setDippyUnlocked(false);
    dippyRef.current = false;
    setCzUnlocked(false);
    czRef.current = false;
    setGmaUnlocked(false);
    gmaRef.current = false;
    setGmamutantUnlocked(false);
    gmamutantRef.current = false;
    setSammiUnlocked(false);
    sammiRef.current = false;
    setRafUnlocked(false);
    rafRef.current = false;
    setRaraUnlocked(false);
    raraRef.current = false;
    setAdamweitsmanUnlocked(false);
    adamweitsmanRef.current = false;
    setDiiirkUnlocked(false);
    diiirkRef.current = false;
    setNinaUnlocked(false);
    ninaRef.current = false;
    setJokerolykosUnlocked(false);
    jokerolykosRef.current = false;
    setAiogytttvUnlocked(false);
    aiogytttvRef.current = false;
    setSquiddyUnlocked(false);
    squiddyRef.current = false;
    setThree69Unlocked(false);
    three69Ref.current = false;
    setAbpethUnlocked(false);
    abpethRef.current = false;
    setJokersmutantUnlocked(false);
    jokersmutantRef.current = false;
    setElienUnlocked(false);
    elienRef.current = false;
    setPointfarmcapUnlocked(false);
    pointfarmcapRef.current = false;
    setJunaidsprincessUnlocked(false);
    junaidsprincessRef.current = false;
    setFrostyzUnlocked(false);
    frostyzRef.current = false;
    setGratefulapeUnlocked(false);
    gratefulapeRef.current = false;
    setTjthecreatorUnlocked(false);
    tjthecreatorRef.current = false;
    setLampshadeUnlocked(false);
    lampshadeRef.current = false;
    setTropicalUnlocked(false);
    tropicalRef.current = false;
    setMinisterUnlocked(false);
    ministerRef.current = false;
    setLampeyeUnlocked(false);
    lampeyeRef.current = false;
    setMrblackUnlocked(false);
    mrblackRef.current = false;
    void syncDiamonds({ data: { token: next } })
      .then((res) => {
        if (!res.daily) return;
        applyWallet(next, res);
        setRewardOpen(res.reward === "open");
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    pinkyRef.current = pinkyUnlocked;
    apiRef.current?.setPinkyUnlocked(pinkyUnlocked);
  }, [pinkyUnlocked, hud.phase]);

  useEffect(() => {
    kokoRef.current = kokoUnlocked;
    apiRef.current?.setKokoUnlocked(kokoUnlocked);
  }, [kokoUnlocked, hud.phase]);

  useEffect(() => {
    spookyRef.current = spookyUnlocked;
    apiRef.current?.setSpookyUnlocked(spookyUnlocked);
  }, [spookyUnlocked, hud.phase]);

  useEffect(() => {
    ramdawgRef.current = ramdawgUnlocked;
    apiRef.current?.setRamdawgUnlocked(ramdawgUnlocked);
  }, [ramdawgUnlocked, hud.phase]);

  useEffect(() => {
    otterRef.current = otterUnlocked;
    apiRef.current?.setOtterUnlocked(otterUnlocked);
  }, [otterUnlocked, hud.phase]);

  useEffect(() => {
    figgeRef.current = figgeUnlocked;
    apiRef.current?.setFiggeUnlocked(figgeUnlocked);
  }, [figgeUnlocked, hud.phase]);

  useEffect(() => {
    thehodlrRef.current = thehodlrUnlocked;
    apiRef.current?.setThehodlrUnlocked(thehodlrUnlocked);
  }, [thehodlrUnlocked, hud.phase]);

  useEffect(() => {
    afterapeRef.current = afterapeUnlocked;
    apiRef.current?.setAfterapeUnlocked(afterapeUnlocked);
  }, [afterapeUnlocked, hud.phase]);

  useEffect(() => {
    deadbeaverRef.current = deadbeaverUnlocked;
    apiRef.current?.setDeadbeaverUnlocked(deadbeaverUnlocked);
  }, [deadbeaverUnlocked, hud.phase]);

  useEffect(() => {
    quitRef.current = quitUnlocked;
    apiRef.current?.setQuitUnlocked(quitUnlocked);
  }, [quitUnlocked, hud.phase]);

  useEffect(() => {
    dupesRef.current = dupesUnlocked;
    apiRef.current?.setDupesUnlocked(dupesUnlocked);
  }, [dupesUnlocked, hud.phase]);

  useEffect(() => {
    boggybondRef.current = boggybondUnlocked;
    apiRef.current?.setBoggybondUnlocked(boggybondUnlocked);
  }, [boggybondUnlocked, hud.phase]);

  useEffect(() => {
    gigatronRef.current = gigatronUnlocked;
    apiRef.current?.setGigatronUnlocked(gigatronUnlocked);
  }, [gigatronUnlocked, hud.phase]);

  useEffect(() => {
    gimbopopeRef.current = gimbopopeUnlocked;
    apiRef.current?.setGimbopopeUnlocked(gimbopopeUnlocked);
  }, [gimbopopeUnlocked, hud.phase]);

  useEffect(() => {
    goldfingerRef.current = goldfingerUnlocked;
    apiRef.current?.setGoldfingerUnlocked(goldfingerUnlocked);
  }, [goldfingerUnlocked, hud.phase]);

  useEffect(() => {
    beepleRef.current = beepleUnlocked;
    apiRef.current?.setBeepleUnlocked(beepleUnlocked);
  }, [beepleUnlocked, hud.phase]);

  useEffect(() => {
    saintRef.current = saintUnlocked;
    apiRef.current?.setSaintUnlocked(saintUnlocked);
  }, [saintUnlocked, hud.phase]);

  useEffect(() => {
    dibsRef.current = dibsUnlocked;
    apiRef.current?.setDibsUnlocked(dibsUnlocked);
  }, [dibsUnlocked, hud.phase]);

  useEffect(() => {
    slimshadyRef.current = slimshadyUnlocked;
    apiRef.current?.setSlimshadyUnlocked(slimshadyUnlocked);
  }, [slimshadyUnlocked, hud.phase]);

  useEffect(() => {
    lilredmercyRef.current = lilredmercyUnlocked;
    apiRef.current?.setLilredmercyUnlocked(lilredmercyUnlocked);
  }, [lilredmercyUnlocked, hud.phase]);

  useEffect(() => {
    blacknicholsonRef.current = blacknicholsonUnlocked;
    apiRef.current?.setBlacknicholsonUnlocked(blacknicholsonUnlocked);
  }, [blacknicholsonUnlocked, hud.phase]);

  useEffect(() => {
    grimyfrankieRef.current = grimyfrankieUnlocked;
    apiRef.current?.setGrimyfrankieUnlocked(grimyfrankieUnlocked);
  }, [grimyfrankieUnlocked, hud.phase]);

  useEffect(() => {
    dpuckRef.current = dpuckUnlocked;
    apiRef.current?.setDpuckUnlocked(dpuckUnlocked);
  }, [dpuckUnlocked, hud.phase]);

  useEffect(() => {
    ryoshipainRef.current = ryoshipainUnlocked;
    apiRef.current?.setRyoshipainUnlocked(ryoshipainUnlocked);
  }, [ryoshipainUnlocked, hud.phase]);

  useEffect(() => {
    jafbotRef.current = jafbotUnlocked;
    apiRef.current?.setJafbotUnlocked(jafbotUnlocked);
  }, [jafbotUnlocked, hud.phase]);

  useEffect(() => {
    j4vanRef.current = j4vanUnlocked;
    apiRef.current?.setJ4vanUnlocked(j4vanUnlocked);
  }, [j4vanUnlocked, hud.phase]);

  useEffect(() => {
    lampseternalRef.current = lampseternalUnlocked;
    apiRef.current?.setLampseternalUnlocked(lampseternalUnlocked);
  }, [lampseternalUnlocked, hud.phase]);

  useEffect(() => {
    chrisRef.current = chrisUnlocked;
    apiRef.current?.setChrisUnlocked(chrisUnlocked);
  }, [chrisUnlocked, hud.phase]);

  useEffect(() => {
    boggymosiacRef.current = boggymosiacUnlocked;
    apiRef.current?.setBoggymosiacUnlocked(boggymosiacUnlocked);
  }, [boggymosiacUnlocked, hud.phase]);

  useEffect(() => {
    boggyclausRef.current = boggyclausUnlocked;
    apiRef.current?.setBoggyclausUnlocked(boggyclausUnlocked);
  }, [boggyclausUnlocked, hud.phase]);

  useEffect(() => {
    blackbullRef.current = blackbullUnlocked;
    apiRef.current?.setBlackbullUnlocked(blackbullUnlocked);
  }, [blackbullUnlocked, hud.phase]);

  useEffect(() => {
    soltrainRef.current = soltrainUnlocked;
    apiRef.current?.setSoltrainUnlocked(soltrainUnlocked);
  }, [soltrainUnlocked, hud.phase]);

  useEffect(() => {
    dippyRef.current = dippyUnlocked;
    apiRef.current?.setDippyUnlocked(dippyUnlocked);
  }, [dippyUnlocked, hud.phase]);

  useEffect(() => {
    czRef.current = czUnlocked;
    apiRef.current?.setCzUnlocked(czUnlocked);
  }, [czUnlocked, hud.phase]);

  useEffect(() => {
    gmaRef.current = gmaUnlocked;
    apiRef.current?.setGmaUnlocked(gmaUnlocked);
  }, [gmaUnlocked, hud.phase]);

  useEffect(() => {
    gmamutantRef.current = gmamutantUnlocked;
    apiRef.current?.setGmamutantUnlocked(gmamutantUnlocked);
  }, [gmamutantUnlocked, hud.phase]);

  useEffect(() => {
    sammiRef.current = sammiUnlocked;
    apiRef.current?.setSammiUnlocked(sammiUnlocked);
  }, [sammiUnlocked, hud.phase]);

  useEffect(() => {
    rafRef.current = rafUnlocked;
    apiRef.current?.setRafUnlocked(rafUnlocked);
  }, [rafUnlocked, hud.phase]);

  useEffect(() => {
    raraRef.current = raraUnlocked;
    apiRef.current?.setRaraUnlocked(raraUnlocked);
  }, [raraUnlocked, hud.phase]);

  useEffect(() => {
    adamweitsmanRef.current = adamweitsmanUnlocked;
    apiRef.current?.setAdamweitsmanUnlocked(adamweitsmanUnlocked);
  }, [adamweitsmanUnlocked, hud.phase]);

  useEffect(() => {
    diiirkRef.current = diiirkUnlocked;
    apiRef.current?.setDiiirkUnlocked(diiirkUnlocked);
  }, [diiirkUnlocked, hud.phase]);

  useEffect(() => {
    ninaRef.current = ninaUnlocked;
    apiRef.current?.setNinaUnlocked(ninaUnlocked);
  }, [ninaUnlocked, hud.phase]);

  useEffect(() => {
    jokerolykosRef.current = jokerolykosUnlocked;
    apiRef.current?.setJokerolykosUnlocked(jokerolykosUnlocked);
  }, [jokerolykosUnlocked, hud.phase]);

  useEffect(() => {
    aiogytttvRef.current = aiogytttvUnlocked;
    apiRef.current?.setAiogytttvUnlocked(aiogytttvUnlocked);
  }, [aiogytttvUnlocked, hud.phase]);

  useEffect(() => {
    squiddyRef.current = squiddyUnlocked;
    apiRef.current?.setSquiddyUnlocked(squiddyUnlocked);
  }, [squiddyUnlocked, hud.phase]);

  useEffect(() => {
    three69Ref.current = three69Unlocked;
    apiRef.current?.setThree69Unlocked(three69Unlocked);
  }, [three69Unlocked, hud.phase]);

  useEffect(() => {
    abpethRef.current = abpethUnlocked;
    apiRef.current?.setAbpethUnlocked(abpethUnlocked);
  }, [abpethUnlocked, hud.phase]);

  useEffect(() => {
    jokersmutantRef.current = jokersmutantUnlocked;
    apiRef.current?.setJokersmutantUnlocked(jokersmutantUnlocked);
  }, [jokersmutantUnlocked, hud.phase]);

  useEffect(() => {
    elienRef.current = elienUnlocked;
    apiRef.current?.setElienUnlocked(elienUnlocked);
  }, [elienUnlocked, hud.phase]);

  useEffect(() => {
    pointfarmcapRef.current = pointfarmcapUnlocked;
    apiRef.current?.setPointfarmcapUnlocked(pointfarmcapUnlocked);
  }, [pointfarmcapUnlocked, hud.phase]);

  useEffect(() => {
    junaidsprincessRef.current = junaidsprincessUnlocked;
    apiRef.current?.setJunaidsprincessUnlocked(junaidsprincessUnlocked);
  }, [junaidsprincessUnlocked, hud.phase]);

  useEffect(() => {
    frostyzRef.current = frostyzUnlocked;
    apiRef.current?.setFrostyzUnlocked(frostyzUnlocked);
  }, [frostyzUnlocked, hud.phase]);

  useEffect(() => {
    gratefulapeRef.current = gratefulapeUnlocked;
    apiRef.current?.setGratefulapeUnlocked(gratefulapeUnlocked);
  }, [gratefulapeUnlocked, hud.phase]);

  useEffect(() => {
    tjthecreatorRef.current = tjthecreatorUnlocked;
    apiRef.current?.setTjthecreatorUnlocked(tjthecreatorUnlocked);
  }, [tjthecreatorUnlocked, hud.phase]);

  useEffect(() => {
    lampshadeRef.current = lampshadeUnlocked;
    apiRef.current?.setLampshadeUnlocked(lampshadeUnlocked);
  }, [lampshadeUnlocked, hud.phase]);

  useEffect(() => {
    tropicalRef.current = tropicalUnlocked;
    apiRef.current?.setTropicalUnlocked(tropicalUnlocked);
  }, [tropicalUnlocked, hud.phase]);

  useEffect(() => {
    ministerRef.current = ministerUnlocked;
    apiRef.current?.setMinisterUnlocked(ministerUnlocked);
  }, [ministerUnlocked, hud.phase]);

  useEffect(() => {
    lampeyeRef.current = lampeyeUnlocked;
    apiRef.current?.setLampeyeUnlocked(lampeyeUnlocked);
  }, [lampeyeUnlocked, hud.phase]);

  useEffect(() => {
    mrblackRef.current = mrblackUnlocked;
    apiRef.current?.setMrblackUnlocked(mrblackUnlocked);
  }, [mrblackUnlocked, hud.phase]);

  useEffect(() => {
    if (hud.phase === "run") setJustEarned([]);
  }, [hud.phase]);

  useEffect(() => {
    if (!token) return;
    let cancel = false;
    void getBoard({ data: { token, period: boardPeriod } })
      .then((next) => {
        if (!cancel) setBoard(next);
      })
      .catch(() => {
        if (!cancel) setBoard({ name: null, hasPassword: false, rows: [], you: null });
      });
    return () => {
      cancel = true;
    };
  }, [token, boardPeriod]);

  useEffect(() => {
    if (!statsOpen || statsPane !== "boards") return;
    let cancel = false;
    setStatBoard(null);
    void getStatBoard({ data: { token, metric: statMetric, period: statPeriod } })
      .then((next) => {
        if (!cancel) setStatBoard(next);
      })
      .catch(() => {
        if (!cancel) setStatBoard({ rows: [], you: null });
      });
    return () => {
      cancel = true;
    };
  }, [statsOpen, statsPane, token, statMetric, statPeriod]);

  useEffect(() => {
    if (hud.phase === "run") {
      setBoardOpen(false);
      setStatsOpen(false);
      setLegendOpen(false);
      setSettingsOpen(false);
    }
  }, [hud.phase]);

  function enqueue(job: () => Promise<unknown>) {
    settle.current = settle.current.then(job, job);
  }

  useEffect(() => {
    if (practice || hud.phase !== "run" || !token) return;
    let stopped = false;
    let chain = Promise.resolve();
    const send = () => {
      chain = chain.then(async () => {
        if (stopped) return;
        const live = hudRef.current;
        if (live.phase !== "run") return;
        await tickRun({
          data: {
            token,
            meters: live.meters,
            coins: live.coins,
            score: live.score,
            shields: live.shields,
            magnets: live.magnets,
            surges: live.surges,
          },
        }).catch(() => undefined);
      });
    };
    const first = window.setTimeout(send, 400);
    const id = window.setInterval(send, 1000);
    return () => {
      stopped = true;
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [hud.phase, token, practice]);

  function launch() {
    if (arming.current || hudRef.current.phase === "run") return;
    if (practiceRef.current) {
      const pace = KIDS_SPEEDS.find((row) => row.id === kidsSpeed) ?? KIDS_SPEEDS[0];
      apiRef.current?.setPractice({ on: true, dodge: kidsStyle === "dodge", speed: pace.mult });
      apiRef.current?.kickMusic();
      apiRef.current?.start();
      return;
    }
    if (
      (hudRef.current.runner === "PINKY" && !pinkyRef.current) ||
      (hudRef.current.runner === "KOKO" && !kokoRef.current) ||
      (hudRef.current.runner === "SPOOKY" && !spookyRef.current) ||
      (hudRef.current.runner === "RAMDAWG" && !ramdawgRef.current) ||
      (hudRef.current.runner === "OTTER" && !otterRef.current) ||
      (hudRef.current.runner === "FIGGE" && !figgeRef.current) ||
      (hudRef.current.runner === "THEHODLR" && !thehodlrRef.current) ||
      (hudRef.current.runner === "AFTERAPE" && !afterapeRef.current) ||
      (hudRef.current.runner === "DEADBEAVER" && !deadbeaverRef.current) ||
      (hudRef.current.runner === "QUIT" && !quitRef.current) ||
      (hudRef.current.runner === "DUPES" && !dupesRef.current) ||
      (hudRef.current.runner === "BOGGYBOND" && !boggybondRef.current) ||
      (hudRef.current.runner === "GIGATRON" && !gigatronRef.current) ||
      (hudRef.current.runner === "GIMBOPOPE" && !gimbopopeRef.current) ||
      (hudRef.current.runner === "GOLDFINGER" && !goldfingerRef.current) ||
      (hudRef.current.runner === "BEEPLE" && !beepleRef.current) ||
      (hudRef.current.runner === "SAINT" && !saintRef.current) ||
      (hudRef.current.runner === "DIBS" && !dibsRef.current) ||
      (hudRef.current.runner === "SLIMSHADY" && !slimshadyRef.current) ||
      (hudRef.current.runner === "LILREDMERCY" && !lilredmercyRef.current) ||
      (hudRef.current.runner === "BLACKNICHOLSON" && !blacknicholsonRef.current) ||
      (hudRef.current.runner === "GRIMYFRANKIE" && !grimyfrankieRef.current) ||
      (hudRef.current.runner === "DPUCK" && !dpuckRef.current) ||
      (hudRef.current.runner === "RYOSHIPAIN" && !ryoshipainRef.current) ||
      (hudRef.current.runner === "JAFBOT" && !jafbotRef.current) ||
      (hudRef.current.runner === "J4VAN" && !j4vanRef.current) ||
      (hudRef.current.runner === "LAMPSETERNAL" && !lampseternalRef.current) ||
      (hudRef.current.runner === "CHRIS" && !chrisRef.current) ||
      (hudRef.current.runner === "BOGGYMOSIAC" && !boggymosiacRef.current) ||
      (hudRef.current.runner === "BOGGYCLAUS" && !boggyclausRef.current) ||
      (hudRef.current.runner === "BLACKBULL" && !blackbullRef.current) ||
      (hudRef.current.runner === "SOLTRAIN" && !soltrainRef.current) ||
      (hudRef.current.runner === "DIPPY" && !dippyRef.current) ||
      (hudRef.current.runner === "CZ" && !czRef.current) ||
      (hudRef.current.runner === "GMA" && !gmaRef.current) ||
      (hudRef.current.runner === "GMAMUTANT" && !gmamutantRef.current) ||
      (hudRef.current.runner === "SAMMI" && !sammiRef.current) ||
      (hudRef.current.runner === "RAF" && !rafRef.current) ||
      (hudRef.current.runner === "RARA" && !raraRef.current) ||
      (hudRef.current.runner === "ADAMWEITSMAN" && !adamweitsmanRef.current) ||
      (hudRef.current.runner === "DIIIRK" && !diiirkRef.current) ||
      (hudRef.current.runner === "NINA" && !ninaRef.current) ||
      (hudRef.current.runner === "JOKEROLYKOS" && !jokerolykosRef.current) ||
      (hudRef.current.runner === "AIOGYTTTV" && !aiogytttvRef.current) ||
      (hudRef.current.runner === "SQUIDDY" && !squiddyRef.current) ||
      (hudRef.current.runner === "THREE69" && !three69Ref.current) ||
      (hudRef.current.runner === "ABPETH" && !abpethRef.current) ||
      (hudRef.current.runner === "JOKERSMUTANT" && !jokersmutantRef.current) ||
      (hudRef.current.runner === "ELIEN" && !elienRef.current) ||
      (hudRef.current.runner === "POINTFARMCAP" && !pointfarmcapRef.current) ||
      (hudRef.current.runner === "JUNAIDSPRINCESS" && !junaidsprincessRef.current) ||
      (hudRef.current.runner === "FROSTYZ" && !frostyzRef.current) ||
      (hudRef.current.runner === "GRATEFULAPE" && !gratefulapeRef.current) ||
      (hudRef.current.runner === "TJTHECREATOR" && !tjthecreatorRef.current) ||
      (hudRef.current.runner === "LAMPSHADE" && !lampshadeRef.current) ||
      (hudRef.current.runner === "TROPICAL" && !tropicalRef.current) ||
      (hudRef.current.runner === "MINISTER" && !ministerRef.current) ||
      (hudRef.current.runner === "LAMPEYE" && !lampeyeRef.current) ||
      (hudRef.current.runner === "MRBLACK" && !mrblackRef.current)
    ) {
      apiRef.current?.start();
      return;
    }
    arming.current = true;
    apiRef.current?.kickMusic();
    const runToken = token;
    enqueue(async () => {
      try {
        if (runToken) {
          for (let attempt = 0; attempt < 3; attempt += 1) {
            try {
              const opened = await Promise.race([
                beginRun({ data: { token: runToken } }),
                new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 4000)),
              ]);
              if (opened?.ok) break;
            } catch {
              /* the next attempt opens the run */
            }
          }
        }
        apiRef.current?.start();
      } finally {
        arming.current = false;
      }
    });
  }

  useEffect(() => {
    if (board?.you?.score == null) return;
    apiRef.current?.noteBest(board.you.score);
  }, [board?.you?.score]);

  const displayBest = practice ? hud.best : board?.you != null ? Math.max(hud.best, board.you.score) : hud.best;

  const pickedNow = hud.shields + hud.magnets + hud.surges;
  const runPickups = hud.phase === "run" ? pickedNow : Math.max(0, pickedNow - bankedThisRun);
  const pickupRaw = pickupFill + runPickups;
  const meter = pickupRaw > 0 && pickupRaw % 100 === 0 ? 100 : pickupRaw % 100;

  useEffect(() => {
    seenBundles.current = 0;
  }, [hud.runSerial]);

  useEffect(() => {
    if (hud.phase !== "run" && hud.phase !== "dead") return;
    const gained = Math.floor(pickupRaw / 100);
    if (gained > seenBundles.current) {
      seenBundles.current = gained;
      setDiamondPop((n) => n + 1);
    }
  }, [hud.phase, pickupRaw]);

  useEffect(() => {
    if (!diamondPop) return;
    const id = window.setTimeout(() => setDiamondPop(0), 1700);
    return () => window.clearTimeout(id);
  }, [diamondPop]);

  useEffect(() => {
    if (!practice || hud.phase !== "dead" || hud.runSerial === 0) return;
    if (practicePosted.current.has(hud.runSerial)) return;
    practicePosted.current.add(hud.runSerial);
    setSessionRuns((rows) =>
      [...rows, { score: hud.score, meters: hud.meters, runner: hud.runner }].sort((a, b) => b.score - a.score).slice(0, 8),
    );
  }, [practice, hud.phase, hud.runSerial, hud.score, hud.meters, hud.runner]);

  useEffect(() => {
    const pace = KIDS_SPEEDS.find((row) => row.id === kidsSpeed) ?? KIDS_SPEEDS[0];
    apiRef.current?.setPractice({ on: practice, dodge: kidsStyle === "dodge", speed: pace.mult });
  }, [practice, kidsStyle, kidsSpeed, hud.phase]);

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("vs")?.toUpperCase() ?? "";
    if (/^[A-Z0-9]{4}$/.test(code)) {
      setVsCode(code);
      setVsOpen(true);
    }
  }, []);

  function closeVs() {
    setVsOpen(false);
    setVsCode(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("vs");
    window.history.replaceState({}, "", url);
    apiRef.current?.setPad("both");
    if (hudRef.current.phase === "run" || hudRef.current.phase === "dead") apiRef.current?.toMenu();
  }

  useEffect(() => {
    if (practice || vsOpen || !token || board === null || hud.phase !== "dead" || hud.runSerial === 0) return;
    if (posted.current.has(hud.runSerial)) return;
    posted.current.add(hud.runSerial);
    const runSerial = hud.runSerial;
    if (!board.name) {
      enqueue(() =>
        recordPlay({
          data: {
            token,
            runner: hud.runner,
            seconds: hud.seconds,
            score: hud.score,
            meters: hud.meters,
            coins: hud.coins,
            shields: hud.shields,
            magnets: hud.magnets,
            surges: hud.surges,
          },
        })
          .then((res) => {
            if (res.ok) applyWallet(token, res, runSerial);
          })
          .catch(() => {
            posted.current.delete(runSerial);
          }),
      );
      return;
    }
    enqueue(() =>
      submitRun({
        data: {
          token,
          score: hud.score,
          meters: hud.meters,
          coins: hud.coins,
          runner: hud.runner,
          seconds: hud.seconds,
          shields: hud.shields,
          magnets: hud.magnets,
          surges: hud.surges,
          ghost: (() => {
            const tape = apiRef.current?.takeGhost();
            return tape ? encodeGhost(tape) : "";
          })(),
        },
      })
        .then((res) => {
          if (res.ok) {
            setBoard(res.board);
            if (res.board.you) apiRef.current?.noteBest(res.board.you.score);
            if (res.daily) applyWallet(token, res, runSerial);
          }
        })
        .catch(() => {
          posted.current.delete(runSerial);
        }),
    );
  }, [practice, vsOpen, token, board, hud.phase, hud.runSerial, hud.score, hud.meters, hud.coins, hud.runner, hud.seconds]);

  useEffect(() => {
    if (!statsOpen) return;
    let cancel = false;
    setStats(null);
    const emptySlice = {
      seconds: 0,
      runners: [
        { name: "APECAT" as const, seconds: 0 },
        { name: "BOGGY" as const, seconds: 0 },
        { name: "GIMBO" as const, seconds: 0 },
        { name: "PINKY" as const, seconds: 0 },
        { name: "KOKO" as const, seconds: 0 },
        { name: "SPOOKY" as const, seconds: 0 },
        { name: "RAMDAWG" as const, seconds: 0 },
        { name: "OTTER" as const, seconds: 0 },
        { name: "FIGGE" as const, seconds: 0 },
        { name: "THEHODLR" as const, seconds: 0 },
        { name: "AFTERAPE" as const, seconds: 0 },
        { name: "DEADBEAVER" as const, seconds: 0 },
        { name: "QUIT" as const, seconds: 0 },
        { name: "DUPES" as const, seconds: 0 },
        { name: "BOGGYBOND" as const, seconds: 0 },
        { name: "GIGATRON" as const, seconds: 0 },
        { name: "GIMBOPOPE" as const, seconds: 0 },
        { name: "GOLDFINGER" as const, seconds: 0 },
        { name: "BEEPLE" as const, seconds: 0 },
        { name: "SAINT" as const, seconds: 0 },
        { name: "DIBS" as const, seconds: 0 },
        { name: "SLIMSHADY" as const, seconds: 0 },
        { name: "LILREDMERCY" as const, seconds: 0 },
        { name: "BLACKNICHOLSON" as const, seconds: 0 },
        { name: "GRIMYFRANKIE" as const, seconds: 0 },
        { name: "DPUCK" as const, seconds: 0 },
        { name: "RYOSHIPAIN" as const, seconds: 0 },
        { name: "JAFBOT" as const, seconds: 0 },
        { name: "J4VAN" as const, seconds: 0 },
        { name: "LAMPSETERNAL" as const, seconds: 0 },
        { name: "CHRIS" as const, seconds: 0 },
        { name: "BOGGYMOSIAC" as const, seconds: 0 },
        { name: "BOGGYCLAUS" as const, seconds: 0 },
        { name: "BLACKBULL" as const, seconds: 0 },
        { name: "SOLTRAIN" as const, seconds: 0 },
        { name: "DIPPY" as const, seconds: 0 },
        { name: "CZ" as const, seconds: 0 },
        { name: "GMA" as const, seconds: 0 },
        { name: "GMAMUTANT" as const, seconds: 0 },
        { name: "SAMMI" as const, seconds: 0 },
        { name: "RAF" as const, seconds: 0 },
        { name: "RARA" as const, seconds: 0 },
        { name: "ADAMWEITSMAN" as const, seconds: 0 },
        { name: "DIIIRK" as const, seconds: 0 },
        { name: "NINA" as const, seconds: 0 },
        { name: "JOKEROLYKOS" as const, seconds: 0 },
        { name: "AIOGYTTTV" as const, seconds: 0 },
        { name: "SQUIDDY" as const, seconds: 0 },
        { name: "THREE69" as const, seconds: 0 },
        { name: "ABPETH" as const, seconds: 0 },
        { name: "JOKERSMUTANT" as const, seconds: 0 },
        { name: "ELIEN" as const, seconds: 0 },
        { name: "XMASAPECAT" as const, seconds: 0 },
        { name: "POINTFARMCAP" as const, seconds: 0 },
        { name: "JUNAIDSPRINCESS" as const, seconds: 0 },
        { name: "FROSTYZ" as const, seconds: 0 },
        { name: "GRATEFULAPE" as const, seconds: 0 },
        { name: "TJTHECREATOR" as const, seconds: 0 },
        { name: "LAMPSHADE" as const, seconds: 0 },
        { name: "TROPICAL" as const, seconds: 0 },
        { name: "MINISTER" as const, seconds: 0 },
        { name: "LAMPEYE" as const, seconds: 0 },
        { name: "MRBLACK" as const, seconds: 0 },
      ],
    };
    void (async () => getStats({ data: { token } }))()
      .then((next) => {
        if (!cancel) setStats(next);
      })
      .catch(() => {
        if (!cancel) {
          setStats({
            global: { players: 0, coins: 0, diamonds: 0, ...emptySlice, skulls: { ...EMPTY_SKULLS } },
            personal: { ...emptySlice, best: 0, coins: 0, rank: null, diamonds: 0, skulls: { ...EMPTY_SKULLS } },
          });
        }
      });
    return () => {
      cancel = true;
    };
  }, [statsOpen, token, ach]);

  function typed(e: React.FormEvent, field: string) {
    const form = e.currentTarget;
    if (!(form instanceof HTMLFormElement)) return "";
    const el = form.elements.namedItem(field);
    return el instanceof HTMLInputElement ? el.value : "";
  }

  async function onClaim(e: React.FormEvent) {
    e.preventDefault();
    const name = typed(e, "rider") || nameDraft;
    const pass = typed(e, "secret") || password;
    const again = typed(e, "secret2") || confirm;
    setClaiming(true);
    setNameError("");
    try {
      if (pass !== again) {
        setNameError("Passwords don’t match.");
        return;
      }
      const result = await claimName({ data: { token, name, password: pass } });
      if (!result.ok) {
        setNameError(result.error);
        return;
      }
      const next = await getBoard({ data: { token, period: boardPeriod } });
      setBoard(next);
      setNameDraft("");
      setPassword("");
      setConfirm("");
      const wallet = await syncDiamonds({ data: { token } });
      if (wallet.daily) {
        applyWallet(token, wallet);
        setRewardOpen(wallet.reward === "open");
      }
      if (hud.phase === "dead" && hud.runSerial > 0 && !posted.current.has(hud.runSerial)) {
        posted.current.add(hud.runSerial);
        const postedRun = await submitRun({
          data: {
            token,
            score: hud.score,
            meters: hud.meters,
            coins: hud.coins,
            runner: hud.runner,
            seconds: hud.seconds,
            shields: hud.shields,
            magnets: hud.magnets,
            surges: hud.surges,
          },
        });
        if (postedRun.ok) {
          setBoard(postedRun.board);
          if (postedRun.daily) applyWallet(token, postedRun, hud.runSerial);
        }
      }
    } catch {
      setNameError("Couldn’t reach the rail. Try again.");
    } finally {
      setClaiming(false);
    }
  }

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    const name = typed(e, "rider") || nameDraft;
    const pass = typed(e, "secret") || password;
    setClaiming(true);
    setNameError("");
    try {
      const result = await loginName({ data: { token, name, password: pass } });
      if (!result.ok) {
        setNameError(result.error);
        return;
      }
      const next = await getBoard({ data: { token, period: boardPeriod } });
      setBoard(next);
      setNameDraft("");
      setPassword("");
      setConfirm("");
      if (next.you) apiRef.current?.noteBest(next.you.score);
      const wallet = await syncDiamonds({ data: { token } });
      if (wallet.daily) {
        applyWallet(token, wallet);
        setRewardOpen(wallet.reward === "open");
      }
    } catch {
      setNameError("Couldn’t reach the rail. Try again.");
    } finally {
      setClaiming(false);
    }
  }

  async function onSetPassword(e: React.FormEvent) {
    e.preventDefault();
    const pass = typed(e, "secret") || password;
    const again = typed(e, "secret2") || confirm;
    setClaiming(true);
    setNameError("");
    try {
      if (pass !== again) {
        setNameError("Passwords don’t match.");
        return;
      }
      const result = await savePassword({ data: { token, password: pass } });
      if (!result.ok) {
        setNameError(result.error);
        return;
      }
      const next = await getBoard({ data: { token, period: boardPeriod } });
      setBoard(next);
      setPassword("");
      setConfirm("");
    } catch {
      setNameError("Couldn’t reach the rail. Try again.");
    } finally {
      setClaiming(false);
    }
  }

  function onLogout() {
    const next = forgetPlayerToken();
    setToken(next);
    setBoard(null);
    setNameDraft("");
    setPassword("");
    setConfirm("");
    setNameError("");
    setAuthMode("login");
    setRewardNote("");
    void syncDiamonds({ data: { token: next } })
      .then((res) => {
        if (!res.daily) return;
        applyWallet(next, res);
        setRewardOpen(res.reward === "open");
      })
      .catch(() => undefined);
  }

  async function onClaimReward() {
    if (!board?.name) {
      setAuthMode("claim");
      setRewardNote("Claim a name first. Then this box adds 169 Diamond Skulls.");
      return;
    }
    setRewardBusy(true);
    setRewardNote("");
    try {
      const res = await claimReward({ data: { token } });
      if (!res.ok) {
        setRewardOpen("reward" in res && res.reward === "open");
        setRewardNote("error" in res ? res.error : "Couldn’t reach the rail. Try again.");
        return;
      }
      applyWallet(token, res);
      setRewardOpen(false);
      setRewardNote("169 Diamond Skulls added.");
    } catch {
      setRewardNote("Couldn’t reach the rail. Try again.");
    } finally {
      setRewardBusy(false);
    }
  }

  function rewardBox() {
    if (!rewardOpen) return null;
    return (
      <button type="button" className="rail-reward" onClick={onClaimReward} disabled={rewardBusy}>
        <img src="/brand/claim-reward-skull.jpg" alt="" />
        <strong>{rewardBusy ? "Adding…" : "Claim Rewards"}</strong>
      </button>
    );
  }

  function switchAuth(mode: "claim" | "login") {
    setAuthMode(mode);
    setNameError("");
    setPassword("");
    setConfirm("");
  }

  function onPointerDown(e: React.PointerEvent) {
    if (hud.phase === "gallery") return;
    if (vsOpen && hud.phase !== "run") return;
    if ((e.target as HTMLElement).closest("button, input, textarea, a, .rail-sheet, .rail-menu, .rail-dead, .rail-freeze, .rail-stage, .rail-duel, .rail-vs-card, .rail-vs-chip")) return;
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId, held: null, used: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function recognizeSwipe(dx: number, dy: number) {
    const gesture = swipe.current;
    if (!gesture || gesture.used) return;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    if (ady >= 16 && ady > adx * 0.65) {
      if (practice && kidsStyle === "dodge") return;
      gesture.used = true;
      gesture.held = dy > 0 ? "slide" : "jump";
      apiRef.current?.hold(gesture.held, true);
      return;
    }
    if (adx >= 20 && adx > ady) {
      gesture.used = true;
      apiRef.current?.nudge(dx > 0 ? 1 : -1);
    }
  }

  function onPointerMove(e: React.PointerEvent) {
    const gesture = swipe.current;
    if (!gesture || gesture.id !== e.pointerId || gesture.used) return;
    recognizeSwipe(e.clientX - gesture.x, e.clientY - gesture.y);
  }

  function endSwipe(e: React.PointerEvent) {
    const gesture = swipe.current;
    if (!gesture || gesture.id !== e.pointerId) return;
    const startedBeforeUp = gesture.used;
    if (!gesture.used) recognizeSwipe(e.clientX - gesture.x, e.clientY - gesture.y);
    swipe.current = null;
    if (!gesture.held) return;
    const action = gesture.held;
    if (startedBeforeUp) apiRef.current?.hold(action, false);
    else {
      apiRef.current?.hold(action, false);
      apiRef.current?.nudge(action);
    }
  }

  function pressAction(action: "jump" | "slide", down: boolean) {
    return (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const flag = action === "jump" ? jumpDown : slideDown;
      if (down) {
        if (flag.current) return;
        flag.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        apiRef.current?.hold(action, true);
        return;
      }
      if (!flag.current) return;
      flag.current = false;
      apiRef.current?.hold(action, false);
    };
  }

  useEffect(() => {
    if (hud.phase === "run") return;
    jumpDown.current = false;
    slideDown.current = false;
  }, [hud.phase]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(MOBILE_KEY);
      if (saved === "1" || saved === "0") setMobile(saved === "1");
      else setMobile(window.matchMedia("(pointer: coarse)").matches);
      setQuiet(localStorage.getItem(QUIET_KEY) === "1");
      setClearScreen(localStorage.getItem(CLEAR_KEY) === "1");
    } catch {
      /* private mode */
    }
  }, []);

  function chooseQuiet() {
    setQuiet((on) => {
      const next = !on;
      try {
        localStorage.setItem(QUIET_KEY, next ? "1" : "0");
      } catch {
        /* private mode */
      }
      return next;
    });
  }

  function chooseClear() {
    setClearScreen((on) => {
      const next = !on;
      try {
        localStorage.setItem(CLEAR_KEY, next ? "1" : "0");
      } catch {
        /* private mode */
      }
      return next;
    });
  }

  function chooseControls(next: boolean) {
    setMobile(next);
    try {
      localStorage.setItem(MOBILE_KEY, next ? "1" : "0");
    } catch {
      /* private mode */
    }
  }

  function controlPick() {
    return (
      <div className="rail-modes" role="group" aria-label="Controls">
        <button type="button" className={mobile ? "" : "is-on"} onClick={() => chooseControls(false)}>
          Keyboard
        </button>
        <button type="button" className={mobile ? "is-on" : ""} onClick={() => chooseControls(true)}>
          Mobile
        </button>
      </div>
    );
  }
  async function onUnlockPinky() {
    if (!token || pinkyUnlocked) return;
    if ((ach?.skulls ?? 0) < PINKY_COST) return;
    const res = await unlockRunner({ data: { token, runner: "PINKY" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockKoko() {
    if (!token || kokoUnlocked) return;
    if ((ach?.skulls ?? 0) < KOKO_COST) return;
    const res = await unlockRunner({ data: { token, runner: "KOKO" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockSpooky() {
    if (!token || spookyUnlocked) return;
    if ((ach?.skulls ?? 0) < SPOOKY_COST) return;
    const res = await unlockRunner({ data: { token, runner: "SPOOKY" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockRamdawg() {
    if (!token || ramdawgUnlocked) return;
    if ((ach?.skulls ?? 0) < RAMDAWG_COST) return;
    const res = await unlockRunner({ data: { token, runner: "RAMDAWG" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockOtter() {
    if (!token || otterUnlocked) return;
    if ((ach?.skulls ?? 0) < OTTER_COST) return;
    const res = await unlockRunner({ data: { token, runner: "OTTER" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockFigge() {
    if (!token || figgeUnlocked) return;
    if ((ach?.skulls ?? 0) < FIGGE_COST) return;
    const res = await unlockRunner({ data: { token, runner: "FIGGE" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockThehodlr() {
    if (!token || thehodlrUnlocked) return;
    if ((ach?.skulls ?? 0) < THEHODLR_COST) return;
    const res = await unlockRunner({ data: { token, runner: "THEHODLR" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockAfterape() {
    if (!token || afterapeUnlocked) return;
    if ((ach?.skulls ?? 0) < AFTERAPE_COST) return;
    const res = await unlockRunner({ data: { token, runner: "AFTERAPE" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockDeadbeaver() {
    if (!token || deadbeaverUnlocked) return;
    if ((ach?.skulls ?? 0) < DEADBEAVER_COST) return;
    const res = await unlockRunner({ data: { token, runner: "DEADBEAVER" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockQuit() {
    if (!token || quitUnlocked) return;
    if ((ach?.skulls ?? 0) < QUIT_COST) return;
    const res = await unlockRunner({ data: { token, runner: "QUIT" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockDupes() {
    if (!token || dupesUnlocked) return;
    if ((ach?.skulls ?? 0) < DUPES_COST) return;
    const res = await unlockRunner({ data: { token, runner: "DUPES" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockBoggybond() {
    if (!token || boggybondUnlocked) return;
    if ((ach?.skulls ?? 0) < BOGGYBOND_COST) return;
    const res = await unlockRunner({ data: { token, runner: "BOGGYBOND" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockGigatron() {
    if (!token || gigatronUnlocked) return;
    if ((ach?.skulls ?? 0) < GIGATRON_COST) return;
    const res = await unlockRunner({ data: { token, runner: "GIGATRON" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockGimbopope() {
    if (!token || gimbopopeUnlocked) return;
    if ((ach?.skulls ?? 0) < GIMBOPOPE_COST) return;
    const res = await unlockRunner({ data: { token, runner: "GIMBOPOPE" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockGoldfinger() {
    if (!token || goldfingerUnlocked) return;
    if ((ach?.skulls ?? 0) < GOLDFINGER_COST) return;
    const res = await unlockRunner({ data: { token, runner: "GOLDFINGER" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockBeeple() {
    if (!token || beepleUnlocked) return;
    if ((ach?.skulls ?? 0) < BEEPLE_COST) return;
    const res = await unlockRunner({ data: { token, runner: "BEEPLE" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockSaint() {
    if (!token || saintUnlocked) return;
    if ((ach?.skulls ?? 0) < SAINT_COST) return;
    const res = await unlockRunner({ data: { token, runner: "SAINT" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockDibs() {
    if (!token || dibsUnlocked) return;
    if ((ach?.skulls ?? 0) < DIBS_COST) return;
    const res = await unlockRunner({ data: { token, runner: "DIBS" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockSlimshady() {
    if (!token || slimshadyUnlocked) return;
    if ((ach?.skulls ?? 0) < SLIMSHADY_COST) return;
    const res = await unlockRunner({ data: { token, runner: "SLIMSHADY" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockLilredmercy() {
    if (!token || lilredmercyUnlocked) return;
    if ((ach?.skulls ?? 0) < LILREDMERCY_COST) return;
    const res = await unlockRunner({ data: { token, runner: "LILREDMERCY" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockBlacknicholson() {
    if (!token || blacknicholsonUnlocked) return;
    if ((ach?.skulls ?? 0) < BLACKNICHOLSON_COST) return;
    const res = await unlockRunner({ data: { token, runner: "BLACKNICHOLSON" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockGrimyfrankie() {
    if (!token || grimyfrankieUnlocked) return;
    if ((ach?.skulls ?? 0) < GRIMYFRANKIE_COST) return;
    const res = await unlockRunner({ data: { token, runner: "GRIMYFRANKIE" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockDpuck() {
    if (!token || dpuckUnlocked) return;
    if ((ach?.skulls ?? 0) < DPUCK_COST) return;
    const res = await unlockRunner({ data: { token, runner: "DPUCK" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockRyoshipain() {
    if (!token || ryoshipainUnlocked) return;
    if ((ach?.skulls ?? 0) < RYOSHIPAIN_COST) return;
    const res = await unlockRunner({ data: { token, runner: "RYOSHIPAIN" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockJafbot() {
    if (!token || jafbotUnlocked) return;
    if ((ach?.skulls ?? 0) < JAFBOT_COST) return;
    const res = await unlockRunner({ data: { token, runner: "JAFBOT" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockJ4van() {
    if (!token || j4vanUnlocked) return;
    if ((ach?.skulls ?? 0) < J4VAN_COST) return;
    const res = await unlockRunner({ data: { token, runner: "J4VAN" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockLampseternal() {
    if (!token || lampseternalUnlocked) return;
    if ((ach?.skulls ?? 0) < LAMPSETERNAL_COST) return;
    const res = await unlockRunner({ data: { token, runner: "LAMPSETERNAL" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockChris() {
    if (!token || chrisUnlocked) return;
    if ((ach?.skulls ?? 0) < CHRIS_COST) return;
    const res = await unlockRunner({ data: { token, runner: "CHRIS" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockBoggymosiac() {
    if (!token || boggymosiacUnlocked) return;
    if ((ach?.skulls ?? 0) < BOGGYMOSIAC_COST) return;
    const res = await unlockRunner({ data: { token, runner: "BOGGYMOSIAC" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockBoggyclaus() {
    if (!token || boggyclausUnlocked) return;
    if ((ach?.skulls ?? 0) < BOGGYCLAUS_COST) return;
    const res = await unlockRunner({ data: { token, runner: "BOGGYCLAUS" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockBlackbull() {
    if (!token || blackbullUnlocked) return;
    if ((ach?.skulls ?? 0) < BLACKBULL_COST) return;
    const res = await unlockRunner({ data: { token, runner: "BLACKBULL" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockSoltrain() {
    if (!token || soltrainUnlocked) return;
    if ((ach?.skulls ?? 0) < SOLTRAIN_COST) return;
    const res = await unlockRunner({ data: { token, runner: "SOLTRAIN" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockDippy() {
    if (!token || dippyUnlocked) return;
    if ((ach?.skulls ?? 0) < DIPPY_COST) return;
    const res = await unlockRunner({ data: { token, runner: "DIPPY" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockCz() {
    if (!token || czUnlocked) return;
    if ((ach?.skulls ?? 0) < CZ_COST) return;
    const res = await unlockRunner({ data: { token, runner: "CZ" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockGma() {
    if (!token || gmaUnlocked) return;
    if ((ach?.skulls ?? 0) < GMA_COST) return;
    const res = await unlockRunner({ data: { token, runner: "GMA" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockGmamutant() {
    if (!token || gmamutantUnlocked) return;
    if ((ach?.skulls ?? 0) < GMAMUTANT_COST) return;
    const res = await unlockRunner({ data: { token, runner: "GMAMUTANT" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockSammi() {
    if (!token || sammiUnlocked) return;
    if ((ach?.skulls ?? 0) < SAMMI_COST) return;
    const res = await unlockRunner({ data: { token, runner: "SAMMI" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockRaf() {
    if (!token || rafUnlocked) return;
    if ((ach?.skulls ?? 0) < RAF_COST) return;
    const res = await unlockRunner({ data: { token, runner: "RAF" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockRara() {
    if (!token || raraUnlocked) return;
    if ((ach?.skulls ?? 0) < RARA_COST) return;
    const res = await unlockRunner({ data: { token, runner: "RARA" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockAdamweitsman() {
    if (!token || adamweitsmanUnlocked) return;
    if ((ach?.skulls ?? 0) < ADAMWEITSMAN_COST) return;
    const res = await unlockRunner({ data: { token, runner: "ADAMWEITSMAN" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockDiiirk() {
    if (!token || diiirkUnlocked) return;
    if ((ach?.skulls ?? 0) < DIIIRK_COST) return;
    const res = await unlockRunner({ data: { token, runner: "DIIIRK" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockNina() {
    if (!token || ninaUnlocked) return;
    if ((ach?.skulls ?? 0) < NINA_COST) return;
    const res = await unlockRunner({ data: { token, runner: "NINA" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockJokerolykos() {
    if (!token || jokerolykosUnlocked) return;
    if ((ach?.skulls ?? 0) < JOKEROLYKOS_COST) return;
    const res = await unlockRunner({ data: { token, runner: "JOKEROLYKOS" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockAiogytttv() {
    if (!token || aiogytttvUnlocked) return;
    if ((ach?.skulls ?? 0) < AIOGYTTTV_COST) return;
    const res = await unlockRunner({ data: { token, runner: "AIOGYTTTV" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockSquiddy() {
    if (!token || squiddyUnlocked) return;
    if ((ach?.skulls ?? 0) < SQUIDDY_COST) return;
    const res = await unlockRunner({ data: { token, runner: "SQUIDDY" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockThree69() {
    if (!token || three69Unlocked) return;
    if ((ach?.skulls ?? 0) < THREE69_COST) return;
    const res = await unlockRunner({ data: { token, runner: "THREE69" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockAbpeth() {
    if (!token || abpethUnlocked) return;
    if ((ach?.skulls ?? 0) < ABPETH_COST) return;
    const res = await unlockRunner({ data: { token, runner: "ABPETH" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockJokersmutant() {
    if (!token || jokersmutantUnlocked) return;
    if ((ach?.skulls ?? 0) < JOKERSMUTANT_COST) return;
    const res = await unlockRunner({ data: { token, runner: "JOKERSMUTANT" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockElien() {
    if (!token || elienUnlocked) return;
    if ((ach?.skulls ?? 0) < ELIEN_COST) return;
    const res = await unlockRunner({ data: { token, runner: "ELIEN" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockPointfarmcap() {
    if (!token || pointfarmcapUnlocked) return;
    if ((ach?.skulls ?? 0) < POINTFARMCAP_COST) return;
    const res = await unlockRunner({ data: { token, runner: "POINTFARMCAP" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockJunaidsprincess() {
    if (!token || junaidsprincessUnlocked) return;
    if ((ach?.skulls ?? 0) < JUNAIDSPRINCESS_COST) return;
    const res = await unlockRunner({ data: { token, runner: "JUNAIDSPRINCESS" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockFrostyz() {
    if (!token || frostyzUnlocked) return;
    if ((ach?.skulls ?? 0) < FROSTYZ_COST) return;
    const res = await unlockRunner({ data: { token, runner: "FROSTYZ" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockGratefulape() {
    if (!token || gratefulapeUnlocked) return;
    if ((ach?.skulls ?? 0) < GRATEFULAPE_COST) return;
    const res = await unlockRunner({ data: { token, runner: "GRATEFULAPE" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockTjthecreator() {
    if (!token || tjthecreatorUnlocked) return;
    if ((ach?.skulls ?? 0) < TJTHECREATOR_COST) return;
    const res = await unlockRunner({ data: { token, runner: "TJTHECREATOR" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockLampshade() {
    if (!token || lampshadeUnlocked) return;
    if ((ach?.skulls ?? 0) < LAMPSHADE_COST) return;
    const res = await unlockRunner({ data: { token, runner: "LAMPSHADE" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockTropical() {
    if (!token || tropicalUnlocked) return;
    if ((ach?.skulls ?? 0) < TROPICAL_COST) return;
    const res = await unlockRunner({ data: { token, runner: "TROPICAL" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockMinister() {
    if (!token || ministerUnlocked) return;
    if ((ach?.skulls ?? 0) < MINISTER_COST) return;
    const res = await unlockRunner({ data: { token, runner: "MINISTER" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockLampeye() {
    if (!token || lampeyeUnlocked) return;
    if ((ach?.skulls ?? 0) < LAMPEYE_COST) return;
    const res = await unlockRunner({ data: { token, runner: "LAMPEYE" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  async function onUnlockMrblack() {
    if (!token || mrblackUnlocked) return;
    if ((ach?.skulls ?? 0) < MRBLACK_COST) return;
    const res = await unlockRunner({ data: { token, runner: "MRBLACK" } }).catch(() => null);
    if (res?.ok && res.daily) applyWallet(token, res);
  }

  const pickScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const activeSel = ".rail-picks button.is-on";
    document.querySelectorAll<HTMLElement>(".rail-pick-scroll").forEach((strip) => {
      strip.querySelector<HTMLElement>(activeSel)?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    });
  }, [hud.runner]);

  function runnerOpen(name: RunnerName) {
    if (name === "APECAT" || name === "BOGGY" || name === "GIMBO" || name === "XMASAPECAT") return true;
    if (name === "PINKY") return pinkyUnlocked;
    if (name === "KOKO") return kokoUnlocked;
    if (name === "SPOOKY") return spookyUnlocked;
    if (name === "RAMDAWG") return ramdawgUnlocked;
    if (name === "OTTER") return otterUnlocked;
    if (name === "FIGGE") return figgeUnlocked;
    if (name === "THEHODLR") return thehodlrUnlocked;
    if (name === "AFTERAPE") return afterapeUnlocked;
    if (name === "DEADBEAVER") return deadbeaverUnlocked;
    if (name === "QUIT") return quitUnlocked;
    if (name === "DUPES") return dupesUnlocked;
    if (name === "BOGGYBOND") return boggybondUnlocked;
    if (name === "GIGATRON") return gigatronUnlocked;
    if (name === "GIMBOPOPE") return gimbopopeUnlocked;
    if (name === "GOLDFINGER") return goldfingerUnlocked;
    if (name === "BEEPLE") return beepleUnlocked;
    if (name === "SAINT") return saintUnlocked;
    if (name === "DIBS") return dibsUnlocked;
    if (name === "SLIMSHADY") return slimshadyUnlocked;
    if (name === "LILREDMERCY") return lilredmercyUnlocked;
    if (name === "BLACKNICHOLSON") return blacknicholsonUnlocked;
    if (name === "GRIMYFRANKIE") return grimyfrankieUnlocked;
    if (name === "DPUCK") return dpuckUnlocked;
    if (name === "RYOSHIPAIN") return ryoshipainUnlocked;
    if (name === "JAFBOT") return jafbotUnlocked;
    if (name === "J4VAN") return j4vanUnlocked;
    if (name === "LAMPSETERNAL") return lampseternalUnlocked;
    if (name === "CHRIS") return chrisUnlocked;
    if (name === "BOGGYMOSIAC") return boggymosiacUnlocked;
    if (name === "BOGGYCLAUS") return boggyclausUnlocked;
    if (name === "BLACKBULL") return blackbullUnlocked;
    if (name === "SOLTRAIN") return soltrainUnlocked;
    if (name === "DIPPY") return dippyUnlocked;
    if (name === "CZ") return czUnlocked;
    if (name === "GMA") return gmaUnlocked;
    if (name === "GMAMUTANT") return gmamutantUnlocked;
    if (name === "SAMMI") return sammiUnlocked;
    if (name === "RAF") return rafUnlocked;
    if (name === "RARA") return raraUnlocked;
    if (name === "ADAMWEITSMAN") return adamweitsmanUnlocked;
    if (name === "DIIIRK") return diiirkUnlocked;
    if (name === "NINA") return ninaUnlocked;
    if (name === "JOKEROLYKOS") return jokerolykosUnlocked;
    if (name === "AIOGYTTTV") return aiogytttvUnlocked;
    if (name === "SQUIDDY") return squiddyUnlocked;
    if (name === "THREE69") return three69Unlocked;
    if (name === "ABPETH") return abpethUnlocked;
    if (name === "JOKERSMUTANT") return jokersmutantUnlocked;
    if (name === "ELIEN") return elienUnlocked;
    if (name === "POINTFARMCAP") return pointfarmcapUnlocked;
    if (name === "JUNAIDSPRINCESS") return junaidsprincessUnlocked;
    if (name === "FROSTYZ") return frostyzUnlocked;
    if (name === "GRATEFULAPE") return gratefulapeUnlocked;
    if (name === "TJTHECREATOR") return tjthecreatorUnlocked;
    if (name === "LAMPSHADE") return lampshadeUnlocked;
    if (name === "TROPICAL") return tropicalUnlocked;
    if (name === "MINISTER") return ministerUnlocked;
    if (name === "LAMPEYE") return lampeyeUnlocked;
    if (name === "MRBLACK") return mrblackUnlocked;
    return false;
  }

  function sessionBoard() {
    return (
      <div className="rail-kids-board">
        <p className="rail-kicker">Session best</p>
        {sessionRuns.length === 0 ? (
          <p className="rail-sub">No practice runs yet. This list clears when you reload.</p>
        ) : (
          <ol>
            {sessionRuns.map((row, index) => (
              <li key={`${row.runner}-${row.score}-${index}`}>
                <span>{runnerLabel(row.runner)}</span>
                <strong>{row.score.toLocaleString()}</strong>
                <em>{row.meters}m</em>
              </li>
            ))}
          </ol>
        )}
      </div>
    );
  }

  function enterKids() {
    const pace = KIDS_SPEEDS.find((row) => row.id === kidsSpeed) ?? KIDS_SPEEDS[0];
    setPractice(true);
    setKidsOpen(true);
    apiRef.current?.setPractice({ on: true, dodge: kidsStyle === "dodge", speed: pace.mult });
    if (!runnerOpen(hud.runner)) apiRef.current?.pick("APECAT");
  }

  function leaveKids() {
    setPractice(false);
    setKidsOpen(false);
    apiRef.current?.setPractice({ on: false, dodge: false, speed: 1 });
    if (hudRef.current.phase === "dead") apiRef.current?.toMenu();
  }

  function picks(visible?: number) {
    const duringRun = visible != null;
    let roster = practice || duringRun ? RUNNERS.filter((runner) => runnerOpen(runner.name)) : RUNNERS;
    if (visible != null && roster.length > visible) {
      const at = Math.max(0, roster.findIndex((runner) => runner.name === hud.runner));
      let start = at - 1;
      if (start < 0) start = 0;
      if (start > roster.length - visible) start = roster.length - visible;
      roster = roster.slice(start, start + visible);
    }
    return (
      <div className="rail-picks" role="group" aria-label="Runners">
        {roster.map((runner) => {
          const locked =
            (runner.name === "PINKY" && !pinkyUnlocked) ||
            (runner.name === "KOKO" && !kokoUnlocked) ||
            (runner.name === "SPOOKY" && !spookyUnlocked) ||
            (runner.name === "RAMDAWG" && !ramdawgUnlocked) ||
            (runner.name === "OTTER" && !otterUnlocked) ||
            (runner.name === "FIGGE" && !figgeUnlocked) ||
            (runner.name === "THEHODLR" && !thehodlrUnlocked) ||
            (runner.name === "AFTERAPE" && !afterapeUnlocked) ||
            (runner.name === "DEADBEAVER" && !deadbeaverUnlocked) ||
            (runner.name === "QUIT" && !quitUnlocked) ||
            (runner.name === "DUPES" && !dupesUnlocked) ||
            (runner.name === "BOGGYBOND" && !boggybondUnlocked) ||
            (runner.name === "GIGATRON" && !gigatronUnlocked) ||
            (runner.name === "GIMBOPOPE" && !gimbopopeUnlocked) ||
            (runner.name === "GOLDFINGER" && !goldfingerUnlocked) ||
            (runner.name === "BEEPLE" && !beepleUnlocked) ||
            (runner.name === "SAINT" && !saintUnlocked) ||
            (runner.name === "DIBS" && !dibsUnlocked) ||
            (runner.name === "SLIMSHADY" && !slimshadyUnlocked) ||
            (runner.name === "LILREDMERCY" && !lilredmercyUnlocked) ||
            (runner.name === "BLACKNICHOLSON" && !blacknicholsonUnlocked) ||
            (runner.name === "GRIMYFRANKIE" && !grimyfrankieUnlocked) ||
            (runner.name === "DPUCK" && !dpuckUnlocked) ||
            (runner.name === "RYOSHIPAIN" && !ryoshipainUnlocked) ||
            (runner.name === "JAFBOT" && !jafbotUnlocked) ||
            (runner.name === "J4VAN" && !j4vanUnlocked) ||
            (runner.name === "LAMPSETERNAL" && !lampseternalUnlocked) ||
            (runner.name === "CHRIS" && !chrisUnlocked) ||
            (runner.name === "BOGGYMOSIAC" && !boggymosiacUnlocked) ||
            (runner.name === "BOGGYCLAUS" && !boggyclausUnlocked) ||
            (runner.name === "BLACKBULL" && !blackbullUnlocked) ||
            (runner.name === "SOLTRAIN" && !soltrainUnlocked) ||
            (runner.name === "DIPPY" && !dippyUnlocked) ||
            (runner.name === "CZ" && !czUnlocked) ||
            (runner.name === "GMA" && !gmaUnlocked) ||
            (runner.name === "GMAMUTANT" && !gmamutantUnlocked) ||
            (runner.name === "SAMMI" && !sammiUnlocked) ||
            (runner.name === "RAF" && !rafUnlocked) ||
            (runner.name === "RARA" && !raraUnlocked) ||
            (runner.name === "ADAMWEITSMAN" && !adamweitsmanUnlocked) ||
            (runner.name === "DIIIRK" && !diiirkUnlocked) ||
            (runner.name === "NINA" && !ninaUnlocked) ||
            (runner.name === "JOKEROLYKOS" && !jokerolykosUnlocked) ||
            (runner.name === "AIOGYTTTV" && !aiogytttvUnlocked) ||
            (runner.name === "SQUIDDY" && !squiddyUnlocked) ||
            (runner.name === "THREE69" && !three69Unlocked) ||
            (runner.name === "ABPETH" && !abpethUnlocked) ||
            (runner.name === "JOKERSMUTANT" && !jokersmutantUnlocked) ||
            (runner.name === "ELIEN" && !elienUnlocked) ||
            (runner.name === "POINTFARMCAP" && !pointfarmcapUnlocked) ||
            (runner.name === "JUNAIDSPRINCESS" && !junaidsprincessUnlocked) ||
            (runner.name === "FROSTYZ" && !frostyzUnlocked) ||
            (runner.name === "GRATEFULAPE" && !gratefulapeUnlocked) ||
            (runner.name === "TJTHECREATOR" && !tjthecreatorUnlocked) ||
            (runner.name === "LAMPSHADE" && !lampshadeUnlocked) ||
            (runner.name === "TROPICAL" && !tropicalUnlocked) ||
            (runner.name === "MINISTER" && !ministerUnlocked) ||
            (runner.name === "LAMPEYE" && !lampeyeUnlocked) ||
            (runner.name === "MRBLACK" && !mrblackUnlocked);
          const cost =
            runner.name === "KOKO"
              ? KOKO_COST
              : runner.name === "SPOOKY"
                ? SPOOKY_COST
                : runner.name === "RAMDAWG"
                  ? RAMDAWG_COST
                  : runner.name === "OTTER"
                  ? OTTER_COST
                  : runner.name === "FIGGE"
                    ? FIGGE_COST
                    : runner.name === "THEHODLR"
                      ? THEHODLR_COST
                      : runner.name === "AFTERAPE"
                        ? AFTERAPE_COST
                        : runner.name === "DEADBEAVER"
                          ? DEADBEAVER_COST
                          : runner.name === "QUIT"
                            ? QUIT_COST
                            : runner.name === "DUPES"
                              ? DUPES_COST
                              : runner.name === "BOGGYBOND"
                                ? BOGGYBOND_COST
                                : runner.name === "GIGATRON"
                                  ? GIGATRON_COST
                                  : runner.name === "GIMBOPOPE"
                                    ? GIMBOPOPE_COST
                                    : runner.name === "GOLDFINGER"
                                      ? GOLDFINGER_COST
                                      : runner.name === "BEEPLE"
                                        ? BEEPLE_COST
                                        : runner.name === "SAINT"
                                          ? SAINT_COST
                                          : runner.name === "DIBS"
                                            ? DIBS_COST
                                            : runner.name === "SLIMSHADY"
                                              ? SLIMSHADY_COST
                                              : runner.name === "LILREDMERCY"
                                                ? LILREDMERCY_COST
                                                : runner.name === "BLACKNICHOLSON"
                                                  ? BLACKNICHOLSON_COST
                                                  : runner.name === "GRIMYFRANKIE"
                                                    ? GRIMYFRANKIE_COST
                                                    : runner.name === "DPUCK"
                                                      ? DPUCK_COST
                                                      : runner.name === "RYOSHIPAIN"
                                                        ? RYOSHIPAIN_COST
                                                        : runner.name === "JAFBOT"
                                                          ? JAFBOT_COST
                                                          : runner.name === "J4VAN"
                                                            ? J4VAN_COST
                                                            : runner.name === "LAMPSETERNAL"
                                                              ? LAMPSETERNAL_COST
                                                              : runner.name === "CHRIS"
                                                                ? CHRIS_COST
                                                                : runner.name === "BOGGYMOSIAC"
                                                                  ? BOGGYMOSIAC_COST
                                                                  : runner.name === "BOGGYCLAUS"
                                                                    ? BOGGYCLAUS_COST
                                                                    : runner.name === "BLACKBULL"
                                                                      ? BLACKBULL_COST
                                                                      : runner.name === "SOLTRAIN"
                                                                        ? SOLTRAIN_COST
                                                                        : runner.name === "DIPPY"
                                                                          ? DIPPY_COST
                                                                          : runner.name === "CZ"
                                                                            ? CZ_COST
                                                                            : runner.name === "GMA"
                                                                              ? GMA_COST
                                                                              : runner.name === "GMAMUTANT"
                                                                                ? GMAMUTANT_COST
                                                                                : runner.name === "SAMMI"
                                                                                  ? SAMMI_COST
                                                                                  : runner.name === "RAF"
                                                                                    ? RAF_COST
                                                                                    : runner.name === "RARA"
                                                                                      ? RARA_COST
                                                                                      : runner.name === "ADAMWEITSMAN"
                                                                                        ? ADAMWEITSMAN_COST
                                                                                        : runner.name === "DIIIRK"
                                                                                          ? DIIIRK_COST
                                                                                          : runner.name === "NINA"
                                                                                            ? NINA_COST
                                                                                            : runner.name === "JOKEROLYKOS"
                                                                                              ? JOKEROLYKOS_COST
                                                                                              : runner.name === "AIOGYTTTV"
                                                                                                ? AIOGYTTTV_COST
                                                                                                : runner.name === "SQUIDDY"
                                                                                                  ? SQUIDDY_COST
                                                                                                  : runner.name === "THREE69"
                                                                                                    ? THREE69_COST
                                                                                                    : runner.name === "ABPETH"
                                                                                                      ? ABPETH_COST
                                                                                                        : runner.name === "JOKERSMUTANT"
                                                                                                          ? JOKERSMUTANT_COST
                                                                                                          : runner.name === "ELIEN"
                                                                                                            ? ELIEN_COST
                                                                                                            : runner.name === "POINTFARMCAP"
                                                                                                              ? POINTFARMCAP_COST
                                                                                                              : runner.name === "JUNAIDSPRINCESS"
                                                                                                                ? JUNAIDSPRINCESS_COST
                                                                                                                : runner.name === "FROSTYZ"
                                                                                                                  ? FROSTYZ_COST
                                                                                                                  : runner.name === "GRATEFULAPE"
                                                                                                                    ? GRATEFULAPE_COST
                                                                                                                    : runner.name === "TJTHECREATOR"
                                                                                                                      ? TJTHECREATOR_COST
                                                                                                                      : runner.name === "LAMPSHADE"
                                                                                                                        ? LAMPSHADE_COST
                                                                                                                        : runner.name === "TROPICAL"
                                                                                                                          ? TROPICAL_COST
                                                                                                                          : runner.name === "MINISTER"
                                                                                                                            ? MINISTER_COST
                                                                                                                            : runner.name === "LAMPEYE"
                                                                                                                              ? LAMPEYE_COST
                                                                                                                              : runner.name === "MRBLACK"
                                                                                                                                ? MRBLACK_COST
                                                                                                                                : PINKY_COST;
          return (
            <button
              key={runner.name}
              type="button"
              className={runner.name === hud.runner ? (locked ? "is-on is-locked" : "is-on") : locked ? "is-locked" : ""}
              aria-label={locked ? `${runnerLabel(runner.name)} locked` : runnerLabel(runner.name)}
              aria-pressed={runner.name === hud.runner}
              onClick={() => apiRef.current?.pick(runner.name)}
            >
              <img src={runner.src} alt="" loading="lazy" decoding="async" />
              <span>{runnerLabel(runner.name)}</span>
              {locked ? (
                <em>
                  <img src={DIAMOND_MARK} alt="" />
                  {cost}
                </em>
              ) : null}
            </button>
          );
        })}
      </div>
    );
  }

  function passwordFields(confirmToo: boolean) {
    return (
      <>
        <label>
          <span className="sr-only">Password</span>
          <input
            name="secret"
            type="password"
            maxLength={64}
            autoComplete={confirmToo ? "new-password" : "current-password"}
            placeholder="PASSWORD"
            onInput={(e) => setPassword(e.currentTarget.value)}
          />
        </label>
        {confirmToo ? (
          <label>
            <span className="sr-only">Confirm password</span>
            <input
              name="secret2"
              type="password"
              maxLength={64}
              autoComplete="new-password"
              placeholder="CONFIRM PASSWORD"
              onInput={(e) => setConfirm(e.currentTarget.value)}
            />
          </label>
        ) : null}
      </>
    );
  }

  function nameSlot() {
    if (!token || board === null) return <p className="rail-sub">Checking the rail…</p>;
    if (board.name) {
      return (
        <div className="rail-claim">
          <p className="rail-name">
            Riding as <strong>{board.name}</strong>
          </p>
          {board.hasPassword ? null : (
            <form className="rail-claim" onSubmit={onSetPassword}>
              <span className="rail-sub">Add a password so you can log back into this name.</span>
              {passwordFields(true)}
              <button type="submit" disabled={claiming || !token}>
                {claiming ? "Saving…" : "Save password"}
              </button>
              {nameError ? <p className="rail-name-error">{nameError}</p> : null}
            </form>
          )}
          <button type="button" className="rail-text-btn" onClick={onLogout}>
            Log out
          </button>
        </div>
      );
    }
    if (authMode === "login") {
      return (
        <form className="rail-claim" onSubmit={onLogin}>
          <label>
            <span className="rail-sub">Log in to pick up your name and scores.</span>
            <input
              name="rider"
              value={nameDraft}
              maxLength={16}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="username"
              placeholder="YOUR NAME"
              onChange={(e) => setNameDraft(e.target.value)}
              onInput={(e) => setNameDraft(e.currentTarget.value)}
            />
          </label>
          {passwordFields(false)}
          <button type="submit" disabled={claiming || !token}>
            {claiming ? "Logging in…" : "Log in"}
          </button>
          {nameError ? <p className="rail-name-error">{nameError}</p> : null}
          <button type="button" className="rail-text-btn" onClick={() => switchAuth("claim")}>
            Need a name? Claim one
          </button>
        </form>
      );
    }
    return (
      <form className="rail-claim" onSubmit={onClaim}>
        <label>
          <span className="rail-sub">Claim a name and password. Nobody else can take the name.</span>
          <input
            name="rider"
            value={nameDraft}
            maxLength={16}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            autoComplete="username"
            placeholder="YOUR NAME"
            onChange={(e) => setNameDraft(e.target.value)}
            onInput={(e) => setNameDraft(e.currentTarget.value)}
          />
        </label>
        {passwordFields(true)}
        <button type="submit" disabled={claiming || !token}>
          {claiming ? "Claiming…" : "Claim"}
        </button>
        {nameError ? <p className="rail-name-error">{nameError}</p> : null}
        <button type="button" className="rail-text-btn" onClick={() => switchAuth("login")}>
          Already have a name? Log in
        </button>
      </form>
    );
  }

  const showHud = hud.phase === "run" || hud.phase === "dead" || hud.phase === "replay";

  async function watchReplay(name: string) {
    const tape = await getGhost({ data: { name } }).catch(() => null);
    if (!tape) return;
    setBoardOpen(false);
    apiRef.current?.playReplay(tape);
  }

  return (
    <div
      className="rail-root"
      data-phase={hud.phase}
      data-mobile={mobile ? "1" : "0"}
      data-clear={clearScreen ? "1" : "0"}
      data-vs={vsOpen ? "1" : "0"}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endSwipe}
      onPointerCancel={endSwipe}
    >
      <canvas ref={canvasRef} className="rail-canvas" />
      <div className="rail-vignette" />

      {showHud ? (
        <div className="rail-hud">
          <RunFigures hud={hud} quiet={quiet} onQuiet={chooseQuiet} sink={figuresSink} />
          <div className="rail-stat rail-stat-end">
            <span>Best</span>
            <strong>{displayBest.toLocaleString()}</strong>
          </div>
        </div>
      ) : null}

      {showHud ? (
        <div className="rail-picks-bar">
          <div className="rail-pick-scroll">
            {picks(3)}
          </div>
        </div>
      ) : null}

      {hud.flash && !(quiet && hud.flash.includes("COLLECTED")) ? (
        <div
          className={hud.flash.includes("COLLECTED") ? "rail-flash is-pickup" : "rail-flash"}
          data-pickup={hud.flash.split(" ")[0]}
        >
          {hud.flash}
        </div>
      ) : null}

      {!practice && (hud.phase === "run" || hud.phase === "dead") ? (
        <div className="rail-diamond-meter" aria-label={`${meter} of 100 power skulls toward a Diamond Skull`}>
          <img src={DIAMOND_MARK} alt="" />
          <div className="rail-diamond-meter-track">
            <span style={{ width: `${meter}%` }} />
          </div>
          <em>{meter}/100</em>
        </div>
      ) : null}

      {diamondPop > 0 && !quiet ? (
        <div className="rail-diamond-pop" key={diamondPop}>
          <img src={DIAMOND_MARK} alt="" />
          <strong>Diamond Skull +1</strong>
        </div>
      ) : null}

      {hud.phase === "loading" ? (
        <div className="rail-menu">
          <div className="rail-card">
            <p className="rail-kicker">Solana subway</p>
            <h1 className="rail-title">
              APECAT
              <br />
              <em>RAIL</em>
            </h1>
            <p className="rail-lede">{hud.loadError || "Suiting up the runners…"}</p>
          </div>
        </div>
      ) : null}

      {hud.phase === "menu" && kidsOpen ? (
        <div className="rail-menu">
          <div className="rail-card rail-kids">
            <p className="rail-kicker">Practice tunnel</p>
            <button type="button" className="rail-kids-mark" onClick={leaveKids} aria-label="Leave Kids Mode">
              <img src="/brand/kids-mode.png" alt="Kids Mode" />
            </button>
            <p className="rail-lede">
              {kidsStyle === "dodge"
                ? "Dodge left and right. No jump, no duck."
                : "Full run. Lanes, jump, and duck."}{" "}
              Speed stays where you set it.
            </p>
            <div className="rail-kids-toggle" role="group" aria-label="Practice style">
              <button type="button" className={kidsStyle === "dodge" ? "is-on" : ""} onClick={() => setKidsStyle("dodge")}>
                Dodge
              </button>
              <button type="button" className={kidsStyle === "full" ? "is-on" : ""} onClick={() => setKidsStyle("full")}>
                Full
              </button>
            </div>
            <div className="rail-kids-speeds" role="group" aria-label="Practice speed">
              {KIDS_SPEEDS.map((pace) => (
                <button key={pace.id} type="button" className={kidsSpeed === pace.id ? "is-on" : ""} onClick={() => setKidsSpeed(pace.id)}>
                  {pace.label}
                </button>
              ))}
            </div>
            {sessionBoard()}
            <button type="button" className="rail-start" onClick={launch}>
              Start practice
            </button>
            <div className="rail-pick-block">
              <div className="rail-pick-scroll">{picks()}</div>
              <p className="rail-pick-hint">Starters and unlocked runners</p>
            </div>
            <button type="button" className="rail-stats-btn" onClick={leaveKids}>
              Back to the rail
            </button>
          </div>
        </div>
      ) : null}

      {hud.phase === "menu" && !kidsOpen ? (
        <div className="rail-menu">
          <div className="rail-card">
            <p className="rail-kicker">Solana subway</p>
            <h1 className="rail-title">
              APECAT
              <br />
              <em>RAIL</em>
            </h1>
            <p className="rail-version">Version {GAME_VERSION}</p>
            <p className="rail-lede rail-lede-hot">
              {hud.runner === "BOGGY"
                ? "Boggy takes the tunnel. "
                : hud.runner === "GIMBO"
                  ? "Gimbo takes the tunnel. "
                  : hud.runner === "OTTER"
                    ? "Otter takes the tunnel. "
                    : `${runnerLabel(hud.runner)} takes the tunnel. `}
              {(hud.runner === "PINKY" && !pinkyUnlocked) ||
              (hud.runner === "KOKO" && !kokoUnlocked) ||
              (hud.runner === "SPOOKY" && !spookyUnlocked) ||
              (hud.runner === "RAMDAWG" && !ramdawgUnlocked) ||
              (hud.runner === "OTTER" && !otterUnlocked) ||
              (hud.runner === "FIGGE" && !figgeUnlocked) ||
              (hud.runner === "THEHODLR" && !thehodlrUnlocked) ||
              (hud.runner === "AFTERAPE" && !afterapeUnlocked) ||
              (hud.runner === "DEADBEAVER" && !deadbeaverUnlocked) ||
              (hud.runner === "QUIT" && !quitUnlocked) ||
              (hud.runner === "DUPES" && !dupesUnlocked) ||
              (hud.runner === "BOGGYBOND" && !boggybondUnlocked) ||
              (hud.runner === "GIGATRON" && !gigatronUnlocked) ||
              (hud.runner === "GIMBOPOPE" && !gimbopopeUnlocked) ||
              (hud.runner === "GOLDFINGER" && !goldfingerUnlocked) ||
              (hud.runner === "BEEPLE" && !beepleUnlocked) ||
              (hud.runner === "SAINT" && !saintUnlocked) ||
              (hud.runner === "DIBS" && !dibsUnlocked) ||
              (hud.runner === "SLIMSHADY" && !slimshadyUnlocked) ||
              (hud.runner === "LILREDMERCY" && !lilredmercyUnlocked) ||
              (hud.runner === "BLACKNICHOLSON" && !blacknicholsonUnlocked) ||
              (hud.runner === "GRIMYFRANKIE" && !grimyfrankieUnlocked) ||
              (hud.runner === "DPUCK" && !dpuckUnlocked) ||
              (hud.runner === "RYOSHIPAIN" && !ryoshipainUnlocked) ||
              (hud.runner === "JAFBOT" && !jafbotUnlocked) ||
              (hud.runner === "J4VAN" && !j4vanUnlocked) ||
              (hud.runner === "LAMPSETERNAL" && !lampseternalUnlocked) ||
              (hud.runner === "CHRIS" && !chrisUnlocked) ||
              (hud.runner === "BOGGYMOSIAC" && !boggymosiacUnlocked) ||
              (hud.runner === "BOGGYCLAUS" && !boggyclausUnlocked) ||
              (hud.runner === "BLACKBULL" && !blackbullUnlocked) ||
              (hud.runner === "SOLTRAIN" && !soltrainUnlocked) ||
              (hud.runner === "DIPPY" && !dippyUnlocked) ||
              (hud.runner === "CZ" && !czUnlocked) ||
              (hud.runner === "GMA" && !gmaUnlocked) ||
              (hud.runner === "GMAMUTANT" && !gmamutantUnlocked) ||
              (hud.runner === "SAMMI" && !sammiUnlocked) ||
              (hud.runner === "RAF" && !rafUnlocked) ||
              (hud.runner === "RARA" && !raraUnlocked) ||
              (hud.runner === "ADAMWEITSMAN" && !adamweitsmanUnlocked) ||
              (hud.runner === "DIIIRK" && !diiirkUnlocked) ||
              (hud.runner === "NINA" && !ninaUnlocked) ||
              (hud.runner === "JOKEROLYKOS" && !jokerolykosUnlocked) ||
              (hud.runner === "AIOGYTTTV" && !aiogytttvUnlocked) ||
              (hud.runner === "SQUIDDY" && !squiddyUnlocked) ||
              (hud.runner === "THREE69" && !three69Unlocked) ||
              (hud.runner === "ABPETH" && !abpethUnlocked) ||
              (hud.runner === "JOKERSMUTANT" && !jokersmutantUnlocked) ||
              (hud.runner === "ELIEN" && !elienUnlocked) ||
              (hud.runner === "POINTFARMCAP" && !pointfarmcapUnlocked) ||
              (hud.runner === "JUNAIDSPRINCESS" && !junaidsprincessUnlocked) ||
              (hud.runner === "FROSTYZ" && !frostyzUnlocked) ||
              (hud.runner === "GRATEFULAPE" && !gratefulapeUnlocked) ||
              (hud.runner === "TJTHECREATOR" && !tjthecreatorUnlocked) ||
              (hud.runner === "LAMPSHADE" && !lampshadeUnlocked) ||
              (hud.runner === "TROPICAL" && !tropicalUnlocked) ||
              (hud.runner === "MINISTER" && !ministerUnlocked) ||
              (hud.runner === "LAMPEYE" && !lampeyeUnlocked) ||
              (hud.runner === "MRBLACK" && !mrblackUnlocked)
                ? "Unlock for 169 Diamond Skulls."
                : "Get the highest score. Don’t kiss the bears."}
            </p>
            <button
              type="button"
              className="rail-start"
              onClick={launch}
            >
              Start
            </button>
            <div className="rail-vs-row">
              <button
                type="button"
                className="rail-board-btn"
                onClick={() => {
                  setVsCode(null);
                  setVsOpen(true);
                }}
              >
                Vs a fren
              </button>
              <div className="rail-vs-help">
                <button
                  type="button"
                  className="rail-vs-help-btn"
                  aria-expanded={vsHelp}
                  aria-label="How to battle"
                  onClick={() => setVsHelp((open) => !open)}
                >
                  ?
                </button>
              </div>
            </div>
            {vsHelp ? (
              <aside className="rail-vs-note">
                <p className="rail-kicker">How to battle</p>
                <p>Make a room and send the link, or type their code.</p>
                <p>You each play on your own screen. Same track.</p>
                <p>First wreck ends the round. Higher score wins. First to 2.</p>
              </aside>
            ) : null}
            {nameSlot()}
            <div className="rail-action-stack">
              <button type="button" className="rail-board-btn" onClick={() => setBoardOpen(true)}>
                Leaderboard
              </button>
              <button
                type="button"
                className="rail-stats-btn"
                onClick={() => {
                  setStatsPane(null);
                  setStatsOpen(true);
                }}
              >
                Stats
              </button>
              <button type="button" className="rail-stats-btn" onClick={() => setSettingsOpen(true)}>
                Settings
              </button>
              <div className="rail-achieve-row">
                <button type="button" className="rail-stats-btn" onClick={() => setAchOpen(true)}>
                  Achievements
                </button>
                <p className="rail-wallet" aria-label={`${ach?.skulls ?? 0} Diamond Skulls in inventory`}>
                  <img src={DIAMOND_ICON} alt="" />
                  <strong>{(ach?.skulls ?? 0).toLocaleString()}</strong>
                </p>
              </div>
              <div className="rail-mid-actions">
                <button type="button" className="rail-kids-open" onClick={enterKids}>
                  <img src="/brand/kids-mode.png" alt="Kids Mode" />
                </button>
                {rewardBox()}
              </div>
            </div>
            {rewardNote ? <p className="rail-reward-note">{rewardNote}</p> : null}
            <div className="rail-pick-block">
              <button
                type="button"
                className="rail-view-open"
                onClick={() => {
                  const api = apiRef.current;
                  if (!api) return;
                  const ready = api.takeStage(hud.runner);
                  if (ready) setStage(ready);
                  else api.whenRunner(hud.runner, setStage);
                }}
              >
                View Character
              </button>
              <div className="rail-pick-scroll" ref={pickScrollRef}>
                {picks()}
              </div>
              <p className="rail-pick-hint">Swipe or scroll the row for more runners</p>
            </div>
            {hud.runner === "PINKY" && !pinkyUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockPinky}>
                {(ach?.skulls ?? 0) >= PINKY_COST ? `Unlock ${runnerLabel("PINKY")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "KOKO" && !kokoUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockKoko}>
                {(ach?.skulls ?? 0) >= KOKO_COST ? `Unlock ${runnerLabel("KOKO")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "SPOOKY" && !spookyUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockSpooky}>
                {(ach?.skulls ?? 0) >= SPOOKY_COST ? `Unlock ${runnerLabel("SPOOKY")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "RAMDAWG" && !ramdawgUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockRamdawg}>
                {(ach?.skulls ?? 0) >= RAMDAWG_COST ? `Unlock ${runnerLabel("RAMDAWG")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "OTTER" && !otterUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockOtter}>
                {(ach?.skulls ?? 0) >= OTTER_COST ? "Unlock Otter · 169" : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "FIGGE" && !figgeUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockFigge}>
                {(ach?.skulls ?? 0) >= FIGGE_COST ? `Unlock ${runnerLabel("FIGGE")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "THEHODLR" && !thehodlrUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockThehodlr}>
                {(ach?.skulls ?? 0) >= THEHODLR_COST ? `Unlock ${runnerLabel("THEHODLR")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "AFTERAPE" && !afterapeUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockAfterape}>
                {(ach?.skulls ?? 0) >= AFTERAPE_COST ? `Unlock ${runnerLabel("AFTERAPE")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "DEADBEAVER" && !deadbeaverUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockDeadbeaver}>
                {(ach?.skulls ?? 0) >= DEADBEAVER_COST ? `Unlock ${runnerLabel("DEADBEAVER")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "QUIT" && !quitUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockQuit}>
                {(ach?.skulls ?? 0) >= QUIT_COST ? `Unlock ${runnerLabel("QUIT")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "DUPES" && !dupesUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockDupes}>
                {(ach?.skulls ?? 0) >= DUPES_COST ? `Unlock ${runnerLabel("DUPES")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "BOGGYBOND" && !boggybondUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockBoggybond}>
                {(ach?.skulls ?? 0) >= BOGGYBOND_COST ? `Unlock ${runnerLabel("BOGGYBOND")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "GIGATRON" && !gigatronUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockGigatron}>
                {(ach?.skulls ?? 0) >= GIGATRON_COST ? `Unlock ${runnerLabel("GIGATRON")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "GIMBOPOPE" && !gimbopopeUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockGimbopope}>
                {(ach?.skulls ?? 0) >= GIMBOPOPE_COST ? `Unlock ${runnerLabel("GIMBOPOPE")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "GOLDFINGER" && !goldfingerUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockGoldfinger}>
                {(ach?.skulls ?? 0) >= GOLDFINGER_COST ? `Unlock ${runnerLabel("GOLDFINGER")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "BEEPLE" && !beepleUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockBeeple}>
                {(ach?.skulls ?? 0) >= BEEPLE_COST ? `Unlock ${runnerLabel("BEEPLE")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "SAINT" && !saintUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockSaint}>
                {(ach?.skulls ?? 0) >= SAINT_COST ? `Unlock ${runnerLabel("SAINT")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "DIBS" && !dibsUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockDibs}>
                {(ach?.skulls ?? 0) >= DIBS_COST ? `Unlock ${runnerLabel("DIBS")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "SLIMSHADY" && !slimshadyUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockSlimshady}>
                {(ach?.skulls ?? 0) >= SLIMSHADY_COST ? `Unlock ${runnerLabel("SLIMSHADY")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "LILREDMERCY" && !lilredmercyUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockLilredmercy}>
                {(ach?.skulls ?? 0) >= LILREDMERCY_COST ? `Unlock ${runnerLabel("LILREDMERCY")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "BLACKNICHOLSON" && !blacknicholsonUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockBlacknicholson}>
                {(ach?.skulls ?? 0) >= BLACKNICHOLSON_COST ? `Unlock ${runnerLabel("BLACKNICHOLSON")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "GRIMYFRANKIE" && !grimyfrankieUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockGrimyfrankie}>
                {(ach?.skulls ?? 0) >= GRIMYFRANKIE_COST ? `Unlock ${runnerLabel("GRIMYFRANKIE")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "DPUCK" && !dpuckUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockDpuck}>
                {(ach?.skulls ?? 0) >= DPUCK_COST ? `Unlock ${runnerLabel("DPUCK")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "RYOSHIPAIN" && !ryoshipainUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockRyoshipain}>
                {(ach?.skulls ?? 0) >= RYOSHIPAIN_COST ? `Unlock ${runnerLabel("RYOSHIPAIN")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "JAFBOT" && !jafbotUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockJafbot}>
                {(ach?.skulls ?? 0) >= JAFBOT_COST ? `Unlock ${runnerLabel("JAFBOT")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "J4VAN" && !j4vanUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockJ4van}>
                {(ach?.skulls ?? 0) >= J4VAN_COST ? `Unlock ${runnerLabel("J4VAN")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "LAMPSETERNAL" && !lampseternalUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockLampseternal}>
                {(ach?.skulls ?? 0) >= LAMPSETERNAL_COST ? `Unlock ${runnerLabel("LAMPSETERNAL")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "CHRIS" && !chrisUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockChris}>
                {(ach?.skulls ?? 0) >= CHRIS_COST ? `Unlock ${runnerLabel("CHRIS")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "BOGGYMOSIAC" && !boggymosiacUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockBoggymosiac}>
                {(ach?.skulls ?? 0) >= BOGGYMOSIAC_COST ? `Unlock ${runnerLabel("BOGGYMOSIAC")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "BOGGYCLAUS" && !boggyclausUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockBoggyclaus}>
                {(ach?.skulls ?? 0) >= BOGGYCLAUS_COST ? `Unlock ${runnerLabel("BOGGYCLAUS")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "BLACKBULL" && !blackbullUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockBlackbull}>
                {(ach?.skulls ?? 0) >= BLACKBULL_COST ? `Unlock ${runnerLabel("BLACKBULL")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "SOLTRAIN" && !soltrainUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockSoltrain}>
                {(ach?.skulls ?? 0) >= SOLTRAIN_COST ? `Unlock ${runnerLabel("SOLTRAIN")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "DIPPY" && !dippyUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockDippy}>
                {(ach?.skulls ?? 0) >= DIPPY_COST ? `Unlock ${runnerLabel("DIPPY")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "CZ" && !czUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockCz}>
                {(ach?.skulls ?? 0) >= CZ_COST ? `Unlock ${runnerLabel("CZ")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "GMA" && !gmaUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockGma}>
                {(ach?.skulls ?? 0) >= GMA_COST ? `Unlock ${runnerLabel("GMA")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "GMAMUTANT" && !gmamutantUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockGmamutant}>
                {(ach?.skulls ?? 0) >= GMAMUTANT_COST ? `Unlock ${runnerLabel("GMAMUTANT")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "SAMMI" && !sammiUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockSammi}>
                {(ach?.skulls ?? 0) >= SAMMI_COST ? `Unlock ${runnerLabel("SAMMI")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "RAF" && !rafUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockRaf}>
                {(ach?.skulls ?? 0) >= RAF_COST ? `Unlock ${runnerLabel("RAF")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "RARA" && !raraUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockRara}>
                {(ach?.skulls ?? 0) >= RARA_COST ? `Unlock ${runnerLabel("RARA")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "ADAMWEITSMAN" && !adamweitsmanUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockAdamweitsman}>
                {(ach?.skulls ?? 0) >= ADAMWEITSMAN_COST ? `Unlock ${runnerLabel("ADAMWEITSMAN")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "DIIIRK" && !diiirkUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockDiiirk}>
                {(ach?.skulls ?? 0) >= DIIIRK_COST ? `Unlock ${runnerLabel("DIIIRK")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "NINA" && !ninaUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockNina}>
                {(ach?.skulls ?? 0) >= NINA_COST ? `Unlock ${runnerLabel("NINA")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "JOKEROLYKOS" && !jokerolykosUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockJokerolykos}>
                {(ach?.skulls ?? 0) >= JOKEROLYKOS_COST ? `Unlock ${runnerLabel("JOKEROLYKOS")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "AIOGYTTTV" && !aiogytttvUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockAiogytttv}>
                {(ach?.skulls ?? 0) >= AIOGYTTTV_COST ? `Unlock ${runnerLabel("AIOGYTTTV")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "SQUIDDY" && !squiddyUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockSquiddy}>
                {(ach?.skulls ?? 0) >= SQUIDDY_COST ? `Unlock ${runnerLabel("SQUIDDY")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "THREE69" && !three69Unlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockThree69}>
                {(ach?.skulls ?? 0) >= THREE69_COST ? `Unlock ${runnerLabel("THREE69")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "ABPETH" && !abpethUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockAbpeth}>
                {(ach?.skulls ?? 0) >= ABPETH_COST ? `Unlock ${runnerLabel("ABPETH")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "JOKERSMUTANT" && !jokersmutantUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockJokersmutant}>
                {(ach?.skulls ?? 0) >= JOKERSMUTANT_COST ? `Unlock ${runnerLabel("JOKERSMUTANT")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "ELIEN" && !elienUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockElien}>
                {(ach?.skulls ?? 0) >= ELIEN_COST ? `Unlock ${runnerLabel("ELIEN")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "POINTFARMCAP" && !pointfarmcapUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockPointfarmcap}>
                {(ach?.skulls ?? 0) >= POINTFARMCAP_COST ? `Unlock ${runnerLabel("POINTFARMCAP")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "JUNAIDSPRINCESS" && !junaidsprincessUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockJunaidsprincess}>
                {(ach?.skulls ?? 0) >= JUNAIDSPRINCESS_COST ? `Unlock ${runnerLabel("JUNAIDSPRINCESS")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "FROSTYZ" && !frostyzUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockFrostyz}>
                {(ach?.skulls ?? 0) >= FROSTYZ_COST ? `Unlock ${runnerLabel("FROSTYZ")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "GRATEFULAPE" && !gratefulapeUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockGratefulape}>
                {(ach?.skulls ?? 0) >= GRATEFULAPE_COST ? `Unlock ${runnerLabel("GRATEFULAPE")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "TJTHECREATOR" && !tjthecreatorUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockTjthecreator}>
                {(ach?.skulls ?? 0) >= TJTHECREATOR_COST ? `Unlock ${runnerLabel("TJTHECREATOR")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "LAMPSHADE" && !lampshadeUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockLampshade}>
                {(ach?.skulls ?? 0) >= LAMPSHADE_COST ? `Unlock ${runnerLabel("LAMPSHADE")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "TROPICAL" && !tropicalUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockTropical}>
                {(ach?.skulls ?? 0) >= TROPICAL_COST ? `Unlock ${runnerLabel("TROPICAL")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "MINISTER" && !ministerUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockMinister}>
                {(ach?.skulls ?? 0) >= MINISTER_COST ? `Unlock ${runnerLabel("MINISTER")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "LAMPEYE" && !lampeyeUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockLampeye}>
                {(ach?.skulls ?? 0) >= LAMPEYE_COST ? `Unlock ${runnerLabel("LAMPEYE")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {hud.runner === "MRBLACK" && !mrblackUnlocked ? (
              <button type="button" className="rail-stats-btn" onClick={onUnlockMrblack}>
                {(ach?.skulls ?? 0) >= MRBLACK_COST ? `Unlock ${runnerLabel("MRBLACK")} · 169` : "Need 169 Diamond Skulls"}
              </button>
            ) : null}
            {mobile ? null : (
              <ul className="rail-hints">
              <li>
                <kbd>A</kbd>
                <kbd>D</kbd> lanes
              </li>
              <li>
                <kbd>W</kbd> jump
              </li>
              <li>
                <kbd>S</kbd> slide
              </li>
              <li>
                <kbd>Tab</kbd> switch
              </li>
              <li>
                <kbd>Esc</kbd> pause
              </li>
              <li>orbs · sliding bears</li>
            </ul>
            )}
            {displayBest > 0 ? <p className="rail-sub">Best {displayBest.toLocaleString()}</p> : null}
            <div className="rail-socials">
              <a className="rail-credit" href="https://x.com/ShadyLampX" target="_blank" rel="noreferrer">
                <img src="/brand/shady-lamp.jpg?v=lampshade" alt="Lamp Shade" />
                <span>@ShadyLampX</span>
              </a>
              <div className="rail-credit">
                <a href="https://x.com/apecatsol" target="_blank" rel="noreferrer">
                  <img className="rail-credit-wide" src="/brand/apecatsol.jpg" alt="Ape the Cat on the yacht" />
                  <span>@Apecatsol</span>
                </a>
                <a href="https://apecat.lol" target="_blank" rel="noreferrer">
                  apecat.lol
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {hud.phase === "dead" ? (
        <div className="rail-dead">
          <div className="rail-card">
            {hud.newBest ? <p className="rail-badge">NEW BEST</p> : <p className="rail-kicker">Clipped</p>}
            {justEarned.length > 0 ? (
              <p className="rail-badge rail-badge-crystal">
                +{justEarned.reduce((sum, goal) => sum + goal.skulls, 0)} Diamond Skulls
              </p>
            ) : null}
            <h2 className="rail-title">{hud.newBest ? "CLEAN" : "WRECKED"}</h2>
            <div className="rail-scoreline">
              <p>
                <span className="rail-sub">Score</span>
                <strong>{hud.score.toLocaleString()}</strong>
              </p>
              <p>
                <span className="rail-sub">$APECAT COIN</span>
                <strong>{hud.coins}</strong>
              </p>
              <p>
                <span className="rail-sub">Run</span>
                <strong>{hud.meters}m</strong>
              </p>
            </div>
            <div className="rail-dead-actions">
              <button type="button" className="rail-again" onClick={launch}>
                Run it back
              </button>
              <button type="button" className="rail-menu-btn" onClick={() => apiRef.current?.toMenu()}>
                Menu
              </button>
            </div>
            {practice ? sessionBoard() : displayBest > 0 ? <p className="rail-sub">Best {displayBest.toLocaleString()}</p> : null}
            {practice || board?.you ? (
              practice ? null : (
              <p className="rail-sub">
                {board?.you?.rank ? `Rail rank ${board.you.rank} · ` : ""}best {displayBest.toLocaleString()}
              </p>
              )
            ) : (
              nameSlot()
            )}
            {practice ? (
              <button type="button" className="rail-menu-btn" onClick={leaveKids}>
                Back to the rail
              </button>
            ) : (
            <div className="rail-action-stack">
              <button type="button" className="rail-board-btn" onClick={() => setBoardOpen(true)}>
                Leaderboard
              </button>
              <button
                type="button"
                className="rail-stats-btn"
                onClick={() => {
                  setStatsPane(null);
                  setStatsOpen(true);
                }}
              >
                Stats
              </button>
              <button type="button" className="rail-stats-btn" onClick={() => setSettingsOpen(true)}>
                Settings
              </button>
              <button type="button" className="rail-stats-btn" onClick={() => setAchOpen(true)}>
                Achievements
              </button>
            </div>
            )}
          </div>
        </div>
      ) : null}

      {achOpen && ach ? (
        <AchievementSheet save={ach} onClose={() => setAchOpen(false)} />
      ) : null}

      {legendOpen ? (
        <div className="rail-sheet">
          <div className="rail-card rail-board rail-legend">
            <div className="rail-board-head">
              <p className="rail-kicker">Legend</p>
              <button type="button" onClick={() => setLegendOpen(false)}>
                Close
              </button>
            </div>
            <section className="rail-stats-block">
              <h3 className="rail-kicker">The run</h3>
              <p className="rail-sub">
                Ride the tunnel. Switch lanes, jump the low bears, slide under the signs. Touch a bear and the run ends.
              </p>
            </section>
            <section className="rail-stats-block">
              <h3 className="rail-kicker">Points</h3>
              <dl className="rail-stats">
                <div>
                  <dt>Each meter</dt>
                  <dd>1</dd>
                </div>
                <div>
                  <dt>$APECAT COIN</dt>
                  <dd>10</dd>
                </div>
                <div>
                  <dt>Combo, every 4 coins</dt>
                  <dd>up to x5</dd>
                </div>
                <div>
                  <dt>Surge skull</dt>
                  <dd>doubles points for 8 seconds</dd>
                </div>
                <div>
                  <dt>Best coin</dt>
                  <dd>100</dd>
                </div>
              </dl>
              <p className="rail-sub">
                Your score is the meters plus the coin points. Let the coins lapse and the combo falls back to x1.
              </p>
            </section>
            <section className="rail-stats-block">
              <h3 className="rail-kicker">Skulls</h3>
              <ul className="rail-skull-legend">
                {SKULLS.map((skull) => (
                  <li key={skull.id}>
                    <img src={skull.src} alt="" />
                    <div>
                      <strong>{skull.name}</strong>
                      <p>{skull.blurb}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
            <section className="rail-stats-block">
              <h3 className="rail-kicker">Diamond Skulls</h3>
              <ul className="rail-skull-legend">
                <li>
                  <img className="rail-diamond-stat" src={DIAMOND_ICON} alt="" />
                  <div>
                    <strong>Diamond Skulls</strong>
                    <p>Finish daily and weekly achievements to earn Diamond Skulls. Every 100 Shield, Magnet, and Surge skulls together also earn one. They unlock playable characters.</p>
                  </div>
                </li>
              </ul>
            </section>
            <p className="rail-sub">Claim a name and your best earned score is the one that ranks.</p>
          </div>
        </div>
      ) : null}

      {statsOpen ? (
        <div className="rail-sheet">
          {stats === null ? (
            <div className="rail-card rail-board">
              <div className="rail-board-head">
                <p className="rail-kicker">Rail stats</p>
                <button type="button" onClick={() => setStatsOpen(false)}>
                  Close
                </button>
              </div>
              <p className="rail-sub">Counting the rail…</p>
            </div>
          ) : (
            <div className="rail-stats-windows" data-pane={statsPane ?? ""}>
              <div className="rail-stats-switch">
                <div className="rail-stats-switch-row">
                  <button
                    type="button"
                    className={statsPane === "global" ? "is-on" : ""}
                    onClick={() => setStatsPane("global")}
                  >
                    Global
                  </button>
                  <button
                    type="button"
                    className={statsPane === "personal" ? "is-personal is-on" : "is-personal"}
                    onClick={() => setStatsPane("personal")}
                  >
                    Personal
                  </button>
                  <button
                    type="button"
                    className={statsPane === "boards" ? "is-boards is-on" : "is-boards"}
                    onClick={() => setStatsPane("boards")}
                  >
                    Boards
                  </button>
                </div>
                <button type="button" className="rail-stats-switch-close" onClick={() => setStatsOpen(false)}>
                  Close
                </button>
              </div>
              <section className="rail-card rail-board rail-stats-window">
                <div className="rail-board-head">
                  <p className="rail-kicker">Global stats</p>
                  <button type="button" onClick={() => setStatsOpen(false)}>
                    Close
                  </button>
                </div>
                <dl className="rail-stats">
                  <div>
                    <dt>Players, all time</dt>
                    <dd>{stats.global.players.toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt>Time played, all time</dt>
                    <dd>{formatPlay(stats.global.seconds)}</dd>
                  </div>
                  <div>
                    <dt>Total coins collected</dt>
                    <dd>{stats.global.coins.toLocaleString()}</dd>
                  </div>
                </dl>
                <RunnerTimes rows={stats.global.runners} />
                <h3 className="rail-kicker">Skulls collected, all time</h3>
                <SkullCountsList counts={stats.global.skulls} />
                <DiamondCollected count={stats.global.diamonds} />
              </section>
              <section className="rail-card rail-board rail-stats-window rail-stats-personal">
                <div className="rail-board-head">
                  <p className="rail-kicker">Personal stats</p>
                  <button type="button" onClick={() => setStatsOpen(false)}>
                    Close
                  </button>
                </div>
                <dl className="rail-stats">
                  <div>
                    <dt>Global rank</dt>
                    <dd>{stats.personal.rank ? `#${stats.personal.rank.toLocaleString()}` : "—"}</dd>
                  </div>
                  <div>
                    <dt>Your time played</dt>
                    <dd>{formatPlay(stats.personal.seconds)}</dd>
                  </div>
                  <div>
                    <dt>Best run</dt>
                    <dd>{stats.personal.best.toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt>Total coins collected</dt>
                    <dd>{stats.personal.coins.toLocaleString()}</dd>
                  </div>
                </dl>
                <RunnerTimes rows={stats.personal.runners} />
                <h3 className="rail-kicker">Skulls you collected</h3>
                <SkullCountsList counts={stats.personal.skulls} />
                <DiamondCollected count={stats.personal.diamonds} />
              </section>
              <section className="rail-card rail-board rail-stats-window rail-stats-boards">
                <div className="rail-board-head">
                  <p className="rail-kicker">Stat boards</p>
                  <button type="button" onClick={() => setStatsOpen(false)}>
                    Close
                  </button>
                </div>
                <div className="rail-period" role="group" aria-label="Stat">
                  {STAT_METRICS.map((metric) => (
                    <button
                      key={metric.id}
                      type="button"
                      className={statMetric === metric.id ? "is-on" : ""}
                      onClick={() => setStatMetric(metric.id)}
                    >
                      {metric.label}
                    </button>
                  ))}
                </div>
                <PeriodTabs value={statPeriod} onPick={setStatPeriod} />
                <p className="rail-sub">
                  {statMetric === "skulls"
                    ? "Shield, Magnet, and Surge pickups in this window."
                    : statMetric === "coins"
                      ? "$APECAT COIN collected in this window."
                      : "Time on the rail in this window."}
                </p>
                {statBoard === null ? (
                  <p className="rail-sub">Counting the rail…</p>
                ) : (
                  <>
                    {statBoard.you ? (
                      <p className="rail-name">
                        {statBoard.you.name}
                        {statBoard.you.rank ? ` · #${statBoard.you.rank}` : ""} · {formatStat(statMetric, statBoard.you.value)}
                      </p>
                    ) : (
                      <p className="rail-sub">Claim a name and your totals rank here.</p>
                    )}
                    <ol className="rail-board-list">
                      {statBoard.rows.length ? (
                        statBoard.rows.map((row) => (
                          <li key={row.name} className={row.you ? "is-you" : ""}>
                            <span>#{row.rank}</span>
                            <strong>{row.name}</strong>
                            <em>{formatStat(statMetric, row.value)}</em>
                          </li>
                        ))
                      ) : (
                        <li className="rail-board-empty">Nobody’s posted in this window yet.</li>
                      )}
                    </ol>
                  </>
                )}
              </section>
            </div>
          )}
        </div>
      ) : null}

      {boardOpen ? (
        <div className="rail-sheet">
          <div className="rail-card rail-board">
            <div className="rail-board-head">
              <p className="rail-kicker">Everyone on the rail</p>
              <button type="button" onClick={() => setBoardOpen(false)}>
                Close
              </button>
            </div>
            <PeriodTabs value={boardPeriod} onPick={setBoardPeriod} />
            <p className="rail-sub">Best score in this window. Watch stays on All-time.</p>
            {board === null ? (
              <p className="rail-sub">Checking the rail…</p>
            ) : (
              <>
                {board.you ? (
                  <div className="rail-claim">
                    <p className="rail-name">
                      {board.you.name}
                      {board.you.rank ? ` · #${board.you.rank}` : ""} · {board.you.score.toLocaleString()}
                      <span className="rail-board-coins">
                        <img src={COIN_ICON} alt="" />
                        {board.you.coins.toLocaleString()} $APECAT COIN
                      </span>
                    </p>
                    <button type="button" className="rail-text-btn" onClick={onLogout}>
                      Log out
                    </button>
                  </div>
                ) : (
                  nameSlot()
                )}
                <ol className="rail-board-list">
                  {board.rows.length ? (
                    board.rows.map((row) => (
                      <li key={row.name} className={row.you ? "is-you" : ""}>
                        <span>#{row.rank}</span>
                        <strong>{row.name}</strong>
                        <em className="rail-board-coins">
                          <img src={COIN_ICON} alt="" />
                          {row.coins.toLocaleString()}
                        </em>
                        <em>{row.score.toLocaleString()}</em>
                        {row.rank != null && row.rank <= 3 && row.ghost ? (
                          <button type="button" className="rail-watch" onClick={() => watchReplay(row.name)}>
                            Watch
                          </button>
                        ) : (
                          <span />
                        )}
                      </li>
                    ))
                  ) : (
                    <li className="rail-board-empty">Nobody’s posted a run yet.</li>
                  )}
                </ol>
              </>
            )}
          </div>
        </div>
      ) : null}

      {settingsOpen ? (
        <div className="rail-sheet">
          <div className="rail-card rail-board rail-settings">
            <div className="rail-board-head">
              <p className="rail-kicker">Settings</p>
              <button type="button" onClick={() => setSettingsOpen(false)}>
                Close
              </button>
            </div>
            <button type="button" className={clearScreen ? "rail-menu-btn is-on" : "rail-menu-btn"} onClick={chooseClear}>
              {clearScreen ? "Clear screen on" : "Clear screen"}
            </button>
            <p className="rail-sub">Hides the score, banners, and song buttons during a run. Pause and the phone buttons stay.</p>
            {controlPick()}
            <div className="rail-settings-audio">
              <button type="button" className="rail-mute" aria-label={hud.muted ? "Unmute" : "Mute"} onClick={() => apiRef.current?.toggleMute()}>
                {hud.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <button
                type="button"
                className="rail-mute rail-pause"
                aria-label={hud.musicPaused ? "Play music" : "Pause music"}
                onClick={() => apiRef.current?.toggleMusic()}
              >
                {hud.musicPaused ? <Play size={18} /> : <Pause size={18} />}
              </button>
              <button type="button" className="rail-mute rail-track" aria-label={`Song: ${hud.track}. Next song`} onClick={() => apiRef.current?.nextTrack()}>
                <SkipForward size={16} />
                <span>{hud.track}</span>
              </button>
            </div>
            <div className="rail-dead-actions">
              <button type="button" className="rail-stats-btn" onClick={() => setLegendOpen(true)}>
                Legend
              </button>
              <button
                type="button"
                className="rail-stats-btn"
                onClick={() => {
                  setSettingsOpen(false);
                  apiRef.current?.enterGallery();
                }}
              >
                Gallery
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="rail-audio-dock">
        <button
          type="button"
          className="rail-mute"
          aria-label={hud.muted ? "Unmute" : "Mute"}
          onClick={() => apiRef.current?.toggleMute()}
        >
          {hud.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
        <button
          type="button"
          className="rail-mute rail-pause"
          aria-label={hud.musicPaused ? "Play music" : "Pause music"}
          onClick={() => apiRef.current?.toggleMusic()}
        >
          {hud.musicPaused ? <Play size={18} /> : <Pause size={18} />}
        </button>
        <button
          type="button"
          className="rail-mute rail-track"
          aria-label={`Song: ${hud.track}. Next song`}
          onClick={() => apiRef.current?.nextTrack()}
        >
          <SkipForward size={16} />
          <span>{hud.track}</span>
        </button>
      </div>

      {hud.phase === "gallery" ? (
        <div className="rail-gallery">
          <p>Drag to look. A and D glance. W and S change the pace.</p>
          <div>
            <button type="button" onClick={() => apiRef.current?.galleryPace(-1)}>
              Slower
            </button>
            <strong>{["Slow", "Stroll", "Walk", "Brisk", "Quick"][hud.pace] ?? "Stroll"}</strong>
            <button type="button" onClick={() => apiRef.current?.galleryPace(1)}>
              Faster
            </button>
            <button type="button" onClick={() => apiRef.current?.toMenu()}>
              Back
            </button>
          </div>
        </div>
      ) : null}

      {hud.phase === "run" && !hud.paused && hud.countdown === 0 ? (
        <div className="rail-run-tools">
          <button type="button" className="rail-break" onClick={() => apiRef.current?.pause()}>
            Pause
          </button>
          <button type="button" className="rail-break" onClick={() => setSettingsOpen(true)}>
            Settings
          </button>
        </div>
      ) : null}

      {hud.phase === "run" && hud.paused ? (
        <div className="rail-freeze">
          <p>Paused</p>
          <button type="button" onClick={() => apiRef.current?.resume()}>
            Resume
          </button>
          <button type="button" className="rail-freeze-menu" onClick={() => apiRef.current?.toMenu()}>
            Menu
          </button>
          <span>Esc resumes. Then 3, 2, 1.</span>
        </div>
      ) : null}

      {hud.phase === "run" && hud.countdown > 0 ? (
        <div className="rail-freeze">
          <strong>{hud.countdown}</strong>
        </div>
      ) : null}

      {hud.phase === "replay" && !hud.replayDone ? <p className="rail-watch-tag">Watching replay</p> : null}

      {hud.phase === "replay" && hud.replayDone ? (
        <div className="rail-freeze">
          <p>Replay over</p>
          <button type="button" onClick={() => apiRef.current?.toMenu()}>
            Menu
          </button>
        </div>
      ) : null}

      {vsOpen ? (
        <RailVs
          roster={RUNNERS.filter((runner) => runnerOpen(runner.name))}
          hud={hud}
          api={railApi}
          initialCode={vsCode}
          onClose={closeVs}
        />
      ) : null}

      {stage && hud.phase === "menu" ? (
        <RunnerStage
          label={runnerLabel(hud.runner)}
          handle={runnerHandle(hud.runner)}
          portrait={RUNNERS.find((runner) => runner.name === hud.runner)?.src ?? "/brand/apecat.jpg"}
          bundle={stage}
          onClose={() => setStage(null)}
        />
      ) : null}


      {hud.phase === "run" && mobile ? (
        <div className="rail-touch">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              apiRef.current?.nudge(-1);
            }}
          >
            Left
          </button>
          {practice && kidsStyle === "dodge" ? null : (
            <button type="button" onPointerDown={pressAction("jump", true)} onPointerUp={pressAction("jump", false)} onPointerCancel={pressAction("jump", false)}>
              Jump
            </button>
          )}
          {practice && kidsStyle === "dodge" ? null : (
            <button type="button" onPointerDown={pressAction("slide", true)} onPointerUp={pressAction("slide", false)} onPointerCancel={pressAction("slide", false)}>
              Duck
            </button>
          )}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              apiRef.current?.nudge(1);
            }}
          >
            Right
          </button>
        </div>
      ) : null}
    </div>
  );
}
