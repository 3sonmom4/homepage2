/**
 * 김밥 오락실 《방 좀 치워라!》 실시간 순위표 API
 *
 * GET  /api/scores?limit=10  → 상위 점수 목록
 * POST /api/scores           → { name, score } 점수 등록 후 최신 순위표 반환
 *
 * 저장소: Vercel 마켓플레이스 Upstash Redis (무료 플랜, iad1)
 * 연결 시 Vercel이 넣어 주는 KV_REST_API_URL / KV_REST_API_TOKEN 을 사용합니다.
 * (Upstash 공식 이름인 UPSTASH_REDIS_REST_* 도 함께 지원)
 */

const SCORE_KEY = 'gimbap:cleanup:scores';
const RATE_KEY = 'gimbap:cleanup:rate';
const MAX_ENTRIES = 200;
const RATE_LIMIT = 6; // 한 IP 가 60초에 등록할 수 있는 횟수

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

type Entry = { id: string; name: string; score: number; at: number };

const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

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

function cleanName(raw: unknown): string {
  const text = typeof raw === 'string' ? raw : '';
  // 제어 문자와 따옴표를 지우고 공백을 정리합니다.
  const stripped = text
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>"`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return stripped.slice(0, 10);
}

function parseScores(raw: unknown): Entry[] {
  if (!Array.isArray(raw)) return [];
  const rows: Entry[] = [];
  for (let i = 0; i + 1 < raw.length; i += 2) {
    const member = raw[i];
    const score = Number(raw[i + 1]);
    if (typeof member !== 'string') continue;
    try {
      const parsed = JSON.parse(member) as Entry;
      rows.push({
        id: String(parsed.id || member),
        name: String(parsed.name || '이름없음').slice(0, 10),
        score: Number.isFinite(parsed.score) ? Number(parsed.score) : score,
        at: Number(parsed.at) || Date.now(),
      });
    } catch {
      // 예전 형식이거나 깨진 값은 건너뜁니다.
    }
  }
  return rows.slice(0, MAX_ENTRIES);
}

function readBody(body: unknown): { name?: unknown; score?: unknown } {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as { name?: unknown; score?: unknown };
    } catch {
      return {};
    }
  }
  if (typeof body === 'object') return body as { name?: unknown; score?: unknown };
  return {};
}

function clientIp(req: Req): string {
  const header = req.headers?.['x-forwarded-for'];
  const raw = Array.isArray(header) ? header[0] : header;
  return (raw || 'local').split(',')[0].trim().slice(0, 64);
}

export default async function handler(req: Req, res: Res) {
  noStore(res);

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    res.status(204).end();
    return;
  }

  if (!redisUrl || !redisToken) {
    res.status(503).json({
      ok: false,
      error: 'not_configured',
      message: '순위표 저장소가 아직 연결되지 않았습니다.',
      scores: [],
    });
    return;
  }

  try {
    if (req.method === 'GET') {
      const rawLimit = Array.isArray(req.query?.limit) ? req.query?.limit[0] : req.query?.limit;
      const limit = Math.min(50, Math.max(1, Number(rawLimit) || 10));
      const [rows] = await pipeline([
        ['ZRANGE', SCORE_KEY, 0, limit - 1, 'REV', 'WITHSCORES'],
      ]);
      res.status(200).json({ ok: true, scores: parseScores(rows).slice(0, limit) });
      return;
    }

    if (req.method === 'POST') {
      const body = readBody(req.body);
      const name = cleanName(body.name);
      const score = Math.round(Number(body.score));

      if (!name) {
        res.status(400).json({ ok: false, error: 'invalid_name', message: '닉네임을 적어 주세요.' });
        return;
      }
      if (!Number.isFinite(score) || score < -10000 || score > 100000) {
        res.status(400).json({ ok: false, error: 'invalid_score', message: '점수 범위를 확인해 주세요.' });
        return;
      }

      // 짧은 시간에 너무 많이 올리는 것을 막습니다. (IP 당 60초 6회)
      const rateKey = `${RATE_KEY}:${clientIp(req)}`;
      const [count] = await pipeline([
        ['INCR', rateKey],
        ['EXPIRE', rateKey, 60, 'NX'],
      ]);
      if (Number(count) > RATE_LIMIT) {
        res.status(429).json({ ok: false, error: 'rate_limited', message: '잠시 뒤에 다시 등록해 주세요.' });
        return;
      }

      const at = Date.now();
      const entry: Entry = {
        id: `${at.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        name,
        score,
        at,
      };

      const [, , rows] = await pipeline([
        ['ZADD', SCORE_KEY, score, JSON.stringify(entry)],
        ['ZREMRANGEBYRANK', SCORE_KEY, 0, -(MAX_ENTRIES + 1)],
        ['ZRANGE', SCORE_KEY, 0, 9, 'REV', 'WITHSCORES'],
      ]);

      res.status(201).json({
        ok: true,
        entry,
        scores: parseScores(rows).slice(0, 10),
      });
      return;
    }

    res.setHeader('Allow', 'GET, POST, OPTIONS');
    res.status(405).json({ ok: false, error: 'method_not_allowed' });
  } catch (error) {
    console.error('scores api error', error);
    res.status(500).json({ ok: false, error: 'server_error', scores: [] });
  }
}
