/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Crown, RefreshCw, Trophy } from 'lucide-react';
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
    <div className="mt-6 rounded-3xl border border-[#e7d6ab] bg-[#fffdf5] p-6 shadow-[0_14px_32px_-22px_rgba(176,133,23,0.4)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efe3c6] pb-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e2c478] bg-[#fbf3d9] text-[#b08517]"
          >
            <Trophy className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-[family-name:var(--font-display)] text-xl text-[#3f5234] sm:text-2xl">
              울트라 슈퍼 파워짱!! 순위표
            </h3>
            <p className="mt-0.5 text-xs text-[#8a7a5e]">
              TOP 5 · 게임이 끝나면 자동으로 열리고, 닉네임으로 점수를 남길 수 있어요.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#e2c478] px-3 py-2 text-xs font-semibold text-[#7a6446] transition-colors hover:border-[#d4a338] hover:bg-[#fdf6e3] hover:text-[#a97b1f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a338]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          새로고침
        </button>
      </div>

      <ol className="mt-4 space-y-2">
        {isLoading && scores.length === 0 && (
          <li className="rounded-xl border border-dashed border-[#e5d3a8] px-4 py-3 text-center text-xs text-[#8a7a5e]">
            순위표를 불러오는 중…
          </li>
        )}

        {!isLoading && error && (
          <li className="rounded-xl border border-dashed border-[#e7c3b0] bg-[#fdf1ea] px-4 py-3 text-center text-xs text-[#a34f34]">
            {error}
          </li>
        )}

        {!isLoading && !error && scores.length === 0 && (
          <li className="rounded-xl border border-dashed border-[#e5d3a8] px-4 py-3 text-center text-xs text-[#8a7a5e]">
            아직 기록이 없어요. 《방 좀 치워라!》 첫 기록의 주인공이 되어 보세요!
          </li>
        )}

        {scores.map((entry, index) => (
          <li
            key={entry.id}
            className="flex items-center gap-2.5 rounded-xl border border-[#f0e6cc] bg-[#fffaf0] px-3.5 py-2.5"
          >
            <span className="w-5 shrink-0 text-center text-sm font-bold text-[#a97b1f]">
              {MEDALS[index] ?? index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                {index === 0 && <Crown className="h-3.5 w-3.5 shrink-0 text-[#d4a338]" aria-hidden="true" />}
                <span className="truncate text-sm font-semibold text-[#3f5234]">{entry.name}</span>
              </div>
              <p className="mt-0.5 text-[10px] text-[#a2916f] tabular-nums">
                {formatWhen(entry.at)}
              </p>
            </div>
            <span className="shrink-0 text-sm font-bold text-[#a97b1f] tabular-nums">
              {Number(entry.score).toLocaleString()}점
            </span>
          </li>
        ))}
      </ol>

      {updatedAt && !error && (
        <p className="mt-3 text-right text-[10px] text-[#b3a488]">
          최근 확인 {formatWhen(updatedAt)}
        </p>
      )}
    </div>
  );
}
