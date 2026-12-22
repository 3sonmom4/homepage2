/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, type MouseEvent } from 'react';
import {
  ChevronDown,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  Printer,
} from 'lucide-react';
import {
  COLORING_BOOK_CONTENT,
  buildColoringBundles,
  buildColoringSlots,
  coloringNumberLabel,
  type ColoringBookBundle,
  type ColoringBookCountry,
} from '../data/coloringBooks';
import { trackColoringDownload } from '../lib/stats';
import SectionCard from './SectionCard';
import SectionHead from './SectionHead';

const DOWNLOAD_BUTTON_CLASS =
  'cta-butter inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-[13px] font-semibold whitespace-nowrap text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500';

const OPEN_BUTTON_CLASS =
  'cta-outline inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-amber-300 px-4 py-2.5 text-[13px] font-medium whitespace-nowrap text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500';

function CountryCard({ country }: { country: ColoringBookCountry }) {
  const numberLabel = coloringNumberLabel(country.number);

  return (
    <article
      id={`coloring-${numberLabel}`}
      className="scroll-mt-28 rounded-2xl border border-amber-200 srf-cream p-4 shadow-[0_2px_8px_rgba(38,35,30,0.04)] sm:p-5"
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
        <span className="font-display text-[12px] tabular-nums text-ink-mute">
          {numberLabel}호
        </span>
        <h3 className="text-[1.5rem] leading-tight font-bold text-ink sm:text-[1.65rem]">
          {country.nameKo}
        </h3>
        {country.nameEn && (
          <span className="text-[10px] font-medium tracking-[0.24em] text-ink-mute">
            {country.nameEn}
          </span>
        )}
        <span className="ml-auto text-[11px] text-ink-mute">
          A4 2쪽 · 인쇄용
        </span>
      </div>

      {country.subtitle && (
        <p className="mt-2.5 text-[13px] leading-relaxed text-ink-soft">
          {country.subtitle}
        </p>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3.5">
        {country.previews.map((preview) => (
          <figure key={preview.imageUrl} className="min-w-0">
            <a
              href={preview.imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${country.nameKo} ${preview.label} 크게 보기`}
              className="block overflow-hidden rounded-xl border border-amber-200 srf-white transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <img
                src={preview.imageUrl}
                alt={preview.alt}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
            </a>
            <figcaption className="mt-2 text-center text-[11px] text-ink-mute">
              {preview.label}
            </figcaption>
          </figure>
        ))}
      </div>

      {country.missions && country.missions.length > 0 && (
        <div className="mt-5 rounded-r-xl border-l-[3px] border-amber-400 bg-[#fffaf0] py-2 pr-3 pl-3.5">
          <p className="text-[11px] font-medium tracking-[0.18em] text-ink-mute">
            이번 보물찾기 미션 {country.missions.length}가지
          </p>
          <ol className="mt-2.5 grid gap-x-6 gap-y-1.5 text-[12.5px] leading-relaxed text-ink-soft sm:grid-cols-2">
            {country.missions.map((mission, idx) => (
              <li key={mission} className="flex gap-1.5">
                <span className="shrink-0 font-display text-ink tabular-nums">
                  {idx + 1}.
                </span>
                <span>{mission}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
        <a
          href={country.pdfPath}
          download={country.downloadFileName}
          onClick={() => trackColoringDownload(`${numberLabel}_${country.slug}`)}
          className={`${DOWNLOAD_BUTTON_CLASS} w-full sm:w-auto`}
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>A4 무료 다운로드 (PDF)</span>
        </a>
        <a
          href={country.pdfPath}
          target="_blank"
          rel="noopener noreferrer"
          className={OPEN_BUTTON_CLASS}
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>새 창에서 열기</span>
        </a>
        <span className="text-[11px] leading-relaxed text-ink-mute">
          PDF · A4 2쪽{country.pdfSizeLabel ? ` · ${country.pdfSizeLabel}` : ''}
        </span>
      </div>
    </article>
  );
}

/** 묶음 머리글 — `1묶음 · 01~04호`, 나라 이름들, 그리고 카드·정답 접기/펼치기 토글 */
function BundleHeading({
  bundle,
  open,
  onToggle,
}: {
  bundle: ColoringBookBundle;
  open: boolean;
  onToggle: () => void;
}) {
  const rangeLabel = `${coloringNumberLabel(bundle.startNumber)}~${coloringNumberLabel(bundle.endNumber)}호`;
  const slotCount = bundle.endNumber - bundle.startNumber + 1;
  const cardsId = `coloring-bundle-${bundle.index}-cards`;
  const toggleLabel = open
    ? '접어 두기'
    : bundle.isComplete
      ? '카드·정답 펼쳐 보기'
      : '카드 펼쳐 보기';

  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-amber-200 srf-butter px-4 py-3.5 sm:px-5">
      <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <h3
          id={`coloring-bundle-${bundle.index}-heading`}
          className="min-w-0 text-[1.2rem] leading-tight font-bold text-ink sm:text-[1.35rem]"
        >
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={cardsId}
            className="inline-flex min-w-0 cursor-pointer flex-wrap items-center gap-x-2 gap-y-1 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
          >
            <span className="inline-flex shrink-0 items-center rounded-full srf-butter-bright px-2.5 py-0.5 font-display text-[12px] font-bold text-ink tabular-nums shadow-[0_2px_0_#d9a400]">
              {bundle.index}묶음
            </span>
            <span aria-hidden="true" className="text-ink-mute">
              ·
            </span>
            <span className="tabular-nums">{rangeLabel}</span>
          </button>
        </h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={cardsId}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-amber-300 bg-white/70 px-4 py-2.5 text-[12.5px] font-semibold whitespace-nowrap text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 sm:w-auto"
        >
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
          <span>{toggleLabel}</span>
        </button>
      </div>
      <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[11.5px] leading-relaxed text-ink-soft">
        <span>{bundle.countries.map((country) => country.nameKo).join(' · ')}</span>
        <span className="text-ink-mute tabular-nums">
          {bundle.countries.length} / {slotCount}개국
        </span>
      </p>
    </div>
  );
}

/** 정답 카드 한 장 — 나라 하나의 1~4번 정답 */
function AnswerCard({ country }: { country: ColoringBookCountry }) {
  if (!country.answers || country.answers.length === 0) return null;
  const numberLabel = coloringNumberLabel(country.number);

  return (
    <section className="rounded-xl border border-amber-200 srf-white p-3.5 sm:p-4">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="font-display text-[12px] tabular-nums text-ink-mute">
          {numberLabel}호
        </span>
        <h4 className="font-display text-[1.05rem] leading-tight font-bold text-ink">
          {country.nameKo}
        </h4>
        {country.nameEn && (
          <span className="text-[9.5px] font-medium tracking-[0.2em] text-ink-mute">
            {country.nameEn}
          </span>
        )}
      </div>

      <ol className="mt-3 space-y-2.5">
        {country.answers.map((answer, idx) => {
          const mission = country.missions?.[idx];

          return (
            <li key={`${country.slug}-answer-${idx + 1}`} className="flex gap-2.5">
              <span className="mt-[1px] inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full srf-butter-bright text-[11px] font-bold text-ink tabular-nums">
                {idx + 1}
              </span>
              <div className="min-w-0">
                {mission && (
                  <p className="text-[11px] leading-snug text-ink-mute">
                    {mission}
                  </p>
                )}
                <p className="mt-0.5 text-[13px] leading-snug font-semibold text-ink">
                  {answer}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** 4개국이 모두 모인 묶음의 '정답 슬쩍 보기' 토글 (기본 접힘) */
function BundleAnswers({ bundle }: { bundle: ColoringBookBundle }) {
  const [open, setOpen] = useState(false);
  const panelId = `coloring-bundle-${bundle.index}-answers`;
  const rangeLabel = `${coloringNumberLabel(bundle.startNumber)}~${coloringNumberLabel(bundle.endNumber)}호`;
  const answerCount = bundle.countries.reduce(
    (sum, country) => sum + (country.answers?.length ?? 0),
    0,
  );

  return (
    <div className="rounded-2xl border border-amber-200 srf-cream p-4 sm:p-5">
      <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((prev) => !prev)}
          className="cta-butter inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-[13px] font-semibold whitespace-nowrap text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 sm:w-auto"
        >
          {open ? (
            <EyeOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>정답 슬쩍 보기</span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
        <p className="text-[11.5px] leading-relaxed text-ink-mute">
          {open
            ? '다시 누르면 정답을 접어요.'
            : `${rangeLabel} 보물찾기 정답 ${answerCount}개가 기다리고 있어요.`}
        </p>
      </div>

      {open && (
        <div
          id={panelId}
          className="animate-answer-reveal mt-4 border-t border-amber-200 pt-4"
        >
          <p className="text-[11px] font-medium tracking-[0.18em] text-ink-mute">
            정답지 · {rangeLabel}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {bundle.countries.map((country) => (
              <AnswerCard key={country.slug} country={country} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** 4개가 다 모이지 않은 묶음에 보이는 짧은 안내 */
function BundleAnswersPending({ bundle }: { bundle: ColoringBookBundle }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-dashed border-amber-300/80 srf-cream px-4 py-3.5 sm:px-5">
      <span
        aria-hidden="true"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full srf-butter text-ink-mute"
      >
        <Lock className="h-4 w-4" />
      </span>
      <p className="text-[12.5px] leading-relaxed text-ink-soft">
        <span className="font-semibold text-ink">
          4개가 모두 모이면 정답이 공개돼요.
        </span>{' '}
        지금 {bundle.countries.length} / 4개국 · {bundle.remainingCount}개국이
        더 모이면 정답 슬쩍 보기가 열려요.
      </p>
    </div>
  );
}

export default function ColoringBookSection() {
  const { totalCountries, ...content } = COLORING_BOOK_CONTENT;
  const slots = buildColoringSlots(totalCountries);
  // 공개된 나라는 4개씩 한 묶음으로 묶고, 최신 묶음(번호가 큰 쪽)이 위에 오도록 뒤집습니다.
  // 묶음 안에서도 최신호가 카드 맨 위에 오도록 내림차순으로 늘어놓습니다.
  const bundles = [...buildColoringBundles()].reverse();
  const publishedCount = slots.filter((slot) => slot.country).length;
  // 화면 길이를 줄이기 위해 4개국이 모두 모인 완성 묶음은 기본 접힘으로 두고,
  // 아직 나라가 덜 모인 최신 묶음(isComplete === false)은 펼친 상태로 시작합니다.
  const [openBundles, setOpenBundles] = useState<Record<number, boolean>>(() =>
    Object.fromEntries(bundles.map((bundle) => [bundle.index, !bundle.isComplete])),
  );
  const isBundleOpen = (bundle: ColoringBookBundle) =>
    openBundles[bundle.index] ?? !bundle.isComplete;
  const setBundleOpen = (index: number, open: boolean) => {
    setOpenBundles((prev) => ({ ...prev, [index]: open }));
  };
  // 여행 지도에서 번호를 누르면, 그 나라가 속한 묶음이 접혀 있어도 먼저 펼친 뒤
  // 카드가 그려진 다음 프레임에 그 나라 카드로 부드럽게 스크롤합니다.
  const handleMapJump = (
    event: MouseEvent<HTMLAnchorElement>,
    number: number,
    label: string,
  ) => {
    event.preventDefault();
    const bundle = bundles.find(
      (item) => number >= item.startNumber && number <= item.endNumber,
    );
    if (bundle && !isBundleOpen(bundle)) {
      setBundleOpen(bundle.index, true);
    }
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const scrollToCard = () => {
      const target = document.getElementById(`coloring-${label}`);
      if (!target) return;
      const behavior = reduceMotion ? 'auto' : 'smooth';
      target.scrollIntoView({ behavior, block: 'start' });
      window.history.replaceState(null, '', `#coloring-${label}`);
      // 펼쳐지는 순간 미리보기 그림이 늦게 로드돼 위쪽 카드 높이가 바뀌면
      // 도착 위치가 어긋날 수 있어, 사용자가 직접 스크롤하기 전까지 두 번 더 자리를 맞춥니다.
      let cancelled = false;
      const cancel = () => {
        cancelled = true;
      };
      const cleanup = () => {
        window.removeEventListener('wheel', cancel);
        window.removeEventListener('touchstart', cancel);
        window.removeEventListener('keydown', cancel);
      };
      window.addEventListener('wheel', cancel, { passive: true });
      window.addEventListener('touchstart', cancel, { passive: true });
      window.addEventListener('keydown', cancel);
      const retryDelays = [450, 950];
      retryDelays.forEach((delay, idx) => {
        window.setTimeout(() => {
          if (cancelled) {
            cleanup();
            return;
          }
          const el = document.getElementById(`coloring-${label}`);
          if (el) {
            const top = el.getBoundingClientRect().top;
            if (top < 96 || top > 200) {
              el.scrollIntoView({ behavior, block: 'start' });
            }
          }
          if (idx === retryDelays.length - 1) cleanup();
        }, delay);
      });
    };
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(scrollToCard),
    );
  };

  return (
    <SectionCard id={content.id} labelledBy="coloring-book-heading">
      <SectionHead
        number={content.number}
        label={content.roomLabel}
        title={content.title}
        titleId="coloring-book-heading"
        tagline={content.tagline}
        aside={
          <p className="text-[11px] tracking-[0.18em] text-ink-mute tabular-nums">
            무료 · {publishedCount} / {totalCountries}개국 공개
          </p>
        }
      />

      <p className="mt-4 max-w-3xl text-[14px] leading-[1.95] text-ink-soft">
        {content.description}
      </p>

      {/* 저작권 · 이용 범위 안내 — 크림·버터 카드 톤 그대로 */}
      <div className="mt-5 rounded-2xl border border-amber-200 srf-cream px-4 py-3.5 sm:px-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-1.5">
          <p className="text-[11px] font-medium tracking-[0.18em] text-ink-mute">
            이용 범위
          </p>
          <p className="text-[12.5px] leading-relaxed text-ink-soft">
            가정·개인·교육용 출력{' '}
            <span className="font-semibold text-ink">무료</span>
            <span aria-hidden="true" className="mx-2 text-ink-mute">
              /
            </span>
            상업적 재배포·수정·판매{' '}
            <span className="font-semibold text-ink">금지</span>
          </p>
          <p className="text-[11px] leading-relaxed text-ink-mute sm:ml-auto">
            © MomDaeRo · 피크닉 김밥패밀리
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-14">
        {/* 표지 */}
        <div className="lg:sticky lg:top-24 lg:self-start lg:flex lg:flex-col">
          <figure className="relative overflow-hidden rounded-2xl border-2 border-amber-300/70 srf-white shadow-[0_10px_24px_-18px_rgba(120,98,54,0.5)]">
            <img
              src={content.coverImageUrl}
              alt={content.coverImageAlt}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full"
            />
            <span className="absolute top-3 right-3 rounded-full srf-butter-bright px-2.5 py-1 text-[11px] font-semibold text-ink shadow-[0_2px_0_#d9a400] tabular-nums">
              {publishedCount} / {totalCountries}
            </span>
          </figure>
          <figcaption className="mt-2.5 text-center text-[11px] text-ink-mute">
            김밥 패밀리와 떠나는 세계여행 표지
          </figcaption>

          <div className="mt-6 rounded-2xl border border-amber-200 srf-cream p-4 lg:mt-8">
            <p className="flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] text-ink-mute">
              <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>이렇게 활용해요</span>
            </p>
            <ul className="mt-3 space-y-2 text-[12.5px] leading-relaxed text-ink-soft">
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-[0.62em] h-[3px] w-[3px] shrink-0 rounded-full bg-ink-mute/60" />
                <span>1쪽은 그림 속 숨은 보물을 찾는 보물찾기</span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-[0.62em] h-[3px] w-[3px] shrink-0 rounded-full bg-ink-mute/60" />
                <span>2쪽은 크게 색칠하는 도안</span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-[0.62em] h-[3px] w-[3px] shrink-0 rounded-full bg-ink-mute/60" />
                <span>{content.printTip}</span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-[0.62em] h-[3px] w-[3px] shrink-0 rounded-full bg-ink-mute/60" />
                <span>
                  가정·개인·교육용으로만 출력해 주세요 (재배포·수정·판매
                  금지)
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* 4개국 묶음 — 데이터에 나라를 더하면 묶음과 정답 토글이 자동으로 늘어납니다 */}
        <div className="min-w-0 space-y-10">
          {bundles.map((bundle) => {
            const open = isBundleOpen(bundle);

            return (
              <section
                key={bundle.index}
                id={`coloring-bundle-${bundle.index}`}
                aria-labelledby={`coloring-bundle-${bundle.index}-heading`}
                className="scroll-mt-28"
              >
                <BundleHeading
                  bundle={bundle}
                  open={open}
                  onToggle={() => setBundleOpen(bundle.index, !open)}
                />

                {open && (
                  <div
                    id={`coloring-bundle-${bundle.index}-cards`}
                    className="animate-answer-reveal mt-4 space-y-5"
                  >
                    {[...bundle.countries].reverse().map((country) => (
                      <CountryCard key={country.slug} country={country} />
                    ))}
                    {bundle.isComplete ? (
                      <BundleAnswers bundle={bundle} />
                    ) : (
                      <BundleAnswersPending bundle={bundle} />
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>

      {/* 24개국 여행 지도 */}
      <div className="mt-8 rounded-2xl border border-amber-200 srf-cream p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
          <p className="flex items-baseline gap-2 text-[12px] font-medium tracking-[0.18em] text-ink-mute">
            <span>여행 지도</span>
            <span className="font-display text-[12px] text-ink tabular-nums">
              {publishedCount} / {totalCountries}
            </span>
          </p>
          <p className="text-[11.5px] text-ink-mute">{content.upcomingNote} ✈️</p>
        </div>

        <ol className="mt-4 grid grid-cols-8 gap-1.5 sm:grid-cols-12 lg:grid-cols-[repeat(24,minmax(0,1fr))]">
          {slots.map((slot) => {
            const label = coloringNumberLabel(slot.number);

            if (!slot.country) {
              return (
                <li
                  key={slot.number}
                  aria-label={`${slot.number}번 여행지 준비 중`}
                  className="flex h-9 items-center justify-center rounded-lg border border-dashed border-amber-300/70 srf-white text-[11px] font-medium text-ink-mute tabular-nums"
                >
                  {label}
                </li>
              );
            }

            return (
              <li key={slot.number}>
                <a
                  href={`#coloring-${label}`}
                  aria-label={`${slot.number}번 ${slot.country.nameKo} 컬러링북 바로 보기`}
                  onClick={(event) =>
                    handleMapJump(event, slot.number, label)
                  }
                  className="flex h-9 items-center justify-center rounded-lg srf-butter-bright text-[11px] font-semibold text-ink tabular-nums shadow-[0_2px_0_#d9a400] transition-[filter] duration-150 hover:brightness-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-mute"
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ol>

        <p className="mt-3 text-[11px] leading-relaxed text-ink-mute">
          여행 지도에서 버터색 번호를 누르면 접힌 묶음은 펼쳐지며 그 나라 카드로 바로 이동합니다.
        </p>
      </div>
    </SectionCard>
  );
}
