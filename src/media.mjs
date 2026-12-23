// 수리핀다(fix.pinda.kr) 이미지·시공 카테고리 카드 매핑 (gajun.kr 이미지 카드 형식)

// 4대 카테고리 대표 사진 및 배너 스택
export const CAT_MEDIA = {
  window: {
    photo: '/img/cards/screen.webp',
    bg: '#e8f1ff',
    short: '창호·채광',
    stack: ['/img/cards/screen.webp', '/img/cards/middle.webp', '/img/cards/tv.webp'],
  },
  insulation: {
    photo: '/img/cards/draft.webp',
    bg: '#fff1e6',
    short: '단열·방풍',
    stack: ['/img/cards/draft.webp', '/img/cards/mold.webp', '/img/cards/paint.webp'],
  },
  bathroom: {
    photo: '/img/cards/faucet.webp',
    bg: '#e9f8f1',
    short: '욕실·배관',
    stack: ['/img/cards/faucet.webp', '/img/cards/silicone.webp', '/img/cards/grout.webp'],
  },
  electric: {
    photo: '/img/cards/electric.webp',
    bg: '#f1edff',
    short: '전기·조명',
    stack: ['/img/cards/electric.webp', '/img/cards/doorlock.webp', '/img/cards/aircon.webp'],
  },
  living: {
    // 생성 일러스트(실제 사용 장면 아님). 원본은 .b64 텍스트로 보관하고 빌드 때 webp로 푼다
    photo: '/img/cards/knit-lint-remover-guide.webp',
    bg: '#fdf3e7',
    short: '생활·살림',
    stack: ['/img/cards/knit-lint-remover-guide.webp'],
  },
};

// 이사 시점별 카드 이미지
export const PHASE_MEDIA = {
  'D-7_EMPTY': { photo: '/img/cards/film.webp', bg: '#eef4ff', tag: '이사 전' },
  'D-DAY_CLEAN': { photo: '/img/cards/cleaning.webp', bg: '#f2fbf6', tag: '입주 당일' },
  'D+1_LIVING': { photo: '/img/cards/faucet.webp', bg: '#fff7ed', tag: '생활 수리' },
  'SEASON_WINTER': { photo: '/img/cards/draft.webp', bg: '#f5f3ff', tag: '겨울 대비' },
};

