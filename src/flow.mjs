// 순서도: 페이지용 HTML + 이미지용 SVG(1200x630), 공유 카드 SVG
import { esc, wrap, stars, DIFF_LABEL, minutesLabel, manwon, textWidth } from './util.mjs';

const BR = {
  check: { label: '확인', color: '#0F766E', bg: '#F0FDFA' },
  fail: { label: '막히면', color: '#B45309', bg: '#FFFBEB' },
  danger: { label: '위험', color: '#B91C1C', bg: '#FEF2F2' },
};
const FONT = "'Pretendard','Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif";

export function flowHtml(g) {
  const f = g.flow || { stages: [], branches: [] };
  const byStage = (i) => (f.branches || []).filter((b) => Number(b.stage) === i);
  const totalSteps = (g.steps || []).length;
  const stageStepStart = (i) => {
    if (!totalSteps || !f.stages.length) return 1;
    return Math.min(totalSteps, Math.max(1, Math.floor((i * totalSteps) / f.stages.length) + 1));
  };
  const rail = `<div class="flow-rail" aria-hidden="true">${f.stages.map((s, i) => `<span class="flow-rail-node"><b>${i + 1}</b>${esc(s.name)}</span>`).join('<span class="flow-rail-arr">→</span>')}</div>`;
  return `<figure class="flow" aria-label="${esc(g.h1)} 순서도">
<p class="flow-sub">위에서 아래로(PC는 왼쪽에서 오른쪽으로) 번호 순서대로 따라 하세요. 중간에 막히면 점선 상자 안내를 바로 확인하세요.</p>
${rail}
<ol class="flow-stages">
${f.stages.map((s, i) => `<li class="flow-stage">
<div class="flow-head">
<span class="flow-no">STEP ${i + 1}</span>
<strong>${esc(s.name)}</strong>
</div>
<ul class="flow-items">${s.items.map((it) => `<li><span class="flow-dot" aria-hidden="true">✓</span><span>${esc(it)}</span></li>`).join('')}</ul>
${byStage(i).map((b) => {
    const t = BR[b.type] || BR.check;
    return `<div class="flow-branch flow-${esc(b.type || 'check')}">
<span class="flow-tag">${t.label}</span>
<span class="flow-if">${esc(b.if)}</span>
<span class="flow-then">${esc(b.then)}</span>
</div>`;
  }).join('')}
${totalSteps ? `<a class="flow-jump" href="#step-${stageStepStart(i)}">상세 방법 ${stageStepStart(i)}번부터 보기 ↓</a>` : ''}
</li>`).join('\n')}
</ol>
<figcaption class="flow-cap"><span>한눈에 보는 시공 순서도</span><a class="flow-dl" href="/img/flow/${esc(g.slug)}.png" target="_blank" rel="noopener">순서도 이미지로 저장</a></figcaption>
</figure>`;
}

const t = (x, y, s, size, opt = {}) =>
  `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${opt.w || 400}" fill="${opt.c || '#1C1917'}"${opt.a ? ` text-anchor="${opt.a}"` : ''}>${esc(s)}</text>`;

