import type { RunnerName } from "@/game/types";
import { runnerLabel } from "@/game/runners";

/** In-game credits. No cash value. */
export const CRYSTAL_NAME = "Diamond Skulls";

/** Diamond Skulls to unlock Pinky for good. */
export const PINKY_COST = 169;

/** Diamond Skulls to unlock Koko for good. */
export const KOKO_COST = 169;

/** Diamond Skulls to unlock Spooky for good. */
export const SPOOKY_COST = 169;

/** Diamond Skulls to unlock Ramdawg for good. */
export const RAMDAWG_COST = 169;

/** Diamond Skulls to unlock Otter for good. */
export const OTTER_COST = 169;

/** Diamond Skulls to unlock Figge for good. */
export const FIGGE_COST = 169;

/** Diamond Skulls to unlock Thehodlr for good. */
export const THEHODLR_COST = 169;

/** Diamond Skulls to unlock After Ape for good. */
export const AFTERAPE_COST = 169;

/** Diamond Skulls to unlock Dead Beaver for good. */
export const DEADBEAVER_COST = 169;

/** Diamond Skulls to unlock Quit for good. */
export const QUIT_COST = 169;

/** Diamond Skulls to unlock Dupes for good. */
export const DUPES_COST = 169;

/** Diamond Skulls to unlock Boggy Bond for good. */
export const BOGGYBOND_COST = 169;

/** Diamond Skulls to unlock GIGATRON for good. */
export const GIGATRON_COST = 169;

/** Diamond Skulls to unlock Gimbo Pope for good. */
export const GIMBOPOPE_COST = 169;

/** Diamond Skulls to unlock GoldFinger Gimbo for good. */
export const GOLDFINGER_COST = 169;

/** Diamond Skulls to unlock Beeple for good. */
export const BEEPLE_COST = 169;

/** Diamond Skulls to unlock Saint for good. */
export const SAINT_COST = 169;

/** Diamond Skulls to unlock DIBS for good. */
export const DIBS_COST = 169;

/** Diamond Skulls to unlock The real Slim Shady for good. */
export const SLIMSHADY_COST = 169;

/** Diamond Skulls to unlock lil red mercy for good. */
export const LILREDMERCY_COST = 169;

/** Diamond Skulls to unlock BLACK NICHOLSON for good. */
export const BLACKNICHOLSON_COST = 169;

/** Diamond Skulls to unlock grimyfrankie.eth for good. */
export const GRIMYFRANKIE_COST = 169;

/** Diamond Skulls to unlock Dpuck "bob" for good. */
export const DPUCK_COST = 169;

/** Diamond Skulls to unlock Ryoshi Pain for good. */
export const RYOSHIPAIN_COST = 169;

/** Diamond Skulls to unlock Jaf Bot for good. */
export const JAFBOT_COST = 169;

/** Diamond Skulls to unlock j4van for good. */
export const J4VAN_COST = 169;

/** Diamond Skulls to unlock Lamp's Eternal for good. */
export const LAMPSETERNAL_COST = 169;

/** Diamond Skulls to unlock Chris for good. */
export const CHRIS_COST = 169;

/** Diamond Skulls to unlock Boggy Mosiac for good. */
export const BOGGYMOSIAC_COST = 169;

/** Diamond Skulls to unlock Boggy Claus for good. */
export const BOGGYCLAUS_COST = 169;

/** Diamond Skulls to unlock The Black Bull for good. */
export const BLACKBULL_COST = 169;

/** Diamond Skulls to unlock soltrain for good. */
export const SOLTRAIN_COST = 169;

/** Diamond Skulls to unlock Dippy for good. */
export const DIPPY_COST = 169;

/** Diamond Skulls to unlock CZ for good. */
export const CZ_COST = 169;

/** Diamond Skulls to unlock GmA for good. */
export const GMA_COST = 169;

/** Diamond Skulls to unlock GmA Mutant for good. */
export const GMAMUTANT_COST = 169;

/** Diamond Skulls to unlock Sammi for good. */
export const SAMMI_COST = 169;

/** Diamond Skulls to unlock RAF for good. */
export const RAF_COST = 169;

/** Diamond Skulls to unlock RaRa for good. */
export const RARA_COST = 169;

/** Diamond Skulls to unlock Adam Weitsman for good. */
export const ADAMWEITSMAN_COST = 169;

/** Diamond Skulls to unlock Diiirk for good. */
export const DIIIRK_COST = 169;

/** Diamond Skulls to unlock Nina for good. */
export const NINA_COST = 169;

/** Diamond Skulls to unlock JokerOlykos for good. */
export const JOKEROLYKOS_COST = 169;

/** Diamond Skulls to unlock AI OG YT TTV for good. */
export const AIOGYTTTV_COST = 169;

/** Diamond Skulls to unlock SQUIDDY for good. */
export const SQUIDDY_COST = 169;

/** Diamond Skulls to unlock 369 for good. */
export const THREE69_COST = 169;

/** Diamond Skulls to unlock ABP.eth for good. */
export const ABPETH_COST = 169;

/** Diamond Skulls to unlock Joker's Mutant for good. */
export const JOKERSMUTANT_COST = 169;

/** Diamond Skulls to unlock Elien for good. */
export const ELIEN_COST = 169;

/** Diamond Skulls to unlock Point Farm Capital for good. */
export const POINTFARMCAP_COST = 169;

/** Diamond Skulls to unlock Junaid's Princess for good. */
export const JUNAIDSPRINCESS_COST = 169;

/** Diamond Skulls to unlock Frostyz for good. */
export const FROSTYZ_COST = 169;

/** Diamond Skulls to unlock Grateful Ape for good. */
export const GRATEFULAPE_COST = 169;

/** Diamond Skulls to unlock TJ THE CREATOR for good. */
export const TJTHECREATOR_COST = 169;

/** Diamond Skulls to unlock Lamp Shade for good. */
export const LAMPSHADE_COST = 169;

/** Diamond Skulls to unlock tropical for good. */
export const TROPICAL_COST = 169;

/** Diamond Skulls to unlock Minister for good. */
export const MINISTER_COST = 169;

/** Diamond Skulls to unlock Lamp's EYE for good. */
export const LAMPEYE_COST = 169;

/** Diamond Skulls to unlock Mr. Black for good. */
export const MRBLACK_COST = 169;

