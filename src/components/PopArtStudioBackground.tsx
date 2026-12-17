/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CSSProperties } from 'react';

/**
 * 아지트 바탕: 크림 화이트 위에 팝아트 도트와 모눈,
 * 스카이·코랄·오렌지·버터 옐로우 색 조각들이 톡톡 튀는 창작 스튜디오 배경입니다.
 * 모든 요소는 읽기 방해가 되지 않도록 페이지 뒤쪽(z-0)에만 둡니다.
 */

interface ConfettiSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  color: string;
  border: string;
  shape: 'circle' | 'square' | 'triangle';
  rotate: number;
  duration: string;
  delay: string;
  hideOnMobile: boolean;
}

const CONFETTI: ConfettiSpec[] = [
  { id: 1, left: '4%', top: '12%', size: 22, color: '#FACC15', border: '#1E293B', shape: 'circle', rotate: 0, duration: '7.5s', delay: '-1s', hideOnMobile: false },
  { id: 2, left: '92%', top: '9%', size: 18, color: '#FB7185', border: '#1E293B', shape: 'square', rotate: 14, duration: '8.5s', delay: '-3s', hideOnMobile: false },
  { id: 3, left: '8%', top: '42%', size: 16, color: '#0284C7', border: '#1E293B', shape: 'triangle', rotate: -8, duration: '9s', delay: '-4.5s', hideOnMobile: true },
  { id: 4, left: '95%', top: '38%', size: 24, color: '#FF6B4A', border: '#1E293B', shape: 'circle', rotate: 0, duration: '8s', delay: '-2s', hideOnMobile: false },
  { id: 5, left: '6%', top: '68%', size: 20, color: '#06B6D4', border: '#1E293B', shape: 'square', rotate: -18, duration: '9.5s', delay: '-5.5s', hideOnMobile: true },
  { id: 6, left: '90%', top: '72%', size: 15, color: '#FACC15', border: '#1E293B', shape: 'triangle', rotate: 22, duration: '7s', delay: '-2.8s', hideOnMobile: false },
  { id: 7, left: '48%', top: '5%', size: 14, color: '#FB7185', border: '#1E293B', shape: 'circle', rotate: 0, duration: '8.2s', delay: '-6s', hideOnMobile: true },
  { id: 8, left: '34%', top: '88%', size: 18, color: '#0284C7', border: '#1E293B', shape: 'square', rotate: 10, duration: '9.2s', delay: '-1.6s', hideOnMobile: true },
  { id: 9, left: '70%', top: '93%', size: 13, color: '#FF6B4A', border: '#1E293B', shape: 'circle', rotate: 0, duration: '7.8s', delay: '-3.7s', hideOnMobile: true },
  { id: 10, left: '82%', top: '55%', size: 12, color: '#06B6D4', border: '#1E293B', shape: 'circle', rotate: 0, duration: '8.8s', delay: '-5s', hideOnMobile: true },
];

function shapeStyle(item: ConfettiSpec): CSSProperties {
  return {
    left: item.left,
    top: item.top,
    width: `${item.size}px`,
    height: `${item.size}px`,
    transform: `rotate(${item.rotate}deg)`,
    '--drift-rot': `${item.rotate}deg`,
    '--drift-duration': item.duration,
    '--drift-delay': item.delay,
  } as CSSProperties;
}

export default function PopArtStudioBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* 따뜻한 버터 크림 바탕 */}
      <div className="absolute inset-0 bg-[#FFFBEB]" />

      {/* 팝 도트 + 모눈 무늬 */}
      <div className="pop-dots absolute inset-0 opacity-45" />
      <div className="pop-grid absolute inset-0 opacity-30" />

      {/* 네 모서리에 번지는 색 조명 (콘텐츠 가독성을 위해 아주 옅게) */}
      <div className="absolute -top-24 -left-20 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.34),transparent_70%)]" />
      <div className="absolute -top-16 -right-24 h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle,rgba(251,113,133,0.20),transparent_70%)]" />
      <div className="absolute bottom-0 -left-24 h-[22rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.2),transparent_72%)]" />
      <div className="absolute -right-28 bottom-0 h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle,rgba(255,107,74,0.16),transparent_72%)]" />

      {/* 화면 가장자리의 큰 팝 도형 — 넓은 화면에서만 */}
      <div className="absolute top-24 left-[-46px] hidden h-28 w-28 rotate-12 rounded-[2rem] border-[3px] border-[#1E293B] bg-[#FDBA74]/45 lg:block" />
      <div className="absolute top-1/3 right-[-52px] hidden h-36 w-36 rounded-full border-[3px] border-dashed border-[#FB7185]/45 lg:block" />
      <svg
        className="absolute bottom-16 left-[-30px] hidden h-40 w-40 lg:block"
        viewBox="0 0 120 120"
        fill="none"
      >
        <path
          d="M10 92 C26 64, 44 72, 58 56 C74 38, 92 44, 110 26"
          stroke="#06B6D4"
          strokeOpacity="0.5"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </svg>
      <svg
        className="absolute top-[58%] right-[-24px] hidden h-28 w-28 lg:block"
        viewBox="0 0 100 100"
        fill="none"
      >
        <path
          d="M50 6 L61 38 L95 38 L68 58 L78 92 L50 71 L22 92 L32 58 L5 38 L39 38 Z"
          fill="#FACC15"
          fillOpacity="0.28"
          stroke="#1E293B"
          strokeOpacity="0.35"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>

      {/* 둥실둥실 떠다니는 팝 조각들 */}
      {CONFETTI.map((item) => (
        <div
          key={item.id}
          style={shapeStyle(item)}
          className={`animate-pop-drift absolute ${
            item.hideOnMobile ? 'hidden sm:block' : ''
          }`}
        >
          {item.shape === 'circle' && (
            <span
              className="block h-full w-full rounded-full border-2"
              style={{ backgroundColor: item.color, borderColor: item.border }}
            />
          )}
          {item.shape === 'square' && (
            <span
              className="block h-full w-full rounded-[5px] border-2"
              style={{ backgroundColor: item.color, borderColor: item.border }}
            />
          )}
          {item.shape === 'triangle' && (
            <span
              className="block h-full w-full"
              style={{
                backgroundColor: item.color,
                clipPath: 'polygon(50% 4%, 100% 96%, 0% 96%)',
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}
