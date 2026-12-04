/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CSSProperties } from 'react';

interface SnowFlakeSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  drift: string;
  opacity: number;
  soft: boolean;
}

const SNOWFLAKES: SnowFlakeSpec[] = [
  { id: 1, left: '3%', size: 12, duration: '14s', delay: '-2s', drift: '28px', opacity: 0.88, soft: false },
  { id: 2, left: '8%', size: 7, duration: '10.5s', delay: '-5s', drift: '-16px', opacity: 0.82, soft: false },
  { id: 3, left: '13%', size: 15, duration: '16.5s', delay: '-3.5s', drift: '32px', opacity: 0.72, soft: true },
  { id: 4, left: '18%', size: 8, duration: '12s', delay: '-8s', drift: '-20px', opacity: 0.85, soft: false },
  { id: 5, left: '24%', size: 13, duration: '15s', delay: '-1s', drift: '24px', opacity: 0.8, soft: true },
  { id: 6, left: '30%', size: 7, duration: '11s', delay: '-4.5s', drift: '-14px', opacity: 0.86, soft: false },
  { id: 7, left: '36%', size: 16, duration: '17s', delay: '-7s', drift: '30px', opacity: 0.7, soft: true },
  { id: 8, left: '42%', size: 9, duration: '12.5s', delay: '-3s', drift: '-22px', opacity: 0.84, soft: false },
  { id: 9, left: '48%', size: 11, duration: '14.5s', delay: '-9s', drift: '22px', opacity: 0.8, soft: true },
  { id: 10, left: '54%', size: 7, duration: '11.5s', delay: '-2.2s', drift: '-18px', opacity: 0.88, soft: false },
  { id: 11, left: '60%', size: 14, duration: '15.8s', delay: '-10s', drift: '28px', opacity: 0.75, soft: true },
  { id: 12, left: '66%', size: 8, duration: '12.2s', delay: '-4.8s', drift: '-24px', opacity: 0.85, soft: false },
  { id: 13, left: '72%', size: 12, duration: '14.8s', delay: '-6.4s', drift: '20px', opacity: 0.8, soft: true },
  { id: 14, left: '78%', size: 7, duration: '10.8s', delay: '-1.5s', drift: '-16px', opacity: 0.86, soft: false },
  { id: 15, left: '84%', size: 15, duration: '16.4s', delay: '-9.2s', drift: '32px', opacity: 0.72, soft: true },
  { id: 16, left: '90%', size: 9, duration: '13s', delay: '-5.6s', drift: '-20px', opacity: 0.85, soft: false },
  { id: 17, left: '95%', size: 11, duration: '14.2s', delay: '-3.4s', drift: '18px', opacity: 0.82, soft: true },
  { id: 18, left: '15%', size: 10, duration: '13.5s', delay: '-11s', drift: '-18px', opacity: 0.8, soft: false },
  { id: 19, left: '51%', size: 10, duration: '13.8s', delay: '-12.5s', drift: '24px', opacity: 0.8, soft: false },
  { id: 20, left: '81%', size: 9, duration: '13.2s', delay: '-7.8s', drift: '-22px', opacity: 0.82, soft: false },
];

