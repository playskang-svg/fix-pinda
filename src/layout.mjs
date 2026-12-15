import { SITE } from './config.mjs';
import { esc, jsonLd } from './util.mjs';

export const ICONS = {
  window: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16v18H4zM12 3v18M4 12h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  snow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M4.2 6.5l15.6 11M19.8 6.5L4.2 17.5M9 4l3 2 3-2M9 20l3-2 3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  drop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3.5 4.6 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.4 6-11z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L5 13h6l-1 9 8-11h-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8 6.2 21l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 11h10.2L20 7H6.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="9" cy="19.5" r="1.5" fill="currentColor"/><circle cx="17" cy="19.5" r="1.5" fill="currentColor"/></svg>',
  user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l10 18H2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v5M12 18v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  play: '<svg viewBox="0 0 68 48" aria-hidden="true"><path d="M66.5 7.7A8.5 8.5 0 0 0 60.5 1.7C55.2.3 34 .3 34 .3S12.8.3 7.5 1.7a8.5 8.5 0 0 0-6 6C.1 13 .1 24 .1 24s0 11 1.4 16.3a8.5 8.5 0 0 0 6 6c5.3 1.4 26.5 1.4 26.5 1.4s21.2 0 26.5-1.4a8.5 8.5 0 0 0 6-6C67.9 35 67.9 24 67.9 24s0-11-1.4-16.3z" fill="#E11D2B"/><path d="M27 34l18-10-18-10z" fill="#fff"/></svg>',
};

export function layout(ctx, body) {
  const {
    title, description, path, image = '/img/og/site.png', jsonld, assets, noindex = false, type = 'website',
    bodyClass = '', extraHead = '', published, modified,
  } = ctx;
  const canonical = SITE.url + path;
  const img = image.startsWith('http') ? image : SITE.url + image;
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">'}
<meta name="theme-color" content="${SITE.themeColor}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:locale" content="${SITE.locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
${published ? `<meta property="article:published_time" content="${published}">` : ''}
${modified ? `<meta property="article:modified_time" content="${modified}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${img}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="${SITE.name}" href="${SITE.url}/rss.xml">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" media="print" onload="this.media='all'">
<link rel="stylesheet" href="${assets.css}">
${extraHead}
${jsonld ? jsonLd(jsonld) : ''}
<script async src="https://www.googletagmanager.com/gtag/js?id=${SITE.ga4}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${SITE.ga4}');(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","${SITE.clarity}");</script>
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">본문 바로가기</a>
${header(path)}
<main id="main">
${body}
</main>
${footer()}
<script src="${assets.js}" defer></script>
</body>
</html>`;
}

function header(path) {
  const catNav = [
    ['/category/window', '창호·채광'],
    ['/category/insulation', '단열·방풍'],
    ['/category/bathroom', '욕실·배관'],
    ['/category/electric', '전기·조명'],
  ];
  const utilNav = [
    ['/phase/d-7-empty', '이사 전 공실'],
    ['/phase/season-winter', '겨울 대비'],
    ['/guides', '전체 가이드'],
    ['/local/cheonan', '우리 동네 업체'],
  ];
  const infoNav = [
    ['/partner', '제휴·광고 문의'],
    ['/about', '수리핀다 소개·작성 기준'],
  ];
  const link = ([href, label]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<header class="site-head">
<div class="wrap head-row">
<a class="logo" href="/" aria-label="수리핀다 홈"><span class="logo-mark">${ICONS.wrench}</span><span class="logo-text">수리핀다</span><span class="logo-sub">셀프시공 가이드</span></a>
<div class="head-actions">
<a class="head-partner" href="/partner">제휴문의</a>
<button type="button" class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="site-menu" aria-label="전체 메뉴 열기">${ICONS.menu}<span class="menu-btn-txt">메뉴</span></button>
</div>
</div>
</header>
<div class="nav-drawer" id="site-menu" hidden>
<div class="nav-backdrop" data-menu-close></div>
<nav class="nav-panel" aria-label="주요 메뉴">
<div class="nav-panel-head">
<strong>메뉴</strong>
<button type="button" class="nav-close" data-menu-close aria-label="메뉴 닫기">${ICONS.close}</button>
</div>
<div class="nav-group">
<p class="nav-label">분야별 가이드</p>
<div class="nav-links">${catNav.map(link).join('')}</div>
</div>
<div class="nav-group">
<p class="nav-label">시점별·전체</p>
<div class="nav-links">${utilNav.map(link).join('')}</div>
</div>
<div class="nav-group">
<p class="nav-label">안내</p>
<div class="nav-links">${infoNav.map(link).join('')}</div>
</div>
</nav>
</div>`;
}

function footer() {
  const y = new Date().getFullYear();
  return `<footer class="site-foot">
<div class="wrap foot-grid">
<div>
<p class="foot-logo">수리핀다</p>
<p class="foot-desc">직접 할지, 맡길지 3분 안에 정하는 집수리 셀프시공 가이드</p>
<p class="foot-disc">수리핀다의 일부 링크는 제휴 링크예요. 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다. 전문가 견적 링크로 견적을 요청하면 수리핀다가 제휴 수수료를 받을 수 있어요. 가격과 제품 선택에는 영향을 주지 않아요.</p>
</div>
<nav aria-label="사이트 정보">
<a href="/about">수리핀다 소개·작성 기준</a>
<a href="/partner">제휴·광고 문의</a>
<a href="/privacy">개인정보처리방침</a>
<a href="/guides">전체 가이드</a>
</nav>
</div>
<div class="wrap foot-biz">
<p>운영: ${SITE.operator.name} · 사업자등록번호 ${SITE.operator.bizNo} · 문의 ${SITE.operator.email.replace('@', '&#64;')}</p>
<p>© ${y} 수리핀다 (fix.pinda.kr)</p>
</div>
</footer>`;
}
