/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * 《김밥 패밀리와 떠나는 세계여행》 무료 컬러링북 데이터 파일입니다.
 *
 * ■ 새 나라를 추가하는 방법 (02 ~ 24번)
 *   1) PDF 파일을 public/coloring/ 아래에 영문 파일명으로 넣습니다.
 *        예) public/coloring/02_brazil_coloring_book.pdf
 *   2) 미리보기 그림도 같은 폴더에 넣습니다.
 *        예) public/coloring/02_brazil_page1_preview.webp
 *   3) 아래 COLORING_BOOK_COUNTRIES 배열에 항목 하나를 추가합니다.
 *      (번호가 큰 최신호가 카드 목록 맨 위에 오도록 내림차순으로 늘어놓습니다.
 *       카드와 여행 지도는 저절로 늘어나고, 여행 지도는 01번부터 차례대로 채워집니다.)
 *   4) 정답도 함께 적어 둡니다. (answers — 1쪽 보물찾기 미션 번호와 같은 순서)
 *
 *   downloadFileName 에 한글 파일명을 적으면, 버튼을 눌렀을 때
 *   `02_브라질_세계여행_컬러링북.pdf` 처럼 한글 이름으로 저장됩니다.
 * *
 * ■ 4개국 묶음 안내
 *   공개된 나라는 4개씩 한 묶음(1묶음 · 01~04호, 2묶음 · 05~08호 …)으로 보입니다.
 *   4개국이 모두 모인 묶음에만 '정답 슬쩍 보기' 토글이 생기고,
 *   아직 4개가 다 차지 않은 묶음에는 `4개가 모두 모이면 정답이 공개돼요` 안내가 보입니다.
 */

export interface ColoringBookPagePreview {
  /** 미리보기 아래에 붙는 짧은 이름 (예: '1쪽 · 보물찾기') */
  label: string;
  /** public 폴더 기준 이미지 경로 */
  imageUrl: string;
  /** 화면 낭독기용 설명 */
  alt: string;
}

export interface ColoringBookCountry {
  /** 시리즈 번호 (1 ~ 24) */
  number: number;
  /** 영문 파일 이름에 쓰는 짧은 이름 (예: 'australia') */
  slug: string;
  /** 한글 나라 이름 (예: '호주') */
  nameKo: string;
  /** 영문 나라 이름 (예: 'AUSTRALIA') */
  nameEn?: string;
  /** 카드에 한 줄로 붙는 안내문 */
  subtitle?: string;
  /** 1쪽 보물찾기 미션 문항 */
  missions?: string[];
  /** 1쪽 보물찾기 정답 (missions 와 같은 순서 · 원문 그대로) */
  answers?: string[];
  /** public 폴더 기준 PDF 경로 */
  pdfPath: string;
  /** 다운로드 버튼을 눌렀을 때 저장되는 파일 이름 */
  downloadFileName: string;
  /** 카드 하단에 붙는 PDF 용량 안내 (예: '약 1.4MB') */
  pdfSizeLabel?: string;
  /** 1쪽 · 2쪽 미리보기 */
  previews: ColoringBookPagePreview[];
}

export interface ColoringBookContent {
  id: 'coloring-book';
  number: string;
  roomLabel: string;
  title: string;
  tagline: string;
  description: string;
  /** 시리즈 전체 나라 수 */
  totalCountries: number;
  coverImageUrl: string;
  coverImageAlt: string;
  printTip: string;
  upcomingNote: string;
}

