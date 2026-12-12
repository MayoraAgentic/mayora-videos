const assert = require('node:assert/strict');
const {mkdir} = require('node:fs/promises');
const {resolve} = require('node:path');
const {openFilm} = require('../../render/browser.cjs');

const entry = 'youtube/estructuramos-40s/index.html';
const reviewFrames = [0, 2.6, 4.4, 6.9, 9.33, 11.7, 12.64, 13, 14.54, 16.5, 20.2, 23.8, 25.8, 27.5, 28.5, 33.5, 36.8, 39.8];

async function check() {
  const film = await openFilm({entry, height: 1080});
  try {
    const seen = new Map();
    const qaDir = process.env.QA_FRAMES && resolve(process.env.QA_FRAMES);
    if (qaDir) await mkdir(qaDir, {recursive: true});
    for (const seconds of [...reviewFrames, ...reviewFrames.slice().reverse()]) {
      const state = await film.page.evaluate(time => {
        window.__renderFrame(time);
        function describe(selector) {
          const element = document.querySelector(selector);
          const style = getComputedStyle(element);
          const rect = element.getBoundingClientRect();
          return {
            text: element.textContent.trim(),
            visible: style.visibility === 'visible',
            opacity: Number(style.opacity),
            bounds: [rect.left, rect.top, rect.right, rect.bottom].map(Math.round),
            mask: style.clipPath,
            path: style.strokeDashoffset,
          };
        }
        return {
          typed: describe('#typed'),
          sent: describe('#sent'),
          title: describe('.editorial'),
          prompt: describe('#prompt'),
          reply: describe('#reply'),
          tile: describe('#tile'),
          reference: describe('#reference'),
          dimensions: describe('#width-line'),
          slat: describe('#pergola .slat path'),
          confirmation: describe('#confirmation'),
          inbox: describe('#inbox'),
          detail: describe('.ticket-detail h1'),
          status: describe('.status'),
          close: describe('.close-content'),
        };
      }, seconds);
      if (seen.has(seconds)) {
        assert.deepEqual(state, seen.get(seconds), `Reverse seek at ${seconds} s`);
      } else {
        seen.set(seconds, state);
        if (qaDir) {
          const name = seconds.toFixed(2).padStart(5, '0');
          await film.page.screenshot({path: resolve(qaDir, `frame-${name}.png`)});
        }
      }
    }

    function visible(seconds, name) {
      const {visible, opacity, bounds} = seen.get(seconds)[name];
      assert(visible && opacity > .98, `${name} should be settled at ${seconds} s`);
      assert(bounds[0] >= 0 && bounds[1] >= 0 && bounds[2] <= 1920 && bounds[3] <= 1080,
        `${name} should fit frame at ${seconds} s: ${bounds}`);
    }

    assert.equal(seen.get(0).typed.text, '');
    assert.match(seen.get(2.6).typed.text, /terraza\.$/);
    [[4.4, 'sent'], [6.9, 'title'], [9.33, 'prompt'], [11.7, 'reply'], [11.7, 'tile'],
      [13, 'reference'], [16.5, 'reference'], [20.2, 'confirmation'], [23.8, 'confirmation'],
      [25.8, 'tile'], [28.5, 'tile'], [33.5, 'detail'], [33.5, 'status'], [39.8, 'close']]
      .forEach(([seconds, name]) => visible(seconds, name));

    const proof = seen.get(33.5);
    assert.match(proof.detail.text, /Pérgola para terraza/);
    assert.match(proof.status.text, /Por cotizar/);
    assert.deepEqual(film.errors, []);
    console.log('Estructuramos OK · montaje, encuadres y estados al avanzar y retroceder');
  } finally {
    await film.close();
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });
