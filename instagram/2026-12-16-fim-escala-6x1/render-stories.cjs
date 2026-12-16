// Gera as telas verticais (1080x1920) a partir de stories.html.
// Uso, dentro desta pasta:
//   node render-stories.cjs "$PWD/stories.html" "$PWD"              -> story-1..3.png (Instagram)
//   node render-stories.cjs "$PWD/stories.html" "$PWD" wa status-whatsapp -> status-whatsapp-1..3.png
const { chromium } = require('playwright');
(async () => {
  const [src, out, idp = 'st', name = 'story'] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 2100 }, deviceScaleFactor: 1 });
  await p.goto('file://' + src, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  for (let i = 1; i <= 3; i++) await p.locator('#' + idp + i).screenshot({ path: `${out}/${name}-${i}.png` });
  await b.close();
})();
