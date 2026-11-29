const { chromium } = require('playwright'); const L = require('./lib.cjs'); const { DEALERS } = require('./dealers.cjs');
const fs = require('fs');
const OLD = fs.readFileSync(process.argv[3], 'utf8');
function scrub(t) {
  return t.replace(/R1 AHM Fall Seasonal Display Creative Feedback/g, 'Round 1 Creative Feedback')
    .replace(/AHM /g, '').replace(/Honda(&nbsp;|\s)Acura/g, 'Dealer$1Network')
    .replace(/Honda/g, 'Brand 1').replace(/Acura/g, 'Brand 2').replace(/HONDA/g, 'BRAND 1').replace(/ACURA/g, 'BRAND 2');
}
(async () => {
  const b = await chromium.launch(); const out = process.argv[2];
  const page = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  page.on('pageerror', e => console.log('ERR', e.message));
  const root = `${L.BASE}/AcrobatAnt-HNDACR-Fall-Digital/`;
  await page.route(/\/images\/[^/?]*[Ll]ogo[^/?]*\.(png|svg)/, r => r.fulfill({ status: 200, contentType: 'image/svg+xml',
    body: L.neutralLogo(/HND_/.test(r.request().url()) ? '#007cc3' : '#ffffff', true) }));
  await page.route(root + 'board.html', r => r.fulfill({ status: 200, contentType: 'text/html', body: scrub(OLD) }));
  await page.route(/dealers\.js/, r => r.fulfill({ status: 200, contentType: 'text/javascript',
    body: 'const DEALER_FEED = ' + JSON.stringify({ HND: DEALERS.slice(0, 15).map(d => [d.id, d.name]), ACR: DEALERS.slice(15).map(d => [d.id, d.name]) }) + ';' }));
  await page.route(/(rounds\.json|feedback\.json)/, async r => { const res = await r.fetch(); let t = scrub(await res.text());
    if (/rounds\.json/.test(r.request().url())) { const j = JSON.parse(t); j.pop(); t = JSON.stringify(j); }   // the board as it stood at Version 2
    r.fulfill({ response: res, body: t }); });
  await page.goto(root + 'board.html', { waitUntil: 'load' });
  await page.waitForTimeout(4000);
  const fixText = () => page.evaluate(() => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const n = w.currentNode; n.nodeValue = n.nodeValue.replace(/\bHND\b/g, 'B1').replace(/\bACR\b/g, 'B2'); }
  });
  const scrubTo = async s => { await page.evaluate(v => { const r = document.getElementById('scrub'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }, s); await page.waitForTimeout(600); };
  // shot 1: compare, 160x600 A against Version 1
  await page.click('.chip[data-creative="A"][data-size="160x600"]'); await page.waitForTimeout(2500);
  await page.click('#compareMore'); await page.waitForTimeout(400);
  console.log('cmp items', await page.$$eval('.cmp-item', els => els.map(e => e.textContent.trim())));
  const v1 = await page.$$('.cmp-item'); if (v1.length) await v1[0].click();
  await page.waitForTimeout(3000);
  const max = await page.evaluate(() => document.getElementById('scrub').max); console.log('scrub max', max);
  await scrubTo(Math.round(+max * 0.05)); await fixText(); await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/board_compare.png` });
  await page.screenshot({ path: `${out}/board_compare_full.png`, fullPage: true });
  // shot 2: client notes on 728x90 A
  await page.click('#compareBtn'); await page.waitForTimeout(500);
  await page.click('.chip[data-creative="A"][data-size="728x90"]'); await page.waitForTimeout(2500);
  await page.click('#drawerHandle'); await page.waitForTimeout(1500); await fixText();
  await page.screenshot({ path: `${out}/board_notes.png`, fullPage: true });
  const txt = await page.evaluate(() => document.body.innerText);
  fs.writeFileSync(`${out}/board_text.txt`, txt);
  await b.close();
})();
