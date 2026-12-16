// 지역별 시공 업체 추천(네이버 플레이스 공개 리뷰 정리): 가이드 하단 블록, /local/{city}, /local/{city}/{service}
import { quoteLink } from './config.mjs';
import { zipdocBanner, cleanBanner, pickClean } from './zipdoc.mjs';
import { esc, krDate } from './util.mjs';
import { ICONS } from './layout.mjs';
import { simpleGraph } from './schema.mjs';
import { guideCard, crumbsHtml } from './pages.mjs';
import { SERVICE_MEDIA_BY_LOCAL } from './media.mjs';

const REL_AFF = 'sponsored nofollow noopener';
const num = (n) => Number(n || 0).toLocaleString('ko-KR');

// S.local = { cfg, data: { [city]: { [service]: json } }, byGuide: { [slug]: serviceKey } }
export function localIndex(cfg, data) {
  const byGuide = {};
  for (const [k, s] of Object.entries(cfg.services)) for (const g of s.guides) byGuide[g] = k;
  const pages = [];
  for (const [city, svcs] of Object.entries(data)) for (const svc of Object.keys(svcs)) pages.push({ city, svc });
  return { cfg, data, byGuide, pages };
}

const cityHas = (L, city) => Object.keys(L.data[city] || {}).length > 0;

// 가이드 페이지 하단 블록(견적·준비물 아래)
export function localGuideSection(g, S) {
  const L = S.local;
  if (!L) return '';
  const svcKey = L.byGuide[g.slug];
  if (!svcKey) return '';
  const svc = L.cfg.services[svcKey];
  const imgSrc = SERVICE_MEDIA_BY_LOCAL[svcKey] || '/img/cards/faucet.webp';
  const rows = Object.entries(L.cfg.cities).filter(([c]) => L.data[c] && L.data[c][svcKey]).map(([c, city]) => {
    const d = L.data[c][svcKey];
    const names = d.businesses.slice(0, 3).map((b) => b.name);
    return `<li><a class="local-city-card" href="/local/${c}/${svcKey}">
<img src="${imgSrc}" alt="${esc(city.name)} ${esc(svc.name)}" width="72" height="72" loading="lazy" decoding="async">
<div><strong>${esc(city.name)} ${esc(svc.name)} 업체 ${d.businesses.length}곳</strong><small>${esc(names.join(' · '))}</small></div>
</a></li>`;
  });
  if (!rows.length) return '';
  const soon = Object.entries(L.cfg.cities).filter(([c]) => !(L.data[c] && L.data[c][svcKey])).map(([, x]) => x.name);
  const directQuote = quoteLink(g.soomgo, `fix_${g.slug}_local`);
  return `<section id="local" class="local" aria-labelledby="local-h">
<h2 id="local-h">${ICONS.user}우리 동네 ${esc(svc.name)} 업체</h2>
<p>직접 업체를 골라 부르고 싶다면 지역별 네이버 플레이스 리뷰를 정리한 목록을 볼 수 있어요(광고 아님). 다만 <strong>업체가 여러 곳 있을수록 한 곳씩 전화해 물어보기보다, 먼저 무료 견적을 빠르게 받아보고 비교해 결정하는 것이 합리적이에요.</strong></p>
<div class="local-quick-bar">
<a class="btn btn-pro btn-sm" href="${esc(directQuote)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="guide-local">${esc(g.keyword)} 무료 견적 빠르게 받기 →</a>
<span class="disc">외부 견적 비교 서비스의 해당 시공 페이지로 이동하며, 요청 시 수리핀다가 제휴 수수료를 받을 수 있어요.</span>
</div>
<ul class="local-cities">${rows.join('')}</ul>
${soon.length ? `<p class="local-soon">${esc(soon.join('·'))}은 차례로 정리하고 있어요.</p>` : ''}
</section>`;
}

