/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

/**
 * 김밥 오락실 명예의 전당.
 * 《방 좀 치워라!》가 저장하는 울트라 슈퍼 파워짱!! 순위표(/api/scores)를 읽어 TOP 5를 보여 줍니다.
 * 점수 등록은 게임이 끝난 화면에서 닉네임으로 바로 할 수 있습니다.
 */

interface ScoreEntry {
  id: string;
  name: string;
  score: number;
  at: number;
}

const API = '/api/scores';
const TOP = 5;

const MEDALS = ['🥇', '🥈', '🥉'];

function formatWhen(ts: number): string {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function ArcadeLeaderboard() {
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API}?limit=${TOP}&t=${Date.now()}`, {
        cache: 'no-store',
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.ok) {
        throw new Error(data?.error ?? `http_${response.status}`);
      }
      setScores(Array.isArray(data.scores) ? data.scores : []);
      setUpdatedAt(Date.now());
      setError(null);
    } catch {
      setError('순위표를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void load();
      }
    }, 60000);
    return () => window.clearInterval(timer);
  }, [load]);

  return (
    <div className="mt-8 rounded-2xl border border-amber-200 srf-highlight p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.26em] text-ink-soft">
            명예의 전당 · TOP {TOP}
          </p>
          <h3 className="mt-2.5 text-[1.35rem] leading-snug font-bold text-ink sm:text-[1.5rem]">
            울트라 슈퍼 파워짱!! 순위표
          </h3>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-mute">
            게임이 끝나면 자동으로 열리고, 닉네임으로 점수를 남길 수 있어요.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void load()}
          className="cta-outline inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-300 px-3.5 py-1.5 text-[11.5px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          새로고침
        </button>
      </div>

      <ol className="mt-4 divide-y divide-amber-200 overflow-hidden rounded-xl border border-amber-200 srf-white">
        {isLoading && scores.length === 0 && (
          <li className="px-1 py-4 text-center text-[11.5px] text-ink-mute">
            순위표를 불러오는 중…
          </li>
        )}

        {!isLoading && error && (
          <li className="px-1 py-4 text-center text-[11.5px] font-medium text-ink">
            {error}
          </li>
        )}

        {!isLoading && !error && scores.length === 0 && (
          <li className="px-1 py-4 text-center text-[11.5px] leading-relaxed text-ink-mute">
            아직 기록이 없어요. 《방 좀 치워라!》 첫 기록의 주인공이 되어 보세요!
          </li>
        )}

        {scores.map((entry, index) => (
          <li
            key={entry.id}
            className={`flex items-center gap-3 px-3 py-3 sm:px-4 ${
              index === 0 ? 'srf-butter' : ''
            }`}
          >
            <span className="w-5 shrink-0 text-center text-[13px] text-ink-mute tabular-nums">
              {MEDALS[index] ?? index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <span
                className={
                  index === 0
                    ? 'truncate font-display text-[1.02rem] text-ink'
                    : 'truncate font-display text-[1.02rem] text-ink-soft'
                }
              >
                {entry.name}
              </span>
              <p className="mt-0.5 text-[10px] text-ink-mute tabular-nums">
                {formatWhen(entry.at)}
              </p>
            </div>
            <span className="shrink-0 font-display text-[0.98rem] text-ink tabular-nums">
              {Number(entry.score).toLocaleString()}점
            </span>
          </li>
        ))}
      </ol>

      {updatedAt && !error && (
        <p className="mt-3 text-right text-[10px] text-ink-mute tabular-nums">
          최근 확인 {formatWhen(updatedAt)}
        </p>
      )}
    </div>
  );
}
