/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Compass,
  Download,
  ExternalLink,
  Plane,
  Printer,
} from 'lucide-react';
import {
  COLORING_BOOK_CONTENT,
  COLORING_BOOK_COUNTRIES,
  buildColoringSlots,
  coloringNumberLabel,
  type ColoringBookCountry,
} from '../data/coloringBooks';

const DOWNLOAD_BUTTON_CLASS =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#284c58] bg-[#35606f] px-5 py-3 text-sm font-semibold whitespace-nowrap text-[#fffdf8] shadow-[0_10px_22px_-14px_rgba(40,76,88,0.7)] transition-colors duration-150 hover:bg-[#284c58] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35606f] sm:w-auto';

const OPEN_BUTTON_CLASS =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#35606f]/40 bg-[#fffdf8] px-4 py-3 text-sm font-semibold whitespace-nowrap text-[#2f5a70] transition-colors duration-150 hover:bg-[#eaf2f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35606f] sm:w-auto';

function CountryCard({ country }: { country: ColoringBookCountry }) {
  const numberLabel = coloringNumberLabel(country.number);

  return (
    <article
      id={`coloring-${numberLabel}`}
      className="scroll-mt-28 rounded-2xl border border-[#cfe0e6] bg-[#fffdf8] p-4 shadow-[0_12px_26px_-22px_rgba(40,76,88,0.45)] sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <span className="rounded-full bg-[#35606f] px-2.5 py-1 text-xs font-bold text-[#fffdf8] tabular-nums">
          {numberLabel}호
        </span>
        <h3 className="font-[family-name:var(--font-display)] text-2xl leading-none tracking-tight text-[#3f5234] sm:text-[1.7rem]">
          {country.nameKo}
        </h3>
        {country.nameEn && (
          <span className="text-[11px] font-semibold tracking-[0.18em] text-[#8aa0a8]">
            {country.nameEn}
          </span>
        )}
        <span className="ml-auto rounded-full border border-[#4a5e3d]/25 bg-[#eff5ec] px-2.5 py-1 text-[11px] font-semibold text-[#3f5234]">
          A4 2쪽 · 인쇄용
        </span>
      </div>

      {country.subtitle && (
        <p className="mt-2 text-sm leading-relaxed text-[#5c3f2b]">
          {country.subtitle}
        </p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3">
        {country.previews.map((preview) => (
          <figure key={preview.imageUrl} className="min-w-0">
            <a
              href={preview.imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${country.nameKo} ${preview.label} 크게 보기`}
              className="block overflow-hidden rounded-xl border border-[#cfe0e6] bg-white transition-transform duration-200 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35606f] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <img
                src={preview.imageUrl}
                alt={preview.alt}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
            </a>
            <figcaption className="mt-1.5 text-center text-xs font-medium text-[#5f6f66]">
              {preview.label}
            </figcaption>
          </figure>
        ))}
      </div>

      {country.missions && country.missions.length > 0 && (
        <div className="mt-4 rounded-xl border border-[#dbe7dd] bg-[#f7faf7] p-3.5">
          <p className="text-xs font-semibold text-[#3f5234]">
            이번 보물찾기 미션 {country.missions.length}가지
          </p>
          <ol className="mt-2 grid gap-x-4 gap-y-1 text-[13px] leading-relaxed text-[#4a3222] sm:grid-cols-2">
            {country.missions.map((mission, idx) => (
              <li key={mission} className="flex gap-1.5">
                <span className="shrink-0 font-semibold text-[#8c5d23] tabular-nums">
                  {idx + 1}.
                </span>
                <span>{mission}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <a
          href={country.pdfPath}
          download={country.downloadFileName}
          className={`${DOWNLOAD_BUTTON_CLASS} w-full`}
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>A4 무료 다운로드 (PDF)</span>
        </a>
        <a
          href={country.pdfPath}
          target="_blank"
          rel="noopener noreferrer"
          className={`${OPEN_BUTTON_CLASS} w-full`}
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>새 창에서 열기</span>
        </a>
        <span className="text-[11px] leading-relaxed text-[#6b7a72]">
          PDF · A4 2쪽 · 약 1.4MB
        </span>
      </div>
    </article>
  );
}

export default function ColoringBookSection() {
  const { totalCountries, ...content } = COLORING_BOOK_CONTENT;
  const slots = buildColoringSlots(totalCountries);
  const countries = [...COLORING_BOOK_COUNTRIES].sort(
    (a, b) => a.number - b.number,
  );
  const publishedCount = slots.filter((slot) => slot.country).length;

  return (
    <section
      id={content.id}
      aria-labelledby="coloring-book-heading"
      className="mt-12 scroll-mt-24"
    >
      <div className="rounded-[2rem] border border-[#a9c3cf] bg-[#f0f6f8]/95 p-6 shadow-[0_16px_38px_-22px_rgba(40,76,88,0.28)] sm:p-10">
        {/* 제목 · 소개 */}
        <div className="border-b border-[#cfe0e6] pb-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#2f5a70] tabular-nums sm:text-sm">
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>
                  {content.number} · {content.roomLabel}
                </span>
              </p>
              <h2
                id="coloring-book-heading"
                className="mt-1 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[#3f5234] sm:text-4xl"
              >
                {content.title}
              </h2>
              <p className="mt-2 font-[family-name:var(--font-display)] text-xl leading-snug text-[#35606f] sm:text-2xl">
                {content.tagline}
              </p>
            </div>

            <p className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-[#35606f]/25 bg-[#fffdf8] px-3.5 py-1.5 text-xs font-semibold text-[#2f5a70] tabular-nums sm:text-sm">
              무료
              <span aria-hidden="true" className="text-[#a9c3cf]">
                ·
              </span>
              {publishedCount} / {totalCountries}개국 공개
            </p>
          </div>

          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#4a3222] sm:text-base">
            {content.description}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
          {/* 표지 */}
          <div className="lg:flex lg:flex-col">
            <figure className="relative overflow-hidden rounded-2xl border-2 border-[#cbb894] bg-[#fffdf8] shadow-[0_14px_30px_-18px_rgba(92,63,43,0.35)]">
              <img
                src={content.coverImageUrl}
                alt={content.coverImageAlt}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
              <span className="absolute top-3 right-3 rounded-full bg-[#fffdf8]/95 px-2.5 py-1 text-xs font-bold text-[#2f5a70] tabular-nums shadow-sm">
                {publishedCount} / {totalCountries}
              </span>
            </figure>
            <p className="mt-2 text-center text-xs font-medium text-[#5f6f66]">
              김밥 패밀리와 떠나는 세계여행 표지
            </p>

            <div className="mt-4 rounded-xl border border-[#dbe7dd] bg-[#f7faf7] p-3.5 lg:mt-auto">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#3f5234]">
                <Printer
                  className="h-4 w-4 shrink-0 text-[#4a5e3d]"
                  aria-hidden="true"
                />
                <span>이렇게 활용해요</span>
              </p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#4a3222]">
                <li>1쪽은 그림 속 숨은 보물을 찾는 보물찾기</li>
                <li>2쪽은 크게 색칠하는 도안</li>
                <li>{content.printTip}</li>
              </ul>
            </div>
          </div>

          {/* 나라 카드 (데이터에 항목을 더하면 번호순으로 자동으로 쌓입니다) */}
          <div>
            {countries.map((country) => (
              <CountryCard key={country.slug} country={country} />
            ))}
          </div>
        </div>

        {/* 24개국 여행 지도 */}
        <div className="mt-6 rounded-2xl border border-[#cfe0e6] bg-[#f7faf7] p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-[#2f5a70]">
              <Plane className="h-4 w-4" aria-hidden="true" />
              <span>여행 지도</span>
              <span className="font-bold text-[#3f5234] tabular-nums">
                {publishedCount} / {totalCountries}
              </span>
            </p>
            <p className="text-xs font-medium text-[#6b7a72]">
              {content.upcomingNote} ✈️
            </p>
          </div>

          <ol className="mt-3 grid grid-cols-8 gap-1.5 sm:grid-cols-12 lg:grid-cols-[repeat(24,minmax(0,1fr))]">
            {slots.map((slot) => {
              const label = coloringNumberLabel(slot.number);

              if (!slot.country) {
                return (
                  <li
                    key={slot.number}
                    aria-label={`${slot.number}번 여행지 준비 중`}
                    className="flex h-9 items-center justify-center rounded-lg border border-dashed border-[#c9d6d3] bg-[#fffdf8] text-xs font-semibold text-[#a3b1ab] tabular-nums"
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
                    className="flex h-9 items-center justify-center rounded-lg bg-[#4a5e3d] text-xs font-bold text-[#fffdf8] tabular-nums transition-colors duration-150 hover:bg-[#3f5234] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f5234]"
                  >
                    {label}
                  </a>
                </li>
              );
            })}
          </ol>

          <p className="mt-2.5 text-[11px] leading-relaxed text-[#6b7a72]">
            여행 지도에서 초록색 번호를 누르면 그 나라 카드로 바로 이동합니다.
          </p>
        </div>
      </div>
    </section>
  );
}
