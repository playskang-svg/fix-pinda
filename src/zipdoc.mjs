// 집닥 인테리어 비교견적 배너(텐핑 CPA, 캠페인 2023112116490001).
// 링크는 fix.pinda.kr 전용 추가 URL(텐핑 '소문 URL 추가'에서 만든 것)이라 이 사이트 실적만 따로 잡힌다.
// 텐핑 지침: 경제적 대가 명시, A/S 기간 언급 금지, 업체 직원 사칭 금지, 제공 이미지 외 사용 금지, 검색광고 금지.
import { esc } from './util.mjs';

export const ZIPDOC = {
  url: 'https://Athog.me/t8hhpisjo0',
  img: { wide: '/img/ad/zipdoc-1200x628.jpg', square: '/img/ad/zipdoc-538.jpg', tall: '/img/ad/zipdoc-300x600.jpg' },
};
const REL = 'sponsored nofollow noopener';
const DISC = '광고 · 이 배너는 텐핑 소문내기 활동으로, 상담을 신청하면 수리핀다가 광고업체로부터 경제적 대가를 받아요.';

// variant: 'wide'(본문용 큰 배너) | 'card'(정사각 이미지 + 글, 목록·허브용)
export function zipdocBanner(pos, { variant = 'wide', lead = '' } = {}) {
  const href = esc(ZIPDOC.url);
  const a = (inner, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${href}" rel="${REL}" target="_blank" data-aff="zipdoc" data-pos="${esc(pos)}" data-item="집닥 인테리어 비교견적">${inner}</a>`;
  const leadHtml = lead ? `<p class="zd-lead">${lead}</p>` : '';
  if (variant === 'card') {
    return `<aside class="zd zd-card" aria-label="인테리어 비교견적 광고">
${a(`<img src="${ZIPDOC.img.square}" alt="집닥 인테리어 무료 비교견적" width="538" height="538" loading="lazy" decoding="async">`, 'zd-img')}
<div class="zd-body">
<p class="zd-kicker">부분 수리 말고 공사가 커진다면</p>
<p class="zd-title">인테리어·리모델링은 여러 업체 견적을 비교해 보세요</p>
${leadHtml}
<p class="zd-text">집닥에서 공간과 평수에 맞는 인테리어 비용을 확인하고 무료 비교견적을 받아볼 수 있어요.</p>
${a('인테리어 비교견적 상담 신청 →', 'btn btn-pro zd-btn')}
<p class="zd-disc">${DISC}</p>
</div>
</aside>`;
  }
  return `<aside class="zd zd-wide" aria-label="인테리어 비교견적 광고">
<p class="zd-kicker">집 전체 인테리어·리모델링을 계획 중이라면</p>
${leadHtml}
${a(`<img src="${ZIPDOC.img.wide}" alt="집닥 인테리어 무료 비교견적" width="1200" height="628" loading="lazy" decoding="async">`, 'zd-img')}
${a('집닥 인테리어 무료 비교견적 상담 신청 →', 'btn btn-pro zd-btn')}
<p class="zd-disc">${DISC}</p>
</aside>`;
}

// ── 청소 견적 배너(텐핑 CPA). fix.pinda.kr 전용 추가 URL.
// 클린데이즈(2021101813230001): 수도권·부산·대구·충청만 접수, 부분청소 무효 → 지역 제한 페이지엔 넣지 않고 '부분 청소' 표현 쓰지 않음.
// 청소매니아(2019091914030001): 경쟁사명 언급 금지·'가사도우미' 금지 → 두 브랜드를 한 블록에 같이 두지 않는다(페이지당 하나만).
export const CLEAN = {
  cleandays: { name: '클린데이즈', url: 'https://Athog.me/t8hhpisy4l', img: '/img/ad/cleandays', title: '입주·이사청소, 집 전체 견적을 비교해 보세요', text: '클린데이즈에서 평수와 집 상태에 맞는 입주·이사·거주 청소 견적을 무료로 받아볼 수 있어요. 지금 신청하면 공간살균 무상시공 혜택이 있어요.', btn: '입주청소 무료 견적 받기 →', area: '수도권·부산·대구·충청 지역 접수' },
  cleanmania: { name: '청소매니아', url: 'https://Athog.me/t8hhpis6uc', img: '/img/ad/cleanmania', title: '입주청소 업체, 견적부터 비교하고 고르세요', text: '청소매니아에서 이용 후기와 일반·프리미엄 비교견적을 바탕으로 우리 집에 맞는 전문 청소업체를 추천받을 수 있어요.', btn: '청소업체 무료 비교견적 받기 →', area: '' },
};
const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export function pickClean(seed, { allowCleandays = true } = {}) {
  if (!allowCleandays) return 'cleanmania';
  return hash(seed) % 2 ? 'cleandays' : 'cleanmania';
}
export function cleanBanner(pos, which, { variant = 'card', kicker = '이사 전후 청소까지 한 번에 끝내려면', lead = '' } = {}) {
  const c = CLEAN[which];
  const disc = `광고 · 이 배너는 텐핑 소문내기 활동으로, 상담을 신청하면 수리핀다가 광고업체로부터 경제적 대가를 받아요.${c.area ? ` (${c.area})` : ''}`;
  const a = (inner, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(c.url)}" rel="${REL}" target="_blank" data-aff="${which}" data-pos="${esc(pos)}" data-item="${esc(c.name)} 청소 견적">${inner}</a>`;
  if (variant === 'wide') {
    return `<aside class="zd zd-wide zd-clean" aria-label="청소 견적 광고">
<p class="zd-kicker">${esc(kicker)}</p>
${lead ? `<p class="zd-lead">${lead}</p>` : ''}
${a(`<img src="${c.img}-1200x628.jpg" alt="${esc(c.name)} 입주청소 비교견적" width="1200" height="628" loading="lazy" decoding="async">`, 'zd-img')}
${a(esc(c.btn), 'btn btn-pro zd-btn')}
<p class="zd-disc">${disc}</p>
</aside>`;
  }
  return `<aside class="zd zd-card zd-clean" aria-label="청소 견적 광고">
${a(`<img src="${c.img}-538.jpg" alt="${esc(c.name)} 입주청소 비교견적" width="538" height="538" loading="lazy" decoding="async">`, 'zd-img')}
<div class="zd-body">
<p class="zd-kicker">${esc(kicker)}</p>
<p class="zd-title">${esc(c.title)}</p>
${lead ? `<p class="zd-lead">${lead}</p>` : ''}
<p class="zd-text">${esc(c.text)}</p>
${a(esc(c.btn), 'btn btn-pro zd-btn')}
<p class="zd-disc">${disc}</p>
</div>
</aside>`;
}
