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
    | 'imagination-lab'
    | 'gimbap-arcade';
  number: string;
  title: string;
  subtitle: string;
  /** 상단 메뉴(헤더)에서만 쓰는 짧은 이름 (없으면 title 그대로) */
  shortTitle?: string;
}

export interface StrengthItem {
  title: string;
  description: string;
}

export interface GalleryArtworkItem {
  title: string;
  imageUrl: string;
}

export interface EditableSectionContent {
  id: 'imagination-lab';
  number: string;
  title: string;
  tagline: string;
  items: GalleryArtworkItem[];
}

export interface RomanticFmTrack {
  title: string;
  audioUrl: string;
}

export interface RomanticFmContent {
  id: 'romantic-fm';
  number: string;
  title: string;
  subtitle: string;
  description: string;
  track: RomanticFmTrack;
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
  brand: '씩씩한 낭만쟁이',
  hideoutName: '씩씩한 낭만쟁이의 아지트',
  slogan: '현실은 씩씩하게, 마음은 낭만적으로.',
  welcomeMessage: '어서 오세요, 낭만쟁이의 아지트입니다.',
  statusText: '오늘도 상상력 정상 영업 중',
  footerQuote: '인생은 업데이트 중, 낭만은 품절 없음.',
} as const;

export const MENU_CARDS: MenuCardMeta[] = [
  {
    id: 'manual',
    number: '01',
    title: '낭만쟁이 사용설명서',
    subtitle: '자기소개, 잘하는 일, 하고 싶은 일',
    shortTitle: '사용설명서',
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
    id: 'imagination-lab',
    number: '04',
    title: '상상력 작업실',
    subtitle: '아이디어를 현실로 만드는 작업실',
  },
  {
    id: 'gimbap-arcade',
    number: ARCADE_SECTION.number,
    title: ARCADE_SECTION.title,
    subtitle: '김밥패밀리 미니게임 놀이터',
  },
];

/** 기존 자기소개 원문 (유지) */
export const ORIGINAL_INTRO = {
  sectionTitle: '나를 소개합니다',
  imageSrc: '/assets/aistudio/27608_d413cfe8.png',
  imageAlt: '씩씩한 낭만쟁이 프로필 사진',
  nicknameLabel: '별명',
  nickname: '씩씩한 낭만쟁이',
  oneLinerLabel: '한마디',
  oneLiner:
    '노트 속 꿈을 하나씩 현실로 꺼내고 있습니다. 배우는 설렘으로 오늘도 씩씩하게 나아갑니다!',
  strengthsTitle: '잘하는 일',
  strengthsSubtitle: '세 가지 강점',
  strengths: [
    {
      title: '도전하는 실행력',
      description: '낯선 도구도 직접 다루며 끝까지 완성하기',
    },
    {
      title: '기획·작사 감각',
      description: '일상에서 재미와 이야기를 발견하기',
    },
    {
      title: '정리와 소통',
      description: '사람과 공간을 꼼꼼하게 챙기기',
    },
  ] as StrengthItem[],
  aspirationTitle: '하고 싶은 일',
  aspiration: '상상은 현실로, 아이디어는 작품으로.',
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
      title: '돌돌 말아 크리스마스',
      description:
        '눈 내리는 날 치킨·피자 눈치 싸움 끝에 이불 속에 돌돌 말린 가족의 크리스마스 이야기입니다.',
      thumbnailUrl: '/assets/aistudio/27613_9ebf4f00.png',
      youtubeUrl: 'https://youtu.be/ilGeKAE0Ohs',
      instagramUrl: 'https://www.instagram.com/reel/DgZJaEvgXCR/',
    },
    {
      slotNumber: '상영작 02',
      title: '주방독립선언문 (돌밥세끼)',
      description:
        '끝나지 않는 삼형제 삼시세끼 밥상 앞에서 엄마가 외치는 유쾌한 주방 독립 선언!',
      thumbnailUrl: '/assets/aistudio/25313_fda55345.png',
      youtubeUrl: 'https://youtu.be/K1Le_IEjKXI',
      instagramUrl: 'https://www.instagram.com/gimbap.family/reel/Df6vYO8AHux/',
    },
    {
      slotNumber: '상영작 03',
      title: '못 본 척 (안 본 눈 삽니다)',
      description:
        '한파경보에도 반바지와 슬리퍼를 고집하는 아들을 모른 척하고 싶은 엄마의 유쾌한 현실 육아 이야기입니다.',
      thumbnailUrl: '/assets/aistudio/25563_dfff0067.png',
      youtubeUrl: 'https://youtu.be/s2RAZNUoLv8',
      instagramUrl: 'https://www.instagram.com/gimbap.family/reel/Df8VxR_gU_m/',
    },
    {
      slotNumber: '상영작 04',
      title: '세계 어디서든 얼마예요?',
      description:
        '24개국 화폐 단위와 그 나라 말로 묻는 \'얼마예요?\'를 신나게 따라 부르는 세계 여행 암기송입니다.',
      thumbnailUrl: '/assets/aistudio/howmuch_cover.jpg',
      youtubeUrl: 'https://youtube.com/shorts/_qxK44Q6OcU',
      instagramUrl: 'https://www.instagram.com/p/DgqWFvpBDiT/',
    },
  ],
};

/**
 * 낭만 FM(레트로 음악다방) 소개 데이터입니다.
 */
export const ROMANTIC_FM_CONTENT: RomanticFmContent = {
  id: 'romantic-fm',
  number: '02',
  title: '낭만 FM',
  subtitle: '커피 한 잔, 음악 한 곡, 낭만 한 스푼.',
  description: '',
  track: {
    title: '그때의 내가 있었기에',
    audioUrl: '/assets/aistudio/geuttaeui_naega_isseotgie.mp3',
  },
};

/**
 * 이후 콘텐츠를 직접 채워 넣을 수 있는 메뉴별 데이터 구조입니다.
 * items 배열에 { title, description, meta } 객체를 추가하면 자동으로 카드가 표시됩니다.
 */
export const EDITABLE_SECTIONS: EditableSectionContent[] = [
  {
    id: 'imagination-lab',
    number: '04',
    title: '상상력 작업실',
    tagline: '생각은 번쩍, 실행은 냅다!',
    items: [
      {
        title: '커피향이 머무는 12월',
        imageUrl: '/assets/aistudio/27667_f9211943.jpg',
      },
      {
        title: '김밥 패밀리 하우스',
        imageUrl: '/assets/aistudio/27626_e6f13b84.png',
      },
    ],
  },
];
