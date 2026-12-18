import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { emptyTally, goalDone, GOALS, utcDay, utcWeek, type Tally } from "@/game/achievements";
import { decodeGhost, type GhostTape } from "@/game/replay";
import { RUN_SPARE, SPEED_CAP, TICK_WINDOW_SEC, activeSeconds, fitWatchedRun, maxCoinsFor, metersGranted, scoreFits, scoreWithinTime, spareAfter } from "@/game/run-guard";

export type BoardRow = {
  rank: number | null;
  name: string;
  score: number;
  meters: number;
  coins: number;
  runner: string;
  you: boolean;
  ghost: boolean;
};

export type BoardPeriod = "day" | "week" | "month" | "all";

export type BoardState = {
  name: string | null;
  hasPassword: boolean;
  rows: BoardRow[];
  you: BoardRow | null;
};

export type StatMetric = "time" | "skulls" | "coins";

export type StatBoardRow = {
  rank: number;
  name: string;
  value: number;
  you: boolean;
};

export type StatBoard = {
  rows: StatBoardRow[];
  you: { rank: number | null; name: string; value: number } | null;
};

function cleanPeriod(raw: unknown): BoardPeriod {
  if (raw === "day" || raw === "week" || raw === "month" || raw === "all") return raw;
  return "all";
}

function cleanMetric(raw: unknown): StatMetric {
  if (raw === "time" || raw === "skulls" || raw === "coins") return raw;
  return "time";
}

