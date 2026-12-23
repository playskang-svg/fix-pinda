// 수리핀다 정적 사이트 빌드: node scripts/build.mjs [--allow-missing]
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { SITE, OLD_CATEGORY_MAP, OLD_SERVICE_MAP, GUIDE_ALIAS_MAP } from '../src/config.mjs';
import { layout } from '../src/layout.mjs';
import { guidePage, homePage, categoryPage, phasePage, allGuidesPage, partnerPage, aboutPage, privacyPage, notFoundPage } from '../src/pages.mjs';
import { flowSvg, ogSvg, siteOgSvg } from '../src/flow.mjs';
import { localIndex, localServicePage, localCityPage, LOCAL_MIN_INDEX } from '../src/local.mjs';
import { esc } from '../src/util.mjs';
import { qaPage, qaIndexPage, qaTopicPage, QA_TOPICS } from '../src/qa.mjs';
import { salimPage } from '../src/salim.mjs';
import { validate as validateQa } from './validate-qa.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...a) => path.join(ROOT, ...a);
const DIST = P('dist');
const allowMissing = process.argv.includes('--allow-missing');
const sha = (s) => createHash('sha256').update(s).digest('hex');
const readJson = async (f, d) => { try { return JSON.parse(await fs.readFile(f, 'utf8')); } catch (e) { if (d !== undefined) return d; throw e; } };

async function write(rel, content) {
  const f = path.join(DIST, rel);
  await fs.mkdir(path.dirname(f), { recursive: true });
  await fs.writeFile(f, content);
}

async function copyDir(src, dst) {
  let entries = [];
  try { entries = await fs.readdir(src, { withFileTypes: true }); } catch (e) { return; }
  await fs.mkdir(dst, { recursive: true });
  for (const e of entries) {
    if (e.name.startsWith('.')) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) await copyDir(s, d); else await fs.copyFile(s, d);
  }
}

// material_cost_est·pro_cost는 선택: 생활·살림처럼 업체 견적·재료비 수치를 지어내지 않는 가이드는 비울 수 있다
const REQUIRED = ['slug', 'keyword', 'h1', 'category', 'moving_phase', 'difficulty', 'estimated_minutes', 'scope', 'summary', 'steps', 'flow'];

