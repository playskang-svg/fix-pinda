// 수리핀다 Worker: 정적 파일 + 옛 주소 301 + 계절 블록 + 제휴 문의 접수
import { EmailMessage } from 'cloudflare:email';
import { REDIRECTS, OLD_SERVICES, BUILD, AREA_CITY, LOCAL_PAGES, GUIDE_SVC } from './generated.js';

const HOST = 'fix.pinda.kr';
const NEW_CATS = ['window', 'insulation', 'bathroom', 'electric', 'living'];
const SEC = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=31536000',
};
const TYPE = { product: '제품 소개·협찬', installer: '시공·수리 업체 제휴', content: '콘텐츠 협업', banner: '배너·스폰서 광고', correction: '가이드 오류 제보', etc: '기타' };

const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SEC } });
const redirect = (loc, status = 301) => new Response(null, { status, headers: { Location: loc, 'Cache-Control': status === 301 || status === 308 ? 'public, max-age=86400' : 'no-store' } });
const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
function b64utf8(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function safeEqual(a, b) {
  a = String(a || ''); b = String(b || '');
  let r = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) r |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return r === 0;
}

const GONE = ['', 410];
function legacy(p) {
  let d;
  try { d = decodeURIComponent(p); } catch (e) { d = p; }
  if (REDIRECTS[d]) return REDIRECTS[d] === '/' ? GONE : [REDIRECTS[d], 301];
  const seg = d.split('/').filter(Boolean);
  if (!seg.length) return null;
  // 옛 주소는 맞는 새 페이지로 영구(301) 이동. 맞는 페이지가 없으면 홈으로 보내지 않고 410(삭제됨)으로 알린다(홈 이동은 소프트 404로 처리됨).
  const cityOf = (r) => AREA_CITY[r] || null;
  const hasCity = (c) => c && LOCAL_PAGES.some((x) => x.startsWith(c + '/'));
  if (seg[0] === 'area') { const c = cityOf(seg[1]); return hasCity(c) ? ['/local/' + c, 301] : GONE; }
  if (seg.length === 2 && Object.prototype.hasOwnProperty.call(OLD_SERVICES, seg[0])) {
    const c = cityOf(seg[1]);
    const to = OLD_SERVICES[seg[0]];
    const svc = to.startsWith('/guide/') ? GUIDE_SVC[to.slice(7)] : null;
    if (c && svc && LOCAL_PAGES.includes(c + '/' + svc)) return ['/local/' + c + '/' + svc, 301];
  }
  if (seg[0] === 'category' && seg.length === 2 && !NEW_CATS.includes(seg[1])) return GONE;
  if (seg.length === 1 && (seg[0] === 'sitemap' || seg[0] === 'search')) return ['/guides', 301];
  if (seg.length <= 2 && Object.prototype.hasOwnProperty.call(OLD_SERVICES, seg[0])) return OLD_SERVICES[seg[0]] === '/' ? GONE : [OLD_SERVICES[seg[0]], 301];
  return null;
}

