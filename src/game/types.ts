import type { AnimationClip, Object3D } from "three";
import type { GhostTape } from "@/game/replay";

export type Phase = "loading" | "menu" | "run" | "dead" | "gallery" | "replay";

/** Solo reads every key. A local duel gives each fren one set. `none` ignores keys. */
export type Pad = "both" | "arrows" | "wasd" | "none";

export type DuelSnap = {
  score: number;
  meters: number;
  /** True when this fren was stopped because the other wrecked first. */
  held: boolean;
};

export type RunnerName =
  | "APECAT"
  | "BOGGY"
  | "GIMBO"
  | "PINKY"
  | "KOKO"
  | "SPOOKY"
  | "RAMDAWG"
  | "OTTER"
  | "FIGGE"
  | "THEHODLR"
  | "AFTERAPE"
  | "DEADBEAVER"
  | "QUIT"
  | "DUPES"
  | "BOGGYBOND"
  | "GIGATRON"
  | "GIMBOPOPE"
  | "GOLDFINGER"
  | "BEEPLE"
  | "SAINT"
  | "DIBS"
  | "SLIMSHADY"
  | "LILREDMERCY"
  | "BLACKNICHOLSON"
  | "GRIMYFRANKIE"
  | "DPUCK"
  | "RYOSHIPAIN"
  | "JAFBOT"
  | "J4VAN"
  | "LAMPSETERNAL"
  | "CHRIS"
  | "BOGGYMOSIAC"
  | "BOGGYCLAUS"
  | "BLACKBULL"
  | "SOLTRAIN"
  | "DIPPY"
  | "CZ"
  | "GMA"
  | "GMAMUTANT"
  | "SAMMI"
  | "RAF"
  | "RARA"
  | "ADAMWEITSMAN"
  | "DIIIRK"
  | "NINA"
  | "JOKEROLYKOS"
  | "AIOGYTTTV"
  | "SQUIDDY"
  | "THREE69"
  | "ABPETH"
  | "JOKERSMUTANT"
  | "ELIEN"
  | "XMASAPECAT"
  | "POINTFARMCAP"
  | "JUNAIDSPRINCESS"
  | "FROSTYZ"
  | "GRATEFULAPE"
  | "TJTHECREATOR"
  | "LAMPSHADE"
  | "TROPICAL"
  | "MINISTER"
  | "LAMPEYE"
  | "MRBLACK";

export type Hud = {
  phase: Phase;
  coins: number;
  meters: number;
  score: number;
  best: number;
  speed: number;
  muted: boolean;
  musicPaused: boolean;
  /** Name of the run song that is playing, or the one that plays next. */
  track: string;
  flash: string;
  buff: string;
  newBest: boolean;
  loadError: string;
  runner: RunnerName;
  runSerial: number;
  seconds: number;
  shields: number;
  magnets: number;
  surges: number;
  jumps: number;
  slides: number;
  maxCombo: number;
  /** Gallery speed step, 0 through 4. Unused on a scored run. */
  pace: number;
  paused: boolean;
  /** 3, 2, or 1 while a paused run is counting back in. Otherwise 0. */
  countdown: number;
  replayDone: boolean;
  /** Whole seconds left on Magnet. 0 when it is not active. */
  magnetLeft: number;
  /** Whole seconds left on Surge. 0 when it is not active. */
  surgeLeft: number;
  /** Stopped because the other fren wrecked. The run pose stays. */
  held: boolean;
};

export type Nudge = -1 | 1 | "jump" | "slide";

export type StageBundle = {
  model: Object3D;
  run: AnimationClip | null;
  dance: AnimationClip | null;
};