export const COLORING_BOOK_CONTENT: ColoringBookContent = {
  id: 'coloring-book',
  number: '04',
  roomLabel: '무료 자료실',
  title: '김밥 패밀리와 떠나는 세계여행',
  tagline: '한 나라에 보물찾기 한 장, 색칠 도안 한 장.',
  description:
    '나라마다 보물찾기와 색칠 도안을 한 장씩 차곡차곡 쌓아 가는 무료 자료실입니다. 1쪽은 그 나라의 숨은 보물을 찾는 보물찾기, 2쪽은 크게 색칠하는 도안이에요. 24개 나라가 모두 모이면 우리 집만의 세계여행 앨범이 됩니다. 프린트해서 아이와 함께 한 나라씩 떠나 보세요.',
  totalCountries: 24,
  coverImageUrl: '/coloring/00_cover.webp',
  coverImageAlt:
    '여행 가방을 끄는 김밥 패밀리 다섯 캐릭터와 세계여행 컬러링북 표지 그림',
  printTip: '인쇄는 A4 용지에 100% 비율(맞춤 없음)로 하면 가장 예쁘게 나옵니다.',
  upcomingNote: '매주 월·목 자정(00:00) 컬러링북 공개 · 08 ~ 24 준비 중',
};

/**
 * 공개된 나라 목록입니다. 여기에 항목을 추가하면 카드가 자동으로 생깁니다.
 * (카드 목록은 최신호가 위에 오도록 번호 내림차순으로 보이고,
 *  여행 지도는 01번부터 오름차순으로 채워지며 비어 있는 번호는 '준비 중'으로 표시됩니다.)
 */
