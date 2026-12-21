// 살림핀다 인스타 프로필 링크 페이지(/salim)
// 상품은 data/salim-products.json 하나로 관리한다. 최신(added_at) 상품이 최상단.
import { esc } from './util.mjs';

export function salimPage(data) {
  const products = [...(data?.products || [])]
    .filter((p) => p && p.name)
    .sort((a, b) => String(b.added_at || '').localeCompare(String(a.added_at || '')));

  const cards = products.map((p, i) => {
    const url = String(p.coupang_url || '').trim();
    const active = /^https?:\/\//.test(url);
    const img = String(p.image || '').trim()
      ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" width="74" height="74" loading="lazy">`
      : `<span class="salim-noimg" aria-hidden="true">살림핀다</span>`;
    const num = String(i + 1).padStart(2, '0');
    const inner = `
      <span class="salim-thumb">${img}</span>
      <span class="salim-body">
        <span class="salim-meta"><span class="salim-num">${num}</span>${i === 0 ? '<span class="salim-new">최신</span>' : ''}</span>
        <strong>${esc(p.name)}</strong>
        ${p.desc ? `<span class="salim-desc">${esc(p.desc)}</span>` : ''}
      </span>
      <span class="salim-cta">${active ? '리뷰보기' : '준비 중'}</span>`;
    const search = esc(`${p.name} ${p.desc || ''}`.toLowerCase());
    const card = active
      ? `<a class="salim-card" href="${esc(url)}" target="_blank" rel="nofollow sponsored noopener" data-aff="coupang" data-pos="salim-card" data-item="${esc(p.name)}">${inner}</a>`
      : `<div class="salim-card is-disabled" aria-disabled="true">${inner}</div>`;
    const guide = p.guide
      ? `<a class="salim-guide" href="/guide/${esc(p.guide)}">${esc(p.guide_label || '관련 시공 가이드 보기')} ›</a>`
      : '';
    return `<div class="salim-item" data-search="${search}">${card}${guide}</div>`;
  }).join('\n');

  const body = `
<style>
.salim-wrap{max-width:640px;margin:0 auto;padding:18px 14px 56px;box-sizing:border-box}
.salim-wrap *{box-sizing:border-box}
.salim-disclosure{font-size:12.5px;line-height:1.55;color:#7c4a12;background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:10px 12px;margin:0 0 18px}
.salim-wrap h1{font-size:27px;letter-spacing:-.02em;margin:6px 0 5px;color:#102a27}
.salim-sub{color:#5b6b68;margin:0 0 16px;font-size:14.5px;line-height:1.55}
.salim-search{position:sticky;top:0;background:linear-gradient(#fff 82%,rgba(255,255,255,0));padding:10px 0 14px;z-index:5}
.salim-search input{width:100%;font-size:16px;padding:14px 16px 14px 44px;border:1.5px solid #cfe3de;border-radius:999px;outline:none;background:#f4faf8 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%230f766e' stroke-width='2.4' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-3.8-3.8'/%3E%3C/svg%3E") no-repeat 16px 50%;box-shadow:0 4px 16px rgba(15,118,110,.07)}
.salim-search input:focus{border-color:#0f766e;background-color:#fff}
.salim-list{display:flex;flex-direction:column;gap:10px;margin-top:2px}
.salim-item{display:flex;flex-direction:column;gap:4px}
.salim-guide{align-self:flex-end;font-size:13px;font-weight:700;color:#0f766e;text-decoration:none;padding:2px 6px}
.salim-card{display:flex;align-items:center;gap:13px;background:#fff;border:1px solid #e3ece9;border-radius:18px;padding:11px 12px;text-decoration:none;color:inherit;min-width:0;box-shadow:0 3px 14px rgba(16,42,39,.05);transition:transform .15s,box-shadow .15s,border-color .15s}
.salim-card:hover{border-color:#99d5c9;box-shadow:0 8px 22px rgba(15,118,110,.12);transform:translateY(-1px)}
.salim-card:active{transform:scale(.99)}
.salim-card.is-disabled{opacity:.55}
.salim-thumb{flex:0 0 74px;width:74px;height:74px;display:flex;align-items:center;justify-content:center;background:#ecfdf5;border-radius:14px;overflow:hidden}
.salim-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.salim-noimg{color:#0f766e;font-weight:800;font-size:14px;text-align:center;line-height:1.3;padding:4px}
.salim-body{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px}
.salim-meta{display:flex;align-items:center;gap:6px}
.salim-num{font-size:11px;font-weight:800;letter-spacing:.08em;color:#0f766e}
.salim-new{font-size:10.5px;font-weight:800;color:#fff;background:#ea580c;border-radius:999px;padding:2px 7px;line-height:1.4}
.salim-body strong{font-size:15.5px;line-height:1.35;letter-spacing:-.01em;color:#16211f;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.salim-desc{font-size:13px;color:#6b7a76;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.salim-cta{position:relative;overflow:hidden;flex:0 0 auto;font-size:13.5px;font-weight:800;color:#fff;background:linear-gradient(135deg,#0f766e,#14a08d);border-radius:999px;padding:10px 14px;box-shadow:0 4px 12px rgba(15,118,110,.25);white-space:nowrap;animation:salim-glow 2.8s ease-in-out infinite}
.salim-cta::after{content:"";position:absolute;top:0;bottom:0;left:-70%;width:45%;background:linear-gradient(105deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg);animation:salim-shine 2.8s ease-in-out infinite;pointer-events:none}
@keyframes salim-shine{0%{left:-70%}55%,100%{left:135%}}
@keyframes salim-glow{0%,100%{box-shadow:0 4px 12px rgba(15,118,110,.25)}50%{box-shadow:0 4px 18px rgba(20,160,141,.45)}}
.is-disabled .salim-cta{background:#c9d4d1;box-shadow:none;animation:none}
.is-disabled .salim-cta::after{display:none}
@media(prefers-reduced-motion:reduce){.salim-cta,.salim-cta::after{animation:none}}
@media(max-width:380px){.salim-thumb{flex-basis:62px;width:62px;height:62px}.salim-cta{padding:9px 11px;font-size:12.5px}.salim-body strong{font-size:14.5px}}
.salim-empty{display:none;text-align:center;color:#666;padding:32px 0}
</style>
<main class="salim-wrap">
  <p class="salim-disclosure">이 페이지는 쿠팡 파트너스 활동의 일환으로, 링크를 통해 구매하시면 일정액의 수수료를 제공받습니다.</p>
  <h1>살림핀다 소개 상품</h1>
  <p class="salim-sub">곰팡이 젤, 모헤어 문풍지, 결로 물흡수 테이프처럼 집에서 바로 쓰는 살림 상품을 최신순으로 모았습니다. 상품명을 검색하거나, 상품 아래 가이드에서 시공 순서와 규격을 먼저 확인해 보세요.</p>
  <div class="salim-search">
    <input id="salim-q" type="search" inputmode="search" placeholder="상품명 검색" aria-label="상품명 검색" autocomplete="off">
  </div>
  <div class="salim-list" id="salim-list">
${cards}
  </div>
  <p class="salim-empty" id="salim-empty">찾는 상품이 없습니다. 다른 이름으로 검색해 보세요.</p>
</main>
<script>
(function(){
  var q=document.getElementById('salim-q');
  var cards=[].slice.call(document.querySelectorAll('#salim-list .salim-item'));
  var empty=document.getElementById('salim-empty');
  q.addEventListener('input',function(){
    var v=q.value.trim().toLowerCase(),shown=0;
    cards.forEach(function(c){
      var hit=!v||(c.getAttribute('data-search')||'').indexOf(v)>-1;
      c.style.display=hit?'':'none';
      if(hit)shown++;
    });
    empty.style.display=shown?'none':'block';
  });
})();
</script>`;

  return {
    path: '/salim',
    title: '살림핀다 소개 상품: 곰팡이 젤·모헤어 문풍지·결로 테이프 | 수리핀다',
    description: '바르는 곰팡이 젤, 창문 틈새막이 모헤어 문풍지, 결로방지 물흡수 테이프 등 살림핀다 소개 상품 목록입니다. 관련 시공 가이드와 함께 보고 쿠팡에서 확인할 수 있습니다.',
    body,
  };
}
