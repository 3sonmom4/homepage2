/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ReactNode } from 'react';

/**
 * 아지트 각 방(구획)을 감싸는 흰 카드 박스.
 * 버터 크림 바탕 위에서 "여기서부터 새로운 방"이 한눈에 보이도록
 * 순백 표면 + 둥근 모서리 + 또렷한 은은한 테두리 + 부드러운 그림자를 줍니다.
 */
export default function SectionCard({
  id,
  labelledBy,
  className = '',
  children,
}: {
  id: string;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`scroll-mt-24 rounded-2xl border border-amber-300/60 srf-white p-5 shadow-[0_6px_20px_rgba(38,35,30,0.06)] sm:p-8 ${className}`}
    >
      {children}
    </section>
  );
}

export const SECTION_CARD_CLASS =
  'scroll-mt-24 rounded-2xl border border-amber-300/60 srf-white p-5 shadow-[0_6px_20px_rgba(38,35,30,0.06)] sm:p-8';
