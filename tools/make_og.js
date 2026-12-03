// Renders social preview images (img/og/*.jpg) from tools/og.html.
// Needs the site served at http://localhost:8765 (python3 -m http.server 8765).
const { chromium } = require('playwright');
const fs = require('fs');
const games = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
  fs.mkdirSync('img/og', { recursive: true });
  const shot = async (name, qs) => { await pg.goto('http://localhost:8765/tools/og.html?' + new URLSearchParams(qs)); await pg.waitForTimeout(700); await pg.screenshot({ path: `img/og/${name}.jpg`, type: 'jpeg', quality: 82 }); };
  await shot('home', { home: 1, place: 'clubhouse' });
  await shot('games', { t: 'Free learning games', s: 'ABC, numbers, colors, shapes, puzzles, mazes, memory and music', f: 'juno-2', place: 'meadow', e: '🎮', p: '15 games · 30 levels each · Ages 1–5' });
  for (const g of games) await shot(g.slug, { t: g.name, s: g.short, f: g.friend + '-' + g.pose, place: g.place, e: g.emoji });
  await b.close();
})();