export type RailApi = {
  start: () => void;
  kickMusic: () => void;
  toggleMute: () => void;
  toggleMusic: () => void;
  nextTrack: () => void;
  nudge: (dir: Nudge) => void;
  hold: (action: "jump" | "slide", down: boolean) => void;
  toMenu: () => void;
  enterGallery: () => void;
  galleryPace: (dir: -1 | 1) => void;
  swap: () => void;
  pick: (name: RunnerName) => void;
  noteBest: (score: number) => void;
  setPinkyUnlocked: (unlocked: boolean) => void;
  setKokoUnlocked: (unlocked: boolean) => void;
  setSpookyUnlocked: (unlocked: boolean) => void;
  setRamdawgUnlocked: (unlocked: boolean) => void;
  setOtterUnlocked: (unlocked: boolean) => void;
  setFiggeUnlocked: (unlocked: boolean) => void;
  setThehodlrUnlocked: (unlocked: boolean) => void;
  setAfterapeUnlocked: (unlocked: boolean) => void;
  setDeadbeaverUnlocked: (unlocked: boolean) => void;
  setQuitUnlocked: (unlocked: boolean) => void;
  setDupesUnlocked: (unlocked: boolean) => void;
  setBoggybondUnlocked: (unlocked: boolean) => void;
  setGigatronUnlocked: (unlocked: boolean) => void;
  setGimbopopeUnlocked: (unlocked: boolean) => void;
  setGoldfingerUnlocked: (unlocked: boolean) => void;
  setBeepleUnlocked: (unlocked: boolean) => void;
  setSaintUnlocked: (unlocked: boolean) => void;
  setDibsUnlocked: (unlocked: boolean) => void;
  setSlimshadyUnlocked: (unlocked: boolean) => void;
  setLilredmercyUnlocked: (unlocked: boolean) => void;
  setBlacknicholsonUnlocked: (unlocked: boolean) => void;
  setGrimyfrankieUnlocked: (unlocked: boolean) => void;
  setDpuckUnlocked: (unlocked: boolean) => void;
  setRyoshipainUnlocked: (unlocked: boolean) => void;
  setJafbotUnlocked: (unlocked: boolean) => void;
  setJ4vanUnlocked: (unlocked: boolean) => void;
  setLampseternalUnlocked: (unlocked: boolean) => void;
  setChrisUnlocked: (unlocked: boolean) => void;
  setBoggymosiacUnlocked: (unlocked: boolean) => void;
  setBoggyclausUnlocked: (unlocked: boolean) => void;
  setBlackbullUnlocked: (unlocked: boolean) => void;
  setSoltrainUnlocked: (unlocked: boolean) => void;
  setDippyUnlocked: (unlocked: boolean) => void;
  setCzUnlocked: (unlocked: boolean) => void;
  setGmaUnlocked: (unlocked: boolean) => void;
  setGmamutantUnlocked: (unlocked: boolean) => void;
  setSammiUnlocked: (unlocked: boolean) => void;
  setRafUnlocked: (unlocked: boolean) => void;
  setRaraUnlocked: (unlocked: boolean) => void;
  setAdamweitsmanUnlocked: (unlocked: boolean) => void;
  setDiiirkUnlocked: (unlocked: boolean) => void;
  setNinaUnlocked: (unlocked: boolean) => void;
  setJokerolykosUnlocked: (unlocked: boolean) => void;
  setAiogytttvUnlocked: (unlocked: boolean) => void;
  setSquiddyUnlocked: (unlocked: boolean) => void;
  setThree69Unlocked: (unlocked: boolean) => void;
  setAbpethUnlocked: (unlocked: boolean) => void;
  setJokersmutantUnlocked: (unlocked: boolean) => void;
  setElienUnlocked: (unlocked: boolean) => void;
  setPointfarmcapUnlocked: (unlocked: boolean) => void;
  setJunaidsprincessUnlocked: (unlocked: boolean) => void;
  setFrostyzUnlocked: (unlocked: boolean) => void;
  setGratefulapeUnlocked: (unlocked: boolean) => void;
  setTjthecreatorUnlocked: (unlocked: boolean) => void;
  setLampshadeUnlocked: (unlocked: boolean) => void;
  setTropicalUnlocked: (unlocked: boolean) => void;
  setMinisterUnlocked: (unlocked: boolean) => void;
  setLampeyeUnlocked: (unlocked: boolean) => void;
  setMrblackUnlocked: (unlocked: boolean) => void;
  pause: () => void;
  resume: () => void;
  playReplay: (tape: GhostTape) => void;
  takeGhost: () => GhostTape | null;
  /** A copy of the chosen runner for the view box. Does not touch the one in the tunnel. */
  takeStage: (name: RunnerName) => StageBundle | null;
  /** Load a runner that is not in the tunnel yet, then hand back the view copy. */
  whenRunner: (name: RunnerName, ready: (bundle: StageBundle) => void) => void;
  /** Freeze the tunnel while the view box is open so only that window is drawing. */
  holdStage: (on: boolean) => void;
  /** Practice tunnel. Scores stay off the ranked rail. */
  setPractice: (opts: { on: boolean; dodge: boolean; speed: number }) => void;
  /** Which keys this tunnel listens to. */
  setPad: (pad: Pad) => void;
  /** Start a run on a shared seed. Scores stay off the ranked rail. */
  startSeeded: (seed: number) => void;
  /** Stop a live run and return the score. A wrecked run stays a wreck. */
  freezeScore: () => DuelSnap;
};

export const EMPTY_HUD: Hud = {
  phase: "loading",
  coins: 0,
  meters: 0,
  score: 0,
  best: 0,
  speed: 0,
  muted: false,
  musicPaused: false,
  track: "Button Press",
  flash: "",
  buff: "",
  newBest: false,
  loadError: "",
  runner: "APECAT",
  runSerial: 0,
  seconds: 0,
  shields: 0,
  magnets: 0,
  surges: 0,
  jumps: 0,
  slides: 0,
  maxCombo: 0,
  pace: 1,
  paused: false,
  countdown: 0,
  replayDone: false,
  magnetLeft: 0,
  surgeLeft: 0,
  held: false,
};
