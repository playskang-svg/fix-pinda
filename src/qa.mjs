// 설치 Q&A 페이지(/qa/{slug}), 목록(/qa), 분야별 목록(/qa/topic/{key})
// 원고: content/qa/{slug}.json (규격 docs/QA_SPEC.md, 검사 scripts/validate-qa.mjs)
import { SITE, quoteLink, lpDeep, isQuoteHost } from './config.mjs';
import { zipdocBanner, cleanBanner, pickClean } from './zipdoc.mjs';
import { esc, manwon, krDate, readableParas, readableBullets } from './util.mjs';
import { ICONS } from './layout.mjs';
import { orgNode, websiteNode, breadcrumb } from './schema.mjs';
import { guideCard, crumbsHtml } from './pages.mjs';

const REL_AFF = 'sponsored nofollow noopener';
const ORG_ID = SITE.url + '/#org';
const SITE_ID = SITE.url + '/#website';

export const QA_TOPICS = {
  appliance: { name: '가전 설치', desc: '냉장고·세탁기·건조기·식기세척기·정수기처럼 큰 가전을 들이고 연결할 때 묻는 질문' },
  aircon: { name: '에어컨·냉난방', desc: '에어컨·실외기·보일러·온수기·난방기 설치 위치와 비용, 맡기는 기준' },
  bath: { name: '욕실·수도', desc: '변기·세면대·수전·샤워기·환풍기 설치와 교체 순서' },
  kitchen: { name: '주방', desc: '싱크대·후드·가스레인지·인덕션 설치 조건과 연결' },
  electric: { name: '전기·조명', desc: '방등·매입등·센서등·콘센트·스위치·차단기 설치와 안전 기준' },
  network: { name: '인터넷·보안', desc: '공유기·랜선·안테나·CCTV·인터폰·초인종 설치' },
  window: { name: '창호·커튼', desc: '커튼·블라인드·롤스크린·방충망·방범창 설치' },
  door: { name: '문·도어락', desc: '방문·도어락·손잡이·도어클로저·중문 설치' },
  storage: { name: '가구·수납', desc: '선반·행거·수납장·TV 거치대·빨래건조대 설치' },
  floor: { name: '바닥·벽', desc: '장판·마루·타일·몰딩·시트지·방음재 시공' },
  outdoor: { name: '실외·베란다', desc: '데크·펜스·어닝·태양광·전기차 충전기 설치' },
  safety: { name: '안전·가스', desc: '소화기·화재감지기·가스차단기·안전손잡이 설치 기준' },
};

const DIY = {
  yes: { label: '직접 할 수 있어요', cls: 'qa-diy-yes' },
  caution: { label: '조건부로 직접 가능', cls: 'qa-diy-caution' },
  no: { label: '전문가에게 맡기세요', cls: 'qa-diy-no' },
};

export const qaUrl = (q) => `/qa/${q.slug}`;
const firstSentence = (s) => (String(s).match(/^.+?[.?!요](\s|$)/) || [s])[0].trim();
function clip(s, n) {
  const a = [...String(s)];
  return a.length <= n ? s : a.slice(0, n - 1).join('').replace(/\s+\S*$/, '') + '…';
}

// 같은 분야에서 키워드 첫 단어가 같은 것 우선, 그다음 질문 수 순
function relatedQa(q, S, n = 6) {
  const head = q.keyword.split(/\s+/)[0];
  return S.qa
    .filter((x) => x.slug !== q.slug)
    .map((x) => [(x.keyword.split(/\s+/)[0] === head ? 3 : 0) + (x.topic === q.topic ? 1 : 0) + Math.log10((x._kin || 1) + 1) * 0.1, x])
    .filter((a) => a[0] >= 1)
    .sort((a, b) => b[0] - a[0])
    .slice(0, n)
    .map((a) => a[1]);
}

