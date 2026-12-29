/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ARCADE_SECTION } from './arcadeGames';

/**
 * 아지트 메뉴 콘텐츠 설정 파일입니다.
 * 이후 '낭만 FM', '김밥 극장', '상상력 작업실'에 실제 음원, 영상, 작업물 내용을
 * 추가하거나 수정할 때 아래 항목을 채워 주시면 화면에 바로 반영됩니다.
 */

export interface MenuCardMeta {
  id:
    | 'manual'
    | 'romantic-fm'
    | 'gimbap-theater'
    | 'coloring-book'
    | 'gimbap-arcade';
  number: string;
  title: string;
  subtitle: string;
  /** 상단 메뉴(헤더)에서만 쓰는 짧은 이름 (없으면 title 그대로) */
  shortTitle?: string;
}

export interface RomanticFmTrack {
  /** 트랙 구분용 고유 id */
  id: string;
  title: string;
  /** 곡 소개 한 줄 (선택) */
  note?: string;
  audioUrl: string;
}

export interface RomanticFmContent {
  id: 'romantic-fm';
  number: string;
  title: string;
  subtitle: string;
  description: string;
  /** 플레이리스트 — 첫 번째 곡이 기본 선택됩니다. */
  tracks: RomanticFmTrack[];
}

export interface TheaterVideoSlot {
  slotNumber: string;
  title: string;
  description?: string;
  thumbnailUrl: string;
  youtubeUrl: string;
  instagramUrl?: string;
}

export interface GimbapTheaterContent {
  id: 'gimbap-theater';
  number: string;
  title: string;
  subtitle: string;
  description: string;
  bannerImageUrl: string;
  bannerImageAlt: string;
  videos: TheaterVideoSlot[];
}

export const SITE_INFO = {
  brand: 'MomDaeRo',
  /** 한글 브랜드 이름 — 대제목 옆에 작게 보여 줍니다. */
  brandKorean: '맘대로',
  /** 대제목 아래에 붙는 브랜드 안내 — MomDaeRo 아래에 있는 이름들 (· 로 구분) */
  brandSubtitle: '씩씩한 낭만쟁이 · 피크닉 김밥패밀리',
  hideoutName: 'MomDaeRo의 아지트',
  slogan: '현실은 씩씩하게, 마음은 낭만적으로.',
  welcomeMessage: '어서 오세요, MomDaeRo의 아지트입니다.',
  statusText: '오늘도 상상력 정상 영업 중',
  footerQuote: '인생은 업데이트 중, 낭만은 품절 없음.',
} as const;

export const MENU_CARDS: MenuCardMeta[] = [
  {
    id: 'manual',
    number: '01',
    title: '자기소개',
    subtitle: '나와 하고 싶은 일',
    shortTitle: '자기소개',
  },
  {
    id: 'romantic-fm',
    number: '02',
    title: '낭만 FM',
    subtitle: '선곡과 이야기가 흐르는 음악다방',
  },
  {
    id: 'gimbap-theater',
    number: '03',
    title: '김밥 극장',
    subtitle: '유쾌하고 다정한 가족 영상 상영관',
  },
  {
    id: 'coloring-book',
    number: '04',
    title: '세계여행 컬러링북',
    subtitle: '무료로 인쇄하는 24개국 색칠 자료실',
    shortTitle: '세계여행',
  },
  {
    id: 'gimbap-arcade',
    number: ARCADE_SECTION.number,
    title: ARCADE_SECTION.title,
    subtitle: '김밥패밀리 미니게임 놀이터',
  },
];

/** 자기소개 — 네 글자로 지은 내 이름들 */
export interface IntroPhrase {
  word: string;
  desc: string;
}

/** 자기소개 */
export const ORIGINAL_INTRO = {
  sectionTitle: '나를 소개합니다',
  imageSrc: '/assets/aistudio/momdaero_cover_neon.jpg',
  imageAlt: 'MomDaeRo 앨범 커버 — 네온 보라 유성',
  nicknameLabel: '별명',
  nickname: '씩씩한 낭만쟁이',
  oneLinerLabel: '한마디',
  oneLinerItems: [
    { word: '창작팔랑', desc: '재미난 소재만 보면 팔랑팔랑' },
    { word: '낭만작당', desc: '즐거운 일을 꾸미고 벌이기' },
    { word: '유쾌모의', desc: '재미난 일을 은밀히 계획하기' },
  ],
  aspirationTitle: '하고 싶은 일',
  aspirationItems: [
    { word: '즉흥질주', desc: '계획? 그런 거 없고 필 꽂히면 바로 직진' },
    { word: '별별궁리', desc: '별의별 생각을 다 함' },
    { word: '유쾌도전', desc: '남들 눈치 안 보고 일단 해 보고 봄' },
  ],
} as const;