function periodStart(period: BoardPeriod, now = new Date()) {
  if (period === "all") return null;
  if (period === "day") return `${utcDay(now)}T00:00:00.000Z`;
  if (period === "week") return `${utcWeek(now)}T00:00:00.000Z`;
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

const NAME_RE = /^[A-Za-z0-9_]+(?: [A-Za-z0-9_]+)*$/;
const TOKEN_RE = /^[a-f0-9]{64}$/;
const PBKDF2_ITERS = 100_000;

type Result = { ok: true; name: string } | { ok: false; error: string };

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return bytesToHex(new Uint8Array(digest));
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

function randomHex(bytes: number) {
  const buffer = new Uint8Array(bytes);
  crypto.getRandomValues(buffer);
  return bytesToHex(buffer);
}

async function tokenHash(token: string): Promise<string | null> {
  if (!TOKEN_RE.test(token)) return null;
  return sha256Hex(token);
}

function cleanName(raw: string) {
  const name = raw.trim().replace(/\s+/g, " ");
  if (name.length < 3 || name.length > 16 || !NAME_RE.test(name)) return null;
  return name;
}

function cleanPassword(raw: string) {
  if (raw.length < 6 || raw.length > 64) return null;
  return raw;
}

function isMine(value: unknown) {
  return value === true || value === "t" || value === "true";
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hashPassword(password: string, saltHex: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: hexToBytes(saltHex), iterations: PBKDF2_ITERS, hash: "SHA-256" },
    key,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

type BestRow = {
  name: string;
  created_at: string;
  score: number;
  meters: number;
  coins: number;
  runner: string;
  mine: boolean;
  ghost: boolean;
};

type PlayerRow = { user_id: string; name: string; has_password: boolean };

async function resolveUser(token: string): Promise<PlayerRow | null> {
  const hash = await tokenHash(token);
  if (!hash) return null;
  const sql = await getSql();
  const linked = await sql<PlayerRow>`
    select p.user_id, p.name, (p.password_hash is not null) as has_password
    from rail_devices d
    join rail_players p on p.user_id = d.user_id
    where d.token_hash = ${hash}
  `;
  if (linked[0]) return linked[0];
  const legacy = await sql<PlayerRow>`
    select user_id, name, (password_hash is not null) as has_password
    from rail_players
    where user_id = ${hash}
  `;
  if (!legacy[0]) return null;
  await sql`
    insert into rail_devices (token_hash, user_id)
    values (${hash}, ${legacy[0].user_id})
    on conflict (token_hash) do nothing
  `;
  return legacy[0];
}

async function bindDevice(token: string, userId: string) {
  const hash = await tokenHash(token);
  if (!hash) return;
  const sql = await getSql();
  await sql`
    insert into rail_devices (token_hash, user_id)
    values (${hash}, ${userId})
    on conflict (token_hash) do update set user_id = excluded.user_id
  `;
}

async function loadBoard(userId: string, period: BoardPeriod = "all"): Promise<BoardState> {
  const sql = await getSql();
  const since = periodStart(period);
  const mine = await sql<{ name: string; has_password: boolean }>`
    select name, (password_hash is not null) as has_password
    from rail_players
    where user_id = ${userId}
  `;
  const bests = await sql<BestRow>`
    select p.name,
           p.created_at::text as created_at,
           coalesce(max(r.score), 0)::int as score,
           coalesce((array_agg(r.meters order by r.score desc, r.id desc))[1], 0)::int as meters,
           coalesce((array_agg(r.coins order by r.score desc, r.id desc))[1], 0)::int as coins,
           coalesce((array_agg(r.runner order by r.score desc, r.id desc))[1], '') as runner,
           bool_or(p.user_id = ${userId}) as mine,
           (g.user_id is not null and ${period} = 'all') as ghost
    from rail_players p
    left join rail_runs r on r.user_id = p.user_id
      and (${since}::timestamptz is null or r.created_at >= ${since}::timestamptz)
    left join rail_ghost g on g.user_id = p.user_id
    group by p.user_id, p.name, p.created_at, g.user_id
    order by score desc, p.created_at asc
  `;
  const ranked = bests.filter((row) => row.score > 0);
  const rows: BoardRow[] = ranked.slice(0, 30).map((row, index) => ({
    rank: index + 1,
    name: row.name,
    score: row.score,
    meters: row.meters,
    coins: row.coins,
    runner: row.runner,
    you: isMine(row.mine),
    ghost: isMine(row.ghost),
  }));
  const youIndex = ranked.findIndex((row) => isMine(row.mine));
  const mineRow = bests.find((row) => isMine(row.mine));
  const you = mineRow
    ? {
        rank: youIndex < 0 ? null : youIndex + 1,
        name: mineRow.name,
        score: mineRow.score,
        meters: mineRow.meters,
        coins: mineRow.coins,
        runner: mineRow.runner,
        you: true,
        ghost: isMine(mineRow.ghost),
      }
    : null;
  return {
    name: mine[0]?.name ?? null,
    hasPassword: isMine(mine[0]?.has_password),
    rows,
    you,
  };
}

async function boardForToken(token: string, period: BoardPeriod) {
  const user = await resolveUser(token);
  return loadBoard(user?.user_id ?? "", period);
}

function readSecret(raw: { token?: string; name?: string; password?: string } | undefined) {
  return {
    token: typeof raw?.token === "string" ? raw.token : "",
    name: typeof raw?.name === "string" ? raw.name : "",
    password: typeof raw?.password === "string" ? raw.password : "",
  };
}

export const getBoard = createServerFn({ method: "POST" })
  .validator((raw: { token?: string; period?: string } | undefined) => ({
    token: typeof raw?.token === "string" ? raw.token : "",
    period: cleanPeriod(raw?.period),
  }))
  .handler(async ({ data }) => boardForToken(data.token, data.period));

export const claimName = createServerFn({ method: "POST" })
  .validator(readSecret)
  .handler(async ({ data }): Promise<Result> => {
    if (!(await tokenHash(data.token))) {
      return { ok: false, error: "This browser blocked saving the name. Allow site data and try again." };
    }
    const name = cleanName(data.name);
    if (!name) return { ok: false, error: "Use 3–16 letters, numbers, spaces, or underscores." };
    const password = cleanPassword(data.password);
    if (!password) return { ok: false, error: "Use a password of 6–64 characters." };
    const existing = await resolveUser(data.token);
    if (existing) return { ok: true, name: existing.name };
    const sql = await getSql();
    const taken = await sql<{ name: string }>`
      select name from rail_players where name_key = ${name.toLowerCase()}
    `;
    if (taken[0]) return { ok: false, error: "That name is already on the rail. Log in with its password." };
    const userId = randomHex(32);
    const salt = randomHex(16);
    const hash = await hashPassword(password, salt);
    const device = await tokenHash(data.token);
    try {
      await sql`
        with player as (
          insert into rail_players (user_id, name, name_key, password_hash, password_salt)
          values (${userId}, ${name}, ${name.toLowerCase()}, ${hash}, ${salt})
          returning user_id
        )
        insert into rail_devices (token_hash, user_id)
        select ${device}, user_id from player
      `;
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === "23505") return { ok: false, error: "That name is already on the rail. Log in with its password." };
      throw err;
    }
    const deviceHash = await tokenHash(data.token);
    if (deviceHash) await absorbGuest(deviceHash, userId);
    return { ok: true, name };
  });

export const loginName = createServerFn({ method: "POST" })
  .validator(readSecret)
  .handler(async ({ data }): Promise<Result> => {
    if (!(await tokenHash(data.token))) {
      return { ok: false, error: "This browser blocked saving the name. Allow site data and try again." };
    }
    const name = cleanName(data.name);
    if (!name) return { ok: false, error: "Use 3–16 letters, numbers, spaces, or underscores." };
    const password = cleanPassword(data.password);
    if (!password) return { ok: false, error: "Wrong password." };
    const sql = await getSql();
    const rows = await sql<{ user_id: string; name: string; password_hash: string | null; password_salt: string | null }>`
      select user_id, name, password_hash, password_salt
      from rail_players
      where name_key = ${name.toLowerCase()}
    `;
    const player = rows[0];
    if (!player) return { ok: false, error: "No one rides under that name yet." };
    if (!player.password_hash || !player.password_salt) {
      return { ok: false, error: "That name has no password yet. Add one on the browser that claimed it." };
    }
    const hash = await hashPassword(password, player.password_salt);
    if (!safeEqual(hash, player.password_hash)) return { ok: false, error: "Wrong password." };
    await bindDevice(data.token, player.user_id);
    const deviceHash = await tokenHash(data.token);
    if (deviceHash) await absorbGuest(deviceHash, player.user_id);
    return { ok: true, name: player.name };
  });

export const setPassword = createServerFn({ method: "POST" })
  .validator((raw: { token?: string; password?: string } | undefined) => ({
    token: typeof raw?.token === "string" ? raw.token : "",
    password: typeof raw?.password === "string" ? raw.password : "",
  }))
  .handler(async ({ data }): Promise<Result> => {
    const user = await resolveUser(data.token);
    if (!user) return { ok: false, error: "Claim a name first." };
    if (isMine(user.has_password)) return { ok: false, error: "This name already has a password." };
    const password = cleanPassword(data.password);
    if (!password) return { ok: false, error: "Use a password of 6–64 characters." };
    const salt = randomHex(16);
    const hash = await hashPassword(password, salt);
    const sql = await getSql();
    const updated = await sql<{ name: string }>`
      update rail_players
      set password_hash = ${hash}, password_salt = ${salt}
      where user_id = ${user.user_id} and password_hash is null
      returning name
    `;
    if (!updated[0]) return { ok: false, error: "This name already has a password." };
    return { ok: true, name: updated[0].name };
  });

function cleanRunner(raw: string | undefined) {
  if (raw === "GIMBO") return "GIMBO";
  if (raw === "BOGGY" || raw === "BOGGO") return "BOGGY";
  if (raw === "PINKY") return "PINKY";
  if (raw === "KOKO") return "KOKO";
  if (raw === "SPOOKY") return "SPOOKY";
  if (raw === "RAMDAWG") return "RAMDAWG";
  if (raw === "OTTER") return "OTTER";
  if (raw === "FIGGE") return "FIGGE";
  if (raw === "THEHODLR") return "THEHODLR";
  if (raw === "AFTERAPE") return "AFTERAPE";
  if (raw === "DEADBEAVER") return "DEADBEAVER";
  if (raw === "QUIT") return "QUIT";
  if (raw === "DUPES") return "DUPES";
  if (raw === "BOGGYBOND") return "BOGGYBOND";
  if (raw === "GIGATRON") return "GIGATRON";
  if (raw === "GIMBOPOPE") return "GIMBOPOPE";
  if (raw === "GOLDFINGER") return "GOLDFINGER";
  if (raw === "BEEPLE") return "BEEPLE";
  if (raw === "SAINT") return "SAINT";
  if (raw === "DIBS") return "DIBS";
  if (raw === "SLIMSHADY") return "SLIMSHADY";
  if (raw === "LILREDMERCY") return "LILREDMERCY";
  if (raw === "BLACKNICHOLSON") return "BLACKNICHOLSON";
  if (raw === "GRIMYFRANKIE") return "GRIMYFRANKIE";
  if (raw === "DPUCK") return "DPUCK";
  if (raw === "RYOSHIPAIN") return "RYOSHIPAIN";
  if (raw === "JAFBOT") return "JAFBOT";
  if (raw === "J4VAN") return "J4VAN";
  if (raw === "LAMPSETERNAL") return "LAMPSETERNAL";
  if (raw === "CHRIS") return "CHRIS";
  if (raw === "BOGGYMOSIAC") return "BOGGYMOSIAC";
  if (raw === "BOGGYCLAUS") return "BOGGYCLAUS";
  if (raw === "BLACKBULL") return "BLACKBULL";
  if (raw === "SOLTRAIN") return "SOLTRAIN";
  if (raw === "DIPPY") return "DIPPY";
  if (raw === "CZ") return "CZ";
  if (raw === "GMA") return "GMA";
  if (raw === "GMAMUTANT") return "GMAMUTANT";
  if (raw === "SAMMI") return "SAMMI";
  if (raw === "RAF") return "RAF";
  if (raw === "RARA") return "RARA";
  if (raw === "ADAMWEITSMAN") return "ADAMWEITSMAN";
  if (raw === "DIIIRK") return "DIIIRK";
  if (raw === "NINA") return "NINA";
  if (raw === "JOKEROLYKOS") return "JOKEROLYKOS";
  if (raw === "AIOGYTTTV") return "AIOGYTTTV";
  if (raw === "SQUIDDY") return "SQUIDDY";
  if (raw === "THREE69") return "THREE69";
  if (raw === "ABPETH") return "ABPETH";
  if (raw === "JOKERSMUTANT") return "JOKERSMUTANT";
  if (raw === "ELIEN") return "ELIEN";
  if (raw === "XMASAPECAT") return "XMASAPECAT";
  if (raw === "POINTFARMCAP") return "POINTFARMCAP";
  if (raw === "JUNAIDSPRINCESS") return "JUNAIDSPRINCESS";
  if (raw === "FROSTYZ") return "FROSTYZ";
  if (raw === "GRATEFULAPE") return "GRATEFULAPE";
  if (raw === "TJTHECREATOR") return "TJTHECREATOR";
  if (raw === "LAMPSHADE") return "LAMPSHADE";
  if (raw === "TROPICAL") return "TROPICAL";
  if (raw === "MINISTER") return "MINISTER";
  if (raw === "LAMPEYE") return "LAMPEYE";
  if (raw === "MRBLACK") return "MRBLACK";
  return "APECAT";
}

function cleanSeconds(raw: unknown) {
  return Math.max(0, Math.min(21_600, Math.floor(Number(raw) || 0)));
}

const RUNNER_ORDER = ["APECAT", "BOGGY", "GIMBO", "PINKY", "KOKO", "SPOOKY", "RAMDAWG", "OTTER", "FIGGE", "THEHODLR", "AFTERAPE", "DEADBEAVER", "QUIT", "DUPES", "BOGGYBOND", "GIGATRON", "GIMBOPOPE", "GOLDFINGER", "BEEPLE", "SAINT", "DIBS", "SLIMSHADY", "LILREDMERCY", "BLACKNICHOLSON", "GRIMYFRANKIE", "DPUCK", "RYOSHIPAIN", "JAFBOT", "J4VAN", "LAMPSETERNAL", "CHRIS", "BOGGYMOSIAC", "BOGGYCLAUS", "BLACKBULL", "SOLTRAIN", "DIPPY", "CZ", "GMA", "GMAMUTANT", "SAMMI", "RAF", "RARA", "ADAMWEITSMAN", "DIIIRK", "NINA", "JOKEROLYKOS", "AIOGYTTTV", "SQUIDDY", "THREE69", "ABPETH", "JOKERSMUTANT", "ELIEN", "XMASAPECAT", "POINTFARMCAP", "JUNAIDSPRINCESS", "FROSTYZ", "GRATEFULAPE", "TJTHECREATOR", "LAMPSHADE", "TROPICAL", "MINISTER", "LAMPEYE", "MRBLACK"] as const;

export type PlaySlice = {
  seconds: number;
  runners: { name: (typeof RUNNER_ORDER)[number]; seconds: number }[];
};

export type SkullCounts = { shield: number; magnet: number; surge: number };

export const EMPTY_SKULLS: SkullCounts = { shield: 0, magnet: 0, surge: 0 };

export type RailStats = {
  global: PlaySlice & { players: number; coins: number; skulls: SkullCounts; diamonds: number };
  personal: PlaySlice & { best: number; coins: number; rank: number | null; skulls: SkullCounts; diamonds: number };
};

function sliceFrom(rows: { runner: string; seconds: number }[], seconds: number): PlaySlice {
  const byName = new Map(rows.map((row) => [row.runner, Number(row.seconds) || 0]));
  return {
    seconds,
    runners: RUNNER_ORDER.map((name) => ({ name, seconds: byName.get(name) ?? 0 })),
  };
}

export const beginRun = createServerFn({ method: "POST" })
  .validator((input: { token?: string } | undefined) => (typeof input?.token === "string" ? input.token : ""))
  .handler(async ({ data: token }) => {
    const key = await tokenHash(token);
    if (!key) return { ok: false as const };
    const sql = await getSql();
    const live = await sql<{ meters: number; idle: number }>`
      select meters::int as meters,
             extract(epoch from (clock_timestamp() - touched_at))::float as idle
      from rail_open_run
      where person_key = ${key}
    `;
    const row = live[0];
    if (row && row.meters > 0 && row.idle < 15) return { ok: true as const };
    await sql`
      insert into rail_open_run (person_key, started_at, touched_at, meters, coins, played, spare, shields, magnets, surges)
      values (${key}, now(), now(), 0, 0, 0, ${RUN_SPARE}, 0, 0, 0)
      on conflict (person_key) do update
      set started_at = now(), touched_at = now(), meters = 0, coins = 0, played = 0, spare = ${RUN_SPARE},
          shields = 0, magnets = 0, surges = 0
    `;
    return { ok: true as const };
  });

export const tickRun = createServerFn({ method: "POST" })
  .validator((input: { token?: string; meters?: number; coins?: number; score?: number; shields?: number; magnets?: number; surges?: number }) => ({
    token: typeof input?.token === "string" ? input.token : "",
    meters: Math.max(0, Math.min(1_000_000, Math.floor(Number(input?.meters) || 0))),
    coins: Math.max(0, Math.min(1_000_000, Math.floor(Number(input?.coins) || 0))),
    score: Math.max(0, Math.min(10_000_000, Math.floor(Number(input?.score) || 0))),
    shields: input?.shields == null ? -1 : cleanCount(input.shields),
    magnets: input?.magnets == null ? -1 : cleanCount(input.magnets),
    surges: input?.surges == null ? -1 : cleanCount(input.surges),
  }))
  .handler(async ({ data }) => {
    const key = await tokenHash(data.token);
    if (!key || !scoreFits(data.meters, data.coins, data.score)) return { ok: false as const };
    const sql = await getSql();
    const rows = await sql<{ meters: number; coins: number; gap: number; played: number; spare: number; shields: number; magnets: number; surges: number }>`
      select meters::int as meters,
             coins::int as coins,
             played::float as played,
             spare::int as spare,
             shields::int as shields,
             magnets::int as magnets,
             surges::int as surges,
             extract(epoch from (clock_timestamp() - touched_at))::float as gap
      from rail_open_run
      where person_key = ${key}
    `;
    const open = rows[0];
    if (!open) return { ok: false as const };
    const heldMeters = Number(open.meters) || 0;
    const heldCoins = Number(open.coins) || 0;
    const gap = Math.max(0, Number(open.gap) || 0);
    const spare = Math.max(0, Number(open.spare) || 0);
    if (data.meters < heldMeters || data.coins < heldCoins) return { ok: false as const };
    const legal = metersGranted(heldMeters, gap, Math.min(spare, 48));
    const ahead = data.meters > legal;
    if (!ahead && !scoreFits(data.meters, data.coins, data.score)) return { ok: false as const };
    const nextMeters = Math.min(data.meters, legal);
    if (nextMeters <= heldMeters) return { ok: false as const };
    let nextCoins = Math.min(data.coins, maxCoinsFor(nextMeters));
    if (nextCoins < heldCoins) nextCoins = heldCoins;
    const nextSpare = spareAfter(heldMeters, gap, nextMeters, spare);
    const gained = Math.min(gap, TICK_WINDOW_SEC);
    const played = (Number(open.played) || 0) + gained;
    const shields = fitPickup(Number(open.shields) || 0, data.shields, gap, nextMeters);
    const magnets = fitPickup(Number(open.magnets) || 0, data.magnets, gap, nextMeters);
    const surges = fitPickup(Number(open.surges) || 0, data.surges, gap, nextMeters);
    const updated = await sql`
      update rail_open_run
      set meters = ${nextMeters},
          coins = ${nextCoins},
          played = ${played},
          spare = ${nextSpare},
          shields = ${shields},
          magnets = ${magnets},
          surges = ${surges},
          touched_at = clock_timestamp()
      where person_key = ${key}
        and meters <= ${nextMeters}
        and coins <= ${nextCoins}
      returning meters
    `;
    return { ok: Boolean(updated[0]) as boolean };
  });

async function takeGranted(token: string, meters: number, coins: number, score: number) {
  const key = await tokenHash(token);
  if (!key || meters < 8 || !scoreFits(meters, coins, score)) return null;
  const sql = await getSql();
  const rows = await sql<{ meters: number; gap: number; elapsed: number; played: number; spare: number; shields: number; magnets: number; surges: number }>`
    select meters::int as meters,
           played::float as played,
           spare::int as spare,
           shields::int as shields,
           magnets::int as magnets,
           surges::int as surges,
           extract(epoch from (clock_timestamp() - touched_at))::float as gap,
           extract(epoch from (clock_timestamp() - started_at))::float as elapsed
    from rail_open_run
    where person_key = ${key}
  `;
  const open = rows[0];
  if (!open) return null;
  const elapsed = Math.max(0, Number(open.elapsed) || 0);
  const heldMeters = Number(open.meters) || 0;
  const gap = Math.max(0, Number(open.gap) || 0);
  const banked = Number(open.played) || 0;
  const spare = Math.max(0, Number(open.spare) || 0);
  const tailSpare = Math.min(spare, 48);
  const capMeters = Math.min(
    metersGranted(heldMeters, gap, tailSpare),
    Math.floor(SPEED_CAP * elapsed) + 1 + tailSpare,
  );
  // A brand-new run just replaced this one. Leave it so the new run can finish.
  if (heldMeters < 30 && elapsed < 20 && meters > capMeters) return null;
  await sql`delete from rail_open_run where person_key = ${key}`;
  if (banked < 0.4) return null;
  const watched = fitWatchedRun(meters, coins, score, capMeters);
  if (!watched || watched.meters < 8) return null;
  const tail = meters > heldMeters ? Math.min(gap, TICK_WINDOW_SEC) : 0;
  const played = activeSeconds(watched.meters, banked, elapsed, tail);
  if (!scoreWithinTime(watched.score, played)) return null;
  const seconds = Math.max(1, Math.round(played));
  return {
    seconds,
    meters: watched.meters,
    coins: watched.coins,
    score: watched.score,
    shields: Number(open.shields) || 0,
    magnets: Number(open.magnets) || 0,
    surges: Number(open.surges) || 0,
  };
}

function cleanCount(raw: unknown) {
  return Math.max(0, Math.min(10_000, Math.floor(Number(raw) || 0)));
}

/** A check-in can only add a few pickups. The banked count never jumps to a made-up total. */
function fitPickup(held: number, reported: number, gap: number, meters: number) {
  if (reported < 0) return clampSkull(held, meters);
  const room = held + Math.max(1, Math.min(4, Math.ceil(Math.max(0, gap)) + 1));
  return clampSkull(Math.min(Math.max(held, reported), room), meters);
}

function clampSkull(count: number, meters: number) {
  return Math.min(count, Math.floor(Math.max(0, meters) / 8) + 8);
}

async function skullTotals(personKey?: string): Promise<SkullCounts> {
  const sql = await getSql();
  const rows = personKey
    ? await sql<{ shield: number; magnet: number; surge: number }>`
        select coalesce(sum(shields), 0)::int as shield,
               coalesce(sum(magnets), 0)::int as magnet,
               coalesce(sum(surges), 0)::int as surge
        from rail_play
        where person_key = ${personKey}
          and (
            (meters >= 8 and seconds >= 1 and seconds <= (meters / 12.0) + 90)
            or (meters = 0 and seconds between 1 and 900)
          )
      `
    : await sql<{ shield: number; magnet: number; surge: number }>`
        select coalesce(sum(shields), 0)::int as shield,
               coalesce(sum(magnets), 0)::int as magnet,
               coalesce(sum(surges), 0)::int as surge
        from rail_play
        where (
          meters >= 8 and seconds >= 1 and seconds <= (meters / 12.0) + 90
        ) or (
          meters = 0 and seconds between 1 and 900
        )
      `;
  const row = rows[0];
  return {
    shield: Number(row?.shield) || 0,
    magnet: Number(row?.magnet) || 0,
    surge: Number(row?.surge) || 0,
  };
}

async function diamondTotals(personKey?: string) {
  const sql = await getSql();
  const rows = personKey
    ? await sql<{ skulls: number }>`
        select coalesce(sum(skulls), 0)::int as skulls
        from rail_diamond
        where person_key = ${personKey}
      `
    : await sql<{ skulls: number }>`
        select coalesce(sum(skulls), 0)::int as skulls
        from rail_diamond
      `;
  return Number(rows[0]?.skulls) || 0;
}

const UNLOCK_COST = 169;
const REWARD_DROP = "crystal-169-14";

type EarnedGoal = { id: string; skulls: number };
type RewardState = "open" | "claimed" | "closed";

async function rewardState(userId: string | null): Promise<RewardState> {
  const sql = await getSql();
  const drop = await sql<{ open: number }>`
    select (ends_at > now())::int as open
    from rail_reward_drop
    where id = ${REWARD_DROP}
  `;
  if (Number(drop[0]?.open) !== 1) return "closed";
  if (!userId) return "open";
  const claimed = await sql<{ user_id: string }>`
    select user_id from rail_reward_claim
    where user_id = ${userId}
      and drop_id = ${REWARD_DROP}
  `;
  return claimed[0] ? "claimed" : "open";
}

function emptyWallet() {
  return {
    ok: false as const,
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
    fill: 0,
    paid: [] as string[],
    daily: emptyTally(),
    weekly: emptyTally(),
    earned: [] as EarnedGoal[],
    reward: "closed" as RewardState,
  };
}

function periodEnd(start: string, days: number) {
  const day = new Date(`${start}T00:00:00.000Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString();
}

async function absorbGuest(hash: string, userId: string) {
  const guest = `g:${hash}`;
  if (!userId || guest === userId) return;
  const sql = await getSql();
  await sql`update rail_play set person_key = ${userId} where person_key = ${guest}`;
  await sql`
    insert into rail_goal_pay (person_key, period_key, goal_id, skulls)
    select ${userId}, period_key, goal_id, skulls
    from rail_goal_pay
    where person_key = ${guest}
    on conflict (person_key, period_key, goal_id) do nothing
  `;
  await sql`delete from rail_goal_pay where person_key = ${guest}`;
  await sql`
    with guest_row as (
      select skulls, pinky, koko, spooky, ramdawg, otter, figge, thehodlr, afterape, deadbeaver, quit, dupes, boggybond, gigatron, gimbopope, goldfinger, beeple, saint, dibs, slimshady, lilredmercy, blacknicholson, grimyfrankie, dpuck, ryoshipain, jafbot, j4van, lampseternal, chris, boggymosiac, boggyclaus, blackbull, soltrain, dippy, cz, gma, gmamutant, sammi, raf, rara, adamweitsman, diiirk, nina, jokerolykos, aiogytttv, squiddy, three69, abpeth, jokersmutant, elien, pointfarmcap, junaidsprincess, frostyz, gratefulape, tjthecreator, lampshade, tropical, minister, lampeye, mrblack, pickup_mark, pickup_paid
      from rail_diamond
      where person_key = ${guest}
    ),
    cleared as (
      update rail_diamond
      set skulls = 0, pickup_mark = 0, pickup_paid = 0
      where person_key = ${guest}
    )
    insert into rail_diamond (person_key, skulls, pinky, koko, spooky, ramdawg, otter, figge, thehodlr, afterape, deadbeaver, quit, dupes, boggybond, gigatron, gimbopope, goldfinger, beeple, saint, dibs, slimshady, lilredmercy, blacknicholson, grimyfrankie, dpuck, ryoshipain, jafbot, j4van, lampseternal, chris, boggymosiac, boggyclaus, blackbull, soltrain, dippy, cz, gma, gmamutant, sammi, raf, rara, adamweitsman, diiirk, nina, jokerolykos, aiogytttv, squiddy, three69, abpeth, jokersmutant, elien, pointfarmcap, junaidsprincess, frostyz, gratefulape, tjthecreator, lampshade, tropical, minister, lampeye, mrblack, pickup_mark, pickup_paid)
    select ${userId}, skulls, pinky, koko, spooky, ramdawg, otter, figge, thehodlr, afterape, deadbeaver, quit, dupes, boggybond, gigatron, gimbopope, goldfinger, beeple, saint, dibs, slimshady, lilredmercy, blacknicholson, grimyfrankie, dpuck, ryoshipain, jafbot, j4van, lampseternal, chris, boggymosiac, boggyclaus, blackbull, soltrain, dippy, cz, gma, gmamutant, sammi, raf, rara, adamweitsman, diiirk, nina, jokerolykos, aiogytttv, squiddy, three69, abpeth, jokersmutant, elien, pointfarmcap, junaidsprincess, frostyz, gratefulape, tjthecreator, lampshade, tropical, minister, lampeye, mrblack, pickup_mark, pickup_paid from guest_row
    on conflict (person_key) do update
    set skulls = rail_diamond.skulls + excluded.skulls,
        pinky = greatest(rail_diamond.pinky, excluded.pinky),
        koko = greatest(rail_diamond.koko, excluded.koko),
        spooky = greatest(rail_diamond.spooky, excluded.spooky),
        ramdawg = greatest(rail_diamond.ramdawg, excluded.ramdawg),
        otter = greatest(rail_diamond.otter, excluded.otter),
        figge = greatest(rail_diamond.figge, excluded.figge),
        thehodlr = greatest(rail_diamond.thehodlr, excluded.thehodlr),
        afterape = greatest(rail_diamond.afterape, excluded.afterape),
        deadbeaver = greatest(rail_diamond.deadbeaver, excluded.deadbeaver),
        quit = greatest(rail_diamond.quit, excluded.quit),
        dupes = greatest(rail_diamond.dupes, excluded.dupes),
        boggybond = greatest(rail_diamond.boggybond, excluded.boggybond),
        gigatron = greatest(rail_diamond.gigatron, excluded.gigatron),
        gimbopope = greatest(rail_diamond.gimbopope, excluded.gimbopope),
        goldfinger = greatest(rail_diamond.goldfinger, excluded.goldfinger),
        beeple = greatest(rail_diamond.beeple, excluded.beeple),
        saint = greatest(rail_diamond.saint, excluded.saint),
        dibs = greatest(rail_diamond.dibs, excluded.dibs),
        slimshady = greatest(rail_diamond.slimshady, excluded.slimshady),
        lilredmercy = greatest(rail_diamond.lilredmercy, excluded.lilredmercy),
        blacknicholson = greatest(rail_diamond.blacknicholson, excluded.blacknicholson),
        grimyfrankie = greatest(rail_diamond.grimyfrankie, excluded.grimyfrankie),
        dpuck = greatest(rail_diamond.dpuck, excluded.dpuck),
        ryoshipain = greatest(rail_diamond.ryoshipain, excluded.ryoshipain),
        jafbot = greatest(rail_diamond.jafbot, excluded.jafbot),
        j4van = greatest(rail_diamond.j4van, excluded.j4van),
        lampseternal = greatest(rail_diamond.lampseternal, excluded.lampseternal),
        chris = greatest(rail_diamond.chris, excluded.chris),
        boggymosiac = greatest(rail_diamond.boggymosiac, excluded.boggymosiac),
        boggyclaus = greatest(rail_diamond.boggyclaus, excluded.boggyclaus),
        blackbull = greatest(rail_diamond.blackbull, excluded.blackbull),
        soltrain = greatest(rail_diamond.soltrain, excluded.soltrain),
        dippy = greatest(rail_diamond.dippy, excluded.dippy),
        cz = greatest(rail_diamond.cz, excluded.cz),
        gma = greatest(rail_diamond.gma, excluded.gma),
        gmamutant = greatest(rail_diamond.gmamutant, excluded.gmamutant),
        sammi = greatest(rail_diamond.sammi, excluded.sammi),
        raf = greatest(rail_diamond.raf, excluded.raf),
        rara = greatest(rail_diamond.rara, excluded.rara),
        adamweitsman = greatest(rail_diamond.adamweitsman, excluded.adamweitsman),
        diiirk = greatest(rail_diamond.diiirk, excluded.diiirk),
        nina = greatest(rail_diamond.nina, excluded.nina),
        jokerolykos = greatest(rail_diamond.jokerolykos, excluded.jokerolykos),
        aiogytttv = greatest(rail_diamond.aiogytttv, excluded.aiogytttv),
        squiddy = greatest(rail_diamond.squiddy, excluded.squiddy),
        three69 = greatest(rail_diamond.three69, excluded.three69),
        abpeth = greatest(rail_diamond.abpeth, excluded.abpeth),
        jokersmutant = greatest(rail_diamond.jokersmutant, excluded.jokersmutant),
        elien = greatest(rail_diamond.elien, excluded.elien),
        pointfarmcap = greatest(rail_diamond.pointfarmcap, excluded.pointfarmcap),
        junaidsprincess = greatest(rail_diamond.junaidsprincess, excluded.junaidsprincess),
        frostyz = greatest(rail_diamond.frostyz, excluded.frostyz),
        gratefulape = greatest(rail_diamond.gratefulape, excluded.gratefulape),
        tjthecreator = greatest(rail_diamond.tjthecreator, excluded.tjthecreator),
        lampshade = greatest(rail_diamond.lampshade, excluded.lampshade),
        tropical = greatest(rail_diamond.tropical, excluded.tropical),
        minister = greatest(rail_diamond.minister, excluded.minister),
        lampeye = greatest(rail_diamond.lampeye, excluded.lampeye),
        mrblack = greatest(rail_diamond.mrblack, excluded.mrblack),
        pickup_mark = rail_diamond.pickup_mark + excluded.pickup_mark,
        pickup_paid = rail_diamond.pickup_paid + excluded.pickup_paid
  `;
  await sql`
    update rail_diamond as saved
    set pinky = greatest(saved.pinky, guest.pinky),
        koko = greatest(saved.koko, guest.koko),
        spooky = greatest(saved.spooky, guest.spooky),
        ramdawg = greatest(saved.ramdawg, guest.ramdawg),
        otter = greatest(saved.otter, guest.otter),
        figge = greatest(saved.figge, guest.figge),
        thehodlr = greatest(saved.thehodlr, guest.thehodlr),
        afterape = greatest(saved.afterape, guest.afterape),
        deadbeaver = greatest(saved.deadbeaver, guest.deadbeaver),
        quit = greatest(saved.quit, guest.quit),
        dupes = greatest(saved.dupes, guest.dupes),
        boggybond = greatest(saved.boggybond, guest.boggybond),
        gigatron = greatest(saved.gigatron, guest.gigatron),
        gimbopope = greatest(saved.gimbopope, guest.gimbopope),
        goldfinger = greatest(saved.goldfinger, guest.goldfinger),
        beeple = greatest(saved.beeple, guest.beeple),
        saint = greatest(saved.saint, guest.saint),
        dibs = greatest(saved.dibs, guest.dibs),
        slimshady = greatest(saved.slimshady, guest.slimshady),
        lilredmercy = greatest(saved.lilredmercy, guest.lilredmercy),
        blacknicholson = greatest(saved.blacknicholson, guest.blacknicholson),
        grimyfrankie = greatest(saved.grimyfrankie, guest.grimyfrankie),
        dpuck = greatest(saved.dpuck, guest.dpuck),
        ryoshipain = greatest(saved.ryoshipain, guest.ryoshipain),
        jafbot = greatest(saved.jafbot, guest.jafbot),
        j4van = greatest(saved.j4van, guest.j4van),
        lampseternal = greatest(saved.lampseternal, guest.lampseternal),
        chris = greatest(saved.chris, guest.chris),
        boggymosiac = greatest(saved.boggymosiac, guest.boggymosiac),
        boggyclaus = greatest(saved.boggyclaus, guest.boggyclaus),
        blackbull = greatest(saved.blackbull, guest.blackbull),
        soltrain = greatest(saved.soltrain, guest.soltrain),
        dippy = greatest(saved.dippy, guest.dippy),
        cz = greatest(saved.cz, guest.cz),
        gma = greatest(saved.gma, guest.gma),
        gmamutant = greatest(saved.gmamutant, guest.gmamutant),
        sammi = greatest(saved.sammi, guest.sammi),
        raf = greatest(saved.raf, guest.raf),
        rara = greatest(saved.rara, guest.rara),
        adamweitsman = greatest(saved.adamweitsman, guest.adamweitsman),
        diiirk = greatest(saved.diiirk, guest.diiirk),
        nina = greatest(saved.nina, guest.nina),
        jokerolykos = greatest(saved.jokerolykos, guest.jokerolykos),
        aiogytttv = greatest(saved.aiogytttv, guest.aiogytttv),
        squiddy = greatest(saved.squiddy, guest.squiddy),
        three69 = greatest(saved.three69, guest.three69),
        abpeth = greatest(saved.abpeth, guest.abpeth),
        jokersmutant = greatest(saved.jokersmutant, guest.jokersmutant),
        elien = greatest(saved.elien, guest.elien),
        pointfarmcap = greatest(saved.pointfarmcap, guest.pointfarmcap),
        junaidsprincess = greatest(saved.junaidsprincess, guest.junaidsprincess),
        frostyz = greatest(saved.frostyz, guest.frostyz),
        gratefulape = greatest(saved.gratefulape, guest.gratefulape),
        tjthecreator = greatest(saved.tjthecreator, guest.tjthecreator),
        lampshade = greatest(saved.lampshade, guest.lampshade),
        tropical = greatest(saved.tropical, guest.tropical),
        minister = greatest(saved.minister, guest.minister),
        lampeye = greatest(saved.lampeye, guest.lampeye),
        mrblack = greatest(saved.mrblack, guest.mrblack)
    from rail_diamond as guest
    where saved.person_key = ${userId}
      and guest.person_key = ${guest}
  `;
}

async function playTally(personKey: string, start: string, end: string): Promise<Tally> {
  const sql = await getSql();
  const rows = await sql<{
    runs: number;
    coins: number;
    meters: number;
    best_score: number;
    best_meters: number;
    shields: number;
    magnets: number;
    surges: number;
    apecat: number;
    boggy: number;
    gimbo: number;
    pinky: number;
    koko: number;
    spooky: number;
    ramdawg: number;
    otter: number;
    figge: number;
    thehodlr: number;
    afterape: number;
    deadbeaver: number;
    quit: number;
    dupes: number;
    boggybond: number;
    gigatron: number;
    gimbopope: number;
    goldfinger: number;
    beeple: number;
    saint: number;
    dibs: number;
    slimshady: number;
    lilredmercy: number;
    blacknicholson: number;
    grimyfrankie: number;
    dpuck: number;
    ryoshipain: number;
    jafbot: number;
    j4van: number;
    lampseternal: number;
    chris: number;
    boggymosiac: number;
    boggyclaus: number;
    blackbull: number;
    soltrain: number;
    dippy: number;
    cz: number;
    gma: number;
    gmamutant: number;
    sammi: number;
    raf: number;
    rara: number;
    adamweitsman: number;
    diiirk: number;
    nina: number;
    jokerolykos: number;
    aiogytttv: number;
    squiddy: number;
    three69: number;
    abpeth: number;
    jokersmutant: number;
    elien: number;
    xmasapecat: number;
    pointfarmcap: number;
    junaidsprincess: number;
    frostyz: number;
    gratefulape: number;
    tjthecreator: number;
    lampshade: number;
    tropical: number;
    minister: number;
    lampeye: number;
    mrblack: number;
  }>`
    select count(*)::int as runs,
           coalesce(sum(coins), 0)::int as coins,
           coalesce(sum(meters), 0)::int as meters,
           coalesce(max(score), 0)::int as best_score,
           coalesce(max(meters), 0)::int as best_meters,
           coalesce(sum(shields), 0)::int as shields,
           coalesce(sum(magnets), 0)::int as magnets,
           coalesce(sum(surges), 0)::int as surges,
           coalesce(sum(case when runner = 'APECAT' then 1 else 0 end), 0)::int as apecat,
           coalesce(sum(case when runner in ('BOGGY', 'BOGGO') then 1 else 0 end), 0)::int as boggy,
           coalesce(sum(case when runner = 'GIMBO' then 1 else 0 end), 0)::int as gimbo,
           coalesce(sum(case when runner = 'PINKY' then 1 else 0 end), 0)::int as pinky,
           coalesce(sum(case when runner = 'KOKO' then 1 else 0 end), 0)::int as koko,
           coalesce(sum(case when runner = 'SPOOKY' then 1 else 0 end), 0)::int as spooky,
           coalesce(sum(case when runner = 'RAMDAWG' then 1 else 0 end), 0)::int as ramdawg,
           coalesce(sum(case when runner = 'OTTER' then 1 else 0 end), 0)::int as otter,
           coalesce(sum(case when runner = 'FIGGE' then 1 else 0 end), 0)::int as figge,
           coalesce(sum(case when runner = 'THEHODLR' then 1 else 0 end), 0)::int as thehodlr,
           coalesce(sum(case when runner = 'AFTERAPE' then 1 else 0 end), 0)::int as afterape,
           coalesce(sum(case when runner = 'DEADBEAVER' then 1 else 0 end), 0)::int as deadbeaver,
           coalesce(sum(case when runner = 'QUIT' then 1 else 0 end), 0)::int as quit,
           coalesce(sum(case when runner = 'DUPES' then 1 else 0 end), 0)::int as dupes,
           coalesce(sum(case when runner = 'BOGGYBOND' then 1 else 0 end), 0)::int as boggybond,
           coalesce(sum(case when runner = 'GIGATRON' then 1 else 0 end), 0)::int as gigatron,
           coalesce(sum(case when runner = 'GIMBOPOPE' then 1 else 0 end), 0)::int as gimbopope,
           coalesce(sum(case when runner = 'GOLDFINGER' then 1 else 0 end), 0)::int as goldfinger,
           coalesce(sum(case when runner = 'BEEPLE' then 1 else 0 end), 0)::int as beeple,
           coalesce(sum(case when runner = 'SAINT' then 1 else 0 end), 0)::int as saint,
           coalesce(sum(case when runner = 'DIBS' then 1 else 0 end), 0)::int as dibs,
           coalesce(sum(case when runner = 'SLIMSHADY' then 1 else 0 end), 0)::int as slimshady,
           coalesce(sum(case when runner = 'LILREDMERCY' then 1 else 0 end), 0)::int as lilredmercy,
           coalesce(sum(case when runner = 'BLACKNICHOLSON' then 1 else 0 end), 0)::int as blacknicholson,
           coalesce(sum(case when runner = 'GRIMYFRANKIE' then 1 else 0 end), 0)::int as grimyfrankie,
           coalesce(sum(case when runner = 'DPUCK' then 1 else 0 end), 0)::int as dpuck,
           coalesce(sum(case when runner = 'RYOSHIPAIN' then 1 else 0 end), 0)::int as ryoshipain,
           coalesce(sum(case when runner = 'JAFBOT' then 1 else 0 end), 0)::int as jafbot,
           coalesce(sum(case when runner = 'J4VAN' then 1 else 0 end), 0)::int as j4van,
           coalesce(sum(case when runner = 'LAMPSETERNAL' then 1 else 0 end), 0)::int as lampseternal,
           coalesce(sum(case when runner = 'CHRIS' then 1 else 0 end), 0)::int as chris,
           coalesce(sum(case when runner = 'BOGGYMOSIAC' then 1 else 0 end), 0)::int as boggymosiac,
           coalesce(sum(case when runner = 'BOGGYCLAUS' then 1 else 0 end), 0)::int as boggyclaus,
           coalesce(sum(case when runner = 'BLACKBULL' then 1 else 0 end), 0)::int as blackbull,
           coalesce(sum(case when runner = 'SOLTRAIN' then 1 else 0 end), 0)::int as soltrain,
           coalesce(sum(case when runner = 'DIPPY' then 1 else 0 end), 0)::int as dippy,
           coalesce(sum(case when runner = 'CZ' then 1 else 0 end), 0)::int as cz,
           coalesce(sum(case when runner = 'GMA' then 1 else 0 end), 0)::int as gma,
           coalesce(sum(case when runner = 'GMAMUTANT' then 1 else 0 end), 0)::int as gmamutant,
           coalesce(sum(case when runner = 'SAMMI' then 1 else 0 end), 0)::int as sammi,
           coalesce(sum(case when runner = 'RAF' then 1 else 0 end), 0)::int as raf,
           coalesce(sum(case when runner = 'RARA' then 1 else 0 end), 0)::int as rara,
           coalesce(sum(case when runner = 'ADAMWEITSMAN' then 1 else 0 end), 0)::int as adamweitsman,
           coalesce(sum(case when runner = 'DIIIRK' then 1 else 0 end), 0)::int as diiirk,
           coalesce(sum(case when runner = 'NINA' then 1 else 0 end), 0)::int as nina,
           coalesce(sum(case when runner = 'JOKEROLYKOS' then 1 else 0 end), 0)::int as jokerolykos,
           coalesce(sum(case when runner = 'AIOGYTTTV' then 1 else 0 end), 0)::int as aiogytttv,
           coalesce(sum(case when runner = 'SQUIDDY' then 1 else 0 end), 0)::int as squiddy,
           coalesce(sum(case when runner = 'THREE69' then 1 else 0 end), 0)::int as three69,
           coalesce(sum(case when runner = 'ABPETH' then 1 else 0 end), 0)::int as abpeth,
           coalesce(sum(case when runner = 'JOKERSMUTANT' then 1 else 0 end), 0)::int as jokersmutant,
           coalesce(sum(case when runner = 'ELIEN' then 1 else 0 end), 0)::int as elien,
           coalesce(sum(case when runner = 'XMASAPECAT' then 1 else 0 end), 0)::int as xmasapecat,
           coalesce(sum(case when runner = 'POINTFARMCAP' then 1 else 0 end), 0)::int as pointfarmcap,
           coalesce(sum(case when runner = 'JUNAIDSPRINCESS' then 1 else 0 end), 0)::int as junaidsprincess,
           coalesce(sum(case when runner = 'FROSTYZ' then 1 else 0 end), 0)::int as frostyz,
           coalesce(sum(case when runner = 'GRATEFULAPE' then 1 else 0 end), 0)::int as gratefulape,
           coalesce(sum(case when runner = 'TJTHECREATOR' then 1 else 0 end), 0)::int as tjthecreator,
           coalesce(sum(case when runner = 'LAMPSHADE' then 1 else 0 end), 0)::int as lampshade,
           coalesce(sum(case when runner = 'TROPICAL' then 1 else 0 end), 0)::int as tropical,
           coalesce(sum(case when runner = 'MINISTER' then 1 else 0 end), 0)::int as minister,
           coalesce(sum(case when runner = 'LAMPEYE' then 1 else 0 end), 0)::int as lampeye,
           coalesce(sum(case when runner = 'MRBLACK' then 1 else 0 end), 0)::int as mrblack
    from rail_play
    where person_key = ${personKey}
      and created_at >= ${start}::timestamptz
      and created_at < ${end}::timestamptz
      and meters >= 8
      and seconds >= 1
      and seconds <= (meters / 12.0) + 90
  `;
  const row = rows[0];
  const tally = emptyTally();
  if (!row) return tally;
  tally.runs = Number(row.runs) || 0;
  tally.coins = Number(row.coins) || 0;
  tally.meters = Number(row.meters) || 0;
  tally.bestScore = Number(row.best_score) || 0;
  tally.bestMeters = Number(row.best_meters) || 0;
  tally.shields = Number(row.shields) || 0;
  tally.magnets = Number(row.magnets) || 0;
  tally.surges = Number(row.surges) || 0;
  tally.rides = {
    APECAT: Number(row.apecat) || 0,
    BOGGY: Number(row.boggy) || 0,
    GIMBO: Number(row.gimbo) || 0,
    PINKY: Number(row.pinky) || 0,
    KOKO: Number(row.koko) || 0,
    SPOOKY: Number(row.spooky) || 0,
    RAMDAWG: Number(row.ramdawg) || 0,
    OTTER: Number(row.otter) || 0,
    FIGGE: Number(row.figge) || 0,
    THEHODLR: Number(row.thehodlr) || 0,
    AFTERAPE: Number(row.afterape) || 0,
    DEADBEAVER: Number(row.deadbeaver) || 0,
    QUIT: Number(row.quit) || 0,
    DUPES: Number(row.dupes) || 0,
    BOGGYBOND: Number(row.boggybond) || 0,
    GIGATRON: Number(row.gigatron) || 0,
    GIMBOPOPE: Number(row.gimbopope) || 0,
    GOLDFINGER: Number(row.goldfinger) || 0,
    BEEPLE: Number(row.beeple) || 0,
    SAINT: Number(row.saint) || 0,
    DIBS: Number(row.dibs) || 0,
    SLIMSHADY: Number(row.slimshady) || 0,
    LILREDMERCY: Number(row.lilredmercy) || 0,
    BLACKNICHOLSON: Number(row.blacknicholson) || 0,
    GRIMYFRANKIE: Number(row.grimyfrankie) || 0,
    DPUCK: Number(row.dpuck) || 0,
    RYOSHIPAIN: Number(row.ryoshipain) || 0,
    JAFBOT: Number(row.jafbot) || 0,
    J4VAN: Number(row.j4van) || 0,
    LAMPSETERNAL: Number(row.lampseternal) || 0,
    CHRIS: Number(row.chris) || 0,
    BOGGYMOSIAC: Number(row.boggymosiac) || 0,
    BOGGYCLAUS: Number(row.boggyclaus) || 0,
    BLACKBULL: Number(row.blackbull) || 0,
    SOLTRAIN: Number(row.soltrain) || 0,
    DIPPY: Number(row.dippy) || 0,
    CZ: Number(row.cz) || 0,
    GMA: Number(row.gma) || 0,
    GMAMUTANT: Number(row.gmamutant) || 0,
    SAMMI: Number(row.sammi) || 0,
    RAF: Number(row.raf) || 0,
    RARA: Number(row.rara) || 0,
    ADAMWEITSMAN: Number(row.adamweitsman) || 0,
    DIIIRK: Number(row.diiirk) || 0,
    NINA: Number(row.nina) || 0,
    JOKEROLYKOS: Number(row.jokerolykos) || 0,
    AIOGYTTTV: Number(row.aiogytttv) || 0,
    SQUIDDY: Number(row.squiddy) || 0,
    THREE69: Number(row.three69) || 0,
    ABPETH: Number(row.abpeth) || 0,
    JOKERSMUTANT: Number(row.jokersmutant) || 0,
    ELIEN: Number(row.elien) || 0,
    XMASAPECAT: Number(row.xmasapecat) || 0,
    POINTFARMCAP: Number(row.pointfarmcap) || 0,
    JUNAIDSPRINCESS: Number(row.junaidsprincess) || 0,
    FROSTYZ: Number(row.frostyz) || 0,
    GRATEFULAPE: Number(row.gratefulape) || 0,
    TJTHECREATOR: Number(row.tjthecreator) || 0,
    LAMPSHADE: Number(row.lampshade) || 0,
    TROPICAL: Number(row.tropical) || 0,
    MINISTER: Number(row.minister) || 0,
    LAMPEYE: Number(row.lampeye) || 0,
    MRBLACK: Number(row.mrblack) || 0,
  };
  return tally;
}

async function creditGoals(personKey: string) {
  const day = utcDay();
  const week = utcWeek();
  const daily = await playTally(personKey, `${day}T00:00:00.000Z`, periodEnd(day, 1));
  const weekly = await playTally(personKey, `${week}T00:00:00.000Z`, periodEnd(week, 7));
  const sql = await getSql();
  const flags = await sql<{ pinky: number; koko: number; spooky: number; ramdawg: number; otter: number; figge: number; thehodlr: number; afterape: number; deadbeaver: number; quit: number; dupes: number; boggybond: number; gigatron: number; gimbopope: number; goldfinger: number; beeple: number; saint: number; dibs: number; slimshady: number; lilredmercy: number; blacknicholson: number; grimyfrankie: number; dpuck: number; ryoshipain: number; jafbot: number; j4van: number; lampseternal: number; chris: number; boggymosiac: number; boggyclaus: number; blackbull: number; soltrain: number; dippy: number; cz: number; gma: number; gmamutant: number; sammi: number; raf: number; rara: number; adamweitsman: number; diiirk: number; nina: number; jokerolykos: number; aiogytttv: number; squiddy: number; three69: number; abpeth: number; jokersmutant: number; elien: number; pointfarmcap: number; junaidsprincess: number; frostyz: number; gratefulape: number; tjthecreator: number; lampshade: number; tropical: number; minister: number; lampeye: number; mrblack: number }>`
    select pinky::int as pinky, koko::int as koko, spooky::int as spooky, ramdawg::int as ramdawg, otter::int as otter, figge::int as figge, thehodlr::int as thehodlr, afterape::int as afterape, deadbeaver::int as deadbeaver, quit::int as quit, dupes::int as dupes, boggybond::int as boggybond, gigatron::int as gigatron, gimbopope::int as gimbopope, goldfinger::int as goldfinger, beeple::int as beeple, saint::int as saint, dibs::int as dibs, slimshady::int as slimshady, lilredmercy::int as lilredmercy, blacknicholson::int as blacknicholson, grimyfrankie::int as grimyfrankie, dpuck::int as dpuck, ryoshipain::int as ryoshipain, jafbot::int as jafbot, j4van::int as j4van, lampseternal::int as lampseternal, chris::int as chris, boggymosiac::int as boggymosiac, boggyclaus::int as boggyclaus, blackbull::int as blackbull, soltrain::int as soltrain, dippy::int as dippy, cz::int as cz, gma::int as gma, gmamutant::int as gmamutant, sammi::int as sammi, raf::int as raf, rara::int as rara, adamweitsman::int as adamweitsman, diiirk::int as diiirk, nina::int as nina, jokerolykos::int as jokerolykos, aiogytttv::int as aiogytttv, squiddy::int as squiddy, three69::int as three69, abpeth::int as abpeth, jokersmutant::int as jokersmutant, elien::int as elien, pointfarmcap::int as pointfarmcap, junaidsprincess::int as junaidsprincess, frostyz::int as frostyz, gratefulape::int as gratefulape, tjthecreator::int as tjthecreator, lampshade::int as lampshade, tropical::int as tropical, minister::int as minister, lampeye::int as lampeye, mrblack::int as mrblack
    from rail_diamond
    where person_key = ${personKey}
  `;
  const unlocked = {
    pinky: Number(flags[0]?.pinky) === 1,
    koko: Number(flags[0]?.koko) === 1,
    spooky: Number(flags[0]?.spooky) === 1,
    ramdawg: Number(flags[0]?.ramdawg) === 1,
    otter: Number(flags[0]?.otter) === 1,
    figge: Number(flags[0]?.figge) === 1,
    thehodlr: Number(flags[0]?.thehodlr) === 1,
    afterape: Number(flags[0]?.afterape) === 1,
    deadbeaver: Number(flags[0]?.deadbeaver) === 1,
    quit: Number(flags[0]?.quit) === 1,
    dupes: Number(flags[0]?.dupes) === 1,
    boggybond: Number(flags[0]?.boggybond) === 1,
    gigatron: Number(flags[0]?.gigatron) === 1,
    gimbopope: Number(flags[0]?.gimbopope) === 1,
    goldfinger: Number(flags[0]?.goldfinger) === 1,
    beeple: Number(flags[0]?.beeple) === 1,
    saint: Number(flags[0]?.saint) === 1,
    dibs: Number(flags[0]?.dibs) === 1,
    slimshady: Number(flags[0]?.slimshady) === 1,
    lilredmercy: Number(flags[0]?.lilredmercy) === 1,
    blacknicholson: Number(flags[0]?.blacknicholson) === 1,
    grimyfrankie: Number(flags[0]?.grimyfrankie) === 1,
    dpuck: Number(flags[0]?.dpuck) === 1,
    ryoshipain: Number(flags[0]?.ryoshipain) === 1,
    jafbot: Number(flags[0]?.jafbot) === 1,
    j4van: Number(flags[0]?.j4van) === 1,
    lampseternal: Number(flags[0]?.lampseternal) === 1,
    chris: Number(flags[0]?.chris) === 1,
    boggymosiac: Number(flags[0]?.boggymosiac) === 1,
    boggyclaus: Number(flags[0]?.boggyclaus) === 1,
    blackbull: Number(flags[0]?.blackbull) === 1,
    soltrain: Number(flags[0]?.soltrain) === 1,
    dippy: Number(flags[0]?.dippy) === 1,
    cz: Number(flags[0]?.cz) === 1,
    gma: Number(flags[0]?.gma) === 1,
    gmamutant: Number(flags[0]?.gmamutant) === 1,
    sammi: Number(flags[0]?.sammi) === 1,
    raf: Number(flags[0]?.raf) === 1,
    rara: Number(flags[0]?.rara) === 1,
    adamweitsman: Number(flags[0]?.adamweitsman) === 1,
    diiirk: Number(flags[0]?.diiirk) === 1,
    nina: Number(flags[0]?.nina) === 1,
    jokerolykos: Number(flags[0]?.jokerolykos) === 1,
    aiogytttv: Number(flags[0]?.aiogytttv) === 1,
    squiddy: Number(flags[0]?.squiddy) === 1,
    three69: Number(flags[0]?.three69) === 1,
    abpeth: Number(flags[0]?.abpeth) === 1,
    jokersmutant: Number(flags[0]?.jokersmutant) === 1,
    elien: Number(flags[0]?.elien) === 1,
    pointfarmcap: Number(flags[0]?.pointfarmcap) === 1,
    junaidsprincess: Number(flags[0]?.junaidsprincess) === 1,
    frostyz: Number(flags[0]?.frostyz) === 1,
    gratefulape: Number(flags[0]?.gratefulape) === 1,
    tjthecreator: Number(flags[0]?.tjthecreator) === 1,
    lampshade: Number(flags[0]?.lampshade) === 1,
    tropical: Number(flags[0]?.tropical) === 1,
    minister: Number(flags[0]?.minister) === 1,
    lampeye: Number(flags[0]?.lampeye) === 1,
    mrblack: Number(flags[0]?.mrblack) === 1,
  };
  const earned: EarnedGoal[] = [];
  for (const goal of GOALS) {
    const periodKey = goal.period === "daily" ? day : week;
    const tally = goal.period === "daily" ? daily : weekly;
    if (!goalDone(goal, tally, unlocked)) continue;
    const inserted = await sql<{ goal_id: string }>`
      insert into rail_goal_pay (person_key, period_key, goal_id, skulls)
      values (${personKey}, ${periodKey}, ${goal.id}, ${goal.skulls})
      on conflict (person_key, period_key, goal_id) do nothing
      returning goal_id
    `;
    if (inserted[0]) earned.push({ id: goal.id, skulls: goal.skulls });
  }
  const add = earned.reduce((sum, goal) => sum + goal.skulls, 0);
  if (add > 0) {
    await sql`
      insert into rail_diamond (person_key, skulls)
      values (${personKey}, ${add})
      on conflict (person_key) do update
      set skulls = rail_diamond.skulls + ${add}
    `;
  }
  return earned;
}

const PICKUP_BUNDLE = 100;

async function pickupProgress(personKey: string) {
  const sql = await getSql();
  const totals = await sql<{ total: number }>`
    select coalesce(sum(shields + magnets + surges), 0)::int as total
    from rail_play
    where person_key = ${personKey}
  `;
  const flags = await sql<{ mark: number; paid: number }>`
    select pickup_mark::int as mark, pickup_paid::int as paid
    from rail_diamond
    where person_key = ${personKey}
  `;
  const total = Number(totals[0]?.total) || 0;
  const mark = Number(flags[0]?.mark) || 0;
  const paid = Number(flags[0]?.paid) || 0;
  const progress = Math.max(0, total - mark);
  return { progress, paid, fill: progress % PICKUP_BUNDLE, owed: Math.floor(progress / PICKUP_BUNDLE) };
}

async function creditPickupSkulls(personKey: string) {
  const { owed, paid } = await pickupProgress(personKey);
  const add = owed - paid;
  if (add <= 0) return 0;
  const sql = await getSql();
  const updated = await sql<{ skulls: number }>`
    insert into rail_diamond (person_key, skulls, pickup_paid)
    values (${personKey}, ${add}, ${owed})
    on conflict (person_key) do update
    set skulls = rail_diamond.skulls + ${add},
        pickup_paid = ${owed}
    where rail_diamond.pickup_paid < ${owed}
    returning skulls::int as skulls
  `;
  return updated[0] ? add : 0;
}

async function runnerAllowed(personKey: string, runner: string) {
  if (
    runner !== "PINKY" &&
    runner !== "KOKO" &&
    runner !== "SPOOKY" &&
    runner !== "RAMDAWG" &&
    runner !== "OTTER" &&
    runner !== "FIGGE" &&
    runner !== "THEHODLR" &&
    runner !== "AFTERAPE" &&
    runner !== "DEADBEAVER" &&
    runner !== "QUIT" &&
    runner !== "DUPES" &&
    runner !== "BOGGYBOND" &&
    runner !== "GIGATRON" &&
    runner !== "GIMBOPOPE" &&
    runner !== "GOLDFINGER" &&
    runner !== "BEEPLE" &&
    runner !== "SAINT" &&
    runner !== "DIBS" &&
    runner !== "SLIMSHADY" &&
    runner !== "LILREDMERCY" &&
    runner !== "BLACKNICHOLSON" &&
    runner !== "GRIMYFRANKIE" &&
    runner !== "DPUCK" &&
    runner !== "RYOSHIPAIN" &&
    runner !== "JAFBOT" &&
    runner !== "J4VAN" &&
    runner !== "LAMPSETERNAL" &&
    runner !== "CHRIS" &&
    runner !== "BOGGYMOSIAC" &&
    runner !== "BOGGYCLAUS" &&
    runner !== "BLACKBULL" &&
    runner !== "SOLTRAIN" &&
    runner !== "DIPPY" &&
    runner !== "CZ" &&
    runner !== "GMA" &&
    runner !== "GMAMUTANT" &&
    runner !== "SAMMI" &&
    runner !== "RAF" &&
    runner !== "RARA" &&
    runner !== "ADAMWEITSMAN" &&
    runner !== "DIIIRK" &&
    runner !== "NINA" &&
    runner !== "JOKEROLYKOS" &&
    runner !== "AIOGYTTTV" &&
    runner !== "SQUIDDY" &&
    runner !== "THREE69" &&
    runner !== "ABPETH" &&
    runner !== "JOKERSMUTANT" &&
    runner !== "ELIEN" &&
    runner !== "POINTFARMCAP" &&
    runner !== "JUNAIDSPRINCESS" &&
    runner !== "FROSTYZ" &&
    runner !== "GRATEFULAPE" &&
    runner !== "TJTHECREATOR" &&
    runner !== "LAMPSHADE" &&
    runner !== "TROPICAL" &&
    runner !== "MINISTER" &&
    runner !== "LAMPEYE" &&
    runner !== "MRBLACK"
  )
    return true;
  const sql = await getSql();
  const rows = await sql<{ pinky: number; koko: number; spooky: number; ramdawg: number; otter: number; figge: number; thehodlr: number; afterape: number; deadbeaver: number; quit: number; dupes: number; boggybond: number; gigatron: number; gimbopope: number; goldfinger: number; beeple: number; saint: number; dibs: number; slimshady: number; lilredmercy: number; blacknicholson: number; grimyfrankie: number; dpuck: number; ryoshipain: number; jafbot: number; j4van: number; lampseternal: number; chris: number; boggymosiac: number; boggyclaus: number; blackbull: number; soltrain: number; dippy: number; cz: number; gma: number; gmamutant: number; sammi: number; raf: number; rara: number; adamweitsman: number; diiirk: number; nina: number; jokerolykos: number; aiogytttv: number; squiddy: number; three69: number; abpeth: number; jokersmutant: number; elien: number; pointfarmcap: number; junaidsprincess: number; frostyz: number; gratefulape: number; tjthecreator: number; lampshade: number; tropical: number; minister: number; lampeye: number; mrblack: number }>`
    select pinky::int as pinky, koko::int as koko, spooky::int as spooky, ramdawg::int as ramdawg, otter::int as otter, figge::int as figge, thehodlr::int as thehodlr, afterape::int as afterape, deadbeaver::int as deadbeaver, quit::int as quit, dupes::int as dupes, boggybond::int as boggybond, gigatron::int as gigatron, gimbopope::int as gimbopope, goldfinger::int as goldfinger, beeple::int as beeple, saint::int as saint, dibs::int as dibs, slimshady::int as slimshady, lilredmercy::int as lilredmercy, blacknicholson::int as blacknicholson, grimyfrankie::int as grimyfrankie, dpuck::int as dpuck, ryoshipain::int as ryoshipain, jafbot::int as jafbot, j4van::int as j4van, lampseternal::int as lampseternal, chris::int as chris, boggymosiac::int as boggymosiac, boggyclaus::int as boggyclaus, blackbull::int as blackbull, soltrain::int as soltrain, dippy::int as dippy, cz::int as cz, gma::int as gma, gmamutant::int as gmamutant, sammi::int as sammi, raf::int as raf, rara::int as rara, adamweitsman::int as adamweitsman, diiirk::int as diiirk, nina::int as nina, jokerolykos::int as jokerolykos, aiogytttv::int as aiogytttv, squiddy::int as squiddy, three69::int as three69, abpeth::int as abpeth, jokersmutant::int as jokersmutant, elien::int as elien, pointfarmcap::int as pointfarmcap, junaidsprincess::int as junaidsprincess, frostyz::int as frostyz, gratefulape::int as gratefulape, tjthecreator::int as tjthecreator, lampshade::int as lampshade, tropical::int as tropical, minister::int as minister, lampeye::int as lampeye, mrblack::int as mrblack
    from rail_diamond
    where person_key = ${personKey}
  `;
  if (runner === "PINKY") return Number(rows[0]?.pinky) === 1;
  if (runner === "KOKO") return Number(rows[0]?.koko) === 1;
  if (runner === "SPOOKY") return Number(rows[0]?.spooky) === 1;
  if (runner === "RAMDAWG") return Number(rows[0]?.ramdawg) === 1;
  if (runner === "OTTER") return Number(rows[0]?.otter) === 1;
  if (runner === "FIGGE") return Number(rows[0]?.figge) === 1;
  if (runner === "THEHODLR") return Number(rows[0]?.thehodlr) === 1;
  if (runner === "AFTERAPE") return Number(rows[0]?.afterape) === 1;
  if (runner === "DEADBEAVER") return Number(rows[0]?.deadbeaver) === 1;
  if (runner === "QUIT") return Number(rows[0]?.quit) === 1;
  if (runner === "DUPES") return Number(rows[0]?.dupes) === 1;
  if (runner === "BOGGYBOND") return Number(rows[0]?.boggybond) === 1;
  if (runner === "GIGATRON") return Number(rows[0]?.gigatron) === 1;
  if (runner === "GIMBOPOPE") return Number(rows[0]?.gimbopope) === 1;
  if (runner === "GOLDFINGER") return Number(rows[0]?.goldfinger) === 1;
  if (runner === "SAINT") return Number(rows[0]?.saint) === 1;
  if (runner === "DIBS") return Number(rows[0]?.dibs) === 1;
  if (runner === "SLIMSHADY") return Number(rows[0]?.slimshady) === 1;
  if (runner === "LILREDMERCY") return Number(rows[0]?.lilredmercy) === 1;
  if (runner === "BLACKNICHOLSON") return Number(rows[0]?.blacknicholson) === 1;
  if (runner === "GRIMYFRANKIE") return Number(rows[0]?.grimyfrankie) === 1;
  if (runner === "DPUCK") return Number(rows[0]?.dpuck) === 1;
  if (runner === "RYOSHIPAIN") return Number(rows[0]?.ryoshipain) === 1;
  if (runner === "JAFBOT") return Number(rows[0]?.jafbot) === 1;
  if (runner === "J4VAN") return Number(rows[0]?.j4van) === 1;
  if (runner === "LAMPSETERNAL") return Number(rows[0]?.lampseternal) === 1;
  if (runner === "CHRIS") return Number(rows[0]?.chris) === 1;
  if (runner === "BOGGYMOSIAC") return Number(rows[0]?.boggymosiac) === 1;
  if (runner === "BOGGYCLAUS") return Number(rows[0]?.boggyclaus) === 1;
  if (runner === "BLACKBULL") return Number(rows[0]?.blackbull) === 1;
  if (runner === "SOLTRAIN") return Number(rows[0]?.soltrain) === 1;
  if (runner === "DIPPY") return Number(rows[0]?.dippy) === 1;
  if (runner === "CZ") return Number(rows[0]?.cz) === 1;
  if (runner === "GMA") return Number(rows[0]?.gma) === 1;
  if (runner === "GMAMUTANT") return Number(rows[0]?.gmamutant) === 1;
  if (runner === "SAMMI") return Number(rows[0]?.sammi) === 1;
  if (runner === "RAF") return Number(rows[0]?.raf) === 1;
  if (runner === "RARA") return Number(rows[0]?.rara) === 1;
  if (runner === "ADAMWEITSMAN") return Number(rows[0]?.adamweitsman) === 1;
  if (runner === "DIIIRK") return Number(rows[0]?.diiirk) === 1;
  if (runner === "NINA") return Number(rows[0]?.nina) === 1;
  if (runner === "JOKEROLYKOS") return Number(rows[0]?.jokerolykos) === 1;
  if (runner === "AIOGYTTTV") return Number(rows[0]?.aiogytttv) === 1;
  if (runner === "SQUIDDY") return Number(rows[0]?.squiddy) === 1;
  if (runner === "THREE69") return Number(rows[0]?.three69) === 1;
  if (runner === "ABPETH") return Number(rows[0]?.abpeth) === 1;
  if (runner === "JOKERSMUTANT") return Number(rows[0]?.jokersmutant) === 1;
  if (runner === "ELIEN") return Number(rows[0]?.elien) === 1;
  if (runner === "POINTFARMCAP") return Number(rows[0]?.pointfarmcap) === 1;
  if (runner === "JUNAIDSPRINCESS") return Number(rows[0]?.junaidsprincess) === 1;
  if (runner === "FROSTYZ") return Number(rows[0]?.frostyz) === 1;
  if (runner === "GRATEFULAPE") return Number(rows[0]?.gratefulape) === 1;
  if (runner === "TJTHECREATOR") return Number(rows[0]?.tjthecreator) === 1;
  if (runner === "LAMPSHADE") return Number(rows[0]?.lampshade) === 1;
  if (runner === "TROPICAL") return Number(rows[0]?.tropical) === 1;
  if (runner === "MINISTER") return Number(rows[0]?.minister) === 1;
  if (runner === "LAMPEYE") return Number(rows[0]?.lampeye) === 1;
  if (runner === "MRBLACK") return Number(rows[0]?.mrblack) === 1;
  return Number(rows[0]?.beeple) === 1;
}

function watchedPickups(held: number, reported: number, meters: number) {
  return clampSkull(Math.min(held + 2, Math.max(held, reported)), meters);
}

async function readWallet(token: string, earned: EarnedGoal[] = []) {
  const user = await resolveUser(token);
  const hash = await tokenHash(token);
  if (!hash && !user) return emptyWallet();
  if (user && hash) await absorbGuest(hash, user.user_id);
  const key = user?.user_id || (hash ? `g:${hash}` : "");
  if (!key) return emptyWallet();
  const day = utcDay();
  const week = utcWeek();
  const [daily, weekly] = await Promise.all([
    playTally(key, `${day}T00:00:00.000Z`, periodEnd(day, 1)),
    playTally(key, `${week}T00:00:00.000Z`, periodEnd(week, 7)),
  ]);
  const sql = await getSql();
  const rows = await sql<{ skulls: number; pinky: number; koko: number; spooky: number; ramdawg: number; otter: number; figge: number; thehodlr: number; afterape: number; deadbeaver: number; quit: number; dupes: number; boggybond: number; gigatron: number; gimbopope: number; goldfinger: number; beeple: number; saint: number; dibs: number; slimshady: number; lilredmercy: number; blacknicholson: number; grimyfrankie: number; dpuck: number; ryoshipain: number; jafbot: number; j4van: number; lampseternal: number; chris: number; boggymosiac: number; boggyclaus: number; blackbull: number; soltrain: number; dippy: number; cz: number; gma: number; gmamutant: number; sammi: number; raf: number; rara: number; adamweitsman: number; diiirk: number; nina: number; jokerolykos: number; aiogytttv: number; squiddy: number; three69: number; abpeth: number; jokersmutant: number; elien: number; pointfarmcap: number; junaidsprincess: number; frostyz: number; gratefulape: number; tjthecreator: number; lampshade: number; tropical: number; minister: number; lampeye: number; mrblack: number }>`
    select skulls::int as skulls, pinky::int as pinky, koko::int as koko, spooky::int as spooky, ramdawg::int as ramdawg, otter::int as otter, figge::int as figge, thehodlr::int as thehodlr, afterape::int as afterape, deadbeaver::int as deadbeaver, quit::int as quit, dupes::int as dupes, boggybond::int as boggybond, gigatron::int as gigatron, gimbopope::int as gimbopope, goldfinger::int as goldfinger, beeple::int as beeple, saint::int as saint, dibs::int as dibs, slimshady::int as slimshady, lilredmercy::int as lilredmercy, blacknicholson::int as blacknicholson, grimyfrankie::int as grimyfrankie, dpuck::int as dpuck, ryoshipain::int as ryoshipain, jafbot::int as jafbot, j4van::int as j4van, lampseternal::int as lampseternal, chris::int as chris, boggymosiac::int as boggymosiac, boggyclaus::int as boggyclaus, blackbull::int as blackbull, soltrain::int as soltrain, dippy::int as dippy, cz::int as cz, gma::int as gma, gmamutant::int as gmamutant, sammi::int as sammi, raf::int as raf, rara::int as rara, adamweitsman::int as adamweitsman, diiirk::int as diiirk, nina::int as nina, jokerolykos::int as jokerolykos, aiogytttv::int as aiogytttv, squiddy::int as squiddy, three69::int as three69, abpeth::int as abpeth, jokersmutant::int as jokersmutant, elien::int as elien, pointfarmcap::int as pointfarmcap, junaidsprincess::int as junaidsprincess, frostyz::int as frostyz, gratefulape::int as gratefulape, tjthecreator::int as tjthecreator, lampshade::int as lampshade, tropical::int as tropical, minister::int as minister, lampeye::int as lampeye, mrblack::int as mrblack
    from rail_diamond
    where person_key = ${key}
  `;
  const paidRows = await sql<{ period_key: string; goal_id: string }>`
    select period_key, goal_id
    from rail_goal_pay
    where person_key = ${key}
      and (period_key = ${day} or period_key = ${week})
  `;
  const wallet = await pickupProgress(key);
  const reward = await rewardState(user?.user_id ?? null);
  return {
    ok: true as const,
    skulls: Number(rows[0]?.skulls) || 0,
    pinky: Number(rows[0]?.pinky) === 1,
    koko: Number(rows[0]?.koko) === 1,
    spooky: Number(rows[0]?.spooky) === 1,
    ramdawg: Number(rows[0]?.ramdawg) === 1,
    otter: Number(rows[0]?.otter) === 1,
    figge: Number(rows[0]?.figge) === 1,
    thehodlr: Number(rows[0]?.thehodlr) === 1,
    afterape: Number(rows[0]?.afterape) === 1,
    deadbeaver: Number(rows[0]?.deadbeaver) === 1,
    quit: Number(rows[0]?.quit) === 1,
    dupes: Number(rows[0]?.dupes) === 1,
    boggybond: Number(rows[0]?.boggybond) === 1,
    gigatron: Number(rows[0]?.gigatron) === 1,
    gimbopope: Number(rows[0]?.gimbopope) === 1,
    goldfinger: Number(rows[0]?.goldfinger) === 1,
    beeple: Number(rows[0]?.beeple) === 1,
    saint: Number(rows[0]?.saint) === 1,
    dibs: Number(rows[0]?.dibs) === 1,
    slimshady: Number(rows[0]?.slimshady) === 1,
    lilredmercy: Number(rows[0]?.lilredmercy) === 1,
    blacknicholson: Number(rows[0]?.blacknicholson) === 1,
    grimyfrankie: Number(rows[0]?.grimyfrankie) === 1,
    dpuck: Number(rows[0]?.dpuck) === 1,
    ryoshipain: Number(rows[0]?.ryoshipain) === 1,
    jafbot: Number(rows[0]?.jafbot) === 1,
    j4van: Number(rows[0]?.j4van) === 1,
    lampseternal: Number(rows[0]?.lampseternal) === 1,
    chris: Number(rows[0]?.chris) === 1,
    boggymosiac: Number(rows[0]?.boggymosiac) === 1,
    boggyclaus: Number(rows[0]?.boggyclaus) === 1,
    blackbull: Number(rows[0]?.blackbull) === 1,
    soltrain: Number(rows[0]?.soltrain) === 1,
    dippy: Number(rows[0]?.dippy) === 1,
    cz: Number(rows[0]?.cz) === 1,
    gma: Number(rows[0]?.gma) === 1,
    gmamutant: Number(rows[0]?.gmamutant) === 1,
    sammi: Number(rows[0]?.sammi) === 1,
    raf: Number(rows[0]?.raf) === 1,
    rara: Number(rows[0]?.rara) === 1,
    adamweitsman: Number(rows[0]?.adamweitsman) === 1,
    diiirk: Number(rows[0]?.diiirk) === 1,
    nina: Number(rows[0]?.nina) === 1,
    jokerolykos: Number(rows[0]?.jokerolykos) === 1,
    aiogytttv: Number(rows[0]?.aiogytttv) === 1,
    squiddy: Number(rows[0]?.squiddy) === 1,
    three69: Number(rows[0]?.three69) === 1,
    abpeth: Number(rows[0]?.abpeth) === 1,
    jokersmutant: Number(rows[0]?.jokersmutant) === 1,
    elien: Number(rows[0]?.elien) === 1,
    pointfarmcap: Number(rows[0]?.pointfarmcap) === 1,
    junaidsprincess: Number(rows[0]?.junaidsprincess) === 1,
    frostyz: Number(rows[0]?.frostyz) === 1,
    gratefulape: Number(rows[0]?.gratefulape) === 1,
    tjthecreator: Number(rows[0]?.tjthecreator) === 1,
    lampshade: Number(rows[0]?.lampshade) === 1,
    tropical: Number(rows[0]?.tropical) === 1,
    minister: Number(rows[0]?.minister) === 1,
    lampeye: Number(rows[0]?.lampeye) === 1,
    mrblack: Number(rows[0]?.mrblack) === 1,
    fill: wallet.fill,
    paid: paidRows.map((row) => `${row.period_key}:${row.goal_id}`),
    daily,
    weekly,
    earned,
    reward,
  };
}

export const claimReward = createServerFn({ method: "POST" })
  .validator((input: { token?: string } | undefined) => (typeof input?.token === "string" ? input.token : ""))
  .handler(async ({ data: token }) => {
    const user = await resolveUser(token);
    if (!user) {
      const reward = await rewardState(null);
      return {
        ok: false as const,
        reward,
        error: "Claim a name first. Then this box adds 169 Diamond Skulls.",
      };
    }
    const sql = await getSql();
    const paid = await sql<{ skulls: number }>`
      with drop as (
        select id, skulls
        from rail_reward_drop
        where id = ${REWARD_DROP}
          and ends_at > now()
      ),
      grab as (
        insert into rail_reward_claim (user_id, drop_id)
        select ${user.user_id}, drop.id
        from drop
        on conflict (user_id, drop_id) do nothing
        returning user_id
      ),
      pay as (
        insert into rail_diamond (person_key, skulls)
        select grab.user_id, drop.skulls
        from grab
        cross join drop
        on conflict (person_key) do update
        set skulls = rail_diamond.skulls + excluded.skulls
        returning skulls::int as skulls
      )
      select skulls::int as skulls from pay
    `;
    if (!paid[0]) {
      const reward = await rewardState(user.user_id);
      return {
        ok: false as const,
        reward,
        error: reward === "claimed" ? "Already claimed." : "This reward has closed.",
      };
    }
    return readWallet(token);
  });

export const syncDiamonds = createServerFn({ method: "POST" })
  .validator((input: { token?: string } | undefined) => (typeof input?.token === "string" ? input.token : ""))
  .handler(async ({ data: token }) => readWallet(token));

export const unlockRunner = createServerFn({ method: "POST" })
  .validator((input: { token?: string; runner?: string } | undefined) => ({
    token: typeof input?.token === "string" ? input.token : "",
    runner:
      input?.runner === "KOKO"
        ? "KOKO"
        : input?.runner === "PINKY"
          ? "PINKY"
          : input?.runner === "SPOOKY"
            ? "SPOOKY"
            : input?.runner === "RAMDAWG"
              ? "RAMDAWG"
              : input?.runner === "OTTER"
              ? "OTTER"
              : input?.runner === "FIGGE"
                ? "FIGGE"
                : input?.runner === "THEHODLR"
                  ? "THEHODLR"
                  : input?.runner === "AFTERAPE"
                    ? "AFTERAPE"
                    : input?.runner === "DEADBEAVER"
                      ? "DEADBEAVER"
                      : input?.runner === "QUIT"
                        ? "QUIT"
                        : input?.runner === "DUPES"
                          ? "DUPES"
                          : input?.runner === "BOGGYBOND"
                            ? "BOGGYBOND"
                            : input?.runner === "GIGATRON"
                              ? "GIGATRON"
                              : input?.runner === "GIMBOPOPE"
                                ? "GIMBOPOPE"
                                : input?.runner === "GOLDFINGER"
                                  ? "GOLDFINGER"
                                  : input?.runner === "BEEPLE"
                                    ? "BEEPLE"
                                    : input?.runner === "SAINT"
                                      ? "SAINT"
                                      : input?.runner === "DIBS"
                                        ? "DIBS"
                                        : input?.runner === "SLIMSHADY"
                                          ? "SLIMSHADY"
                                          : input?.runner === "LILREDMERCY"
                                            ? "LILREDMERCY"
                                            : input?.runner === "BLACKNICHOLSON"
                                              ? "BLACKNICHOLSON"
                                              : input?.runner === "GRIMYFRANKIE"
                                                ? "GRIMYFRANKIE"
                                                : input?.runner === "DPUCK"
                                                  ? "DPUCK"
                                                  : input?.runner === "RYOSHIPAIN"
                                                    ? "RYOSHIPAIN"
                                                    : input?.runner === "JAFBOT"
                                                      ? "JAFBOT"
                                                      : input?.runner === "J4VAN"
                                                        ? "J4VAN"
                                                        : input?.runner === "LAMPSETERNAL"
                                                          ? "LAMPSETERNAL"
                                                          : input?.runner === "CHRIS"
                                                            ? "CHRIS"
                                                            : input?.runner === "BOGGYMOSIAC"
                                                              ? "BOGGYMOSIAC"
                                                              : input?.runner === "BOGGYCLAUS"
                                                                ? "BOGGYCLAUS"
                                                                : input?.runner === "BLACKBULL"
                                                                  ? "BLACKBULL"
                                                                  : input?.runner === "SOLTRAIN"
                                                                    ? "SOLTRAIN"
                                                                    : input?.runner === "DIPPY"
                                                                      ? "DIPPY"
                                                                      : input?.runner === "CZ"
                                                                        ? "CZ"
                                                                        : input?.runner === "GMA"
                                                                          ? "GMA"
                                                                          : input?.runner === "GMAMUTANT"
                                                                            ? "GMAMUTANT"
                                                                            : input?.runner === "SAMMI"
                                                                              ? "SAMMI"
                                                                              : input?.runner === "RAF"
                                                                                ? "RAF"
                                                                                : input?.runner === "RARA"
                                                                                  ? "RARA"
                                                                                  : input?.runner === "ADAMWEITSMAN"
                                                                                    ? "ADAMWEITSMAN"
                                                                                    : input?.runner === "DIIIRK"
                                                                                      ? "DIIIRK"
                                                                                      : input?.runner === "NINA"
                                                                                        ? "NINA"
                                                                                        : input?.runner === "JOKEROLYKOS"
                                                                                          ? "JOKEROLYKOS"
                                                                                          : input?.runner === "AIOGYTTTV"
                                                                                            ? "AIOGYTTTV"
                                                                                            : input?.runner === "SQUIDDY"
                                                                                              ? "SQUIDDY"
                                                                                              : input?.runner === "THREE69"
                                                                                                ? "THREE69"
                                                                                                : input?.runner === "ABPETH"
                                                                                                  ? "ABPETH"
                                                                                                  : input?.runner === "JOKERSMUTANT"
                                                                                                    ? "JOKERSMUTANT"
                                                                                                    : input?.runner === "ELIEN"
                                                                                                      ? "ELIEN"
                                                                                                      : input?.runner === "POINTFARMCAP"
                                                                                                        ? "POINTFARMCAP"
                                                                                                        : input?.runner === "JUNAIDSPRINCESS"
                                                                                                          ? "JUNAIDSPRINCESS"
                                                                                                          : input?.runner === "FROSTYZ"
                                                                                                            ? "FROSTYZ"
                                                                                                            : input?.runner === "GRATEFULAPE"
                                                                                                              ? "GRATEFULAPE"
                                                                                                              : input?.runner === "TJTHECREATOR"
                                                                                                                ? "TJTHECREATOR"
                                                                                                                : input?.runner === "LAMPSHADE"
                                                                                                                  ? "LAMPSHADE"
                                                                                                                  : input?.runner === "TROPICAL"
                                                                                                                    ? "TROPICAL"
                                                                                                                    : input?.runner === "MINISTER"
                                                                                                                      ? "MINISTER"
                                                                                                                      : input?.runner === "LAMPEYE"
                                                                                                                        ? "LAMPEYE"
                                                                                                                        : input?.runner === "MRBLACK"
                                                                                                                          ? "MRBLACK"
                                                                                                                          : "",
  }))
  .handler(async ({ data }) => {
    if (!data.runner) return emptyWallet();
    const user = await resolveUser(data.token);
    const hash = await tokenHash(data.token);
    if (!hash && !user) return emptyWallet();
    if (user && hash) await absorbGuest(hash, user.user_id);
    const key = user?.user_id || (hash ? `g:${hash}` : "");
    if (!key) return emptyWallet();
    const sql = await getSql();
    const column =
      data.runner === "PINKY"
        ? "pinky"
        : data.runner === "KOKO"
          ? "koko"
          : data.runner === "SPOOKY"
            ? "spooky"
            : data.runner === "RAMDAWG"
              ? "ramdawg"
              : data.runner === "OTTER"
                ? "otter"
                : data.runner === "FIGGE"
                  ? "figge"
                  : data.runner === "THEHODLR"
                    ? "thehodlr"
                    : data.runner === "AFTERAPE"
                      ? "afterape"
                      : data.runner === "DEADBEAVER"
                        ? "deadbeaver"
                        : data.runner === "QUIT"
                          ? "quit"
                          : data.runner === "DUPES"
                            ? "dupes"
                            : data.runner === "BOGGYBOND"
                              ? "boggybond"
                              : data.runner === "GIGATRON"
                                ? "gigatron"
                                : data.runner === "GIMBOPOPE"
                                  ? "gimbopope"
                                  : data.runner === "GOLDFINGER"
                                    ? "goldfinger"
                                    : data.runner === "BEEPLE"
                                    ? "beeple"
                                    : data.runner === "SAINT"
                                      ? "saint"
                                      : data.runner === "DIBS"
                                      ? "dibs"
                                      : data.runner === "SLIMSHADY"
                                        ? "slimshady"
                                        : data.runner === "LILREDMERCY"
                                        ? "lilredmercy"
                                        : data.runner === "BLACKNICHOLSON"
                                          ? "blacknicholson"
                                          : data.runner === "GRIMYFRANKIE"
                                          ? "grimyfrankie"
                                          : data.runner === "DPUCK"
                                            ? "dpuck"
                                            : data.runner === "RYOSHIPAIN"
                                              ? "ryoshipain"
                                              : data.runner === "JAFBOT"
                                                ? "jafbot"
                                                : data.runner === "J4VAN"
                                                ? "j4van"
                                                : data.runner === "LAMPSETERNAL"
                                                  ? "lampseternal"
                                                  : data.runner === "CHRIS"
                                                    ? "chris"
                                                    : data.runner === "BOGGYMOSIAC"
                                                      ? "boggymosiac"
                                                      : data.runner === "BOGGYCLAUS"
                                                        ? "boggyclaus"
                                                        : data.runner === "BLACKBULL"
                                                          ? "blackbull"
                                                          : data.runner === "SOLTRAIN"
                                                            ? "soltrain"
                                                            : data.runner === "DIPPY"
                                                              ? "dippy"
                                                              : data.runner === "CZ"
                                                                ? "cz"
                                                                : data.runner === "GMA"
                                                                  ? "gma"
                                                                  : data.runner === "GMAMUTANT"
                                                                    ? "gmamutant"
                                                                    : data.runner === "SAMMI"
                                                                      ? "sammi"
                                                                      : data.runner === "RAF"
                                                                        ? "raf"
                                                                        : data.runner === "RARA"
                                                                          ? "rara"
                                                                          : data.runner === "ADAMWEITSMAN"
                                                                            ? "adamweitsman"
                                                                            : data.runner === "DIIIRK"
                                                                              ? "diiirk"
                                                                              : data.runner === "NINA"
                                                                                ? "nina"
                                                                                : data.runner === "JOKEROLYKOS"
                                                                                  ? "jokerolykos"
                                                                                  : data.runner === "AIOGYTTTV"
                                                                                    ? "aiogytttv"
                                                                                    : data.runner === "SQUIDDY"
                                                                                      ? "squiddy"
                                                                                      : data.runner === "THREE69"
                                                                                        ? "three69"
                                                                                          : data.runner === "ABPETH"
                                                                                            ? "abpeth"
                                                                                            : data.runner === "JOKERSMUTANT"
                                                                                              ? "jokersmutant"
                                                                                              : data.runner === "ELIEN"
                                                                                                ? "elien"
                                                                                                : data.runner === "POINTFARMCAP"
                                                                                                  ? "pointfarmcap"
                                                                                                  : data.runner === "JUNAIDSPRINCESS"
                                                                                                    ? "junaidsprincess"
                                                                                                    : data.runner === "FROSTYZ"
                                                                                                      ? "frostyz"
                                                                                                      : data.runner === "GRATEFULAPE"
                                                                                                        ? "gratefulape"
                                                                                                        : data.runner === "TJTHECREATOR"
                                                                                                          ? "tjthecreator"
                                                                                                          : data.runner === "LAMPSHADE"
                                                                                                            ? "lampshade"
                                                                                                            : data.runner === "TROPICAL"
                                                                                                              ? "tropical"
                                                                                                              : data.runner === "LAMPEYE"
                                                                                                                ? "lampeye"
                                                                                                                : "mrblack";
    const spent = await sql<{ skulls: number }>`
      update rail_diamond
      set skulls = skulls - ${UNLOCK_COST},
          pinky = case when ${column} = 'pinky' then 1 else pinky end,
          koko = case when ${column} = 'koko' then 1 else koko end,
          spooky = case when ${column} = 'spooky' then 1 else spooky end,
          ramdawg = case when ${column} = 'ramdawg' then 1 else ramdawg end,
          otter = case when ${column} = 'otter' then 1 else otter end,
          figge = case when ${column} = 'figge' then 1 else figge end,
          thehodlr = case when ${column} = 'thehodlr' then 1 else thehodlr end,
          afterape = case when ${column} = 'afterape' then 1 else afterape end,
          deadbeaver = case when ${column} = 'deadbeaver' then 1 else deadbeaver end,
          quit = case when ${column} = 'quit' then 1 else quit end,
          dupes = case when ${column} = 'dupes' then 1 else dupes end,
          boggybond = case when ${column} = 'boggybond' then 1 else boggybond end,
          gigatron = case when ${column} = 'gigatron' then 1 else gigatron end,
          gimbopope = case when ${column} = 'gimbopope' then 1 else gimbopope end,
          goldfinger = case when ${column} = 'goldfinger' then 1 else goldfinger end,
          beeple = case when ${column} = 'beeple' then 1 else beeple end,
          saint = case when ${column} = 'saint' then 1 else saint end,
          dibs = case when ${column} = 'dibs' then 1 else dibs end,
          slimshady = case when ${column} = 'slimshady' then 1 else slimshady end,
          lilredmercy = case when ${column} = 'lilredmercy' then 1 else lilredmercy end,
          blacknicholson = case when ${column} = 'blacknicholson' then 1 else blacknicholson end,
          grimyfrankie = case when ${column} = 'grimyfrankie' then 1 else grimyfrankie end,
          dpuck = case when ${column} = 'dpuck' then 1 else dpuck end,
          ryoshipain = case when ${column} = 'ryoshipain' then 1 else ryoshipain end,
          jafbot = case when ${column} = 'jafbot' then 1 else jafbot end,
          j4van = case when ${column} = 'j4van' then 1 else j4van end,
          lampseternal = case when ${column} = 'lampseternal' then 1 else lampseternal end,
          chris = case when ${column} = 'chris' then 1 else chris end,
          boggymosiac = case when ${column} = 'boggymosiac' then 1 else boggymosiac end,
          boggyclaus = case when ${column} = 'boggyclaus' then 1 else boggyclaus end,
          blackbull = case when ${column} = 'blackbull' then 1 else blackbull end,
          soltrain = case when ${column} = 'soltrain' then 1 else soltrain end,
          dippy = case when ${column} = 'dippy' then 1 else dippy end,
          cz = case when ${column} = 'cz' then 1 else cz end,
          gma = case when ${column} = 'gma' then 1 else gma end,
          gmamutant = case when ${column} = 'gmamutant' then 1 else gmamutant end,
          sammi = case when ${column} = 'sammi' then 1 else sammi end,
          raf = case when ${column} = 'raf' then 1 else raf end,
          rara = case when ${column} = 'rara' then 1 else rara end,
          adamweitsman = case when ${column} = 'adamweitsman' then 1 else adamweitsman end,
          diiirk = case when ${column} = 'diiirk' then 1 else diiirk end,
          nina = case when ${column} = 'nina' then 1 else nina end,
          jokerolykos = case when ${column} = 'jokerolykos' then 1 else jokerolykos end,
          aiogytttv = case when ${column} = 'aiogytttv' then 1 else aiogytttv end,
          squiddy = case when ${column} = 'squiddy' then 1 else squiddy end,
          three69 = case when ${column} = 'three69' then 1 else three69 end,
          abpeth = case when ${column} = 'abpeth' then 1 else abpeth end,
          jokersmutant = case when ${column} = 'jokersmutant' then 1 else jokersmutant end,
          elien = case when ${column} = 'elien' then 1 else elien end,
          pointfarmcap = case when ${column} = 'pointfarmcap' then 1 else pointfarmcap end,
          junaidsprincess = case when ${column} = 'junaidsprincess' then 1 else junaidsprincess end,
          frostyz = case when ${column} = 'frostyz' then 1 else frostyz end,
          gratefulape = case when ${column} = 'gratefulape' then 1 else gratefulape end,
          tjthecreator = case when ${column} = 'tjthecreator' then 1 else tjthecreator end,
          lampshade = case when ${column} = 'lampshade' then 1 else lampshade end,
          tropical = case when ${column} = 'tropical' then 1 else tropical end,
          minister = case when ${column} = 'minister' then 1 else minister end,
          lampeye = case when ${column} = 'lampeye' then 1 else lampeye end,
          mrblack = case when ${column} = 'mrblack' then 1 else mrblack end
      where person_key = ${key}
        and skulls >= ${UNLOCK_COST}
        and (
          (${column} = 'pinky' and pinky = 0)
          or (${column} = 'koko' and koko = 0)
          or (${column} = 'spooky' and spooky = 0)
          or (${column} = 'ramdawg' and ramdawg = 0)
          or (${column} = 'otter' and otter = 0)
          or (${column} = 'figge' and figge = 0)
          or (${column} = 'thehodlr' and thehodlr = 0)
          or (${column} = 'afterape' and afterape = 0)
          or (${column} = 'deadbeaver' and deadbeaver = 0)
          or (${column} = 'quit' and quit = 0)
          or (${column} = 'dupes' and dupes = 0)
          or (${column} = 'boggybond' and boggybond = 0)
          or (${column} = 'gigatron' and gigatron = 0)
          or (${column} = 'gimbopope' and gimbopope = 0)
          or (${column} = 'goldfinger' and goldfinger = 0)
          or (${column} = 'beeple' and beeple = 0)
          or (${column} = 'saint' and saint = 0)
          or (${column} = 'dibs' and dibs = 0)
          or (${column} = 'slimshady' and slimshady = 0)
          or (${column} = 'lilredmercy' and lilredmercy = 0)
          or (${column} = 'blacknicholson' and blacknicholson = 0)
          or (${column} = 'grimyfrankie' and grimyfrankie = 0)
          or (${column} = 'dpuck' and dpuck = 0)
          or (${column} = 'ryoshipain' and ryoshipain = 0)
          or (${column} = 'jafbot' and jafbot = 0)
          or (${column} = 'j4van' and j4van = 0)
          or (${column} = 'lampseternal' and lampseternal = 0)
          or (${column} = 'chris' and chris = 0)
          or (${column} = 'boggymosiac' and boggymosiac = 0)
          or (${column} = 'boggyclaus' and boggyclaus = 0)
          or (${column} = 'blackbull' and blackbull = 0)
          or (${column} = 'soltrain' and soltrain = 0)
          or (${column} = 'dippy' and dippy = 0)
          or (${column} = 'cz' and cz = 0)
          or (${column} = 'gma' and gma = 0)
          or (${column} = 'gmamutant' and gmamutant = 0)
          or (${column} = 'sammi' and sammi = 0)
          or (${column} = 'raf' and raf = 0)
          or (${column} = 'rara' and rara = 0)
          or (${column} = 'adamweitsman' and adamweitsman = 0)
          or (${column} = 'diiirk' and diiirk = 0)
          or (${column} = 'nina' and nina = 0)
          or (${column} = 'jokerolykos' and jokerolykos = 0)
          or (${column} = 'aiogytttv' and aiogytttv = 0)
          or (${column} = 'squiddy' and squiddy = 0)
          or (${column} = 'three69' and three69 = 0)
          or (${column} = 'abpeth' and abpeth = 0)
          or (${column} = 'jokersmutant' and jokersmutant = 0)
          or (${column} = 'elien' and elien = 0)
          or (${column} = 'pointfarmcap' and pointfarmcap = 0)
          or (${column} = 'junaidsprincess' and junaidsprincess = 0)
          or (${column} = 'frostyz' and frostyz = 0)
          or (${column} = 'gratefulape' and gratefulape = 0)
          or (${column} = 'tjthecreator' and tjthecreator = 0)
          or (${column} = 'lampshade' and lampshade = 0)
          or (${column} = 'tropical' and tropical = 0)
          or (${column} = 'minister' and minister = 0)
          or (${column} = 'lampeye' and lampeye = 0)
          or (${column} = 'mrblack' and mrblack = 0)
        )
      returning skulls::int as skulls
    `;
    if (!spent[0]) {
      const current = await readWallet(data.token);
      const already =
        data.runner === "PINKY"
          ? current.pinky
          : data.runner === "KOKO"
            ? current.koko
            : data.runner === "SPOOKY"
              ? current.spooky
              : data.runner === "RAMDAWG"
                ? current.ramdawg
                : data.runner === "OTTER"
                  ? current.otter
                  : data.runner === "FIGGE"
                    ? current.figge
                    : data.runner === "THEHODLR"
                      ? current.thehodlr
                      : data.runner === "AFTERAPE"
                        ? current.afterape
                        : data.runner === "DEADBEAVER"
                          ? current.deadbeaver
                          : data.runner === "QUIT"
                            ? current.quit
                            : data.runner === "DUPES"
                              ? current.dupes
                              : data.runner === "BOGGYBOND"
                                ? current.boggybond
                                : data.runner === "GIGATRON"
                                  ? current.gigatron
                                  : data.runner === "GIMBOPOPE"
                                    ? current.gimbopope
                                    : data.runner === "GOLDFINGER"
                                      ? current.goldfinger
                                      : data.runner === "BEEPLE"
                                      ? current.beeple
                                      : data.runner === "SAINT"
                                        ? current.saint
                                        : data.runner === "DIBS"
                                        ? current.dibs
                                        : data.runner === "SLIMSHADY"
                                          ? current.slimshady
                                          : data.runner === "LILREDMERCY"
                                          ? current.lilredmercy
                                          : data.runner === "BLACKNICHOLSON"
                                            ? current.blacknicholson
                                            : data.runner === "GRIMYFRANKIE"
                                            ? current.grimyfrankie
                                            : data.runner === "DPUCK"
                                              ? current.dpuck
                                              : data.runner === "RYOSHIPAIN"
                                                ? current.ryoshipain
                                                : data.runner === "JAFBOT"
                                                  ? current.jafbot
                                                  : data.runner === "J4VAN"
                                                  ? current.j4van
                                                  : data.runner === "LAMPSETERNAL"
                                                    ? current.lampseternal
                                                    : data.runner === "CHRIS"
                                                      ? current.chris
                                                      : data.runner === "BOGGYMOSIAC"
                                                        ? current.boggymosiac
                                                        : data.runner === "BOGGYCLAUS"
                                                          ? current.boggyclaus
                                                          : data.runner === "BLACKBULL"
                                                            ? current.blackbull
                                                            : data.runner === "SOLTRAIN"
                                                              ? current.soltrain
                                                              : data.runner === "DIPPY"
                                                                ? current.dippy
                                                                : data.runner === "CZ"
                                                                  ? current.cz
                                                                  : data.runner === "GMA"
                                                                    ? current.gma
                                                                    : data.runner === "GMAMUTANT"
                                                                      ? current.gmamutant
                                                                      : data.runner === "SAMMI"
                                                                        ? current.sammi
                                                                        : data.runner === "RAF"
                                                                          ? current.raf
                                                                          : data.runner === "RARA"
                                                                            ? current.rara
                                                                            : data.runner === "ADAMWEITSMAN"
                                                                              ? current.adamweitsman
                                                                              : data.runner === "DIIIRK"
                                                                                ? current.diiirk
                                                                                : data.runner === "NINA"
                                                                                  ? current.nina
                                                                                  : data.runner === "JOKEROLYKOS"
                                                                                    ? current.jokerolykos
                                                                                    : data.runner === "AIOGYTTTV"
                                                                                      ? current.aiogytttv
                                                                                      : data.runner === "SQUIDDY"
                                                                                        ? current.squiddy
                                                                                        : data.runner === "THREE69"
                                                                                          ? current.three69
                                                                                            : data.runner === "ABPETH"
                                                                                              ? current.abpeth
                                                                                              : data.runner === "JOKERSMUTANT"
                                                                                                ? current.jokersmutant
                                                                                                : data.runner === "ELIEN"
                                                                                                  ? current.elien
                                                                                                  : data.runner === "POINTFARMCAP"
                                                                                                    ? current.pointfarmcap
                                                                                                    : data.runner === "JUNAIDSPRINCESS"
                                                                                                      ? current.junaidsprincess
                                                                                                      : data.runner === "FROSTYZ"
                                                                                                        ? current.frostyz
                                                                                                        : data.runner === "GRATEFULAPE"
                                                                                                          ? current.gratefulape
                                                                                                          : data.runner === "TJTHECREATOR"
                                                                                                            ? current.tjthecreator
                                                                                                            : data.runner === "LAMPSHADE"
                                                                                                              ? current.lampshade
                                                                                                              : data.runner === "TROPICAL"
                                                                                                                ? current.tropical
                                                                                                                : data.runner === "LAMPEYE"
                                                                                                                  ? current.lampeye
                                                                                                                  : current.mrblack;
      return already ? { ...current, ok: true as const } : { ...current, ok: false as const };
    }
    return readWallet(data.token);
  });

async function insertPlay(
  personKey: string,
  runner: string,
  seconds: number,
  score: number,
  coins: number,
  meters: number,
  shields: number,
  magnets: number,
  surges: number,
) {
  const sql = await getSql();
  await sql`
    insert into rail_play (person_key, runner, seconds, score, coins, meters, shields, magnets, surges)
    values (${personKey}, ${runner}, ${seconds}, ${score}, ${coins}, ${meters}, ${shields}, ${magnets}, ${surges})
  `;
}

export const getStats = createServerFn({ method: "POST" })
  .validator((input: { token?: string } | undefined) => (typeof input?.token === "string" ? input.token : ""))
  .handler(async ({ data: token }): Promise<RailStats> => {
    const sql = await getSql();
    const totals = await sql<{ players: number; seconds: number; coins: number }>`
      select count(distinct person_key)::int as players,
             coalesce(sum(seconds), 0)::int as seconds,
             coalesce(sum(coins), 0)::int as coins
      from rail_play
      where (
        meters >= 8 and seconds >= 1 and seconds <= (meters / 12.0) + 90
      ) or (
        meters = 0 and seconds between 1 and 900
      )
    `;
    const rows = await sql<{ runner: string; seconds: number }>`
      select case when runner = 'BOGGO' then 'BOGGY' else runner end as runner,
             coalesce(sum(seconds), 0)::int as seconds
      from rail_play
      where (
        meters >= 8 and seconds >= 1 and seconds <= (meters / 12.0) + 90
      ) or (
        meters = 0 and seconds between 1 and 900
      )
      group by 1
    `;
    const user = await resolveUser(token);
    const hash = await tokenHash(token);
    const keys = [user?.user_id, hash ? `g:${hash}` : ""].filter((key): key is string => Boolean(key));
    const mineMap = new Map<string, number>();
    let best = 0;
    let coins = 0;
    for (const key of keys) {
      const part = await sql<{ runner: string; seconds: number }>`
        select case when runner = 'BOGGO' then 'BOGGY' else runner end as runner,
               coalesce(sum(seconds), 0)::int as seconds
        from rail_play
        where person_key = ${key}
          and (
            (meters >= 8 and seconds >= 1 and seconds <= (meters / 12.0) + 90)
            or (meters = 0 and seconds between 1 and 900)
          )
        group by 1
      `;
      for (const row of part) {
        mineMap.set(row.runner, (mineMap.get(row.runner) ?? 0) + (Number(row.seconds) || 0));
      }
      const marks = await sql<{ best: number; coins: number }>`
        select coalesce(max(score), 0)::int as best,
               coalesce(sum(coins), 0)::int as coins
        from rail_play
        where person_key = ${key}
          and (
            (meters >= 8 and seconds >= 1 and seconds <= (meters / 12.0) + 90)
            or (meters = 0 and seconds between 1 and 900)
          )
      `;
      best = Math.max(best, Number(marks[0]?.best) || 0);
      coins += Number(marks[0]?.coins) || 0;
    }
    let rank: number | null = null;
    if (user?.user_id) {
      const runs = await sql<{ best: number; coins: number }>`
        select coalesce(max(score), 0)::int as best,
               coalesce(sum(coins), 0)::int as coins
        from rail_runs
        where user_id = ${user.user_id}
          and meters >= 8
          and seconds <= (meters / 12.0) + 90
      `;
      best = Math.max(best, Number(runs[0]?.best) || 0);
      if (coins === 0) coins = Number(runs[0]?.coins) || 0;
      const placed = await sql<{ score: number; created_at: string }>`
        select coalesce(max(r.score), 0)::int as score,
               p.created_at::text as created_at
        from rail_players p
        left join rail_runs r on r.user_id = p.user_id
        where p.user_id = ${user.user_id}
        group by p.created_at
      `;
      const mineScore = Number(placed[0]?.score) || 0;
      const mineAt = placed[0]?.created_at ?? "";
      if (mineScore > 0 && mineAt) {
        const ahead = await sql<{ ahead: number }>`
          select count(*)::int as ahead
          from (
            select p.user_id,
                   coalesce(max(r.score), 0)::int as score,
                   p.created_at
            from rail_players p
            left join rail_runs r on r.user_id = p.user_id
            group by p.user_id, p.created_at
            having coalesce(max(r.score), 0) > 0
          ) b
          where b.score > ${mineScore}
             or (b.score = ${mineScore} and b.created_at < ${mineAt}::timestamptz)
        `;
        rank = (Number(ahead[0]?.ahead) || 0) + 1;
      }
    }
    const mine = [...mineMap.entries()].map(([runner, seconds]) => ({ runner, seconds }));
    const mineSeconds = mine.reduce((sum, row) => sum + row.seconds, 0);
    const globalSkulls = await skullTotals();
    const globalDiamonds = await diamondTotals();
    const personalSkulls = { ...EMPTY_SKULLS };
    for (const key of keys) {
      const part = await skullTotals(key);
      personalSkulls.shield += part.shield;
      personalSkulls.magnet += part.magnet;
      personalSkulls.surge += part.surge;
    }
    const personalDiamonds = user?.user_id
      ? await diamondTotals(user.user_id)
      : hash
        ? await diamondTotals(`g:${hash}`)
        : 0;
    return {
      global: {
        players: Number(totals[0]?.players) || 0,
        coins: Number(totals[0]?.coins) || 0,
        ...sliceFrom(rows, Number(totals[0]?.seconds) || 0),
        skulls: globalSkulls,
        diamonds: globalDiamonds,
      },
      personal: { ...sliceFrom(mine, mineSeconds), best, coins, rank, skulls: personalSkulls, diamonds: personalDiamonds },
    };
  });

export const getStatBoard = createServerFn({ method: "POST" })
  .validator((raw: { token?: string; metric?: string; period?: string } | undefined) => ({
    token: typeof raw?.token === "string" ? raw.token : "",
    metric: cleanMetric(raw?.metric),
    period: cleanPeriod(raw?.period),
  }))
  .handler(async ({ data }): Promise<StatBoard> => {
    const sql = await getSql();
    const since = periodStart(data.period);
    const metric = data.metric;
    const user = await resolveUser(data.token);
    const ranked = await sql<{ name: string; value: number; mine: boolean; created_at: string }>`
      select p.name,
             p.created_at::text as created_at,
             coalesce(sum(
               case
                 when ${metric} = 'time' then r.seconds
                 when ${metric} = 'skulls' then r.shields + r.magnets + r.surges
                 else r.coins
               end
             ), 0)::int as value,
             bool_or(p.user_id = ${user?.user_id ?? ""}) as mine
      from rail_players p
      left join rail_play r on r.person_key = p.user_id
        and (${since}::timestamptz is null or r.created_at >= ${since}::timestamptz)
        and (
          (r.meters >= 8 and r.seconds >= 1 and r.seconds <= (r.meters / 12.0) + 90)
          or (r.meters = 0 and r.seconds between 1 and 900)
        )
      group by p.user_id, p.name, p.created_at
      having coalesce(sum(
        case
          when ${metric} = 'time' then r.seconds
          when ${metric} = 'skulls' then r.shields + r.magnets + r.surges
          else r.coins
        end
      ), 0) > 0
      order by value desc, p.created_at asc
    `;
    const rows: StatBoardRow[] = ranked.slice(0, 30).map((row, index) => ({
      rank: index + 1,
      name: row.name,
      value: Number(row.value) || 0,
      you: isMine(row.mine),
    }));
    const mineRow = ranked.find((row) => isMine(row.mine));
    const youIndex = ranked.findIndex((row) => isMine(row.mine));
    return {
      rows,
      you: mineRow
        ? {
            rank: youIndex < 0 ? null : youIndex + 1,
            name: mineRow.name,
            value: Number(mineRow.value) || 0,
          }
        : null,
    };
  });

export const recordPlay = createServerFn({ method: "POST" })
  .validator((input: { token?: string; runner?: string; seconds?: number; score?: number; meters?: number; coins?: number; shields?: number; magnets?: number; surges?: number }) => {
    const meters = Math.max(0, Math.min(1_000_000, Math.floor(Number(input?.meters) || 0)));
    return {
      token: typeof input?.token === "string" ? input.token : "",
      runner: cleanRunner(input?.runner),
      seconds: cleanSeconds(input?.seconds),
      score: Math.max(0, Math.min(10_000_000, Math.floor(Number(input?.score) || 0))),
      meters,
      coins: Math.max(0, Math.min(1_000_000, Math.floor(Number(input?.coins) || 0))),
      shields: clampSkull(cleanCount(input?.shields), meters),
      magnets: clampSkull(cleanCount(input?.magnets), meters),
      surges: clampSkull(cleanCount(input?.surges), meters),
    };
  })
  .handler(async ({ data }) => {
    const hash = await tokenHash(data.token);
    if (!hash) return { ok: false as const };
    const granted = await takeGranted(data.token, data.meters, data.coins, data.score);
    if (!granted) return { ok: false as const };
    const person = `g:${hash}`;
    if (!(await runnerAllowed(person, data.runner))) return { ok: false as const };
    await insertPlay(
      person,
      data.runner,
      granted.seconds,
      granted.score,
      granted.coins,
      granted.meters,
      watchedPickups(granted.shields, data.shields, granted.meters),
      watchedPickups(granted.magnets, data.magnets, granted.meters),
      watchedPickups(granted.surges, data.surges, granted.meters),
    );
    await creditPickupSkulls(person);
    const earned = await creditGoals(person);
    return readWallet(data.token, earned);
  });

async function keepGhost(userId: string, score: number, runner: string, packed: string) {
  const tape = decodeGhost(packed);
  if (!tape || tape.runner !== runner) return;
  const sql = await getSql();
  const best = await sql<{ best: number }>`
    select coalesce(max(score), 0)::int as best
    from rail_runs
    where user_id = ${userId}
  `;
  if (score < (Number(best[0]?.best) || 0)) return;
  const body = JSON.stringify({ seed: tape.seed, runner: tape.runner, events: tape.events });
  await sql`
    insert into rail_ghost (user_id, seed, runner, tape, score)
    values (${userId}, ${tape.seed}, ${tape.runner}, ${body}, ${score})
    on conflict (user_id) do update
    set seed = excluded.seed,
        runner = excluded.runner,
        tape = excluded.tape,
        score = excluded.score,
        updated_at = now()
    where rail_ghost.score <= excluded.score
  `;
}

export const getGhost = createServerFn({ method: "POST" })
  .validator((input: { name?: string } | undefined) => (typeof input?.name === "string" ? input.name : ""))
  .handler(async ({ data: name }): Promise<GhostTape | null> => {
    const clean = cleanName(name);
    if (!clean) return null;
    const sql = await getSql();
    const rows = await sql<{ tape: string }>`
      select tape
      from rail_ghost g
      join rail_players p on p.user_id = g.user_id
      where p.name_key = ${clean.toLowerCase()}
    `;
    return decodeGhost(rows[0]?.tape ?? "");
  });

export const submitRun = createServerFn({ method: "POST" })
  .validator((input: { token?: string; score: number; meters: number; coins: number; runner: string; seconds?: number; shields?: number; magnets?: number; surges?: number; ghost?: string }) => {
    const score = Math.max(0, Math.min(10_000_000, Math.floor(Number(input?.score) || 0)));
    const meters = Math.max(0, Math.min(1_000_000, Math.floor(Number(input?.meters) || 0)));
    const coins = Math.max(0, Math.min(1_000_000, Math.floor(Number(input?.coins) || 0)));
    const runner = cleanRunner(input?.runner);
    const token = typeof input?.token === "string" ? input.token : "";
    const seconds = cleanSeconds(input?.seconds);
    return {
      token,
      score,
      meters,
      coins,
      runner,
      seconds,
      shields: clampSkull(cleanCount(input?.shields), meters),
      magnets: clampSkull(cleanCount(input?.magnets), meters),
      surges: clampSkull(cleanCount(input?.surges), meters),
      ghost: typeof input?.ghost === "string" ? input.ghost.slice(0, 120_000) : "",
    };
  })
  .handler(async ({ data }) => {
    const user = await resolveUser(data.token);
    if (!user) {
      return { ok: false as const, error: "Claim a name first.", board: await loadBoard("") };
    }
    const granted = await takeGranted(data.token, data.meters, data.coins, data.score);
    if (!granted) {
      return { ok: false as const, error: "That run did not count.", board: await loadBoard(user.user_id) };
    }
    const hash = await tokenHash(data.token);
    if (hash) await absorbGuest(hash, user.user_id);
    if (!(await runnerAllowed(user.user_id, data.runner))) {
      return { ok: false as const, error: "That run did not count.", board: await loadBoard(user.user_id) };
    }
    const sql = await getSql();
    await sql`
      insert into rail_runs (user_id, score, meters, coins, runner, seconds)
      values (${user.user_id}, ${granted.score}, ${granted.meters}, ${granted.coins}, ${data.runner}, ${granted.seconds})
    `;
    await keepGhost(user.user_id, granted.score, data.runner, data.ghost);
    await insertPlay(
      user.user_id,
      data.runner,
      granted.seconds,
      granted.score,
      granted.coins,
      granted.meters,
      watchedPickups(granted.shields, data.shields, granted.meters),
      watchedPickups(granted.magnets, data.magnets, granted.meters),
      watchedPickups(granted.surges, data.surges, granted.meters),
    );
    await creditPickupSkulls(user.user_id);
    const earned = await creditGoals(user.user_id);
    const wallet = await readWallet(data.token, earned);
    return { ...wallet, ok: true as const, board: await loadBoard(user.user_id) };
  });
