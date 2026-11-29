// Shared render harness: neutral logo, invented dealer, frame seek.
const BASE = 'http://127.0.0.1:8931';
function neutralLogo(color, sub) {
  // placeholder mark: ring monogram + BRAND wordmark (+ optional subline)
  const vb = sub ? '0 0 260 66' : '0 0 260 46';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">
  <g fill="none" stroke="${color}" stroke-width="5"><circle cx="30" cy="23" r="18"/></g>
  <path d="M20 29 L30 13 L40 29" fill="none" stroke="${color}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
  <text x="60" y="37" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="36" letter-spacing="7" fill="${color}">BRAND</text>
  ${sub ? `<text x="130" y="62" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="500" font-size="17" letter-spacing="1" fill="${color}">Parts + Service</text>` : ''}
</svg>`;
}
function logoFor(url) {
  const fallHnd = /rounds\/rv\d\/ads\/HND_[^/]+\/images\/logo\.png/.test(url);
  if (fallHnd) return neutralLogo('#007cc3', true);
  if (/HondaLogo\.svg|frame1_logo/.test(url)) return neutralLogo('#ffffff', false);
  return neutralLogo('#ffffff', true);
}
const CLEAN = (process.env.SCRATCH || '/tmp/dealer-ads-render') + '/clean';
async function cleanArt(page) {
  // art with brand marks blurred (shirt lettering, grille emblems) stands in for the original
  await page.route(/\/rounds\/rv\d\/ads\/([A-Z]+_\d+x\d+_[A-Z]+)\/images\/([^/?]+\.png)/, r => {
    const m = r.request().url().match(/\/ads\/([A-Z]+_\d+x\d+_[A-Z]+)\/images\/([^/?]+\.png)/);
    const f = `${CLEAN}/${m[1]}/images/${m[2]}`;
    if (require('fs').existsSync(f)) return r.fulfill({ status: 200, contentType: 'image/png', body: require('fs').readFileSync(f) });
    return r.fallback();
  });
}
async function prep(page, adUrl, dealer) {
  await cleanArt(page);
  await page.route(/\/images\/[^/?]*[Ll]ogo[^/?]*\.(png|svg)/, r =>
    r.fulfill({ status: 200, contentType: 'image/svg+xml', body: logoFor(r.request().url()) }));
  await page.route(adUrl, async r => {
    const res = await r.fetch(); let t = await res.text();
    t = t.split('{{DEALER_NAME_RAW}}').join(dealer.name).split('{{DEALER_NAME}}').join(dealer.name)
         .split('{{DEALER_ID}}').join(dealer.id).split('{{CLICK_URL}}').join('#');
    r.fulfill({ response: res, body: t, contentType: 'text/html' });
  });
}
async function shootFall(browser, unit, ms, dealer, out, scale = 2, css = '') {
  const [, w, h] = unit.match(/_(\d+)x(\d+)_/);
  const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: scale });
  page.on('pageerror', e => console.log(unit, 'ERR', e.message));
  const url = `${BASE}/AcrobatAnt-HNDACR-Fall-Digital/rounds/rv2/ads/${unit}/template.html`;
  await prep(page, url, dealer);
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => window.__adReady);
  await page.waitForTimeout(400);
  await page.evaluate(m => window.__adSeek(m), ms);
  if (css) await page.addStyleTag({ content: css });
  await page.waitForTimeout(250);
  await page.screenshot({ path: out, type: out.endsWith('.jpg') ? 'jpeg' : 'png', quality: out.endsWith('.jpg') ? 86 : undefined });
  await page.close();
}
async function shootSummer(browser, unit, ms, dealer, out, scale = 2) {
  const [, w, h] = unit.match(/_(\d+)x(\d+)_/);
  const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: scale });
  const url = `${BASE}/honda-acura/ads/${unit}/index.html`;
  await prep(page, url, dealer);
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await page.evaluate(m => { document.getAnimations().forEach(a => { a.pause(); a.currentTime = m; }); }, ms);
  await page.waitForTimeout(250);
  await page.screenshot({ path: out, type: out.endsWith('.jpg') ? 'jpeg' : 'png', quality: out.endsWith('.jpg') ? 86 : undefined });
  await page.close();
}
module.exports = { neutralLogo, shootFall, shootSummer, cleanArt, BASE };
