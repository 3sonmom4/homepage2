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
import { trackColoringDownload } from '../lib/stats';

const DOWNLOAD_BUTTON_CLASS =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-[2.5px] border-[#1E293B] bg-[#FF6B4A] px-5 py-3 text-sm font-bold whitespace-nowrap text-[#1E293B] shadow-[3px_3px_0_#1E293B] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#FF5722] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] sm:w-auto';

const OPEN_BUTTON_CLASS =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-[2.5px] border-[#1E293B] bg-white px-4 py-3 text-sm font-bold whitespace-nowrap text-[#0E7490] transition-colors duration-150 hover:bg-[#ECFEFF] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] sm:w-auto';

function CountryCard({ country }: { country: ColoringBookCountry }) {
  const numberLabel = coloringNumberLabel(country.number);

  return (
    <article
      id={`coloring-${numberLabel}`}
      className="scroll-mt-28 rounded-2xl border-[2.5px] border-[#1E293B] bg-white p-4 shadow-[4px_4px_0_#06B6D4] sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <span className="rounded-full border-2 border-[#1E293B] bg-[#06B6D4] px-2.5 py-1 text-xs font-bold text-[#1E293B] tabular-nums">
          {numberLabel}호
        </span>
        <h3 className="font-[family-name:var(--font-display)] text-2xl leading-none tracking-tight text-[#1E293B] sm:text-[1.7rem]">
          {country.nameKo}
        </h3>
        {country.nameEn && (
          <span className="text-[11px] font-bold tracking-[0.18em] text-[#6B7A88]">
            {country.nameEn}
          </span>
        )}
        <span className="ml-auto rounded-full border-2 border-[#1E293B] bg-[#FACC15] px-2.5 py-1 text-[11px] font-bold text-[#1E293B]">
          A4 2쪽 · 인쇄용
        </span>
      </div>

      {country.subtitle && (
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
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
              className="block overflow-hidden rounded-xl border-2 border-[#1E293B] bg-white transition-transform duration-200 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <img
                src={preview.imageUrl}
                alt={preview.alt}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
            </a>
            <figcaption className="mt-1.5 text-center text-xs font-medium text-[#475569]">
              {preview.label}
            </figcaption>
          </figure>
        ))}
      </div>

      {country.missions && country.missions.length > 0 && (
        <div className="mt-4 rounded-xl border-2 border-[#1E293B] bg-[#FFFDF7] p-3.5">
          <p className="text-xs font-bold text-[#1E293B]">
            이번 보물찾기 미션 {country.missions.length}가지
          </p>
          <ol className="mt-2 grid gap-x-4 gap-y-1 text-[13px] leading-relaxed text-[#475569] sm:grid-cols-2">
            {country.missions.map((mission, idx) => (
              <li key={mission} className="flex gap-1.5">
                <span className="shrink-0 font-bold text-[#C2410C] tabular-nums">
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
          onClick={() => trackColoringDownload(`${numberLabel}_${country.slug}`)}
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
        <span className="text-[11px] leading-relaxed text-[#5C6B72]">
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
    <section
      id={content.id}
      aria-labelledby="coloring-book-heading"
      className="mt-12 scroll-mt-24"
    >
      <div className="rounded-[2rem] border-[3px] border-[#1E293B] bg-[#ECFEFF] p-5 shadow-[7px_7px_0_#06B6D4] sm:p-10">
        {/* 제목 · 소개 */}
        <div className="border-b-[2.5px] border-[#1E293B]/15 pb-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1E293B] bg-[#06B6D4] px-2.5 py-1 text-[11px] font-bold text-[#1E293B] tabular-nums sm:text-xs">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {content.number} · {content.roomLabel}
                </span>
              </p>
              <h2
                id="coloring-book-heading"
                className="mt-3 font-[family-name:var(--font-pop)] text-3xl tracking-tight text-[#1E293B] sm:text-4xl"
              >
                {content.title}
              </h2>
              <p className="mt-2 font-[family-name:var(--font-display)] text-xl leading-snug text-[#0E7490] sm:text-2xl">
                {content.tagline}
              </p>
            </div>

            <p className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border-2 border-[#1E293B] bg-white px-3.5 py-1.5 text-xs font-bold text-[#1E293B] tabular-nums shadow-[2px_2px_0_#1E293B] sm:text-sm">
              무료
              <span aria-hidden="true" className="text-[#06B6D4]">
                ·
              </span>
              {publishedCount} / {totalCountries}개국 공개
            </p>
          </div>

          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#475569] sm:text-base">
            {content.description}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
          {/* 표지 */}
          <div className="lg:flex lg:flex-col">
            <figure className="relative overflow-hidden rounded-2xl border-[3px] border-[#1E293B] bg-white shadow-[5px_5px_0_#FB7185]">
              <img
                src={content.coverImageUrl}
                alt={content.coverImageAlt}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
              <span className="absolute top-3 right-3 rounded-full border-2 border-[#1E293B] bg-[#FACC15] px-2.5 py-1 text-xs font-bold text-[#1E293B] tabular-nums">
                {publishedCount} / {totalCountries}
              </span>
            </figure>
            <p className="mt-2 text-center text-xs font-medium text-[#475569]">
              김밥 패밀리와 떠나는 세계여행 표지
            </p>

            <div className="mt-4 rounded-xl border-2 border-[#1E293B] bg-[#FEF3C7] p-3.5 lg:mt-auto">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#1E293B]">
                <Printer
                  className="h-4 w-4 shrink-0 text-[#C2410C]"
                  aria-hidden="true"
                />
                <span>이렇게 활용해요</span>
              </p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#475569]">
                <li>1쪽은 그림 속 숨은 보물을 찾는 보물찾기</li>
                <li>2쪽은 크게 색칠하는 도안</li>
                <li>{content.printTip}</li>
              </ul>
            </div>
          </div>

          {/* 나라 카드 (데이터에 항목을 더하면 최신호가 맨 위에 자동으로 쌓입니다) */}
          <div>
            {countries.map((country) => (
              <CountryCard key={country.slug} country={country} />
            ))}
          </div>
        </div>

        {/* 24개국 여행 지도 */}
        <div className="mt-6 rounded-2xl border-[2.5px] border-[#1E293B] bg-white p-4 shadow-[4px_4px_0_#1E293B] sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <p className="flex items-center gap-1.5 text-sm font-bold text-[#0E7490]">
              <Plane className="h-4 w-4" aria-hidden="true" />
              <span>여행 지도</span>
              <span className="font-bold text-[#1E293B] tabular-nums">
                {publishedCount} / {totalCountries}
              </span>
            </p>
            <p className="text-xs font-medium text-[#5C6B72]">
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
                    className="flex h-9 items-center justify-center rounded-lg border-2 border-dashed border-[#1E293B]/30 bg-[#FFFDF7] text-xs font-bold text-[#6B7A88] tabular-nums"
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
                    className="flex h-9 items-center justify-center rounded-lg border-2 border-[#1E293B] bg-[#06B6D4] text-xs font-bold text-[#1E293B] tabular-nums transition-colors duration-150 hover:bg-[#22D3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                  >
                    {label}
                  </a>
                </li>
              );
            })}
          </ol>

          <p className="mt-2.5 text-[11px] leading-relaxed text-[#5C6B72]">
            여행 지도에서 하늘색 번호를 누르면 그 나라 카드로 바로 이동합니다.
          </p>
        </div>
      </div>
    </section>
  );
}