/**
 * 김밥 극장 상영작 설정입니다.
 * 추후 실제 영상의 title(작품 제목), description(작품 소개), thumbnailUrl(썸네일 주소),
 * youtubeUrl(유튜브 링크), instagramUrl(인스타 릴스 링크)을 입력해 주세요.
 */
export const GIMBAP_THEATER_CONTENT: GimbapTheaterContent = {
  id: 'gimbap-theater',
  number: '03',
  title: '김밥 극장',
  subtitle: '웃음 한 줄 말아드립니다.',
  description: '김밥 패밀리 영상을 감상하는 공간입니다.',
  bannerImageUrl: '/assets/aistudio/27613_9ebf4f00.png',
  bannerImageAlt: '김밥 패밀리 5인 단체 사진',
  videos: [
    {
      slotNumber: '상영작 01',
      title: '엄빠 뽀나스 · 남편 강제 절전모드',
      description:
        '여섯 팔로 집안일하는 엄마 옆에서 소파에 누워 팝콘 먹다 눈빛 레이저 맞은 김밥 아빠의 보너스 개그 쇼츠입니다.',
      thumbnailUrl: '/assets/aistudio/bonus_laser_thumb.jpg',
      youtubeUrl: 'https://youtube.com/shorts/qWWqnobOe2I',
      instagramUrl: 'https://www.instagram.com/p/Dg90kbRgQIK/',
    },
    {
      slotNumber: '상영작 02',
      title: '엄빠 뽀나스 · 출발역보다 무서운 마누라',
      description:
        '12월, 회식이 잦은 연말입니다. 막차는 사수하시고, 가정의 평화는 지키십시오.',
      thumbnailUrl: '/assets/aistudio/bonus_departure_thumb.jpg',
      youtubeUrl: 'https://youtube.com/shorts/1C2S8JyXdMk',
      instagramUrl: 'https://www.instagram.com/reel/DhROlp0gJ_y/',
    },
  ],
};

/**
 * 맘대로(MomDaeRo) 공식 채널 홍보 카드 데이터입니다.
 * 02 낭만 FM 하단에 놓여, 03 김밥 극장(피크닉 김밥패밀리)과 다른 색감으로 구분됩니다.
 */
export const MOMDAERO_CHANNEL = {
  eyebrow: '공식 채널',
  name: 'MomDaeRo (맘대로)',
  tagline:
    '장르의 틀 없이 내 마음대로, 일상의 작은 순간과 이야기를 노래하는 맘대로(MomDaeRo)의 공식 채널입니다.',
  thumbnailSrc: '/assets/aistudio/momdaero_cover_neon.jpg',
  thumbnailAlt: 'MomDaeRo (맘대로) 앨범 커버 — 네온 보라 유성',
  youtube: {
    label: '유튜브 MomDaeRo',
    url: 'https://www.youtube.com/@momdaero_music',
  },
  instagram: {
    label: '인스타그램 @momdaero.music',
    url: 'https://www.instagram.com/momdaero.music/',
  },
} as const;

/**
 * 낭만 FM(레트로 음악다방) 소개 데이터입니다.
 */
export const ROMANTIC_FM_CONTENT: RomanticFmContent = {
  id: 'romantic-fm',
  number: '02',
  title: '낭만 FM',
  subtitle: '커피 한 잔, 음악 한 곡, 낭만 한 스푼.',
  description: '',
  tracks: [
    {
      id: 'cham-byeolnan-saramdeul',
      title: '참 별난 사람들',
      note: '한국어 포크 록 · 대한민국',
      audioUrl: '/assets/aistudio/cham_byeolnan_saramdeul.mp3',
    },
    {
      id: 'kakikaki',
      title: '카키카키 예예예',
      note: '레트로 팝 · Groovy',
      audioUrl: '/assets/aistudio/kakikaki.mp3',
    },
    {
      id: 'an-christmas-gold',
      title: '안크리스마스..금덩이',
      note: '팝 · 크리스마스 캐럴',
      audioUrl: '/assets/aistudio/an_christmas_gold.mp3',
    },
  ],
};

