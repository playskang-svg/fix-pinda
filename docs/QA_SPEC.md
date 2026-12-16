# 설치 Q&A 페이지 작성 규격 (v1, 2026-12-16)

수리핀다(fix.pinda.kr)의 `/qa/{slug}` 페이지 한 장 = 네이버 지식iN에서 실제로 많이 묻는 **설치 질문 하나**에 답하는 글입니다.
키워드 목록: `content/ref/qa-keywords.json` (id, keyword, 비슷한 검색어 alts, 지식iN 질문 수, 최근 질문 제목 예시).

목표는 세 가지입니다.
- **SEO**: 검색어(keyword)를 제목·첫 문단·소제목에 자연스럽게 넣고, 다른 Q&A·가이드와 내용이 겹치지 않게 그 질문에만 집중.
- **AEO**: 첫 2~3문장(answer)만 읽어도 답이 되게. 숫자·조건·결론을 먼저.
- **GEO**(AI 답변 인용): 짧고 단정한 사실 문장, 표로 정리한 핵심 수치(key_facts), 출처(sources) 명시, 체험담·과장 없음.

## 1. 결과 파일

- 경로: `C:\Window_DEV\github\fix-pinda\content\qa\{slug}.json` (UTF-8, 들여쓰기 2칸)
- 다 쓰면 검사: `node C:\Window_DEV\github\fix-pinda\scripts\validate-qa.mjs C:\Window_DEV\github\fix-pinda\content\qa\{slug}.json` → `OK` 가 나올 때까지 고칩니다.
- 맡은 id 외의 파일·폴더는 만들거나 고치지 않습니다.

## 2. JSON 형식

```jsonc
{
  "id": "q013",                               // qa-keywords.json 의 id 그대로
  "keyword": "세탁기 설치",                    // qa-keywords.json 의 keyword 그대로
  "slug": "washing-machine-install",          // 영어 소문자·숫자·하이픈, 3~60자. keyword 뜻 그대로(번역). 다른 id와 겹치지 않게 구체적으로
  "topic": "appliance",                       // 아래 표의 키 하나
  "question": "세탁기 설치, 직접 해도 될까? 수전 연결부터 수평까지",   // H1. 질문형 또는 '~하는 법', keyword 핵심 단어 포함, 12~45자
  "title": "세탁기 설치 방법: 급수·배수 연결과 수평 맞추기 순서",     // 검색 결과 제목. keyword 를 앞쪽에, 15~45자(사이트명은 자동으로 붙음)
  "answer": "120~260자. 첫 문장에서 질문에 바로 답합니다(예: 네, ~면 직접 할 수 있어요 / 보통 ~원 / ~cm 이상). 이어서 조건·예외를 1~2문장.",
  "diy": "yes",                               // yes = 직접 가능 / caution = 조건부(경험·공구 필요) / no = 맡겨야 함(자격·가스·전기공사·대형 가전 배송설치 등)
  "key_facts": [                              // 4~6개. 한눈 표. label 2~10자, value 4~60자. 숫자는 근거 있는 것만(범위 OK)
    { "label": "누가 설치", "value": "구매처 배송 기사(대부분 무료), 이사 땐 이사업체 또는 셀프" },
    { "label": "소요 시간", "value": "직접 하면 30분~1시간" }
  ],
  "sections": [                               // 3~5개. 질문에 딸린 하위 궁금증 순서대로(결정 기준 → 준비 → 방법 → 비용/규정 등)
    { "h2": "소제목(질문형 권장, 8~40자)", "paras": ["문단 40~220자", "..."], "list": ["선택. 항목 5~80자, 2~6개"] }
  ],
  "steps": [                                  // diy 가 yes/caution 이고 절차가 있는 질문이면 4~7단계. 아니면 [] (예: '설치 비용', '설치 기준' 질문)
    { "name": "단계 이름(25자 이내)", "text": "1~3문장. mm·cm·분 같은 숫자로 구체적으로." }
  ],
  "cautions": ["주의할 점 2~4개, 각 15~110자"],
  "faq": [ { "q": "지식iN 최근 질문을 일반화한 질문(10~60자)", "a": "1~3문장, 30~240자" } ],   // 3~5개. qa-keywords 의 kin_questions 제목을 참고해 실제로 묻는 말로
  "cost": {                                   // 선택. 비용이 핵심인 질문이면 넣기. 근거 없으면 빼고 본문에서도 금액 단정 금지
    "min": 50000, "max": 110000, "basis": "출장비 포함, 1대 기준",
    "source_label": "전문가 견적 플랫폼 공개 가격", "source_url": "https://soomgo.com/prices/...", "checked": "2026-11-02"
  },
  "quote_service": "에어컨-설치-수리",         // 아래 목록 중 하나 또는 null(맡길 업체 유형이 목록에 없을 때)
  "related_guides": ["bidet-install"],        // 0~3개. 아래 기존 가이드 slug 중 정말 관련 있는 것만
  "related_keywords": ["함께 찾는 말 3~8개. qa-keywords 의 alts 를 우선"],
  "sources": [ { "title": "자료 이름", "url": "https://..." } ],   // 1개 이상(가능하면 2개). 아래 규칙
  "notes": "편집자 메모(화면에 안 나감). 확인 못 한 것, 근거 계산"
}
```

