// 가이드 페이지 구조화 데이터 점검: VideoObject(필수 항목, 구간 순서), HowTo 단계, Breadcrumb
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
  const v = type('VideoObject');
  if (!v) bad.push(f + ' VideoObject 없음');
  else {
    for (const k of ['name', 'thumbnailUrl', 'uploadDate', 'description', 'embedUrl']) if (!v[k]) bad.push(f + ' video.' + k + ' 없음');
    if (v.uploadDate && !/^\d{4}-\d{2}-\d{2}/.test(v.uploadDate)) bad.push(f + ' uploadDate 형식 ' + v.uploadDate);
    const c = v.hasPart || [];
    for (let i = 1; i < c.length; i++) if (c[i].startOffset <= c[i - 1].startOffset) bad.push(f + ' 구간 순서');
    if (c.some((x) => !(x.endOffset > x.startOffset))) bad.push(f + ' 구간 끝 시각');
    if (c.some((x) => !/\?t=\d+$/.test(x.url || ''))) bad.push(f + ' 구간 url');
  }
  const ht = type('HowTo');
  if (!ht || !(ht.step || []).length) bad.push(f + ' HowTo 단계 없음');
  else if (ht.step.some((s) => !s.name || !s.text)) bad.push(f + ' HowTo 단계 빈 칸');
  const bc = type('BreadcrumbList');
  if (!bc || (bc.itemListElement || []).length < 3) bad.push(f + ' Breadcrumb');
}
console.log('guides', n, 'issues', bad.length);
if (bad.length) console.log(bad.slice(0, 30).join('\n'));
const one = JSON.parse(fs.readFileSync('dist/guide/blind-install.html', 'utf8').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
console.log(JSON.stringify(one['@graph'].find((x) => x['@type'] === 'VideoObject')).slice(0, 600));
