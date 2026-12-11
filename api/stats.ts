/**
 * 아지트 방문자 수 · 컬러링북 다운로드 수 집계 API
 *
 * GET  /api/stats  → { date, todayVisits, totalVisits, coloringDownloads, coloringDownloadsTotal }
 * POST /api/stats  → { type: 'visit' }                    오늘(KST) 방문 +1, 누적 +1
 *                    { type: 'download', item: '01_australia' }  항목 다운로드 +1
 *
 * 저장소는 김밥 오락실 순위표(/api/scores)와 같은 Vercel 마켓플레이스 Upstash Redis 입니다.
 * (KV_REST_API_URL · KV_REST_API_TOKEN, 또는 UPSTASH_REDIS_REST_*)
 *
 * 날짜 기준은 한국 시간(Asia/Seoul)이며, 하루 키는 48시간 뒤 자동으로 정리됩니다.
 */

const DAY_PREFIX = 'gimbap:stats:visits:day:';
const TOTAL_VISITS_KEY = 'gimbap:stats:visits:total';
const DOWNLOADS_KEY = 'gimbap:stats:downloads';
const DAY_TTL_SECONDS = 60 * 60 * 48; // 48시간
const FEATURED_ITEM = '01_australia';

type Req = {
  method?: string;
  query?: Record<string, string | string[]>;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
};

type Res = {
  status: (code: number) => Res;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
  end: () => void;
};

type Stats = {
  date: string;
  todayVisits: number;
  totalVisits: number;
  coloringDownloads: number;
  coloringDownloadsTotal: number;
  downloads: Record<string, number>;
};

const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const redisToken =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

function noStore(res: Res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
}

/** Upstash REST 파이프라인: [[cmd, arg...], ...] 을 보내고 결과 배열을 받습니다. */
async function pipeline(commands: (string | number)[][]): Promise<unknown[]> {
  const res = await fetch(`${redisUrl}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${redisToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });
  if (!res.ok) {
    throw new Error(`redis_${res.status}`);
  }
  const data = (await res.json()) as Array<{ result?: unknown; error?: string }>;
  return data.map((row) => (row && 'result' in row ? row.result : null));
}

/** 한국 시간 기준 오늘 날짜 (YYYY-MM-DD) */
function kstDate(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const pick = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? '';
  return `${pick('year')}-${pick('month')}-${pick('day')}`;
}

function toCount(raw: unknown): number {
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

/** HGETALL 결과(평면 배열)를 객체로 바꿉니다. */
function parseHash(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!Array.isArray(raw)) return out;
  for (let i = 0; i + 1 < raw.length; i += 2) {
    const field = raw[i];
    if (typeof field !== 'string') continue;
    out[field] = toCount(raw[i + 1]);
  }
  return out;
}

function buildStats(
  date: string,
  todayRaw: unknown,
  totalRaw: unknown,
  downloadsRaw: unknown,
): Stats {
  const downloads = parseHash(downloadsRaw);
  const coloringDownloadsTotal = Object.values(downloads).reduce(
    (sum, value) => sum + value,
    0,
  );
  return {
    date,
    todayVisits: toCount(todayRaw),
    totalVisits: toCount(totalRaw),
    coloringDownloads: downloads[FEATURED_ITEM] ?? 0,
    coloringDownloadsTotal,
    downloads,
  };
}

function readBody(body: unknown): { type?: unknown; item?: unknown } {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as { type?: unknown; item?: unknown };
    } catch {
      return {};
    }
  }
  if (typeof body === 'object') return body as { type?: unknown; item?: unknown };
  return {};
}

/** 다운로드 항목 이름은 정해진 형식만 받습니다. (예: 01_australia) */
function cleanItem(raw: unknown): string | null {
  const text = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  return /^[0-9]{2}_[a-z0-9_-]{1,32}$/.test(text) ? text : null;
}

export default async function handler(req: Req, res: Res) {
  noStore(res);

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    res.status(204).end();
    return;
  }

  const date = kstDate();
  const dayKey = `${DAY_PREFIX}${date}`;

  if (!redisUrl || !redisToken) {
    res.status(503).json({
      ok: false,
      error: 'not_configured',
      message: '방문자 수 저장소가 아직 연결되지 않았습니다.',
      date,
      todayVisits: 0,
      totalVisits: 0,
      coloringDownloads: 0,
      coloringDownloadsTotal: 0,
      downloads: {},
    });
    return;
  }

  try {
    if (req.method === 'GET') {
      const [todayRaw, totalRaw, downloadsRaw] = await pipeline([
        ['GET', dayKey],
        ['GET', TOTAL_VISITS_KEY],
        ['HGETALL', DOWNLOADS_KEY],
      ]);
      res
        .status(200)
        .json({ ok: true, ...buildStats(date, todayRaw, totalRaw, downloadsRaw) });
      return;
    }

    if (req.method === 'POST') {
      const body = readBody(req.body);
      const type = typeof body.type === 'string' ? body.type : '';

      if (type === 'visit') {
        const [todayRaw, , , totalRaw, downloadsRaw] = await pipeline([
          ['INCR', dayKey],
          ['EXPIRE', dayKey, DAY_TTL_SECONDS],
          ['INCR', TOTAL_VISITS_KEY],
          ['GET', TOTAL_VISITS_KEY],
          ['HGETALL', DOWNLOADS_KEY],
        ]);
        res.status(200).json({
          ok: true,
          ...buildStats(date, todayRaw, totalRaw, downloadsRaw),
        });
        return;
      }

      if (type === 'download') {
        const item = cleanItem(body.item);
        if (!item) {
          res.status(400).json({ ok: false, error: 'invalid_item' });
          return;
        }
        const [, todayRaw, totalRaw, downloadsRaw] = await pipeline([
          ['HINCRBY', DOWNLOADS_KEY, item, 1],
          ['GET', dayKey],
          ['GET', TOTAL_VISITS_KEY],
          ['HGETALL', DOWNLOADS_KEY],
        ]);
        res
          .status(200)
          .json({ ok: true, ...buildStats(date, todayRaw, totalRaw, downloadsRaw) });
        return;
      }

      res.status(400).json({ ok: false, error: 'invalid_type' });
      return;
    }

    res.setHeader('Allow', 'GET, POST, OPTIONS');
    res.status(405).json({ ok: false, error: 'method_not_allowed' });
  } catch (error) {
    console.error('stats api error', error);
    res.status(500).json({
      ok: false,
      error: 'server_error',
      date,
      todayVisits: 0,
      totalVisits: 0,
      coloringDownloads: 0,
      coloringDownloadsTotal: 0,
      downloads: {},
    });
  }
}