### topic 키
| 키 | 이름 | 예 |
|-|-|-|
| appliance | 가전 설치 | 냉장고, 세탁기, 건조기, 워시타워, 식기세척기, 정수기, 음식물처리기, 김치냉장고 |
| aircon | 에어컨·냉난방 | 에어컨, 실외기, 시스템에어컨, 보일러, 온수기, 난방필름, 라디에이터, 전열교환기 |
| bath | 욕실·수도 | 변기, 세면대, 수전, 샤워기, 욕조, 샤워부스, 트랩, 배수구, 환풍기(욕실) |
| kitchen | 주방 | 싱크대, 후드, 가스레인지, 인덕션, 전기레인지 |
| electric | 전기·조명 | 방등, 매입등, LED, 센서등, 콘센트, 스위치, 누전차단기, 멀티탭, 실링팬 |
| network | 인터넷·보안 | 공유기, 랜선, 랜포트, 셋톱박스, 안테나, CCTV, 홈캠, 인터폰, 비디오폰, 초인종 |
| window | 창호·커튼 | 커튼, 블라인드, 롤스크린, 커튼레일, 방충망, 모기장, 방범창, 문풍지, 뽁뽁이 |
| door | 문·도어락 | 방문, 문틀, 도어락, 손잡이, 도어클로저, 중문, 도어스토퍼 |
| storage | 가구·수납 | 선반, 행거, 붙박이장, 수납장, 욕실장, 액자, TV 거치대, 모니터암, 빨래건조대 |
| floor | 바닥·벽 | 장판, 강마루, 타일, 몰딩, 걸레받이, 시트지, 줄눈, 방음재 |
| outdoor | 실외·베란다 | 데크, 펜스, 어닝, 차양, 태양광, 전기차 충전기, 베란다 |
| safety | 안전·가스 | 소화기, 화재감지기, 가스차단기, 가스배관, 가스밸브, 안전손잡이, 경사로, 계단 난간 |

### quote_service 목록 (외부 견적 비교 서비스 분야. 이 중에서만)
블라인드-커튼-설치-수리, 방충망-설치-수리, 문-설치-수리, 벽걸이TV-설치-철거, 못박기-및-액자설치, 가구-조립, 인테리어-필름-시공, 마루-보수, 창문-설치-수리, 단열-결로-시공, 외풍차단틈막이-시공, 단열필름-시공, 보일러-설치-수리, 수도-설치-수리, 긴급-싱크대-수도꼭지-고장-누수, 악취-제거, 집-수리, 코킹-시공, 줄눈-시공, 하수구-청소, 환풍기-교체-설치, 전등교체-설치, 전기-배선-설치-수리, 열쇠-도어락-설치-수리, 조명-인테리어, 인덕션-설치, 식기세척기-설치-수리, 에어컨-설치-수리

### 기존 가이드 slug (related_guides 후보, 자세한 셀프 방법·준비물 링크가 있는 글)
gypsum-board-curtain-rod(석고보드 커튼봉), concrete-curtain-rail(콘크리트 커튼레일), blind-install(블라인드), no-drill-curtain-bracket(무타공 커튼 브라켓), roll-screen-install(롤방충망), window-screen-mesh-replace(방충망 망갈이), door-handle-replace(방문 손잡이), door-hinge-replace(경첩), door-closer-adjust(도어클로저), wall-tv-cable-hide(벽걸이TV 선정리), floating-shelf-install(무지주 선반), system-hanger-install(시스템 행거), door-sheet-film(방문 시트지), floor-dent-repair(마루 찍힘), window-roller-replace(창문 롤러), window-bubble-wrap(뽁뽁이), window-frame-weatherstrip(창틀 모헤어), door-bottom-draft-stopper(현관 틈막이), foam-brick-insulation(단열 폼블럭), anti-condensation-paint(결로 페인트), window-insulation-film(단열 필름), windproof-vinyl(방풍 비닐), boiler-manifold-air-bleed(보일러 분배기 에어빼기), pipe-heat-cable(동파 열선), louver-window-draft(루버창 외풍), filter-shower-head-replace(필터 샤워기), wall-shower-faucet-replace(벽붙이 샤워수전), basin-faucet-replace(세면대 수전), kitchen-faucet-replace(싱크대 수전), basin-popup-ptrap(세면대 폽업·P트랩), drain-odor-trap(하수구 냄새 트랩), toilet-seat-replace(변기 커버), bidet-install(비데), bathroom-silicone-redo(욕실 실리콘), tile-grout-redo(타일 줄눈), toilet-tank-parts(변기 부속), washing-machine-faucet(세탁기 수전), clogged-drain(배수구 막힘), toilet-clog(변기 막힘), bathroom-fan-replace(욕실 환풍기), led-ceiling-light-replace(LED 방등·거실등), outlet-switch-cover-replace(콘센트·스위치), digital-door-lock-install(디지털 도어락), pendant-light-install(펜던트 조명), entrance-sensor-light(현관 센서등), sink-t5-indirect-light(싱크대 간접조명), induction-direct-wiring(인덕션 전용회로), dishwasher-kickplate-cut(식기세척기 걸레받이 타공), aircon-pipe-finish(에어컨 배관 구멍 마감), intercom-replace(인터폰 교체)

