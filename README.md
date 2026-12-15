# 수리핀다 (fix.pinda.kr)

집수리 셀프시공 가이드 사이트. 가이드마다 난이도·시간·셀프 재료비 vs 업체 비용, 영상 구간, 순서도, 준비물(쿠팡 파트너스), 전문가 견적(링크프라이스 경유 견적 비교 서비스)을 한 페이지에 둔다.
PRD: `fix_pinda_kr_prd_seo.md` (2026-12-11). PRD의 Next.js/Supabase 대신 **정적 사전 렌더 + 얇은 Cloudflare Worker**로 만들었다(EmDash DB 읽기 한도 문제 해소, TTFB 최소).

## 구조

| 경로 | 내용 |
|-|-|
| `content/keywords.json` | 카테고리 4개, 이사 단계 4개, 가이드 50편 정의(slug·키워드·쿠팡 검색어·견적 서비스 slug) |
| `content/guides/{slug}.json` | 가이드 본문 데이터. 규격은 `docs/GUIDE_SPEC.md`, 검사는 `node scripts/validate-guide.mjs [파일]` |
| `content/ref/` | 옛 사이트 URL 목록(301 매핑용), 견적 플랫폼 가격 자료 |
| `data/coupang-links.json` | 쿠팡 간편링크 발급 결과(검색어별). `scripts/coupang-issue.js` 가 채움 |
| `data/pubdates.json` | 가이드별 최초 발행일·내용 해시(수정일 자동 계산) |
| `src/` | 템플릿(`pages.mjs`, `layout.mjs`), 순서도·OG 이미지 SVG(`flow.mjs`), 구조화 데이터(`schema.mjs`), 설정(`config.mjs`) |
| `scripts/build.mjs` | `dist/` 생성 + 사이트맵(카테고리별 분할)·RSS·robots·llms.txt + `worker/generated.js`(리다이렉트 맵) + `build/assets-manifest.json` |
| `worker/index.js` | www→apex, 옛 URL 301, 제휴문의 API·접수함, 계절 블록(10~3월 겨울), 보안 헤더, workers.dev 등 비운영 호스트 noindex |

## 작업 순서

```powershell
node scripts\validate-guide.mjs            # 가이드 전체 검사(금지어·필수 항목)
node scripts\build.mjs                     # 전체 빌드(가이드 50편 다 있어야 통과, 임시로는 --allow-missing)
node scripts\serve.mjs 8787                # 로컬 미리보기 http://127.0.0.1:8787 (제휴문의 POST 는 스텁)
```

Aside REPL 전용(브라우저·외부망 필요):

```js
// 1) 쿠팡 간편링크 발급(partners.coupang.com 탭, 계정 AF8819972 확인 후). 호출 간 6초 간격, remain 0 까지 반복
eval(await fs.readFile('C:/Window_DEV/fix-pinda/scripts/coupang-issue.js','utf8')); await FIXCP.run(95000);
// 2) 순서도·OG 이미지 PNG 렌더(아무 탭) → 끝나면 build.mjs 한 번 더(매니페스트 갱신)
eval(await fs.readFile('C:/Window_DEV/fix-pinda/scripts/render-images.js','utf8')); await FIXIMG.run(page, 95000);
// 3) 배포(Cloudflare API 직접 호출. Bash 는 외부망이 막혀 wrangler 불가)
eval(await fs.readFile('C:/Window_DEV/fix-pinda/scripts/deploy-api.js','utf8'));
await FIXDEPLOY.deploy({ token, account: '46e32ce3c5a1842cb57082e1abaf8a05', kvId: '143c3a2d5c334d54b977264d6c6951b3', mailTo, inboxPass, salt });
```

- 토큰: `%APPDATA%/xdg.config/.wrangler/config/default.toml` 의 `oauth_token`(1시간). 만료되면 refresh_token 으로 갱신하고 같은 파일에 다시 쓴다(다른 작업도 같은 파일을 씀).
- `mailTo` 는 Email Routing 에 검증된 목적지 주소, `inboxPass`·`salt` 는 `memory/vault-credentials.json` → `siteAdmins` 의 `fix.pinda.kr` 항목.
- Worker 이름 `fix-pinda-site`, 미리보기 https://fix-pinda-site.playskang.workers.dev (noindex).
- 운영 도메인 연결: `FIXDEPLOY.attachDomain({ token, account, zoneId: 'e98bf5482de5d1b20ab96bd271f95169' })`.
  **되돌리기:** 같은 함수에 `service: 'fix-pinda-cms'` (옛 EmDash Worker, 지우지 않고 남겨 둠).

## 제휴문의 창구

- `/partner` 폼 → `POST /api/partner` → KV(`fix-pinda-partner`)에 저장 + `contact@pinda.kr` 포워딩 목적지로 알림 메일(답장하면 문의자에게 감).
- 접수함: `/partner/inbox` (Basic 인증, 아이디 `admin`, 비밀번호는 vault). 처리 완료·삭제 가능. 보관 400일 후 자동 삭제.
- 스팸 방지: 숨은 입력칸, 2.5초 미만 제출 차단, 링크 4개 초과 차단, 같은 IP 시간당 5건.

## 수익 블록 규칙

- 쿠팡파트너스(주수입): 준비물 카드(예시 상품명, 가격 미표시) + 블록 하단 파트너스 고지를 가이드 상단 CTA·본문·카드·스티키에서 가장 먼저 배치. 실제 발급된 `data/coupang-links.json` 링크만 사용. 난이도 5는 구매 링크 미표시.
- 부수입(견적·세시간전·쇼핑커넥트): 쿠팡 준비물 아래/뒤에 보조 배치. 세시간전·쇼핑커넥트는 실제 발급 링크가 있을 때만 추가하고 링크를 만들거나 고치지 않는다.
- 견적: 링크프라이스 딥링크(`u_id=fix_{slug}`), 준비물 블록보다 아래에 배치. 화면 문구는 "외부 견적 비교 서비스"(상호 미표기), 후기 캡처·보장 문구 금지.
- 출처의 견적 플랫폼 주소도 링크프라이스 경유(`rel="sponsored"`, "(제휴 링크)" 표기).
- 발급된 제휴 링크는 직접 열거나 fetch 하지 않는다(자기 클릭).

## 지역 업체 추천(가이드 하단)

- 데이터: `content/local/{city}/{service}.json` (도시·분야·제외 업체는 `content/local/_config.json`)
- 규격·원칙: `docs/LOCAL_SPEC.md` (네이버 플레이스 공개 리뷰를 읽고 우리 말로 요약, 리뷰 문장 복사·지어내기·전화번호 금지, 리뷰 수 순, 광고 아님 고지)
- 검사: `node scripts/validate-local.mjs content/local/cheonan/*.json`
- 페이지: `/local/{city}`, `/local/{city}/{service}`, `sitemap-local.xml`. 업체 1곳뿐인 분야 페이지는 noindex(2곳 이상이면 자동 색인)
- 수리위키·배터리콜(협업 사이트)은 넣지 않는다.
- 옛 `/area/{동네}`, `/{서비스}/{동네}` 주소는 해당 도시 데이터가 있으면 지역 페이지로 302.
