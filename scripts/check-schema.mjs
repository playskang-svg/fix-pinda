// 가이드 페이지 구조화 데이터 점검: HowTo 단계, Breadcrumb, 외부 영상 임베드 없음
// node scripts/check-schema.mjs
import fs from 'node:fs';

const bad = [];
let n = 0;
for (const f of fs.readdirSync('dist/guide')) {
  const h = fs.readFileSync('dist/guide/' + f, 'utf8');
  const m = h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!m) { bad.push(f + ' JSON-LD 없음'); continue; }
  const g = JSON.parse(m[1])['@graph'];
  const type = (t) => g.find((x) => [].concat(x['@type']).includes(t));
  n++;
  if (type('VideoObject')) bad.push(f + ' VideoObject 있음');
  if (/youtube\.com\/embed|youtube-nocookie\.com\/embed|i\.ytimg\.com/.test(h)) bad.push(f + ' 외부 영상 임베드 있음');
  const ht = type('HowTo');
  if (!ht || !(ht.step || []).length) bad.push(f + ' HowTo 단계 없음');
  else if (ht.step.some((s) => !s.name || !s.text)) bad.push(f + ' HowTo 단계 빈 칸');
  const bc = type('BreadcrumbList');
  if (!bc || (bc.itemListElement || []).length < 3) bad.push(f + ' Breadcrumb');
}
console.log('guides', n, 'issues', bad.length);
if (bad.length) console.log(bad.slice(0, 30).join('\n'));
process.exitCode = bad.length ? 1 : 0;