async function main() {
  const kw = await readJson(P('content/keywords.json'));
  const cats = kw.categories;
  const phases = kw.phases;
  const coupang = await readJson(P('data/coupang-links.json'), {});
  const pub = await readJson(P('data/pubdates.json'), {});
  const now = new Date().toISOString();

  const guides = [];
  const missing = [];
  for (const k of kw.guides) {
    const g = await readJson(P('content/guides', k.slug + '.json'), null);
    if (!g) { missing.push(k.slug); continue; }
    const lack = REQUIRED.filter((f) => g[f] === undefined || g[f] === null);
    if (lack.length) { console.warn(`! ${k.slug}: 필드 없음 ${lack.join(',')}`); missing.push(k.slug); continue; }
    // keywords.json 값을 기준으로 고정
    g.slug = k.slug; g.keyword = k.keyword; g.category = k.category; g.moving_phase = k.moving_phase; g.soomgo = k.soomgo;
    g.difficulty = Math.max(1, Math.min(5, Math.round(Number(g.difficulty))));
    const h = sha(JSON.stringify(g)).slice(0, 16);
    const rec = pub[g.slug] || { published: now, updated: now, hash: h };
    if (rec.hash !== h) { rec.updated = now; rec.hash = h; }
    pub[g.slug] = rec;
    g._published = rec.published; g._updated = rec.updated;
    guides.push(g);
  }
  if (missing.length && !allowMissing) {
    console.error(`가이드 ${missing.length}편 없음/불완전: ${missing.join(', ')}\n(일부만 빌드하려면 --allow-missing)`);
    process.exit(1);
  }
  const bySlug = Object.fromEntries(guides.map((g) => [g.slug, g]));
  const phaseMap = Object.fromEntries(Object.entries(phases).map(([k, v]) => [k, { ...v }]));
  // 지역 업체 추천 데이터(content/local/{city}/{service}.json)
  const localCfg = await readJson(P('content/local/_config.json'));
  const localData = {};
  for (const city of Object.keys(localCfg.cities)) {
    for (const svc of Object.keys(localCfg.services)) {
      const d = await readJson(P('content/local', city, svc + '.json'), null);
      if (d && (d.businesses || []).length) (localData[city] = localData[city] || {})[svc] = d;
    }
  }
  const local = localIndex(localCfg, localData);

  // 설치 Q&A(content/qa/*.json). 검사를 통과한 것만 싣는다.
  const qaKw = await readJson(P('content/ref/qa-keywords.json'), { items: [] });
  const kinById = Object.fromEntries(qaKw.items.map((x) => [x.id, x.kin_count || 0]));
  const qa = [];
  const qaSkipped = [];
  const qaDir = P('content/qa');
  const qaFiles = (await fs.readdir(qaDir).catch(() => [])).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort();
  const qaSeen = new Set();
  for (const f of qaFiles) {
    const q = await readJson(path.join(qaDir, f), null);
    const errs = q ? validateQa(q, path.join(qaDir, f)) : ['JSON 오류'];
    if (errs.length || qaSeen.has(q.id)) { qaSkipped.push(f); continue; }
    qaSeen.add(q.id);
    const h = sha(JSON.stringify(q)).slice(0, 16);
    const key = 'qa:' + q.slug;
    const rec = pub[key] || { published: now, updated: now, hash: h };
    if (rec.hash !== h) { rec.updated = now; rec.hash = h; }
    pub[key] = rec;
    q._published = rec.published; q._updated = rec.updated; q._kin = kinById[q.id] || 0;
    qa.push(q);
  }
  qa.sort((a, b) => b._kin - a._kin);
  // 단계 공개: 많이 묻는 순서 상위 N개만 색인·사이트맵에 싣고 나머지는 noindex(대량 생성 페이지로 보이지 않게). N은 content/ref/qa-release.json 에서 매주 늘린다.
  const qaRelease = await readJson(P('content/ref/qa-release.json'), { indexed: 150 });
  qa.forEach((q, i) => { q._index = i < qaRelease.indexed; });
  if (qaSkipped.length) console.warn(`! Q&A ${qaSkipped.length}개 검사 실패로 제외: ${qaSkipped.slice(0, 10).join(', ')}${qaSkipped.length > 10 ? ' 외' : ''}`);
  const qaByGuide = {};
  for (const q of qa) for (const s of q.related_guides || []) (qaByGuide[s] = qaByGuide[s] || []).push(q);
  const S = { cats, phases: phaseMap, guides, bySlug, coupang, local, qa, qaByGuide };

  // dist 초기화 + public 복사
  await fs.rm(DIST, { recursive: true, force: true });
  await copyDir(P('public'), DIST);
  // 자체 제작 영상은 텍스트(.b64)로 보관하고 빌드 때 mp4로 풀어 호스팅한다
  async function decodeB64(dir) {
    for (const e of await fs.readdir(dir, { withFileTypes: true })) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) await decodeB64(f);
      else if (e.name.endsWith('.b64')) {
        const b64 = (await fs.readFile(f, 'utf8')).replace(/\s/g, '');
        await fs.writeFile(f.slice(0, -4), Buffer.from(b64, 'base64'));
        await fs.rm(f);
      }
    }
  }
  await decodeB64(DIST);

  // CSS/JS 해시 파일
  const css = await fs.readFile(P('src/assets/site.css'), 'utf8');
  const js = await fs.readFile(P('src/assets/site.js'), 'utf8');
  const cssName = `/assets/site.${sha(css).slice(0, 10)}.css`;
  const jsName = `/assets/site.${sha(js).slice(0, 10)}.js`;
  await write(cssName, css);
  await write(jsName, js);
  const assets = { css: cssName, js: jsName };

  const render = (page) => layout({ ...page, assets }, page.body);
  const outPath = (p) => (p === '/' ? 'index.html' : p.replace(/^\//, '') + '.html');
  const pages = [];
  const add = async (page) => { await write(outPath(page.path), render(page)); pages.push(page); };

  await add(homePage(S));
  for (const g of guides) await add(guidePage(g, S));
  for (const k of Object.keys(cats)) await add(categoryPage(k, S));
  for (const k of Object.keys(phases)) await add(phasePage(k, S));
  await add(allGuidesPage(S));
  for (const city of Object.keys(localData)) {
    await add(localCityPage(city, S));
    for (const svc of Object.keys(localData[city])) await add(localServicePage(city, svc, S));
  }
  if (qa.length) {
    await add(qaIndexPage(S));
    for (const k of Object.keys(QA_TOPICS)) if (qa.some((q) => q.topic === k)) await add(qaTopicPage(k, S));
    for (const q of qa) await add({ ...qaPage(q, S), noindex: !q._index });
  }
  const salimData = await readJson(P('data/salim-products.json'), { products: [] });
  // 살림 상품 아래 가이드 링크가 없는 slug를 가리키면 404가 되므로 빌드에서 막는다.
  for (const p of salimData.products || []) {
    if (p.guide && !bySlug[p.guide]) throw new Error(`살림 상품 "${p.name}"의 가이드 slug가 없습니다: ${p.guide}`);
  }
  await add(salimPage(salimData));
  await add(partnerPage());
  await add(aboutPage(S));
  await add(privacyPage());
  const nf = notFoundPage(S);
  await write('404.html', render(nf));

  // 사이트맵(색인 분할) + RSS + robots + llms
  // 템플릿(임베드 제거·이미지 교체 등)만 바뀌어도 lastmod가 옛 날짜로 남지 않게,
  // 화면 구조를 바꾼 날을 여기에 적어 가이드 수정일과 큰 쪽을 쓴다.
  const TEMPLATE_UPDATED = '2026-12-21';
  const maxDate = (...ds) => ds.filter(Boolean).map((d) => String(d).slice(0, 10)).sort().at(-1);
  const lastGuide = maxDate(TEMPLATE_UPDATED, ...guides.map((g) => g._updated));
  const salimLast = maxDate(TEMPLATE_UPDATED, ...(salimData.products || []).map((x) => x.added_at));
  const urlTag = (loc, lastmod, img) => `<url><loc>${loc}</loc><lastmod>${lastmod.slice(0, 10)}</lastmod>${img ? `<image:image><image:loc>${img}</image:loc></image:image>` : ''}</url>`;
  const smHead = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n';
  const staticUrls = ['/', '/guides', '/salim', '/partner', '/about', '/privacy', ...Object.keys(cats).map((k) => `/category/${k}`), ...Object.values(phases).map((p) => `/phase/${p.slug}`)];
  await write('sitemap-pages.xml', smHead + staticUrls.map((u) => urlTag(SITE.url + u, u === '/salim' ? salimLast : lastGuide)).join('\n') + '\n</urlset>\n');
  const smFiles = ['sitemap-pages.xml'];
  for (const k of Object.keys(cats)) {
    const gs = guides.filter((g) => g.category === k);
    if (!gs.length) continue;
    const f = `sitemap-guides-${k}.xml`;
    await write(f, smHead + gs.map((g) => urlTag(`${SITE.url}/guide/${g.slug}`, maxDate(g._updated, TEMPLATE_UPDATED), `${SITE.url}/img/flow/${g.slug}.png`)).join('\n') + '\n</urlset>\n');
    smFiles.push(f);
  }
  if (local.pages.length) {
    const lu = [];
    for (const city of Object.keys(localData)) {
      const ds = Object.values(localData[city]);
      lu.push(urlTag(`${SITE.url}/local/${city}`, ds.reduce((m, d) => (d.checked_at > m ? d.checked_at : m), '2026-12-11')));
      for (const [svc, d] of Object.entries(localData[city])) if (d.businesses.length >= LOCAL_MIN_INDEX) lu.push(urlTag(`${SITE.url}/local/${city}/${svc}`, d.checked_at));
    }
    await write('sitemap-local.xml', smHead + lu.join('\n') + '\n</urlset>\n');
    smFiles.push('sitemap-local.xml');
  }
  if (qa.length) {
    const qaLast = qa.reduce((m, q) => (q._updated > m ? q._updated : m), '2026-12-16');
    const qu = [urlTag(`${SITE.url}/qa`, qaLast), ...Object.keys(QA_TOPICS).filter((k) => qa.some((q) => q.topic === k)).map((k) => urlTag(`${SITE.url}/qa/topic/${k}`, qaLast)), ...qa.filter((q) => q._index).map((q) => urlTag(`${SITE.url}/qa/${q.slug}`, q._updated))];
    await write('sitemap-qa.xml', smHead + qu.join('\n') + '\n</urlset>\n');
    smFiles.push('sitemap-qa.xml');
  }
  await write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + smFiles.map((f) => `<sitemap><loc>${SITE.url}/${f}</loc><lastmod>${lastGuide}</lastmod></sitemap>`).join('\n') + '\n</sitemapindex>\n');
  const rssItems = [...guides].sort((a, b) => (b._updated > a._updated ? 1 : -1)).map((g) => `<item><title>${esc(g.h1)}</title><link>${SITE.url}/guide/${g.slug}</link><guid isPermaLink="true">${SITE.url}/guide/${g.slug}</guid><description>${esc(g.summary)}</description><category>${esc(cats[g.category].name)}</category><pubDate>${new Date(g._published).toUTCString()}</pubDate></item>`).join('\n');
  await write('rss.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${SITE.name}</title><link>${SITE.url}/</link><atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml"/><description>${esc(SITE.description)}</description><language>ko</language><lastBuildDate>${new Date(lastGuide + 'T00:00:00Z').toUTCString()}</lastBuildDate><image><url>${SITE.url}/img/logo-512.png</url><title>${SITE.name}</title><link>${SITE.url}/</link></image>\n${rssItems}\n</channel></rss>\n`);
  await write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /partner/inbox\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
  await write('llms.txt', `# ${SITE.name} (${SITE.host})\n\n> ${SITE.description}\n\n## 분야\n${Object.entries(cats).map(([k, c]) => `- [${c.name}](${SITE.url}/category/${k}): ${c.desc}`).join('\n')}\n\n## 가이드\n${guides.map((g) => `- [${g.h1}](${SITE.url}/guide/${g.slug}): 난이도 ${g.difficulty}/5, 약 ${g.estimated_minutes}분${g.material_cost_est != null ? `, 셀프 재료비 약 ${g.material_cost_est}원` : ''}${g.pro_cost ? `, 업체 ${g.pro_cost.min}~${g.pro_cost.max}원` : ''}`).join('\n')}${qa.length ? `\n\n## 설치 Q&A (많이 묻는 질문에 짧게 답한 페이지)\n${qa.filter((q) => q._index).map((q) => `- [${q.question}](${SITE.url}/qa/${q.slug}): ${q.answer.replace(/\s+/g, ' ')}`).join('\n')}` : ''}\n\n## 살림 상품\n- [살림핀다 소개 상품](${SITE.url}/salim): 곰팡이 젤·모헤어 문풍지·결로 물흡수 테이프 등 소개 상품과 관련 가이드\n\n## 운영\n- 소개·작성 기준: ${SITE.url}/about\n- 제휴 문의: ${SITE.url}/partner\n`);

  // 이미지용 SVG(렌더는 scripts/render-images.js 가 브라우저 canvas 로 PNG 변환)
  const svgDir = P('build', 'svg');
  await fs.rm(svgDir, { recursive: true, force: true });
  await fs.mkdir(path.join(svgDir, 'flow'), { recursive: true });
  await fs.mkdir(path.join(svgDir, 'og'), { recursive: true });
  const jobs = [];
  for (const g of guides) {
    const fs1 = flowSvg(g, cats[g.category].name), os1 = ogSvg(g, cats[g.category].name);
    await fs.writeFile(path.join(svgDir, 'flow', g.slug + '.svg'), fs1);
    await fs.writeFile(path.join(svgDir, 'og', g.slug + '.svg'), os1);
    jobs.push({ svg: `flow/${g.slug}.svg`, png: `img/flow/${g.slug}.png`, w: 1200, h: 630, hash: sha(fs1).slice(0, 16) });
    jobs.push({ svg: `og/${g.slug}.svg`, png: `img/og/${g.slug}.png`, w: 1200, h: 630, hash: sha(os1).slice(0, 16) });
  }
  const site = siteOgSvg();
  await fs.writeFile(path.join(svgDir, 'og', 'site.svg'), site);
  jobs.push({ svg: 'og/site.svg', png: 'img/og/site.png', w: 1200, h: 630, hash: sha(site).slice(0, 16) });
  const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#C2410C"/><path d="M313 136a86 86 0 0 0-115 111L72 373l67 67 126-126a86 86 0 0 0 111-115l-55 55-51-13-13-51z" fill="none" stroke="#fff" stroke-width="34" stroke-linejoin="round"/></svg>`;
  await fs.writeFile(path.join(svgDir, 'logo.svg'), logo);
  jobs.push({ svg: 'logo.svg', png: 'img/logo-512.png', w: 512, h: 512, hash: sha(logo + '512').slice(0, 16) });
  jobs.push({ svg: 'logo.svg', png: 'apple-touch-icon.png', w: 180, h: 180, hash: sha(logo + '180').slice(0, 16) });
  jobs.push({ svg: 'logo.svg', png: 'favicon-32.png', w: 32, h: 32, hash: sha(logo + '32').slice(0, 16) });
  const done = await readJson(P('public', 'img', '.rendered.json'), {});
  const todo = jobs.filter((j) => done[j.png] !== j.hash);
  await fs.writeFile(P('build', 'image-jobs.json'), JSON.stringify({ all: jobs, todo }, null, 1));

  // Worker 용 리다이렉트 표
  const redirects = {};
  const old = await readJson(P('content/ref/old-urls.json'), { categories: [], services: [], regions: [] });
  for (const k of old.categories) { const v = OLD_CATEGORY_MAP[k]; if (v !== null) redirects[`/category/${k}`] = v || '/'; }
  for (const [k, v] of Object.entries(GUIDE_ALIAS_MAP)) {
    if (!bySlug[v.slice(7)]) throw new Error(`가이드 별칭 대상이 없습니다: ${k} -> ${v}`);
    redirects[`/guide/${k}`] = v;
  }
  const oldServices = {};
  for (const s of old.services) oldServices[s] = OLD_SERVICE_MAP[s] || '/';
  for (const [s, v] of Object.entries(OLD_SERVICE_MAP)) oldServices[s] = v;
  for (const [, v] of Object.entries(oldServices)) if (v !== '/' && v.startsWith('/guide/') && !bySlug[v.slice(7)]) console.warn('! 리다이렉트 대상 가이드 없음: ' + v);
  await fs.writeFile(P('worker', 'generated.js'), `// 자동 생성(scripts/build.mjs). 손으로 고치지 마세요.\nexport const REDIRECTS = ${JSON.stringify(redirects)};\nexport const OLD_SERVICES = ${JSON.stringify(oldServices)};\nexport const GUIDE_SLUGS = ${JSON.stringify(guides.map((g) => g.slug))};\nexport const AREA_CITY = ${JSON.stringify(await readJson(P('content/ref/old-region-city.json'), {}))};\nexport const LOCAL_PAGES = ${JSON.stringify(local.pages.map((x) => x.city + '/' + x.svc))};\nexport const GUIDE_SVC = ${JSON.stringify(local.byGuide)};\nexport const BUILD = ${JSON.stringify({ at: now, guides: guides.length })};\n`);

  await fs.writeFile(P('data', 'pubdates.json'), JSON.stringify(pub, null, 1));

  // 요약 + 배포용 파일 목록(Workers 정적 파일 업로드 형식)
  let files = 0, bytes = 0;
  const manifest = {};
  const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };
  const walk = async (d) => {
    for (const e of await fs.readdir(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) { await walk(f); continue; }
      if (e.name.startsWith('.')) { await fs.rm(f); continue; }
      const buf = await fs.readFile(f);
      const ext = path.extname(e.name);
      const rel = '/' + path.relative(DIST, f).split(path.sep).join('/');
      manifest[rel] = { hash: sha(buf.toString('base64') + ext.slice(1)).slice(0, 32), size: buf.length, type: MIME[ext] || 'application/octet-stream' };
      files++; bytes += buf.length;
    }
  };
  await walk(DIST);
  await fs.writeFile(P('build', 'assets-manifest.json'), JSON.stringify(manifest, null, 1));
  const linked = guides.reduce((n, g) => n + [...(g.materials || []), ...(g.tools || [])].filter((it) => coupang[String(it.coupang_query || '').trim()]?.short_link).length, 0);
  console.log(JSON.stringify({ guides: guides.length, qa: qa.length, qaSkipped: qaSkipped.length, missing: missing.length, pages: pages.length + 1, files, kb: Math.round(bytes / 1024), coupangLinkedItems: linked, imagesToRender: todo.length }));
}

main().catch((e) => { console.error(e); process.exit(1); });
