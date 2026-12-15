// 지역 업체 데이터 검사: node scripts/validate-local.mjs [파일...]  (인자 없으면 content/local 전체)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/local/_config.json'), 'utf8'));
const BANNED = ['최고', '1위', '보장', '무조건', '강추', '완벽', '숨고', '고수'];
let files = process.argv.slice(2);
if (!files.length) {
  const base = path.join(ROOT, 'content/local');
  for (const c of fs.readdirSync(base, { withFileTypes: true })) if (c.isDirectory()) for (const f of fs.readdirSync(path.join(base, c.name))) if (f.endsWith('.json')) files.push(path.join(base, c.name, f));
}
let bad = 0;
for (const f of files) {
  const errs = [];
  let d;
  try { d = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { console.log(`FAIL ${f}: JSON ${e.message}`); bad++; continue; }
  const [city, svc] = [path.basename(path.dirname(f)), path.basename(f, '.json')];
  if (d.city !== city || !cfg.cities[city]) errs.push('city 불일치/미등록');
  if (d.service !== svc || !cfg.services[svc]) errs.push('service 불일치/미등록');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.checked_at || '')) errs.push('checked_at');
  if (!d.intro || d.intro.length < 30) errs.push('intro 짧음');
  const bs = d.businesses || [];
  if (bs.length < 1 || bs.length > 6) errs.push(`businesses ${bs.length}개`);
  const names = new Set();
  bs.forEach((b, i) => {
    const at = `businesses[${i}]`;
    if (!b.name) errs.push(at + '.name');
    if (names.has(b.name)) errs.push(at + ' 중복');
    names.add(b.name);
    if (!/^https:\/\/m\.place\.naver\.com\/place\/\d+\/home$/.test(b.place_url || '')) errs.push(at + '.place_url 형식');
    if (!(b.visitor_reviews >= 10 || b.blog_reviews >= 5)) errs.push(at + ' 리뷰 수 기준 미달');
    if (!b.summary || b.summary.length < 40) errs.push(at + '.summary 짧음');
    if (!(b.good || []).length) errs.push(at + '.good 없음');
    if (/\d{2,4}-\d{3,4}-\d{4}/.test(JSON.stringify(b))) errs.push(at + ' 전화번호 같은 값');
    if (cfg.exclude.some((x) => (b.name || '').toLowerCase().includes(x.toLowerCase()))) errs.push(at + ' 제외 업체');
    const quotes = (JSON.stringify([b.summary, b.good, b.watch]).match(/[“"'‘][^“"'‘”’]{1,40}[”"'’]/g) || []).filter((q) => q.length > 3);
    if (quotes.length > 2) errs.push(at + ` 인용 ${quotes.length}개`);
    if (quotes.some((q) => q.length > 19)) errs.push(at + ' 인용이 15자 넘음');
  });
  const text = JSON.stringify({ intro: d.intro, tips: d.tips, b: bs.map((b) => [b.summary, b.good, b.watch, b.services]) });
  for (const w of BANNED) if (text.includes(w)) errs.push('금지어 ' + w);
  if (errs.length) { bad++; console.log(`FAIL ${path.relative(ROOT, f)}: ${errs.join(' / ')}`); } else console.log(`OK ${path.relative(ROOT, f)} (${bs.length}곳)`);
}
process.exitCode = bad ? 1 : 0;
