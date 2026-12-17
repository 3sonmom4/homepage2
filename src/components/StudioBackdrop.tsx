/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * 아지트 바탕: 크림 아이보리 종이 위에 아주 옅은 결 무늬와
 * 버터·살구빛 번짐만 남긴 조용한 배경입니다.
 * (원색 도형·도트·굵은 테두리 없이, 읽는 데 방해가 되지 않도록 뒤쪽(z-0)에만 둡니다.)
 */
export default function StudioBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden srf-cream"
    >
      {/* 종이에 번지는 빛 */}
      <div className="paper-wash animate-wash-breathe absolute inset-0" />

      {/* 아주 옅은 종이 결 */}
      <div className="paper-texture absolute inset-0 opacity-40" />

      {/* 위·아래 가장자리를 부드럽게 눌러 주는 큰 빛망울 */}
      <div className="absolute -top-40 right-[-10rem] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(250,214,120,0.18),transparent_68%)] blur-2xl" />
      <div className="absolute bottom-[-14rem] left-[-12rem] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(249,224,201,0.26),transparent_70%)] blur-2xl" />
    </div>
  );
}