function finalize(res, url, host) {
  const ct = res.headers.get('content-type') || '';
  const h = new Headers(res.headers);
  for (const [k, v] of Object.entries(SEC)) h.set(k, v);
  if (host !== HOST) h.set('X-Robots-Tag', 'noindex, nofollow');
  const p = url.pathname;
  if (p.startsWith('/assets/')) h.set('Cache-Control', 'public, max-age=31536000, immutable');
  else if (p.startsWith('/img/')) h.set('Cache-Control', 'public, max-age=604800');
  else if (ct.includes('text/html')) h.set('Cache-Control', 'public, max-age=0, must-revalidate');
  if (ct.includes('text/html') && p === '/' && res.status === 200) {
    const m = new Date(Date.now() + 9 * 3600e3).getUTCMonth() + 1;
    const keep = m >= 10 || m <= 3 ? 'winter' : 'move';
    h.delete('ETag');
    h.set('Vary', 'Accept-Encoding');
    const out = new Response(res.body, { status: res.status, headers: h });
    return new HTMLRewriter().on('[data-season]', { element(el) { if (el.getAttribute('data-season') !== keep) el.remove(); } }).transform(out);
  }
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

async function notify(env, r) {
  if (!env.MAIL || !env.MAIL_TO) return 'skip';
  const from = env.MAIL_FROM || 'partner-form@pinda.kr';
  const reply = String(r.email).replace(/[<>,;"\s]/g, '');
  const subject = `[수리핀다 제휴문의] ${TYPE[r.type] || r.type} - ${r.company || r.name}`;
  const body = [
    `유형: ${TYPE[r.type] || r.type}`,
    `회사·브랜드: ${r.company || '-'}`,
    `담당자: ${r.name}`,
    `이메일: ${r.email}`,
    `전화: ${r.phone || '-'}`,
    `링크: ${r.url || '-'}`,
    r.guide ? `관련 가이드: https://${HOST}/guide/${r.guide}` : '',
    '',
    r.message,
    '',
    `접수 ${r.at} (${r.country || '-'}) / 번호 ${r.id}`,
    `받은 문의 전체: https://${HOST}/partner/inbox`,
  ].filter((x) => x !== null).join('\r\n');
  const raw = [
    `From: =?UTF-8?B?${b64utf8('수리핀다 제휴문의')}?= <${from}>`,
    `To: <${env.MAIL_TO}>`,
    `Reply-To: <${reply}>`,
    `Subject: =?UTF-8?B?${b64utf8(subject)}?=`,
    `Message-ID: <${r.id}@pinda.kr>`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64utf8(body).replace(/.{76}/g, '$&\r\n'),
  ].join('\r\n');
  await env.MAIL.send(new EmailMessage(from, env.MAIL_TO, raw));
  return 'sent';
}

async function partner(req, env, ctx) {
  if (req.method !== 'POST') return json({ ok: false, error: 'POST 요청만 받아요.' }, 405);
  const ct = req.headers.get('content-type') || '';
  const asJson = ct.includes('application/json');
  let d = {};
  try {
    if (asJson) d = await req.json();
    else { const f = await req.formData(); f.forEach((v, k) => { d[k] = typeof v === 'string' ? v : ''; }); }
  } catch (e) { return json({ ok: false, error: '요청을 읽지 못했어요.' }, 400); }
  const fail = (msg, code = 400) => (asJson ? json({ ok: false, error: msg }, code) : redirect('/partner?error=1', 303));
  if (d.website) return asJson ? json({ ok: true }) : redirect('/partner?sent=1', 303);
  const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, n);
  const rec = {
    type: TYPE[clean(d.type, 20)] ? clean(d.type, 20) : 'etc',
    company: clean(d.company, 80), name: clean(d.name, 60), email: clean(d.email, 120), phone: clean(d.phone, 30),
    url: clean(d.url, 300), message: clean(d.message, 3000), guide: clean(d.guide, 80).replace(/[^a-z0-9-]/g, ''),
  };
  if (!rec.name) return fail('담당자 이름을 적어 주세요.');
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(rec.email)) return fail('이메일 주소를 확인해 주세요.');
  if (rec.message.length < 10) return fail('문의 내용을 10자 이상 적어 주세요.');
  if (!d.agree) return fail('개인정보 수집·이용에 동의해 주세요.');
  const t = Number(d.t || 0);
  if (t && Date.now() - t < 2500) return fail('잠시 뒤 다시 보내 주세요.', 429);
  if ((rec.message.match(/https?:\/\//g) || []).length > 4) return fail('링크가 너무 많아요. 꼭 필요한 링크만 남겨 주세요.');
  if (!env.PARTNER_KV) return fail('지금은 접수할 수 없어요. 잠시 뒤 다시 시도해 주세요.', 503);
  const ip = req.headers.get('cf-connecting-ip') || '';
  const ipHash = await sha256((env.HASH_SALT || 'fix-pinda-kr') + ip);
  const rlKey = 'rl:' + ipHash.slice(0, 16) + ':' + new Date().toISOString().slice(0, 13);
  const cnt = Number((await env.PARTNER_KV.get(rlKey)) || 0);
  if (cnt >= 5) return fail('같은 곳에서 보낸 문의가 많아요. 한 시간 뒤 다시 시도해 주세요.', 429);
  ctx.waitUntil(env.PARTNER_KV.put(rlKey, String(cnt + 1), { expirationTtl: 3700 }));
  const at = new Date().toISOString();
  const id = at.replace(/[-:.TZ]/g, '').slice(0, 14) + '-' + crypto.randomUUID().slice(0, 6);
  const full = { id, at, ...rec, ua: (req.headers.get('user-agent') || '').slice(0, 160), country: (req.cf && req.cf.country) || '', ip: ipHash.slice(0, 12), status: 'new' };
  await env.PARTNER_KV.put('inq:' + id, JSON.stringify(full), { expirationTtl: 60 * 60 * 24 * 400 });
  ctx.waitUntil(notify(env, full).then((r) => env.PARTNER_KV.put('mail:' + id, r, { expirationTtl: 60 * 60 * 24 * 30 })).catch((e) => env.PARTNER_KV.put('mail:' + id, 'fail ' + String(e).slice(0, 200), { expirationTtl: 60 * 60 * 24 * 30 })));
  return asJson ? json({ ok: true, id }) : redirect('/partner?sent=1', 303);
}

async function inbox(req, env, url) {
  const auth = req.headers.get('authorization') || '';
  let ok = false;
  if (env.INBOX_PASS && auth.startsWith('Basic ')) {
    try {
      const dec = atob(auth.slice(6));
      const i = dec.indexOf(':');
      ok = safeEqual(dec.slice(0, i), env.INBOX_USER || 'admin') & safeEqual(dec.slice(i + 1), env.INBOX_PASS);
    } catch (e) { ok = false; }
  }
  const nh = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', ...SEC };
  if (!ok) return new Response('인증이 필요해요.', { status: 401, headers: { ...nh, 'Content-Type': 'text/plain; charset=utf-8', 'WWW-Authenticate': 'Basic realm="fix.pinda.kr inbox", charset="UTF-8"' } });
  if (!env.PARTNER_KV) return new Response('KV 바인딩 없음', { status: 500, headers: nh });
  if (req.method === 'POST') {
    const origin = req.headers.get('origin');
    if (origin && origin !== url.origin) return new Response('잘못된 요청', { status: 403, headers: nh });
    const f = await req.formData();
    const id = String(f.get('id') || '').replace(/[^0-9a-z-]/g, '');
    const st = f.get('status') === 'done' ? 'done' : f.get('status') === 'delete' ? 'delete' : 'new';
    if (id) {
      if (st === 'delete') await env.PARTNER_KV.delete('inq:' + id);
      else {
        const cur = await env.PARTNER_KV.get('inq:' + id, 'json');
        if (cur) { cur.status = st; await env.PARTNER_KV.put('inq:' + id, JSON.stringify(cur), { expirationTtl: 60 * 60 * 24 * 400 }); }
      }
    }
    return redirect('/partner/inbox', 303);
  }
  const keys = [];
  let cursor;
  do {
    const l = await env.PARTNER_KV.list({ prefix: 'inq:', cursor, limit: 1000 });
    keys.push(...l.keys.map((k) => k.name));
    cursor = l.list_complete ? null : l.cursor;
  } while (cursor && keys.length < 3000);
  keys.sort().reverse();
  const items = (await Promise.all(keys.slice(0, 200).map((k) => env.PARTNER_KV.get(k, 'json')))).filter(Boolean);
  const mails = await Promise.all(items.map((it) => env.PARTNER_KV.get('mail:' + it.id)));
  const row = (it, i) => `<article class="${it.status === 'done' ? 'done' : ''}">
<header><b>${escHtml(TYPE[it.type] || it.type)}</b> · ${escHtml(it.company || '-')} · ${escHtml(it.name)} · <a href="mailto:${escHtml(it.email)}">${escHtml(it.email)}</a>${it.phone ? ' · ' + escHtml(it.phone) : ''}<span>${escHtml(new Date(it.at).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }))} · ${escHtml(it.country)} · 메일 ${escHtml(mails[i] || '-')}</span></header>
${it.url ? `<p>링크: ${escHtml(it.url)}</p>` : ''}${it.guide ? `<p>가이드: <a href="/guide/${escHtml(it.guide)}">${escHtml(it.guide)}</a></p>` : ''}
<pre>${escHtml(it.message)}</pre>
<form method="post"><input type="hidden" name="id" value="${escHtml(it.id)}">${it.status === 'done' ? '<button name="status" value="new">다시 열기</button>' : '<button name="status" value="done">처리 완료</button>'} <button name="status" value="delete" onclick="return confirm('삭제할까요?')">삭제</button></form>
</article>`;
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>제휴 문의함 | 수리핀다</title>
<style>body{font-family:system-ui,"Malgun Gothic",sans-serif;max-width:900px;margin:0 auto;padding:16px;color:#1c1917;line-height:1.6}article{border:1.5px solid #e7e5e4;border-radius:12px;padding:12px 14px;margin:10px 0}article.done{opacity:.55}header span{display:block;font-size:.85rem;color:#57534e}pre{white-space:pre-wrap;font-family:inherit;background:#fafaf9;padding:10px;border-radius:8px}button{font:inherit;padding:6px 12px;border-radius:8px;border:1.5px solid #d6d3d1;background:#fff;cursor:pointer}</style></head>
<body><h1>제휴 문의함</h1><p>전체 ${keys.length}건 · 새 문의 ${items.filter((x) => x.status !== 'done').length}건 · 빌드 ${escHtml(BUILD.at)}</p>${items.map(row).join('') || '<p>아직 받은 문의가 없어요.</p>'}</body></html>`;
  return new Response(html, { headers: { ...nh, 'Content-Type': 'text/html; charset=utf-8' } });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const host = url.hostname;
    // http로 들어오면 https로 넘김(사파리 '주의 요함' 경고 방지). GET·HEAD는 301, 나머지는 308로 메서드 유지
    if (url.protocol === 'http:') {
      const st = req.method === 'GET' || req.method === 'HEAD' ? 301 : 308;
      return redirect(`https://${host === 'www.' + HOST ? HOST : host}${url.pathname}${url.search}`, st);
    }
    if (host === 'www.' + HOST) return redirect(`https://${HOST}${url.pathname}${url.search}`, 301);
    const p = url.pathname;
    if (p === '/api/partner') return partner(req, env, ctx);
    if (p === '/partner/inbox' || p === '/partner/inbox/') return inbox(req, env, url);
    if (p === '/api/health') return json({ ok: true, build: BUILD });
    // 네이버 소유확인 파일은 .html 주소 그대로 200(정적 파일 설정이 확장자 없는 주소로 307 보내기 때문)
    if (/^\/naver[0-9a-f]+\.html$/.test(p)) {
      const r = await env.ASSETS.fetch(new Request(url.origin + p.slice(0, -5)));
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
    if (p.length > 1 && p.endsWith('/')) return redirect(url.origin + p.replace(/\/+$/, '') + url.search, 301);
    const to = legacy(p);
    if (to && to[1] === 410) {
      let nf = await env.ASSETS.fetch(new Request(url.origin + '/404'));
      if (nf.status >= 300 && nf.status < 400) nf = await env.ASSETS.fetch(new Request(url.origin + '/404.html'));
      return new Response(nf.body, { status: 410, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'X-Robots-Tag': 'noindex', ...SEC } });
    }
    if (to) return redirect(url.origin + to[0], to[1]);
    const res = await env.ASSETS.fetch(req);
    return finalize(res, url, host);
  },
};