function qaGraph(q, ctx) {
  const url = SITE.url + qaUrl(q);
  const nodes = [
    {
      '@type': 'WebPage',
      '@id': url,
      url,
      name: ctx.title,
      description: ctx.description,
      inLanguage: 'ko-KR',
      isPartOf: { '@id': SITE_ID },
      breadcrumb: { '@id': url + '#breadcrumb' },
      datePublished: q._published,
      dateModified: q._updated,
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#qa-h1', '#qa-answer'] },
      mainEntity: { '@id': url + '#article' },
    },
    {
      '@type': 'Article',
      '@id': url + '#article',
      headline: q.question,
      alternativeHeadline: q.title,
      description: q.answer,
      inLanguage: 'ko-KR',
      mainEntityOfPage: { '@id': url },
      datePublished: q._published,
      dateModified: q._updated,
      author: { '@type': 'Organization', name: '수리핀다 편집팀', url: SITE.url + '/about' },
      publisher: { '@id': ORG_ID },
      image: SITE.url + '/img/og/site.png',
      keywords: [q.keyword, ...(q.related_keywords || [])].join(', '),
      articleSection: QA_TOPICS[q.topic].name,
      citation: (q.sources || []).map((s) => ({ '@type': 'CreativeWork', name: s.title, url: s.url })),
      about: { '@type': 'Thing', name: q.keyword },
    },
    { ...breadcrumb(ctx.crumbs), '@id': url + '#breadcrumb' },
    {
      '@type': 'FAQPage',
      '@id': url + '#faq',
      mainEntity: [{ q: q.question, a: q.answer }, ...q.faq].map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];
  if ((q.steps || []).length) {
    nodes.push({
      '@type': 'HowTo',
      '@id': url + '#howto',
      name: q.question,
      description: q.answer,
      step: q.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.name, text: s.text, url: `${url}#qstep-${i + 1}` })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': [orgNode(), websiteNode(), ...nodes] };
}

export function qaPage(q, S) {
  const topic = QA_TOPICS[q.topic];
  const path = qaUrl(q);
  const title = `${q.title} | 수리핀다`;
  const description = clip(q.answer.replace(/\s+/g, ' '), 140);
  const crumbs = [{ name: '홈', path: '/' }, { name: '설치 Q&A', path: '/qa' }, { name: topic.name, path: `/qa/topic/${q.topic}` }, { name: q.question, path }];
  const diy = DIY[q.diy];
  const quoteUrl = q.quote_service ? quoteLink(q.quote_service, 'fix_qa_' + q.slug) : null;
  const guides = (q.related_guides || []).map((s) => S.bySlug[s]).filter(Boolean);
  const relQ = relatedQa(q, S, 6);
  const hasSteps = (q.steps || []).length > 0;

  const facts = `<section class="qa-facts" aria-labelledby="qa-facts-h">
<h2 id="qa-facts-h">한눈에 보기</h2>
<table class="qa-kf"><tbody>
${q.key_facts.map((k) => `<tr><th scope="row">${esc(k.label)}</th><td>${esc(k.value)}</td></tr>`).join('\n')}
${q.cost ? `<tr><th scope="row">업체 비용</th><td>${manwon(q.cost.min)}~${manwon(q.cost.max)} <small>(${esc(q.cost.basis)})</small></td></tr>` : ''}
</tbody></table>
</section>`;

  const jump = [
    ...q.sections.map((s, i) => [`#qa-s${i + 1}`, s.h2]),
    ...(hasSteps ? [['#qa-steps', '순서']] : []),
    ['#faq', '자주 묻는 질문'],
  ];
  const toc = `<nav class="qa-toc" aria-label="이 글의 목차"><p>목차</p><ol>${jump.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ol></nav>`;

  const sections = q.sections.map((s, i) => `<section id="qa-s${i + 1}" aria-labelledby="qa-s${i + 1}-h">
<h2 id="qa-s${i + 1}-h">${esc(s.h2)}</h2>
${s.paras.map((p) => `<p class="rd-p">${esc(p)}</p>`).join('\n')}
${(s.list || []).length ? `<ul class="qa-list">${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
</section>`).join('\n');

  const steps = hasSteps ? `<section id="qa-steps" aria-labelledby="qa-steps-h">
<h2 id="qa-steps-h">${esc(q.keyword)} 순서</h2>
<ol class="steps">
${q.steps.map((s, i) => `<li id="qstep-${i + 1}" class="step-card">
<div class="step-head"><span class="qa-step-no">${i + 1}</span><div class="step-title-wrap"><h3>${esc(s.name)}</h3></div></div>
<div class="step-body">${readableBullets(s.text)}</div>
</li>`).join('\n')}
</ol>
</section>` : '';

  const cautions = `<aside class="cautions" aria-labelledby="qa-caut-h"><h3 id="qa-caut-h">${ICONS.alert}주의할 점</h3><ul>${q.cautions.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></aside>`;

  const cost = q.cost ? `<p class="qa-cost-src">업체 비용은 ${esc(q.cost.source_label)}(${esc(q.cost.checked)} 확인) 기준이에요. 지역과 현장 상태에 따라 달라질 수 있어요.</p>` : '';

  const pro = quoteUrl ? `<section class="qa-pro" aria-labelledby="qa-pro-h">
<h2 id="qa-pro-h">${ICONS.user}${q.diy === 'yes' ? '직접 하기 어렵다면' : '맡길 때는 견적부터'}</h2>
<p>${q.diy === 'no' ? '이 작업은 자격을 갖춘 업체에 맡기는 게 안전해요.' : '공구나 시간이 없다면'} 같은 조건으로 여러 업체 견적을 받아 비교하면 비용을 가늠하기 쉬워요.</p>
<a class="btn btn-pro" href="${esc(quoteUrl)}" rel="${REL_AFF}" target="_blank" data-aff="quote" data-pos="qa-pro">무료 견적 비교하기</a>
<p class="disc">외부 견적 비교 서비스로 이동해요. 견적 요청은 무료이고, 이 링크로 요청하면 수리핀다가 제휴 수수료를 받을 수 있어요.</p>
</section>` : '';

  const faq = `<section id="faq" aria-labelledby="faq-h">
<h2 id="faq-h">자주 묻는 질문</h2>
${q.faq.map((f) => `<details><summary>${esc(f.q)}</summary><div class="faq-a">${readableParas(f.a, 'faq-p')}</div></details>`).join('\n')}
</section>`;

  const relGuides = guides.length ? `<section class="related" aria-labelledby="qa-rg-h">
<h2 id="qa-rg-h">따라 하기 가이드</h2>
<ul class="glist">${guides.map((g) => guideCard(g, S)).join('')}</ul>
</section>` : '';

  const relQa = relQ.length ? `<section class="qa-more" aria-labelledby="qa-rq-h">
<h2 id="qa-rq-h">같이 많이 묻는 질문</h2>
<ul class="qa-links">${relQ.map((x) => `<li><a href="${qaUrl(x)}">${esc(x.question)}</a></li>`).join('')}</ul>
<p class="qa-more-all"><a href="/qa/topic/${q.topic}">${esc(topic.name)} 질문 전체 보기 →</a></p>
</section>` : '';

  const sources = `<section class="sources" aria-labelledby="src-h">
<h2 id="src-h">참고한 자료</h2>
<ul>${q.sources.map((s) => isQuoteHost(s.url)
    ? `<li><a href="${esc(lpDeep(s.url, 'fix_qa_' + q.slug + '_src'))}" target="_blank" rel="sponsored nofollow noopener" data-aff="quote" data-pos="source">${esc(s.title)}</a> <small>(제휴 링크)</small></li>`
    : `<li><a href="${esc(s.url)}" target="_blank" rel="noopener nofollow">${esc(s.title)}</a></li>`).join('')}</ul>
<p class="kw">함께 찾는 말: ${q.related_keywords.map((k) => `<span>${esc(k)}</span>`).join('')}</p>
<p class="upd">마지막 업데이트 ${krDate(q._updated)} · 수리핀다 편집팀 · <a href="/about#standards">작성 기준</a> · <a href="/partner?type=correction&amp;qa=${esc(q.slug)}">내용 오류 제보</a></p>
</section>`;

  const body = `<article class="guide qa" data-qa="${esc(q.slug)}">
<div class="wrap narrow">
${crumbsHtml(crumbs)}
<header class="g-head">
<p class="g-kicker"><a href="/qa">설치 Q&amp;A</a><span>·</span><a href="/qa/topic/${q.topic}">${esc(topic.name)}</a></p>
<h1 id="qa-h1">${esc(q.question)}</h1>
<div class="qa-answer-box">
<p class="qa-answer-label"><span class="qa-diy ${diy.cls}">${diy.label}</span> 짧은 답</p>
<p id="qa-answer" class="qa-answer">${esc(q.answer)}</p>
</div>
${quoteUrl ? '<p class="g-ad">이 글에는 제휴 링크가 있어요. 링크로 견적을 요청하면 수리핀다가 수수료를 받을 수 있어요. <a href="/about#disclosure">자세히</a></p>' : ''}
</header>
${facts}
${cost}
${toc}
${sections}
${steps}
${cautions}
${pro}
${zipdocBanner('qa-' + q.slug)}
${/청소|입주|이사/.test(q.question) ? cleanBanner('qa-' + q.slug, pickClean(q.slug)) : ''}
${faq}
${relGuides}
${relQa}
${sources}
</div>
</article>`;

  return {
    path,
    title,
    description,
    type: 'article',
    published: q._published,
    modified: q._updated,
    jsonld: qaGraph(q, { title, description, crumbs }),
    body,
  };
}

function listGraphQa({ path, title, description, crumbs, items }) {
  const url = SITE.url + path;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      orgNode(), websiteNode(),
      { '@type': 'CollectionPage', '@id': url, url, name: title, description, inLanguage: 'ko-KR', isPartOf: { '@id': SITE_ID }, breadcrumb: { '@id': url + '#breadcrumb' } },
      { ...breadcrumb(crumbs), '@id': url + '#breadcrumb' },
      { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((q, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE.url + qaUrl(q), name: q.question })) },
    ],
  };
}

const qaItem = (q) => `<li><a class="qa-card" href="${qaUrl(q)}"><span class="qa-card-q">${esc(q.question)}</span><span class="qa-card-a">${esc(clip(firstSentence(q.answer), 90))}</span><span class="qa-diy ${DIY[q.diy].cls}">${DIY[q.diy].label}</span></a></li>`;

export function qaIndexPage(S) {
  const path = '/qa';
  const title = `설치 Q&A ${S.qa.length}개: 많이 묻는 집안 설치 질문 정리 | 수리핀다`;
  const description = `세탁기·에어컨·도어락·커튼·콘센트처럼 설치할 때 가장 많이 묻는 질문 ${S.qa.length}개에 짧은 답과 순서, 주의할 점, 출처를 붙여 정리했어요.`;
  const crumbs = [{ name: '홈', path: '/' }, { name: '설치 Q&A', path }];
  const byTopic = Object.keys(QA_TOPICS).map((k) => [k, S.qa.filter((q) => q.topic === k)]).filter(([, l]) => l.length);
  const body = `<div class="ns"><div class="wrap">
${crumbsHtml(crumbs)}
<header class="chead"><div>
<small>많이 묻는 설치 질문</small>
<h1>설치 Q&amp;A ${S.qa.length}개</h1>
<p>사람들이 설치할 때 실제로 가장 많이 묻는 질문을 골라, 첫 문단에 바로 답하고 순서와 주의할 점, 확인한 출처를 붙였어요.</p>
</div></header>
<nav class="ctabs" aria-label="분야 바로가기">${byTopic.map(([k, l]) => `<a href="#t-${k}">${esc(QA_TOPICS[k].name)} ${l.length}</a>`).join('')}</nav>
${byTopic.map(([k, l]) => `<section id="t-${k}" aria-labelledby="t-${k}-h">
<div class="sec-head"><h2 id="t-${k}-h">${esc(QA_TOPICS[k].name)}</h2><a href="/qa/topic/${k}">전체 ${l.length}개 보기 →</a></div>
<ul class="qa-grid">${l.slice(0, 8).map(qaItem).join('')}</ul>
</section>`).join('\n')}
</div></div>`;
  return { path, title, description, jsonld: listGraphQa({ path, title, description, crumbs, items: S.qa }), body };
}

export function qaTopicPage(key, S) {
  const t = QA_TOPICS[key];
  const list = S.qa.filter((q) => q.topic === key);
  const path = `/qa/topic/${key}`;
  const title = `${t.name} 설치 질문 ${list.length}개 정리 | 수리핀다`;
  const description = `${t.desc}. 많이 묻는 순서대로 ${list.length}개 질문에 짧은 답과 순서, 주의할 점을 정리했어요.`;
  const crumbs = [{ name: '홈', path: '/' }, { name: '설치 Q&A', path: '/qa' }, { name: t.name, path }];
  const others = Object.keys(QA_TOPICS).filter((k) => k !== key && S.qa.some((q) => q.topic === k));
  const body = `<div class="ns"><div class="wrap">
${crumbsHtml(crumbs)}
<header class="chead"><div>
<small><a href="/qa">설치 Q&amp;A</a></small>
<h1>${esc(t.name)} 설치 Q&amp;A ${list.length}개</h1>
<p>${esc(t.desc)}. 많이 묻는 순서로 모았어요.</p>
</div></header>
<ul class="qa-grid">${list.map(qaItem).join('')}</ul>
<section aria-labelledby="qa-ot-h"><h2 id="qa-ot-h">다른 분야 질문</h2>
<ul class="chips">${others.map((k) => `<li><a href="/qa/topic/${k}">${esc(QA_TOPICS[k].name)}</a></li>`).join('')}</ul>
</section>
</div></div>`;
  return { path, title, description, jsonld: listGraphQa({ path, title, description, crumbs, items: list }), body };
}

// 가이드 페이지 아래에 붙는 '이 작업과 관련해 많이 묻는 질문'
export function guideQaSection(g, S) {
  const list = (S.qaByGuide && S.qaByGuide[g.slug]) || [];
  if (!list.length) return '';
  return `<section class="qa-more" aria-labelledby="g-qa-h">
<h2 id="g-qa-h">이 작업과 관련해 많이 묻는 질문</h2>
<ul class="qa-links">${list.slice(0, 6).map((x) => `<li><a href="${qaUrl(x)}">${esc(x.question)}</a></li>`).join('')}</ul>
</section>`;
}
