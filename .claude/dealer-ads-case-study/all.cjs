const { chromium } = require('playwright'); const L = require('./lib.cjs'); const { DEALERS } = require('./dealers.cjs');
const fs = require('fs');
const ROOT = require('path').resolve(__dirname, '../..');
const SCRATCH = process.env.SCRATCH || '/tmp/dealer-ads-render';
const OUT = ROOT + '/dealer-ads-case-study/img';
const ADS = ROOT + '/AcrobatAnt-HNDACR-Fall-Digital/rounds/rv2/ads';
const slug = u => u.replace('HND', 'b1').replace('ACR', 'b2').toLowerCase();   // HND_300x600_A -> b1_300x600_a
const what = process.argv[2] || 'all';
(async () => {
  const b = await chromium.launch();
  let di = 0; const next = () => DEALERS[(di++ * 7) % DEALERS.length];
  if (what === 'all' || what === 'wall') {
    for (const u of fs.readdirSync(ADS).sort()) {
      const cut = u.split('_')[2];
      const ms = cut === 'RT' ? 1000 : cut === 'A' ? 1600 : 1100;   // frame one for A and B: the drive and the leaves, no technicians
      const [br, size, c] = slug(u).split('_');
      await L.shootFall(b, u, ms, next(), `${OUT}/wall/${size}-${br}-${c}.jpg`);
    }
  }
  if (what === 'all' || what === 'stills') {
    await L.shootFall(b, 'ACR_300x600_A', 1400, DEALERS[0], `${OUT}/hero-b2-a.jpg`);
    await L.shootFall(b, 'HND_300x600_A', 1400, DEALERS[0], `${OUT}/hero-b1-a.jpg`);
    await L.shootSummer(b, 'HND_300x600_A', 1500, DEALERS[0], `${OUT}/summer-odometer.jpg`);
    await L.shootSummer(b, 'HND_300x600_B', 1500, DEALERS[0], `${OUT}/summer-postcards.jpg`);
    await L.shootSummer(b, 'ACR_300x600_A', 1500, DEALERS[0], `${OUT}/summer-cascade.png`);
    await L.shootSummer(b, 'ACR_300x600_B', 4000, DEALERS[0], `${OUT}/summer-heathaze.jpg`);
    await L.shootSummer(b, 'ACR_300x600_B', 10000, DEALERS[3], `${OUT}/summer-dealer.jpg`);
    await L.shootFall(b, 'HND_300x600_B', 1100, DEALERS[0], `${OUT}/shipped-b1-b.jpg`);
    await L.shootFall(b, 'ACR_300x600_B', 900, DEALERS[0], `${OUT}/streaks-b2-b.png`);
    for (const [i, d] of [DEALERS[0], DEALERS[4], DEALERS[9], DEALERS[17]].entries())
      await L.shootFall(b, 'HND_300x600_RT', 1000, d, `${OUT}/stamp-${i + 1}.png`);
  }
  if (what === 'all' || what === 'demo') {
    // backdrops for the live leaf demo: the shipped frame with its own leaves switched off
    const noLeaves = '#leafcanvas{visibility:hidden!important}';
    await L.shootFall(b, 'ACR_300x600_A', 1600, DEALERS[0], `${OUT}/demo-b2-a.jpg`, 2, noLeaves);
    await L.shootFall(b, 'HND_300x600_B', 1100, DEALERS[0], `${OUT}/demo-b1-b.jpg`, 2, noLeaves);
  }
  if (what === 'all' || what === 'frames') {
    // frame sequences for the leaf loops (30 fps, deterministic seek)
    for (const [u, end, tag] of [['ACR_300x600_A', 3400, 'b2a'], ['HND_300x600_B', 3000, 'b1b'], ['HND_728x90_B', 3200, 'b1b728']]) {
      const [, w, h] = u.match(/_(\d+)x(\d+)_/);
      const page = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2 });
      const url = `${L.BASE}/AcrobatAnt-HNDACR-Fall-Digital/rounds/rv2/ads/${u}/template.html`;
      await L.cleanArt(page);
      await page.route(/\/images\/[^/?]*[Ll]ogo[^/?]*\.(png|svg)/, r => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: L.neutralLogo(/HND_/.test(r.request().url()) ? '#007cc3' : '#ffffff', true) }));
      await page.route(url, async r => { const res = await r.fetch(); let t = (await res.text()).split('{{DEALER_NAME}}').join(DEALERS[0].name).split('{{DEALER_ID}}').join('0').split('{{CLICK_URL}}').join('#'); r.fulfill({ response: res, body: t }); });
      await page.goto(url, { waitUntil: 'load' }); await page.evaluate(() => window.__adReady); await page.waitForTimeout(400);
      fs.mkdirSync(`${SCRATCH}/frames/${tag}`, { recursive: true });
      let n = 0;
      for (let ms = 0; ms <= end; ms += 1000 / 30) {
        await page.evaluate(m => window.__adSeek(m), ms);
        await page.screenshot({ path: `${SCRATCH}/frames/${tag}/${String(n++).padStart(4, '0')}.png` });
      }
      console.log(tag, n, 'frames');
      await page.close();
    }
  }
  await b.close();
})();
