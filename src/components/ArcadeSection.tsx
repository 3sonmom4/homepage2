/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ExternalLink,
  Gamepad2,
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
      <section
        id={ARCADE_SECTION.id}
        aria-labelledby="gimbap-arcade-heading"
        className="mt-12 scroll-mt-24"
      >
        <div className="overflow-hidden rounded-[2rem] border-[3px] border-[#1E1B4B] bg-[#FFFBEB] p-5 text-[#1E1B4B] shadow-[7px_7px_0_#FF5A1F] sm:p-9">
          <div className="relative flex flex-col gap-4 border-b-[2.5px] border-[#1E1B4B]/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center rounded-full border-2 border-[#1E1B4B] bg-[#FACC15] px-2.5 py-1 text-[11px] font-bold text-[#1E1B4B] tabular-nums sm:text-xs">
                {ARCADE_SECTION.number} · 미니게임 놀이터
              </p>
              <h2
                id="gimbap-arcade-heading"
                className="mt-3 font-[family-name:var(--font-pop)] text-3xl tracking-tight text-[#1E1B4B] sm:text-4xl"
              >
                {ARCADE_SECTION.title}
              </h2>
              <p className="mt-2 font-[family-name:var(--font-display)] text-xl leading-snug text-[#A16207] sm:text-2xl">
                {ARCADE_SECTION.subtitle}
              </p>
            </div>

            <div
              aria-hidden="true"
              className="absolute top-0 right-0 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[2.5px] border-[#1E1B4B] bg-[#FACC15] text-[#1E1B4B] shadow-[3px_3px_0_#1E1B4B] sm:static sm:h-12 sm:w-12"
            >
              <Gamepad2 className="h-6 w-6" />
            </div>
          </div>

          <p className="mt-5 text-base leading-relaxed text-[#3D3A5C]">
            {ARCADE_SECTION.description}
          </p>

          <div className="mt-7 grid grid-cols-1 gap-5">
            {ARCADE_GAMES.map((game) => (
              <article
                key={game.id}
                className="rounded-3xl border-[2.5px] border-[#1E1B4B] bg-white p-5 shadow-[4px_4px_0_#1E1B4B] transition-colors hover:bg-[#FFFDF7] sm:p-6"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div
                      aria-hidden="true"
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-[2.5px] border-[#1E1B4B] bg-[#FACC15] text-2xl shadow-[3px_3px_0_#1E1B4B]"
                    >
                      {game.emoji}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <h3 className="font-[family-name:var(--font-display)] text-2xl leading-snug text-[#1E1B4B] sm:text-[1.7rem]">
                          {game.title}
                        </h3>
                        {game.version && (
                          <span className="rounded-full border-2 border-[#1E1B4B] bg-[#FF2E7E] px-2 py-0.5 text-[11px] font-bold text-[#1E1B4B]">
                            {game.version}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#3D3A5C] sm:text-[0.95rem]">
                        {game.description}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#1E1B4B] bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-bold text-[#A16207] tabular-nums">
                          <Timer className="h-3 w-3" aria-hidden="true" />
                          {formatTimeLimit(game.timeLimit)}
                        </span>
                        {game.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border-2 border-[#1E1B4B]/35 px-2.5 py-1 text-[11px] font-bold text-[#3D3A5C]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <dl className="mt-3 space-y-1 text-xs leading-relaxed text-[#3D3A5C] sm:text-[0.8rem]">
                        <div className="flex gap-2">
                          <dt className="shrink-0 font-bold text-[#A16207]">
                            💻 PC
                          </dt>
                          <dd>{game.controls.pc}</dd>
                        </div>
                        <div className="flex gap-2">
                          <dt className="shrink-0 font-bold text-[#A16207]">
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
                    className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-[2.5px] border-[#1E1B4B] bg-[#FF5A1F] px-5 py-3 text-sm font-bold whitespace-nowrap text-[#1E1B4B] shadow-[3px_3px_0_#1E1B4B] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#FF7A45] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:w-auto"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>지금 플레이</span>
                  </button>
                </div>

                {game.note && (
                  <p className="mt-4 border-t-[2.5px] border-dashed border-[#1E1B4B]/15 pt-3 text-[11px] leading-relaxed text-[#6B6250]">
                    {game.note}
                  </p>
                )}
              </article>
            ))}
          </div>

          {/* 게임을 하지 않아도 순위를 볼 수 있는 명예의 전당 */}
          <ArcadeLeaderboard />
        </div>
      </section>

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
                'linear-gradient(155deg, rgba(224,244,255,0.97) 0%, rgba(226,250,242,0.96) 55%, rgba(255,235,244,0.96) 100%)',
            }}
          >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#bfe6f8] bg-white/70 px-3 py-2 sm:gap-3 sm:px-4 sm:py-3">
            <p className="truncate font-[family-name:var(--font-display)] text-[13px] text-[#1e3a5f] sm:text-base">
              🕹️ {activeGame.title}
            </p>

            <div className="flex shrink-0 items-center gap-1.5">
              <a
                href={withCacheBust(activeGame.path)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${activeGame.title} 새 창에서 크게 열기`}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#31597d] transition-colors hover:bg-[#e0f4ff] hover:text-[#1a6f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5cc0e8]"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={handleToggleExpand}
                aria-label={isExpanded ? '전체화면 닫기' : '게임 전체화면'}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#31597d] transition-colors hover:bg-[#e0f4ff] hover:text-[#1a6f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5cc0e8]"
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
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#9bd3f0] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#1e3a5f] transition-colors hover:border-[#5cc0e8] hover:bg-[#e0f4ff] hover:text-[#1a6f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5cc0e8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>닫기</span>
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 items-stretch justify-center px-1.5 py-1.5 sm:px-4 sm:py-4">
            <div
              ref={playerRef}
              className="relative h-full w-full max-w-[430px] overflow-hidden rounded-xl border-[4px] border-[#a9d9f0] bg-white shadow-[0_18px_40px_-18px_rgba(48,116,156,0.45)] sm:rounded-2xl sm:border-[5px]"
            >
              {isFrameLoading && (
                <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#f4fbff] text-[#40617f]">
                  <span className="animate-pulse text-2xl" aria-hidden="true">
                    🧺
                  </span>
                  <p className="text-xs font-medium">게임을 불러오는 중…</p>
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

          <p className="shrink-0 px-3 pb-2 text-center text-[10px] leading-snug text-[#40617f] sm:pb-3 sm:text-[11px]">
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
