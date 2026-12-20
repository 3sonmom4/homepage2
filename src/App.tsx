/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ArrowRight,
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
import SectionCard from './components/SectionCard';
import SectionHead from './components/SectionHead';
import StudioBackdrop from './components/StudioBackdrop';
import VisitorStatsBadge from './components/VisitorStatsBadge';
import {
  GIMBAP_THEATER_CONTENT,
  MENU_CARDS,
  MOMDAERO_CHANNEL,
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

/** 목차 한 줄에 붙는 작은 이름표 */
const MENU_LABELS: Record<MenuCardMeta['id'], string> = {
  manual: '프로필',
  'romantic-fm': '선곡 · 음악방',
  'gimbap-theater': '작은 상영관',
  'coloring-book': '무료 자료실',
  'gimbap-arcade': '미니게임 놀이터',
};

const LABEL =
  'text-[11px] font-semibold tracking-[0.24em] text-ink-soft';

/**
 * 주소로 들어올 때 쓰는 섹션 이름 — 화면 안의 실제 id로 바꿔 줍니다.
 * (?section=intro · nangman-fm · arcade · coloring 같은 짧은 이름도 동작)
 */
const SECTION_ALIASES: Record<string, string> = {
  intro: 'manual',
  about: 'manual',
  'nangman-fm': 'romantic-fm',
  nangman: 'romantic-fm',
  fm: 'romantic-fm',
  theater: 'gimbap-theater',
  arcade: 'gimbap-arcade',
  coloring: 'coloring-book',
  color: 'coloring-book',
};

/** 목차 항목마다 다른 파스텔 번호 배지 */
const TOC_BADGE: Record<MenuCardMeta['id'], string> = {
  manual: 'srf-badge-butter',
  'romantic-fm': 'srf-badge-apricot',
  'gimbap-theater': 'srf-badge-peach',
  'coloring-book': 'srf-badge-mint',
  'gimbap-arcade': 'srf-badge-sky',
};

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
    const targetId = SECTION_ALIASES[raw] ?? raw;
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
    <div className="relative min-h-screen text-ink">
      <StudioBackdrop />

      {/* 상단 내비게이션: 버터 크림 바탕 + 또렷한 구분선 */}
      <header className="sticky top-0 z-30 border-b border-amber-300/60 srf-page-veil backdrop-blur-md">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-4 py-3 sm:px-10 sm:py-4">
          <a href="#top" className="group flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full srf-butter-deep ring-1 ring-[#e7d9b4] transition-transform duration-300 group-hover:scale-125"
            />
            <span className="truncate font-display text-[16px] font-bold tracking-tight text-ink sm:text-[18px]">
              {SITE_INFO.hideoutName}
            </span>
          </a>

          <nav
            aria-label="아지트 메뉴"
            className="hidden items-center gap-7 lg:flex"
          >
            {MENU_CARDS.map((menu) => (
              <a
                key={menu.id}
                href={`#${menu.id}`}
                className="rounded-full px-3 py-1.5 text-[12.5px] font-medium tracking-wide text-ink-soft transition-colors hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              >
                {menu.shortTitle ?? menu.title}
              </a>
            ))}
          </nav>

          <p className="hidden shrink-0 items-center gap-2 text-[11.5px] text-ink-mute xl:flex">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full srf-butter-bright ring-1 ring-[#d9a400]"
            />
            {SITE_INFO.statusText}
          </p>

          <a
            href="#toc"
            className="cta-butter inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 lg:hidden"
          >
            <span>목차</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </header>

      <main
        id="top"
        className="relative z-10 mx-auto flex max-w-[1120px] flex-col gap-6 px-4 pt-5 pb-2 sm:gap-10 sm:px-10 sm:pt-8"
      >
        {/* 히어로: 표지처럼 열린 첫 화면 — 흰 카드로 또렷하게 구획 */}
        <section
          aria-labelledby="hero-title"
          className="relative overflow-hidden rounded-2xl border border-amber-300/60 srf-white p-5 shadow-[0_6px_20px_rgba(38,35,30,0.06)] sm:p-8 lg:p-10"
        >
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 srf-butter-bright"
          />

          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-16">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold tracking-[0.3em] text-ink-soft">
                일상이 작품이 되는 창작 스튜디오
              </p>

              <h1
                id="hero-title"
                className="mt-4 text-[3.2rem] leading-[1.02] font-bold tracking-[-0.025em] text-ink sm:text-[4.4rem] lg:text-[5.2rem]"
              >
                {SITE_INFO.brand}
              </h1>

              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-ink-soft">
                <span className="rounded-full srf-butter-bright px-3 py-1 text-[12.5px] font-semibold text-ink shadow-[0_2px_0_#d9a400]">
                  {SITE_INFO.brandKorean}
                </span>
                {SITE_INFO.brandSubtitle.split('·').map((name) => (
                  <span key={name} className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="h-[3px] w-[3px] rounded-full bg-ink-mute/45"
                    />
                    {name.trim()}
                  </span>
                ))}
              </div>

              <p className="mt-8 max-w-xl font-display text-[1.5rem] leading-[1.6] font-bold text-ink sm:text-[1.8rem]">
                {SITE_INFO.slogan}
              </p>

              <p className="mt-5 flex items-start gap-3 text-[13.5px] leading-relaxed text-ink-soft">
                <span
                  aria-hidden="true"
                  className="mt-[0.7em] h-[2px] w-5 shrink-0 bg-amber-400/70"
                />
                {SITE_INFO.welcomeMessage}
              </p>
            </div>

            {/* 창작 작업실 안내 */}
            <aside className="rounded-2xl border border-amber-200 srf-butter p-5 lg:col-span-5 lg:p-6">
              <p className={LABEL}>창작 작업실 안내</p>
              <p className="mt-4 font-display text-[1.35rem] leading-[1.6] font-bold text-ink sm:text-[1.5rem]">
                그림 · 노래 · 영상
                <br />
                다 만드는 작업실
              </p>
              <p className="mt-3 text-[14px] leading-[1.9] text-ink-soft">
                그림 · 노래 · 영상 · 컬러링북 · 미니게임까지, 맘대로 만들고
                즐기는 공간입니다.
              </p>
              <div aria-hidden="true" className="mt-6 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full srf-butter-bright ring-1 ring-[#d9a400]" />
                <span className="h-2.5 w-2.5 rounded-full srf-peach ring-1 ring-line" />
                <span className="h-2.5 w-2.5 rounded-full srf-white ring-1 ring-line" />
              </div>
            </aside>
          </div>
        </section>

        {/* 목차: 다섯 개의 방을 누를 수 있는 카드로 */}
        <nav
          id="toc"
          aria-label="아지트 주요 메뉴"
          className="scroll-mt-24 rounded-2xl border border-amber-300/60 srf-white p-5 shadow-[0_6px_20px_rgba(38,35,30,0.06)] sm:p-8"
        >
          <div className="flex items-baseline justify-between pb-3 text-[11px] font-semibold tracking-[0.28em] text-ink-soft">
            <span>아지트 목차</span>
            <span className="tabular-nums">
              {MENU_CARDS.length}개의 방
            </span>
          </div>

          <ol className="grid gap-2.5 sm:gap-3">
            {MENU_CARDS.map((menu) => {
              const Icon = MENU_ICON_MAP[menu.id];
              return (
                <li key={menu.id}>
                  <a
                    href={`#${menu.id}`}
                    className="group flex items-center gap-3 rounded-2xl border border-amber-200 srf-cream px-3 py-3 shadow-[0_2px_8px_rgba(38,35,30,0.04)] transition-all hover:border-amber-300 hover:shadow-[0_6px_16px_rgba(38,35,30,0.08)] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 sm:gap-4 sm:px-4 sm:py-3.5"
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-[15px] font-bold tabular-nums sm:h-12 sm:w-12 sm:text-[17px] ${TOC_BADGE[menu.id]}`}
                    >
                      {menu.number}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <Icon
                          className="h-4 w-4 shrink-0 text-ink-soft"
                          aria-hidden="true"
                        />
                        <span className="block font-display text-[1.18rem] leading-snug font-bold text-ink sm:text-[1.32rem]">
                          {menu.title}
                        </span>
                      </span>
                      <span className="mt-1 block text-[12.5px] leading-relaxed text-ink-soft">
                        {menu.subtitle}
                      </span>
                      <span className="mt-1 hidden text-[10.5px] font-semibold tracking-[0.2em] text-ink-mute sm:block">
                        {MENU_LABELS[menu.id]}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full srf-butter-bright text-ink shadow-[0_2px_0_#d9a400] transition-transform duration-200 group-hover:translate-x-0.5"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* 섹션 01: 자기소개 */}
        <SectionCard id="manual" labelledBy="manual-heading">
          <SectionHead
            number="01"
            label="자기소개"
            title={ORIGINAL_INTRO.sectionTitle}
            titleId="manual-heading"
            tagline="한 사람의 취향과 다짐을 천천히 읽어 보세요."
            aside={
              <p className="hidden text-[11px] tracking-[0.22em] text-ink-mute sm:block">
                프로필
              </p>
            }
          />

          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-14">
            <figure className="relative lg:col-span-4">
              <span
                aria-hidden="true"
                className="absolute -top-2.5 left-8 z-10 h-5 w-24 -rotate-[3deg] rounded-[2px] bg-[linear-gradient(rgba(251,234,180,0.82),rgba(251,234,180,0.82))] shadow-[0_2px_6px_-3px_rgba(120,98,54,0.35)]"
              />
              <div className="overflow-hidden rounded-2xl border-2 border-amber-300/70 srf-butter shadow-[0_10px_24px_-16px_rgba(120,98,54,0.45)]">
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
                    <span className="font-display text-[15px] text-ink-soft">
                      MomDaeRo 앨범 커버
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="mt-3.5 text-[11.5px] leading-relaxed text-ink-mute">
                {ORIGINAL_INTRO.imageAlt}
              </figcaption>
            </figure>

            <div className="lg:col-span-8">
              <p className={LABEL}>{ORIGINAL_INTRO.nicknameLabel}</p>
              <h3 className="mt-3.5 text-[2.1rem] leading-[1.3] font-bold text-ink sm:text-[2.6rem]">
                <span className="relative inline-block">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-[-0.06em] bottom-[0.13em] z-0 h-[0.36em] srf-butter-deep"
                  />
                  <span className="relative z-10">
                    {ORIGINAL_INTRO.nickname}
                  </span>
                </span>
              </h3>

              <div className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2">
                <div>
                  <h4 className={LABEL}>{ORIGINAL_INTRO.oneLinerLabel}</h4>
                  <dl className="mt-3.5 grid gap-2">
                    {ORIGINAL_INTRO.oneLinerItems.map((item) => (
                      <div
                        key={item.word}
                        className="flex flex-col gap-1 rounded-xl border border-amber-200/80 srf-cream px-4 py-3"
                      >
                        <dt className="font-display text-[1.08rem] leading-snug font-bold text-ink">
                          {item.word}
                        </dt>
                        <dd className="text-[13px] leading-relaxed text-ink-soft">
                          {item.desc}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div>
                  <h4 className={LABEL}>{ORIGINAL_INTRO.aspirationTitle}</h4>
                  <dl className="mt-3.5 grid gap-2">
                    {ORIGINAL_INTRO.aspirationItems.map((item) => (
                      <div
                        key={item.word}
                        className="flex flex-col gap-1 rounded-xl border border-amber-200/80 srf-cream px-4 py-3"
                      >
                        <dt className="font-display text-[1.08rem] leading-snug font-bold text-ink">
                          {item.word}
                        </dt>
                        <dd className="text-[13px] leading-relaxed text-ink-soft">
                          {item.desc}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* 섹션 02: 낭만 FM */}
        <SectionCard id={ROMANTIC_FM_CONTENT.id} labelledBy="romantic-fm-heading">
          <SectionHead
            number={ROMANTIC_FM_CONTENT.number}
            label="선곡 · 음악방"
            title={ROMANTIC_FM_CONTENT.title}
            titleId="romantic-fm-heading"
            tagline={ROMANTIC_FM_CONTENT.subtitle}
            aside={
              <p className="hidden text-[11px] tracking-[0.18em] text-ink-mute sm:block tabular-nums">
                플레이리스트 · {fmTracks.length}곡
              </p>
            }
          />

          {ROMANTIC_FM_CONTENT.description && (
            <p className="mt-4 max-w-2xl text-[14px] leading-[1.9] text-ink-soft">
              {ROMANTIC_FM_CONTENT.description}
            </p>
          )}

          {/* 원작·작사·기획 표기 — 어느 곡이든 맘대로가 쓴 노래임을 밝힙니다 */}
          <p className="mt-5 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-amber-200 srf-cream px-3.5 py-1.5 text-[11.5px] leading-relaxed text-ink-soft">
            <span className="font-semibold text-ink">
              원작·작사·기획 MomDaeRo
            </span>
            <span aria-hidden="true" className="text-ink-mute">
              ·
            </span>
            <span>AI 음악 생성(Suno)</span>
          </p>

          <div className="mt-9 grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
            <div className="lg:col-span-7">
              {/* 오디오 플레이어 (자동 재생 없음) */}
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

              <div className="rounded-2xl border border-amber-200 srf-highlight px-5 py-6 sm:px-7">
                <div className="flex items-center gap-4 sm:gap-5">
                  <button
                    type="button"
                    onClick={handleTogglePlayPause}
                    aria-label={
                      isPlaying
                        ? `${currentTrack.title} 일시정지`
                        : `${currentTrack.title} 재생`
                    }
                    className="cta-butter flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
                  >
                    {isPlaying ? (
                      <Pause className="h-6 w-6" aria-hidden="true" />
                    ) : (
                      <Play className="ml-0.5 h-6 w-6" aria-hidden="true" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[1.25rem] leading-snug text-ink sm:text-[1.45rem]">
                      {currentTrack.title}
                    </p>
                    <p className="mt-1 text-[11px] font-medium tracking-[0.14em] text-ink-mute tabular-nums">
                      {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
                    </p>
                  </div>
                </div>

                <div className="mt-6">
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
                    className="soft-range h-[3px] w-full cursor-pointer appearance-none rounded-full disabled:cursor-default"
                    style={{
                      background: `linear-gradient(to right, #E9C766 ${progressPercent}%, #F0E7D2 ${progressPercent}%)`,
                    }}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between gap-4">
                  <span className="text-[10px] font-medium tracking-[0.26em] text-ink-mute">
                    지금 흐르는 곡
                  </span>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={isMuted ? '음소거 해제' : '음소거'}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink-mute transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter-deep"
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
                      className="soft-range-sm h-[3px] w-20 cursor-pointer appearance-none rounded-full"
                      style={{
                        background: `linear-gradient(to right, #E9C766 ${effectiveVolume * 100}%, #F0E7D2 ${effectiveVolume * 100}%)`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* 오늘의 선곡 — 곡을 누르면 그 곡으로 바뀌며 바로 이어집니다 */}
              <div className="mt-9">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[1.15rem] text-ink sm:text-[1.25rem]">
                    오늘의 선곡
                  </h3>
                  <span className="text-[11px] font-medium tracking-[0.2em] text-ink-mute tabular-nums">
                    {fmTracks.length}곡
                  </span>
                </div>

                <ol className="mt-3.5 grid gap-2">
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
                          className={`group flex w-full cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 sm:gap-4 sm:px-4 ${
                            isCurrent
                              ? 'border-amber-300 srf-butter'
                              : 'border-amber-200/80 srf-cream hover:border-amber-300'
                          }`}
                        >
                          <span
                            className={
                              isCurrent
                                ? 'font-display text-[12px] text-ink tabular-nums'
                                : 'font-display text-[12px] text-ink-mute tabular-nums'
                            }
                          >
                            {String(index + 1).padStart(2, '0')}
                          </span>

                          <span className="min-w-0 flex-1">
                            <span
                              className={
                                isCurrent
                                  ? 'block font-display text-[1.08rem] leading-snug break-keep text-ink sm:text-[1.18rem]'
                                  : 'block font-display text-[1.08rem] leading-snug break-keep text-ink-soft transition-colors group-hover:text-ink sm:text-[1.18rem]'
                              }
                            >
                              {track.title}
                            </span>
                            {track.note && (
                              <span className="mt-0.5 block truncate text-[11.5px] text-ink-mute">
                                {track.note}
                              </span>
                            )}
                          </span>

                          {isNowPlaying ? (
                            <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-ink">
                              <AudioLines
                                className="h-3.5 w-3.5 animate-pulse motion-reduce:animate-none"
                                aria-hidden="true"
                              />
                              <span className="hidden sm:inline">재생 중</span>
                            </span>
                          ) : isCurrent ? (
                            <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-ink-mute">
                              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="hidden sm:inline">선택됨</span>
                            </span>
                          ) : (
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full srf-butter-bright text-ink shadow-[0_2px_0_#d9a400]">
                              <Play
                                className="ml-0.5 h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            {/* LP · 턴테이블 그림 */}
            <div
              aria-hidden="true"
              className="flex items-center justify-center lg:col-span-5 lg:border-l lg:border-line lg:pl-12"
            >
              <svg
                className="w-full max-w-[320px]"
                viewBox="0 0 320 236"
                fill="none"
              >
                <rect
                  x="6"
                  y="10"
                  width="308"
                  height="216"
                  rx="20"
                  fill="#FFFFFF"
                  stroke="#EBE1CC"
                />
                <rect
                  x="20"
                  y="24"
                  width="280"
                  height="188"
                  rx="14"
                  fill="#FEF7DC"
                  stroke="#F3E9CF"
                />

                {/* 회전하는 LP판 */}
                <g
                  className="animate-vinyl-spin"
                  style={{
                    transformOrigin: '116px 118px',
                    animationPlayState: isPlaying ? 'running' : 'paused',
                  }}
                >
                  <circle cx="116" cy="118" r="74" fill="#26231E" />
                  <circle
                    cx="116"
                    cy="118"
                    r="64"
                    stroke="#FFFDF5"
                    strokeOpacity="0.16"
                  />
                  <circle
                    cx="116"
                    cy="118"
                    r="54"
                    stroke="#FFFDF5"
                    strokeOpacity="0.12"
                  />
                  <circle
                    cx="116"
                    cy="118"
                    r="44"
                    stroke="#FFFDF5"
                    strokeOpacity="0.1"
                  />
                  <circle cx="116" cy="118" r="22" fill="#FBEAB4" />
                  <circle cx="116" cy="118" r="22" stroke="#FFFDF5" strokeOpacity="0.5" />
                  <circle cx="116" cy="118" r="3.4" fill="#26231E" />
                  <circle cx="132" cy="104" r="2.4" fill="#FFFDF5" fillOpacity="0.7" />
                </g>

                {/* 톤암 */}
                <circle cx="242" cy="62" r="9" fill="#FBEAB4" stroke="#E3D6B8" />
                <path
                  d="M238 70 L206 128 L182 138"
                  stroke="#26231E"
                  strokeOpacity="0.72"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  x="172"
                  y="133"
                  width="16"
                  height="9"
                  rx="3"
                  transform="rotate(-16 172 133)"
                  fill="#26231E"
                  fillOpacity="0.72"
                />

                {/* 노브 · 머그컵 */}
                <circle cx="252" cy="160" r="6" fill="#FBEAB4" stroke="#E3D6B8" />
                <circle cx="270" cy="160" r="4" fill="#FBEEE2" stroke="#E3D6B8" />
                <path
                  d="M40 196 C34 186, 46 178, 40 168"
                  stroke="#E3D6B8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M56 194 C50 184, 62 176, 56 166"
                  stroke="#EBDDC0"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M214 176 H256 V190 C256 199 249 205 239 205 H231 C221 205 214 199 214 190 Z"
                  fill="#FFFFFF"
                  stroke="#E3D6B8"
                  strokeWidth="2"
                />
                <path
                  d="M256 180 H262 C266 180 269 183 269 187 C269 191 266 194 262 194 H256"
                  stroke="#E3D6B8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <ellipse cx="235" cy="176" rx="21" ry="3.6" fill="#FBEEE2" />
              </svg>
            </div>
          </div>

          {/* 맘대로(MomDaeRo) 공식 채널 — 02 낭만 FM 하단. 김밥패밀리의 버터·코랄과 구분되는 라일락 톤 */}
          <aside
            aria-labelledby="momdaero-channel-heading"
            className="mt-10 rounded-2xl border border-violet-300/70 srf-lilac p-5 shadow-[0_8px_22px_-16px_rgba(91,63,196,0.55)] sm:p-7"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
              <figure className="mx-auto w-full max-w-[200px] shrink-0 sm:mx-0 sm:w-[164px] lg:w-[190px]">
                <div className="overflow-hidden rounded-2xl border-2 border-violet-300/70 srf-white shadow-[0_10px_24px_-16px_rgba(91,63,196,0.5)]">
                  <img
                    src={MOMDAERO_CHANNEL.thumbnailSrc}
                    alt={MOMDAERO_CHANNEL.thumbnailAlt}
                    loading="lazy"
                    decoding="async"
                    className="block aspect-square w-full object-cover"
                  />
                </div>
              </figure>

              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.26em] text-violet-deep">
                  <Disc3 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {MOMDAERO_CHANNEL.eyebrow}
                </p>
                <h3
                  id="momdaero-channel-heading"
                  className="mt-3 text-[1.5rem] leading-snug font-bold text-ink sm:text-[1.7rem]"
                >
                  {MOMDAERO_CHANNEL.name}
                </h3>
                <p className="mt-3 max-w-xl text-[13.5px] leading-[1.9] text-ink-soft">
                  {MOMDAERO_CHANNEL.tagline}
                </p>

                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                  <a
                    href={MOMDAERO_CHANNEL.youtube.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-lilac inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-semibold whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
                  >
                    <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{MOMDAERO_CHANNEL.youtube.label}</span>
                  </a>
                  <a
                    href={MOMDAERO_CHANNEL.instagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-lilac-outline inline-flex items-center justify-center gap-1.5 rounded-full border border-violet-300 px-4 py-2.5 text-[13px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
                  >
                    <ExternalLink
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{MOMDAERO_CHANNEL.instagram.label}</span>
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </SectionCard>

        {/* 섹션 03: 김밥 극장 */}
        <SectionCard
          id={GIMBAP_THEATER_CONTENT.id}
          labelledBy="gimbap-theater-heading"
        >
          <SectionHead
            number={GIMBAP_THEATER_CONTENT.number}
            label="작은 상영관"
            title={GIMBAP_THEATER_CONTENT.title}
            titleId="gimbap-theater-heading"
            tagline={GIMBAP_THEATER_CONTENT.subtitle}
            aside={
              <p className="hidden text-[11px] tracking-[0.18em] text-ink-mute sm:block tabular-nums">
                상영작 {GIMBAP_THEATER_CONTENT.videos.length}편
              </p>
            }
          />

          <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-14">
            <div className="lg:col-span-6">
              <p className="text-[14px] leading-[1.95] text-ink-soft">
                {GIMBAP_THEATER_CONTENT.description}
              </p>

              <ol className="mt-7 hidden border-t border-amber-200 lg:block">
                {GIMBAP_THEATER_CONTENT.videos.map((video) => (
                  <li
                    key={video.slotNumber}
                    className="flex items-baseline gap-3 border-b border-amber-200 py-3"
                  >
                    <span className="w-16 shrink-0 text-[10px] font-medium tracking-[0.2em] text-ink-mute tabular-nums">
                      {video.slotNumber}
                    </span>
                    <span className="min-w-0 font-display text-[1.02rem] leading-snug text-ink-soft">
                      {video.title.trim().length > 0
                        ? video.title
                        : '작품 제목 자리'}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="mt-5 flex items-center gap-2.5 text-[11.5px] text-ink-mute">
                <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>유튜브 · 인스타 릴스로도 만나요</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-amber-200 srf-peach shadow-[0_8px_20px_-16px_rgba(120,98,54,0.45)]">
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
                    <span className="text-[13px] text-ink-mute">
                      김밥 패밀리 단체 사진
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div
            className={`mt-8 grid grid-cols-1 gap-5 sm:gap-6 ${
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
                  className="flex flex-col justify-between rounded-2xl border border-amber-200 srf-cream p-4 shadow-[0_2px_8px_rgba(38,35,30,0.04)] sm:p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10px] font-medium tracking-[0.24em] text-ink-mute">
                      <span className="tabular-nums">
                        {video.slotNumber}
                      </span>
                      <Film className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>

                    {/* 영상 썸네일 (원본 비율 유지) */}
                    {hasYoutubeLink ? (
                      <a
                        href={video.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${displayTitle} 유튜브로 보기`}
                        className="group mt-4 block overflow-hidden rounded-[14px] border border-line srf-peach focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter-deep"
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
                            className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                        ) : (
                          <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 text-ink-mute">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full srf-butter-deep">
                              <Play
                                className="ml-0.5 h-4 w-4 text-ink"
                                aria-hidden="true"
                              />
                            </span>
                            <span className="text-[11.5px]">
                              영상 썸네일 자리
                            </span>
                          </div>
                        )}
                      </a>
                    ) : (
                      <div className="mt-4 flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-line srf-peach text-ink-mute">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full srf-butter-deep">
                          <Play
                            className="ml-0.5 h-4 w-4 text-ink"
                            aria-hidden="true"
                          />
                        </span>
                        <span className="text-[11.5px]">영상 썸네일 자리</span>
                      </div>
                    )}

                    <h3 className="mt-5 text-[1.35rem] leading-snug font-bold text-ink sm:text-[1.45rem]">
                      {displayTitle}
                    </h3>
                    {video.description && video.description.trim().length > 0 && (
                      <p className="mt-2.5 text-[13.5px] leading-[1.9] text-ink-soft">
                        {video.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-6">
                    {hasYoutubeLink || hasInstagramLink ? (
                      <div className="flex flex-wrap items-center gap-2.5">
                        {hasYoutubeLink && (
                          <a
                            href={video.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="cta-coral inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-semibold whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                          >
                            <Play
                              className="h-3.5 w-3.5 shrink-0"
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
                            className="cta-outline inline-flex items-center gap-1.5 rounded-full border border-amber-300 px-4 py-2.5 text-[13px] font-medium whitespace-nowrap text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                          >
                            <ExternalLink
                              className="h-3.5 w-3.5 shrink-0"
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
                          className="cta-outline inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-amber-300 px-4 py-2.5 text-[13px] font-medium whitespace-nowrap text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                        >
                          <Play
                            className="h-3.5 w-3.5 shrink-0 text-ink-mute"
                            aria-hidden="true"
                          />
                          <span>유튜브 재생 연결 대기</span>
                        </button>
                        {isPendingNoticeOpen && (
                          <p className="mt-2.5 text-center text-[11.5px] leading-relaxed text-ink-mute">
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
        </SectionCard>

        {/* 섹션 05: 김밥 오락실 — 놀 거리를 먼저 보여 주려고 자료실보다 위에 둡니다 */}
        <ArcadeSection />

        {/* 섹션 04: 김밥 패밀리와 떠나는 세계여행 (무료 컬러링북 자료실) */}
        <ColoringBookSection />
      </main>

      {/* 하단 문구 */}
      <footer className="relative z-10 mx-auto w-full max-w-[1120px] px-4 pb-10 sm:px-10 sm:pb-14">
        <div className="rounded-2xl border border-amber-300/60 srf-white px-5 py-12 text-center shadow-[0_6px_20px_rgba(38,35,30,0.06)] sm:px-10 sm:py-14">
          <p className="font-display text-[1.4rem] leading-[1.55] font-bold text-ink sm:text-[1.7rem]">
            {SITE_INFO.footerQuote}
          </p>

          <div
            aria-hidden="true"
            className="mt-6 flex items-center justify-center gap-1.5"
          >
            <span className="h-2 w-2 rounded-full srf-butter ring-1 ring-[#e7d9b4]" />
            <span className="h-2 w-2 rounded-full srf-peach ring-1 ring-line" />
            <span className="h-2 w-2 rounded-full srf-white ring-1 ring-line" />
          </div>

          <VisitorStatsBadge />

          <p className="mt-7 border-t border-line pt-6 text-[11.5px] leading-relaxed text-ink-mute">
            © MomDaeRo · 피크닉 김밥패밀리. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
