const fs = require('node:fs');
const path = require('node:path');
const catalog = require('./catalog.json');

const entryPoint = path.join(__dirname, 'index.jsx');
const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE ||
  process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync(macChrome) ? macChrome : undefined);

function filmSettings(env) {
  const entry = env.FILM_ENTRY || catalog[0].entry;
  const base = catalog.find(film => film.entry === entry) || catalog[0];
  const [width, height] = (env.SIZE || `${base.width}x${base.height}`).split('x').map(Number);
  const fps = Number(env.FPS || base.fps);
  const duration = Number(env.DURATION || base.duration);
  if (![width, height].every(value => Number.isInteger(value) && value > 0 && value % 2 === 0)) {
    throw new Error('SIZE debe tener dos dimensiones pares, por ejemplo 1920x1080.');
  }
  if (!Number.isInteger(fps) || fps <= 0 || !Number.isFinite(duration) || duration <= 0 || Math.round(duration * fps) < 1) {
    throw new Error('FPS debe ser un entero positivo y DURATION debe producir al menos un fotograma.');
  }
  return {id: base.entry === entry ? base.id : 'CustomFilm', entry, width, height, fps, duration, soundMotion: env.SOUND_MOTION === '1'};
}

module.exports = {entryPoint, browserExecutable, filmSettings};
