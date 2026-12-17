/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AudioLines,
  BookOpenText,
  Clapperboard,
  Disc3,
  ExternalLink,
  Film,
  Gamepad2,
  Palette,
  Pause,
  Play,
  Volume2,
  VolumeX,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ArcadeSection from './components/ArcadeSection';
import ColoringBookSection from './components/ColoringBookSection';
import PopArtStudioBackground from './components/PopArtStudioBackground';
import VisitorStatsBadge from './components/VisitorStatsBadge';
import {
  GIMBAP_THEATER_CONTENT,
  MENU_CARDS,
  ORIGINAL_INTRO,
  ROMANTIC_FM_CONTENT,
  SITE_INFO,
  type MenuCardMeta,
} from './data/agitContent';

const MENU_ICON_MAP: Record<MenuCardMeta['id'], LucideIcon> = {
  manual: BookOpenText,
  'romantic-fm': Disc3,
  'gimbap-theater': Clapperboard,
  'coloring-book': Palette,
  'gimbap-arcade': Gamepad2,
};

/**
 * 팝아트 창작 스튜디오 메뉴 카드 테마.
 * 01 스카이 · 02 코랄 핑크 · 03 오렌지 · 04 시안 · 05 버터 골드.
 * 굵은 잉크 테두리 + 같은 색 오프셋 그림자로 한 세트처럼 보이게 맞췄습니다.
 */
const MENU_CARD_THEMES: Record<
  MenuCardMeta['id'],
  {
    card: string;
    number: string;
    iconWrap: string;
    iconMotion: string;
    badgeText: string;
    accentText: string;
  }
> = {
  manual: {
    card: 'border-[#1E293B] bg-[#FFF7ED] shadow-[5px_5px_0_#0284C7] hover:shadow-[7px_7px_0_#0284C7]',
    number: 'border-[#1E293B] bg-[#0284C7] text-white',
    iconWrap: 'border-[#1E293B] bg-[#0284C7] text-white',
    iconMotion: 'group-hover:-rotate-6',
    badgeText: '프로필',
    accentText: 'text-[#0369A1]',
  },
  'romantic-fm': {
    card: 'border-[#1E293B] bg-[#FFF0F6] shadow-[5px_5px_0_#FB7185] hover:shadow-[7px_7px_0_#FB7185]',
    number: 'border-[#1E293B] bg-[#FB7185] text-[#1E293B]',
    iconWrap: 'border-[#1E293B] bg-[#FB7185] text-[#1E293B]',
    iconMotion: 'group-hover:rotate-45',
    badgeText: '선곡 · 음악방',
    accentText: 'text-[#E11D48]',
  },
  'gimbap-theater': {
    card: 'border-[#1E293B] bg-[#FFF2EA] shadow-[5px_5px_0_#FF6B4A] hover:shadow-[7px_7px_0_#FF6B4A]',
    number: 'border-[#1E293B] bg-[#FF6B4A] text-[#1E293B]',
    iconWrap: 'border-[#1E293B] bg-[#FF6B4A] text-[#1E293B]',
    iconMotion: 'group-hover:-rotate-12',
    badgeText: '작은 상영관',
    accentText: 'text-[#C2410C]',
  },
  'coloring-book': {
    card: 'border-[#1E293B] bg-[#ECFEFF] shadow-[5px_5px_0_#06B6D4] hover:shadow-[7px_7px_0_#06B6D4]',
    number: 'border-[#1E293B] bg-[#06B6D4] text-[#1E293B]',
    iconWrap: 'border-[#1E293B] bg-[#06B6D4] text-[#1E293B]',
    iconMotion: 'group-hover:-rotate-6',
    badgeText: '무료 자료실',
    accentText: 'text-[#0E7490]',
  },
  'gimbap-arcade': {
    card: 'border-[#1E293B] bg-[#FFFBEB] shadow-[6px_6px_0_#FF6B4A] hover:shadow-[8px_8px_0_#FF6B4A]',
    number: 'border-[#1E293B] bg-[#FACC15] text-[#1E293B]',
    iconWrap: 'border-[#1E293B] bg-[#FACC15] text-[#1E293B]',
    iconMotion: 'group-hover:-rotate-6',
    badgeText: '미니게임 놀이터',
    accentText: 'text-[#C2410C]',
  },
};

