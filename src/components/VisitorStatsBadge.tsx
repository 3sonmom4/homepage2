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
  const downloads = numberFormat.format(stats.coloringDownloads);

  return (
    <div className="mt-5 flex flex-col items-center gap-1.5">
      <p
        aria-label={`오늘 방문 ${today}명, 누적 방문 ${total}명`}
        className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border-2 border-[#FFFDF7] bg-[#FFFDF7]/10 px-3.5 py-1.5 text-[11px] font-bold text-[#FFFDF7] tabular-nums sm:text-xs"
      >
        <Eye className="h-3.5 w-3.5 shrink-0 text-[#FACC15]" aria-hidden="true" />
        <span>
          오늘 방문{' '}
          <span className="text-[#FACC15]">{today}</span>
        </span>
        <span aria-hidden="true" className="text-[#FFFDF7]/35">
          ·
        </span>
        <span>
          누적 <span className="text-[#FACC15]">{total}</span>
        </span>
      </p>
      <p className="text-[10px] leading-relaxed text-[#FFFDF7]/45 tabular-nums">
        호주 1호 컬러링북 내려받기 {downloads}번
      </p>
    </div>
  );
}
