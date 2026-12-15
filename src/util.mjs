export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const attr = esc;

export const won = (n) => (n == null || isNaN(n) ? '-' : Math.round(Number(n)).toLocaleString('ko-KR') + '원');
export const manwon = (n) => {
  n = Number(n);
  if (!isFinite(n)) return '-';
  if (n >= 10000) {
    const m = n / 10000;
    return (Number.isInteger(m) ? m : Math.round(m * 10) / 10).toLocaleString('ko-KR') + '만 원';
  }
  return Math.round(n).toLocaleString('ko-KR') + '원';
};

export const DIFF_LABEL = { 1: '아주 쉬움', 2: '쉬움', 3: '보통', 4: '어려움', 5: '전문가 권장' };
export const stars = (d) => '★'.repeat(d) + '☆'.repeat(5 - d);

export function minutesLabel(m) {
  m = Number(m);
  if (!m) return '-';
  if (m < 60) return m + '분';
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h}시간 ${r}분` : `${h}시간`;
}
export const isoDuration = (m) => {
  m = Math.round(Number(m) || 0);
  const h = Math.floor(m / 60), r = m % 60;
  return 'PT' + (h ? h + 'H' : '') + (r || !h ? r + 'M' : '');
};
export const isoSeconds = (s) => {
  s = Math.round(Number(s) || 0);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return 'PT' + (h ? h + 'H' : '') + (m ? m + 'M' : '') + (r || (!h && !m) ? r + 'S' : '');
};
export const clock = (s) => {
  s = Math.round(Number(s) || 0);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const p = (x) => String(x).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(r)}` : `${p(m)}:${p(r)}`;
};
export const krDate = (iso) => {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  const k = new Date(d.getTime() + 9 * 3600e3);
  return `${k.getUTCFullYear()}년 ${k.getUTCMonth() + 1}월 ${k.getUTCDate()}일`;
};
export const ymd = (iso) => {
  const d = new Date(iso);
  const k = new Date(d.getTime() + 9 * 3600e3);
  return k.toISOString().slice(0, 10);
};

// 글자 폭(대략): 한글·전각 1, 그 외 0.56
export function textWidth(s) {
  let w = 0;
  for (const ch of String(s)) w += /[\u1100-\u11ff\u2600-\u27ff\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(ch) ? 1 : 0.56;
  return w;
}
// 띄어쓰기 기준 줄바꿈(maxW: 한글 글자 수 기준 폭)
export function wrap(s, maxW, maxLines = 3) {
  const words = String(s).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const cand = cur ? cur + ' ' + w : w;
    if (textWidth(cand) <= maxW) { cur = cand; continue; }
    if (cur) lines.push(cur);
    if (textWidth(w) <= maxW) { cur = w; continue; }
    // 단어 자체가 길면 글자 단위로 자름
    let piece = '';
    for (const ch of w) {
      if (textWidth(piece + ch) > maxW) { lines.push(piece); piece = ch; } else piece += ch;
    }
    cur = piece;
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const keep = lines.slice(0, maxLines);
    keep[maxLines - 1] = keep[maxLines - 1].replace(/.$/, '…');
    return keep;
  }
  return lines;
}

export const hash = async (s) => {
  const { createHash } = await import('node:crypto');
  return createHash('sha256').update(s).digest('hex').slice(0, 10);
};

export const jsonLd = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

// 밀도 높은 한국어 문단을 문장 단위로 깔끔하게 분리 (소수점·숫자·규격은 끊지 않음)
export function splitSentences(text) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (!s) return [];
  const out = [];
  let buf = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    buf += ch;
    const next = s[i + 1] || '';
    const prev = s[i - 1] || '';
    const isEndPunct = ch === '!' || ch === '?' || (ch === '.' && !/\d/.test(prev) && !/\d/.test(next));
    if (isEndPunct && (next === ' ' || next === '')) {
      const piece = buf.trim();
      if (piece) out.push(piece);
      buf = '';
    }
  }
  const rest = buf.trim();
  if (rest) out.push(rest);
  return out;
}

// 짧은 줄바꿈 문단(<p>) 렌더링 — 모바일 글밀도 완화
export function readableParas(text, cls = 'rd-p') {
  const lines = splitSentences(text);
  if (!lines.length) return '';
  return lines.map((ln) => `<p class="${cls}">${esc(ln)}</p>`).join('\n');
}

// 단계별 행동 체크리스트(<ul>) 렌더링 — 1문장 = 1행동
export function readableBullets(text, cls = 'step-lines') {
  const lines = splitSentences(text);
  if (!lines.length) return '';
  return `<ul class="${cls}">${lines.map((ln) => `<li>${esc(ln)}</li>`).join('')}</ul>`;
}

// 이미지 카드용 직관적 1줄 요약 추출
export function cardHint(g) {
  const first = splitSentences(g.summary || '')[0] || '';
  if (!first) return '';
  if (first.length <= 46) return first;
  // 쉼표나 조사 앞에서 자연스럽게 줄임
  const cut = first.slice(0, 44);
  const idx = Math.max(cut.lastIndexOf(','), cut.lastIndexOf(' '));
  return (idx > 24 ? cut.slice(0, idx) : cut).replace(/[,·\s]+$/, '') + '…';
}