// 시공별 14개 핵심 분야 (홈 카테고리 아이콘 그리드 + 시공별 빠른 무료 견적 딥링크)
export const SERVICE_CARDS = [
  { key: 'curtain', group: 'window', name: '커튼·블라인드', fullName: '커튼·블라인드 설치', soomgo: '블라인드-커튼-설치-수리', photo: '/img/cards/molding.webp', cost: '5만~15만 원', badge: '인기' },
  { key: 'screen', group: 'window', name: '방충망 교체', fullName: '방충망 설치·교체', soomgo: '방충망-설치-수리', photo: '/img/cards/screen.webp', cost: '3만~10만 원', badge: '견적' },
  { key: 'door', group: 'window', name: '문·도어 수리', fullName: '문·손잡이·경첩 수리', soomgo: '문-설치-수리', photo: '/img/cards/middle.webp', cost: '5만~15만 원', badge: '' },
  { key: 'window', group: 'window', name: '창호·샷시', fullName: '창호·샷시 롤러 수리', soomgo: '창문-설치-수리', photo: '/img/cards/bathdoor.webp', cost: '8만~25만 원', badge: '' },
  { key: 'film', group: 'window', name: '인테리어 필름', fullName: '방문·샤시 필름 시공', soomgo: '인테리어-필름-시공', photo: '/img/cards/film.webp', cost: '10만~30만 원', badge: '' },
  { key: 'handyman', group: 'window', name: '벽걸이TV·집수리', fullName: '벽걸이TV·선반·생활수리', soomgo: '집-수리', photo: '/img/cards/tv.webp', cost: '5만~15만 원', badge: '인기' },
  { key: 'draft', group: 'insulation', name: '외풍·틈막이', fullName: '외풍차단·풍지판·틈막이', soomgo: '외풍차단틈막이-시공', photo: '/img/cards/draft.webp', cost: '5만~18만 원', badge: '겨울' },
  { key: 'mold', group: 'insulation', name: '결로·곰팡이', fullName: '결로·곰팡이·단열 시공', soomgo: '단열-결로-시공', photo: '/img/cards/mold.webp', cost: '15만~40만 원', badge: '겨울' },
  { key: 'boiler', group: 'insulation', name: '보일러·동파', fullName: '보일러 수리·배관 동파', soomgo: '보일러-설치-수리', photo: '/img/cards/leak.webp', cost: '8만~25만 원', badge: '겨울' },
  { key: 'plumbing', group: 'bathroom', name: '수도·수전', fullName: '수전·변기·수도 설비', soomgo: '수도-설치-수리', photo: '/img/cards/faucet.webp', cost: '5만~15만 원', badge: '인기' },
  { key: 'caulk', group: 'bathroom', name: '실리콘·줄눈', fullName: '욕실 실리콘·타일 줄눈', soomgo: '줄눈-시공', photo: '/img/cards/silicone.webp', cost: '8만~30만 원', badge: '인기' },
  { key: 'drain', group: 'bathroom', name: '하수구·막힘', fullName: '하수구·변기 막힘 뚫기', soomgo: '하수구-청소', photo: '/img/cards/sinkclog.webp', cost: '5만~15만 원', badge: '긴급' },
  { key: 'electric', group: 'electric', name: '조명·전기', fullName: 'LED 방등·콘센트·전기', soomgo: '전등교체-설치', photo: '/img/cards/electric.webp', cost: '5만~15만 원', badge: '견적' },
  { key: 'doorlock', group: 'electric', name: '도어락 설치', fullName: '디지털 도어락·열쇠', soomgo: '열쇠-도어락-설치-수리', photo: '/img/cards/doorlock.webp', cost: '5만~12만 원', badge: '' },
  { key: 'aircon', group: 'electric', name: '에어컨·가전', fullName: '에어컨 배관·인덕션·식세기', soomgo: '에어컨-설치-수리', photo: '/img/cards/aircon.webp', cost: '8만~25만 원', badge: '' },
];

export const SERVICE_MEDIA_BY_LOCAL = {
  curtain: '/img/cards/molding.webp',
  screen: '/img/cards/screen.webp',
  door: '/img/cards/middle.webp',
  window: '/img/cards/bathdoor.webp',
  handyman: '/img/cards/tv.webp',
  film: '/img/cards/film.webp',
  mold: '/img/cards/mold.webp',
  boiler: '/img/cards/leak.webp',
  plumbing: '/img/cards/faucet.webp',
  drain: '/img/cards/sinkclog.webp',
  caulk: '/img/cards/silicone.webp',
  electric: '/img/cards/electric.webp',
  doorlock: '/img/cards/doorlock.webp',
  aircon: '/img/cards/aircon.webp',
};