const NUMBER_PILL =
  'inline-flex items-center rounded-full border-2 border-[#1E293B] px-2.5 py-1 text-[11px] font-bold tracking-wide tabular-nums';

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const [imageError, setImageError] = useState(false);
  const [activePendingSlot, setActivePendingSlot] = useState<string | null>(
    null,
  );
  const [failedThumbnails, setFailedThumbnails] = useState<
    Record<string, boolean>
  >({});

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  // 낭만 FM 플레이리스트: 첫 번째 곡이 기본 선택됩니다.
  const fmTracks = ROMANTIC_FM_CONTENT.tracks;
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const safeTrackIndex = Math.min(currentTrackIndex, fmTracks.length - 1);
  const currentTrack = fmTracks[safeTrackIndex];
  // 트랙을 바꿨을 때 새 곡을 바로 이어서 재생할지 여부
  const pendingAutoplayRef = useRef(false);

  useEffect(() => {
    if (!pendingAutoplayRef.current) {
      return;
    }
    pendingAutoplayRef.current = false;
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    audio.volume = volume;
    audio.muted = isMuted;
    void audio.play().catch(() => setIsPlaying(false));
    // 트랙이 바뀐 순간에만 새 곡을 자동으로 이어 재생합니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeTrackIndex]);

  // 바로가기 주소(?section=coloring, #coloring-book)로 들어와도 해당 방으로 이동합니다.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = (
      params.get('section') ??
      window.location.hash.replace('#', '')
    )
      .trim()
      .toLowerCase();
    if (!raw) {
      return;
    }
    const targetId =
      raw === 'coloring' || raw === 'color' || raw === 'coloring-book'
        ? 'coloring-book'
        : raw;
    const target = document.getElementById(targetId);
    if (!target) {
      return;
    }

    let cancelledByUser = false;
    const align = () => {
      if (!cancelledByUser) {
        target.scrollIntoView({ block: 'start' });
      }
    };
    const stopOnUserScroll = () => {
      cancelledByUser = true;
    };

    // 위쪽 코너(오락실 순위표·미리보기 그림)가 늦게 채워지면 아래 코너가 밀려서
    // 처음 맞춘 자리가 어긋납니다. 화면이 자리를 잡은 뒤 한 번 더 맞춰 줍니다.
    // (들어오자마자 손으로 화면을 움직이면 더 이상 건드리지 않습니다.)
    window.requestAnimationFrame(align);
    const alignTimers = [250, 900, 2000].map((delay) =>
      window.setTimeout(align, delay),
    );

    window.addEventListener('wheel', stopOnUserScroll, { passive: true });
    window.addEventListener('touchmove', stopOnUserScroll, { passive: true });
    window.addEventListener('keydown', stopOnUserScroll);
    window.addEventListener('load', align);

    return () => {
      cancelledByUser = true;
      alignTimers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener('wheel', stopOnUserScroll);
      window.removeEventListener('touchmove', stopOnUserScroll);
      window.removeEventListener('keydown', stopOnUserScroll);
      window.removeEventListener('load', align);
    };
  }, []);

  async function handleTogglePlayPause() {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (isPlaying) {
      audio.pause();
      return;
    }

    try {
      await audio.play();
    } catch {
      setIsPlaying(false);
    }
  }

  function handleSelectTrack(index: number) {
    if (index === safeTrackIndex) {
      // 지금 선택된 곡을 다시 누르면 재생/일시정지를 오갑니다.
      void handleTogglePlayPause();
      return;
    }
    setCurrentTrackIndex(index);
    setCurrentTime(0);
    setDuration(0);
    pendingAutoplayRef.current = true;
  }

  function handleTrackEnded() {
    if (safeTrackIndex < fmTracks.length - 1) {
      // 다음 곡이 있으면 이어서 재생합니다.
      setCurrentTrackIndex(safeTrackIndex + 1);
      setCurrentTime(0);
      setDuration(0);
      pendingAutoplayRef.current = true;
      return;
    }
    // 마지막 곡이 끝나면 처음부터 다시 들을 수 있게 처음으로 되감습니다.
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
    }
    setCurrentTime(0);
    setIsPlaying(false);
  }

  function handleSeekChange(nextTime: number) {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  }

  function handleVolumeChange(nextVolume: number) {
    const audio = audioRef.current;
    setVolume(nextVolume);
    const shouldMute = nextVolume === 0;
    setIsMuted(shouldMute);
    if (audio) {
      audio.volume = nextVolume;
      audio.muted = shouldMute;
    }
  }

  function handleToggleMute() {
    const audio = audioRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && volume === 0) {
      setVolume(0.8);
      if (audio) {
        audio.volume = 0.8;
      }
    }
    if (audio) {
      audio.muted = nextMuted;
    }
  }

  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const effectiveVolume = isMuted ? 0 : volume;

  return (
    <div className="relative min-h-screen text-[#1E293B]">
      <PopArtStudioBackground />

      {/* 상단 내비게이션: 크림 화이트 바탕 + 잉크 굵은 선 */}
      <header className="relative z-20 border-b-[3px] border-[#1E293B] bg-[#FFFDF7]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-10 sm:py-4">
          <a href="#top" className="group flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 -rotate-6 items-center justify-center rounded-xl border-[2.5px] border-[#1E293B] bg-[#FACC15] text-base shadow-[2px_2px_0_#1E293B] transition-transform duration-200 group-hover:rotate-0 motion-reduce:transition-none"
            >
              🎨
            </span>
            <span className="truncate font-[family-name:var(--font-pop)] text-[1.05rem] tracking-tight text-[#1E293B] sm:text-xl">
              {SITE_INFO.hideoutName}
            </span>
          </a>

          <nav
            aria-label="아지트 메뉴"
            className="hidden items-center gap-1 lg:flex"
          >
            {MENU_CARDS.map((menu) => (
              <a
                key={menu.id}
                href={`#${menu.id}`}
                className="rounded-full border-2 border-transparent px-3 py-1.5 text-sm font-bold whitespace-nowrap text-[#475569] underline-offset-4 transition-colors hover:border-[#1E293B] hover:bg-white hover:text-[#1E293B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
              >
                {menu.shortTitle ?? menu.title}
              </a>
            ))}
          </nav>

          <p className="hidden shrink-0 items-center gap-1.5 rounded-full border-2 border-[#1E293B] bg-[#FACC15] px-3 py-1 text-xs font-bold whitespace-nowrap text-[#1E293B] shadow-[2px_2px_0_#1E293B] sm:text-sm xl:inline-flex">
            {SITE_INFO.statusText}
          </p>
        </div>
      </header>

      <main
        id="top"
        className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-10 sm:py-12 lg:py-16"
      >
        {/* 히어로: 팝아트 창작 스튜디오 간판 */}
        <section
          aria-labelledby="hero-title"
          className="relative overflow-hidden rounded-[2rem] border-[3px] border-[#1E293B] bg-white px-6 py-8 shadow-[8px_8px_0_#FACC15] sm:px-10 sm:py-12 lg:px-14 lg:py-14"
        >
          {/* 팝 도트 바탕 */}
          <div
            aria-hidden="true"
            className="pop-dots-soft pointer-events-none absolute inset-0 opacity-70"
          />

          {/* 오른쪽 위 팝아트 햇살 (옐로우 방사형) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-60 w-60 rounded-full opacity-90 sm:-top-32 sm:-right-32 sm:h-80 sm:w-80"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, #FACC15 0deg 10deg, #FDE68A 10deg 20deg)',
            }}
          />

          {/* 왼쪽 아래 코랄 사각 스티커 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 -left-6 h-20 w-20 rotate-12 rounded-2xl border-[3px] border-[#1E293B] bg-[#FB7185]/25"
          />

          <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1E293B] bg-white px-3 py-1 text-xs font-bold text-[#1E293B] shadow-[2px_2px_0_#1E293B] sm:text-sm">
                  <span aria-hidden="true" className="text-[#FF6B4A]">
                    ✦
                  </span>
                  {SITE_INFO.welcomeMessage}
                </span>
                <span className="inline-flex items-center rounded-full border-2 border-[#1E293B] bg-[#FACC15] px-3 py-1 text-xs font-bold text-[#1E293B] shadow-[2px_2px_0_#1E293B] sm:text-sm">
                  🎨 팝아트 창작 스튜디오
                </span>
              </div>

              <h1
                id="hero-title"
                className="mt-5 font-[family-name:var(--font-pop)] text-[2.6rem] leading-[1.12] tracking-tight text-[#1E293B] [text-shadow:4px_4px_0_#FACC15] sm:text-6xl lg:text-[4.2rem]"
              >
                {SITE_INFO.brand}
              </h1>

              <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-[family-name:var(--font-display)] text-lg leading-snug text-[#475569] sm:text-xl">
                <span className="rounded-md bg-[#FACC15]/60 px-1.5 font-bold text-[#1E293B]">
                  {SITE_INFO.brandKorean}
                </span>
                {SITE_INFO.brandSubtitle.split('·').map((name) => (
                  <span
                    key={name}
                    className="rounded-full border-2 border-[#1E293B]/15 bg-white px-2.5 py-0.5 font-bold text-[#475569]"
                  >
                    {name.trim()}
                  </span>
                ))}
              </p>

              <p className="mt-4 font-[family-name:var(--font-display)] text-2xl leading-snug text-[#F43F5E] sm:text-3xl">
                {SITE_INFO.slogan}
              </p>
            </div>

            {/* 스튜디오 명패 */}
            <div className="relative w-full max-w-sm shrink-0 rounded-2xl border-[3px] border-[#1E293B] bg-white p-5 shadow-[5px_5px_0_#FB7185] lg:w-72 lg:rotate-[1.5deg]">
              <p className="inline-flex items-center gap-1 rounded-full border-2 border-[#1E293B] bg-[#FFE8DC] px-2.5 py-0.5 text-[11px] font-bold text-[#C2410C]">
                창작 작업실 안내
              </p>
              <p className="mt-3 font-[family-name:var(--font-pop)] text-xl leading-snug text-[#1E293B]">
                그림 · 노래 · 영상
                <br />
                다 만드는 작업실
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                노트 속 낭만을 하나씩 꺼내 오늘도 톡톡 튀겨 봅니다.
              </p>
              <div aria-hidden="true" className="mt-4 flex items-center gap-1.5">
                {['#0284C7', '#FF6B4A', '#FB7185', '#FACC15', '#06B6D4'].map(
                  (color) => (
                    <span
                      key={color}
                      className="h-3.5 w-3.5 rounded-full border-2 border-[#1E293B]"
                      style={{ backgroundColor: color }}
                    />
                  ),
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 메뉴 카드 01~05: 코너마다 다른 팝 컬러 */}
        <nav aria-label="아지트 주요 메뉴" className="mt-7 sm:mt-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {MENU_CARDS.map((menu) => {
              const Icon = MENU_ICON_MAP[menu.id];
              const theme = MENU_CARD_THEMES[menu.id];
              const isArcade = menu.id === 'gimbap-arcade';
              return (
                <a
                  key={menu.id}
                  href={`#${menu.id}`}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border-[3px] p-5 transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6 ${
                    isArcade ? 'sm:col-span-2 lg:col-span-4' : ''
                  } ${theme.card}`}
                >
                  {/* 낭만 FM: LP 링 장식 */}
                  {menu.id === 'romantic-fm' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-7 -bottom-7 h-24 w-24 rounded-full border-2 border-dashed border-[#FB7185]/45"
                    >
                      <div className="m-3 h-18 w-18 rounded-full border-2 border-[#FB7185]/25" />
                    </div>
                  )}

                  {/* 김밥 극장: 입장권 모서리 장식 */}
                  {menu.id === 'gimbap-theater' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 bottom-3 h-10 w-10 rounded-lg border-2 border-dashed border-[#FF6B4A]/50"
                    />
                  )}

                  {/* 김밥 오락실: 옐로우 조명 + 오렌지 링 + 콘페티 */}
                  {isArcade && (
                    <>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-10 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.55),transparent_70%)]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-7 -bottom-12 h-36 w-36 rounded-full border-2 border-dashed border-[#FF6B4A]/40"
                      >
                        <div className="m-5 h-24 w-24 rounded-full border-2 border-[#FF6B4A]/25" />
                      </div>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-6 right-24 hidden h-4 w-4 rotate-12 rounded-[4px] border-2 border-[#1E293B] bg-[#FB7185] sm:block"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-14 right-40 hidden h-3.5 w-3.5 rounded-full border-2 border-[#1E293B] bg-[#06B6D4] sm:block"
                      />
                    </>
                  )}

                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <span
                      className={`${NUMBER_PILL} ${theme.number}`}
                    >
                      {menu.number} · {theme.badgeText}
                    </span>
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 transition-transform duration-200 motion-reduce:transition-none ${theme.iconWrap} ${theme.iconMotion}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>

                  <div
                    className={`relative z-10 mt-5 ${
                      isArcade
                        ? 'sm:flex sm:items-end sm:justify-between sm:gap-6'
                        : ''
                    }`}
                  >
                    <div>
                      <h2 className="font-[family-name:var(--font-display)] text-2xl leading-snug text-[#1E293B] sm:text-[1.6rem]">
                        {menu.title}
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                        {menu.subtitle}
                      </p>
                    </div>

                    {isArcade && (
                      <span className="mt-3 inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border-[2.5px] border-[#1E293B] bg-[#FF6B4A] px-4 py-2 text-sm font-bold whitespace-nowrap text-[#1E293B] shadow-[3px_3px_0_#1E293B] transition-transform duration-150 group-hover:-translate-y-0.5 sm:mt-0">
                        🕹️ 지금 플레이 →
                      </span>
                    )}
                  </div>
                </a>
              );
            })}
          </div>
        </nav>

        {/* 섹션 01: 자기소개 */}
        <section
          id="manual"
          aria-labelledby="manual-heading"
          className="mt-12 scroll-mt-24 space-y-5 sm:mt-14 sm:space-y-6"
        >
          {/* 자기소개 카드 */}
          <div className="relative overflow-hidden rounded-[2rem] border-[3px] border-[#1E293B] bg-white p-6 shadow-[7px_7px_0_#0284C7] sm:p-10 lg:p-12">
            <div className="border-b-[2.5px] border-[#1E293B]/15 pb-5">
              <p className={`${NUMBER_PILL} border-[#1E293B] bg-[#0284C7] text-white`}>
                01 · 자기소개
              </p>
              <h2
                id="manual-heading"
                className="mt-3 font-[family-name:var(--font-pop)] text-3xl tracking-tight text-[#1E293B] sm:text-4xl"
              >
                {ORIGINAL_INTRO.sectionTitle}
              </h2>
            </div>

            <div className="mt-8 flex flex-col items-center gap-8 md:flex-row md:items-center md:gap-10">
              <div className="w-full max-w-[380px] shrink-0 md:w-[340px] lg:w-[380px]">
                <div className="overflow-hidden rounded-2xl border-[3px] border-[#1E293B] bg-[#FFF7ED] shadow-[5px_5px_0_#FB7185] transition-transform duration-200 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  {!imageError ? (
                    <img
                      src={ORIGINAL_INTRO.imageSrc}
                      alt={ORIGINAL_INTRO.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      className="block aspect-square w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-square w-full items-center justify-center">
                      <span className="text-base font-medium text-[#475569]">
                        MomDaeRo 앨범 커버
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 text-center md:text-left">
                <p className="text-sm font-bold text-[#0369A1]">
                  {ORIGINAL_INTRO.nicknameLabel}
                </p>
                <h3 className="mt-2 font-[family-name:var(--font-pop)] text-4xl leading-tight tracking-tight text-[#1E293B] [text-wrap:balance] sm:text-5xl">
                  <span className="inline-block -rotate-1 border-[2.5px] border-[#1E293B] bg-[#FACC15] px-2.5 py-0.5 shadow-[3px_3px_0_#1E293B]">
                    {ORIGINAL_INTRO.nickname}
                  </span>
                </h3>

                <div className="mt-6 border-t-[2.5px] border-dashed border-[#1E293B]/20 pt-5">
                  <p className="text-sm font-bold text-[#0369A1]">
                    {ORIGINAL_INTRO.oneLinerLabel}
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {ORIGINAL_INTRO.oneLinerItems.map((item) => (
                      <li
                        key={item.word}
                        className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5"
                      >
                        <span className="rounded-md border-2 border-[#1E293B]/15 bg-[#FFF7ED] px-1.5 py-0.5 text-base font-bold whitespace-nowrap text-[#1E293B]">
                          {item.word}
                        </span>
                        <span className="text-base leading-relaxed font-medium text-[#475569] sm:text-lg">
                          {item.desc}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* 하고 싶은 일 (옐로우 포인트 카드) */}
          <div className="rounded-[2rem] border-[3px] border-[#1E293B] bg-[#FEF3C7] p-6 shadow-[7px_7px_0_#FF6B4A] transition-transform duration-200 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-10">
            <h3 className="font-[family-name:var(--font-pop)] text-3xl tracking-tight text-[#1E293B]">
              {ORIGINAL_INTRO.aspirationTitle}
            </h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {ORIGINAL_INTRO.aspirationItems.map((item) => (
                <li
                  key={item.word}
                  className="rounded-2xl border-[2.5px] border-[#1E293B]/15 bg-white/80 px-4 py-3"
                >
                  <p className="font-[family-name:var(--font-pop)] text-xl tracking-tight text-[#1E293B]">
                    {item.word}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed font-medium text-[#475569] sm:text-base">
                    {item.desc}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 섹션 02: 낭만 FM (코랄 핑크 포인트) */}
        <section
          id={ROMANTIC_FM_CONTENT.id}
          aria-labelledby="romantic-fm-heading"
          className="mt-12 scroll-mt-24 rounded-[2rem] border-[3px] border-[#1E293B] bg-[#FFF0F6] p-6 shadow-[7px_7px_0_#FB7185] transition-transform duration-200 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-9 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center lg:gap-9"
        >
          <div>
            <div className="flex items-center justify-between gap-3 border-b-[2.5px] border-[#1E293B]/15 pb-4">
              <span className={`${NUMBER_PILL} border-[#1E293B] bg-[#FB7185] text-[#1E293B]`}>
                {ROMANTIC_FM_CONTENT.number} · 선곡 · 음악방
              </span>
              <Disc3
                className="h-5 w-5 shrink-0 text-[#E11D48]"
                aria-hidden="true"
              />
            </div>

            <h2
              id="romantic-fm-heading"
              className="mt-4 font-[family-name:var(--font-pop)] text-3xl tracking-tight text-[#1E293B]"
            >
              {ROMANTIC_FM_CONTENT.title}
            </h2>

            <p className="mt-2 font-[family-name:var(--font-display)] text-xl leading-snug text-[#E11D48] sm:text-2xl">
              {ROMANTIC_FM_CONTENT.subtitle}
            </p>

            {ROMANTIC_FM_CONTENT.description && (
              <p className="mt-3 text-base leading-relaxed text-[#475569]">
                {ROMANTIC_FM_CONTENT.description}
              </p>
            )}

            {/* 낭만 FM 오디오 플레이어 (자동 재생 없음) */}
            <div className="mt-5 rounded-2xl border-[2.5px] border-[#1E293B] bg-white p-4 shadow-[4px_4px_0_#1E293B] sm:p-5">
              <audio
                ref={audioRef}
                src={currentTrack.audioUrl}
                preload="metadata"
                onLoadedMetadata={(event) => {
                  const nextDuration = event.currentTarget.duration;
                  if (Number.isFinite(nextDuration)) {
                    setDuration(nextDuration);
                  }
                  event.currentTarget.volume = volume;
                  event.currentTarget.muted = isMuted;
                }}
                onDurationChange={(event) => {
                  const nextDuration = event.currentTarget.duration;
                  if (Number.isFinite(nextDuration)) {
                    setDuration(nextDuration);
                  }
                }}
                onTimeUpdate={(event) => {
                  setCurrentTime(event.currentTarget.currentTime);
                }}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={handleTrackEnded}
              />

              <div className="flex items-center gap-3.5">
                <button
                  type="button"
                  onClick={handleTogglePlayPause}
                  aria-label={
                    isPlaying
                      ? `${currentTrack.title} 일시정지`
                      : `${currentTrack.title} 재생`
                  }
                  className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#1E293B] bg-[#FB7185] text-[#1E293B] shadow-[3px_3px_0_#1E293B] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#FDA4AF] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-[family-name:var(--font-display)] text-xl text-[#1E293B] sm:text-2xl">
                    {currentTrack.title}
                  </p>
                  <p className="mt-0.5 text-[11px] font-bold text-[#5C6B72] tabular-nums sm:text-xs">
                    {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <input
                  type="range"
                  min={0}
                  max={duration > 0 ? duration : 0}
                  step={0.1}
                  value={Math.min(currentTime, duration > 0 ? duration : 0)}
                  disabled={duration <= 0}
                  onChange={(event) =>
                    handleSeekChange(Number(event.currentTarget.value))
                  }
                  aria-label="재생 진행 바"
                  className="pop-range h-3 w-full cursor-pointer appearance-none rounded-full border-2 border-[#1E293B] accent-[#FB7185] disabled:cursor-default"
                  style={{
                    background: `linear-gradient(to right, #FB7185 ${progressPercent}%, #FFE1ED ${progressPercent}%)`,
                  }}
                />
              </div>

              <div className="mt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? '음소거 해제' : '음소거'}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-2 border-transparent text-[#E11D48] transition-colors hover:border-[#1E293B] hover:bg-[#FFF0F6] hover:text-[#1E293B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                >
                  {effectiveVolume === 0 ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>

                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={effectiveVolume}
                  onChange={(event) =>
                    handleVolumeChange(Number(event.currentTarget.value))
                  }
                  aria-label="볼륨 조절"
                  className="pop-range-sm h-2.5 w-24 cursor-pointer appearance-none rounded-full border-2 border-[#1E293B] accent-[#FB7185]"
                  style={{
                    background: `linear-gradient(to right, #FB7185 ${effectiveVolume * 100}%, #FFE1ED ${effectiveVolume * 100}%)`,
                  }}
                />
              </div>
            </div>

            {/* 낭만 FM 플레이리스트 — 곡을 누르면 그 곡으로 바뀌며 바로 이어집니다 */}
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-[family-name:var(--font-display)] text-lg text-[#1E293B] sm:text-xl">
                  오늘의 선곡
                </h3>
                <span className="rounded-full border-2 border-[#1E293B] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#E11D48] tabular-nums">
                  {fmTracks.length}곡
                </span>
              </div>

              <ol className="mt-2.5 space-y-2">
                {fmTracks.map((track, index) => {
                  const isCurrent = index === safeTrackIndex;
                  const isNowPlaying = isCurrent && isPlaying;
                  return (
                    <li key={track.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectTrack(index)}
                        aria-current={isCurrent ? 'true' : undefined}
                        aria-label={
                          isNowPlaying
                            ? `${track.title} 일시정지`
                            : `${track.title} 재생`
                        }
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border-[2.5px] border-[#1E293B] px-3 py-2.5 text-left transition-[background-color,transform,box-shadow] duration-150 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                          isCurrent
                            ? 'bg-[#FB7185] shadow-[3px_3px_0_#1E293B]'
                            : 'bg-white shadow-[3px_3px_0_#FFE1ED] hover:bg-[#FFF5F9]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#1E293B] text-xs font-bold tabular-nums ${
                            isCurrent
                              ? 'bg-[#1E293B] text-white'
                              : 'bg-[#FFE1ED] text-[#E11D48]'
                          }`}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block font-[family-name:var(--font-display)] text-base leading-snug break-keep text-[#1E293B] sm:text-xl">
                            {track.title}
                          </span>
                          {track.note && (
                            <span
                              className={`mt-0.5 block truncate text-[11px] font-bold sm:text-xs ${
                                isCurrent
                                  ? 'text-[#1E293B]/80'
                                  : 'text-[#5C6B72]'
                              }`}
                            >
                              {track.note}
                            </span>
                          )}
                        </span>

                        {isNowPlaying ? (
                          <span className="flex shrink-0 items-center gap-1 rounded-full border-2 border-[#1E293B] bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#E11D48] sm:px-2">
                            <AudioLines
                              className="h-3.5 w-3.5 animate-pulse motion-reduce:animate-none"
                              aria-hidden="true"
                            />
                            <span className="hidden sm:inline">재생 중</span>
                          </span>
                        ) : isCurrent ? (
                          <span className="flex shrink-0 items-center gap-1 rounded-full border-2 border-[#1E293B] bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#1E293B] sm:px-2">
                            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">선택됨</span>
                          </span>
                        ) : (
                          <Play
                            className="h-4 w-4 shrink-0 text-[#E11D48]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* LP판 · 턴테이블 · 머그컵 장식 일러스트 (팝 컬러) */}
          <div
            aria-hidden="true"
            className="mt-6 flex items-center justify-center border-t-[2.5px] border-dashed border-[#1E293B]/20 pt-5 lg:mt-0 lg:border-t-0 lg:border-l-[2.5px] lg:border-l-[#1E293B]/15 lg:pt-0 lg:pl-7"
          >
            <svg
              className="w-full max-w-[330px]"
              viewBox="0 0 340 132"
              fill="none"
            >
              {/* 음표 장식 */}
              <text
                x="24"
                y="30"
                fill="#FB7185"
                fontSize="20"
                fontWeight="700"
              >
                ♪
              </text>
              <text
                x="204"
                y="24"
                fill="#0284C7"
                fontSize="17"
                fontWeight="700"
              >
                ♫
              </text>

              {/* 팝 턴테이블 본체 */}
              <rect
                x="22"
                y="34"
                width="172"
                height="84"
                rx="14"
                fill="#0284C7"
                stroke="#1E293B"
                strokeWidth="3"
              />
              <rect
                x="30"
                y="42"
                width="156"
                height="68"
                rx="10"
                fill="#FFFDF7"
                stroke="#1E293B"
                strokeWidth="2.5"
              />

              {/* 회전하는 LP판 */}
              <g
                className="animate-vinyl-spin"
                style={{
                  transformOrigin: '94px 76px',
                  animationPlayState: isPlaying ? 'running' : 'paused',
                }}
              >
                <circle
                  cx="94"
                  cy="76"
                  r="29"
                  fill="#1E293B"
                  stroke="#1E293B"
                  strokeWidth="2"
                />
                <circle
                  cx="94"
                  cy="76"
                  r="23"
                  stroke="#FFFFFF"
                  strokeOpacity="0.28"
                  strokeWidth="1.2"
                />
                <circle
                  cx="94"
                  cy="76"
                  r="17"
                  stroke="#FFFFFF"
                  strokeOpacity="0.22"
                  strokeWidth="1"
                />
                <circle
                  cx="94"
                  cy="76"
                  r="10.5"
                  fill="#FB7185"
                  stroke="#FFFDF7"
                  strokeWidth="2"
                />
                <circle cx="94" cy="76" r="2.6" fill="#FFFDF7" />
                <circle cx="101" cy="72" r="1.6" fill="#FACC15" />
              </g>

              {/* 톤암 & 노브 */}
              <circle
                cx="162"
                cy="54"
                r="6"
                fill="#FACC15"
                stroke="#1E293B"
                strokeWidth="2"
              />
              <path
                d="M162 54 L144 82 L126 86"
                stroke="#FF6B4A"
                strokeWidth="3.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect
                x="120"
                y="83"
                width="9"
                height="6"
                rx="2"
                transform="rotate(-14 120 83)"
                fill="#1E293B"
              />
              <circle cx="164" cy="96" r="4" fill="#1E293B" />
              <circle cx="149" cy="96" r="3" fill="#FF6B4A" />

              {/* 머그컵 & 김 */}
              <path
                d="M254 44 C248 34, 260 26, 254 16"
                stroke="#FB7185"
                strokeOpacity="0.55"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M270 42 C264 32, 276 24, 270 14"
                stroke="#0284C7"
                strokeOpacity="0.5"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <ellipse
                cx="264"
                cy="112"
                rx="36"
                ry="7"
                fill="#FACC15"
                stroke="#1E293B"
                strokeWidth="2.5"
              />
              <path
                d="M291 66 H298 C304 66 308 71 308 77 C308 83 304 88 298 88 H291"
                stroke="#1E293B"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M237 58 H291 V86 C291 100 280 109 264 109 C248 109 237 100 237 86 V58 Z"
                fill="#FFFFFF"
                stroke="#1E293B"
                strokeWidth="2.5"
              />
              <ellipse cx="264" cy="58" rx="27" ry="6" fill="#FF6B4A" />
              <ellipse
                cx="264"
                cy="58"
                rx="15"
                ry="2.8"
                fill="#FACC15"
                fillOpacity="0.65"
              />
            </svg>
          </div>
        </section>

        {/* 섹션 03: 김밥 극장 (비비드 오렌지 포인트) */}
        <section
          id={GIMBAP_THEATER_CONTENT.id}
          aria-labelledby="gimbap-theater-heading"
          className="mt-12 scroll-mt-24 space-y-5 sm:space-y-6"
        >
          <div className="rounded-[2rem] border-[3px] border-[#1E293B] bg-[#FFF2EA] p-6 shadow-[7px_7px_0_#FF6B4A] sm:p-9">
            <div className="flex flex-col items-center gap-7 md:flex-row md:items-center md:justify-between">
              <div className="flex-1 text-center md:text-left">
                <p className={`${NUMBER_PILL} border-[#1E293B] bg-[#FF6B4A] text-[#1E293B]`}>
                  {GIMBAP_THEATER_CONTENT.number} · 작은 상영관
                </p>
                <h2
                  id="gimbap-theater-heading"
                  className="mt-3 font-[family-name:var(--font-pop)] text-3xl tracking-tight text-[#1E293B] sm:text-4xl"
                >
                  {GIMBAP_THEATER_CONTENT.title}
                </h2>

                <div className="mt-3 flex items-center justify-center gap-2 text-[#C2410C] md:justify-start">
                  <Clapperboard className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <p className="font-[family-name:var(--font-display)] text-xl text-[#C2410C] sm:text-2xl">
                    {GIMBAP_THEATER_CONTENT.subtitle}
                  </p>
                </div>

                <p className="mt-3 text-base leading-relaxed text-[#475569]">
                  {GIMBAP_THEATER_CONTENT.description}
                </p>
              </div>

              {/* 김밥 극장 대표 이미지 (원본 비율 유지) */}
              <div className="w-full max-w-[340px] shrink-0 md:w-[300px] lg:w-[340px]">
                <div className="overflow-hidden rounded-2xl border-[3px] border-[#1E293B] bg-[#FFE8DC] shadow-[5px_5px_0_#1E293B]">
                  {!failedThumbnails['banner'] ? (
                    <img
                      src={GIMBAP_THEATER_CONTENT.bannerImageUrl}
                      alt={GIMBAP_THEATER_CONTENT.bannerImageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedThumbnails((prev) => ({
                          ...prev,
                          banner: true,
                        }))
                      }
                      className="block h-auto w-full"
                    />
                  ) : (
                    <div className="flex aspect-video w-full items-center justify-center">
                      <span className="text-sm font-medium text-[#475569]">
                        김밥 패밀리 단체 사진
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div
            className={`grid grid-cols-1 gap-5 sm:gap-6 ${
              GIMBAP_THEATER_CONTENT.videos.length === 2
                ? 'md:mx-auto md:max-w-4xl md:grid-cols-2'
                : 'md:grid-cols-3'
            }`}
          >
            {GIMBAP_THEATER_CONTENT.videos.map((video) => {
              const hasYoutubeLink = video.youtubeUrl.trim().length > 0;
              const hasInstagramLink =
                (video.instagramUrl ?? '').trim().length > 0;
              const hasThumbnail =
                video.thumbnailUrl.trim().length > 0 &&
                !failedThumbnails[video.slotNumber];
              const displayTitle =
                video.title.trim().length > 0
                  ? video.title
                  : `${video.slotNumber} · 작품 제목 자리`;
              const isPendingNoticeOpen =
                activePendingSlot === video.slotNumber;

              return (
                <article
                  key={video.slotNumber}
                  className="flex flex-col justify-between rounded-3xl border-[3px] border-[#1E293B] bg-white p-5 shadow-[5px_5px_0_#FF6B4A] transition-transform duration-200 ease-out hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full border-2 border-[#1E293B] bg-[#FFE8DC] px-2.5 py-0.5 text-[11px] font-bold text-[#C2410C] tabular-nums">
                        {video.slotNumber}
                      </span>
                      <Film
                        className="h-4 w-4 text-[#C2410C]"
                        aria-hidden="true"
                      />
                    </div>

                    {/* 영상 썸네일 공간 (원본 비율 유지) */}
                    {hasYoutubeLink ? (
                      <a
                        href={video.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${displayTitle} 유튜브로 보기`}
                        className="group relative block w-full overflow-hidden rounded-2xl border-[2.5px] border-[#1E293B] bg-[#FFE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                      >
                        {hasThumbnail ? (
                          <img
                            src={video.thumbnailUrl}
                            alt={displayTitle}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedThumbnails((prev) => ({
                                ...prev,
                                [video.slotNumber]: true,
                              }))
                            }
                            className="block h-auto w-full transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 text-[#C2410C]">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-[#1E293B] bg-[#FACC15]">
                              <Play
                                className="ml-0.5 h-5 w-5 text-[#1E293B]"
                                aria-hidden="true"
                              />
                            </div>
                            <span className="text-xs font-medium">
                              영상 썸네일 자리
                            </span>
                          </div>
                        )}
                      </a>
                    ) : (
                      <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#FF6B4A]/60 bg-[#FFE8DC]/70 text-[#C2410C]">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-[#1E293B] bg-[#FACC15]">
                          <Play
                            className="ml-0.5 h-5 w-5 text-[#1E293B]"
                            aria-hidden="true"
                          />
                        </div>
                        <span className="text-xs font-medium">
                          영상 썸네일 자리
                        </span>
                      </div>
                    )}

                    {/* 작품 제목 및 소개 공간 */}
                    <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl leading-snug text-[#1E293B] [text-wrap:balance] sm:text-2xl">
                      {displayTitle}
                    </h3>
                    {video.description && video.description.trim().length > 0 && (
                      <p className="mt-2.5 text-sm leading-relaxed text-[#475569] sm:text-[0.9375rem]">
                        {video.description}
                      </p>
                    )}
                  </div>

                  {/* 재생 버튼 영역 */}
                  <div className="mt-5 border-t-[2.5px] border-dashed border-[#1E293B]/15 pt-4">
                    {hasYoutubeLink || hasInstagramLink ? (
                      <div className="flex flex-col gap-2.5">
                        {hasYoutubeLink && (
                          <a
                            href={video.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-[2.5px] border-[#1E293B] bg-[#FF6B4A] px-4 py-2.5 text-sm font-bold whitespace-nowrap text-[#1E293B] shadow-[3px_3px_0_#1E293B] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#FF5722] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                          >
                            <Play
                              className="h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>유튜브로 보기</span>
                          </a>
                        )}
                        {hasInstagramLink && (
                          <a
                            href={video.instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-[2.5px] border-[#1E293B] bg-white px-4 py-2.5 text-sm font-bold whitespace-nowrap text-[#C2410C] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#FFF2EA] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                          >
                            <ExternalLink
                              className="h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>인스타 릴스로 보기</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setActivePendingSlot((prev) =>
                              prev === video.slotNumber
                                ? null
                                : video.slotNumber,
                            )
                          }
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-[2.5px] border-[#1E293B] bg-white px-4 py-2.5 text-sm font-bold whitespace-nowrap text-[#C2410C] transition-colors duration-150 hover:bg-[#FFF2EA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                        >
                          <Play
                            className="h-4 w-4 shrink-0 text-[#FF6B4A]"
                            aria-hidden="true"
                          />
                          <span>유튜브 재생 연결 대기</span>
                        </button>
                        {isPendingNoticeOpen && (
                          <p className="mt-2 text-center text-xs leading-relaxed text-[#475569]">
                            유튜브 영상 링크가 등록되면 이곳에서 바로 감상하실 수
                            있습니다.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 섹션 05: 김밥 오락실 (미니게임 놀이터) — 놀 거리를 먼저 보여 주려고 자료실보다 위에 둡니다 */}
        <ArcadeSection />

        {/* 섹션 04: 김밥 패밀리와 떠나는 세계여행 (무료 컬러링북 자료실) */}
        <ColoringBookSection />

        {/* 하단 문구: 잉크색 팝아트 간판 */}
        <footer className="mt-12 rounded-[2rem] border-[3px] border-[#1E293B] bg-[#1E293B] px-6 py-9 text-center shadow-[7px_7px_0_#FACC15] sm:mt-14 sm:px-10 sm:py-10">
          <p className="font-[family-name:var(--font-pop)] text-2xl tracking-wide text-[#FFFDF7] sm:text-3xl">
            {SITE_INFO.footerQuote}
          </p>
          <div
            aria-hidden="true"
            className="mt-4 flex items-center justify-center gap-1.5"
          >
            {['#0284C7', '#FB7185', '#FF6B4A', '#FACC15', '#06B6D4'].map(
              (color) => (
                <span
                  key={color}
                  className="h-3 w-3 rounded-full border-2 border-[#FFFDF7]"
                  style={{ backgroundColor: color }}
                />
              ),
            )}
          </div>

          <VisitorStatsBadge />
        </footer>
      </main>
    </div>
  );
}
