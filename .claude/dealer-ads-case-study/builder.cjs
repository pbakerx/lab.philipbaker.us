const { chromium } = require('playwright'); const L = require('./lib.cjs');
const fs = require('fs');
const REPO = require('path').resolve(__dirname, '../..');
const ADS = `${REPO}/AcrobatAnt-HNDACR-Fall-Digital/rounds/rv2/ads`;
const SRC = fs.readFileSync(`${REPO}/jones/embeds/leaf-lab/fall-ad-builder.html`, 'utf8');
function scrub(t) {
  return t.replace(/Norm Reeves Honda Superstore Huntington Beach/g, 'Lakeside Motors')
    .replace(/Herb Connolly Acura of Framingham/g, 'Harbor Point Motor Co.')
    .replace(/Honda \/ Acura Fall Display/g, 'Fall Display')
    .replace(/Honda/g, 'Brand 1').replace(/Acura/g, 'Brand 2');
}
const mime = f => f.endsWith('.png') ? 'image/png' : f.endsWith('.svg') ? 'image/svg+xml' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.json') ? 'application/json' : f.endsWith('.ttf') ? 'font/ttf' : f.endsWith('.otf') ? 'font/otf' : 'text/html';
(async () => {
  const unit = process.argv[3] || 'HND_300x600_B', out = process.argv[2], at = +(process.argv[4] || 1800);
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 });
  page.on('pageerror', e => console.log('ERR', e.message)); page.on('response', r => { if (r.status() >= 400) console.log('FAIL', r.status(), r.url()); });
  await page.route(/\/images\/[^/?]*[Ll]ogo[^/?]*\.(png|svg)/, r => r.fulfill({ status: 200, contentType: 'image/svg+xml',
    body: L.neutralLogo(/HND_/.test(r.request().url()) ? '#007cc3' : '#ffffff', true) }));
  await page.route('**/builder.html', r => r.fulfill({ status: 200, contentType: 'text/html', body: scrub(SRC) }));
  await page.route(/\/Design%20Lab\/leaf-presets\.json/, r => r.fulfill({ status: 200, contentType: 'application/json', body: fs.readFileSync(`${REPO}/jones/embeds/leaf-lab/leaf-presets.json`) }));
  await page.route(/\/Ad%20Build\/units\/([A-Z]+_\d+x\d+_[A-Z]+)\/([^?]+)/, r => {
    const m = r.request().url().match(/\/Ad%20Build\/units\/([A-Z]+_\d+x\d+_[A-Z]+)\/([^?]+)/);
    const f = `${ADS}/${m[1]}/${decodeURIComponent(m[2])}`;
    if (/images\/[^/]*[Ll]ogo/.test(f)) return r.fulfill({ status: 200, contentType: 'image/svg+xml', body: L.neutralLogo(/HND_/.test(f) ? '#007cc3' : '#ffffff', true) });
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = fs.readFileSync(f); if (/\.html$/.test(f)) body = scrub(body.toString());
    r.fulfill({ status: 200, contentType: mime(f), body });
  });
  await page.route(/\/Ad%20Build\/(assets\/sprites|fonts)\/([^?]+)/, r => {
    const m = r.request().url().match(/\/Ad%20Build\/(assets\/sprites|fonts)\/([^?]+)/);
    const name = decodeURIComponent(m[2]).replace(/Brand 2/g, 'Acura').replace(/Brand 1/g, 'Honda');   // file names, not shown text
    const cands = [`${ADS}/HND_300x600_A/images/${name}`, `${ADS}/HND_300x600_A/fonts/${name}`, `${ADS}/ACR_300x600_A/fonts/${name}`, `${REPO}/jones/embeds/leaf-lab/assets/${name}`];
    const f = cands.find(fs.existsSync); if (!f) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: mime(f), body: fs.readFileSync(f) });
  });
  await page.route(/\/Ad%20Build\/units\/units\.json/, r => r.fulfill({ status: 200, contentType: 'application/json',
    body: JSON.stringify({ units: fs.readdirSync(ADS).map(u => { const [, size, cr] = u.match(/_(\d+x\d+)_([A-Z]+)$/); return { unit: u, size, creative: cr, hasEngine: cr !== 'RT' }; }) }) }));
  await page.route(/\/Ad%20Build\/layout-overrides\.json/, r => r.fulfill({ status: 404, body: '' }));
  await page.route(/\/api\//, r => r.fulfill({ status: 404, body: '' }));
  // master art the builder stages from: map to the unit's own copy
  await page.route(/\/Ad%20Build\/assets\/(HND|ACR)\/(\d+x\d+)\/([AB])_F\d\/img_vehicle[^/?]*\.png/, r => {
    const [, br, size, cut] = r.request().url().match(/\/Ad%20Build\/assets\/(HND|ACR)\/(\d+x\d+)\/([AB])_F\d\//);
    const f = `${ADS}/${br}_${size}_${cut}/images/vehicle.png`;
    r.fulfill({ status: 200, contentType: 'image/png', body: fs.readFileSync(f) });
  });
  await page.goto(`${L.BASE}/jones/embeds/leaf-lab/builder.html`, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  await page.selectOption('#unitCtx', unit); await page.waitForTimeout(2500);
  const opts = await page.$$eval('#presetSelect option', os => os.map(o => o.value));
  const want = opts.find(v => v.includes(unit)); console.log('take', want);
  if (want) { await page.selectOption('#presetSelect', want); await page.waitForTimeout(1500); }
  await page.waitForTimeout(1500);
  await page.evaluate(v => { const r = document.getElementById('timeScrub'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }, at);
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    document.querySelectorAll('input[type=text]').forEach(i => i.value = i.value.replace(/HND/g, 'B1').replace(/ACR/g, 'B2'));
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const n = w.currentNode; n.nodeValue = n.nodeValue.replace(/HND/g, 'B1').replace(/ACR/g, 'B2').replace(/Acura/g, 'Brand 2').replace(/Honda/g, 'Brand 1'); }
    document.querySelectorAll('input[placeholder]').forEach(i => i.placeholder = i.placeholder.replace(/HND/g, 'B1').replace(/ACR/g, 'B2'));
  });
  await page.screenshot({ path: `${out}/builder_${unit}.png` });
  fs.writeFileSync(`${out}/builder_text.txt`, await page.evaluate(() => document.body.innerText + '\n' + [...document.querySelectorAll('option')].map(o => o.textContent).join('\n')));
  await b.close();
})();
