const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const visualExtensions = new Set([
  '.html', '.js', '.jsx', '.mjs', '.css', '.json', '.svg', '.png', '.jpg',
  '.jpeg', '.webp', '.gif', '.avif', '.ttf', '.otf', '.woff', '.woff2',
]);
const rootVisualExtensions = new Set(['.html', '.js', '.jsx', '.mjs', '.css']);
const excluded = new Set([
  '.git', '.cache', 'node_modules', 'output', 'uploads', 'client-documents', 'qa', 'remotion',
]);

function sourceDirectories(entry) {
  const directories = ['assets', 'render/vendor', 'reel', 'youtube'];
  if (!entry) return directories;

  const relative = path.relative(root, path.resolve(root, entry));
  const parts = relative.split(path.sep);
  if (path.isAbsolute(relative) || parts[0] === '..' || parts.some(part => excluded.has(part))) {
    throw new Error('FILM_ENTRY debe estar en una carpeta de composición del repo.');
  }
  const directory = path.dirname(relative);
  if (directory !== '.' && !directories.some(base => directory === base || directory.startsWith(base + path.sep))) {
    directories.push(directory);
  }
  return directories;
}

function copySource(source, destination) {
  fs.cpSync(source, destination, {
    recursive: true,
    filter: filename => {
      if (excluded.has(path.basename(filename))) return false;
      const stat = fs.lstatSync(filename);
      return stat.isDirectory() ||
        (stat.isFile() && visualExtensions.has(path.extname(filename).toLowerCase()));
    },
  });
}

function stageSources(destination, entry) {
  const source = path.join(destination, 'source');
  const files = fs.readdirSync(root, {withFileTypes: true})
    .filter(item => item.isFile() && rootVisualExtensions.has(path.extname(item.name)))
    .map(item => item.name);
  for (const relative of [...files, ...sourceDirectories(entry)]) {
    copySource(path.join(root, relative), path.join(source, relative));
  }
  if (entry && !fs.existsSync(path.join(source, entry))) {
    throw new Error(`No se encontró la composición HTML: ${entry}`);
  }
}

function watchSources(destination, entry) {
  const revision = path.join(destination, 'revision.txt');
  let version = 0;
  fs.writeFileSync(revision, '0');
  const changes = new Set();
  let timer;
  function schedule(directory, filename) {
    if (!filename) return;
    const relative = path.join(directory, filename);
    const extensions = directory ? visualExtensions : rootVisualExtensions;
    if (relative.split(path.sep).some(part => excluded.has(part)) ||
        !extensions.has(path.extname(relative).toLowerCase())) return;
    changes.add(relative);
    clearTimeout(timer);
    timer = setTimeout(() => {
      for (const file of changes) {
        const source = path.join(root, file);
        const target = path.join(destination, 'source', file);
        try {
          if (fs.lstatSync(source, {throwIfNoEntry: false})?.isFile()) {
            copySource(source, target);
          } else {
            fs.rmSync(target, {force: true});
          }
        } catch (error) {
          console.error(`Studio no pudo actualizar ${file}: ${error.message}`);
        }
      }
      changes.clear();
      fs.writeFileSync(revision, String(++version));
    }, 100);
  }
  const watchers = ['', ...sourceDirectories(entry)].map(directory =>
    fs.watch(path.join(root, directory), {recursive: Boolean(directory)},
      (_, filename) => schedule(directory, filename)));
  return () => {
    clearTimeout(timer);
    watchers.forEach(watcher => watcher.close());
  };
}

module.exports = {root, stageSources, watchSources};
