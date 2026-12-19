// 살림핀다 인스타 프로필 링크 페이지(/salim)
// 상품은 data/salim-products.json 하나로 관리한다. 최신(added_at) 상품이 최상단.
import { esc } from './util.mjs';

export function salimPage(data) {
  const products = [...(data?.products || [])]
    .filter((p) => p && p.name)
    .sort((a, b) => String(b.added_at || '').localeCompare(String(a.added_at || '')));

  const cards = products.map((p) => {
    const url = String(p.coupang_url || '').trim();
    const active = /^https?:\/\//.test(url);
    const img = String(p.image || '').trim()
      ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">`
      : `<span class="salim-noimg" aria-hidden="true">살림핀다</span>`;
    const inner = `
      <span class="salim-thumb">${img}</span>
      <span class="salim-body">
        <strong>${esc(p.name)}</strong>
        ${p.desc ? `<span class="salim-desc">${esc(p.desc)}</span>` : ''}
        <span class="salim-cta">${active ? '쿠팡에서 보기 →' : '링크 준비 중'}</span>
      </span>`;
    const search = esc(`${p.name} ${p.desc || ''}`.toLowerCase());
    return active
      ? `<a class="salim-card" data-search="${search}" href="${esc(url)}" target="_blank" rel="nofollow sponsored noopener">${inner}</a>`
      : `<div class="salim-card is-disabled" data-search="${search}" aria-disabled="true">${inner}</div>`;
  }).join('\n');

  const body = `
<style>
.salim-wrap{max-width:640px;margin:0 auto;padding:16px 14px 48px;box-sizing:border-box}
.salim-wrap *{box-sizing:border-box}
.salim-disclosure{font-size:13px;line-height:1.5;color:#555;background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:10px 12px;margin:0 0 14px}
.salim-wrap h1{font-size:26px;margin:6px 0 4px}
.salim-sub{color:#555;margin:0 0 16px;font-size:15px}
.salim-search{position:sticky;top:0;background:#fff;padding:10px 0;z-index:5}
.salim-search input{width:100%;font-size:17px;padding:14px 16px;border:2px solid #0f766e;border-radius:14px;outline:none}
.salim-search input:focus{border-color:#ea580c}
.salim-list{display:grid;grid-template-columns:1fr;gap:12px;margin-top:8px}
@media(min-width:560px){.salim-list{grid-template-columns:1fr 1fr}}
.salim-card{display:flex;flex-direction:column;background:#fff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;text-decoration:none;color:inherit;min-width:0}
.salim-card:active{transform:scale(.99)}
.salim-card.is-disabled{opacity:.55}
.salim-thumb{display:flex;align-items:center;justify-content:center;aspect-ratio:4/3;background:#ecfdf5;overflow:hidden}
.salim-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.salim-noimg{color:#0f766e;font-weight:700;font-size:20px}
.salim-body{display:flex;flex-direction:column;gap:6px;padding:14px}
.salim-body strong{font-size:17px;line-height:1.35;word-break:keep-all}
.salim-desc{font-size:14px;color:#555;line-height:1.45}
.salim-cta{margin-top:auto;font-weight:700;color:#ea580c}
.is-disabled .salim-cta{color:#888}
.salim-empty{display:none;text-align:center;color:#666;padding:32px 0}
</style>
<main class="salim-wrap">
  <p class="salim-disclosure">이 페이지는 쿠팡 파트너스 활동의 일환으로, 링크를 통해 구매하시면 일정액의 수수료를 제공받습니다.</p>
  <h1>살림핀다 소개 상품</h1>
  <p class="salim-sub">영상에서 소개한 상품을 최신순으로 모았습니다. 상품명을 검색해 보세요.</p>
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
  var cards=[].slice.call(document.querySelectorAll('#salim-list .salim-card'));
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
    title: '살림핀다 소개 상품 | 수리핀다',
    description: '살림핀다 영상에서 소개한 살림 상품 목록입니다. 상품명을 검색해 쿠팡에서 바로 확인할 수 있습니다.',
    body,
  };
}