function bizCard(b, i, d) {
  const kw = (b.review_keywords || []).slice(0, 3);
  return `<li class="biz" id="biz-${i + 1}">
<div class="biz-head"><span class="biz-no">${i + 1}</span><div><h3>${esc(b.name)}</h3><p class="biz-meta">${esc(b.area || '')}${b.naver_category ? ` · ${esc(b.naver_category)}` : ''}</p></div></div>
<p class="biz-count">방문자 리뷰 <b>${num(b.visitor_reviews)}</b>${b.blog_reviews ? ` · 블로그 리뷰 <b>${num(b.blog_reviews)}</b>` : ''}<small>${esc(krDate(d.checked_at))} 기준</small></p>
${kw.length ? `<ul class="biz-kw">${kw.map((k) => `<li>${esc(k.label)}${k.count ? ` <b>${num(k.count)}</b>` : ''}</li>`).join('')}</ul>` : ''}
<p class="biz-sum">${esc(b.summary)}</p>
<div class="biz-pros">
<div><h4>리뷰에서 좋았던 점</h4><ul>${(b.good || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
${(b.watch || []).length ? `<div><h4>알아둘 점</h4><ul>${b.watch.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
</div>
${(b.services || []).length ? `<p class="biz-svc">리뷰에 나온 작업: ${b.services.map((x) => `<span>${esc(x)}</span>`).join('')}</p>` : ''}
<a class="btn btn-ghost biz-link" href="${esc(b.place_url)}" target="_blank" rel="nofollow noopener" data-local="${esc(b.place_id || '')}">네이버 플레이스에서 리뷰·연락처 보기</a>
</li>`;
}

export function localServicePage(city, svcKey, S) {
  const L = S.local;
  const c = L.cfg.cities[city];
  const svc = L.cfg.services[svcKey];
  const d = L.data[city][svcKey];
  const n = d.businesses.length;
  const imgSrc = SERVICE_MEDIA_BY_LOCAL[svcKey] || '/img/cards/faucet.webp';
  const path = `/local/${city}/${svcKey}`;
  const title = `${c.name} ${svc.name} 업체 ${n}곳, 네이버 리뷰로 본 장단점 | 수리핀다`;
  const description = `${c.full}에서 리뷰가 많은 ${svc.name} 업체 ${n}곳의 네이버 플레이스 리뷰를 읽고 좋았던 점과 알아둘 점을 정리했어요(${d.checked_at} 기준). 직접 할 수 있는 작업은 셀프 가이드도 함께 보세요.`;
  const crumbs = [{ name: '홈', path: '/' }, { name: `${c.name} 업체`, path: `/local/${city}` }, { name: svc.name, path }];
  const guides = svc.guides.map((s) => S.bySlug[s]).filter(Boolean);
  const quoteTop = quoteLink(svc.soomgo, `fix_local_${city}_${svcKey}_top`);
  const quoteBot = quoteLink(svc.soomgo, `fix_local_${city}_${svcKey}`);
  const others = Object.keys(L.data[city]).filter((k) => k !== svcKey);

  const body = `<div class="ns"><div class="wrap narrow">
${crumbsHtml(crumbs)}
<header class="chead">
<div>
<small>${esc(c.full)} · 리뷰 정리 ${n}곳</small>
<h1>${esc(c.name)} ${esc(svc.name)} 업체 ${n}곳</h1>
<p>${esc(d.intro)}</p>
</div>
<div class="chimg"><img src="${imgSrc}" alt="${esc(svc.name)}" width="72" height="72" decoding="async"></div>
</header>

<aside class="quote-hero" aria-label="빠른 무료 견적 비교">
<div class="quote-hero-body">
<p class="quote-hero-kicker">합리적인 시공 선택 팁</p>
<h2>업체 목록도 좋지만, 먼저 견적을 빠르게 받아보고 결정하세요</h2>
<p>아래에 ${esc(c.name)} ${esc(svc.name)} 업체 ${n}곳을 정리해 뒀어요. 다만 한 곳씩 일일이 전화해 현장 조건을 설명하기보다, <strong>시공 내용을 한 번만 남겨 여러 업체의 견적을 빠르게 받아보고 비교·결정하는 것이 훨씬 합리적이에요.</strong></p>
<a class="btn btn-pro btn-lg" href="${esc(quoteTop)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="local-top">${esc(svc.name)} 무료 견적 빠르게 받기 →</a>
<p class="disc">외부 견적 비교 서비스의 ${esc(svc.name)} 페이지로 바로 이동해요. 견적 요청은 무료이며, 이 링크로 요청하면 수리핀다가 제휴 수수료를 받을 수 있어요.</p>
</div>
</aside>

<aside class="local-disc" aria-label="정리 기준">
<p><strong>정리 기준</strong> 네이버 플레이스에 공개된 방문자 리뷰를 업체마다 최근 것부터 읽고 자주 나온 이야기를 요약했어요(${esc(krDate(d.checked_at))} 기준). 순서는 리뷰 수 순이고 추천 순위가 아니에요. 업체와 금전 관계가 없는 정리로 광고가 아니고, 시공 품질을 대신 약속하지는 않아요. 연락처와 영업시간은 플레이스에서 확인해 주세요.</p>
</aside>
<ol class="biz-list">${d.businesses.map((b, i) => bizCard(b, i, d)).join('\n')}</ol>
${(d.tips || []).length ? `<section class="local-tips" aria-labelledby="tips-h"><h2 id="tips-h">견적 받을 때 물어볼 것</h2><ul>${d.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
<aside class="cat-pro">
<p><strong>여러 업체 견적을 한 번에 비교하고 싶다면</strong> 요청서를 한 번만 써서 ${esc(svc.name)} 견적을 빠르게 받아보고 결정하는 것이 합리적이에요.</p>
<a class="btn btn-pro" href="${esc(quoteBot)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="local">${esc(svc.name)} 무료 견적 비교하기</a>
<p class="disc">외부 견적 비교 서비스로 이동해요. 이 링크로 요청하면 수리핀다가 제휴 수수료를 받을 수 있어요.</p>
</aside>
${['mold', 'caulk', 'handyman'].includes(svcKey) ? cleanBanner('local-' + city + '-' + svcKey, city === 'cheonan' ? pickClean(svcKey) : 'cleanmania', { kicker: c.name + ' 입주·이사청소도 견적 비교부터' }) : zipdocBanner('local-' + city + '-' + svcKey, { variant: 'card' })}
${guides.length ? `<section class="related" aria-labelledby="g-h"><h2 id="g-h">직접 해 볼 수 있는 작업</h2><ul class="glist">${guides.map((g) => guideCard(g, S)).join('')}</ul></section>` : ''}
${others.length ? `<nav class="other" aria-label="${esc(c.name)} 다른 분야"><h2>${esc(c.name)} 다른 분야 업체</h2><ul class="chips">${others.map((k) => `<li><a href="/local/${city}/${k}">${esc(L.cfg.services[k].name)}</a></li>`).join('')}</ul></nav>` : ''}
<p class="upd">업체 정보가 바뀌었거나 틀렸다면 <a href="/partner?type=correction">알려 주세요</a>. ${esc(c.name)}에서 시공하는 업체라면 <a href="/partner?type=installer">소개 요청</a>도 받아요(대가가 있는 소개는 광고로 따로 표시해요).</p>
</div></div>`;
  // 업체가 1곳뿐인 페이지는 내용이 얇아 색인하지 않는다(데이터가 늘면 자동 색인)
  return { path, title, description, noindex: n < LOCAL_MIN_INDEX, jsonld: simpleGraph({ path, title, description, crumbs, type: 'CollectionPage' }), body };
}

export const LOCAL_MIN_INDEX = 2;

export function localCityPage(city, S) {
  const L = S.local;
  const c = L.cfg.cities[city];
  const keys = Object.keys(L.data[city]);
  const total = keys.reduce((n, k) => n + L.data[city][k].businesses.length, 0);
  const path = `/local/${city}`;
  const title = `${c.name} 집수리 업체, 분야별 네이버 리뷰 정리 | 수리핀다`;
  const description = `${c.full} 집수리 업체 ${total}곳을 ${keys.length}개 분야로 나눠 네이버 플레이스 리뷰의 좋았던 점과 알아둘 점을 정리했어요.`;
  const crumbs = [{ name: '홈', path: '/' }, { name: `${c.name} 업체`, path }];
  const order = Object.keys(L.cfg.services).filter((k) => keys.includes(k));
  const cityQuote = quoteLink('집-수리', `fix_local_${city}_all`);

  const body = `<div class="ns"><div class="wrap">
${crumbsHtml(crumbs)}
<header class="chead">
<div>
<small>${esc(c.full)} · ${keys.length}개 시공 분야 · ${total}곳</small>
<h1>${esc(c.name)} 집수리 업체, 분야별 리뷰 정리</h1>
<p>${esc(c.full)}(${esc(c.areas)})에서 리뷰가 많은 업체를 분야별로 읽고 정리했어요. 광고가 아니고 업체에서 받은 대가도 없어요.</p>
</div>
<div class="chimg"><img src="/img/cards/faucet.webp" alt="" width="68" height="68"><img src="/img/cards/screen.webp" alt="" width="68" height="68"><img src="/img/cards/electric.webp" alt="" width="68" height="68"></div>
</header>

<aside class="quote-hero" aria-label="빠른 무료 견적 비교">
<div class="quote-hero-body">
<p class="quote-hero-kicker">빠르고 합리적인 견적 비교</p>
<h2>${esc(c.name)} 업체가 정리돼 있지만, 견적을 먼저 빠르게 받아보고 결정하세요</h2>
<p>아래에서 분야별 ${esc(c.name)} 업체 리뷰를 볼 수 있어요. 다만 여러 곳에 일일이 전화하기보다 <strong>원하는 시공 항목을 눌러 무료 견적을 한 번에 빠르게 받아보고 비교해 결정하는 것이 합리적이에요.</strong></p>
<a class="btn btn-pro" href="${esc(cityQuote)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="local-city-top">${esc(c.name)} 집수리 무료 견적 빠르게 받기 →</a>
<p class="disc">외부 견적 비교 서비스로 이동해요. 이 링크로 요청하면 수리핀다가 제휴 수수료를 받을 수 있어요.</p>
</div>
</aside>

<ul class="local-svc-cards">${order.map((k) => {
    const d = L.data[city][k];
    const svc = L.cfg.services[k];
    const imgSrc = SERVICE_MEDIA_BY_LOCAL[k] || '/img/cards/faucet.webp';
    const qUrl = quoteLink(svc.soomgo, `fix_local_${city}_card_${k}`);
    return `<li class="lsc">
<a class="lsc-main" href="/local/${city}/${k}">
<span class="gci photo"><img src="${imgSrc}" alt="${esc(c.name)} ${esc(svc.name)}" width="400" height="300" loading="lazy" decoding="async"><span class="gc-badge">${d.businesses.length}곳 정리</span></span>
<span class="gcb">
<span class="gk">${esc(c.name)} · ${esc(krDate(d.checked_at))} 기준</span>
<strong class="gt">${esc(svc.name)}</strong>
<span class="gd">${esc(d.businesses.slice(0, 3).map((b) => b.name).join(' · '))}</span>
</span>
</a>
<a class="gc-qbtn" href="${esc(qUrl)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="local-city-card" data-item="${esc(svc.name)}">${esc(svc.name)} 빠른 무료 견적 →</a>
</li>`;
  }).join('')}</ul>
<p class="adn">각 시공별 빠른 무료 견적 버튼을 누르면 외부 견적 비교 서비스의 해당 시공 페이지로 이동하며, 견적 요청 시 수리핀다가 제휴 수수료를 받을 수 있어요.</p>
${(() => { const seen = new Set(); const gs = order.flatMap((k) => L.cfg.services[k].guides || []).filter((s) => !seen.has(s) && seen.add(s)).map((s) => S.bySlug[s]).filter(Boolean).slice(0, 6); return gs.length ? `<section class="related" aria-labelledby="city-g-h"><h2 id="city-g-h">업체 부르기 전에, 직접 해 볼 수 있는 작업</h2><ul class="glist">${gs.map((g) => guideCard(g, S)).join('')}</ul></section>` : ''; })()}
<nav class="other" aria-label="다른 지역"><h2>다른 지역</h2><ul class="chips">${Object.entries(L.cfg.cities).filter(([k]) => k !== city && cityHas(L, k)).map(([k, x]) => `<li><a href="/local/${k}">${esc(x.name)}</a></li>`).join('') || '<li>차례로 정리하고 있어요</li>'}</ul></nav>
</div></div>`;
  return { path, title, description, jsonld: simpleGraph({ path, title, description, crumbs, type: 'CollectionPage' }), body };
}