export type RunFacts = {
  score: number;
  meters: number;
  coins: number;
  seconds: number;
  shields: number;
  magnets: number;
  surges: number;
  jumps: number;
  slides: number;
  maxCombo: number;
  runner: RunnerName;
};

export type Tally = {
  runs: number;
  coins: number;
  meters: number;
  seconds: number;
  shields: number;
  magnets: number;
  surges: number;
  jumps: number;
  slides: number;
  bestScore: number;
  bestMeters: number;
  bestCoins: number;
  maxCombo: number;
  runners: RunnerName[];
  rides: Record<RunnerName, number>;
};

export type Goal = {
  id: string;
  period: "daily" | "weekly";
  title: string;
  detail: string;
  skulls: number;
  target: number;
  read: (tally: Tally) => number;
};

export type AchievementSave = {
  skulls: number;
  pinky: boolean;
  koko: boolean;
  spooky: boolean;
  ramdawg: boolean;
  otter: boolean;
  figge: boolean;
  thehodlr: boolean;
  afterape: boolean;
  deadbeaver: boolean;
  quit: boolean;
  dupes: boolean;
  boggybond: boolean;
  gigatron: boolean;
  gimbopope: boolean;
  goldfinger: boolean;
  beeple: boolean;
  saint: boolean;
  dibs: boolean;
  slimshady: boolean;
  lilredmercy: boolean;
  blacknicholson: boolean;
  grimyfrankie: boolean;
  dpuck: boolean;
  ryoshipain: boolean;
  jafbot: boolean;
  j4van: boolean;
  lampseternal: boolean;
  chris: boolean;
  boggymosiac: boolean;
  boggyclaus: boolean;
  blackbull: boolean;
  soltrain: boolean;
  dippy: boolean;
  cz: boolean;
  gma: boolean;
  gmamutant: boolean;
  sammi: boolean;
  raf: boolean;
  rara: boolean;
  adamweitsman: boolean;
  diiirk: boolean;
  nina: boolean;
  jokerolykos: boolean;
  aiogytttv: boolean;
  squiddy: boolean;
  three69: boolean;
  abpeth: boolean;
  jokersmutant: boolean;
  elien: boolean;
  pointfarmcap: boolean;
  junaidsprincess: boolean;
  frostyz: boolean;
  gratefulape: boolean;
  tjthecreator: boolean;
  lampshade: boolean;
  tropical: boolean;
  minister: boolean;
  lampeye: boolean;
  mrblack: boolean;
  claims: string[];
  dailyKey: string;
  weeklyKey: string;
  daily: Tally;
  weekly: Tally;
};

const STORAGE_PREFIX = "apecat-rail-achievements:";

export const GOALS: Goal[] = [
  {
    id: "day-ride",
    period: "daily",
    title: "Take the tunnel",
    detail: "Finish 25 runs.",
    skulls: 3,
    target: 25,
    read: (tally) => tally.runs,
  },
  {
    id: "day-coins",
    period: "daily",
    title: "Coin pocket",
    detail: "Collect 1,200 $APECAT coins today.",
    skulls: 6,
    target: 1200,
    read: (tally) => tally.coins,
  },
  {
    id: "day-rail",
    period: "daily",
    title: "Long rail",
    detail: "Reach 2,500 meters in one run.",
    skulls: 6,
    target: 2500,
    read: (tally) => tally.bestMeters,
  },
  {
    id: "day-pickup",
    period: "daily",
    title: "Skull touch",
    detail: "Pick up 60 shield, magnet, or surge skulls.",
    skulls: 3,
    target: 60,
    read: (tally) => tally.shields + tally.magnets + tally.surges,
  },
  {
    id: "week-rides",
    period: "weekly",
    title: "450 rides",
    detail: "Finish 450 runs this week.",
    skulls: 12,
    target: 450,
    read: (tally) => tally.runs,
  },
  {
    id: "week-distance",
    period: "weekly",
    title: "Distance week",
    detail: "Cover 180,000 meters this week.",
    skulls: 15,
    target: 180000,
    read: (tally) => tally.meters,
  },
  {
    id: "week-score",
    period: "weekly",
    title: "Clean score",
    detail: "Score 30,000 in one run.",
    skulls: 18,
    target: 30000,
    read: (tally) => tally.bestScore,
  },
  {
    id: "week-crew",
    period: "weekly",
    title: "The whole crew",
    detail: "Finish 30 runs as Ape Cat, 30 as BOGGY, 30 as GIMBO, and 30 as Christmas Ape Cat. Other unlockable runners count after you unlock them.",
    skulls: 15,
    target: 30,
    read: (tally) =>
      crewProgress(tally, {
        pinky: false,
        koko: false,
        spooky: false,
        ramdawg: false,
        otter: false,
        figge: false,
        thehodlr: false,
        afterape: false,
        deadbeaver: false,
        quit: false,
        dupes: false,
        boggybond: false,
        gigatron: false,
        gimbopope: false,
        goldfinger: false,
        beeple: false,
        saint: false,
        dibs: false,
        slimshady: false,
        lilredmercy: false,
        blacknicholson: false,
        grimyfrankie: false,
        dpuck: false,
        ryoshipain: false,
        jafbot: false,
        j4van: false,
        lampseternal: false,
        chris: false,
        boggymosiac: false,
        boggyclaus: false,
        blackbull: false,
        soltrain: false,
        dippy: false,
        cz: false,
        gma: false,
        gmamutant: false,
        sammi: false,
        raf: false,
        rara: false,
        adamweitsman: false,
        diiirk: false,
        nina: false,
        jokerolykos: false,
        aiogytttv: false,
        squiddy: false,
        three69: false,
        abpeth: false,
        jokersmutant: false,
        elien: false,
        pointfarmcap: false,
        junaidsprincess: false,
        frostyz: false,
        gratefulape: false,
        tjthecreator: false,
        lampshade: false,
        tropical: false,
        minister: false,
        lampeye: false,
        mrblack: false,
      }),
  },
  {
    id: "week-coins",
    period: "weekly",
    title: "Coin vault",
    detail: "Collect 25,000 $APECAT coins this week.",
    skulls: 15,
    target: 25000,
    read: (tally) => tally.coins,
  },
];

