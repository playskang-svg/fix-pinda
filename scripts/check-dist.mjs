// 빌드 결과(dist) 점검: 내부 링크, JSON-LD, 금지어, 제휴 고지, 메타 길이
// node scripts/check-dist.mjs
import fs from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve('dist');
const files = [];
async function walk(d) {
  for (const e of await fs.readdir(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) await walk(f); else files.push(f);
  }
}
await walk(DIST);
const rel = (f) => '/' + path.relative(DIST, f).split(path.sep).join('/');
const exists = new Set(files.map(rel));
const resolves = (p) => {
  const clean = decodeURIComponent(p.split('#')[0].split('?')[0]);
  if (clean === '/') return exists.has('/index.html');
  if (exists.has(clean)) return true;
  const noSlash = clean.replace(/\/$/, '');
  return exists.has(noSlash + '.html') || exists.has(noSlash + '/index.html');
};

const problems = [];
const stats = { pages: 0, links: 0, ld: 0, coupangPages: 0, quotePages: 0 };
const BANNED = [/숨고/, /고수/, /100%\s*(보장|해결)/, /무조건/, /최저가 보장/];
for (const f of files.filter((x) => x.endsWith('.html') && !/[\\/]naver[0-9a-f]+\.html$/.test(x))) {
  const r = rel(f);
  const html = await fs.readFile(f, 'utf8');
  stats.pages++;
  // 내부 링크
  for (const m of html.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
    const u = m[1].replace(/&amp;/g, '&');
    if (u.startsWith('//') || u.startsWith('/api/') || u.startsWith('/cdn-cgi/')) continue;
    stats.links++;
    if (!resolves(u)) problems.push(`${r}: 깨진 내부 링크 ${u}`);
  }
  // JSON-LD
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    stats.ld++;
    try { JSON.parse(m[1]); } catch (e) { problems.push(`${r}: JSON-LD 파싱 실패 ${e.message}`); }
  }
  // 금지어(화면 텍스트만: 태그·주소 제거 후)
  const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  for (const b of BANNED) if (b.test(text)) problems.push(`${r}: 금지어 ${b}`);
  // 제휴 고지
  const hasCp = /link\.coupang\.com/.test(html);
  const hasLp = /lpweb\.kr|click\.linkprice/.test(html);
  if (hasCp) { stats.coupangPages++; if (!/쿠팡 파트너스 활동의 일환으로/.test(text)) problems.push(`${r}: 쿠팡 고지 문구 없음`); }
  if (hasLp) stats.quotePages++;
  if ((hasCp || hasLp) && !/수수료/.test(text)) problems.push(`${r}: 수수료 고지 없음`);
  // rel 속성
  for (const m of html.matchAll(/<a [^>]*href="https?:\/\/(?:link\.coupang\.com|lpweb\.kr)[^"]*"[^>]*>/g)) {
    if (!/rel="[^"]*sponsored/.test(m[0])) problems.push(`${r}: 제휴 링크에 rel=sponsored 없음`);
  }
  // 메타
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const robots = (html.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || '';
  if (!/noindex/.test(robots)) {
    if (!title) problems.push(`${r}: title 없음`);
    if (!desc) problems.push(`${r}: description 없음`);
    if (desc.length > 160) problems.push(`${r}: description ${desc.length}자`);
    if (!/<link rel="canonical"/.test(html)) problems.push(`${r}: canonical 없음`);
    if ((html.match(/<h1[\s>]/g) || []).length !== 1) problems.push(`${r}: h1 개수 ${(html.match(/<h1[\s>]/g) || []).length}`);
  }
  // 이미지 크기 속성
  for (const m of html.matchAll(/<img [^>]*>/g)) if (!/width="\d+"/.test(m[0]) || !/height="\d+"/.test(m[0])) problems.push(`${r}: width/height 없는 img`);
}
console.log(JSON.stringify(stats));
console.log(problems.length ? problems.slice(0, 60).join('\n') + (problems.length > 60 ? `\n… 외 ${problems.length - 60}건` : '') : '문제 없음');
process.exitCode = problems.length ? 1 : 0;