## 3. 내용 규칙

- **질문 하나에 집중.** "세탁기 설치 비용"이면 비용이 주인공(누가·얼마·무엇에 따라 달라지는지·추가 비용 항목), 방법은 짧게. "세탁기 설치 위치"면 위치 조건(급수·배수·콘센트·바닥·간격). 같은 대상의 다른 질문(설치/비용/시간/위치)이 서로 복사본이 되면 안 됩니다. 첫 문단과 소제목이 다르게.
- **비슷한 검색어(alts)** 는 related_keywords 에 넣고, 본문에도 1~2번 자연스럽게.
- **지식iN 질문(kin_questions)** 은 독자가 실제로 헷갈리는 지점입니다. FAQ와 sections 에 반영하되, 질문 글을 베끼거나 지식iN 링크를 넣지 않습니다.
- 길이: answer + sections + steps + faq 합쳐 1,300~2,800자.
- 숫자 규칙
  - 업체 비용은 `content/ref/soomgo-prices.json`(2026-11-02 확인, 출장비 포함 공개 평균·최소·최대)에 맞는 항목이 있을 때만 cost 에 쓰고 source_url 은 `https://soomgo.com/prices/` 아래 실제 주소 대신 `https://soomgo.com/prices` 를 써도 됩니다. 다른 금액은 제조사·공공기관·언론 기사 등 실제로 확인한 자료가 있을 때만, 범위로, sources 에 그 주소를 넣고 씁니다. 확인 못 하면 "업체·지역마다 달라요, 견적으로 확인" 처럼 쓰고 금액을 지어내지 않습니다.
  - 규격·거리·높이(예: 실외기 이격, 소화기 높이, 콘센트 높이, 화재감지기 면적)는 근거(법령·고시·제조사 설명서·공공기관)를 찾아 sources 에 넣고 씁니다. 법령 숫자는 국가법령정보센터(law.go.kr)나 소방청·국토부·산업부·한국전기안전공사·한국가스안전공사 자료로 확인합니다. 집마다 다르면 "보통", "대부분"으로 범위를 씁니다.
  - 제품별(브랜드·모델) 설명은 쓰지 않습니다. "제조사 설명서의 설치 치수를 확인하세요"처럼 일반화합니다.
- **안전**
  - 가스(가스레인지·가스배관·가스차단기·가스보일러·가스온수기): 직접 연결·이설 금지. diy 는 `no`. 도시가스사·가스시공업체에 맡기는 절차, 준비할 것, 확인할 것 위주. 근거는 한국가스안전공사·도시가스사·법령.
  - 전기: 콘센트·스위치·등기구 교체 같은 경미한 작업은 차단기 내림 + 검전기 확인 필수 단계. 새 회로·차단기 증설·배선 연장·전기차 충전기·태양광은 전기공사업체 몫(diy `no` 또는 `caution`).
  - 물: 앵글밸브/메인 밸브 잠금, 연결 후 누수 점검 단계를 넣습니다.
  - 대형 가전(냉장고·세탁기·건조기·워시타워·시스템에어컨·스탠드 에어컨)은 보통 판매처 배송 설치가 기본이라는 점을 먼저 알려 주고, 이사·재설치 때 할 일 중심으로 씁니다. 벽 타공·실외기 앵글·고소 작업은 셀프 금지.
- **sources**: 제조사 공식 설치 안내, 법령·공공기관, 한국소비자원, 공신력 있는 언론 기사, 기존 수리핀다 가이드(https://fix.pinda.kr/guide/{slug}) 등. 지식iN·블로그 후기는 출처로 쓰지 않습니다. 열어서 실제로 내용을 확인한 주소만.

## 4. 글쓰기 규칙 (GUIDE_SPEC 과 같음)

- 해요체. 문장은 짧게. 같은 어미를 세 문장 연속 쓰지 않습니다.
- 직접 겪은 척 금지: "해보니", "써보니", "제가", "저희 집", "더라고요", "후기" 같은 말을 쓰지 않습니다.
- 금지어: `숨고`, `고수`, `최저가 보장`, `무조건`, `100%`, `내돈내산`, `완벽한`, `최고`, `1위`, 줄표 `—`. 과장·보장 표현도 쓰지 않습니다.
- "다양한", "효과적인", "중요합니다", "~할 수 있습니다" 같은 빈말을 줄이고 구체적인 숫자·행동으로 씁니다.
- AI 티 나는 패턴 금지: "~뿐만 아니라 ~도", "결론적으로", "~라고 할 수 있어요", 의미 없는 세 개 나열, "~는 것이 아니라 ~입니다" 반전 문장.
- 업체 상호(서비스명) 쓰지 않습니다. 외부 견적 서비스는 화면에 "외부 견적 비교 서비스"로만 나옵니다.
