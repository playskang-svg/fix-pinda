// fix.pinda.kr 쿠팡 상품 링크 발급기 (Aside REPL 전용)
// 사용: eval(await fs.readFile('C:/Window_DEV/fix-pinda/scripts/coupang-issue.js','utf8')); await FIXCP.run(95000);
// - content/guides/*.json 의 materials/tools 의 coupang_query 를 모아, 아직 발급 안 된 검색어만 처리
// - 검색(1회) + 간편링크(1회) = 호출 2회, 호출 사이 6초(CPS.wait, 전 세션 공용)
// - 결과: data/coupang-links.json  { "<검색어>": {...상품, short_link} }
// - 발급된 링크(link.coupang.com)는 절대 열거나 fetch 하지 않는다(자기 클릭 금지).
globalThis.FIXCP = {
  ROOT: 'C:/Window_DEV/fix-pinda',
  get OUT() { return this.ROOT + '/data/coupang-links.json'; },
  norm(s) { return String(s || '').toLowerCase().replace(/[\s\-_/·,()\[\]]+/g, ''); },
  async load() { try { return JSON.parse(await fs.readFile(this.OUT, 'utf8')); } catch (e) { return {}; } },
  async save(db) { await fs.writeFile(this.OUT, JSON.stringify(db, null, 1)); },
  async queries() {
    const dir = this.ROOT + '/content/guides';
    let files = [];
    try { files = (await fs.readdir(dir)).filter(f => f.endsWith('.json')); } catch (e) { }
    const qs = new Map();
    for (const f of files) {
      let g; try { g = JSON.parse(await fs.readFile(dir + '/' + f, 'utf8')); } catch (e) { continue; }
      for (const it of [...(g.materials || []), ...(g.tools || [])]) {
        const q = String(it.coupang_query || '').trim();
        if (!q) continue;
        if (!qs.has(q)) qs.set(q, { q, guides: [], name: it.name, spec: it.spec });
        qs.get(q).guides.push(g.slug);
      }
    }
    return { files: files.length, list: [...qs.values()] };
  },
  pick(q, list) {
    const toks = q.split(/\s+/).map(t => this.norm(t)).filter(t => t && !/^\d+(mm|cm|m|v|w|인치|개|ea)?$/i.test(t));
    const scored = list.filter(x => !x.travel).map(x => {
      const t = this.norm(x.title);
      const hit = toks.filter(k => t.includes(k)).length;
      const ratio = toks.length ? hit / toks.length : 1;
      const rv = Number(x.reviews || 0), rt = Number(x.rating || 0);
      const rocket = /ROCKET/i.test(x.rocket || '') ? 1 : 0;
      const score = ratio * 1000 + Math.log10(rv + 1) * (rt || 3) * 12 + rocket * 15;
      return { x, ratio, rv, rt, score };
    });
    const good = scored.filter(s => s.ratio >= 0.99 && s.rv >= 10 && (s.rt === 0 || s.rt >= 4));
    const ok = scored.filter(s => s.ratio >= 0.5 && s.rv >= 3);
    const pool = good.length ? good : ok;
    pool.sort((a, b) => b.score - a.score);
    return pool[0] ? { prod: pool[0].x, ratio: pool[0].ratio, relaxed: !good.length } : null;
  },
  async checkAccount() {
    const p = await CPS.tab();
    const id = await p.evaluate(() => {
      const m = (document.cookie || '').match(/AF\d{6,8}/) || (document.documentElement.innerText || '').match(/AF\d{6,8}/);
      return m ? m[0] : null;
    });
    return id;
  },
  async run(budgetMs = 95000) {
    if (!globalThis.CPS) eval(await fs.readFile('C:/Window_DEV/dashboard/agents/coupang-psa1226.js', 'utf8'));
    const t0 = Date.now();
    const acct = await this.checkAccount();
    if (acct !== 'AF8819972') return { stop: true, reason: '쿠팡 계정 확인 실패(AF8819972 아님): ' + acct };
    const db = await this.load();
    const { files, list } = await this.queries();
    const todo = list.filter(x => !db[x.q]);
    const done = [];
    for (const item of todo) {
      if (Date.now() - t0 > budgetMs - 14000) break;
      try {
        const res = await CPS.search(item.q, 20);
        const pk = this.pick(item.q, res);
        if (!pk) { db[item.q] = { none: true, checked_at: new Date().toISOString(), guides: item.guides }; await this.save(db); done.push(item.q + ' → 없음'); continue; }
        if (Date.now() - t0 > budgetMs - 7000) break;
        const L = await CPS.link(pk.prod);
        const pr = pk.prod;
        db[item.q] = {
          title: pr.title, image: pr.img, price_checked: pr.price, rating: pr.rating, reviews: pr.reviews,
          rocket: /ROCKET/i.test(pr.rocket || ''), productId: pr.productId, itemId: pr.itemId, vendorItemId: pr.vendorItemId,
          short_link: L.short_link, partner_id: 'AF8819972', relaxed: pk.relaxed, match: Math.round(pk.ratio * 100) / 100,
          issued_at: L.issued_at, guides: item.guides
        };
        await this.save(db);
        done.push(item.q + ' → ' + pr.title.slice(0, 40));
      } catch (e) {
        const msg = String(e && e.message || e);
        if (/초과|제한|limit|429/i.test(msg)) return { stop: true, reason: '호출 제한: ' + msg.slice(0, 120), done };
        db[item.q] = db[item.q] || null;
        done.push(item.q + ' → 오류 ' + msg.slice(0, 80));
        if (db[item.q] === null) delete db[item.q];
      }
    }
    const db2 = await this.load();
    const remain = list.filter(x => !db2[x.q]).length;
    return { guideFiles: files, queries: list.length, issuedTotal: Object.keys(db2).length, remain, thisRun: done };
  }
};
