/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ExternalLink,
  Maximize2,
  Minimize2,
  Play,
  Timer,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ARCADE_GAMES,
  ARCADE_SECTION,
  type ArcadeGame,
} from '../data/arcadeGames';
import ArcadeLeaderboard from './ArcadeLeaderboard';
import SectionCard from './SectionCard';
import SectionHead from './SectionHead';

/**
 * 김밥 오락실: 등록된 미니게임 목록을 카드로 보여 주고,
 * 고른 게임을 설치 없이 '전용 플레이 화면'에서 바로 실행합니다.
 * 게임을 추가하려면 src/data/arcadeGames.ts 의 ARCADE_GAMES 배열에만 넣으면 됩니다.
 */

function formatTimeLimit(timeLimit: number): string {
  return timeLimit > 0 ? `제한시간 ${timeLimit}초` : '시간 제한 없음';
}

/**
 * 게임 HTML을 새로 배포할 때마다 이 값을 올립니다.
 * 휴대폰 브라우저에 남은 옛 게임 화면(캐시) 대신 새 파일을 불러오게 하는 표시입니다.
 */
const GAME_ASSET_VERSION = '20261210-v08c';

function withCacheBust(path: string): string {
  const separator = path.includes('?') ? '&' : '?';
  return `${path}${separator}v=${GAME_ASSET_VERSION}`;
}