export type UnlockFlags = {
  pinky: boolean;
  koko: boolean;
  spooky: boolean;
  ramdawg: boolean;
  otter: boolean;
  figge: boolean;
  thehodlr: boolean;
  afterape: boolean;
  deadbeaver: boolean;
  quit: boolean;
  dupes: boolean;
  boggybond: boolean;
  gigatron: boolean;
  gimbopope: boolean;
  goldfinger: boolean;
  beeple: boolean;
  saint: boolean;
  dibs: boolean;
  slimshady: boolean;
  lilredmercy: boolean;
  blacknicholson: boolean;
  grimyfrankie: boolean;
  dpuck: boolean;
  ryoshipain: boolean;
  jafbot: boolean;
  j4van: boolean;
  lampseternal: boolean;
  chris: boolean;
  boggymosiac: boolean;
  boggyclaus: boolean;
  blackbull: boolean;
  soltrain: boolean;
  dippy: boolean;
  cz: boolean;
  gma: boolean;
  gmamutant: boolean;
  sammi: boolean;
  raf: boolean;
  rara: boolean;
  adamweitsman: boolean;
  diiirk: boolean;
  nina: boolean;
  jokerolykos: boolean;
  aiogytttv: boolean;
  squiddy: boolean;
  three69: boolean;
  abpeth: boolean;
  jokersmutant: boolean;
  elien: boolean;
  pointfarmcap: boolean;
  junaidsprincess: boolean;
  frostyz: boolean;
  gratefulape: boolean;
  tjthecreator: boolean;
  lampshade: boolean;
  tropical: boolean;
  minister: boolean;
  lampeye: boolean;
  mrblack: boolean;
};

/** Lowest finished-run count across the crew. Paid runners join after unlock. */
export function crewProgress(tally: Tally, unlocked: UnlockFlags) {
  const counts = [tally.rides.APECAT, tally.rides.BOGGY, tally.rides.GIMBO, tally.rides.XMASAPECAT];
  if (unlocked.pinky) counts.push(tally.rides.PINKY);
  if (unlocked.koko) counts.push(tally.rides.KOKO);
  if (unlocked.spooky) counts.push(tally.rides.SPOOKY);
  if (unlocked.ramdawg) counts.push(tally.rides.RAMDAWG);
  if (unlocked.otter) counts.push(tally.rides.OTTER);
  if (unlocked.figge) counts.push(tally.rides.FIGGE);
  if (unlocked.thehodlr) counts.push(tally.rides.THEHODLR);
  if (unlocked.afterape) counts.push(tally.rides.AFTERAPE);
  if (unlocked.deadbeaver) counts.push(tally.rides.DEADBEAVER);
  if (unlocked.quit) counts.push(tally.rides.QUIT);
  if (unlocked.dupes) counts.push(tally.rides.DUPES);
  if (unlocked.boggybond) counts.push(tally.rides.BOGGYBOND);
  if (unlocked.gigatron) counts.push(tally.rides.GIGATRON);
  if (unlocked.gimbopope) counts.push(tally.rides.GIMBOPOPE);
  if (unlocked.goldfinger) counts.push(tally.rides.GOLDFINGER);
  if (unlocked.beeple) counts.push(tally.rides.BEEPLE);
  if (unlocked.saint) counts.push(tally.rides.SAINT);
  if (unlocked.dibs) counts.push(tally.rides.DIBS);
  if (unlocked.slimshady) counts.push(tally.rides.SLIMSHADY);
  if (unlocked.lilredmercy) counts.push(tally.rides.LILREDMERCY);
  if (unlocked.blacknicholson) counts.push(tally.rides.BLACKNICHOLSON);
  if (unlocked.grimyfrankie) counts.push(tally.rides.GRIMYFRANKIE);
  if (unlocked.dpuck) counts.push(tally.rides.DPUCK);
  if (unlocked.ryoshipain) counts.push(tally.rides.RYOSHIPAIN);
  if (unlocked.jafbot) counts.push(tally.rides.JAFBOT);
  if (unlocked.j4van) counts.push(tally.rides.J4VAN);
  if (unlocked.lampseternal) counts.push(tally.rides.LAMPSETERNAL);
  if (unlocked.chris) counts.push(tally.rides.CHRIS);
  if (unlocked.boggymosiac) counts.push(tally.rides.BOGGYMOSIAC);
  if (unlocked.boggyclaus) counts.push(tally.rides.BOGGYCLAUS);
  if (unlocked.blackbull) counts.push(tally.rides.BLACKBULL);
  if (unlocked.soltrain) counts.push(tally.rides.SOLTRAIN);
  if (unlocked.dippy) counts.push(tally.rides.DIPPY);
  if (unlocked.cz) counts.push(tally.rides.CZ);
  if (unlocked.gma) counts.push(tally.rides.GMA);
  if (unlocked.gmamutant) counts.push(tally.rides.GMAMUTANT);
  if (unlocked.sammi) counts.push(tally.rides.SAMMI);
  if (unlocked.raf) counts.push(tally.rides.RAF);
  if (unlocked.rara) counts.push(tally.rides.RARA);
  if (unlocked.adamweitsman) counts.push(tally.rides.ADAMWEITSMAN);
  if (unlocked.diiirk) counts.push(tally.rides.DIIIRK);
  if (unlocked.nina) counts.push(tally.rides.NINA);
  if (unlocked.jokerolykos) counts.push(tally.rides.JOKEROLYKOS);
  if (unlocked.aiogytttv) counts.push(tally.rides.AIOGYTTTV);
  if (unlocked.squiddy) counts.push(tally.rides.SQUIDDY);
  if (unlocked.three69) counts.push(tally.rides.THREE69);
  if (unlocked.abpeth) counts.push(tally.rides.ABPETH);
  if (unlocked.jokersmutant) counts.push(tally.rides.JOKERSMUTANT);
  if (unlocked.elien) counts.push(tally.rides.ELIEN);
  if (unlocked.pointfarmcap) counts.push(tally.rides.POINTFARMCAP);
  if (unlocked.junaidsprincess) counts.push(tally.rides.JUNAIDSPRINCESS);
  if (unlocked.frostyz) counts.push(tally.rides.FROSTYZ);
  if (unlocked.gratefulape) counts.push(tally.rides.GRATEFULAPE);
  if (unlocked.tjthecreator) counts.push(tally.rides.TJTHECREATOR);
  if (unlocked.lampshade) counts.push(tally.rides.LAMPSHADE);
  if (unlocked.tropical) counts.push(tally.rides.TROPICAL);
  if (unlocked.minister) counts.push(tally.rides.MINISTER);
  if (unlocked.lampeye) counts.push(tally.rides.LAMPEYE);
  if (unlocked.mrblack) counts.push(tally.rides.MRBLACK);
  return Math.min(...counts);
}

