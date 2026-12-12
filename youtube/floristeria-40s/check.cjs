const assert = require('node:assert/strict');
const {openFilm} = require('../../render/browser.cjs');

async function check() {
  const film = await openFilm({entry: 'youtube/floristeria-40s/index.html', height: 1080});
  try {
    // Test both continuous playback and seeking backwards in Remotion Studio.
    for (const seconds of [0, 3, 7, 9.1, 10, 24.5, 26, 35, 39, 24.5, 9.1, 0]) {
      const state = await film.page.evaluate(t => {
        window.__renderFrame(t);
        const css = selector => getComputedStyle(document.querySelector(selector));
        return {
          text: document.querySelector('#typed').textContent,
          filter: css('.filter svg').opacity,
          inscription: css('.inscription p').clipPath,
          title: css('#bridge').clipPath,
          pending: css('.status').opacity,
          brand: css('.end-title').opacity,
        };
      }, seconds);
      if (seconds === 0) assert.equal(state.text, '');
      if (seconds === 3) assert.match(state.text, /mamá\.$/);
      if (seconds === 7) assert.match(state.title, /circle\(118%/);
      if (seconds === 9.1) assert.equal(state.filter, '0');
      if (seconds === 10) assert.equal(state.filter, '1');
      if (seconds === 24.5) assert.match(state.inscription, /100%/);
      if (seconds === 26) assert.doesNotMatch(state.inscription, /100%/);
      if (seconds === 35) assert.equal(state.pending, '1');
      if (seconds === 39) assert.equal(state.brand, '1');
    }
    assert.deepEqual(film.errors, []);
    console.log('Flora OK');
  } finally {
    await film.close();
  }
}
check().catch(error => { console.error(error); process.exitCode = 1; });