export const COLORING_BOOK_COUNTRIES: ColoringBookCountry[] = [
  {
    number: 1,
    slug: 'australia',
    nameKo: '호주',
    nameEn: 'AUSTRALIA',
    subtitle: '호주의 숨은 보물 네 가지를 찾아보세요!',
    missions: [
      '조개껍데기를 닮은 건물의 이름은?',
      '커다란 아치 모양의 다리 이름은?',
      '코알라가 좋아하는 나뭇잎의 이름은?',
      '호주에서는 ‘얼마예요?’를 어떻게 말할까요?',
    ],
    answers: [
      '시드니 오페라 하우스',
      '하버 브리지',
      '유칼립투스 잎',
      '하우 머치? (How much? · 화폐: 달러)',
    ],
    pdfPath: '/coloring/01_australia_coloring_book.pdf',
    downloadFileName: '01_호주_세계여행_컬러링북.pdf',
    pdfSizeLabel: '약 1.4MB',
    previews: [
      {
        label: '1쪽 · 보물찾기',
        imageUrl: '/coloring/01_australia_page1_preview.webp',
        alt: '호주 보물찾기 1쪽. 오페라하우스와 하버브리지, 코알라와 캥거루 그림과 미션 네 문항',
      },
      {
        label: '2쪽 · 색칠공부',
        imageUrl: '/coloring/01_australia_page2_preview.webp',
        alt: '호주 색칠공부 2쪽. 오페라하우스와 하버브리지, 코알라와 캥거루 흑백 도안',
      },
    ],
  },
  {
    number: 2,
    slug: 'japan',
    nameKo: '일본',
    nameEn: 'JAPAN',
    subtitle: '일본의 숨은 보물 네 가지를 찾아보세요!',
    missions: [
      '눈 덮인 일본에서 가장 높은 산의 이름은?',
      '빨간색과 흰색으로 이루어진 유명한 탑의 이름은?',
      '봄에 분홍빛으로 피어나는 꽃의 이름은?',
      '일본에서는 ‘얼마예요?’를 어떻게 말할까요?',
    ],
    answers: [
      '후지산',
      '도쿄 타워',
      '벚꽃',
      '이쿠라데스카? (화폐: 엔)',
    ],
    pdfPath: '/coloring/02_japan_coloring_book.pdf',
    downloadFileName: '02_일본_세계여행_컬러링북.pdf',
    pdfSizeLabel: '약 1.2MB',
    previews: [
      {
        label: '1쪽 · 보물찾기',
        imageUrl: '/coloring/02_japan_page1_preview.webp',
        alt: '일본 보물찾기 1쪽. 후지산과 도쿄타워, 벚꽃과 일본 국기 그림과 미션 네 문항',
      },
      {
        label: '2쪽 · 색칠공부',
        imageUrl: '/coloring/02_japan_page2_preview.webp',
        alt: '일본 색칠공부 2쪽. 후지산과 도쿄타워, 벚꽃과 일본 국기 흑백 도안',
      },
    ],
  },
  {
    number: 3,
    slug: 'egypt',
    nameKo: '이집트',
    nameEn: 'EGYPT',
    subtitle: '이집트의 숨은 보물 네 가지를 찾아보세요!',
    missions: [
      '사막에 우뚝 솟은 거대한 삼각형 모양의 건축물은 무엇일까요?',
      '사람의 머리와 사자의 몸을 가진 거대한 석상의 이름은?',
      '등에 혹이 있고 사막을 잘 걸어 다니는 동물의 이름은?',
      '이집트에서는 ‘얼마예요?’를 어떻게 말할까요?',
    ],
    answers: [
      '피라미드',
      '스핑크스',
      '낙타',
      '비캄? (화폐: 파운드)',
    ],
    pdfPath: '/coloring/03_egypt_coloring_book.pdf',
    downloadFileName: '03_이집트_세계여행_컬러링북.pdf',
    pdfSizeLabel: '약 1.1MB',
    previews: [
      {
        label: '1쪽 · 보물찾기',
        imageUrl: '/coloring/03_egypt_page1_preview.webp',
        alt: '이집트 보물찾기 1쪽. 피라미드와 스핑크스, 낙타와 이집트 국기 그림과 미션 네 문항',
      },
      {
        label: '2쪽 · 색칠공부',
        imageUrl: '/coloring/03_egypt_page2_preview.webp',
        alt: '이집트 색칠공부 2쪽. 피라미드와 스핑크스, 낙타와 이집트 국기 흑백 도안',
      },
    ],
  },
  {
    number: 4,
    slug: 'switzerland',
    nameKo: '스위스',
    nameEn: 'SWITZERLAND',
    subtitle: '스위스의 숨은 보물 네 가지를 찾아보세요!',
    missions: [
      '뾰족한 삼각형 모양으로 유명한 알프스산맥의 산 이름은?',
      '스위스 국기에는 어떤 색깔의 십자가가 그려져 있을까요?',
      '스위스에서는 소의 위치를 알기 위해 목에 무엇을 달아 줄까요?',
      '스위스에서는 ‘얼마예요?’를 어떻게 말할까요?',
    ],
    answers: [
      '마터호른',
      '흰색',
      '방울 (카우벨)',
      '비 필 코스텟 다스? (화폐: 프랑)',
    ],
    pdfPath: '/coloring/04_switzerland_coloring_book.pdf',
    downloadFileName: '04_스위스_세계여행_컬러링북.pdf',
    pdfSizeLabel: '약 1.4MB',
    previews: [
      {
        label: '1쪽 · 보물찾기',
        imageUrl: '/coloring/04_switzerland_page1_preview.webp',
        alt: '스위스 보물찾기 1쪽. 마터호른과 스위스 국기, 빨간 기차와 젖소 그림과 미션 네 문항',
      },
      {
        label: '2쪽 · 색칠공부',
        imageUrl: '/coloring/04_switzerland_page2_preview.webp',
        alt: '스위스 색칠공부 2쪽. 마터호른과 스위스 국기, 빨간 기차와 젖소 흑백 도안',
      },
    ],
  },
  {
    number: 5,
    slug: 'brazil',
    nameKo: '브라질',
    nameEn: 'BRAZIL',
    subtitle: '브라질의 숨은 보물 네 가지를 찾아보세요!',
    missions: [
      '두 팔을 펼친 거대한 예수상의 이름은?',
      '케이블카로 오르는 리우의 유명한 산은?',
      '파란색과 노란색 깃털을 가진 앵무새는?',
      '브라질에서는 ‘얼마예요?’를 어떻게 말할까요?',
    ],
    answers: [
      '그리스도상',
      '팡 드 아수카르',
      '청금강앵무',
      '콴투 쿠스타? (화폐: 헤알)',
    ],
    pdfPath: '/coloring/05_brazil_coloring_book.pdf',
    downloadFileName: '05_브라질_세계여행_컬러링북.pdf',
    pdfSizeLabel: '약 1.4MB',
    previews: [
      {
        label: '1쪽 · 보물찾기',
        imageUrl: '/coloring/05_brazil_page1_preview.webp',
        alt: '브라질 보물찾기 1쪽. 리우데자네이루 그리스도상과 팡 드 아수카르 케이블카, 브라질 국기와 청금강앵무, 삼바 북과 카니발 가면 그림과 미션 네 문항',
      },
      {
        label: '2쪽 · 색칠공부',
        imageUrl: '/coloring/05_brazil_page2_preview.webp',
        alt: '브라질 색칠공부 2쪽. 리우데자네이루 그리스도상과 팡 드 아수카르 케이블카, 브라질 국기와 청금강앵무, 삼바 북과 카니발 가면 흑백 도안',
      },
    ],
  },
  {
    number: 6,
    slug: 'turkiye',
    nameKo: '튀르키예',
    nameEn: 'TÜRKİYE',
    subtitle: '튀르키예의 숨은 보물 네 가지를 찾아보세요!',
    missions: [
      '튀르키예 국기 속 달은 어떤 모양일까요?',
      '버섯 모양의 바위와 열기구로 유명한 지역은?',
      '파란 눈 모양의 전통 부적 이름은?',
      '튀르키예에서는 ‘얼마예요?’를 어떻게 말할까요?',
    ],
    answers: [
      '초승달',
      '카파도키아',
      '나자르 본주',
      '네 카다르? (화폐: 리라)',
    ],
    pdfPath: '/coloring/06_turkiye_coloring_book.pdf',
    downloadFileName: '06_튀르키예_세계여행_컬러링북.pdf',
    pdfSizeLabel: '약 1.5MB',
    previews: [
      {
        label: '1쪽 · 보물찾기',
        imageUrl: '/coloring/06_turkiye_page1_preview.webp',
        alt: '튀르키예 보물찾기 1쪽. 튀르키예 국기와 카파도키아 열기구, 하기아 소피아와 보스포루스 페리, 버섯바위와 모자이크 램프, 차이 튤립잔과 로쿰, 튤립, 나자르 본주 파란 눈 부적 그림과 미션 네 문항',
      },
      {
        label: '2쪽 · 색칠공부',
        imageUrl: '/coloring/06_turkiye_page2_preview.webp',
        alt: '튀르키예 색칠공부 2쪽. 튀르키예 국기와 카파도키아 열기구, 하기아 소피아와 보스포루스 페리, 버섯바위와 모자이크 램프, 차이 튤립잔과 로쿰, 튤립, 나자르 본주 파란 눈 부적 흑백 도안',
      },
    ],
  },
  {
    number: 7,
    slug: 'mexico',
    nameKo: '멕시코',
    nameEn: 'MEXICO',
    subtitle: '멕시코의 숨은 보물 네 가지를 찾아보세요!',
    missions: [
      '치첸이트사의 유명한 피라미드 이름은?',
      '챙이 넓은 멕시코 전통 모자의 이름은?',
      '흔들어서 소리를 내는 그림 속 악기는?',
      '멕시코에서는 ‘얼마예요?’를 어떻게 말할까요?',
    ],
    answers: [
      '엘 카스티요 (쿠쿨칸 피라미드)',
      '솜브레로',
      '마라카스',
      '꾸안또 꾸에스따? (화폐: 페소)',
    ],
    pdfPath: '/coloring/07_mexico_coloring_book.pdf',
    downloadFileName: '07_멕시코_세계여행_컬러링북.pdf',
    pdfSizeLabel: '약 1.6MB',
    previews: [
      {
        label: '1쪽 · 보물찾기',
        imageUrl: '/coloring/07_mexico_page1_preview.webp',
        alt: '멕시코 보물찾기 1쪽. 멕시코 국기와 치첸이트사 피라미드, 기둥선인장과 선인장 패드, 슈가 스컬, 파펠 피카도, 기타와 솜브레로, 마라카스, 마리골드 그림과 미션 네 문항',
      },
      {
        label: '2쪽 · 색칠공부',
        imageUrl: '/coloring/07_mexico_page2_preview.webp',
        alt: '멕시코 색칠공부 2쪽. 멕시코 국기와 치첸이트사 피라미드, 기둥선인장과 선인장 패드, 슈가 스컬, 파펠 피카도, 기타와 솜브레로, 마라카스, 마리골드 흑백 도안',
      },
    ],
  },
];

