/**
 * 아지트 방문자 수 · 컬러링북 다운로드 수 집계 (프론트엔드)
 *
 * - 방문은 브라우저 세션당 한 번만 셉니다. (새 탭/새 창에서만 다시 셈)
 * - 집계 서버가 연결되지 않았거나 요청이 실패해도 화면은 조용히 그대로 둡니다.
 */

export interface VisitStats {
  date: string;
  todayVisits: number;
  totalVisits: number;
  coloringDownloads: number;
  coloringDownloadsTotal: number;
  downloads: Record<string, number>;
}

const STATS_ENDPOINT = '/api/stats';
const VISIT_FLAG_KEY = 'agit:visit:counted';

function isStats(value: unknown): value is VisitStats {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.date === 'string' &&
    Number.isFinite(Number(row.todayVisits)) &&
    Number.isFinite(Number(row.totalVisits))
  );
}

function normalize(raw: unknown): VisitStats | null {
  if (!isStats(raw)) return null;
  const downloads =
    raw.downloads && typeof raw.downloads === 'object'
      ? Object.fromEntries(
          Object.entries(raw.downloads).map(([key, value]) => [
            key,
            Number(value) || 0,
          ]),
        )
      : {};
  return {
    date: raw.date,
    todayVisits: Number(raw.todayVisits) || 0,
    totalVisits: Number(raw.totalVisits) || 0,
    coloringDownloads: Number(raw.coloringDownloads) || 0,
    coloringDownloadsTotal: Number(raw.coloringDownloadsTotal) || 0,
    downloads,
  };
}

async function postStats(payload: Record<string, string>, keepalive = false) {
  const res = await fetch(STATS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
    keepalive,
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { ok?: boolean };
  return data?.ok ? normalize(data) : null;
}

export async function fetchVisitStats(): Promise<VisitStats | null> {
  try {
    const res = await fetch(STATS_ENDPOINT, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean };
    return data?.ok ? normalize(data) : null;
  } catch {
    return null;
  }
}

/** 이 브라우저 세션에서 아직 세지 않았다면 방문 1회로 기록하고 최신 수치를 돌려줍니다. */
export async function trackVisitOnce(): Promise<VisitStats | null> {
  let alreadyCounted = false;
  try {
    alreadyCounted = window.sessionStorage.getItem(VISIT_FLAG_KEY) === '1';
  } catch {
    alreadyCounted = false;
  }

  if (alreadyCounted) {
    return fetchVisitStats();
  }

  try {
    window.sessionStorage.setItem(VISIT_FLAG_KEY, '1');
  } catch {
    // 시크릿 모드 등 저장이 막혀 있으면 그냥 새 방문으로 셉니다.
  }

  try {
    const counted = await postStats({ type: 'visit' });
    return counted ?? (await fetchVisitStats());
  } catch {
    return fetchVisitStats();
  }
}

/** 컬러링북 PDF 다운로드 클릭을 셉니다. (페이지가 닫혀도 요청이 나가도록 keepalive) */
export function trackColoringDownload(item: string) {
  try {
    void postStats({ type: 'download', item }, true);
  } catch {
    // 집계 실패는 다운로드를 막지 않습니다.
  }
}
