/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  BookOpenText,
  Clapperboard,
  Coffee,
  Disc3,
  Download,
  ExternalLink,
  Film,
  LampDesk,
  Pause,
  Play,
  Volume2,
  VolumeX,
  type LucideIcon,
} from 'lucide-react';
import { useRef, useState } from 'react';
import WinterCafeBackground from './components/WinterCafeBackground';
import {
  EDITABLE_SECTIONS,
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
  'imagination-lab': LampDesk,
};

const MENU_CARD_THEMES: Record<
  MenuCardMeta['id'],
  { card: string; iconWrap: string; iconMotion: string; badgeText: string }
> = {
  manual: {
    card: 'border-[#d6be9c] bg-[#fffdf7] hover:border-[#8f6a46]',
    iconWrap: 'bg-[#f4ebd8] text-[#4a5e3d]',
    iconMotion: 'group-hover:-rotate-6',
    badgeText: '사용 안내서',
  },
  'romantic-fm': {
    card: 'border-[#d6b37c] bg-[#fbf1de] hover:border-[#a87c38]',
    iconWrap: 'bg-[#f3dfc0] text-[#7a5229]',
    iconMotion: 'group-hover:rotate-45',
    badgeText: '선곡 · 다방',
  },
  'gimbap-theater': {
    card: 'border-[#cfa17c] bg-[#faead9] hover:border-[#9e623c]',
    iconWrap: 'bg-[#f2d6bc] text-[#6e4228]',
    iconMotion: 'group-hover:-rotate-12',
    badgeText: '작은 상영관',
  },
  'imagination-lab': {
    card: 'border-[#b3c2a4] bg-[#f3f6ec] hover:border-[#556b46]',
    iconWrap: 'bg-[#e3ead8] text-[#3f5234]',
    iconMotion: 'group-hover:scale-110',
    badgeText: '아이디어 공방',
  },
};

const STRENGTH_CARD_THEMES = [
  'border-[#d6be9c] bg-[#fffdf7]',
  'border-[#d6b37c] bg-[#fbf1de]',
  'border-[#b3c2a4] bg-[#f3f6ec]',
];

const SECTION_THEMES: Record<
  'imagination-lab',
  { card: string; accent: string; noteLabel: string }