export function crewDetail(unlocked: UnlockFlags) {
  const bits = ["30 as Ape Cat", "30 as BOGGY", "30 as GIMBO", "30 as Christmas Ape Cat"];
  if (unlocked.pinky) bits.push(`30 as ${runnerLabel("PINKY")}`);
  if (unlocked.koko) bits.push(`30 as ${runnerLabel("KOKO")}`);
  if (unlocked.spooky) bits.push(`30 as ${runnerLabel("SPOOKY")}`);
  if (unlocked.ramdawg) bits.push(`30 as ${runnerLabel("RAMDAWG")}`);
  if (unlocked.otter) bits.push(`30 as ${runnerLabel("OTTER")}`);
  if (unlocked.figge) bits.push(`30 as ${runnerLabel("FIGGE")}`);
  if (unlocked.thehodlr) bits.push(`30 as ${runnerLabel("THEHODLR")}`);
  if (unlocked.afterape) bits.push(`30 as ${runnerLabel("AFTERAPE")}`);
  if (unlocked.deadbeaver) bits.push(`30 as ${runnerLabel("DEADBEAVER")}`);
  if (unlocked.quit) bits.push(`30 as ${runnerLabel("QUIT")}`);
  if (unlocked.dupes) bits.push(`30 as ${runnerLabel("DUPES")}`);
  if (unlocked.boggybond) bits.push(`30 as ${runnerLabel("BOGGYBOND")}`);
  if (unlocked.gigatron) bits.push(`30 as ${runnerLabel("GIGATRON")}`);
  if (unlocked.gimbopope) bits.push(`30 as ${runnerLabel("GIMBOPOPE")}`);
  if (unlocked.goldfinger) bits.push(`30 as ${runnerLabel("GOLDFINGER")}`);
  if (unlocked.beeple) bits.push(`30 as ${runnerLabel("BEEPLE")}`);
  if (unlocked.saint) bits.push(`30 as ${runnerLabel("SAINT")}`);
  if (unlocked.dibs) bits.push(`30 as ${runnerLabel("DIBS")}`);
  if (unlocked.slimshady) bits.push(`30 as ${runnerLabel("SLIMSHADY")}`);
  if (unlocked.lilredmercy) bits.push(`30 as ${runnerLabel("LILREDMERCY")}`);
  if (unlocked.blacknicholson) bits.push(`30 as ${runnerLabel("BLACKNICHOLSON")}`);
  if (unlocked.grimyfrankie) bits.push(`30 as ${runnerLabel("GRIMYFRANKIE")}`);
  if (unlocked.dpuck) bits.push(`30 as ${runnerLabel("DPUCK")}`);
  if (unlocked.ryoshipain) bits.push(`30 as ${runnerLabel("RYOSHIPAIN")}`);
  if (unlocked.jafbot) bits.push(`30 as ${runnerLabel("JAFBOT")}`);
  if (unlocked.j4van) bits.push(`30 as ${runnerLabel("J4VAN")}`);
  if (unlocked.lampseternal) bits.push(`30 as ${runnerLabel("LAMPSETERNAL")}`);
  if (unlocked.chris) bits.push(`30 as ${runnerLabel("CHRIS")}`);
  if (unlocked.boggymosiac) bits.push(`30 as ${runnerLabel("BOGGYMOSIAC")}`);
  if (unlocked.boggyclaus) bits.push(`30 as ${runnerLabel("BOGGYCLAUS")}`);
  if (unlocked.blackbull) bits.push(`30 as ${runnerLabel("BLACKBULL")}`);
  if (unlocked.soltrain) bits.push(`30 as ${runnerLabel("SOLTRAIN")}`);
  if (unlocked.dippy) bits.push(`30 as ${runnerLabel("DIPPY")}`);
  if (unlocked.cz) bits.push(`30 as ${runnerLabel("CZ")}`);
  if (unlocked.gma) bits.push(`30 as ${runnerLabel("GMA")}`);
  if (unlocked.gmamutant) bits.push(`30 as ${runnerLabel("GMAMUTANT")}`);
  if (unlocked.sammi) bits.push(`30 as ${runnerLabel("SAMMI")}`);
  if (unlocked.raf) bits.push(`30 as ${runnerLabel("RAF")}`);
  if (unlocked.rara) bits.push(`30 as ${runnerLabel("RARA")}`);
  if (unlocked.adamweitsman) bits.push(`30 as ${runnerLabel("ADAMWEITSMAN")}`);
  if (unlocked.diiirk) bits.push(`30 as ${runnerLabel("DIIIRK")}`);
  if (unlocked.nina) bits.push(`30 as ${runnerLabel("NINA")}`);
  if (unlocked.jokerolykos) bits.push(`30 as ${runnerLabel("JOKEROLYKOS")}`);
  if (unlocked.aiogytttv) bits.push(`30 as ${runnerLabel("AIOGYTTTV")}`);
  if (unlocked.squiddy) bits.push(`30 as ${runnerLabel("SQUIDDY")}`);
  if (unlocked.three69) bits.push(`30 as ${runnerLabel("THREE69")}`);
  if (unlocked.abpeth) bits.push(`30 as ${runnerLabel("ABPETH")}`);
  if (unlocked.jokersmutant) bits.push(`30 as ${runnerLabel("JOKERSMUTANT")}`);
  if (unlocked.elien) bits.push(`30 as ${runnerLabel("ELIEN")}`);
  if (unlocked.pointfarmcap) bits.push(`30 as ${runnerLabel("POINTFARMCAP")}`);
  if (unlocked.junaidsprincess) bits.push(`30 as ${runnerLabel("JUNAIDSPRINCESS")}`);
  if (unlocked.frostyz) bits.push(`30 as ${runnerLabel("FROSTYZ")}`);
  if (unlocked.gratefulape) bits.push(`30 as ${runnerLabel("GRATEFULAPE")}`);
  if (unlocked.tjthecreator) bits.push(`30 as ${runnerLabel("TJTHECREATOR")}`);
  if (unlocked.lampshade) bits.push(`30 as ${runnerLabel("LAMPSHADE")}`);
  if (unlocked.tropical) bits.push(`30 as ${runnerLabel("TROPICAL")}`);
  if (unlocked.minister) bits.push(`30 as ${runnerLabel("MINISTER")}`);
  if (unlocked.lampeye) bits.push(`30 as ${runnerLabel("LAMPEYE")}`);
  if (unlocked.mrblack) bits.push(`30 as ${runnerLabel("MRBLACK")}`);
  return `Finish ${bits.slice(0, -1).join(", ")}, and ${bits[bits.length - 1]}.`;
}