export interface ColoringBookSlot {
  number: number;
  /** 아직 공개되지 않은 번호는 undefined */
  country?: ColoringBookCountry;
}

/** 1 ~ 24번까지의 여행 지도 칸을 만듭니다. */
export function buildColoringSlots(
  total: number = COLORING_BOOK_CONTENT.totalCountries,
): ColoringBookSlot[] {
  const byNumber = new Map(
    COLORING_BOOK_COUNTRIES.map((country) => [country.number, country]),
  );

  return Array.from({ length: total }, (_, index) => {
    const number = index + 1;
    return { number, country: byNumber.get(number) };
  });
}

/** 한 묶음에 모이는 나라 수 (01~04호가 1묶음, 05~08호가 2묶음 …) */
export const COLORING_BOOK_BUNDLE_SIZE = 4;

export interface ColoringBookBundle {
  /** 묶음 번호 (1묶음 = 01~04호, 2묶음 = 05~08호 …) */
  index: number;
  /** 묶음의 첫 번호 (1묶음이면 1) */
  startNumber: number;
  /** 묶음의 끝 번호 (1묶음이면 4) */
  endNumber: number;
  /** 공개된 나라 (번호 오름차순 · 정답 공개 순서) */
  countries: ColoringBookCountry[];
  /** 4개국이 모두 모여 정답을 공개할 수 있는 묶음인지 */
  isComplete: boolean;
  /** 아직 공개되지 않은 나라 수 */
  remainingCount: number;
}

