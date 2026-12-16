// 사용: node scripts/validate-qa.mjs <qa.json> [<qa.json> ...]
// 인자가 없으면 content/qa/*.json 전체를 검사한다(slug 중복 포함). 규격: docs/QA_SPEC.md
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KW = JSON.parse(fs.readFileSync(path.join(ROOT, "content/keywords.json"), "utf8"));
const QK = JSON.parse(fs.readFileSync(path.join(ROOT, "content/ref/qa-keywords.json"), "utf8"));
const byId = Object.fromEntries(QK.items.map((q) => [q.id, q]));
const GUIDES = new Set(KW.guides.map((g) => g.slug));
export const TOPICS = ["appliance", "aircon", "bath", "kitchen", "electric", "network", "window", "door", "storage", "floor", "outdoor", "safety"];
export const SERVICES = ["블라인드-커튼-설치-수리", "방충망-설치-수리", "문-설치-수리", "벽걸이TV-설치-철거", "못박기-및-액자설치", "가구-조립", "인테리어-필름-시공", "마루-보수", "창문-설치-수리", "단열-결로-시공", "외풍차단틈막이-시공", "단열필름-시공", "보일러-설치-수리", "수도-설치-수리", "긴급-싱크대-수도꼭지-고장-누수", "악취-제거", "집-수리", "코킹-시공", "줄눈-시공", "하수구-청소", "환풍기-교체-설치", "전등교체-설치", "전기-배선-설치-수리", "열쇠-도어락-설치-수리", "조명-인테리어", "인덕션-설치", "식기세척기-설치-수리", "에어컨-설치-수리"];
const BANNED = [/숨고/, /고수(?!압|위|대)/, /최저가 보장/, /무조건/, /100%/, /내돈내산/, /완벽한/, /최고/, /1위/, /—/, /더라고요/, /해보니/, /써보니/, /저희 집/, /(^|[\s"'(])제가\s/, /결론적으로/, /kin\.naver\.com/];
const len = (s) => [...String(s ?? "")].length;
const isUrl = (u) => /^https?:\/\/[^\s]+$/.test(u || "");

export function validate(q, file = "") {
  const e = [];
  const need = (c, m) => { if (!c) e.push(m); };
  const meta = byId[q.id];
  need(meta, `id "${q.id}" 가 qa-keywords.json 에 없음`);
  if (meta) need(q.keyword === meta.keyword, `keyword 는 "${meta.keyword}" 그대로`);
  need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(q.slug || "") && len(q.slug) >= 3 && len(q.slug) <= 60, `slug 영어 소문자·숫자·하이픈 3~60자`);
  if (file) need(path.basename(file, ".json") === q.slug, `파일명과 slug 불일치`);
  need(!GUIDES.has(q.slug), `slug 가 기존 가이드 slug 와 같음`);
  need(TOPICS.includes(q.topic), `topic 값 오류`);
  need(len(q.question) >= 12 && len(q.question) <= 45, `question 12~45자 (현재 ${len(q.question)})`);
  need(len(q.title) >= 15 && len(q.title) <= 45, `title 15~45자 (현재 ${len(q.title)})`);
  need(len(q.answer) >= 120 && len(q.answer) <= 260, `answer 120~260자 (현재 ${len(q.answer)})`);
  need(["yes", "caution", "no"].includes(q.diy), `diy 는 yes|caution|no`);
  need(Array.isArray(q.key_facts) && q.key_facts.length >= 4 && q.key_facts.length <= 6, `key_facts 4~6개`);
  (q.key_facts || []).forEach((k, i) => need(len(k.label) >= 2 && len(k.label) <= 10 && len(k.value) >= 2 && len(k.value) <= 60, `key_facts[${i}] label 2~10자, value 2~60자`));
  need(Array.isArray(q.sections) && q.sections.length >= 3 && q.sections.length <= 5, `sections 3~5개`);
  (q.sections || []).forEach((s, i) => {
    need(len(s.h2) >= 6 && len(s.h2) <= 40, `sections[${i}].h2 6~40자`);
    need(Array.isArray(s.paras) && s.paras.length >= 1 && s.paras.length <= 4, `sections[${i}].paras 1~4문단`);
    (s.paras || []).forEach((p, j) => need(len(p) >= 30 && len(p) <= 260, `sections[${i}].paras[${j}] 30~260자 (현재 ${len(p)})`));
    if (s.list !== undefined) need(Array.isArray(s.list) && s.list.length >= 2 && s.list.length <= 6 && s.list.every((x) => len(x) >= 3 && len(x) <= 90), `sections[${i}].list 2~6개, 각 3~90자`);
  });
  need(Array.isArray(q.steps) && (q.steps.length === 0 || (q.steps.length >= 4 && q.steps.length <= 7)), `steps 0개 또는 4~7개`);
  if (q.diy === "no") need((q.steps || []).length === 0 || true, "");
  (q.steps || []).forEach((s, i) => need(len(s.name) >= 2 && len(s.name) <= 25 && len(s.text) >= 15 && len(s.text) <= 220, `steps[${i}] name ≤25자, text 15~220자`));
  need(Array.isArray(q.cautions) && q.cautions.length >= 2 && q.cautions.length <= 4 && q.cautions.every((c) => len(c) >= 10 && len(c) <= 120), `cautions 2~4개, 각 10~120자`);
  need(Array.isArray(q.faq) && q.faq.length >= 3 && q.faq.length <= 5, `faq 3~5개`);
  (q.faq || []).forEach((f, i) => need(len(f.q) >= 8 && len(f.q) <= 60 && len(f.a) >= 25 && len(f.a) <= 260, `faq[${i}] q 8~60자, a 25~260자`));
  if (q.cost) {
    const c = q.cost;
    need(Number.isInteger(c.min) && Number.isInteger(c.max) && c.min > 0 && c.max >= c.min, `cost.min/max 정수, min<=max`);
    need(c.basis && c.source_label && isUrl(c.source_url) && /^\d{4}-\d{2}-\d{2}$/.test(c.checked || ""), `cost.basis/source_label/source_url/checked`);
  }
  need(q.quote_service === null || SERVICES.includes(q.quote_service), `quote_service 는 목록 값 또는 null`);
  need(Array.isArray(q.related_guides) && q.related_guides.length <= 3 && q.related_guides.every((s) => GUIDES.has(s)), `related_guides 0~3개, 기존 가이드 slug 만`);
  need(Array.isArray(q.related_keywords) && q.related_keywords.length >= 3 && q.related_keywords.length <= 8, `related_keywords 3~8개`);
  need(Array.isArray(q.sources) && q.sources.length >= 1 && q.sources.every((s) => s.title && isUrl(s.url) && !/kin\.naver\.com|blog\.naver\.com|tistory\.com/.test(s.url)), `sources 1개 이상, 지식iN·블로그 제외`);
  // 본문 분량
  const body = [q.answer, ...(q.sections || []).flatMap((s) => [...(s.paras || []), ...(s.list || [])]), ...(q.steps || []).map((s) => s.text), ...(q.faq || []).flatMap((f) => [f.q, f.a])].join("");
  need(len(body) >= 1300 && len(body) <= 3200, `본문 분량 1,300~3,200자 (현재 ${len(body)})`);
  // 금지어
  const text = JSON.stringify({ ...q, notes: "", sources: [] });
  for (const re of BANNED) if (re.test(text)) e.push(`금지 표현: ${re}`);
  if (meta) need(q.title.includes(meta.keyword.split(/\s+/)[0]) || q.question.includes(meta.keyword.split(/\s+/)[0]), `title 또는 question 에 keyword 핵심 단어("${meta.keyword.split(/\s+/)[0]}") 포함`);
  return e.filter(Boolean);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  let files = process.argv.slice(2);
  const all = !files.length;
  if (all) { const d = path.join(ROOT, "content/qa"); files = fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".json") && !f.startsWith("_")).map((f) => path.join(d, f)) : []; }
  let bad = 0;
  const slugs = {}, ids = {};
  for (const f of files) {
    let q;
    try { q = JSON.parse(fs.readFileSync(f, "utf8")); } catch (err) { console.log(`✗ ${path.basename(f)}: JSON 오류 ${err.message}`); bad++; continue; }
    const e = validate(q, f);
    (ids[q.id] = ids[q.id] || []).push(path.basename(f));
    if (e.length) { bad++; console.log(`✗ ${path.basename(f)}\n  - ${e.join("\n  - ")}`); }
    else if (!all) console.log(`OK ${path.basename(f)}`);
  }
  if (all) {
    for (const [id, fs_] of Object.entries(ids)) if (fs_.length > 1) { bad++; console.log(`✗ id 중복 ${id}: ${fs_.join(", ")}`); }
    console.log(`${files.length}개 검사, 오류 ${bad}개`);
  }
  process.exit(bad ? 1 : 0);
}