export function emptyTally(): Tally {
  return {
    runs: 0,
    coins: 0,
    meters: 0,
    seconds: 0,
    shields: 0,
    magnets: 0,
    surges: 0,
    jumps: 0,
    slides: 0,
    bestScore: 0,
    bestMeters: 0,
    bestCoins: 0,
    maxCombo: 0,
    runners: [],
    rides: {
      APECAT: 0,
      BOGGY: 0,
      GIMBO: 0,
      PINKY: 0,
      KOKO: 0,
      SPOOKY: 0,
      RAMDAWG: 0,
      OTTER: 0,
      FIGGE: 0,
      THEHODLR: 0,
      AFTERAPE: 0,
      DEADBEAVER: 0,
      QUIT: 0,
      DUPES: 0,
      BOGGYBOND: 0,
      GIGATRON: 0,
      GIMBOPOPE: 0,
      GOLDFINGER: 0,
      BEEPLE: 0,
      SAINT: 0,
      DIBS: 0,
      SLIMSHADY: 0,
      LILREDMERCY: 0,
      BLACKNICHOLSON: 0,
      GRIMYFRANKIE: 0,
      DPUCK: 0,
      RYOSHIPAIN: 0,
      JAFBOT: 0,
      J4VAN: 0,
      LAMPSETERNAL: 0,
      CHRIS: 0,
      BOGGYMOSIAC: 0,
      BOGGYCLAUS: 0,
      BLACKBULL: 0,
      SOLTRAIN: 0,
      DIPPY: 0,
      CZ: 0,
      GMA: 0,
      GMAMUTANT: 0,
      SAMMI: 0,
      RAF: 0,
      RARA: 0,
      ADAMWEITSMAN: 0,
      DIIIRK: 0,
      NINA: 0,
      JOKEROLYKOS: 0,
      AIOGYTTTV: 0,
      SQUIDDY: 0,
      THREE69: 0,
      ABPETH: 0,
      JOKERSMUTANT: 0,
      ELIEN: 0,
      XMASAPECAT: 0,
      POINTFARMCAP: 0,
      JUNAIDSPRINCESS: 0,
      FROSTYZ: 0,
      GRATEFULAPE: 0,
      TJTHECREATOR: 0,
      LAMPSHADE: 0,
      TROPICAL: 0,
      MINISTER: 0,
      LAMPEYE: 0,
      MRBLACK: 0,
    },
  };
}

