// Shared offline browser setup for export and motion verification.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const puppeteer = require('puppeteer');
const {browserExecutable} = require('./remotion/settings.cjs');
const root = path.resolve(__dirname, '..');
async function openFilm({pixelRatio=1,entry="Mayora Intro.html", soundMotion=false,width=1920,height=1124}={}) {
  const errors = [];
  const server = http.createServer((req, res) => {
    const file = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0]));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404); res.end(); return;
    }
    const ext = path.extname(file);
    res.setHeader('Content-Type', {'.html':'text/html','.jsx':'text/javascript','.js':'text/javascript','.ttf':'font/ttf','.css':'text/css','.svg':'image/svg+xml'}[ext] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await puppeteer.launch({headless:true,executablePath:browserExecutable,args:['--no-sandbox','--force-color-profile=srgb']});
    const page = await browser.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if(message.type()==='error' || message.type()==='warn' && /GSAP|Invalid property/.test(message.text())) errors.push(message.text());
    });
    await page.setViewport({width,height,deviceScaleFactor:pixelRatio});
    const query = new URLSearchParams({render:'1'});
    if(soundMotion)query.set('sound-motion','1');
    await page.goto(`http://127.0.0.1:${server.address().port}/${entry.split('/').map(encodeURIComponent).join('/')}?${query}`, {waitUntil:'domcontentloaded',timeout:60000});
    await page.waitForFunction('typeof window.__renderFrame === "function"', {timeout:60000});
    if(errors.length) throw new Error(errors.join('\n'));
    return {page,errors,close:async()=>{await browser.close();server.close();}};
  } catch(error) {
    if(browser)await browser.close(); server.close(); throw error;
  }
}
module.exports = {openFilm,root};
