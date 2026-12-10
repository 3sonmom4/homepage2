/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * 김밥 오락실 게임 목록 설정 파일입니다.
 *
 * 앞으로 김밥패밀리 미니게임을 더 올릴 때는
 * 1) 게임 HTML 파일을 `public/games/` 폴더에 넣고
 * 2) 아래 ARCADE_GAMES 배열에 항목 하나만 추가하면
 *    아지트의 '김밥 오락실' 메뉴에 카드와 플레이 화면이 자동으로 생깁니다.
 *    (순서, 제목, 소개, 제한시간, 조작법, 썸네일 이모지를 그대로 적으면 됩니다.)
 */

export interface ArcadeGameControls {
  /** PC(키보드) 조작 안내 */
  pc: string;
  /** 모바일(터치) 조작 안내 */
  mobile: string;
}

export interface ArcadeGame {
  /** 게임 고유 id (영문 소문자·하이픈) */
  id: string;
  /** 오락실 카드에 보이는 게임 이름 */
  title: string;
  /** 한 줄 소개 */
  description: string;
  /** 제한 시간(초). 시간 제한이 없는 게임은 0 */
  timeLimit: number;
  /** PC / 모바일 조작 안내 */
  controls: ArcadeGameControls;
  /** public 폴더 기준 게임 파일 경로 */
  path: string;
  /** 카드 대표 이모지 */
  emoji: string;
  /** 카드 하단 태그 (자유롭게 추가) */
  tags: string[];
  /** 버전 표기 (없으면 표시하지 않음) */
  version?: string;
  /** 카드에 덧붙이는 짧은 안내 (없으면 표시하지 않음) */
  note?: string;
}

export interface ArcadeSectionContent {
  id: 'gimbap-arcade';
  number: string;
  title: string;
  subtitle: string;
  description: string;
}

export const ARCADE_SECTION: ArcadeSectionContent = {
  id: 'gimbap-arcade',
  number: '05',
  title: '김밥 오락실',
  subtitle: '웃음 한 판, 손끝 한 판!',
  description:
    '김밥패밀리 이야기로 만든 미니게임을 설치 없이 브라우저에서 바로 즐기는 놀이터입니다. 게임은 계속 늘어납니다.',
};

export const ARCADE_GAMES: ArcadeGame[] = [
  {
    id: 'gimbap-family-cleanup',
    title: '방 좀 치워라!',
    description:
      '사고뭉치 삼형제가 어지르는 물건을 엄마의 빨래바구니로 받아내세요. 작은 물건일수록 고득점, 엄마 휴대폰은 -100점! 게임이 끝나면 울트라 슈퍼 파워짱!! 순위표에 점수가 쌓입니다.',
    timeLimit: 30,
    controls: {
      pc: '← → 방향키 (A / D 도 가능)',
      mobile: '화면을 터치한 뒤 좌우로 드래그',
    },
    path: '/games/gimbap_family_cleanup_V08.html',
    emoji: '🧺',
    tags: ['가족 캐릭터', '받아내기', '한 판 30초', '울트라 슈퍼 파워짱!! 순위표'],
    version: 'V08',
    note: '게임이 끝나면 울트라 슈퍼 파워짱!! 순위표가 자동으로 뜹니다. 닉네임을 정해 점수를 남겨 보세요.',
  },
];
