// render-frames.js
// Frame-perfect capture of "Mayora Intro.html" at exactly 1920×1080.
//
// What it does:
//   1. Spins up a tiny static file server rooted at the PROJECT folder (the
//      parent of this /render dir) so the page's relative .jsx files and Babel
//      load correctly (file:// would break the Babel XHR fetches).
//   2. Launches headless Chromium, opens the film in ?render=1 mode.
//   3. Steps through the timeline one frame at a time using the page's
//      deterministic window.__renderFrame(t) hook, saving a PNG per frame.
//
// Output: ./frames/frame-00001.png, frame-00002.png, …
// Then stitch with ffmpeg (see README / `npm run video`).
//
// Usage:  node render-frames.js            (defaults: 60fps, full duration)
//         FPS=30 node render-frames.js     (override frame rate)
//         START=5 END=12 node render-frames.js   (capture only 5s–12s)

const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const PROJECT_DIR = path.resolve(__dirname, '..');     // folder holding the .html
const HTML_FILE = 'Mayora Intro.html';
const FRAMES_DIR = path.join(__dirname, 'frames');
const PORT = 8723;

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.jsx': 'text/javascript',
  '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let rel = decodeURIComponent(req.url.split('?')[0]);
      if (rel === '/') rel = '/' + HTML_FILE;
      const file = path.join(PROJECT_DIR, rel);
      if (!file.startsWith(PROJECT_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404); res.end('not found'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(PORT, () => resolve(server));
  });
}

(async () => {
  const fps = parseInt(process.env.FPS || '60', 10);
  const server = await startServer();
  console.log(`· static server on http://localhost:${PORT}`);

  if (!fs.existsSync(FRAMES_DIR)) fs.mkdirSync(FRAMES_DIR, { recursive: true });
  // clear old frames
  for (const f of fs.readdirSync(FRAMES_DIR)) if (f.endsWith('.png')) fs.unlinkSync(path.join(FRAMES_DIR, f));

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--force-color-profile=srgb', '--disable-lcd-text', '--hide-scrollbars'],
  });
  const page = await browser.newPage();
  // 1920×1080 canvas + 44px scrubber row ⇒ the film auto-scales to exactly 1:1
  await page.setViewport({ width: 1920, height: 1124, deviceScaleFactor: 1 });

  const url = `http://localhost:${PORT}/${encodeURIComponent(HTML_FILE)}?render=1`;
  console.log(`· opening ${url}`);
  await page.goto(url, { waitUntil: 'networkidle0' });

  // wait for the render harness + fonts to be ready
  await page.waitForFunction('typeof window.__renderFrame === "function" && typeof window.__filmInfo === "object"', { timeout: 30000 });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise(r => setTimeout(r, 400)); // settle

  const info = await page.evaluate('window.__filmInfo');
  const start = parseFloat(process.env.START || '0');
  const end = parseFloat(process.env.END || String(info.duration));
  const totalFrames = Math.ceil((end - start) * fps);
  console.log(`· duration ${info.duration}s · capturing ${start}s→${end}s @ ${fps}fps = ${totalFrames} frames`);

  const t0 = Date.now();
  for (let i = 0; i < totalFrames; i++) {
    const t = start + i / fps;
    await page.evaluate((tt) => window.__renderFrame(tt), t);
    const num = String(i + 1).padStart(5, '0');
    await page.screenshot({
      path: path.join(FRAMES_DIR, `frame-${num}.png`),
      clip: { x: 0, y: 0, width: 1920, height: 1080 },
      optimizeForSpeed: true,
    });
    if (i % 30 === 0 || i === totalFrames - 1) {
      const pct = (((i + 1) / totalFrames) * 100).toFixed(1);
      process.stdout.write(`\r  frame ${i + 1}/${totalFrames}  (${pct}%)   `);
    }
  }
  console.log(`\n· done in ${((Date.now() - t0) / 1000).toFixed(1)}s → ${FRAMES_DIR}`);

  await browser.close();
  server.close();
  console.log('· next:  npm run video    (needs ffmpeg installed)');
})().catch((e) => { console.error(e); process.exit(1); });
