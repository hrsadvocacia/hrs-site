// Gera story-1.png a story-3.png (1080x1920) a partir de stories.html.
// Uso, dentro desta pasta: node render-stories.cjs "$PWD/stories.html" "$PWD"
const { chromium } = require('playwright');
(async () => {
  const [src, out] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 3600, height: 2100 }, deviceScaleFactor: 1 });
  await p.goto('file://' + src, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  for (let i = 1; i <= 3; i++) await p.locator('#st' + i).screenshot({ path: `${out}/story-${i}.png` });
  await b.close();
})();
