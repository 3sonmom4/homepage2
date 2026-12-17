/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Download, ExternalLink, Printer } from 'lucide-react';
import {
  COLORING_BOOK_CONTENT,
  COLORING_BOOK_COUNTRIES,
  buildColoringSlots,
  coloringNumberLabel,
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

export default function ColoringBookSection() {
  const { totalCountries, ...content } = COLORING_BOOK_CONTENT;
  const slots = buildColoringSlots(totalCountries);
  // 가장 최근에 올린 나라(번호가 큰 쪽)가 맨 위에 오도록 내림차순으로 늘어놓습니다.
  // 새 나라를 데이터에 추가하면 자동으로 맨 위에 쌓입니다.
  const countries = [...COLORING_BOOK_COUNTRIES].sort(
    (a, b) => b.number - a.number,
  );
  const publishedCount = slots.filter((slot) => slot.country).length;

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

        {/* 나라 카드 (데이터에 항목을 더하면 최신호가 맨 위에 자동으로 쌓입니다) */}
        <div className="space-y-5">
          {countries.map((country) => (
            <CountryCard key={country.slug} country={country} />
          ))}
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
                  className="flex h-9 items-center justify-center rounded-lg srf-butter-bright text-[11px] font-semibold text-ink tabular-nums shadow-[0_2px_0_#d9a400] transition-[filter] duration-150 hover:brightness-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-mute"
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ol>

        <p className="mt-3 text-[11px] leading-relaxed text-ink-mute">
          여행 지도에서 버터색 번호를 누르면 그 나라 카드로 바로 이동합니다.
        </p>
      </div>
    </SectionCard>
  );
}
