// Cloudflare API 로 Worker + 정적 파일 배포 (Aside REPL 전용. Bash 는 외부망이 막혀 wrangler 를 못 씀)
// 사용: eval(await fs.readFile('C:/Window_DEV/fix-pinda/scripts/deploy-api.js','utf8'));
//       await FIXDEPLOY.deploy({ token, account, kvId, mailTo, inboxPass, salt });
// 토큰: %APPDATA%/xdg.config/.wrangler/config/default.toml 의 oauth_token (만료되면 refresh 후 파일에 다시 써야 함)
// 비밀값: memory/vault-credentials.json → siteAdmins[site=fix.pinda.kr] (password, hashSalt)
// REPL 에는 FormData/Blob/File 이 없어서 multipart 본문을 Buffer 로 직접 만든다.
globalThis.FIXDEPLOY = {
  ROOT: 'C:/Window_DEV/fix-pinda',
  NAME: 'fix-pinda-site',
  multipart(parts) {
    const boundary = '----fixpinda' + Date.now().toString(16) + Math.random().toString(16).slice(2);
    const chunks = [];
    for (const p of parts) {
      let head = `--${boundary}\r\nContent-Disposition: form-data; name="${p.name}"${p.filename ? `; filename="${p.filename}"` : ''}\r\n`;
      if (p.type) head += `Content-Type: ${p.type}\r\n`;
      head += '\r\n';
      chunks.push(Buffer.from(head, 'utf8'), Buffer.isBuffer(p.data) ? p.data : Buffer.from(String(p.data), 'utf8'), Buffer.from('\r\n'));
    }
    chunks.push(Buffer.from(`--${boundary}--\r\n`));
    return { body: Buffer.concat(chunks), type: `multipart/form-data; boundary=${boundary}` };
  },
  async api(token, method, p, body, contentType) {
    const opt = { method, headers: { Authorization: 'Bearer ' + token } };
    if (body !== undefined) {
      if (contentType) { opt.body = body; opt.headers['Content-Type'] = contentType; }
      else { opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; }
    }
    const r = await fetch('https://api.cloudflare.com/client/v4' + p, opt);
    const t = await r.text();
    let j; try { j = JSON.parse(t); } catch (e) { j = { raw: t.slice(0, 400) }; }
    if (!r.ok || j.success === false) throw new Error(`${method} ${p} → ${r.status} ${JSON.stringify(j.errors || j.raw || j).slice(0, 500)}`);
    return j;
  },
  async deploy({ token, account, kvId, mailTo, inboxPass, salt, compat = '2025-09-01' }) {
    const manifest = JSON.parse(await fs.readFile(this.ROOT + '/build/assets-manifest.json', 'utf8'));
    const man = {};
    for (const [p, v] of Object.entries(manifest)) man[p] = { hash: v.hash, size: v.size };
    // 1) 정적 파일 업로드 세션(바뀐 파일만 버킷으로 돌려줌)
    const s = await this.api(token, 'POST', `/accounts/${account}/workers/scripts/${this.NAME}/assets-upload-session`, { manifest: man });
    let jwt = s.result.jwt;
    const buckets = s.result.buckets || [];
    const byHash = {};
    for (const [p, v] of Object.entries(manifest)) byHash[v.hash] = { p, ...v };
    let uploaded = 0;
    for (const bucket of buckets) {
      const parts = [];
      for (const h of bucket) {
        const it = byHash[h];
        const buf = await fs.readFile(this.ROOT + '/dist' + it.p);
        parts.push({ name: h, filename: h, type: it.type, data: buf.toString('base64') });
        uploaded++;
      }
      const mp = this.multipart(parts);
      const u = await this.api(jwt, 'POST', `/accounts/${account}/workers/assets/upload?base64=true`, mp.body, mp.type);
      if (u.result && u.result.jwt) jwt = u.result.jwt;
    }
    // 2) Worker 스크립트 + 바인딩
    const idx = await fs.readFile(this.ROOT + '/worker/index.js', 'utf8');
    const gen = await fs.readFile(this.ROOT + '/worker/generated.js', 'utf8');
    const bindings = [{ type: 'assets', name: 'ASSETS' }];
    if (kvId) bindings.push({ type: 'kv_namespace', name: 'PARTNER_KV', namespace_id: kvId });
    if (mailTo) {
      bindings.push({ type: 'send_email', name: 'MAIL', destination_address: mailTo });
      bindings.push({ type: 'plain_text', name: 'MAIL_TO', text: mailTo });
      bindings.push({ type: 'plain_text', name: 'MAIL_FROM', text: 'partner-form@pinda.kr' });
    }
    bindings.push({ type: 'plain_text', name: 'INBOX_USER', text: 'admin' });
    if (inboxPass) bindings.push({ type: 'secret_text', name: 'INBOX_PASS', text: inboxPass });
    if (salt) bindings.push({ type: 'secret_text', name: 'HASH_SALT', text: salt });
    const meta = {
      main_module: 'index.js',
      compatibility_date: compat,
      assets: { jwt, config: { html_handling: 'auto-trailing-slash', not_found_handling: '404-page', run_worker_first: true } },
      bindings,
      observability: { enabled: true },
    };
    const mp = this.multipart([
      { name: 'metadata', type: 'application/json', data: JSON.stringify(meta) },
      { name: 'index.js', filename: 'index.js', type: 'application/javascript+module', data: idx },
      { name: 'generated.js', filename: 'generated.js', type: 'application/javascript+module', data: gen },
    ]);
    const put = await this.api(token, 'PUT', `/accounts/${account}/workers/scripts/${this.NAME}`, mp.body, mp.type);
    // 3) workers.dev 미리보기 주소 켜기
    let sub = null;
    try { sub = await this.api(token, 'POST', `/accounts/${account}/workers/scripts/${this.NAME}/subdomain`, { enabled: true, previews_enabled: false }); } catch (e) { sub = String(e.message).slice(0, 200); }
    return { files: Object.keys(manifest).length, uploaded, buckets: buckets.length, etag: put.result && put.result.etag, subdomain: sub && sub.result ? sub.result : sub };
  },
  // 커스텀 도메인 연결(기존 fix-pinda-cms → 새 Worker). 되돌리려면 service: 'fix-pinda-cms' 로 다시 호출
  async attachDomain({ token, account, zoneId, service }) {
    return await this.api(token, 'PUT', `/accounts/${account}/workers/domains`, { hostname: 'fix.pinda.kr', service: service || this.NAME, environment: 'production', zone_id: zoneId, override_existing_origin: true });
  },
};
