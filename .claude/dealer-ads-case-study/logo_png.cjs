const { chromium } = require('playwright'); const L = require('./lib.cjs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 520, height: 132 } });
  await p.setContent(`<html><body style="margin:0;background:transparent">${L.neutralLogo('#007cc3', true).replace('<svg ', '<svg width="520" height="132" ')}</body></html>`);
  await p.screenshot({ path: process.argv[2], omitBackground: true }); await b.close(); })();
