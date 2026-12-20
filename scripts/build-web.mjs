import { build } from 'esbuild';
import { mkdir, copyFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const webDir = resolve(root, 'web');
const distDir = resolve(root, 'dist');
await mkdir(distDir, { recursive: true });

const entry = await readFile(resolve(webDir, 'game.js'), 'utf8');
const cdnThree = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
if (!entry.includes(cdnThree)) throw new Error('Expected Three.js import was not found in web/game.js');
await build({
  stdin: {
    contents: entry.replace(cdnThree, 'three'),
    resolveDir: webDir,
    sourcefile: 'game-entry.js',
    loader: 'js'
  },
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  minify: true,
  outfile: resolve(distDir, 'game.js')
});

for (const file of ['index.html', 'style.css', 'manifest.webmanifest', 'icon.svg', 'sw.js']) {
  await copyFile(resolve(webDir, file), resolve(distDir, file));
}
console.log('Browser game bundled into dist/ with Three.js and local game systems.');