export function utcDay(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export function utcWeek(now = new Date()) {
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const mondayOffset = (day.getUTCDay() + 6) % 7;
  day.setUTCDate(day.getUTCDate() - mondayOffset);
  return day.toISOString().slice(0, 10);
}

function freshSave(now = new Date()): AchievementSave {
  return {
    skulls: 0,
    pinky: false,
    koko: false,
    spooky: false,
    ramdawg: false,
    otter: false,
    figge: false,
    thehodlr: false,
    afterape: false,
    deadbeaver: false,
    quit: false,
    dupes: false,
    boggybond: false,
    gigatron: false,
    gimbopope: false,
    goldfinger: false,
    beeple: false,
        saint: false,
        dibs: false,
        slimshady: false,
        lilredmercy: false,
        blacknicholson: false,
        grimyfrankie: false,
        dpuck: false,
        ryoshipain: false,
        jafbot: false,
        j4van: false,
        lampseternal: false,
        chris: false,
        boggymosiac: false,
        boggyclaus: false,
        blackbull: false,
        soltrain: false,
        dippy: false,
        cz: false,
        gma: false,
        gmamutant: false,
        sammi: false,
        raf: false,
        rara: false,
        adamweitsman: false,
        diiirk: false,
        nina: false,
        jokerolykos: false,
        aiogytttv: false,
        squiddy: false,
        three69: false,
        abpeth: false,
        jokersmutant: false,
        elien: false,
        pointfarmcap: false,
        junaidsprincess: false,
        frostyz: false,
        gratefulape: false,
        tjthecreator: false,
        lampshade: false,
        tropical: false,
        minister: false,
        lampeye: false,
        mrblack: false,
    claims: [],
    dailyKey: utcDay(now),
    weeklyKey: utcWeek(now),
    daily: emptyTally(),
    weekly: emptyTally(),
  };
}

function num(value: unknown) {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function tallyFrom(raw: unknown): Tally {
  const row = raw && typeof raw === "object" ? (raw as Partial<Tally>) : {};
  const runners = Array.isArray(row.runners)
    ? row.runners.filter(
        (name): name is RunnerName =>
          name === "APECAT" ||
          name === "BOGGY" ||
          name === "GIMBO" ||
          name === "PINKY" ||
          name === "KOKO" ||
          name === "SPOOKY" ||
          name === "RAMDAWG" ||
          name === "OTTER" ||
          name === "FIGGE" ||
          name === "THEHODLR" ||
          name === "AFTERAPE" ||
          name === "DEADBEAVER" ||
          name === "QUIT" ||
          name === "DUPES" ||
          name === "BOGGYBOND" ||
          name === "GIGATRON" ||
          name === "GIMBOPOPE" ||
          name === "GOLDFINGER" ||
          name === "BEEPLE" ||
          name === "SAINT" ||
          name === "DIBS" ||
          name === "SLIMSHADY" ||
          name === "LILREDMERCY" ||
          name === "BLACKNICHOLSON" ||
          name === "GRIMYFRANKIE" ||
          name === "DPUCK" ||
          name === "RYOSHIPAIN" ||
          name === "JAFBOT" ||
          name === "J4VAN" ||
          name === "LAMPSETERNAL" ||
          name === "CHRIS" ||
          name === "BOGGYMOSIAC" ||
          name === "BOGGYCLAUS" ||
          name === "BLACKBULL" ||
          name === "SOLTRAIN" ||
          name === "DIPPY" ||
          name === "CZ" ||
          name === "GMA" ||
          name === "GMAMUTANT" ||
          name === "SAMMI" ||
          name === "RAF" ||
          name === "RARA" ||
          name === "ADAMWEITSMAN" ||
          name === "DIIIRK" ||
          name === "NINA" ||
          name === "JOKEROLYKOS" ||
          name === "AIOGYTTTV" ||
          name === "SQUIDDY" ||
          name === "THREE69" ||
          name === "ABPETH" ||
          name === "JOKERSMUTANT" ||
          name === "ELIEN" ||
          name === "XMASAPECAT" ||
          name === "POINTFARMCAP" ||
          name === "JUNAIDSPRINCESS" ||
          name === "FROSTYZ" ||
          name === "GRATEFULAPE" ||
          name === "TJTHECREATOR" ||
          name === "LAMPSHADE" ||
          name === "TROPICAL" ||
          name === "MINISTER" ||
          name === "LAMPEYE" ||
          name === "MRBLACK",
      )
    : [];
  return {
    runs: num(row.runs),
    coins: num(row.coins),
    meters: num(row.meters),
    seconds: num(row.seconds),
    shields: num(row.shields),
    magnets: num(row.magnets),
    surges: num(row.surges),
    jumps: num(row.jumps),
    slides: num(row.slides),
    bestScore: num(row.bestScore),
    bestMeters: num(row.bestMeters),
    bestCoins: num(row.bestCoins),
    maxCombo: num(row.maxCombo),
    runners: [...new Set(runners)],
    rides: {
      APECAT: num(row.rides?.APECAT),
      BOGGY: num(row.rides?.BOGGY),
      GIMBO: num(row.rides?.GIMBO),
      PINKY: num(row.rides?.PINKY),
      KOKO: num(row.rides?.KOKO),
      SPOOKY: num(row.rides?.SPOOKY),
      RAMDAWG: num(row.rides?.RAMDAWG),
      OTTER: num(row.rides?.OTTER),
      FIGGE: num(row.rides?.FIGGE),
      THEHODLR: num(row.rides?.THEHODLR),
      AFTERAPE: num(row.rides?.AFTERAPE),
      DEADBEAVER: num(row.rides?.DEADBEAVER),
      QUIT: num(row.rides?.QUIT),
      DUPES: num(row.rides?.DUPES),
      BOGGYBOND: num(row.rides?.BOGGYBOND),
      GIGATRON: num(row.rides?.GIGATRON),
      GIMBOPOPE: num(row.rides?.GIMBOPOPE),
      GOLDFINGER: num(row.rides?.GOLDFINGER),
      BEEPLE: num(row.rides?.BEEPLE),
      SAINT: num(row.rides?.SAINT),
      DIBS: num(row.rides?.DIBS),
      SLIMSHADY: num(row.rides?.SLIMSHADY),
      LILREDMERCY: num(row.rides?.LILREDMERCY),
      BLACKNICHOLSON: num(row.rides?.BLACKNICHOLSON),
      GRIMYFRANKIE: num(row.rides?.GRIMYFRANKIE),
      DPUCK: num(row.rides?.DPUCK),
      RYOSHIPAIN: num(row.rides?.RYOSHIPAIN),
      JAFBOT: num(row.rides?.JAFBOT),
      J4VAN: num(row.rides?.J4VAN),
      LAMPSETERNAL: num(row.rides?.LAMPSETERNAL),
      CHRIS: num(row.rides?.CHRIS),
      BOGGYMOSIAC: num(row.rides?.BOGGYMOSIAC),
      BOGGYCLAUS: num(row.rides?.BOGGYCLAUS),
      BLACKBULL: num(row.rides?.BLACKBULL),
      SOLTRAIN: num(row.rides?.SOLTRAIN),
      DIPPY: num(row.rides?.DIPPY),
      CZ: num(row.rides?.CZ),
      GMA: num(row.rides?.GMA),
      GMAMUTANT: num(row.rides?.GMAMUTANT),
      SAMMI: num(row.rides?.SAMMI),
      RAF: num(row.rides?.RAF),
      RARA: num(row.rides?.RARA),
      ADAMWEITSMAN: num(row.rides?.ADAMWEITSMAN),
      DIIIRK: num(row.rides?.DIIIRK),
      NINA: num(row.rides?.NINA),
      JOKEROLYKOS: num(row.rides?.JOKEROLYKOS),
      AIOGYTTTV: num(row.rides?.AIOGYTTTV),
      SQUIDDY: num(row.rides?.SQUIDDY),
      THREE69: num(row.rides?.THREE69),
      ABPETH: num(row.rides?.ABPETH),
      JOKERSMUTANT: num(row.rides?.JOKERSMUTANT),
      ELIEN: num(row.rides?.ELIEN),
      XMASAPECAT: num(row.rides?.XMASAPECAT),
      POINTFARMCAP: num(row.rides?.POINTFARMCAP),
      JUNAIDSPRINCESS: num(row.rides?.JUNAIDSPRINCESS),
      FROSTYZ: num(row.rides?.FROSTYZ),
      GRATEFULAPE: num(row.rides?.GRATEFULAPE),
      TJTHECREATOR: num(row.rides?.TJTHECREATOR),
      LAMPSHADE: num(row.rides?.LAMPSHADE),
      TROPICAL: num(row.rides?.TROPICAL),
      MINISTER: num(row.rides?.MINISTER),
      LAMPEYE: num(row.rides?.LAMPEYE),
      MRBLACK: num(row.rides?.MRBLACK),
    },
  };
}

function roll(save: AchievementSave, now: Date): AchievementSave {
  const dailyKey = utcDay(now);
  const weeklyKey = utcWeek(now);
  const next = {
    ...save,
    dailyKey,
    weeklyKey,
    daily: save.dailyKey === dailyKey ? save.daily : emptyTally(),
    weekly: save.weeklyKey === weeklyKey ? save.weekly : emptyTally(),
    claims: save.claims.filter((claim) => claim.startsWith(`${dailyKey}:`) || claim.startsWith(`${weeklyKey}:`)),
  };
  return next;
}

function readRaw(token: string): AchievementSave {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + token);
    if (!raw) return freshSave();
    const parsed = JSON.parse(raw) as Partial<AchievementSave>;
    return {
      skulls: num(parsed.skulls),
      pinky: parsed.pinky === true,
      koko: parsed.koko === true,
      spooky: parsed.spooky === true,
      ramdawg: parsed.ramdawg === true,
      otter: parsed.otter === true,
      figge: parsed.figge === true,
      thehodlr: parsed.thehodlr === true,
      afterape: parsed.afterape === true,
      deadbeaver: parsed.deadbeaver === true,
      quit: parsed.quit === true,
      dupes: parsed.dupes === true,
      boggybond: parsed.boggybond === true,
      gigatron: parsed.gigatron === true,
      gimbopope: parsed.gimbopope === true,
      goldfinger: parsed.goldfinger === true,
      beeple: parsed.beeple === true,
      saint: parsed.saint === true,
      dibs: parsed.dibs === true,
      slimshady: parsed.slimshady === true,
      lilredmercy: parsed.lilredmercy === true,
      blacknicholson: parsed.blacknicholson === true,
      grimyfrankie: parsed.grimyfrankie === true,
      dpuck: parsed.dpuck === true,
      ryoshipain: parsed.ryoshipain === true,
      jafbot: parsed.jafbot === true,
      j4van: parsed.j4van === true,
      lampseternal: parsed.lampseternal === true,
      chris: parsed.chris === true,
      boggymosiac: parsed.boggymosiac === true,
      boggyclaus: parsed.boggyclaus === true,
      blackbull: parsed.blackbull === true,
      soltrain: parsed.soltrain === true,
      dippy: parsed.dippy === true,
      cz: parsed.cz === true,
      gma: parsed.gma === true,
      gmamutant: parsed.gmamutant === true,
      sammi: parsed.sammi === true,
      raf: parsed.raf === true,
      rara: parsed.rara === true,
      adamweitsman: parsed.adamweitsman === true,
      diiirk: parsed.diiirk === true,
      nina: parsed.nina === true,
      jokerolykos: parsed.jokerolykos === true,
      aiogytttv: parsed.aiogytttv === true,
      squiddy: parsed.squiddy === true,
      three69: parsed.three69 === true,
      abpeth: parsed.abpeth === true,
      jokersmutant: parsed.jokersmutant === true,
      elien: parsed.elien === true,
      pointfarmcap: parsed.pointfarmcap === true,
      junaidsprincess: parsed.junaidsprincess === true,
      frostyz: parsed.frostyz === true,
      gratefulape: parsed.gratefulape === true,
      tjthecreator: parsed.tjthecreator === true,
      lampshade: parsed.lampshade === true,
      tropical: parsed.tropical === true,
      minister: parsed.minister === true,
      lampeye: parsed.lampeye === true,
      mrblack: parsed.mrblack === true,
      claims: Array.isArray(parsed.claims) ? parsed.claims.filter((claim) => typeof claim === "string") : [],
      dailyKey: typeof parsed.dailyKey === "string" ? parsed.dailyKey : "",
      weeklyKey: typeof parsed.weeklyKey === "string" ? parsed.weeklyKey : "",
      daily: tallyFrom(parsed.daily),
      weekly: tallyFrom(parsed.weekly),
    };
  } catch {
    return freshSave();
  }
}

