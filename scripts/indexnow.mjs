// IndexNow 제출: 라이브 사이트맵의 모든 URL을 IndexNow(공용)와 네이버 서치어드바이저 엔드포인트에 알린다.
// 키 파일: public/8f3c1e7a4b9d4c62a1f05e7d3b6c9a24.txt (https://fix.pinda.kr/8f3c1e7a4b9d4c62a1f05e7d3b6c9a24.txt 에서 200 확인)
// 사용: node scripts/indexnow.mjs [--dry-run]
const HOST = 'fix.pinda.kr';
const KEY = '8f3c1e7a4b9d4c62a1f05e7d3b6c9a24';
const dryRun = process.argv.includes('--dry-run');

async function locs(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

const subs = await locs(`https://${HOST}/sitemap.xml`);
const urlList = [...new Set((await Promise.all(subs.map(locs))).flat())];
console.log(`sitemap ${subs.length}개, URL ${urlList.length}개`);
if (dryRun) { console.log(urlList.join('\n')); process.exit(0); }

const body = JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList });
let failed = 0;
for (const endpoint of ['https://api.indexnow.org/indexnow', 'https://searchadvisor.naver.com/indexnow']) {
  try {
    const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body });
    console.log(`${endpoint} -> ${res.status}`);
    if (res.status !== 200 && res.status !== 202) failed++;
  } catch (e) {
    console.log(`${endpoint} -> 오류 ${e.message}`);
    failed++;
  }
}
process.exitCode = failed ? 1 : 0;
