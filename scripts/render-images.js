// 빌드가 만든 SVG(build/svg) → PNG(public/img, dist/img). Aside REPL 에서 실행:
// eval(await fs.readFile('C:/Window_DEV/fix-pinda/scripts/render-images.js','utf8')); await FIXIMG.run(pageObj, 100000);
globalThis.FIXIMG = {
  ROOT: 'C:/Window_DEV/fix-pinda',
  async run(pg, budgetMs = 100000, force = false) {
    const t0 = Date.now();
    const jobsFile = JSON.parse(await fs.readFile(this.ROOT + '/build/image-jobs.json', 'utf8'));
    const doneFile = this.ROOT + '/public/img/.rendered.json';
    let done = {};
    try { done = JSON.parse(await fs.readFile(doneFile, 'utf8')); } catch (e) { }
    const list = (force ? jobsFile.all : jobsFile.all.filter((j) => done[j.png] !== j.hash));
    let n = 0;
    for (const j of list) {
      if (Date.now() - t0 > budgetMs) break;
      const svg = await fs.readFile(this.ROOT + '/build/svg/' + j.svg, 'utf8');
      const b64 = await pg.evaluate(async ([svg, w, h]) => {
        const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        const img = new Image();
        img.src = url;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        return c.toDataURL('image/png').split(',')[1];
      }, [svg, j.w, j.h]);
      const buf = Buffer.from(b64, 'base64');
      for (const base of ['/public/', '/dist/']) {
        const f = this.ROOT + base + j.png;
        await fs.mkdir(path.dirname(f), { recursive: true });
        await fs.writeFile(f, buf);
      }
      done[j.png] = j.hash;
      n++;
      if (n % 10 === 0) await fs.writeFile(doneFile, JSON.stringify(done, null, 1));
    }
    await fs.writeFile(doneFile, JSON.stringify(done, null, 1));
    const remain = jobsFile.all.filter((j) => done[j.png] !== j.hash).length;
    return { rendered: n, remain };
  },
};