export default function WinterCafeBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* 밝고 따뜻한 크림 & 베이지 바탕 */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#fdf9f0_0%,#f7eedc_52%,#efe2ca_100%)]" />

      {/* 은은한 전구 조명 빛 번짐 */}
      <div className="absolute -top-20 left-1/5 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(243,191,98,0.28)_0%,rgba(243,191,98,0.08)_50%,transparent_72%)]" />
      <div className="absolute -top-16 right-1/6 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(235,180,88,0.24)_0%,rgba(235,180,88,0.06)_52%,transparent_75%)]" />
      <div className="absolute right-0 bottom-0 h-[24rem] w-[34rem] bg-[radial-gradient(circle_at_bottom_right,rgba(218,165,86,0.16),transparent_70%)]" />

      {/* 아늑한 카페 펜던트 조명 실루엣 (상단 양쪽) */}
      <svg
        className="absolute top-0 left-10 hidden opacity-75 lg:block"
        width="76"
        height="130"
        viewBox="0 0 76 130"
        fill="none"
      >
        <line x1="38" y1="0" x2="38" y2="54" stroke="#8c6244" strokeWidth="2" />
        <path
          d="M16 78 C18 58, 58 58, 60 78 Z"
          fill="#d9b26f"
          stroke="#8c6244"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <ellipse cx="38" cy="80" rx="16" ry="5" fill="#fef3c7" fillOpacity="0.9" />
      </svg>

      <svg
        className="absolute top-0 right-12 hidden opacity-70 lg:block"
        width="68"
        height="112"
        viewBox="0 0 68 112"
        fill="none"
      >
        <line x1="34" y1="0" x2="34" y2="44" stroke="#8c6244" strokeWidth="2" />
        <path
          d="M14 66 C16 48, 52 48, 54 66 Z"
          fill="#d9b26f"
          stroke="#8c6244"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <ellipse cx="34" cy="68" rx="14" ry="4.5" fill="#fef3c7" fillOpacity="0.9" />
      </svg>

      {/* 창밖 겨울 하늘이 비치는 은은한 카페 창문 프레임 (오른쪽 상단 여백 및 중앙 배경) */}
      <div className="absolute inset-x-4 top-20 bottom-10 mx-auto max-w-[78rem] rounded-[2rem] border border-[#d6be9c]/45 bg-[linear-gradient(180deg,rgba(227,238,247,0.42)_0%,rgba(248,240,225,0.2)_60%,transparent_100%)] sm:inset-x-8">
        <div className="absolute inset-y-0 left-1/3 hidden w-px bg-[#d6be9c]/35 lg:block" />
        <div className="absolute inset-y-0 right-1/3 hidden w-px bg-[#d6be9c]/35 lg:block" />
        <div className="absolute inset-x-0 top-1/3 hidden h-px bg-[#d6be9c]/35 sm:block" />
      </div>

      {/* 창밖으로 은은하게 내리는 함박눈 */}
      {SNOWFLAKES.map((flake) => {
        const style = {
          left: flake.left,
          top: '-24px',
          width: `${flake.size}px`,
          height: `${flake.size}px`,
          '--flake-duration': flake.duration,
          '--flake-delay': flake.delay,
          '--flake-drift': flake.drift,
          '--flake-opacity': flake.opacity,
        } as CSSProperties;

        return (
          <div
            key={flake.id}
            style={style}
            className={`animate-cafe-snowfall absolute rounded-full bg-white shadow-[0_1px_4px_rgba(140,108,74,0.2)] ${
              flake.soft ? 'blur-[1px]' : ''
            }`}
          />
        );
      })}

      {/* 아래쪽 따뜻한 커피잔과 피어오르는 김 */}
      <div className="absolute right-8 bottom-3 hidden opacity-85 lg:block">
        <div className="relative h-32 w-28">
          <svg
            style={{ '--steam-duration': '5.2s', '--steam-delay': '0s' } as CSSProperties}
            className="animate-cafe-steam absolute top-0 left-6"
            width="44"
            height="56"
            viewBox="0 0 44 56"
            fill="none"
          >
            <path
              d="M16 52 C8 38, 26 26, 16 12 C12 7, 15 3, 18 2"
              stroke="#b88a58"
              strokeOpacity="0.45"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M30 50 C22 36, 38 24, 28 10"
              stroke="#ffffff"
              strokeOpacity="0.85"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <svg
            className="absolute bottom-0 left-2"
            width="92"
            height="68"
            viewBox="0 0 92 68"
            fill="none"
          >
            <ellipse cx="42" cy="60" rx="34" ry="6" fill="#d9c3a3" fillOpacity="0.55" />
            <path
              d="M16 20 H66 V40 C66 52 56 59 41 59 C26 59 16 52 16 40 V20 Z"
              fill="#fffdf8"
              stroke="#8c6244"
              strokeWidth="2.2"
            />
            <path
              d="M66 25 H72 C77 25 81 29 81 34 C81 39 77 43 72 43 H66"
              stroke="#8c6244"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <ellipse cx="41" cy="20" rx="25" ry="5" fill="#7c4f31" />
            <ellipse cx="41" cy="20" rx="14" ry="2.5" fill="#c79b52" fillOpacity="0.45" />
          </svg>
        </div>
      </div>

      <div className="absolute bottom-3 left-8 hidden opacity-80 xl:block">
        <div className="relative h-28 w-24">
          <svg
            style={{ '--steam-duration': '6s', '--steam-delay': '-2.4s' } as CSSProperties}
            className="animate-cafe-steam absolute top-0 left-5"
            width="40"
            height="50"
            viewBox="0 0 40 50"
            fill="none"
          >
            <path
              d="M18 46 C10 34, 26 22, 18 8"
              stroke="#b88a58"
              strokeOpacity="0.4"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <svg
            className="absolute bottom-0 left-2"
            width="80"
            height="60"
            viewBox="0 0 80 60"
            fill="none"
          >
            <ellipse cx="38" cy="53" rx="28" ry="5" fill="#d9c3a3" fillOpacity="0.5" />
            <path
              d="M15 18 H59 V36 C59 46 50 52 37 52 C24 52 15 46 15 36 V18 Z"
              fill="#f8efe0"
              stroke="#4a5e3d"
              strokeWidth="2.2"
            />
            <path
              d="M59 23 H64 C68.5 23 72 26.5 72 31 C72 35.5 68.5 39 64 39 H59"
              stroke="#4a5e3d"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <ellipse cx="37" cy="18" rx="22" ry="4.5" fill="#7c4f31" />
          </svg>
        </div>
      </div>
    </div>
  );
}
