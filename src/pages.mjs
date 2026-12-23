import { SITE, ISATIPS, CATEGORY_META, WINTER_PINNED, MOVE_PINNED, quoteLink, lpDeep, isQuoteHost } from './config.mjs';
import { esc, won, manwon, stars, DIFF_LABEL, minutesLabel, clock, krDate, splitSentences, readableParas, readableBullets, cardHint } from './util.mjs';
import { ICONS } from './layout.mjs';
import { flowHtml } from './flow.mjs';
import { guideGraph, listGraph, homeGraph, simpleGraph } from './schema.mjs';
import { localGuideSection } from './local.mjs';
import { CAT_MEDIA, PHASE_MEDIA, SERVICE_CARDS, guideThumb, servicesForCategory } from './media.mjs';
import { guideQaSection } from './qa.mjs';
import { zipdocBanner, cleanBanner, pickClean } from './zipdoc.mjs';

const REL_AFF = 'sponsored nofollow noopener';
// 남의 유튜브 영상은 임베드도, 참고자료 링크로도 싣지 않는다(대표님 지시 2026-12-21).
const isYoutubeUrl = (url) => {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === 'youtu.be' || host.endsWith('.youtu.be')
      || host === 'youtube.com' || host.endsWith('.youtube.com')
      || host === 'youtube-nocookie.com' || host.endsWith('.youtube-nocookie.com');
  } catch { return /youtube|youtu\.be/i.test(String(url || '')); }
};
const AD_QUOTE = '<p class="adn">외부 견적 비교 서비스로 이동해요. 견적 요청은 무료이며, 이 링크로 요청하면 수리핀다가 제휴 수수료를 받을 수 있어요.</p>';

const PHASE_REF_MSG = {
  'D-7_EMPTY': '이 작업은 짐이 들어오기 전, <b>이사 전 공실(D-7)</b> 단계에서 끝내야 짐을 다시 옮기지 않아요.',
  'D-DAY_CLEAN': '이 작업은 <b>입주 청소하는 날(D-DAY)</b> 같이 해 두면 한 번에 끝나요.',
  'D+1_LIVING': '이 작업은 <b>입주 후 생활(D+1)</b> 중 불편할 때 바로 손보면 되는 작업이에요.',
  'SEASON_WINTER': '이 작업은 <b>찬 바람이 들기 전(10~11월)</b>에 해 두면 외풍·결로 대비에 도움이 돼요.',
};

export const guideTitle = (g) => (g.pro_cost ? `${g.h1}: 난이도·비용·준비물 | 수리핀다` : `${g.h1}: 순서·준비물·주의점 | 수리핀다`);
export function guideDescription(g) {
  if (!g.pro_cost) return `처음 해도 약 ${minutesLabel(g.estimated_minutes)}. ${g.keyword} 순서를 순서도와 단계별로 정리했어요. 준비물 규격과 소재별 주의점까지.`;
  const pro = `${manwon(g.pro_cost.min)}~${manwon(g.pro_cost.max)}`;
  if (g.difficulty >= 4) return `${g.keyword}, 직접 해도 될까요? 셀프 난이도 ${g.difficulty}/5. 업체 비용 ${pro}(출장비 포함)과 위험 요소, 필요한 공구·순서를 정리했어요.`;
  return `처음 해도 약 ${minutesLabel(g.estimated_minutes)}. ${g.keyword} 순서를 사진과 순서도로 정리했어요. 셀프 재료비 약 ${manwon(g.material_cost_est)} vs 업체 ${pro} 비교, 필수 자재 규격까지.`;
}

function stars5(d, cls = 'stars') {
  return `<span class="${cls}" role="img" aria-label="난이도 5점 중 ${d}점">${stars(d)}</span>`;
}

// 직관적 썸네일 이미지 카드(.gc) — 사진·핵심 1줄 요약·셀프 vs 업체 비용 바
export function guideCard(g, S, { showCat = true, showQuote = false } = {}) {
  const cat = S.cats[g.category];
  const th = guideThumb(g, S);
  const imgCls = th.isPhoto ? 'gci photo' : 'gci';
  const refAttr = th.external ? ' referrerpolicy="no-referrer"' : '';
  const badgeCls = g.difficulty >= 4 ? 'gc-badge hard' : 'gc-badge';
  const badgeTxt = g.difficulty >= 4 ? `난이도 ${g.difficulty} · 견적 권장` : `난이도 ${g.difficulty} · ${DIFF_LABEL[g.difficulty]}`;
  const hint = cardHint(g);
  // 수익 우선순위: 쿠팡파트너스(준비물) 주수입, 견적 등 부수입은 아래 보조 배치. 난이도 5는 구매 링크 제외.
  const gearBtn = g.difficulty < 5
    ? `<a class="gc-qbtn" style="background:var(--brand-l);border-color:var(--brand-m);color:var(--brand-d)" href="/guide/${g.slug}#gear" data-aff="coupang" data-pos="card-gear">준비물 목록보기 →</a>`
    : '';
  const qBtn = showQuote && g.soomgo
    ? `<a class="gc-qbtn" href="${esc(quoteLink(g.soomgo, 'fix_card_' + g.slug))}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="card-direct">${esc(g.keyword)} 빠른 무료 견적 →</a>`
    : '';
  return `<li class="gc-item"><a class="gc" href="/guide/${g.slug}">
<span class="${imgCls}"><img src="${esc(th.src)}" alt="${esc(g.h1)}" width="400" height="300" loading="lazy" decoding="async"${refAttr}><span class="${badgeCls}">${badgeTxt}</span><span class="gc-time">약 ${minutesLabel(g.estimated_minutes)}</span></span>
<span class="gcb">
${showCat ? `<span class="gk">${esc(cat.name)}</span>` : ''}
<span class="gt">${esc(g.h1)}</span>
${hint ? `<span class="ghint">${esc(hint)}</span>` : ''}
${g.material_cost_est != null && g.pro_cost ? `<span class="gd-bar"><span class="gd-diy">셀프 약 ${manwon(g.material_cost_est)}</span><span class="gd-pro">업체 ${manwon(g.pro_cost.min)}~</span></span>` : `<span class="gd-bar"><span class="gd-diy">약 ${minutesLabel(g.estimated_minutes)}</span><span class="gd-pro">준비물·순서 정리</span></span>`}
</span>
</a>${gearBtn}${qBtn}</li>`;
}

export function crumbsHtml(items) {
  return `<nav class="crumbs" aria-label="현재 위치"><ol>${items.map((c, i) => i < items.length - 1 ? `<li><a href="${c.path}">${esc(c.name)}</a></li>` : `<li aria-current="page">${esc(c.name)}</li>`).join('')}</ol></nav>`;
}

function isatipsUrl(path, g, phaseKey) {
  const p = new URLSearchParams({ from_guide: g.slug, highlight: phaseKey, utm_source: 'fix.pinda.kr', utm_medium: 'referral', utm_campaign: 'guide' });
  return `${ISATIPS.url}${path}?${p.toString()}`;
}

function relatedGuides(g, S, n = 6) {
  // 관련성 점수만으로 고르면 앞쪽 가이드에만 링크가 몰린다(실측 가이드 간 인링크 1~12개).
  // 전체 가이드를 한 번에 배정하며 이미 많이 링크된 가이드에 감점을 줘 고르게 나눈다.
  if (!S._related) {
    const inlinks = {};
    S._related = {};
    for (const src of S.guides) {
      const score = (x) => (x.category === src.category ? 2 : 0) + (x.moving_phase === src.moving_phase ? 1 : 0) - Math.abs(x.difficulty - src.difficulty) * 0.1 - (inlinks[x.slug] || 0) * 0.35;
      const picked = S.guides.filter((x) => x.slug !== src.slug)
        .map((x) => [score(x), x]).sort((a, b) => b[0] - a[0]).slice(0, 6).map((a) => a[1]);
      for (const x of picked) inlinks[x.slug] = (inlinks[x.slug] || 0) + 1;
      S._related[src.slug] = picked;
    }
  }
  return (S._related[g.slug] || []).slice(0, n);
}

function gearItems(g, S) {
  const items = [
    ...(g.materials || []).map((m) => ({ ...m, kind: m.required === false ? '선택 자재' : '필수 자재' })),
    ...(g.tools || []).map((m) => ({ ...m, kind: m.required === false ? '있으면 편한 공구' : '필수 공구' })),
  ];
  const noLinks = g.difficulty >= 5;
  const linked = [], plain = [];
  for (const it of items) {
    const L = S.coupang[String(it.coupang_query || '').trim()];
    if (!noLinks && L && L.short_link && !L.none) linked.push({ it, L }); else plain.push(it);
  }
  return { linked, plain, noLinks };
}

// 상단·중단·결론 직전에 한 번씩만 쓰는 핵심 준비물 바로가기 (기존 발급 링크 재사용)
function buyStrip(entry, pos, title) {
  if (!entry) return '';
  const { it, L } = entry;
  return `<aside class="buy-strip" aria-label="${esc(title)}">
<div class="buy-strip-txt"><p class="buy-strip-title">${esc(title)}</p><p class="buy-strip-item"><strong>${esc(it.name)}</strong>${it.spec ? ` <span>${esc(it.spec)}</span>` : ''}</p></div>
<a class="btn btn-buy" href="${esc(L.short_link)}" rel="${REL_AFF}" target="_blank" data-aff="coupang" data-pos="${pos}" data-item="${esc(it.name)}">쿠팡에서 가격 보기</a>
</aside>`;
}

function gearSection(g, S) {
  const { linked, plain, noLinks } = gearItems(g, S);
  const card = ({ it, L }) => `<li class="gear-card">
<img src="${esc(L.image)}" alt="${esc(it.name)} 예시 상품 사진" width="112" height="112" loading="lazy" decoding="async" referrerpolicy="no-referrer">
<div class="gear-body">
<p class="gear-kind${/필수/.test(it.kind) ? ' req' : ''}">${it.kind}</p>
<h3>${esc(it.name)}</h3>
<p class="gear-spec">${esc(it.spec || '')}${it.qty ? ` · ${esc(it.qty)}` : ''}</p>
${it.note ? `<p class="gear-note">${esc(it.note)}</p>` : ''}
<p class="gear-pick">예시 상품: ${esc(String(L.title).slice(0, 60))}</p>
<a class="btn btn-buy btn-sm" href="${esc(L.short_link)}" rel="${REL_AFF}" target="_blank" data-aff="coupang" data-item="${esc(it.name)}">쿠팡에서 가격 보기</a>
</div>
</li>`;
  const plainList = plain.length ? `<div class="gear-plain"><h3>${linked.length ? '그 밖에 필요한 것' : '필요한 자재·공구'}</h3><ul>${plain.map((it) => `<li><strong>${esc(it.name)}</strong> <span>${esc(it.spec || '')}${it.qty ? ` · ${esc(it.qty)}` : ''}</span>${it.note ? `<br><small>${esc(it.note)}</small>` : ''}</li>`).join('')}</ul></div>` : '';
  return `<section id="gear" class="gear" aria-labelledby="gear-h">
<h2 id="gear-h">${ICONS.cart}준비물: 규격부터 맞추기</h2>
${noLinks ? '<p class="gear-lead warn-lead">이 작업은 자격을 갖춘 업체에 맡기는 게 안전해서 구매 링크를 넣지 않았어요. 견적을 받을 때 아래 자재가 포함되는지 확인하세요.</p>' : '<p class="gear-lead">본문에 나온 규격 그대로 골랐어요. 규격만 같으면 다른 제품을 써도 괜찮아요.</p>'}
${linked.length ? `<ul class="gear-list">${linked.map(card).join('')}</ul>` : ''}
${plainList}
${linked.length ? '<p class="disc" id="disclosure">이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다. 가격과 재고는 쿠팡에서 바뀔 수 있어요.</p>' : ''}
</section>`;
}

function proSection(g, quoteUrl) {
  // 업체 견적 대상이 아닌 가이드(생활·살림 등)는 견적 섹션을 숨긴다
  if (!g.pro_cost || !g.soomgo) return '';
  const pc = g.pro_cost;
  const lead = g.difficulty >= 4
    ? '배관·배선·타공이 들어가는 작업은 실패하면 누수나 안전 문제로 번질 수 있어요. 직접 업체를 하나씩 찾아 전화하기보다, 같은 조건으로 여러 곳의 견적을 빠르게 받아보고 비교해 결정하는 것이 합리적이에요.'
    : '전동드릴이나 전용 공구가 없다면 공구 구매비와 출장비가 비슷할 수 있어요. 지역 업체에 일일이 연락하기 전에 먼저 무료 견적을 빠르게 받아보고 직접 할지 맡길지 결정하는 것이 합리적이에요.';
  return `<section id="pro" class="pro" aria-labelledby="pro-h">
<h2 id="pro-h">${ICONS.user}맡기면 얼마? ${esc(g.keyword)} 빠른 무료 견적</h2>
<p>${lead}</p>
<ul class="pro-points">
<li><strong>업체 비용</strong> ${manwon(pc.min)}~${manwon(pc.max)} <small>(${esc(pc.basis)})</small></li>
${(g.call_pro || []).slice(0, 3).map((c) => `<li>${esc(c)}</li>`).join('')}
</ul>
<a class="btn btn-pro btn-lg" href="${esc(quoteUrl)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="pro-block">${esc(g.keyword)} 무료 견적 빠르게 받기</a>
<p class="disc">외부 견적 비교 서비스의 해당 시공 페이지로 바로 이동해요. 견적 요청은 무료이고, 이 링크로 요청하면 수리핀다가 제휴 수수료를 받을 수 있어요.</p>
</section>`;
}

export function guidePage(g, S) {
  const cat = S.cats[g.category];
  const phase = S.phases[g.moving_phase];
  const path = `/guide/${g.slug}`;
  const title = guideTitle(g);
  const description = guideDescription(g);
  const crumbs = [{ name: '홈', path: '/' }, { name: cat.name, path: `/category/${g.category}` }, { name: g.h1, path }];
  const quoteUrl = quoteLink(g.soomgo, 'fix_' + g.slug);
  const pc = g.pro_cost || null;
  const save = pc && g.material_cost_est != null ? pc.min - g.material_cost_est : 0;
  const ret = ISATIPS.phaseReturn[g.moving_phase];
  const isaRel = (ISATIPS.related[g.slug] || []).filter((s) => ISATIPS.titles[s]);

  const { linked: linkedGear } = gearItems(g, S);
  const topGear = linkedGear.find(({ it }) => /필수/.test(it.kind)) || linkedGear[0] || null;
  const midGear = linkedGear.find(({ it, L }) => /필수/.test(it.kind) && (!topGear || L.short_link !== topGear.L.short_link)) || topGear;
  const cta = g.difficulty >= 5
    ? `<a class="btn btn-pro" href="${esc(quoteUrl)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="top">전문가 무료 견적 빠르게 받기</a>`
    : `${topGear ? `<a class="btn btn-buy" href="${esc(topGear.L.short_link)}" rel="${REL_AFF}" target="_blank" data-aff="coupang" data-pos="top-coupang" data-item="${esc(topGear.it.name)}">쿠팡에서 준비물 가격 보기</a>` : '<a class="btn btn-buy" href="#gear" data-pos="top-gear">준비물 목록보기</a>'}${g.soomgo ? `<a class="btn btn-ghost" href="${esc(quoteUrl)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="top">맡기면 얼마? 무료 견적</a>` : ''}`;
  const midBuy = buyStrip(midGear, 'mid-coupang', '시작 전에 핵심 준비물부터 챙기세요');
  const finalBuy = buyStrip(topGear, 'final-coupang', '직접 하기로 정했다면, 핵심 준비물부터');

  const photoThumb = guideThumb(g, S);
  const photo = `<section id="photo" aria-labelledby="photo-h">
<h2 id="photo-h">사진으로 먼저 보기</h2>
<figure class="guide-photo">
<img src="${esc(photoThumb.src)}" alt="${esc(g.h1)}${g.slug === 'knit-lint-remover-guide' ? ' 생성 일러스트' : ' 작업 사진'}" width="800" height="450" loading="lazy" decoding="async"${photoThumb.external ? ' referrerpolicy="no-referrer"' : ''}>
<figcaption><strong>${esc(g.keyword)}</strong><span>${esc(g.scope)}${g.slug === 'knit-lint-remover-guide' ? ' (이미지는 생성 일러스트로, 실제 사용 장면이 아니에요)' : ''}</span></figcaption>
</figure>
</section>`;
  const totalSteps = (g.steps || []).length;
  const stageLabels = (g.flow && g.flow.stages) ? g.flow.stages.map((s) => s.name) : [];
  const stageForStep = (idx) => {
    if (!stageLabels.length || !totalSteps) return '';
    const si = Math.min(stageLabels.length - 1, Math.floor((idx * stageLabels.length) / totalSteps));
    return stageLabels[si];
  };

  const steps = `<section id="steps" aria-labelledby="steps-h">
<div class="steps-top">
<div>
<h2 id="steps-h">보고 따라 하는 단계별 방법</h2>
<p class="steps-sub">한 줄씩 읽고 끝낸 단계는 체크 표시를 눌러 보세요.</p>
</div>
<div class="step-prog" id="step-prog" data-total="${totalSteps}">0 / ${totalSteps} 완료</div>
</div>
<ol class="steps">
${g.steps.map((s, i) => `<li id="step-${i + 1}" class="step-card" data-step="${i + 1}">
<div class="step-head">
<button type="button" class="step-chk" aria-pressed="false" aria-label="${i + 1}단계 완료 체크"><span class="step-no">${i + 1}</span></button>
<div class="step-title-wrap">
${stageForStep(i) ? `<span class="step-stage">${esc(stageForStep(i))}</span>` : ''}
<h3>${esc(s.name)}</h3>
</div>
</div>
<div class="step-body">
${readableBullets(s.text)}
${s.tip ? `<div class="tip"><strong>팁</strong><span>${esc(s.tip)}</span></div>` : ''}
${s.warning ? `<div class="warn"><strong>주의</strong><span>${esc(s.warning)}</span></div>` : ''}
</div>
</li>`).join('\n')}
</ol>
${(g.cautions || []).length ? `<aside class="cautions" aria-labelledby="caut-h"><h3 id="caut-h">${ICONS.alert}초보자가 자주 하는 실수</h3><ul>${g.cautions.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></aside>` : ''}
</section>`;

  const gear = gearSection(g, S);
  const pro = proSection(g, quoteUrl);

  const faq = (g.faq || []).length ? `<section id="faq" aria-labelledby="faq-h">
<h2 id="faq-h">자주 묻는 질문</h2>
${g.faq.map((f) => `<details><summary>${esc(f.q)}</summary><div class="faq-a">${readableParas(f.a, 'faq-p')}</div></details>`).join('\n')}
</section>` : '';

  const rel = relatedGuides(g, S, 6);
  const related = `<section class="related" aria-labelledby="rel-h">
<h2 id="rel-h">함께 보면 좋은 가이드</h2>
<ul class="glist">${rel.map((x) => guideCard(x, S)).join('')}</ul>
</section>`;

  const isa = `<aside class="isa" aria-label="이사준비백서 연계">
<p class="isa-kicker">${esc(ISATIPS.name)} · 이사 체크리스트</p>
<p class="isa-title">${esc(phase.name)} 단계에서 같이 챙길 것</p>
<a class="isa-link" href="${esc(isatipsUrl(ret.path, g, g.moving_phase))}" target="_blank" rel="noopener">${esc(ret.title)} →</a>
${isaRel.length ? `<ul class="isa-more">${isaRel.map((s) => `<li><a href="${esc(isatipsUrl('/articles/' + s, g, g.moving_phase))}" target="_blank" rel="noopener">${esc(ISATIPS.titles[s])}</a></li>`).join('')}</ul>` : ''}
</aside>`;

  const sourceList = (g.sources || []).filter((s) => s && s.url && !isYoutubeUrl(s.url));
  const sources = `<section class="sources" aria-labelledby="src-h">
<h2 id="src-h">참고한 자료</h2>
${sourceList.length ? `<ul>${sourceList.map((s) => isQuoteHost(s.url)
    ? `<li><a href="${esc(lpDeep(s.url, 'fix_' + g.slug + '_src'))}" target="_blank" rel="sponsored nofollow noopener" data-aff="quote" data-pos="source">${esc(s.title)}</a> <small>(제휴 링크)</small></li>`
    : `<li><a href="${esc(s.url)}" target="_blank" rel="noopener nofollow">${esc(s.title)}</a></li>`).join('')}</ul>` : ''}
${pc ? `<p class="src-note">업체 비용은 ${esc(pc.source_label)}(${esc(pc.checked)} 확인), 재료비는 흔한 판매가로 계산한 대략값이에요. 지역과 현장 상태에 따라 달라질 수 있어요.</p>` : ''}
${(g.related_keywords || []).length ? `<p class="kw">함께 찾는 말: ${g.related_keywords.map((k) => `<span>${esc(k)}</span>`).join('')}</p>` : ''}
<p class="upd">마지막 업데이트 ${krDate(g._updated)} · 수리핀다 편집팀 · <a href="/about#standards">작성 기준</a> · <a href="/partner?type=correction&amp;guide=${esc(g.slug)}">내용 오류 제보</a></p>
</section>`;

  const heroThumb = guideThumb(g, S);
  const summaryBullets = splitSentences(g.summary || '').slice(0, 4);
  const introLines = (g.intro || []).flatMap((p) => splitSentences(p));

  const body = `<article class="guide" data-slug="${esc(g.slug)}" data-difficulty="${g.difficulty}" data-phase="${esc(g.moving_phase)}">
<div class="wrap narrow">
${crumbsHtml(crumbs)}
<div class="ref-banner" id="ref-banner" hidden><p><strong>${esc(ISATIPS.name)} 체크리스트에서 오셨군요!</strong> ${PHASE_REF_MSG[g.moving_phase] || ''}</p></div>
<header class="g-head">
<p class="g-kicker"><a href="/category/${g.category}">${esc(cat.name)}</a><span>·</span><a href="/phase/${phase.slug}">${esc(phase.name)}</a></p>
<h1>${esc(g.h1)}</h1>
<div class="g-hero">
<div class="g-hero-img"><img src="${esc(heroThumb.src)}" alt="${esc(g.h1)}" width="400" height="300" decoding="async"></div>
<div class="g-hero-sum">
<p class="g-sum-title">30초 핵심 요약</p>
<ul class="g-sum-list">${summaryBullets.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
</div>
</div>
<nav class="g-jump" aria-label="가이드 바로가기">
<a href="#spec-h">${pc ? '비용·난이도' : '난이도·시간'}</a>
<a href="#flow">순서도</a>
<a href="#steps">따라 하기(${totalSteps})</a>
<a href="#gear">준비물</a>
${pc && g.soomgo ? '<a href="#pro">무료 견적</a>' : ''}
</nav>
<p class="g-ad">이 글에는 제휴 링크가 있어요. 링크로 구매하거나 견적을 요청하면 수리핀다가 수수료를 받을 수 있어요. <a href="/about#disclosure">자세히</a></p>
</header>

<section class="spec" aria-labelledby="spec-h">
<h2 id="spec-h" class="sr-only">난이도와 비용 한눈에</h2>
<dl class="spec-grid">
<div><dt>셀프 난이도</dt><dd>${stars5(g.difficulty)} <b class="diff diff-${g.difficulty}">${DIFF_LABEL[g.difficulty]}</b></dd></div>
<div><dt>소요 시간</dt><dd>약 ${minutesLabel(g.estimated_minutes)} <small>처음 기준</small></dd></div>
<div class="span2"><dt>작업 범위</dt><dd>${esc(g.scope)}</dd></div>
</dl>
${pc ? `<table class="cost">
<caption>셀프 vs 업체 비용 비교</caption>
<thead><tr><th scope="col"><span class="sr-only">항목</span></th><th scope="col">직접 하면</th><th scope="col">맡기면</th></tr></thead>
<tbody>
<tr><th scope="row">비용</th><td><strong>약 ${manwon(g.material_cost_est)}</strong><small>재료비</small></td><td><strong>${manwon(pc.min)}~${manwon(pc.max)}</strong><small>${esc(pc.basis)}</small></td></tr>
<tr><th scope="row">공구</th><td>${g.tool_cost_est > 0 ? `없으면 +약 ${manwon(g.tool_cost_est)}` : '거의 필요 없음'}</td><td>업체가 준비</td></tr>
<tr><th scope="row">시간</th><td>약 ${minutesLabel(g.estimated_minutes)}</td><td>방문 일정 조율</td></tr>
</tbody>
</table>` : ''}
${save > 0 && g.difficulty <= 3 ? `<p class="save">공구가 있다면 업체 최저 비용보다 <strong>약 ${manwon(save)}</strong> 덜 들어요.</p>` : ''}
<div class="decide">
<div class="decide-diy"><h3>직접 해도 되는 경우</h3><ul>${(g.diy_ok || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
<div class="decide-pro"><h3>맡기는 게 나은 경우</h3><ul>${(g.call_pro || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
</div>
<div class="cta-row">${cta}</div>
${topGear ? '<p class="cta-sub"><a href="#gear">준비물 전체 목록 먼저 보기 ↓</a></p>' : ''}
</section>

<section class="intro" aria-label="들어가며">
${introLines.map((ln) => `<p class="rd-p">${esc(ln)}</p>`).join('\n')}
</section>

<section id="flow" aria-labelledby="flow-h">
<h2 id="flow-h">한눈에 보는 순서도</h2>
${flowHtml(g)}
</section>

${photo}

${g.slug === 'window-frame-weatherstrip' ? `<section id="clip" aria-labelledby="clip-h">
<h2 id="clip-h">9초 시공 클립으로 먼저 보기</h2>
<figure class="guide-clip">
<video src="/video/window-mohair-clip.mp4" poster="/img/cards/draft.webp" width="540" height="960" controls autoplay muted loop playsinline preload="metadata" aria-label="창가 틈을 찾고 접착 모헤어를 붙인 뒤 창 닫힘을 확인하는 9초 시공 클립"></video>
<figcaption>창가만 춥다면 틈부터 찾고, 홈 없는 틈은 접착 모헤어로 보강한 뒤 창이 닫히는지 확인하세요. 수리핀다 제작 참고 클립(AI 생성 장면 포함)입니다.</figcaption>
</figure>
<p class="clip-cta"><a class="btn btn-buy" href="https://link.coupang.com/a/joCe2WAwvI" rel="${REL_AFF}" target="_blank" data-aff="coupang" data-pos="clip-coupang" data-item="창문 틈새막이 모헤어 문풍지 5M">영상 속 모헤어 문풍지 가격 보기</a></p>
<p class="src-note">이 링크는 쿠팡 파트너스 활동의 일환으로, 구매하시면 일정액의 수수료를 제공받습니다. 끼움형 모헤어는 아래 준비물에서 바닥 폭(6.4mm·6.7mm)을 먼저 확인하세요.</p>
</section>` : ''}

${midBuy}

${steps}

${g.difficulty >= 5 ? pro + gear : gear + pro}

${zipdocBanner('guide-after-pro', { lead: `${esc(g.keyword)}만이 아니라 욕실·주방·바닥까지 함께 손볼 계획이면, 부분 시공을 따로 맡기기보다 인테리어 견적으로 한 번에 비교해 보는 편이 일정과 비용을 잡기 쉬워요.` })}

${localGuideSection(g, S)}

${faq}

${['D-DAY_CLEAN', 'D-7_EMPTY'].includes(g.moving_phase) ? cleanBanner('guide-' + g.slug, pickClean(g.slug), { lead: g.moving_phase === 'D-DAY_CLEAN' ? `${esc(g.keyword)}처럼 입주 청소하는 날 같이 해 두면 좋은 작업이 많아요. 청소는 업체마다 견적 차이가 커서 비교부터 해 보는 게 좋아요.` : `공실일 때 시공을 끝내면 먼지가 남아요. 시공 다음 날 입주청소를 잡아 두면 짐을 두 번 옮기지 않아도 돼요.` }) : ''}

${finalBuy}

${isa}

${guideQaSection(g, S)}

${({ 'bathroom-silicone-redo': '바르는 곰팡이 젤', 'window-frame-weatherstrip': '창문 틈새막이 모헤어 문풍지 5M', 'anti-condensation-paint': '스카치 결로방지 물흡수 테이프 2개', 'knit-lint-remover-guide': '보풀제거기' })[g.slug] ? `<section class="salim-box" aria-label="살림핀다 소개 상품"><h2>살림핀다 소개 상품</h2><p>이 작업과 맞는 ${esc(({ 'bathroom-silicone-redo': '바르는 곰팡이 젤', 'window-frame-weatherstrip': '창문 틈새막이 모헤어 문풍지 5M', 'anti-condensation-paint': '스카치 결로방지 물흡수 테이프 2개', 'knit-lint-remover-guide': '보풀제거기' })[g.slug])}은 <a href="/salim">살림핀다 소개 상품 페이지</a>에서 확인할 수 있어요.</p></section>` : ''}

${related}

${sources}
</div>
</article>
<div class="sticky" id="sticky" hidden>
${topGear ? `<a class="btn btn-buy" href="${esc(topGear.L.short_link)}" rel="${REL_AFF}" target="_blank" data-aff="coupang" data-pos="sticky-coupang" data-item="${esc(topGear.it.name)}">쿠팡 가격 보기</a>` : ''}
${g.soomgo ? `<a class="btn ${g.difficulty < 5 ? 'btn-ghost' : 'btn-pro'}" href="${esc(quoteUrl)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="sticky">무료 견적 비교</a>` : ''}
</div>`;

  return {
    path,
    title,
    description,
    image: `/img/og/${g.slug}.png`,
    type: 'article',
    published: g._published,
    modified: g._updated,
    jsonld: guideGraph(g, { title, description, crumbs }),
    body,
  };
}

function guideIndexScript(S) {
  const idx = S.guides.map((g) => ({ s: g.slug, t: g.h1, k: [g.keyword, ...(g.related_keywords || [])].join(' '), d: g.difficulty, c: S.cats[g.category].name }));
  return `<script id="guide-index" type="application/json">${JSON.stringify(idx).replace(/</g, '\\u003c')}</script>`;
}

// 시공별 아이콘 카드(gajun.kr .cico 형식) — 시공별 링크프라이스 딥링크 직결
function serviceIconCard(s, posPrefix) {
  const url = quoteLink(s.soomgo, `${posPrefix}_${s.key}`);
  const tag = s.badge ? `<em class="${s.badge === '인기' || s.badge === '긴급' ? 'ti' : 'tg'}">${esc(s.badge)}</em>` : '';
  return `<a class="cico" href="${esc(url)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="${esc(posPrefix)}" data-item="${esc(s.fullName)}"><span class="ci"><img src="${esc(s.photo)}" alt="${esc(s.fullName)}" width="64" height="64" loading="lazy" decoding="async">${tag}</span><span class="cn">${esc(s.name)}</span></a>`;
}

// 시공별 견적 카드(카테고리 허브·홈 공용)
function serviceQuoteCard(s, posPrefix) {
  const url = quoteLink(s.soomgo, `${posPrefix}_${s.key}`);
  return `<a class="qcard" href="${esc(url)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="${esc(posPrefix)}" data-item="${esc(s.fullName)}">
<span class="qci"><img src="${esc(s.photo)}" alt="${esc(s.fullName)}" width="120" height="90" loading="lazy" decoding="async"></span>
<span class="qcb">
<strong>${esc(s.fullName)}</strong>
<span class="qcost">업체 평균 ${esc(s.cost)}</span>
<span class="qcta">빠른 무료 견적 받기 →</span>
</span>
</a>`;
}

export function homePage(S) {
  const by = (slugs) => slugs.map((s) => S.bySlug[s]).filter(Boolean);
  const winter = by(WINTER_PINNED);
  const move = by(MOVE_PINNED);
  const easy = S.guides.filter((g) => g.difficulty <= 2).sort((a, b) => a.estimated_minutes - b.estimated_minutes).slice(0, 6);
  const hard = S.guides.filter((g) => g.difficulty >= 4).sort((a, b) => b.difficulty - a.difficulty).slice(0, 6);
  const popularPicks = by([
    'boiler-manifold-air-bleed', 'window-frame-weatherstrip', 'bathroom-silicone-redo',
    'tile-grout-redo', 'basin-faucet-replace', 'led-ceiling-light-replace',
    'gypsum-board-curtain-rod', 'window-screen-mesh-replace', 'digital-door-lock-install', 'clogged-drain',
  ]);

  const title = '수리핀다: 집수리 셀프시공 가이드 (난이도·비용 비교, 준비물 규격)';
  const description = SITE.description;

  // 1) gajun.kr식 상단 비주얼 배너 트랙 (5장)
  const bannerDefs = [
    { href: '#picks', bg: '#fff1e6', small: '규격 맞추고 가격 비교', title: '인기 셀프시공<br>준비물·쿠팡 가격', cta: '가이드별 바로가기 ›', imgs: ['/img/cards/faucet.webp', '/img/cards/electric.webp', '/img/cards/silicone.webp'] },
    { href: '/category/window', bg: '#fff1e6', small: `가이드 ${S.guides.filter((g) => g.category === 'window').length}편`, title: '창호·채광<br>커튼·방충망·문수리', cta: '셀프 vs 업체 보기 ›', imgs: CAT_MEDIA.window.stack },
    { href: '/category/insulation', bg: '#ffeceb', small: `겨울 필수 ${S.guides.filter((g) => g.category === 'insulation').length}편`, title: '단열·방풍·결로<br>외풍·보일러·동파', cta: '겨울 가이드 보기 ›', imgs: CAT_MEDIA.insulation.stack },
    { href: '/category/bathroom', bg: '#e9f8f1', small: `가이드 ${S.guides.filter((g) => g.category === 'bathroom').length}편`, title: '욕실·수전·배관<br>실리콘·줄눈·수전', cta: '난이도별 보기 ›', imgs: CAT_MEDIA.bathroom.stack },
    { href: '/category/electric', bg: '#f1edff', small: `가이드 ${S.guides.filter((g) => g.category === 'electric').length}편`, title: '전기·조명·디지털<br>방등·도어락·가전', cta: '안전 기준 보기 ›', imgs: CAT_MEDIA.electric.stack },
  ];
  const bannerInitial = 2;
  const banners = bannerDefs.map((b, i) => `<a class="bn" href="${b.href}" style="background:${b.bg}"${i >= bannerInitial ? ' data-more-item="home-banner" hidden' : ''}>
<span class="bt"><small>${esc(b.small)}</small><b>${b.title}</b><em>${esc(b.cta)}</em></span>
<span class="bimg">${b.imgs.map((src, j) => `<img src="${src}" alt="" width="${j === 0 ? 112 : 82}" height="${j === 0 ? 112 : 82}" loading="${i < bannerInitial ? 'eager' : 'lazy'}" decoding="async">`).join('')}</span>
</a>`).join('');
  const bannerRest = Math.max(0, bannerDefs.length - bannerInitial);

  // 2) gajun.kr식 시공별 아이콘 카드 그리드 (그룹 탭 포함)
  const svcGroups = [
    { key: 'all', name: '전체 시공', items: SERVICE_CARDS },
    { key: 'window', name: '창호·문', items: SERVICE_CARDS.filter((s) => s.group === 'window') },
    { key: 'insulation', name: '단열·겨울', items: SERVICE_CARDS.filter((s) => s.group === 'insulation') },
    { key: 'bathroom', name: '욕실·배관', items: SERVICE_CARDS.filter((s) => s.group === 'bathroom') },
    { key: 'electric', name: '전기·가전', items: SERVICE_CARDS.filter((s) => s.group === 'electric') },
  ];
  const groupTabs = `<div class="gtabs" role="tablist" data-gt="home-svc">${svcGroups.map((g, i) => `<button type="button" role="tab" data-g="${g.key}"${i === 0 ? ' class="on" aria-selected="true"' : ' aria-selected="false"'}>${esc(g.name)}</button>`).join('')}</div>`;
  const gridPanes = svcGroups.map((g, i) => `<div class="cgrid" data-gp="home-svc" data-g="${g.key}"${i > 0 ? ' hidden' : ''}>${g.items.map((s) => serviceIconCard(s, 'fix_home_ico')).join('')}<a class="cico all" href="/guides"><span class="ci"><b>+</b></span><span class="cn">가이드 전체</span></a></div>`).join('');

  // 3) 인기 셀프시공 픽(.pkgrid .pk) — 4개 기본 노출 + 더보기 토글
  const pickInitial = 4;
  const pickCards = popularPicks.map((g, i) => {
    const th = guideThumb(g, S);
    const refAttr = th.external ? ' referrerpolicy="no-referrer"' : '';
    return `<a class="pk" href="/guide/${g.slug}"${i >= pickInitial ? ' data-more-item="home-picks" hidden' : ''}><span class="pki${th.isPhoto ? ' photo' : ''}"><img src="${esc(th.src)}" alt="${esc(g.h1)}" width="150" height="150" loading="lazy" decoding="async"${refAttr}></span><b>${esc(g.keyword)}</b><span>${g.material_cost_est != null && g.pro_cost ? `셀프 약 ${manwon(g.material_cost_est)} · 업체 ${manwon(g.pro_cost.min)}~` : `약 ${minutesLabel(g.estimated_minutes)} · 준비물 정리`}</span></a>`;
  }).join('');
  const pickRest = Math.max(0, popularPicks.length - pickInitial);

  // 4) 4대 분야 비주얼 이미지 카드(.cat-cards)
  const catCards = Object.entries(S.cats).map(([k, c]) => {
    const m = CAT_MEDIA[k];
    const cnt = S.guides.filter((g) => g.category === k).length;
    return `<li><a class="cat-card" href="/category/${k}">
<span class="cat-img"><img src="${m.photo}" alt="${esc(c.name)}" width="320" height="200" loading="lazy" decoding="async"><span class="cat-cnt">${cnt}개 가이드</span></span>
<span class="cat-body"><strong>${esc(c.name)}</strong><span>${esc(c.desc)}</span></span>
</a></li>`;
  }).join('');

  // 5) 이사 시점별 비주얼 타일(.phase-cards)
  const phaseCards = Object.entries(S.phases).map(([k, p]) => {
    const pm = PHASE_MEDIA[k];
    const cnt = S.guides.filter((g) => g.moving_phase === k).length;
    return `<li><a class="phase-card" href="/phase/${p.slug}" style="background:${pm.bg}">
<span class="phase-body"><small>${esc(pm.tag)} · ${cnt}편</small><strong>${esc(p.name)}</strong><span>${esc(p.desc)}</span></span>
<img src="${pm.photo}" alt="" width="84" height="84" loading="lazy" decoding="async">
</a></li>`;
  }).join('');

  const body = `<div class="ns">
<section class="hero-compact">
<div class="wrap">
<div class="hero-top">
<div>
<p class="hero-kicker">셀프시공 가이드 ${S.guides.length}가지 · 준비물 규격·쿠팡 가격</p>
<h1>집수리, 직접 할까 맡길까?</h1>
<p class="hero-lead">난이도와 셀프 재료비를 비교하고 규격 맞는 준비물을 먼저 확인하세요. 직접 하기 어려우면 무료 견적도 받을 수 있어요.</p>
</div>
<div class="search" role="search">
<label for="q" class="sr-only">가이드 검색</label>
<input id="q" type="search" placeholder="예: 커튼봉, 수전, 뽁뽁이, 도어락, 실리콘" autocomplete="off" aria-describedby="q-help" aria-controls="q-results">
<p id="q-help" class="sr-only">입력하면 아래에 맞는 가이드가 나와요.</p>
<ul id="q-results" class="q-results" aria-live="polite"></ul>
</div>
</div>
</div>
</section>

<section class="banner" aria-label="주요 분야 추천">
<div class="wrap">
<div class="btrack">${banners}</div>
${bannerRest ? `<div class="more-wrap"><button type="button" class="more-btn" data-more-btn="home-banner" data-label="주요 분야 추천 더보기 (+${bannerRest})" data-close="접기" aria-expanded="false">주요 분야 추천 더보기 (+${bannerRest})</button></div>` : ''}
</div>
</section>

<section class="hsec" id="picks" aria-labelledby="pk-h">
<div class="wrap">
<div class="sh"><h2 id="pk-h">지금 많이 찾는 셀프시공 픽</h2><a href="/guides">전체 보기 ›</a></div>
<p class="shs">셀프 재료비와 업체 출장비를 바로 비교할 수 있는 인기 작업 10가지</p>
<div class="pkgrid">${pickCards}</div>
${pickRest ? `<div class="more-wrap"><button type="button" class="more-btn" data-more-btn="home-picks" data-label="인기 셀프시공 더보기 (+${pickRest})" data-close="접기" aria-expanded="false">인기 셀프시공 더보기 (+${pickRest})</button></div>` : ''}
</div>
</section>

<section id="quick-quote" class="hsec" aria-labelledby="qq-h">
<div class="wrap">
<div class="sh"><h2 id="qq-h">시공별 빠른 무료 견적 바로가기</h2><a href="/guides">전체 가이드 ›</a></div>
<p class="shs">우리 동네 업체도 정리해 뒀지만, 여러 곳에 일일이 전화하기보다 <strong>시공 항목을 골라 무료 견적을 빠르게 받아보고 비교해 결정하는 것이 합리적이에요.</strong> 항목을 누르면 해당 시공 견적 페이지로 바로 넘어가요.</p>
${groupTabs}
${gridPanes}
${AD_QUOTE}
</div>
</section>

<section class="hsec" aria-labelledby="ct-h">
<div class="wrap">
<div class="sh"><h2 id="ct-h">분야별 셀프시공 가이드</h2><a href="/guides">전체 50편 ›</a></div>
<ul class="cat-cards">${catCards}</ul>
</div>
</section>

<section class="hsec season" data-season="winter" aria-labelledby="sw-h">
<div class="wrap">
<div class="sh"><h2 id="sw-h">${ICONS.snow}지금은 겨울 대비 시즌</h2><a href="/phase/season-winter">겨울 대비 전체 ›</a></div>
<p class="shs">외풍·결로·동파는 본격적으로 추워지기 전에 손봐 두는 게 좋아요.</p>
<ul class="glist">${winter.map((g) => guideCard(g, S)).join('')}</ul>
</div>
</section>
<section class="hsec season" data-season="move" aria-labelledby="sm-h">
<div class="wrap">
<div class="sh"><h2 id="sm-h">${ICONS.calendar}이사 체크리스트 순서대로</h2><a href="/phase/d-7-empty">이사 전 공실 전체 ›</a></div>
<p class="shs">짐이 들어오기 전에 끝낼 작업과 입주 청소 날 바꿀 부품을 모았어요.</p>
<ul class="glist">${move.map((g) => guideCard(g, S)).join('')}</ul>
</div>
</section>
<script>(function(){var m=new Date(Date.now()+324e5).getUTCMonth()+1,w=m>=10||m<=3,s=document.querySelectorAll('[data-season]');if(s.length>1)s.forEach(function(e){if((e.getAttribute('data-season')==='winter')!==w)e.remove()})})();</script>

<section class="hsec" aria-labelledby="ph-h">
<div class="wrap">
<div class="sh"><h2 id="ph-h">이사 시점별로 보기</h2></div>
<ul class="phase-cards">${phaseCards}</ul>
</div>
</section>

<section class="hsec" aria-labelledby="ez-h">
<div class="wrap">
<div class="sh"><h2 id="ez-h">처음이라면 쉬운 것부터</h2><a href="/guides">전체 보기 ›</a></div>
<p class="shs">난이도 1~2단계, 기본 공구로 하루 안에 끝나는 작업이에요.</p>
<ul class="glist">${easy.map((g) => guideCard(g, S)).join('')}</ul>
</div>
</section>

<section class="hsec" aria-label="입주청소 비교견적"><div class="wrap">${cleanBanner('home', 'cleanmania', { kicker: '이사·입주 앞두고 있다면' })}</div></section>
<section class="band-pro" aria-labelledby="hd-h">
<div class="wrap">
<div class="sh"><h2 id="hd-h">${ICONS.alert}배관·배선·타공은 견적부터 받아 보세요</h2></div>
<p class="shs">직접 하다가 실패하면 비용이 커지는 작업이에요. 각 카드에서 시공별 무료 견적으로 바로 시세를 확인해 보세요.</p>
<ul class="glist">${hard.map((g) => guideCard(g, S, { showQuote: true })).join('')}</ul>
${AD_QUOTE}
</div>
</section>
<section class="hsec" aria-label="인테리어·청소 비교견적"><div class="wrap">${zipdocBanner('home', { variant: 'card' })}</div></section>
${S.local && S.local.pages.length ? `
<section class="band-local" aria-labelledby="lc-h">
<div class="wrap">
<div class="sh"><h2 id="lc-h">${ICONS.user}우리 동네 시공 업체, 리뷰로 골라 보기</h2></div>
<p class="shs">지역별 네이버 플레이스 리뷰를 정리해 뒀어요. <strong>업체가 여러 곳 있을수록 한 곳씩 전화하기보다 무료 견적으로 시세를 먼저 빠르게 받아보고 결정하는 것이 합리적이에요.</strong></p>
<div class="local-home-row">
<ul class="chips">${Object.entries(S.local.cfg.cities).filter(([k]) => S.local.data[k] && Object.keys(S.local.data[k]).length).map(([k, c]) => `<li><a href="/local/${k}">${esc(c.name)} 업체 ${Object.keys(S.local.data[k]).length}개 분야 보기</a></li>`).join('')}</ul>
<a class="btn btn-pro btn-sm" href="${esc(quoteLink('집-수리', 'fix_home_local'))}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="home-local">시공 무료 견적 빠르게 받기 →</a>
</div>
</div>
</section>` : ''}

<section class="band-partner" aria-labelledby="pt-h">
<div class="wrap band-partner-in">
<div>
<h2 id="pt-h">공구·자재 브랜드, 시공 업체와 함께해요</h2>
<p>셀프시공을 찾는 독자에게 제품과 서비스를 소개하고 싶다면 제휴를 문의해 주세요. 광고 표시는 분명하게, 가이드의 안전 기준은 그대로 지켜요.</p>
</div>
<a class="btn btn-buy btn-lg" href="/partner">제휴·광고 문의하기</a>
</div>
</section>

<section class="hsec" aria-labelledby="st-h">
<div class="wrap">
<div class="sh"><h2 id="st-h">수리핀다 가이드는 이렇게 만들어요</h2><a href="/about#standards">작성 기준 ›</a></div>
<ul class="std">
<li><strong>사진과 순서도로 확인</strong><span>작업 사진과 단계별 순서도를 함께 보여 줘요.</span></li>
<li><strong>업체 비용은 출처와 날짜</strong><span>공개된 견적 가격을 확인한 날짜와 함께 적어요.</span></li>
<li><strong>위험한 셀프는 말려요</strong><span>전기 회로 증설처럼 자격이 필요한 작업은 난이도 5로 표시하고 맡기기를 권해요.</span></li>
</ul>
</div>
</section>
</div>
${guideIndexScript(S)}`;
  return { path: '/', title, description, jsonld: homeGraph(), body, bodyClass: 'home' };
}

function mostCommon(arr) {
  const m = new Map();
  arr.forEach((x) => m.set(x, (m.get(x) || 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
}

export function categoryPage(key, S) {
  const c = S.cats[key];
  const meta = CATEGORY_META[key];
  const cm = CAT_MEDIA[key];
  const list = S.guides.filter((g) => g.category === key).sort((a, b) => a.difficulty - b.difficulty || a.estimated_minutes - b.estimated_minutes);
  const path = `/category/${key}`;
  const title = `${c.name} 셀프시공 가이드 ${list.length}가지: 난이도·비용 비교 | 수리핀다`;
  const description = `${c.desc}. ${list.length}가지 작업을 난이도 순으로 정리하고, 셀프 재료비와 업체 비용을 비교했어요.`;
  const crumbs = [{ name: '홈', path: '/' }, { name: c.name, path }];
  const quote = quoteLink(mostCommon(list.map((g) => g.soomgo)), 'fix_cat_' + key);
  const svcs = servicesForCategory(key);
  const groups = [[1, 2, '쉬움: 기본 공구로 하루 안에'], [3, 3, '보통: 측정·차단·호환 확인이 필요해요'], [4, 5, '어려움: 견적부터 받아 보세요']];

  const ctabs = `<nav class="ctabs" aria-label="분야 이동">${Object.entries(S.cats).map(([k, x]) => `<a href="/category/${k}"${k === key ? ' class="on" aria-current="page"' : ''}>${esc(x.name)}</a>`).join('')}<a href="/guides">전체 ${S.guides.length}편</a></nav>`;

  const body = `<div class="ns"><div class="wrap">
${crumbsHtml(crumbs)}
<header class="chead">
<div>
<small>수리핀다 분야 허브 · ${list.length}개 가이드</small>
<h1>${esc(c.name)} 셀프시공 가이드</h1>
<p>${esc(meta.intro)}</p>
</div>
<div class="chimg">${cm.stack.map((src) => `<img src="${src}" alt="" width="68" height="68" decoding="async">`).join('')}</div>
</header>
${ctabs}

${groups.map(([lo, hi, label]) => {
    const gs = list.filter((g) => g.difficulty >= lo && g.difficulty <= hi);
    return gs.length ? `<section class="hsec group"><div class="sh"><h2>${label} <small>${gs.length}</small></h2></div><ul class="glist">${gs.map((g) => guideCard(g, S, { showCat: false, showQuote: lo >= 4 })).join('')}</ul></section>` : '';
  }).join('\n')}
${svcs.length ? `<section class="hsec" aria-labelledby="cat-q-h">
<div class="sh"><h2 id="cat-q-h">${esc(c.name)} 시공별 빠른 무료 견적</h2></div>
<p class="shs">지역 업체를 일일이 찾아 연락할 수도 있지만, <strong>필요한 시공 항목을 골라 여러 업체의 견적을 빠르게 받아보고 결정하는 것이 합리적이에요.</strong></p>
<div class="qgrid">${svcs.map((s) => serviceQuoteCard(s, `fix_cat_${key}`)).join('')}</div>
${AD_QUOTE}
</section>` : ''}

${svcs.length ? `<aside class="cat-pro">
<p><strong>직접 하기 어렵다면</strong> ${esc(c.name)} 작업은 한 번에 여러 업체 견적을 빠르게 받아보고 비교해 결정하는 것이 합리적이에요.</p>
<a class="btn btn-pro" href="${esc(quote)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="category">전문가 무료 견적 비교하기</a>
<p class="disc">외부 견적 비교 서비스로 이동해요. 이 링크로 요청하면 수리핀다가 제휴 수수료를 받을 수 있어요.</p>
</aside>` : ''}
${zipdocBanner('category-' + key, { variant: 'card' })}
<nav class="other" aria-label="다른 분야"><h2>다른 분야·시점</h2><ul class="chips">${Object.entries(S.cats).filter(([k]) => k !== key).map(([k, x]) => `<li><a href="/category/${k}">${esc(x.name)}</a></li>`).join('')}${Object.values(S.phases).map((p) => `<li><a href="/phase/${p.slug}">${esc(p.name)}</a></li>`).join('')}</ul></nav>
</div></div>`;
  return { path, title, description, jsonld: listGraph({ path, title, description, crumbs, guides: list }), body };
}

export function phasePage(key, S) {
  const p = S.phases[key];
  const pm = PHASE_MEDIA[key];
  const list = S.guides.filter((g) => g.moving_phase === key).sort((a, b) => a.difficulty - b.difficulty || a.estimated_minutes - b.estimated_minutes);
  const path = `/phase/${p.slug}`;
  const title = `${p.name}에 할 셀프시공 ${list.length}가지: 순서·비용 정리 | 수리핀다`;
  const description = `${p.desc}. ${list.length}가지를 쉬운 순서로 모으고 셀프 재료비와 업체 비용을 비교했어요.`;
  const crumbs = [{ name: '홈', path: '/' }, { name: p.name, path }];
  const ret = ISATIPS.phaseReturn[key];
  const isaHref = `${ISATIPS.url}${ret.path}?${new URLSearchParams({ highlight: key, utm_source: 'fix.pinda.kr', utm_medium: 'referral', utm_campaign: 'phase' })}`;
  const quote = quoteLink(mostCommon(list.map((g) => g.soomgo)), 'fix_phase_' + p.slug);
  const ctabs = `<nav class="ctabs" aria-label="이사 시점 이동">${Object.entries(S.phases).map(([k, x]) => `<a href="/phase/${x.slug}"${k === key ? ' class="on" aria-current="page"' : ''}>${esc(x.name)}</a>`).join('')}</nav>`;

  const body = `<div class="ns"><div class="wrap">
${crumbsHtml(crumbs)}
<header class="chead">
<div>
<small>${esc(pm.tag)} · ${list.length}개 가이드</small>
<h1>${esc(p.name)}: 이때 끝내면 좋은 셀프시공</h1>
<p>${esc(p.desc)}. 쉬운 작업부터 순서대로 정리했어요.</p>
</div>
<div class="chimg"><img src="${pm.photo}" alt="" width="68" height="68" decoding="async"></div>
</header>
${ctabs}
<ol class="glist">${list.map((g) => guideCard(g, S, { showQuote: g.difficulty >= 4 })).join('')}</ol>
<aside class="cat-pro">
<p><strong>일정이 빠듯하다면</strong> 직접 시공과 업체 시공을 섞는 편이 빨라요. 필요한 항목만 빠르게 무료 견적을 받아보고 결정해 보세요.</p>
<a class="btn btn-pro" href="${esc(quote)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="phase">${esc(p.name)} 시공 무료 견적 받기</a>
<p class="disc">외부 견적 비교 서비스로 이동해요. 이 링크로 요청하면 수리핀다가 제휴 수수료를 받을 수 있어요.</p>
</aside>
${p.slug === 'd-day-clean' ? cleanBanner('phase-' + p.slug, 'cleandays', { variant: 'wide', kicker: '입주 청소하는 날을 잡았다면', lead: '부품 교체는 직접 하고, 집 전체 청소는 업체 견적을 비교해 맡기면 하루에 끝낼 수 있어요.' }) : zipdocBanner('phase-' + p.slug, { lead: p.slug === 'd-7-empty' ? '짐이 들어오기 전 공실일 때가 인테리어 공사하기 가장 좋은 시기예요. 범위가 크면 견적부터 비교해 보세요.' : '' })}
${p.slug === 'd-7-empty' ? cleanBanner('phase-' + p.slug, 'cleanmania', { lead: '공사가 끝나면 입주청소로 먼지를 정리해야 해요. 시공 일정에 맞춰 청소 견적도 미리 받아 두세요.' }) : ''}
<aside class="isa"><p class="isa-kicker">${esc(ISATIPS.name)} · 이사 체크리스트</p><p class="isa-title">이사 일정 전체는 체크리스트로 챙기세요</p><a class="isa-link" href="${esc(isaHref)}" target="_blank" rel="noopener">${esc(ret.title)} →</a></aside>
<nav class="other" aria-label="다른 시점"><h2>다른 시점·분야</h2><ul class="chips">${Object.entries(S.phases).filter(([k]) => k !== key).map(([, x]) => `<li><a href="/phase/${x.slug}">${esc(x.name)}</a></li>`).join('')}${Object.entries(S.cats).map(([k, x]) => `<li><a href="/category/${k}">${esc(x.name)}</a></li>`).join('')}</ul></nav>
</div></div>`;
  return { path, title, description, jsonld: listGraph({ path, title, description, crumbs, guides: list }), body };
}

export function allGuidesPage(S) {
  const path = '/guides';
  const title = `셀프시공 가이드 전체 ${S.guides.length}가지 | 수리핀다`;
  const description = `수리핀다의 셀프시공 가이드 ${S.guides.length}가지를 분야별로 모았어요. 난이도, 소요 시간, 셀프 재료비와 업체 비용을 한눈에 비교하세요.`;
  const crumbs = [{ name: '홈', path: '/' }, { name: '전체 가이드', path }];
  const ctabs = `<nav class="ctabs" aria-label="분야 바로가기">${Object.entries(S.cats).map(([k, c]) => `<a href="#cat-${k}">${esc(c.name)}</a>`).join('')}</nav>`;
  const body = `<div class="ns"><div class="wrap">
${crumbsHtml(crumbs)}
<header class="chead">
<div>
<small>수리핀다 전체 카탈로그</small>
<h1>셀프시공 가이드 전체 ${S.guides.length}가지</h1>
<p>분야별로 난이도가 쉬운 순서예요. 썸네일 카드에서 셀프 재료비와 업체 비용을 바로 비교하세요.</p>
</div>
<div class="chimg"><img src="/img/cards/screen.webp" alt="" width="68" height="68"><img src="/img/cards/faucet.webp" alt="" width="68" height="68"><img src="/img/cards/electric.webp" alt="" width="68" height="68"></div>
</header>
${ctabs}
${Object.entries(S.cats).map(([k, c]) => {
    const gs = S.guides.filter((g) => g.category === k).sort((a, b) => a.difficulty - b.difficulty || a.estimated_minutes - b.estimated_minutes);
    return `<section id="cat-${k}" class="hsec group"><div class="sh"><h2><a href="/category/${k}">${esc(c.name)}</a> <small>${gs.length}</small></h2><a href="/category/${k}">분야 허브 ›</a></div>
<ul class="glist">${gs.map((g) => guideCard(g, S, { showCat: false, showQuote: g.difficulty >= 4 })).join('')}</ul></section>`;
  }).join('\n')}
${AD_QUOTE}
</div></div>`;
  return { path, title, description, jsonld: listGraph({ path, title, description, crumbs, guides: S.guides }), body };
}

export function partnerPage() {
  const path = '/partner';
  const title = '제휴·광고 문의 | 수리핀다';
  const description = '수리핀다와 제품 소개, 시공 업체 제휴, 콘텐츠 협업, 배너 광고를 함께할 파트너를 찾아요. 문의를 남기면 이메일로 답장드려요.';
  const crumbs = [{ name: '홈', path: '/' }, { name: '제휴·광고 문의', path }];
  const body = `<div class="wrap narrow">
${crumbsHtml(crumbs)}
<header class="list-head"><h1>제휴·광고 문의</h1><p>집수리·인테리어를 직접 하려는 독자에게 제품과 서비스를 소개하고 싶다면 문의를 남겨 주세요. 확인 후 이메일로 답장드려요.</p></header>
<div class="partner-sent" id="partner-sent" hidden><strong>문의가 접수됐어요.</strong> 확인 후 남겨 주신 이메일로 답장드릴게요.</div>

<section class="p-who" aria-labelledby="pw-h">
<h2 id="pw-h">수리핀다를 읽는 사람</h2>
<ul class="std">
<li><strong>검색으로 들어오는 실수요 독자</strong><span>“석고보드 커튼봉 설치”, “세면대 수전 교체”처럼 지금 할 작업을 검색해서 들어와요.</span></li>
<li><strong>이사 전후 30~60대</strong><span>이사 전 공실, 입주 청소 날, 입주 후 생활, 겨울 대비처럼 시점에 맞춰 가이드를 봐요.</span></li>
<li><strong>살지, 맡길지 정하는 단계</strong><span>모든 가이드가 준비물 규격과 업체 비용을 함께 보여 줘서 구매·견적 직전의 독자가 많아요.</span></li>
</ul>
</section>

<section class="p-ways" aria-labelledby="pways-h">
<h2 id="pways-h">이런 제휴를 해요</h2>
<ul class="tiles tiles-2">
<li><div class="tile"><strong>제품 소개</strong><span>공구·자재·생활용품을 가이드 준비물 블록과 사용법 단계에 규격과 함께 소개해요.</span></div></li>
<li><div class="tile"><strong>시공·수리 업체 제휴</strong><span>난이도가 높은 작업 가이드에서 지역·분야별 견적 연결을 함께 설계해요.</span></div></li>
<li><div class="tile"><strong>콘텐츠 협업</strong><span>제품 설치법, 시공 순서도, 단계별 정리 같은 가이드를 함께 만들어요.</span></div></li>
<li><div class="tile"><strong>배너·스폰서</strong><span>분야(창호·단열·욕실·전기)나 이사 시점 허브에 스폰서 영역을 열어요.</span></div></li>
</ul>
<p class="note">광고·협찬 콘텐츠에는 표시를 분명히 달아요. 확인되지 않은 효과나 후기는 쓰지 않고, 전기·수도 안전 기준은 광고와 관계없이 그대로 유지해요.</p>
</section>

<section class="p-form" aria-labelledby="pf-h">
<h2 id="pf-h">문의 남기기</h2>
<form id="partner-form" class="form" method="post" action="/api/partner" novalidate>
<input type="hidden" name="t" value="">
<input type="hidden" name="guide" value="">
<div class="hp" aria-hidden="true"><label>웹사이트<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
<div class="f-row">
<label for="f-type">문의 유형 <span class="req">필수</span></label>
<select id="f-type" name="type" required>
<option value="product">제품 소개·협찬</option>
<option value="installer">시공·수리 업체 제휴</option>
<option value="content">콘텐츠 협업</option>
<option value="banner">배너·스폰서 광고</option>
<option value="correction">가이드 내용 오류 제보</option>
<option value="etc">기타</option>
</select>
</div>
<div class="f-row f-2">
<div><label for="f-company">회사·브랜드</label><input id="f-company" name="company" type="text" maxlength="80" autocomplete="organization"></div>
<div><label for="f-name">담당자 이름 <span class="req">필수</span></label><input id="f-name" name="name" type="text" maxlength="60" required autocomplete="name"></div>
</div>
<div class="f-row f-2">
<div><label for="f-email">이메일 <span class="req">필수</span></label><input id="f-email" name="email" type="email" maxlength="120" required autocomplete="email" inputmode="email"></div>
<div><label for="f-phone">전화번호</label><input id="f-phone" name="phone" type="tel" maxlength="30" autocomplete="tel" inputmode="tel"></div>
</div>
<div class="f-row"><label for="f-url">회사·제품 링크</label><input id="f-url" name="url" type="url" maxlength="300" placeholder="https://"></div>
<div class="f-row"><label for="f-msg">문의 내용 <span class="req">필수</span></label><textarea id="f-msg" name="message" rows="7" maxlength="3000" required placeholder="제휴하고 싶은 제품·서비스, 원하는 방식, 예산이나 일정이 있다면 적어 주세요."></textarea></div>
<div class="f-row f-agree">
<p class="agree-box">수집 항목: 이름, 이메일, 회사·브랜드, 전화번호(선택), 링크(선택), 문의 내용<br>이용 목적: 제휴·광고 문의 확인과 답변<br>보유 기간: 답변 완료 후 1년, 요청하면 바로 파기<br>동의하지 않을 수 있지만, 동의하지 않으면 문의를 받을 수 없어요.</p>
<label class="check"><input type="checkbox" name="agree" value="1" required> 개인정보 수집·이용에 동의해요 <span class="req">필수</span></label>
</div>
<p class="f-msg" id="f-status" role="status" aria-live="polite"></p>
<button class="btn btn-buy btn-lg" type="submit">문의 보내기</button>
</form>
<p class="note">자세한 처리 방법은 <a href="/privacy">개인정보처리방침</a>에서 볼 수 있어요.</p>
</section>
</div>`;
  return { path, title, description, jsonld: simpleGraph({ path, title, description, crumbs, type: 'ContactPage' }), body };
}

export function aboutPage(S) {
  const path = '/about';
  const title = '수리핀다 소개와 가이드 작성 기준 | 수리핀다';
  const description = '수리핀다는 집수리 셀프시공을 난이도·비용·안전 기준으로 정리하는 가이드예요. 사진·순서도 확인, 업체 비용 출처, 제휴 고지 원칙을 공개합니다.';
  const crumbs = [{ name: '홈', path: '/' }, { name: '소개·작성 기준', path }];
  const body = `<div class="wrap narrow prose">
${crumbsHtml(crumbs)}
<h1>수리핀다 소개</h1>
<p>수리핀다는 “이거 직접 해도 될까?”라는 질문에 숫자로 답하는 집수리 셀프시공 가이드예요. 가이드마다 셀프 난이도, 처음 하는 사람 기준 시간, 셀프 재료비와 업체 비용을 맨 위에 보여 드리고, 직접 한다면 필요한 작업 사진과 순서도, 규격 맞는 준비물을 한 페이지에 모읍니다.</p>
<p>지금은 창호·채광, 단열·방풍·결로, 욕실·수전·배관, 전기·조명·디지털 네 분야에서 ${S.guides.length}가지 작업을 다뤄요. 이사 전 공실, 입주 청소 날, 입주 후 생활, 겨울 대비처럼 이사 시점별로도 모아 볼 수 있어요.</p>

<h2 id="standards">가이드 작성 기준</h2>
<ol>
<li><strong>사진과 순서도로 보여 줘요.</strong> 작업 사진과 단계별 순서도를 함께 넣어, 시작 전에 전체 흐름을 확인할 수 있게 해요.</li>
<li><strong>업체 비용은 출처와 확인 날짜를 남겨요.</strong> 전문가 견적 플랫폼의 공개 가격 등 확인 가능한 자료를 범위로 적고, 출장비 포함 여부와 기준을 함께 표시해요.</li>
<li><strong>재료비는 대략값이에요.</strong> 흔히 팔리는 가격으로 작업 범위만큼 계산해 천 원 단위로 반올림해요. 공구값은 따로 표시해요.</li>
<li><strong>규격과 안전 수치는 근거가 있을 때만 단정해요.</strong> 집마다 다른 부분은 “보통”, “대부분”처럼 범위로 써요.</li>
<li><strong>전기와 물은 안전 단계를 빼지 않아요.</strong> 전기 작업은 차단기 내림과 검전기 확인을, 물 작업은 밸브 잠금과 누수 점검을 꼭 넣어요. 새 회로·차단기 증설처럼 전기공사에 해당하는 일은 전기공사업 등록 업체에 맡기도록 안내해요. 가스 작업은 다루지 않아요.</li>
<li><strong>겪은 척하지 않아요.</strong> 자료에서 확인한 내용을 정리하고, 다른 사이트 문장을 그대로 옮기지 않아요.</li>
</ol>

<h2 id="difficulty">난이도 기준</h2>
<table class="gtable"><thead><tr><th scope="col">난이도</th><th scope="col">기준</th><th scope="col">예</th></tr></thead><tbody>
<tr><td>${stars5(1, 'stars stars-s')}</td><td>공구가 거의 없어도 되고, 실패해도 되돌리기 쉬워요</td><td>샤워기, 변기 커버</td></tr>
<tr><td>${stars5(2, 'stars stars-s')}</td><td>전동드릴 같은 기본 공구로 처음이어도 할 수 있어요</td><td>커튼봉, 블라인드, 뽁뽁이</td></tr>
<tr><td>${stars5(3, 'stars stars-s')}</td><td>정확한 측정, 부품 호환, 물·전기 차단이 필요해요</td><td>수전, 도어락, 방등</td></tr>
<tr><td>${stars5(4, 'stars stars-s')}</td><td>배관·배선·타공이 들어가 실패하면 누수·안전 위험이 있어요</td><td>펜던트 직결, 식기세척기 타공</td></tr>
<tr><td>${stars5(5, 'stars stars-s')}</td><td>자격이나 전용 장비가 필요해 셀프를 권하지 않아요</td><td>인덕션 전용 회로·차단기</td></tr>
</tbody></table>

<h2 id="disclosure">광고·제휴 고지</h2>
<p>수리핀다는 광고와 제휴 수수료로 운영돼요.</p>
<ul>
<li>준비물 블록의 쿠팡 링크: 이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</li>
<li>“전문가 무료 견적” 버튼: 제휴 네트워크(링크프라이스)를 거쳐 외부 견적 비교 서비스로 연결되고, 견적 요청이 이뤄지면 수리핀다가 수수료를 받을 수 있어요.</li>
<li>‘광고’ 표시가 있는 인테리어·청소 견적 배너(집닥, 클린데이즈, 청소매니아): 텐핑 소문내기 활동으로, 배너를 통해 상담을 신청하면 수리핀다가 광고업체로부터 경제적 대가를 받아요.</li>
<li>상품은 본문 규격에 맞는지, 리뷰 수와 평점이 충분한지를 보고 예시로 골라요. 같은 규격이면 다른 제품을 써도 괜찮아요. 수수료는 독자가 내는 가격에 더해지지 않아요.</li>
</ul>

<h2 id="operator">운영 정보</h2>
<ul>
<li>운영: ${SITE.operator.name} (사업자등록번호 ${SITE.operator.bizNo})</li>
<li>문의: <a href="/partner">제휴·광고 문의 양식</a> 또는 ${SITE.operator.email.replace('@', '&#64;')}</li>
<li>내용이 틀렸거나 바뀐 정보가 있다면 <a href="/partner?type=correction">오류 제보</a>로 알려 주세요. 확인 후 고쳐요.</li>
</ul>
</div>`;
  return { path, title, description, jsonld: simpleGraph({ path, title, description, crumbs, type: 'AboutPage' }), body };
}

export function privacyPage() {
  const path = '/privacy';
  const title = '개인정보처리방침 | 수리핀다';
  const description = '수리핀다(fix.pinda.kr)의 개인정보 수집 항목, 이용 목적, 보유 기간, 처리 위탁과 분석 도구 사용에 대한 안내입니다.';
  const crumbs = [{ name: '홈', path: '/' }, { name: '개인정보처리방침', path }];
  const body = `<div class="wrap narrow prose">
${crumbsHtml(crumbs)}
<h1>개인정보처리방침</h1>
<p>${SITE.operator.name}(이하 “운영자”)는 수리핀다(fix.pinda.kr) 이용자의 개인정보를 「개인정보 보호법」에 따라 처리합니다. 이 방침은 2026년 12월 11일부터 적용합니다.</p>
<h2>1. 수집하는 항목과 목적</h2>
<ul>
<li><strong>제휴·광고 문의</strong>: 이름, 이메일, 회사·브랜드, 전화번호(선택), 링크(선택), 문의 내용. 문의 확인과 답변에만 씁니다.</li>
<li><strong>자동 수집 정보</strong>: 방문 기록, 기기·브라우저 정보, 쿠키. 방문 통계와 사이트 개선에 씁니다. 부정 접수를 막기 위해 IP 주소는 되돌릴 수 없는 값(해시)으로 바꿔 짧게 보관합니다.</li>
</ul>
<h2>2. 보유 기간</h2>
<p>문의 내용은 답변을 마친 뒤 1년 동안 보관하고 지체 없이 파기합니다. 이용자가 삭제를 요청하면 바로 파기합니다. 법령에 따로 정한 기간이 있으면 그 기간을 따릅니다.</p>
<h2>3. 제3자 제공</h2>
<p>운영자는 이용자의 동의나 법령상 근거 없이 개인정보를 제3자에게 제공하지 않습니다.</p>
<h2>4. 처리 위탁과 국외 이전</h2>
<ul>
<li>Cloudflare, Inc.(미국): 사이트 호스팅, 문의 내용 저장과 알림 메일 전송. 문의 접수 시 암호화된 연결로 전송되어 보유 기간 동안 보관됩니다.</li>
<li>Google LLC(미국, Google Analytics 4), Microsoft Corporation(미국, Clarity): 방문 통계 분석. 각 서비스의 쿠키 설정이나 브라우저 설정으로 수집을 거부할 수 있습니다.</li>
</ul>
<h2>5. 제휴 링크와 쿠키</h2>
<p>쿠팡, 제휴 네트워크(링크프라이스) 링크를 누르면 해당 사이트가 정한 방식으로 쿠키가 저장될 수 있습니다. 이 정보는 각 사이트의 개인정보처리방침에 따라 처리됩니다.</p>
<h2>6. 이용자의 권리</h2>
<p>이용자는 언제든 자신의 개인정보 열람, 정정, 삭제, 처리 정지를 요청할 수 있습니다. ${SITE.operator.email.replace('@', '&#64;')}로 요청하면 지체 없이 처리합니다.</p>
<h2>7. 안전성 확보 조치</h2>
<p>문의 데이터는 접근 권한이 있는 운영자만 볼 수 있도록 인증을 걸고, 전송 구간은 HTTPS로 암호화합니다.</p>
<h2>8. 개인정보 보호책임자</h2>
<p>${SITE.operator.name} 운영팀 · ${SITE.operator.email.replace('@', '&#64;')}</p>
<p>개인정보 침해 신고·상담: 개인정보침해신고센터(privacy.kisa.or.kr, 국번 없이 118), 개인정보분쟁조정위원회(www.kopico.go.kr, 1833-6972)</p>
</div>`;
  return { path, title, description, jsonld: simpleGraph({ path, title, description, crumbs }), body, noindex: false };
}

export function notFoundPage(S) {
  const pick = S.guides.filter((g) => g.difficulty <= 2).slice(0, 6);
  const body = `<div class="wrap narrow">
<header class="list-head"><h1>페이지를 찾을 수 없어요</h1><p>주소가 바뀌었거나 없는 페이지예요. 찾는 작업을 검색해 보세요.</p></header>
<div class="search" role="search"><label for="q" class="sr-only">가이드 검색</label><input id="q" type="search" placeholder="예: 커튼봉, 수전, 뽁뽁이" autocomplete="off" aria-controls="q-results"><ul id="q-results" class="q-results" aria-live="polite"></ul></div>
<p><a class="btn btn-buy" href="/">홈으로</a> <a class="btn btn-ghost" href="/guides">전체 가이드</a></p>
<h2>많이 보는 쉬운 가이드</h2>
<ul class="glist">${pick.map((g) => guideCard(g, S)).join('')}</ul>
</div>${guideIndexScript(S)}`;
  return { path: '/404', title: '페이지를 찾을 수 없어요 | 수리핀다', description: '요청하신 페이지를 찾을 수 없어요.', noindex: true, body };
}