/**
 * 공개된 나라를 4개씩 묶음으로 나눕니다.
 * 아직 공개된 나라가 하나도 없는 묶음은 만들지 않습니다.
 * (묶음 번호 오름차순으로 돌려주며, 화면에는 최신 묶음이 위에 오도록 뒤집어 보여 줍니다.)
 */
export function buildColoringBundles(
  countries: ColoringBookCountry[] = COLORING_BOOK_COUNTRIES,
  total: number = COLORING_BOOK_CONTENT.totalCountries,
): ColoringBookBundle[] {
  const byNumber = new Map(countries.map((country) => [country.number, country]));
  const bundleCount = Math.ceil(total / COLORING_BOOK_BUNDLE_SIZE);
  const bundles: ColoringBookBundle[] = [];

  for (let bundleIndex = 0; bundleIndex < bundleCount; bundleIndex += 1) {
    const startNumber = bundleIndex * COLORING_BOOK_BUNDLE_SIZE + 1;
    const endNumber = Math.min(
      startNumber + COLORING_BOOK_BUNDLE_SIZE - 1,
      total,
    );
    const bundleCountries: ColoringBookCountry[] = [];

    for (let number = startNumber; number <= endNumber; number += 1) {
      const country = byNumber.get(number);
      if (country) bundleCountries.push(country);
    }

    if (bundleCountries.length === 0) continue;

    bundles.push({
      index: bundleIndex + 1,
      startNumber,
      endNumber,
      countries: bundleCountries,
      isComplete: bundleCountries.length === COLORING_BOOK_BUNDLE_SIZE,
      remainingCount: endNumber - startNumber + 1 - bundleCountries.length,
    });
  }

  return bundles;
}

/** 두 자리 번호 문자열 (1 → '01') */
export function coloringNumberLabel(number: number): string {
  return String(number).padStart(2, '0');
}