export default function ArcadeSection() {
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [isFrameLoading, setIsFrameLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);

  const activeGame = ARCADE_GAMES.find((game) => game.id === activeGameId) ?? null;

  function handleStartGame(game: ArcadeGame) {
    setActiveGameId(game.id);
    setIsFrameLoading(true);
    setIsExpanded(false);
  }

  function handleCloseGame() {
    setActiveGameId(null);
    setIsExpanded(false);
    window.setTimeout(() => {
      document
        .getElementById(ARCADE_SECTION.id)
        ?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }, 80);
  }

  // 아지트 주소 뒤에 ?game=<게임 id> 를 붙이면 그 게임이 바로 열립니다. (공유용 링크)
  useEffect(() => {
    const requestedId = new URLSearchParams(window.location.search).get('game');
    if (!requestedId || !ARCADE_GAMES.some((game) => game.id === requestedId)) {
      return;
    }
    setActiveGameId(requestedId);
    setIsFrameLoading(true);
  }, []);

  // 플레이 화면이 열려 있는 동안에는 뒤쪽 페이지가 따라 스크롤되지 않게 합니다.
  useEffect(() => {
    if (!activeGame) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [activeGame]);

  // 게임 화면이 어떤 이유로 로딩 표시를 못 지우더라도, 잠시 뒤에는 직접 조작할 수 있게 합니다.
  useEffect(() => {
    if (!activeGameId) {
      return;
    }
    const timer = window.setTimeout(() => setIsFrameLoading(false), 6000);
    return () => window.clearTimeout(timer);
  }, [activeGameId]);

  // PC에서 게임 화면을 한 번도 누르지 않고 방향키만 눌러도 게임이 움직이도록,
  // 아지트 페이지에서 눌린 좌우 방향키를 게임 화면으로 넘겨 줍니다.
  useEffect(() => {
    if (!activeGame) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        handleCloseGame();
        return;
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
        return;
      }
      const frame = frameRef.current;
      if (!frame) {
        return;
      }
      event.preventDefault();
      frame.contentWindow?.focus();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGame]);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsExpanded(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  async function handleToggleExpand() {
    const player = playerRef.current;
    if (!player) {
      return;
    }

    try {
      if (!document.fullscreenElement) {
        await player.requestFullscreen();
        setIsExpanded(true);
      } else {
        await document.exitFullscreen();
        setIsExpanded(false);
      }
    } catch {
      // 전체화면을 지원하지 않는 브라우저(일부 모바일)에서는 플레이 화면만 유지합니다.
      setIsExpanded(false);
    }
  }

  return (
    <>
      <SectionCard id={ARCADE_SECTION.id} labelledBy="gimbap-arcade-heading">
        <SectionHead
          number={ARCADE_SECTION.number}
          label="미니게임 놀이터"
          title={ARCADE_SECTION.title}
          titleId="gimbap-arcade-heading"
          tagline={ARCADE_SECTION.subtitle}
          aside={
            <p className="hidden text-[11px] tracking-[0.18em] text-ink-mute sm:block tabular-nums">
              게임 {ARCADE_GAMES.length}개
            </p>
          }
        />

        <p className="mt-4 max-w-2xl text-[14px] leading-[1.95] text-ink-soft">
          {ARCADE_SECTION.description}
        </p>

        <div className="mt-8 space-y-5">
          {ARCADE_GAMES.map((game) => (
            <article
              key={game.id}
              className="rounded-2xl border border-amber-200 srf-cream p-4 shadow-[0_2px_8px_rgba(38,35,30,0.04)] sm:p-6"
            >
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
              <div className="flex items-start gap-4 sm:gap-5">
                <div
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl srf-butter-bright text-xl shadow-[0_2px_0_#d9a400]"
                >
                  {game.emoji}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="text-[1.35rem] leading-snug font-bold text-ink sm:text-[1.45rem]">
                      {game.title}
                    </h3>
                    {game.version && (
                      <span className="text-[10px] font-medium tracking-[0.24em] text-ink-mute">
                        {game.version}
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 max-w-2xl text-[13.5px] leading-[1.9] text-ink-soft">
                    {game.description}
                  </p>

                  <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 srf-white px-2.5 py-1 text-[11px] font-medium text-ink-soft tabular-nums">
                      <Timer className="h-3 w-3" aria-hidden="true" />
                      {formatTimeLimit(game.timeLimit)}
                    </span>
                    {game.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-amber-200 srf-white px-2.5 py-1 text-[11px] text-ink-mute"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <dl className="mt-4 space-y-1.5 text-[11.5px] leading-relaxed text-ink-mute">
                    <div className="flex gap-2">
                      <dt className="shrink-0 font-medium text-ink-soft">
                        💻 PC
                      </dt>
                      <dd>{game.controls.pc}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="shrink-0 font-medium text-ink-soft">
                        📱 모바일
                      </dt>
                      <dd>{game.controls.mobile}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleStartGame(game)}
                className="cta-coral inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[14px] font-semibold whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 sm:w-auto"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>지금 플레이</span>
              </button>
              </div>

              {game.note && (
                <p className="mt-5 border-l-2 border-amber-300 pl-4 text-[11.5px] leading-relaxed text-ink-mute">
                  {game.note}
                </p>
              )}
            </article>
          ))}
        </div>

        {/* 게임을 하지 않아도 순위를 볼 수 있는 명예의 전당 */}
        <ArcadeLeaderboard />
      </SectionCard>

      {/* 전용 플레이 화면: 설치 없이 게임을 화면 가득 띄웁니다. */}
      {activeGame &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeGame.title} 플레이 화면`}
            className="fixed inset-0 z-[100] flex flex-col backdrop-blur-sm"
            style={{
              background:
                'linear-gradient(160deg, rgba(255,253,245,0.97) 0%, rgba(254,247,220,0.97) 55%, rgba(251,238,226,0.97) 100%)',
            }}
          >
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line srf-cream-veil px-3 py-2 sm:gap-3 sm:px-4 sm:py-3">
              <p className="truncate font-display text-[13px] text-ink sm:text-[15px]">
                🕹️ {activeGame.title}
              </p>

              <div className="flex shrink-0 items-center gap-1.5">
                <a
                  href={withCacheBust(activeGame.path)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${activeGame.title} 새 창에서 크게 열기`}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-ink-mute transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter-deep"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={handleToggleExpand}
                  aria-label={isExpanded ? '전체화면 닫기' : '게임 전체화면'}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-mute transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter-deep"
                >
                  {isExpanded ? (
                    <Minimize2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCloseGame}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line srf-white px-3 py-1.5 text-[11.5px] font-medium text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter-deep"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>닫기</span>
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 items-stretch justify-center px-1.5 py-1.5 sm:px-4 sm:py-4">
              <div
                ref={playerRef}
                className="relative h-full w-full max-w-[430px] overflow-hidden rounded-[14px] border border-line srf-white shadow-[0_24px_60px_-30px_rgba(120,98,54,0.55)] sm:rounded-[18px]"
              >
                {isFrameLoading && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 srf-cream text-ink-mute">
                    <span className="animate-pulse text-2xl" aria-hidden="true">
                      🧺
                    </span>
                    <p className="text-[11.5px]">게임을 불러오는 중…</p>
                  </div>
                )}

                <iframe
                  ref={frameRef}
                  src={withCacheBust(activeGame.path)}
                  title={`${activeGame.title} 게임`}
                  onLoad={() => setIsFrameLoading(false)}
                  allow="autoplay; fullscreen"
                  className="block h-full w-full border-0 bg-white"
                />
              </div>
            </div>

            <p className="shrink-0 px-3 pb-2 text-center text-[10px] leading-snug text-ink-mute sm:pb-3 sm:text-[11px]">
              <span className="sm:hidden">📱 게임 화면을 누른 채 좌우로 드래그!</span>
              <span className="hidden sm:inline">
                PC는 방향키(← →), 휴대폰은 게임 화면을 누른 채 좌우로 드래그하면 됩니다. 게임이 잘 안 움직이면 게임 화면을 한 번 눌러 주세요.
              </span>
            </p>
          </div>,
          document.body,
        )}
    </>
  );
}