function writeRaw(token: string, save: AchievementSave) {
  localStorage.setItem(STORAGE_PREFIX + token, JSON.stringify(save));
}

function dropEasyClaims(save: AchievementSave): AchievementSave {
  return {
    ...save,
    claims: save.claims.filter((claim) => {
      const id = claim.slice(claim.indexOf(":") + 1);
      const goal = GOALS.find((item) => item.id === id);
      if (!goal) return false;
      return goalDone(goal, goal.period === "daily" ? save.daily : save.weekly);
    }),
  };
}

export function loadAchievements(token: string, now = new Date()) {
  const save = dropEasyClaims(roll(readRaw(token), now));
  writeRaw(token, save);
  return save;
}

export function rememberPinky(token: string) {
  const save = loadAchievements(token);
  if (save.pinky) return save;
  const next = { ...save, pinky: true };
  writeRaw(token, next);
  return next;
}

export function lockPinky(token: string) {
  const save = loadAchievements(token);
  if (!save.pinky) return save;
  const next = { ...save, pinky: false };
  writeRaw(token, next);
  return next;
}

export function unlockPinky(token: string) {
  const save = loadAchievements(token);
  if (save.pinky) return { ok: true as const, save };
  if (save.skulls < PINKY_COST) return { ok: false as const, save };
  const next = { ...save, skulls: save.skulls - PINKY_COST, pinky: true };
  writeRaw(token, next);
  return { ok: true as const, save: next };
}

export function rememberKoko(token: string) {
  const save = loadAchievements(token);
  if (save.koko) return save;
  const next = { ...save, koko: true };
  writeRaw(token, next);
  return next;
}

export function unlockKoko(token: string) {
  const save = loadAchievements(token);
  if (save.koko) return { ok: true as const, save };
  if (save.skulls < KOKO_COST) return { ok: false as const, save };
  const next = { ...save, skulls: save.skulls - KOKO_COST, koko: true };
  writeRaw(token, next);
  return { ok: true as const, save: next };
}

export function goalProgress(
  goal: Goal,
  tally: Tally,
  unlocked: UnlockFlags = {
    pinky: false,
    koko: false,
    spooky: false,
    ramdawg: false,
    otter: false,
    figge: false,
    thehodlr: false,
    afterape: false,
    deadbeaver: false,
    quit: false,
    dupes: false,
    boggybond: false,
    gigatron: false,
    gimbopope: false,
    goldfinger: false,
    beeple: false,
        saint: false,
        dibs: false,
        slimshady: false,
        lilredmercy: false,
        blacknicholson: false,
        grimyfrankie: false,
        dpuck: false,
        ryoshipain: false,
        jafbot: false,
        j4van: false,
        lampseternal: false,
        chris: false,
        boggymosiac: false,
        boggyclaus: false,
        blackbull: false,
        soltrain: false,
        dippy: false,
        cz: false,
        gma: false,
        gmamutant: false,
        sammi: false,
        raf: false,
        rara: false,
        adamweitsman: false,
        diiirk: false,
        nina: false,
        jokerolykos: false,
        aiogytttv: false,
        squiddy: false,
        three69: false,
        abpeth: false,
        jokersmutant: false,
        elien: false,
        pointfarmcap: false,
        junaidsprincess: false,
        frostyz: false,
        gratefulape: false,
        tjthecreator: false,
        lampshade: false,
        tropical: false,
        minister: false,
        lampeye: false,
        mrblack: false,
  },
) {
  return Math.min(goal.target, Math.max(0, goalValue(goal, tally, unlocked)));
}