export function flowSvg(g, catName) {
  const W = 1200, H = 630, M = 48, GAP = 36;
  const bw = (W - M * 2 - GAP * 3) / 4;
  const f = g.flow;
  const IL = 26, BL = 23;
  const itemLines = f.stages.map((s) => s.items.map((it) => wrap(it, 10.6, 2)));
  const need = Math.max(...itemLines.map((ls) => 96 + ls.reduce((n, l) => n + l.length * IL + 12, 0)));
  const bh = Math.max(210, Math.min(300, need));
  // 분기 상자 자리(같은 단계에 둘 이상이면 빈 칸으로 옮김)
  const used = new Set();
  const placed = [];
  for (const b of [...(f.branches || [])].sort((a, b2) => a.stage - b2.stage)) {
    let col = Number(b.stage);
    if (used.has(col)) {
      const order = [col + 1, col - 1, col + 2, col - 2, col + 3, col - 3].filter((c) => c >= 0 && c <= 3 && !used.has(c));
      col = order.length ? order[0] : col;
    }
    used.add(col);
    placed.push({ b, col });
  }
  const brLines = placed.map(({ b }) => [wrap(b.if, 12, 2), wrap('→ ' + b.then, 12, 2)]);
  const AREA = 500;
  let bh2 = placed.length ? Math.max(110, ...brLines.map(([a, c]) => 60 + (a.length + c.length) * BL + 10)) : 0;
  if (bh + 30 + bh2 > AREA) bh2 = AREA - bh - 30;
  const total = bh + (placed.length ? 30 + bh2 : 0);
  const top = 116 + Math.max(0, Math.floor((AREA - total) / 2));
  let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#FFFCF8"/>
<rect x="0" y="0" width="${W}" height="8" fill="#C2410C"/>`;
  // 제목 + 요약 줄
  const titleLines = wrap(g.h1, 33, 1);
  out += t(M, 62, titleLines[0], 33, { w: 800 });
  out += t(W - M, 60, '수리핀다 fix.pinda.kr', 20, { w: 800, c: '#C2410C', a: 'end' });
  out += t(M, 96, `한눈에 보는 순서 · 난이도 ${stars(g.difficulty)} ${DIFF_LABEL[g.difficulty]} · 약 ${minutesLabel(g.estimated_minutes)}${g.material_cost_est != null ? ` · 셀프 재료비 약 ${manwon(g.material_cost_est)}` : ''}`, 18, { w: 600, c: '#57534E' });
  // 단계 상자
  f.stages.forEach((s, i) => {
    const x = M + i * (bw + GAP);
    out += `<rect x="${x}" y="${top}" width="${bw}" height="${bh}" rx="18" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="2"/>`;
    out += `<path d="M${x} ${top + 18} a18 18 0 0 1 18 -18 h${bw - 36} a18 18 0 0 1 18 18 v46 h-${bw} z" fill="#FFF1E6"/>`;
    out += `<circle cx="${x + 34}" cy="${top + 32}" r="17" fill="#C2410C"/>`;
    out += t(x + 34, top + 40, String(i + 1), 20, { w: 800, c: '#FFFFFF', a: 'middle' });
    out += t(x + 62, top + 41, wrap(s.name, 8.5, 1)[0], 25, { w: 800 });
    let y = top + 98;
    for (const lines of itemLines[i]) {
      out += `<circle cx="${x + 24}" cy="${y - 7}" r="4" fill="#C2410C"/>`;
      lines.forEach((ln, k) => { out += t(x + 36, y + k * IL, ln, 20, { w: 500, c: '#292524' }); });
      y += lines.length * IL + 12;
    }
    if (i < 3) {
      const ax = x + bw + 8, ay = top + bh / 2;
      out += `<path d="M${ax} ${ay - 14} L${ax + 20} ${ay} L${ax} ${ay + 14} z" fill="#C2410C"/>`;
    }
  });
  // 분기 상자(단계 아래)
  const by = top + bh + 30;
  placed.forEach(({ b, col }, k) => {
    const st = BR[b.type] || BR.check;
    const x = M + col * (bw + GAP);
    const sx = M + Number(b.stage) * (bw + GAP) + bw / 2;
    out += `<path d="M${sx} ${top + bh} L${sx} ${by - 12} L${x + bw / 2} ${by - 12} L${x + bw / 2} ${by}" fill="none" stroke="${st.color}" stroke-width="2.5" stroke-dasharray="7 6"/>`;
    out += `<rect x="${x}" y="${by}" width="${bw}" height="${bh2}" rx="14" fill="${st.bg}" stroke="${st.color}" stroke-width="2.5"/>`;
    out += `<rect x="${x + 14}" y="${by + 12}" width="${Math.round(textWidth(st.label) * 18 + 22)}" height="28" rx="14" fill="${st.color}"/>`;
    out += t(x + 25, by + 32, st.label, 17, { w: 800, c: '#FFFFFF' });
    const [ifL, thL] = brLines[k];
    let y = by + 64;
    ifL.forEach((ln) => { out += t(x + 18, y, ln, 18, { w: 700, c: '#1C1917' }); y += BL; });
    thL.forEach((ln) => { out += t(x + 18, y, ln, 18, { w: 500, c: st.color }); y += BL; });
  });
  out += '</svg>';
  return out;
}

export function ogSvg(g, catName) {
  const W = 1200, H = 630;
  const lines = wrap(g.h1, 15.5, 3);
  const size = lines.length >= 3 ? 58 : 66;
  const lh = size * 1.25;
  let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#FFF7ED"/>
<rect x="0" y="0" width="22" height="${H}" fill="#C2410C"/>
<circle cx="1110" cy="90" r="210" fill="#FFEDD5"/>
<circle cx="1150" cy="560" r="120" fill="#FED7AA" opacity=".55"/>`;
  out += `<rect x="80" y="64" width="${catName.length * 26 + 44}" height="48" rx="24" fill="#FFFFFF" stroke="#FDBA74" stroke-width="2"/>`;
  out += t(102, 97, catName, 24, { w: 700, c: '#9A3412' });
  let y = 200;
  lines.forEach((ln) => { out += t(80, y, ln, size, { w: 800 }); y += lh; });
  y += 18;
  const chips = [
    `난이도 ${stars(g.difficulty)}`,
    `약 ${minutesLabel(g.estimated_minutes)}`,
    ...(g.material_cost_est != null && g.pro_cost ? [`셀프 ${manwon(g.material_cost_est)} vs 업체 ${manwon(g.pro_cost.min)}~`] : []),
  ];
  let x = 80;
  for (const c of chips) {
    const w = Math.round(textWidth(c) * 26 + 40);
    out += `<rect x="${x}" y="${y}" width="${w}" height="54" rx="14" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="2"/>`;
    out += t(x + 20, y + 36, c, 26, { w: 700, c: '#292524' });
    x += w + 14;
  }
  out += t(80, H - 52, '수리핀다', 34, { w: 900, c: '#C2410C' });
  out += t(232, H - 52, '직접 할지, 맡길지 3분 안에 · fix.pinda.kr', 24, { w: 600, c: '#57534E' });
  out += '</svg>';
  return out;
}

export function siteOgSvg() {
  const W = 1200, H = 630;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#FFF7ED"/>
<rect x="0" y="0" width="22" height="${H}" fill="#C2410C"/>
<circle cx="1080" cy="120" r="240" fill="#FFEDD5"/>
${t(80, 180, '수리핀다', 92, { w: 900, c: '#C2410C' })}
${t(80, 290, '집수리, 직접 할까 맡길까?', 64, { w: 800 })}
${t(80, 380, '셀프시공 가이드 50가지: 난이도·시간·재료비 vs 업체 비용', 32, { w: 600, c: '#44403C' })}
${t(80, 430, '작업 사진 · 순서도 · 준비물 규격을 한 페이지에', 32, { w: 600, c: '#44403C' })}
${t(80, H - 52, 'fix.pinda.kr', 30, { w: 800, c: '#9A3412' })}
</svg>`;
}
