/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Eye } from 'lucide-react';
import { useEffect, useState } from 'react';
import { trackVisitOnce, type VisitStats } from '../lib/stats';

const numberFormat = new Intl.NumberFormat('ko-KR');

/**
 * 푸터 방문자 수 배지.
 * 아지트에 처음 들어온 세션이면 방문 1회를 기록하고, 최신 오늘·누적 수치를 보여 줍니다.
 */
export default function VisitorStatsBadge() {
  const [stats, setStats] = useState<VisitStats | null>(null);

  useEffect(() => {
    let alive = true;
    void trackVisitOnce().then((next) => {
      if (alive && next) {
        setStats(next);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!stats) {
    return null;
  }

  const today = numberFormat.format(stats.todayVisits);
  const total = numberFormat.format(stats.totalVisits);
  const downloads = numberFormat.format(stats.coloringDownloadsTotal);

  return (
    <div className="mt-7 flex flex-col items-center gap-2">
      <p
        aria-label={`오늘 방문 ${today}명, 누적 방문 ${total}명`}
        className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-amber-200 srf-butter px-3.5 py-1.5 text-[11px] text-ink-soft tabular-nums"
      >
        <Eye className="h-3.5 w-3.5 shrink-0 text-ink-mute" aria-hidden="true" />
        <span>
          오늘 방문 <span className="font-medium text-ink">{today}</span>
        </span>
        <span aria-hidden="true" className="text-ink-mute/50">
          ·
        </span>
        <span>
          누적 <span className="font-medium text-ink">{total}</span>
        </span>
      </p>
      <p className="text-[10px] leading-relaxed text-ink-mute tabular-nums">
        컬러링북 내려받기 {downloads}번
      </p>
    </div>
  );
}
