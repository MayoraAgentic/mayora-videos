const assert = require('node:assert/strict');
const {mkdir} = require('node:fs/promises');
const {resolve} = require('node:path');
const {openFilm} = require('../../render/browser.cjs');

const entry = 'youtube/estructuramos-voz/index.html';
const reviewFrames = [0, 3.9, 5.5, 8.9, 11.7, 18.8, 20.8, 22, 24.5, 25.6, 26, 28.9, 30.8, 33, 36.8, 39.9, 40.5, 42.5, 45.6, 49, 51, 53.3, 56, 59.98];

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
          draft: describe("#draft-text"),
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
    assert.match(seen.get(3.9).typed.text, /terraza\.$/);
    [[5.5, 'sent'], [8.9, 'title'], [11.7, 'prompt'], [22, 'reply'], [24.5, 'tile'],
      [26, 'reference'], [33, 'reference'], [36.8, 'confirmation'], [51, 'draft'],
      [39.9, 'tile'], [42.5, 'tile'], [45.6, 'detail'], [45.6, 'status'], [56, 'close']]
      .forEach(([seconds, name]) => visible(seconds, name));

    const proof = seen.get(45.6);
    assert.match(proof.detail.text, /Pérgola para terraza/);
    assert.match(proof.status.text, /Por cotizar/);
    assert.deepEqual(film.errors, []);
    console.log('Estructuramos OK · montaje, encuadres y estados al avanzar y retroceder');
  } finally {
    await film.close();
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });
