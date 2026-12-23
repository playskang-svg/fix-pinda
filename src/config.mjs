// 수리핀다(fix.pinda.kr) 사이트 설정
export const SITE = {
  url: 'https://fix.pinda.kr',
  host: 'fix.pinda.kr',
  name: '수리핀다',
  fullName: '수리핀다 셀프시공 가이드',
  tagline: '직접 할지, 맡길지 3분 안에 정하는 집수리 가이드',
  description: '커튼봉·수전·도어락·뽁뽁이까지 집수리 50가지를 난이도, 소요 시간, 셀프 재료비와 업체 비용으로 비교했어요. 작업 사진, 순서도, 준비물 규격까지 한 페이지에 정리합니다.',
  lang: 'ko',
  locale: 'ko_KR',
  ga4: 'G-P98RFK0H0R',
  clarity: 'zc1kztxnm8',
  naverVerification: null, // 파일 방식(public/naver49b1...html) 사용 중
  operator: {
    name: '애드블스',
    bizNo: '479-93-02093',
    email: 'contact@pinda.kr',
    network: 'pinda.kr',
  },
  themeColor: '#C2410C',
};

// 외부 견적 비교 서비스(링크프라이스 경유) 딥링크
export function quoteLink(serviceSlug, uid) {
  return lpDeep('https://soomgo.com/hire/' + serviceSlug, uid);
}
// 견적 플랫폼 주소(가격표 등)를 그대로 링크프라이스 경유로 바꿈
export function lpDeep(targetUrl, uid) {
  const tu = encodeURIComponent(targetUrl);
  const u = uid ? '&u_id=' + encodeURIComponent(uid) : '';
  return `https://lpweb.kr/click.php?m=soomgo&a=A100709439&l=9999&l_cd1=3&l_cd2=0${u}&tu=${tu}`;
}
export function isQuoteHost(url) {
  try { const h = new URL(url).hostname; return h === 'soomgo.com' || h.endsWith('.soomgo.com'); } catch (e) { return false; }
}

// 이사준비백서(isatips.adbles.com) 연동
export const ISATIPS = {
  name: '이사준비백서',
  url: 'https://isatips.adbles.com',
  // 시점별 돌아갈 체크리스트
  phaseReturn: {
    'D-7_EMPTY': { path: '/articles/moving-preparation-checklist', title: '이사 준비 체크리스트: 30일 전부터 당일까지' },
    'D-DAY_CLEAN': { path: '/articles/moving-day-checklist', title: '이사 당일 체크리스트: 열쇠 인계 전 확인사항' },
    'D+1_LIVING': { path: '/articles/move-in-first-day-essentials', title: '이사 첫날 꼭 필요한 생활용품 체크리스트' },
    'SEASON_WINTER': { path: '/articles/winter-moving-preparation-guide', title: '겨울 이사 준비: 동파·빙판·짧은 해 대비' },
  },
  // 가이드별 함께 읽을 글(주제가 맞는 것만)
  related: {
    'gypsum-board-curtain-rod': ['curtain-blind-installation-cost'],
    'concrete-curtain-rail': ['curtain-blind-installation-cost'],
    'blind-install': ['curtain-blind-installation-cost'],
    'no-drill-curtain-bracket': ['curtain-blind-installation-cost'],
    'roll-screen-install': ['window-screen-frame-replacement-guide'],
    'window-screen-mesh-replace': ['window-screen-frame-replacement-guide'],
    'door-handle-replace': ['door-handle-hinge-sagging-repair'],
    'door-hinge-replace': ['door-handle-hinge-sagging-repair', 'interior-door-replacement-cost-guide'],
    'door-closer-adjust': ['door-handle-hinge-sagging-repair'],
    'wall-tv-cable-hide': ['wall-mounted-tv-moving-installation-cost', 'no-drill-wall-mounted-tv-installation'],
    'door-sheet-film': ['interior-door-replacement-cost-guide'],
    'floor-dent-repair': ['rental-deposit-moving-out-checklist'],
    'window-roller-replace': ['window-sash-folding-door-repair-guide'],
    'window-bubble-wrap': ['window-insulation-film-condensation-guide', 'winter-condensation-mold-prevention-guide'],
    'window-frame-weatherstrip': ['window-door-draft-stopper-guide'],
    'door-bottom-draft-stopper': ['window-door-draft-stopper-guide'],
    'foam-brick-insulation': ['winter-condensation-mold-prevention-guide'],
    'anti-condensation-paint': ['winter-condensation-mold-prevention-guide'],
    'window-insulation-film': ['window-insulation-film-condensation-guide'],
    'windproof-vinyl': ['window-door-draft-stopper-guide', 'window-insulation-film-condensation-guide'],
    'boiler-manifold-air-bleed': ['gas-boiler-pre-heating-safety-check', 'boiler-replacement-cost-estimate-checklist'],
    'pipe-heat-cable': ['winter-freeze-prevention-water-meter-boiler-guide'],
    'louver-window-draft': ['window-door-draft-stopper-guide'],
    'filter-shower-head-replace': ['bathroom-toilet-shower-renovation-guide'],
    'wall-shower-faucet-replace': ['bathroom-toilet-shower-renovation-guide'],
    'basin-faucet-replace': ['washbasin-replacement-drain-repair-guide'],
    'kitchen-faucet-replace': ['kitchen-sink-faucet-replacement-guide'],
    'basin-popup-ptrap': ['washbasin-replacement-drain-repair-guide'],
    'drain-odor-trap': ['washbasin-replacement-drain-repair-guide', 'moving-cleaning-guide'],
    'toilet-seat-replace': ['bathroom-toilet-shower-renovation-guide'],
    'bidet-install': ['bathroom-toilet-shower-renovation-guide'],
    'bathroom-silicone-redo': ['bathroom-silicone-replacement-guide'],
    'tile-grout-redo': ['bathroom-tile-grout-repair-guide'],
    'toilet-tank-parts': ['bathroom-toilet-shower-renovation-guide', 'home-repair-plumbing-estimate-guide'],
    'washing-machine-faucet': ['home-repair-plumbing-estimate-guide'],
    'clogged-drain': ['home-repair-plumbing-estimate-guide'],
    'toilet-clog': ['home-repair-plumbing-estimate-guide'],
    'digital-door-lock-install': ['entrance-door-lock-replacement-guide'],
    'induction-direct-wiring': ['pre-move-in-interior-quote-comparison'],
    'dishwasher-kickplate-cut': ['pre-move-in-interior-quote-comparison'],
  },
  titles: {
    'curtain-blind-installation-cost': '커튼·블라인드 맞춤 설치 비용, 전월세 무타공까지 확인할 것',
    'window-screen-frame-replacement-guide': '방충망 틀 교체, 망만 갈아도 되는 경우는?',
    'door-handle-hinge-sagging-repair': '처진 문·문고리·경첩 수리, 어디까지 교체해야 할까?',
    'interior-door-replacement-cost-guide': '방문 교체 비용, 문짝만 바꿔도 되는 경우는?',
    'wall-mounted-tv-moving-installation-cost': '벽걸이TV 철거·이전설치 비용: 브라켓·벽 상태 확인법',
    'no-drill-wall-mounted-tv-installation': '무타공 벽걸이TV 설치 가능한 벽과 주의사항',
    'rental-deposit-moving-out-checklist': '전세·월세 이사 전 보증금과 집 상태 확인법',
    'window-sash-folding-door-repair-guide': '샷시·폴딩도어 수리, 전체 교체 전에 확인할 6가지',
    'window-insulation-film-condensation-guide': '단열필름 붙이면 결로 줄어들까? 창문에 붙이기 전 확인할 5가지',
    'winter-condensation-mold-prevention-guide': '결로방지 겨울 전 점검 순서와 곰팡이 제거 주의점',
    'window-door-draft-stopper-guide': '문풍지 붙이는 법: 틈 폭 재기부터 고르는 기준까지',
    'gas-boiler-pre-heating-safety-check': '보일러 처음 켜기 전 배기통·환기구·필터 5분 점검',
    'boiler-replacement-cost-estimate-checklist': '보일러 교체 비용, 견적서에서 어디부터 봐야 할까?',
    'winter-freeze-prevention-water-meter-boiler-guide': '동파 방지, 영하 몇 도부터? 수도계량기·보일러 점검 순서',
    'bathroom-toilet-shower-renovation-guide': '변기 교체·샤워부스 공사, 욕실 수리 순서 잡기',
    'washbasin-replacement-drain-repair-guide': '세면대 교체와 배수구·물마개 수리, 어디까지 손댈까?',
    'kitchen-sink-faucet-replacement-guide': '싱크대 교체·수전 수리, 견적에서 꼭 나눠 볼 항목',
    'moving-cleaning-guide': '신축 아파트 입주청소 비용·포함 범위 체크리스트',
    'bathroom-silicone-replacement-guide': '욕실 실리콘 교체, 곰팡이만 닦아도 되는 경우는?',
    'bathroom-tile-grout-repair-guide': '욕실 타일 줄눈 시공·보수, 덧바를까 걷어낼까?',
    'home-repair-plumbing-estimate-guide': '집수리·설비 견적, 한 번에 묶어도 되는 공사는?',
    'entrance-door-lock-replacement-guide': '현관문 도어락 교체, 문 종류부터 확인해야 하는 이유',
    'pre-move-in-interior-quote-comparison': '이사 전 인테리어 견적 비교: 범위 정리부터 계약까지',
  },
};

// 홈 계절 블록: 겨울(10~3월) 고정 순서
export const WINTER_PINNED = ['boiler-manifold-air-bleed', 'window-bubble-wrap', 'window-frame-weatherstrip', 'door-bottom-draft-stopper', 'pipe-heat-cable', 'window-insulation-film'];
export const MOVE_PINNED = ['gypsum-board-curtain-rod', 'blind-install', 'bathroom-silicone-redo', 'led-ceiling-light-replace', 'filter-shower-head-replace', 'drain-odor-trap'];

// 카테고리 표시용 보조 정보
export const CATEGORY_META = {
  window: { icon: 'window', color: '#0E7490', intro: '커튼봉 하나도 천장이 석고보드인지 콘크리트인지에 따라 앙카가 달라요. 창과 문, 벽에 거는 작업은 재질 확인과 수평 잡기가 절반입니다.' },
  insulation: { icon: 'snow', color: '#1D4ED8', intro: '외풍과 결로는 틈을 찾는 것부터 시작해요. 뽁뽁이, 풍지판, 틈막이처럼 하루 만에 끝나는 작업으로 난방비와 곰팡이를 함께 줄일 수 있어요.' },
  bathroom: { icon: 'drop', color: '#0F766E', intro: '물 쓰는 곳은 밸브 잠그기와 누수 점검이 핵심이에요. 샤워기처럼 손으로 되는 작업부터, 배관을 만지는 작업까지 난이도를 나눠 정리했어요.' },
  living: { icon: 'wrench', color: '#9A3412', intro: '니트 보풀처럼 집에서 바로 손보는 생활·살림 작업을 정리해요. 소재를 망치지 않는 순서와 주의점을 먼저 확인하세요.' },
  electric: { icon: 'bolt', color: '#B45309', intro: '전기 작업은 차단기를 내리고 검전기로 확인한 뒤에 시작해요. 기구 교체는 셀프로 되지만, 새 회로·차단기 증설은 전기공사업 등록 업체에 맡겨야 해요.' },
};

// 잘못 알려진 가이드 주소 → 실제 가이드 주소 (301). 실제 slug는 content/keywords.json 기준이다.
export const GUIDE_ALIAS_MAP = {
  'window-mohair-weatherstrip': '/guide/window-frame-weatherstrip',
};

// 옛 사이트(EmDash) 주소 → 새 주소 (301)
export const OLD_CATEGORY_MAP = {
  door: '/category/window', 'window-sash': '/category/window', tile: '/category/bathroom', bathroom: null,
  wallpaper: '/', stairs: '/', kitchen: '/category/bathroom', furniture: '/', balcony: '/category/insulation',
  'robot-vacuum': '/', 'indoor-work': '/', 'outdoor-work': '/',
};
export const OLD_SERVICE_MAP = {
  'grout-install': '/guide/tile-grout-redo', 'grout-repair': '/guide/tile-grout-redo',
  'bathroom-caulking': '/guide/bathroom-silicone-redo',
  'faucet-replacement': '/guide/kitchen-faucet-replace', 'sink-leak': '/guide/kitchen-faucet-replace', 'sink-repair': '/guide/kitchen-faucet-replace',
  'shower-replacement': '/guide/filter-shower-head-replace',
  'sink-basin-repair': '/guide/basin-popup-ptrap', 'sink-basin-replacement': '/category/bathroom',
  'toilet-repair': '/guide/toilet-tank-parts',
  'outlet-replacement': '/guide/outlet-switch-cover-replace',
  'light-replacement': '/guide/led-ceiling-light-replace',
  'bathroom-fan-install': '/guide/bathroom-fan-replace',
  'induction-replacement': '/guide/induction-direct-wiring',
  'door-handle-replacement': '/guide/door-handle-replace',
  'door-hinge-replacement': '/guide/door-hinge-replace', 'door-repair': '/guide/door-hinge-replace',
  'entrance-door-repair': '/guide/door-closer-adjust',
  'screen-replacement': '/guide/window-screen-mesh-replace',
  'wall-tv-install': '/guide/wall-tv-cable-hide',
  'sash-repair': '/guide/window-roller-replace', 'window-rail-reinforcement': '/guide/window-roller-replace', 'window-repair': '/guide/window-roller-replace', 'window-frame-repair': '/guide/window-roller-replace', 'sash-crack-repair': '/guide/window-roller-replace',
  'sash-replacement': '/category/window', 'glass-replacement': '/category/window',
  'film-wrapping': '/guide/door-sheet-film', 'entrance-door-film': '/guide/door-sheet-film', 'door-film-wrapping': '/guide/door-sheet-film', 'door-film': '/guide/door-sheet-film', 'doorframe-film': '/guide/door-sheet-film', 'partial-film-work': '/guide/door-sheet-film', 'furniture-film': '/guide/door-sheet-film', 'threshold-film': '/guide/door-sheet-film', 'rotten-door-film': '/guide/door-sheet-film', 'molding-film': '/guide/door-sheet-film', 'entrance-door-reform': '/guide/door-sheet-film', 'door-reform': '/guide/door-sheet-film',
  'floor-dent-repair': '/guide/floor-dent-repair', 'floor-repair': '/guide/floor-dent-repair', 'floor-board-repair': '/guide/floor-dent-repair', 'laminate-floor-repair': '/guide/floor-dent-repair', 'reinforced-floor-repair': '/guide/floor-dent-repair', 'hardwood-floor-repair': '/guide/floor-dent-repair', 'ondol-floor-repair': '/guide/floor-dent-repair', 'living-room-floor-repair': '/guide/floor-dent-repair', 'flooring-scratch-repair': '/guide/floor-dent-repair', 'partial-floor-restoration': '/guide/floor-dent-repair', 'rental-floor-restoration': '/guide/floor-dent-repair', 'floor-restoration': '/guide/floor-dent-repair', 'floor-discoloration-restoration': '/guide/floor-dent-repair', 'partial-floor-replacement': '/guide/floor-dent-repair',
  'room-door-replacement': '/category/window', 'door-replacement': '/category/window', 'door-leaf-replacement': '/category/window', 'doorframe-replacement': '/category/window', 'abs-door-replacement': '/category/window', 'bathroom-door-replacement': '/category/window',
  'room-door-repair': '/category/window', 'door-leaf-repair': '/category/window', 'sliding-door-repair': '/category/window', 'middle-door-repair': '/category/window', 'bangmunbosu': '/category/window', 'wood-door-repair': '/category/window', 'broken-door-repair': '/category/window', 'broken-wood-door': '/category/window', 'door-hole-restoration': '/category/window', 'lifted-wood-door': '/category/window', 'apartment-door-repair': '/category/window', 'shop-door-repair': '/category/window', 'bathroom-door-repair': '/category/window', 'shower-room-door-repair': '/category/window',
  'doorframe-repair': '/category/window', 'doorframe-touchup': '/category/window', 'leak-doorframe-repair': '/category/window', 'water-damaged-doorframe': '/category/window', 'apartment-doorframe-repair': '/category/window', 'wood-doorframe-repair': '/category/window', 'bathroom-doorframe-repair': '/category/window',
  'bathroom-remodeling': '/category/bathroom', 'bathtub-crack-repair': '/category/bathroom', 'bathroom-tile-crack': '/category/bathroom', 'tile-repair': '/category/bathroom', 'bathroom-tile-repair': '/category/bathroom', 'tile-lifting': '/category/bathroom', 'bathroom-tile-lifting': '/category/bathroom', 'tile-crack': '/category/bathroom', 'tile-partial-replacement': '/category/bathroom', 'tile-replacement': '/category/bathroom', 'bathroom-tile-replacement': '/category/bathroom', 'floor-tile-lifting-repair': '/category/bathroom', 'polished-tile-repair': '/category/bathroom',
  'balcony-waterproofing': '/category/insulation',
};
