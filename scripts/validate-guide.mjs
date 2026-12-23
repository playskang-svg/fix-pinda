// 사용: node scripts/validate-guide.mjs <guide.json> [<guide.json> ...]
// 인자가 없으면 content/guides/*.json 전체를 검사한다.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KW = JSON.parse(fs.readFileSync(path.join(ROOT, "content/keywords.json"), "utf8"));
const bySlug = Object.fromEntries(KW.guides.map((g) => [g.slug, g]));
const BANNED = [/숨고/, /고수(?!압|위|대)/, /최저가 보장/, /무조건/, /100%/, /내돈내산/, /완벽한/, /—/, /더라고요/, /해보니/, /써보니/, /저희 집/, /(^|[\s"'(])제가\s/];
const PHASES = Object.keys(KW.phases);
const CATS = Object.keys(KW.categories);

function len(s) { return [...String(s ?? "")].length; }

export function validate(g, file = "") {
  const e = [];
  const w = [];
  const need = (cond, msg) => { if (!cond) e.push(msg); };
  const meta = bySlug[g.slug];
  need(meta, `slug "${g.slug}" 가 keywords.json 에 없음`);
  if (meta) {
    need(path.basename(file, ".json") === g.slug || !file, `파일명과 slug 불일치`);
    need(g.keyword === meta.keyword, `keyword 는 "${meta.keyword}" 그대로`);
    need(g.category === meta.category, `category 는 "${meta.category}"`);
    if (g.moving_phase !== meta.moving_phase) w.push(`moving_phase 가 keywords.json(${meta.moving_phase})과 다름: notes 에 이유 필요`);
  }
  need(PHASES.includes(g.moving_phase), `moving_phase 값 오류`);
  need(CATS.includes(g.category), `category 값 오류`);
  need(typeof g.h1 === "string" && len(g.h1) >= 8 && len(g.h1) <= 40, `h1 8~40자 (현재 ${len(g.h1)})`);
  need(Number.isInteger(g.difficulty) && g.difficulty >= 1 && g.difficulty <= 5, `difficulty 1~5 정수`);
  need(Number.isInteger(g.estimated_minutes) && g.estimated_minutes > 0 && g.estimated_minutes <= 600, `estimated_minutes 정수`);
  need(typeof g.scope === "string" && len(g.scope) >= 5, `scope 필요`);
  need(g.material_cost_est == null || (Number.isInteger(g.material_cost_est) && g.material_cost_est >= 0), `material_cost_est 정수(원) 또는 비움`);
  need(g.tool_cost_est == null || (Number.isInteger(g.tool_cost_est) && g.tool_cost_est >= 0), `tool_cost_est 정수(원) 또는 비움`);
  if (g.pro_cost != null) {
    const pc = g.pro_cost;
    need(Number.isInteger(pc.min) && Number.isInteger(pc.max) && pc.min > 0 && pc.max >= pc.min, `pro_cost.min/max 정수, min<=max`);
    need(pc.basis && pc.source_label && /^https?:\/\//.test(pc.source_url || "") && /^\d{4}-\d{2}-\d{2}$/.test(pc.checked || ""), `pro_cost.basis/source_label/source_url/checked 필요`);
  }
  need(len(g.summary) >= 120 && len(g.summary) <= 220, `summary 120~220자 (현재 ${len(g.summary)})`);
  need(Array.isArray(g.intro) && g.intro.length >= 2 && g.intro.length <= 3, `intro 2~3문단`);
  need(Array.isArray(g.diy_ok) && g.diy_ok.length >= 3 && g.diy_ok.length <= 4, `diy_ok 3~4개`);
  need(Array.isArray(g.call_pro) && g.call_pro.length >= 3 && g.call_pro.length <= 4, `call_pro 3~4개`);
  if (g.youtube != null) {
    const y = g.youtube || {};
    need(/^[A-Za-z0-9_-]{11}$/.test(y.video_id || ""), `youtube.video_id 11자`);
    need(y.title && y.channel && /^\d{4}-\d{2}-\d{2}$/.test(y.publish_date || ""), `youtube.title/channel/publish_date`);
    need(Number.isInteger(y.duration_seconds) && y.duration_seconds >= 60, `youtube.duration_seconds 60 이상(쇼츠 제외)`);
    need(Number.isInteger(y.view_count), `youtube.view_count 정수`);
    need(Array.isArray(y.timestamps) && y.timestamps.length >= 3 && y.timestamps.length <= 6, `youtube.timestamps 3~6개`);
    (y.timestamps || []).forEach((t, i) => {
      need(Number.isInteger(t.start) && Number.isInteger(t.end) && t.start < t.end && t.end <= (y.duration_seconds || 1e9), `timestamps[${i}] start<end<=duration 정수`);
      need(t.label && len(t.label) <= 20, `timestamps[${i}].label 20자 이내`);
      if (i > 0) need(t.start >= y.timestamps[i - 1].start, `timestamps 시간순`);
    });
  }
  const f = g.flow || {};
  need(Array.isArray(f.stages) && f.stages.length === 4, `flow.stages 정확히 4개`);
  (f.stages || []).forEach((s, i) => {
    need(s.name && len(s.name) <= 8, `flow.stages[${i}].name 8자 이내`);
    need(Array.isArray(s.items) && s.items.length >= 2 && s.items.length <= 3, `flow.stages[${i}].items 2~3개`);
    (s.items || []).forEach((it, j) => need(len(it) <= 18, `flow.stages[${i}].items[${j}] 18자 이내 (현재 ${len(it)})`));
  });
  need(Array.isArray(f.branches) && f.branches.length >= 1 && f.branches.length <= 3, `flow.branches 1~3개`);
  (f.branches || []).forEach((b, i) => {
    need(Number.isInteger(b.stage) && b.stage >= 0 && b.stage <= 3, `branches[${i}].stage 0~3`);
    need(len(b.if) <= 20 && len(b.then) <= 20 && b.if && b.then, `branches[${i}] if/then 각 20자 이내`);
    need(["check", "fail", "danger"].includes(b.type), `branches[${i}].type check|fail|danger`);
  });
  need(Array.isArray(g.steps) && g.steps.length >= 5 && g.steps.length <= 8, `steps 5~8개`);
  (g.steps || []).forEach((s, i) => {
    need(s.name && len(s.name) <= 30, `steps[${i}].name 30자 이내`);
    need(len(s.text) >= 60, `steps[${i}].text 60자 이상`);
  });
  need(Array.isArray(g.cautions) && g.cautions.length >= 3 && g.cautions.length <= 5, `cautions 3~5개`);
  need(Array.isArray(g.materials) && g.materials.length >= 1 && g.materials.length <= 6, `materials 1~6개`);
  need(Array.isArray(g.tools) && g.tools.length >= 1 && g.tools.length <= 5, `tools 1~5개`);
  for (const [k, arr] of [["materials", g.materials || []], ["tools", g.tools || []]]) {
    arr.forEach((m, i) => {
      need(m.name && m.spec && typeof m.required === "boolean" && m.coupang_query && m.note, `${k}[${i}] name/spec/required/coupang_query/note 필요`);
      need(len(m.coupang_query) <= 30, `${k}[${i}].coupang_query 30자 이내`);
    });
  }
  need(Array.isArray(g.faq) && g.faq.length >= 3 && g.faq.length <= 5, `faq 3~5개`);
  (g.faq || []).forEach((q, i) => need(q.q && len(q.a) >= 40, `faq[${i}] q 와 a(40자 이상)`));
  need(Array.isArray(g.related_keywords) && g.related_keywords.length >= 5 && g.related_keywords.length <= 10, `related_keywords 5~10개`);
  need(Array.isArray(g.sources) && g.sources.filter((s) => /^https:\/\//.test(s.url || "")).length >= 2, `sources https 2개 이상`);

  const body = [...(g.intro || []), ...(g.steps || []).map((s) => `${s.name} ${s.text} ${s.tip || ""} ${s.warning || ""}`), ...(g.cautions || []), ...(g.faq || []).map((q) => q.q + q.a)].join(" ");
  need(len(body) >= 1800, `본문(intro+steps+cautions+faq) 1,800자 이상 (현재 ${len(body)})`);
  const all = JSON.stringify({ ...g, sources: undefined, youtube: { ...g.youtube, title: "", channel: "" }, pro_cost: { ...g.pro_cost, source_url: "" }, notes: "" });
  for (const b of BANNED) { const m = all.match(b); if (m) e.push(`금지어 "${m[0].trim()}" 사용`); }
  // 같은 어미 3연속(대략): 문장 끝 2글자가 3번 연속 같으면 경고
  const sentences = body.split(/(?<=[.!?요])\s+/).map((s) => s.trim()).filter(Boolean);
  for (let i = 2; i < sentences.length; i++) {
    const t = (s) => s.replace(/[.!?\s]+$/, "").slice(-3);
    if (t(sentences[i]) === t(sentences[i - 1]) && t(sentences[i]) === t(sentences[i - 2])) { w.push(`같은 어미 3연속: "...${t(sentences[i])}"`); break; }
  }
  return { errors: e, warnings: w };
}

const files = process.argv.slice(2);
const targets = files.length ? files : fs.readdirSync(path.join(ROOT, "content/guides")).filter((f) => f.endsWith(".json")).map((f) => path.join(ROOT, "content/guides", f));
let bad = 0;
for (const file of targets) {
  let g;
  try { g = JSON.parse(fs.readFileSync(file, "utf8")); } catch (err) { console.log(`✗ ${path.basename(file)}: JSON 파싱 실패 ${err.message}`); bad++; continue; }
  const { errors, warnings } = validate(g, file);
  if (errors.length) { bad++; console.log(`✗ ${path.basename(file)}\n  - ${errors.join("\n  - ")}`); }
  else console.log(`OK ${path.basename(file)}`);
  if (warnings.length) console.log(`  (경고) ${warnings.join(" / ")}`);
}
if (!targets.length) console.log("검사할 파일 없음");
process.exitCode = bad ? 1 : 0;
