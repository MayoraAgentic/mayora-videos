const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {root, stageSources, watchSources} = require('./assets.cjs');
const {entryPoint, filmSettings} = require('./settings.cjs');

async function main() {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'mayora-studio-'));
  let stopWatching;
  try {
    const film = filmSettings(process.env);
    const publicDir = path.join(scratch, 'public');
    stageSources(publicDir, film.entry);
    stopWatching = watchSources(publicDir, film.entry);
    const args = ['studio', entryPoint, `--public-dir=${publicDir}`];
    if (process.env.SOURCE_AUDIO) {
      const audio = path.resolve(root, process.env.SOURCE_AUDIO);
      film.soundtrack = `soundtrack${path.extname(audio)}`;
      fs.copyFileSync(audio, path.join(publicDir, film.soundtrack));
    }
    if (process.env.FILM_ENTRY || process.env.SOURCE_AUDIO || process.env.SIZE || process.env.FPS || process.env.DURATION || film.soundMotion) {
      const props = path.join(scratch, 'props.json');
      fs.writeFileSync(props, JSON.stringify({film}));
      args.push(`--props=${props}`);
    }

    const cliDirectory = path.dirname(require.resolve('@remotion/cli/package.json'));
    const studio = spawn(process.execPath, [
      path.join(cliDirectory, 'remotion-cli.js'), ...args, ...process.argv.slice(2),
    ], {cwd: path.resolve(__dirname, '..'), stdio: 'inherit'});
    const stop = () => studio.kill('SIGTERM');
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
    try {
      const [code, signal] = await new Promise((resolve, reject) => {
        studio.once('error', reject);
        studio.once('exit', (...result) => resolve(result));
      });
      if (code !== null) process.exitCode = code;
      else if (signal !== 'SIGINT' && signal !== 'SIGTERM') process.exitCode = 1;
    } finally {
      process.off('SIGINT', stop);
      process.off('SIGTERM', stop);
    }
  } finally {
    stopWatching?.();
    fs.rmSync(scratch, {recursive: true, force: true});
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