> = {
  'imagination-lab': {
    card: 'border-[#b3c2a4] bg-[#f3f6ec]/95',
    accent: 'text-[#425736]',
    noteLabel: '작은 창작 갤러리',
  },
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
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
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

  async function handleDownloadProject() {
    if (isDownloading) {
      return;
    }

    setIsDownloading(true);
    setDownloadError(null);

    try {
      const response = await fetch('/api/download-project');
      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = 'gimbap-family-intro-project.zip';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      setDownloadError(
        '압축 파일을 내려받지 못했습니다. 잠시 후 다시 시도해 주세요.',
      );
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="relative min-h-screen text-[#4a3222]">
      <WinterCafeBackground />

      {/* 밝고 따뜻한 크림 톤 상단 내비게이션 바 */}
      <header className="relative z-20 border-b border-[#dcc7a8]/70 bg-[#fffaf0]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4 sm:px-10">
          <a
            href="#top"
            className="font-[family-name:var(--font-display)] text-2xl tracking-tight whitespace-nowrap shrink-0 text-[#3f5234] transition-colors hover:text-[#7a5229]"
          >
            {SITE_INFO.hideoutName}
          </a>

          <nav
            aria-label="아지트 메뉴"
            className="hidden items-center gap-6 md:flex"
          >
            {MENU_CARDS.map((menu) => (
              <a
                key={menu.id}
                href={`#${menu.id}`}
                className="text-sm font-medium whitespace-nowrap shrink-0 text-[#5c3f2b] underline-offset-4 transition-colors hover:text-[#3f5234] hover:underline"
              >
                {menu.title}
              </a>
            ))}
          </nav>

          <p className="text-xs font-semibold whitespace-nowrap shrink-0 text-[#7a5229] sm:text-sm">
            {SITE_INFO.statusText}
          </p>
        </div>
      </header>

      <main
        id="top"
        className="relative z-10 mx-auto max-w-6xl px-6 py-10 sm:px-10 sm:py-14 lg:py-16"
      >
        {/* 메인 히어로: 밝은 크림 & 따뜻한 베이지 카페 간판 */}
        <section
          aria-labelledby="hero-title"
          className="relative overflow-hidden rounded-[2rem] border border-[#d6be9c] bg-[#fffdf8]/95 p-8 shadow-[0_18px_45px_-22px_rgba(92,63,43,0.22)] sm:p-12 lg:p-14"
        >
          {/* 은은한 골드 따뜻한 조명 빛 포인트 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(232,184,102,0.22),transparent_70%)]"
          />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-[#6b4c35] sm:text-base">
                <span className="inline-flex items-center gap-1.5 text-[#3f5234]">
                  <Coffee className="h-4 w-4 text-[#9a6b2f]" aria-hidden="true" />
                  <span>{SITE_INFO.welcomeMessage}</span>
                </span>
                <span aria-hidden="true" className="text-[#c79b52]">
                  ·
                </span>
                <span className="font-semibold text-[#8c5d23]">
                  {SITE_INFO.statusText}
                </span>
              </div>

              <h1
                id="hero-title"
                className="mt-4 font-[family-name:var(--font-display)] text-5xl tracking-tight text-[#3f5234] [text-wrap:balance] sm:text-6xl lg:text-7xl"
              >
                {SITE_INFO.brand}
              </h1>

              <p className="mt-3 font-[family-name:var(--font-display)] text-2xl leading-relaxed text-[#6b4831] sm:text-3xl">
                {SITE_INFO.slogan}
              </p>
            </div>

            <div className="border-t border-[#e5d4ba] pt-5 lg:border-t-0 lg:pt-0 lg:text-right">
              <p className="text-sm font-semibold text-[#8c5d23]">
                따뜻한 겨울 카페 · 레트로 음악다방
              </p>
              <p className="mt-1.5 text-base leading-relaxed text-[#5c3f2b]">
                눈 내리는 창가에서 따뜻한 차 한 잔과
                <br className="hidden sm:inline" /> 이야기를 나누는 공간입니다.
              </p>
            </div>
          </div>
        </section>

        {/* 4개 메뉴 카드: 메뉴별 개성과 위트가 살아있는 디자인 */}
        <nav aria-label="아지트 주요 메뉴" className="mt-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MENU_CARDS.map((menu) => {
              const Icon = MENU_ICON_MAP[menu.id];
              const theme = MENU_CARD_THEMES[menu.id];
              return (
                <a
                  key={menu.id}
                  href={`#${menu.id}`}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-6 shadow-[0_12px_30px_-18px_rgba(92,63,43,0.2)] transition-transform duration-200 ease-out hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4a5e3d] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${theme.card}`}
                >
                  {/* 낭만 FM 전용 은은한 LP 레코드 링 장식 */}
                  {menu.id === 'romantic-fm' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-8 -bottom-8 h-28 w-28 rounded-full border border-[#c79b52]/25"
                    >
                      <div className="m-3 h-22 w-22 rounded-full border border-[#c79b52]/20" />
                    </div>
                  )}

                  {/* 김밥 극장 전용 티켓 코너 장식 */}
                  {menu.id === 'gimbap-theater' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 bottom-3 h-10 w-10 rounded-lg border border-dashed border-[#c9956b]/45"
                    />
                  )}

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#7a5229] tabular-nums">
                      {menu.number} · {theme.badgeText}
                    </span>
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-200 motion-reduce:transition-none ${theme.iconWrap} ${theme.iconMotion}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="relative z-10 mt-6">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#3f5234] sm:text-[1.65rem]">
                      {menu.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5c3f2b]">
                      {menu.subtitle}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </nav>

        {/* 섹션 01: 낭만쟁이 사용설명서 (기존 콘텐츠 100% 유지) */}
        <section
          id="manual"
          aria-labelledby="manual-heading"
          className="mt-14 scroll-mt-24 space-y-8"
        >
          {/* 자기소개 카드 */}
          <div className="rounded-[2rem] border border-[#d6be9c] bg-[#fffdf8]/95 p-8 shadow-[0_18px_42px_-22px_rgba(92,63,43,0.2)] sm:p-12">
            <div className="border-b border-[#e8d7be] pb-6">
              <p className="text-sm font-semibold text-[#8c5d23] tabular-nums">
                01 · 낭만쟁이 사용설명서
              </p>
              <h2
                id="manual-heading"
                className="mt-1 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[#3f5234] sm:text-4xl"
              >
                {ORIGINAL_INTRO.sectionTitle}
              </h2>
            </div>

            <div className="mt-8 flex flex-col items-center gap-8 md:flex-row md:items-center md:gap-10">
              <div className="w-full max-w-[380px] shrink-0 md:w-[340px] lg:w-[380px]">
                <div className="overflow-hidden rounded-2xl border-2 border-[#d4b079] bg-[#f7ecda] shadow-[0_12px_26px_-14px_rgba(92,63,43,0.28)] transition-transform duration-200 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  {!imageError ? (
                    <img
                      src={ORIGINAL_INTRO.imageSrc}
                      alt={ORIGINAL_INTRO.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      className="block h-auto w-full"
                    />
                  ) : (
                    <div className="flex aspect-video w-full items-center justify-center">
                      <span className="text-base font-medium text-[#6b4c35]">
                        김밥 패밀리 이미지
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 text-center md:text-left">
                <p className="text-sm font-semibold text-[#8c5d23]">
                  {ORIGINAL_INTRO.nicknameLabel}
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-4xl tracking-tight text-[#3f5234] [text-wrap:balance] sm:text-5xl">
                  {ORIGINAL_INTRO.nickname}
                </h3>

                <div className="mt-6 border-t border-[#e8d7be] pt-5">
                  <p className="text-sm font-semibold text-[#8c5d23]">
                    {ORIGINAL_INTRO.oneLinerLabel}
                  </p>
                  <p className="mt-2 text-lg leading-relaxed font-medium text-[#4a3222] sm:text-xl sm:leading-relaxed">
                    {ORIGINAL_INTRO.oneLiner}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 잘하는 일 3가지 (따뜻한 파스텔 크림 톤의 개성 있는 카드 3개) */}
          <div>
            <div className="mb-5 flex items-baseline justify-between px-1">
              <h3 className="font-[family-name:var(--font-display)] text-3xl tracking-tight text-[#3f5234]">
                {ORIGINAL_INTRO.strengthsTitle}
              </h3>
              <span className="text-sm font-semibold text-[#7a5229]">
                {ORIGINAL_INTRO.strengthsSubtitle}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {ORIGINAL_INTRO.strengths.map((item, idx) => (
                <article
                  key={item.title}
                  className={`flex flex-col justify-between rounded-3xl border p-7 shadow-[0_14px_32px_-20px_rgba(92,63,43,0.2)] transition-transform duration-200 ease-out hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${STRENGTH_CARD_THEMES[idx]}`}
                >
                  <div>
                    <p className="text-xs font-semibold text-[#8c5d23] tabular-nums">
                      0{idx + 1}
                    </p>
                    <h4 className="mt-2 font-[family-name:var(--font-display)] text-2xl tracking-tight text-[#3f5234] [text-wrap:balance]">
                      {item.title}
                    </h4>
                  </div>
                  <p className="mt-4 text-base leading-relaxed text-[#4a3222] sm:text-[1.0625rem]">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* 하고 싶은 일 (밝은 허니 베이지 & 올리브 포인트 카드) */}
          <div className="rounded-[2rem] border border-[#cfa968] bg-[#f8ecd4]/95 p-8 shadow-[0_16px_40px_-22px_rgba(92,63,43,0.2)] transition-transform duration-200 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-10">
            <h3 className="font-[family-name:var(--font-display)] text-3xl tracking-tight text-[#3f5234]">
              {ORIGINAL_INTRO.aspirationTitle}
            </h3>
            <p className="mt-3 text-lg leading-relaxed font-medium text-[#4a3222] sm:text-xl sm:leading-relaxed">
              {ORIGINAL_INTRO.aspiration}
            </p>
          </div>
        </section>

        {/* 섹션 02 & 04: 낭만 FM / 상상력 작업실 */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* 섹션 02: 낭만 FM (따뜻한 레트로 음악다방) */}
          <section
            id={ROMANTIC_FM_CONTENT.id}
            aria-labelledby="romantic-fm-heading"
            className="flex scroll-mt-24 flex-col justify-between rounded-[2rem] border border-[#d6b37c] bg-[#fbf1de]/95 p-8 shadow-[0_16px_38px_-22px_rgba(92,63,43,0.2)] transition-transform duration-200 hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#d6be9c]/60 pb-4">
                <span className="text-xs font-semibold text-[#8c5d23] tabular-nums">
                  {ROMANTIC_FM_CONTENT.number} · 레트로 음악다방
                </span>
                <Disc3
                  className="h-5 w-5 text-[#8c5d23]"
                  aria-hidden="true"
                />
              </div>

              <h2
                id="romantic-fm-heading"
                className="mt-5 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[#3f5234]"
              >
                {ROMANTIC_FM_CONTENT.title}
              </h2>

              <p className="mt-2 font-[family-name:var(--font-display)] text-xl leading-snug text-[#8c5d23] sm:text-2xl">
                {ROMANTIC_FM_CONTENT.subtitle}
              </p>

              {ROMANTIC_FM_CONTENT.description && (
                <p className="mt-3 text-base leading-relaxed text-[#5c3f2b]">
                  {ROMANTIC_FM_CONTENT.description}
                </p>
              )}

              {/* 낭만 FM 오디오 플레이어 (자동 재생 없음) */}
              <div className="mt-5 border-t border-[#d6be9c]/60 pt-5">
                <audio
                  ref={audioRef}
                  src={ROMANTIC_FM_CONTENT.track.audioUrl}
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
                  onEnded={() => setIsPlaying(false)}
                />

                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={handleTogglePlayPause}
                    aria-label={
                      isPlaying
                        ? `${ROMANTIC_FM_CONTENT.track.title} 일시정지`
                        : `${ROMANTIC_FM_CONTENT.track.title} 재생`
                    }
                    className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#3f5234] bg-[#4a5e3d] text-[#fffdf8] shadow-[0_6px_14px_-6px_rgba(63,82,52,0.55)] transition-colors duration-150 hover:bg-[#3f5234] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f5234]"
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-[family-name:var(--font-display)] text-xl text-[#3f5234] sm:text-2xl">
                      {ROMANTIC_FM_CONTENT.track.title}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs font-semibold text-[#7a5229] tabular-nums sm:text-sm">
                    {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
                  </span>
                </div>

                <div className="mt-3.5">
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
                    className="h-2 w-full cursor-pointer appearance-none rounded-full accent-[#4a5e3d] disabled:cursor-default"
                    style={{
                      background: `linear-gradient(to right, #4a5e3d ${progressPercent}%, #e5cfa9 ${progressPercent}%)`,
                    }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-label={isMuted ? '음소거 해제' : '음소거'}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#7a5229] transition-colors hover:bg-[#f2dec0] hover:text-[#3f5234] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f5234]"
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
                    className="h-1.5 w-24 cursor-pointer appearance-none rounded-full accent-[#8c5d23]"
                    style={{
                      background: `linear-gradient(to right, #8c5d23 ${effectiveVolume * 100}%, #e5cfa9 ${effectiveVolume * 100}%)`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* LP판 · 턴테이블 · 따뜻한 커피잔 장식 일러스트 */}
            <div
              aria-hidden="true"
              className="mt-6 flex items-center justify-center border-t border-[#d6be9c]/60 pt-5"
            >
              <svg
                className="w-full max-w-[330px]"
                viewBox="0 0 340 132"
                fill="none"
              >
                {/* 음표 장식 */}
                <text
                  x="26"
                  y="32"
                  fill="#8c5d23"
                  fontSize="18"
                  fontWeight="700"
                  opacity="0.75"
                >
                  ♪
                </text>
                <text
                  x="202"
                  y="24"
                  fill="#8c5d23"
                  fontSize="16"
                  fontWeight="700"
                  opacity="0.65"
                >
                  ♫
                </text>

                {/* 레트로 턴테이블 본체 */}
                <rect
                  x="22"
                  y="34"
                  width="172"
                  height="84"
                  rx="14"
                  fill="#e6c89a"
                  stroke="#8c6244"
                  strokeWidth="2.5"
                />
                <rect
                  x="30"
                  y="42"
                  width="156"
                  height="68"
                  rx="10"
                  fill="#f4dfc0"
                  stroke="#cfa17c"
                  strokeWidth="1.5"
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
                    fill="#4a3222"
                    stroke="#2f1e13"
                    strokeWidth="2"
                  />
                  <circle
                    cx="94"
                    cy="76"
                    r="23"
                    stroke="#c79b52"
                    strokeOpacity="0.4"
                    strokeWidth="1.2"
                  />
                  <circle
                    cx="94"
                    cy="76"
                    r="17"
                    stroke="#c79b52"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                  <circle
                    cx="94"
                    cy="76"
                    r="10.5"
                    fill="#4a5e3d"
                    stroke="#faf4e8"
                    strokeWidth="1.5"
                  />
                  <circle cx="94" cy="76" r="2.6" fill="#faf4e8" />
                  <circle cx="101" cy="72" r="1.4" fill="#dfbc7c" />
                </g>

                {/* 턴테이블 톤암 & 노브 */}
                <circle
                  cx="162"
                  cy="54"
                  r="6"
                  fill="#8c6244"
                  stroke="#5c3f2b"
                  strokeWidth="1.5"
                />
                <path
                  d="M162 54 L144 82 L126 86"
                  stroke="#b5853b"
                  strokeWidth="3.2"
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
                  fill="#4a3222"
                />
                <circle cx="164" cy="96" r="4" fill="#8c6244" />
                <circle cx="149" cy="96" r="3" fill="#b5853b" />

                {/* 테이블 위 따뜻한 커피잔 & 피어오르는 김 */}
                <path
                  d="M254 44 C248 34, 260 26, 254 16"
                  stroke="#a87c38"
                  strokeOpacity="0.55"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M270 42 C264 32, 276 24, 270 14"
                  stroke="#a87c38"
                  strokeOpacity="0.45"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                {/* 받침 */}
                <ellipse
                  cx="264"
                  cy="112"
                  rx="36"
                  ry="7"
                  fill="#4a5e3d"
                  fillOpacity="0.88"
                />
                {/* 컵 손잡이 */}
                <path
                  d="M291 66 H298 C304 66 308 71 308 77 C308 83 304 88 298 88 H291"
                  stroke="#8c6244"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* 컵 본체 */}
                <path
                  d="M237 58 H291 V86 C291 100 280 109 264 109 C248 109 237 100 237 86 V58 Z"
                  fill="#fffdf8"
                  stroke="#8c6244"
                  strokeWidth="2.5"
                />
                {/* 커피 수면 */}
                <ellipse cx="264" cy="58" rx="27" ry="6" fill="#7c4f31" />
                <ellipse
                  cx="264"
                  cy="58"
                  rx="15"
                  ry="2.8"
                  fill="#d7b281"
                  fillOpacity="0.5"
                />
              </svg>
            </div>
          </section>

          {EDITABLE_SECTIONS.map((section) => {
            const Icon = MENU_ICON_MAP[section.id];
            const sectionTheme = SECTION_THEMES[section.id];
            return (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-heading`}
                className={`flex scroll-mt-24 flex-col justify-between rounded-[2rem] border p-8 shadow-[0_16px_38px_-22px_rgba(92,63,43,0.2)] transition-transform duration-200 hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${sectionTheme.card}`}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#d6be9c]/60 pb-4">
                    <span
                      className={`text-xs font-semibold tabular-nums ${sectionTheme.accent}`}
                    >
                      {section.number} · {sectionTheme.noteLabel}
                    </span>
                    <Icon
                      className={`h-5 w-5 ${sectionTheme.accent}`}
                      aria-hidden="true"
                    />
                  </div>

                  <h2
                    id={`${section.id}-heading`}
                    className="mt-5 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[#3f5234]"
                  >
                    {section.title}
                  </h2>
                  <p className="mt-2 font-[family-name:var(--font-display)] text-xl leading-snug text-[#425736] sm:text-2xl">
                    {section.tagline}
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#d6be9c]/60 pt-5 sm:grid-cols-2">
                  {section.items.map((entry) => (
                    <figure key={entry.title} className="w-full">
                      <div className="overflow-hidden rounded-2xl border border-[#b3c2a4] bg-[#e9efe0] shadow-[0_10px_22px_-14px_rgba(63,82,52,0.28)]">
                        {!failedThumbnails[`gallery-${entry.title}`] ? (
                          <img
                            src={entry.imageUrl}
                            alt={entry.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedThumbnails((prev) => ({
                                ...prev,
                                [`gallery-${entry.title}`]: true,
                              }))
                            }
                            className="block h-auto w-full"
                          />
                        ) : (
                          <div className="flex aspect-video w-full items-center justify-center">
                            <span className="text-sm font-medium text-[#425736]">
                              {entry.title}
                            </span>
                          </div>
                        )}
                      </div>
                      <figcaption className="mt-2.5 text-center font-[family-name:var(--font-display)] text-lg leading-snug text-[#3f5234] sm:text-xl">
                        {entry.title}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* 섹션 03: 김밥 극장 (작은 상영관) */}
        <section
          id={GIMBAP_THEATER_CONTENT.id}
          aria-labelledby="gimbap-theater-heading"
          className="mt-12 scroll-mt-24 space-y-6"
        >
          <div className="rounded-[2rem] border border-[#cfa17c] bg-[#faead9]/95 p-8 shadow-[0_16px_38px_-22px_rgba(92,63,43,0.2)] sm:p-10">
            <div className="flex flex-col items-center gap-8 md:flex-row md:items-center md:justify-between">
              <div className="flex-1 text-center md:text-left">
                <p className="text-xs font-semibold text-[#874d2b] tabular-nums sm:text-sm">
                  {GIMBAP_THEATER_CONTENT.number} · 작은 상영관
                </p>
                <h2
                  id="gimbap-theater-heading"
                  className="mt-1 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[#3f5234] sm:text-4xl"
                >
                  {GIMBAP_THEATER_CONTENT.title}
                </h2>

                <div className="mt-3 flex items-center justify-center gap-2 text-[#874d2b] md:justify-start">
                  <Clapperboard className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <p className="font-[family-name:var(--font-display)] text-xl text-[#6e4228] sm:text-2xl">
                    {GIMBAP_THEATER_CONTENT.subtitle}
                  </p>
                </div>

                <p className="mt-3 text-base leading-relaxed text-[#5c3f2b]">
                  {GIMBAP_THEATER_CONTENT.description}
                </p>
              </div>

              {/* 김밥 극장 대표 이미지 (원본 비율 유지) */}
              <div className="w-full max-w-[340px] shrink-0 md:w-[300px] lg:w-[340px]">
                <div className="overflow-hidden rounded-2xl border-2 border-[#cfa17c] bg-[#f2dbc2] shadow-[0_12px_26px_-14px_rgba(92,63,43,0.28)]">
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
                      <span className="text-sm font-medium text-[#6e4228]">
                        김밥 패밀리 단체 사진
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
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
                  className="flex flex-col justify-between rounded-3xl border border-[#cfa17c] bg-[#faead9]/95 p-6 shadow-[0_14px_32px_-20px_rgba(92,63,43,0.2)] transition-transform duration-200 ease-out hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#874d2b] tabular-nums">
                        {video.slotNumber}
                      </span>
                      <Film
                        className="h-4 w-4 text-[#874d2b]"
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
                        className="group relative block w-full overflow-hidden rounded-2xl border border-[#cfa17c] bg-[#f2dbc2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f5234]"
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
                          <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 text-[#6e4228]">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#cfa17c] bg-[#fffaf0]/90">
                              <Play
                                className="ml-0.5 h-5 w-5 text-[#3f5234]"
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
                      <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#c9956b] bg-[#f2dbc2]/75 text-[#6e4228]">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#cfa17c] bg-[#fffaf0]/90">
                          <Play
                            className="ml-0.5 h-5 w-5 text-[#874d2b]"
                            aria-hidden="true"
                          />
                        </div>
                        <span className="text-xs font-medium">
                          영상 썸네일 자리
                        </span>
                      </div>
                    )}

                    {/* 작품 제목 및 소개 공간 */}
                    <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl leading-snug text-[#3f5234] [text-wrap:balance] sm:text-2xl">
                      {displayTitle}
                    </h3>
                    {video.description && video.description.trim().length > 0 && (
                      <p className="mt-2.5 text-sm leading-relaxed text-[#5c3f2b] sm:text-[0.9375rem]">
                        {video.description}
                      </p>
                    )}
                  </div>

                  {/* 재생 버튼 영역 */}
                  <div className="mt-5 border-t border-[#cfa17c]/50 pt-4">
                    {hasYoutubeLink || hasInstagramLink ? (
                      <div className="flex flex-col gap-2.5">
                        {hasYoutubeLink && (
                          <a
                            href={video.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#3f5234] bg-[#4a5e3d] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#fffdf8] transition-colors duration-150 hover:bg-[#3f5234] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f5234]"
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
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#874d2b] bg-[#fffaf0] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#6e4228] transition-colors duration-150 hover:bg-[#f7e7d4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e4228]"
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
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#c9956b] bg-[#fffaf0] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#6e4228] transition-colors duration-150 hover:border-[#874d2b] hover:bg-[#f7e7d4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e4228]"
                        >
                          <Play
                            className="h-4 w-4 shrink-0 text-[#874d2b]"
                            aria-hidden="true"
                          />
                          <span>유튜브 재생 연결 대기</span>
                        </button>
                        {isPendingNoticeOpen && (
                          <p className="mt-2 text-center text-xs leading-relaxed text-[#6b4c35]">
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

        {/* 하단 문구 및 ZIP 다운로드: 밝고 따뜻한 크림-베이지 푸터 */}
        <footer className="mt-14 rounded-[2rem] border border-[#d6be9c] bg-[#fffaf0]/95 px-6 py-10 text-center shadow-[0_16px_40px_-22px_rgba(92,63,43,0.18)] sm:px-10">
          <p className="font-[family-name:var(--font-display)] text-2xl tracking-wide text-[#6b4831] sm:text-3xl">
            {SITE_INFO.footerQuote}
          </p>

          <div className="mt-6 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={handleDownloadProject}
              disabled={isDownloading}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#3f5234] bg-[#4a5e3d] px-6 py-3 text-base font-semibold text-[#fffdf8] shadow-[0_8px_20px_-8px_rgba(63,82,52,0.5)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#3f5234] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3f5234] disabled:cursor-wait disabled:opacity-75 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <Download
                className="h-5 w-5 shrink-0 text-[#f3dfb8]"
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">
                {isDownloading
                  ? '압축 파일 준비 중...'
                  : '전체 파일 압축(.zip) 다운로드'}
              </span>
            </button>
            <p className="text-sm text-[#6b4c35]">
              빌드 파일(dist)과 전체 소스 파일이 함께 저장됩니다.
            </p>
            {downloadError && (
              <p role="alert" className="text-sm font-medium text-[#b91c1c]">
                {downloadError}
              </p>
            )}
          </div>
        </footer>
      </main>
    </div>
  );
}
