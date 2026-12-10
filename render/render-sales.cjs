const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {bundle} = require('@remotion/bundler');
const {openBrowser, selectComposition, renderMedia, renderStill} = require('@remotion/renderer');
const {openFilm} = require('./browser.cjs');
const {root, stageSources} = require('./remotion/assets.cjs');
const {entryPoint, browserExecutable, filmSettings} = require('./remotion/settings.cjs');

async function writeCues(film, qa, required) {
  const browser = await openFilm(film);
  try {
    const cues = await browser.page.evaluate(() => window.reelCueTimes);
    if (cues) fs.writeFileSync(path.join(qa, 'cues.json'), JSON.stringify(cues, null, 2));
    if (!cues && required) throw new Error('Esta composición no expone window.reelCueTimes.');
  } finally {
    await browser.close();
  }
}

function encodeMaster(picture, audio, film, scale, output) {
  const audioInput = audio ? ['-i', audio] : [];
  const audioMap = audio ? ['-map', '1:a:0'] : ['-an'];
  const audioOptions = !audio ? [] : path.extname(audio).toLowerCase() === '.mp4'
    ? ['-c:a', 'copy']
    : ['-af', 'loudnorm=I=-16:TP=-1.5:LRA=9', '-c:a', 'aac', '-b:a', '256k'];
  const videoOptions = scale === 1 ? ['-c:v', 'copy'] : [
    '-vf', `scale=${film.width}:${film.height}:flags=lanczos,setsar=1`,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
  ];
  execFileSync('ffmpeg', [
    '-v', 'error', '-n', '-i', picture, ...audioInput, '-map', '0:v:0', ...audioMap,
    ...videoOptions, ...audioOptions, '-t', String(Math.round(film.duration * film.fps) / film.fps),
    '-movflags', '+faststart', output,
  ], {stdio: 'inherit'});
}

async function main() {
  const film = filmSettings(process.env);
  const preview = process.env.PREVIEW === '1';
  const cuesOnly = process.env.CUES_ONLY === '1';
  const silent = process.env.SILENT === '1';
  const qa = path.resolve(root, process.env.QA_DIR || 'render/qa');
  const output = path.resolve(root, process.env.OUTPUT || 'output/Mayora-Sales-Demo-55s-Camera-v4.mp4');
  const scale = Number(process.env.PIXEL_RATIO || (preview ? 1 : 2));
  if (!Number.isFinite(scale) || scale < 1 || scale > 3) throw new Error('PIXEL_RATIO debe estar entre 1 y 3.');

  const legacyAudio = ['render/short-score.wav', 'Mayora-Sales-Demo-groove.mp4', 'render/sales-score.wav'];
  const audio = process.env.SOURCE_AUDIO || (!process.env.FILM_ENTRY && legacyAudio.find(file => fs.existsSync(path.join(root, file))));
  const audioPath = !silent && audio ? path.resolve(root, audio) : null;
  if (!preview && !cuesOnly) {
    if (process.env.FILM_ENTRY && !process.env.OUTPUT) throw new Error('Define OUTPUT para la composición.');
    if (path.extname(output).toLowerCase() !== '.mp4') throw new Error('OUTPUT debe terminar en .mp4.');
    if (fs.existsSync(output)) throw new Error(`Ya existe ${output}. Usa un nombre nuevo.`);
    if (!silent && (!audioPath || !fs.existsSync(audioPath))) {
      throw new Error('Falta el audio. Define SOURCE_AUDIO o usa SILENT=1.');
    }
    fs.mkdirSync(path.dirname(output), {recursive: true});
  }

  fs.mkdirSync(qa, {recursive: true});
  await writeCues(film, qa, cuesOnly);
  if (cuesOnly) return;

  const scratch = fs.mkdtempSync(path.join(preview ? os.tmpdir() : path.dirname(output), '.render-'));
  let browser;
  try {
    const publicDir = path.join(scratch, 'public');
    stageSources(publicDir, film.entry);
    const serveUrl = await bundle({entryPoint, publicDir, outDir: path.join(scratch, 'bundle'), enableCaching: false, symlinkPublicDir: true});
    browser = await openBrowser('chrome', {browserExecutable});
    const inputProps = {film};
    const options = {serveUrl, inputProps, puppeteerInstance: browser};
    const composition = await selectComposition({...options, id: film.id});
    if (preview) {
      const times = (process.env.TIMES || '2.4,5.8,10.5,15.5,19,20.9,24.4,26.4,31.7,37.7,41.7,46.5,52')
        .split(',').map(Number);
      for (const seconds of times) {
        const frame = Math.min(composition.durationInFrames - 1, Math.round(seconds * film.fps));
        if (!Number.isInteger(frame) || seconds < 0) throw new Error(`Tiempo de revisión inválido: ${seconds}.`);
        await renderStill({
          ...options, composition, frame, scale, imageFormat: 'png',
          output: path.join(qa, `t-${seconds}.png`),
        });
      }
      console.log(`Fotogramas Remotion: ${qa}`);
      return;
    }

    const picture = path.join(scratch, 'picture.mp4');
    let lastDecile = -1;
    await renderMedia({
      ...options, composition, scale, muted: true, codec: 'h264', imageFormat: 'png',
      outputLocation: picture, crf: scale === 1 ? 17 : 1, pixelFormat: scale === 1 ? 'yuv420p' : 'yuv444p',
      // Sequential capture keeps CSS masks and filtered logos stable across frames.
      concurrency: 1,
      onProgress: ({progress}) => {
        const decile = Math.floor(progress * 10);
        if (decile !== lastDecile) console.log(`Remotion: ${decile * 10}%`);
        lastDecile = decile;
      },
    });
    const master = path.join(scratch, 'master.mp4');
    encodeMaster(picture, audioPath, film, scale, master);
    fs.linkSync(master, output);
    console.log(`MP4: ${output}`);
  } finally {
    try {
      await browser?.close({silent: true});
    } finally {
      fs.rmSync(scratch, {recursive: true, force: true});
    }
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