export function goalDone(
  goal: Goal,
  tally: Tally,
  unlocked: UnlockFlags = {
    pinky: false,
    koko: false,
    spooky: false,
    ramdawg: false,
    otter: false,
    figge: false,
    thehodlr: false,
    afterape: false,
    deadbeaver: false,
    quit: false,
    dupes: false,
    boggybond: false,
    gigatron: false,
    gimbopope: false,
    goldfinger: false,
    beeple: false,
        saint: false,
        dibs: false,
        slimshady: false,
        lilredmercy: false,
        blacknicholson: false,
        grimyfrankie: false,
        dpuck: false,
        ryoshipain: false,
        jafbot: false,
        j4van: false,
        lampseternal: false,
        chris: false,
        boggymosiac: false,
        boggyclaus: false,
        blackbull: false,
        soltrain: false,
        dippy: false,
        cz: false,
        gma: false,
        gmamutant: false,
        sammi: false,
        raf: false,
        rara: false,
        adamweitsman: false,
        diiirk: false,
        nina: false,
        jokerolykos: false,
        aiogytttv: false,
        squiddy: false,
        three69: false,
        abpeth: false,
        jokersmutant: false,
        elien: false,
        pointfarmcap: false,
        junaidsprincess: false,
        frostyz: false,
        gratefulape: false,
        tjthecreator: false,
        lampshade: false,
        tropical: false,
        minister: false,
        lampeye: false,
        mrblack: false,
  },
) {
  return goalValue(goal, tally, unlocked) >= goal.target;
}

function goalValue(goal: Goal, tally: Tally, unlocked: UnlockFlags) {
  if (goal.id === "week-crew") return crewProgress(tally, unlocked);
  return goal.read(tally);
}

export function noteRun(token: string, serial: number, _run: RunFacts, now = new Date()) {
  return { save: loadAchievements(token, now), earned: [] as Goal[] };
}

export type AchievementSnapshot = {
  skulls: number;
  pinky: boolean;
  koko: boolean;
  spooky: boolean;
  ramdawg: boolean;
  otter: boolean;
  figge: boolean;
  thehodlr: boolean;
  afterape: boolean;
  deadbeaver: boolean;
  quit: boolean;
  dupes: boolean;
  boggybond: boolean;
  gigatron: boolean;
  gimbopope: boolean;
  goldfinger: boolean;
  beeple: boolean;
  saint: boolean;
  dibs: boolean;
  slimshady: boolean;
  lilredmercy: boolean;
  blacknicholson: boolean;
  grimyfrankie: boolean;
  dpuck: boolean;
  ryoshipain: boolean;
  jafbot: boolean;
  j4van: boolean;
  lampseternal: boolean;
  chris: boolean;
  boggymosiac: boolean;
  boggyclaus: boolean;
  blackbull: boolean;
  soltrain: boolean;
  dippy: boolean;
  cz: boolean;
  gma: boolean;
  gmamutant: boolean;
  sammi: boolean;
  raf: boolean;
  rara: boolean;
  adamweitsman: boolean;
  diiirk: boolean;
  nina: boolean;
  jokerolykos: boolean;
  aiogytttv: boolean;
  squiddy: boolean;
  three69: boolean;
  abpeth: boolean;
  jokersmutant: boolean;
  elien: boolean;
  pointfarmcap: boolean;
  junaidsprincess: boolean;
  frostyz: boolean;
  gratefulape: boolean;
  tjthecreator: boolean;
  lampshade: boolean;
  tropical: boolean;
  minister: boolean;
  lampeye: boolean;
  mrblack: boolean;
  paid: string[];
  daily: Tally;
  weekly: Tally;
};

/** The server wallet replaces anything stored in the browser. */
export function adoptServerAchievements(token: string, snap: AchievementSnapshot) {
  const save = loadAchievements(token);
  const next: AchievementSave = {
    ...save,
    skulls: Math.max(0, Math.floor(snap.skulls) || 0),
    pinky: snap.pinky === true,
    koko: snap.koko === true,
    spooky: snap.spooky === true,
    ramdawg: snap.ramdawg === true,
    otter: snap.otter === true,
    figge: snap.figge === true,
    thehodlr: snap.thehodlr === true,
    afterape: snap.afterape === true,
    deadbeaver: snap.deadbeaver === true,
    quit: snap.quit === true,
    dupes: snap.dupes === true,
    boggybond: snap.boggybond === true,
    gigatron: snap.gigatron === true,
    gimbopope: snap.gimbopope === true,
    goldfinger: snap.goldfinger === true,
    beeple: snap.beeple === true,
    saint: snap.saint === true,
    dibs: snap.dibs === true,
    slimshady: snap.slimshady === true,
    lilredmercy: snap.lilredmercy === true,
    blacknicholson: snap.blacknicholson === true,
    grimyfrankie: snap.grimyfrankie === true,
    dpuck: snap.dpuck === true,
    ryoshipain: snap.ryoshipain === true,
    jafbot: snap.jafbot === true,
    j4van: snap.j4van === true,
    lampseternal: snap.lampseternal === true,
    chris: snap.chris === true,
    boggymosiac: snap.boggymosiac === true,
    boggyclaus: snap.boggyclaus === true,
    blackbull: snap.blackbull === true,
    soltrain: snap.soltrain === true,
    dippy: snap.dippy === true,
    cz: snap.cz === true,
    gma: snap.gma === true,
    gmamutant: snap.gmamutant === true,
    sammi: snap.sammi === true,
    raf: snap.raf === true,
    rara: snap.rara === true,
    adamweitsman: snap.adamweitsman === true,
    diiirk: snap.diiirk === true,
    nina: snap.nina === true,
    jokerolykos: snap.jokerolykos === true,
    aiogytttv: snap.aiogytttv === true,
    squiddy: snap.squiddy === true,
    three69: snap.three69 === true,
    abpeth: snap.abpeth === true,
    jokersmutant: snap.jokersmutant === true,
    elien: snap.elien === true,
    pointfarmcap: snap.pointfarmcap === true,
    junaidsprincess: snap.junaidsprincess === true,
    frostyz: snap.frostyz === true,
    gratefulape: snap.gratefulape === true,
    tjthecreator: snap.tjthecreator === true,
    lampshade: snap.lampshade === true,
    tropical: snap.tropical === true,
    minister: snap.minister === true,
    lampeye: snap.lampeye === true,
    mrblack: snap.mrblack === true,
    claims: Array.isArray(snap.paid) ? snap.paid.filter((claim) => typeof claim === "string") : [],
    daily: snap.daily,
    weekly: snap.weekly,
  };
  writeRaw(token, next);
  return next;
}
