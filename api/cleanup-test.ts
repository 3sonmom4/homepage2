/**
 * 일회성 정리용 임시 엔드포인트 (검증 후 삭제 예정)
 * 이름이 '테스트'인 테스트 점수만 골라 지웁니다.
 */
const SCORE_KEY = 'gimbap:cleanup:scores';
const GUARD = '8f3a1c9d';

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

type Req = { method?: string; query?: Record<string, string | string[]> };
type Res = {
  status: (code: number) => Res;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
};

async function pipeline(commands: (string | number)[][]) {
  const res = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  const data = (await res.json()) as Array<{ result?: unknown }>;
  return data.map((row) => (row && 'result' in row ? row.result : null));
}

export default async function handler(req: Req, res: Res) {
  res.setHeader('Cache-Control', 'no-store');
  const key = Array.isArray(req.query?.k) ? req.query?.k[0] : req.query?.k;
  if (key !== GUARD) {
    res.status(404).json({ ok: false });
    return;
  }
  if (!url || !token) {
    res.status(500).json({ ok: false, error: 'not_configured' });
    return;
  }

  const [members] = await pipeline([['ZRANGE', SCORE_KEY, 0, -1]]);
  const rows = Array.isArray(members) ? (members as string[]) : [];
  const targets: string[] = [];
  for (const member of rows) {
    try {
      const parsed = JSON.parse(member) as { name?: string };
      if (parsed.name === '테스트') targets.push(member);
    } catch {
      // ignore
    }
  }

  if (targets.length > 0) {
    await pipeline([['ZREM', SCORE_KEY, ...targets]]);
  }

  const [left] = await pipeline([['ZRANGE', SCORE_KEY, 0, -1, 'WITHSCORES']]);
  res.status(200).json({ ok: true, removed: targets.length, remaining: left });
}
