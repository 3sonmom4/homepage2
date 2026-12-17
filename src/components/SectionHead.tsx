/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ReactNode } from 'react';

/**
 * 코너 머리글 — 번호 배지 · 이름 · 굵은 제목 · 한 줄 소개.
 * 모바일에서도 방의 이름이 한눈에 들어오도록 번호를 파스텔 배지로 두고
 * 제목을 굵고 크게 보여 줍니다.
 */
export default function SectionHead({
  number,
  label,
  title,
  titleId,
  tagline,
  aside,
}: {
  number: string;
  label: string;
  title: string;
  titleId?: string;
  tagline?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
      <div className="min-w-0">
        <p className="flex items-center gap-2.5">
          <span className="inline-flex min-w-9 items-center justify-center rounded-full srf-butter-bright px-3 py-1 font-display text-[13px] font-bold tracking-[0.04em] text-ink tabular-nums shadow-[0_2px_0_#d9a400]">
            {number}
          </span>
          <span className="text-[11px] font-semibold tracking-[0.26em] text-ink-soft">
            {label}
          </span>
        </p>

        <h2
          id={titleId}
          className="mt-4 text-[2rem] leading-[1.28] font-bold text-ink sm:text-[2.5rem]"
        >
          {title}
        </h2>

        {tagline && (
          <p className="mt-3 max-w-2xl font-display text-[1.06rem] leading-[1.7] text-ink-soft sm:text-[1.16rem]">
            {tagline}
          </p>
        )}
      </div>

      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}
