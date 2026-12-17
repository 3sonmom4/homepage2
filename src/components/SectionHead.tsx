/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ReactNode } from 'react';

/**
 * 코너 머리글 — 번호 · 이름 · 제목 · 한 줄 소개.
 * 굵은 배지 대신 얇은 선과 자간으로 구분하는 에디토리얼 형식입니다.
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
    <div className="flex flex-col gap-6 border-t border-line pt-7 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
      <div className="min-w-0">
        <p className="flex items-center gap-2.5 text-[10.5px] font-medium tracking-[0.3em] text-ink-mute">
          <span className="font-display text-[13.5px] tracking-[0.06em] tabular-nums text-ink-soft">
            {number}
          </span>
          <span aria-hidden="true" className="h-px w-5 bg-line" />
          <span>{label}</span>
        </p>

        <h2
          id={titleId}
          className="mt-4 text-[1.85rem] leading-[1.32] text-ink sm:text-[2.3rem]"
        >
          {title}
        </h2>

        {tagline && (
          <p className="mt-2.5 max-w-2xl font-display text-[1.02rem] leading-[1.7] text-ink-soft sm:text-[1.12rem]">
            {tagline}
          </p>
        )}
      </div>

      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}