// 한국 아파트 집수리 실사 사진 50편 1:1 매핑 (기존 실사 22장 + 제미나이 나노바나나3 28장)
const GUIDE_LOCAL_PHOTO = {
  // 생활·살림 (생성 일러스트, 실제 사용 장면 아님)
  'knit-lint-remover-guide': '/img/cards/knit-lint-remover-guide.webp',
  // 창호·채광 (15편)
  'window-screen-mesh-replace': '/img/cards/screen.webp',
  'roll-screen-install': '/img/cards/roll-screen-install.webp',
  'blind-install': '/img/cards/blind-install.webp',
  'concrete-curtain-rail': '/img/cards/concrete-curtain-rail.webp',
  'gypsum-board-curtain-rod': '/img/cards/gypsum-board-curtain-rod.webp',
  'no-drill-curtain-bracket': '/img/cards/no-drill-curtain-bracket.webp',
  'door-handle-replace': '/img/cards/middle.webp',
  'door-hinge-replace': '/img/cards/bathdoor.webp',
  'door-closer-adjust': '/img/cards/door-closer-adjust.webp',
  'window-roller-replace': '/img/cards/window-roller-replace.webp',
  'wall-tv-cable-hide': '/img/cards/tv.webp',
  'door-sheet-film': '/img/cards/film.webp',
  'floor-dent-repair': '/img/cards/floor.webp',
  'floating-shelf-install': '/img/cards/wallhole.webp',
  'system-hanger-install': '/img/cards/closet.webp',
  // 단열·방풍 (10편)
  'window-frame-weatherstrip': '/img/cards/draft.webp',
  'anti-condensation-paint': '/img/cards/mold.webp',
  'boiler-manifold-air-bleed': '/img/cards/boiler-manifold-air-bleed.webp',
  'door-bottom-draft-stopper': '/img/cards/door-bottom-draft-stopper.webp',
  'foam-brick-insulation': '/img/cards/foam-brick-insulation.webp',
  'louver-window-draft': '/img/cards/louver-window-draft.webp',
  'pipe-heat-cable': '/img/cards/pipe-heat-cable.webp',
  'window-bubble-wrap': '/img/cards/window-bubble-wrap.webp',
  'window-insulation-film': '/img/cards/window-insulation-film.webp',
  'windproof-vinyl': '/img/cards/windproof-vinyl.webp',
  // 욕실·배관 (15편)
  'wall-shower-faucet-replace': '/img/cards/bath.webp',
  'basin-faucet-replace': '/img/cards/faucet.webp',
  'kitchen-faucet-replace': '/img/cards/sink.webp',
  'basin-popup-ptrap': '/img/cards/basin.webp',
  'bathroom-silicone-redo': '/img/cards/silicone.webp',
  'tile-grout-redo': '/img/cards/grout.webp',
  'clogged-drain': '/img/cards/sinkclog.webp',
  'toilet-clog': '/img/cards/toiletclog.webp',
  'bathroom-fan-replace': '/img/cards/bathroom-fan-replace.webp',
  'bidet-install': '/img/cards/bidet-install.webp',
  'drain-odor-trap': '/img/cards/drain-odor-trap.webp',
  'filter-shower-head-replace': '/img/cards/filter-shower-head-replace.webp',
  'toilet-seat-replace': '/img/cards/toilet-seat-replace.webp',
  'toilet-tank-parts': '/img/cards/toilet-tank-parts.webp',
  'washing-machine-faucet': '/img/cards/washing-machine-faucet.webp',
  // 전기·조명 (10편)
  'outlet-switch-cover-replace': '/img/cards/electric.webp',
  'digital-door-lock-install': '/img/cards/doorlock.webp',
  'aircon-pipe-finish': '/img/cards/airconhole.webp',
  'dishwasher-kickplate-cut': '/img/cards/island.webp',
  'entrance-sensor-light': '/img/cards/entrance-sensor-light.webp',
  'induction-direct-wiring': '/img/cards/induction-direct-wiring.webp',
  'intercom-replace': '/img/cards/intercom-replace.webp',
  'led-ceiling-light-replace': '/img/cards/led-ceiling-light-replace.webp',
  'pendant-light-install': '/img/cards/pendant-light-install.webp',
  'sink-t5-indirect-light': '/img/cards/sink-t5-indirect-light.webp',
};

// 가이드 썸네일 결정: 1) 1:1 실사 사진 → 2) 규격 준비물 대표 제품 사진(gajun.kr식) → 3) 카테고리 실사 사진
export function guideThumb(g, S) {
  if (GUIDE_LOCAL_PHOTO[g.slug]) {
    return { src: GUIDE_LOCAL_PHOTO[g.slug], isPhoto: true, external: false };
  }
  const items = [...(g.materials || []), ...(g.tools || [])];
  for (const it of items) {
    const q = String(it.coupang_query || '').trim();
    const L = S.coupang && S.coupang[q];
    if (L && L.image) {
      return { src: L.image, isPhoto: false, external: true };
    }
  }
  const cat = CAT_MEDIA[g.category];
  return { src: cat ? cat.photo : '/img/cards/faucet.webp', isPhoto: true, external: false };
}

// 카테고리 내 시공별 고유 소분류 목록(중복 soomgo 슬러그 제거)
export function servicesForCategory(catKey) {
  return SERVICE_CARDS.filter((s) => s.group === catKey);
}
