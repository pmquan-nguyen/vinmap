// Writes the public site to dist/: only the files the pages load, code bundled and minified, no source maps.
import { build } from 'esbuild';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), dist = join(root, 'dist');
const PAGES = ['index.html', 'tour/index.html', 'inside/index.html'];
const COPY = ['data', 'img', 'tour/ids.json', 'tour/models.json', 'tour/photos.json', 'vendor/three-LICENSE.txt'];
const ALLOWED = new Set(['.html', '.css', '.js', '.json', '.webp', '.txt']);

await rm(dist, { recursive: true, force: true });
const { metafile } = await build({
  absWorkingDir: root, outdir: dist, outbase: root,
  entryPoints: ['js/main.js', 'tour/js/main.js', 'inside/js/main.js', 'style.css', 'tour/style.css', 'inside/style.css'],
  alias: { three: './vendor/three.module.js' },
  metafile: true, bundle: true, splitting: true, format: 'esm', minify: true, sourcemap: false, target: 'safari16',
  legalComments: 'eof', chunkNames: 'chunks/[hash]', logLevel: 'warning',
});
for (const page of PAGES) {
  // The bundle has Three.js inside, so the import map goes, and with it the only inline script.
  const html = (await readFile(join(root, page), 'utf8')).replace(/<script type="importmap">.*?<\/script>\n?/s, '');
  if (/<script(?![^>]*\ssrc=)|\sstyle="|\son\w+="/i.test(html)) throw new Error(`${page}: inline code is blocked by the security headers`);
  // Name the files the page's script needs at once, so that a phone fetches them together and not one after another.
  const parts = new Set(), add = file => { for (const i of metafile.outputs[file].imports) if (i.kind === 'import-statement' && !parts.has(i.path)) { parts.add(i.path); add(i.path); } };
  add(`dist/${join(dirname(page), 'js/main.js')}`);
  const links = [...parts].map(p => `<link rel="modulepreload" href="${relative(dirname(join('dist', page)), p)}">\n`).join('') + (page !== 'index.html' ? ''
    : ['config', 'shops', 'roads', 'buildings', 'areas', 'places', 'landmarks'].map(f => `<link rel="preload" as="fetch" crossorigin href="data/${f}.json">\n`).join(''));
  await mkdir(dirname(join(dist, page)), { recursive: true });
  await writeFile(join(dist, page), html.replace('</head>', links + '</head>'));
}
for (const path of COPY) await cp(join(root, path), join(dist, path), { recursive: true });

// Last look at everything that is about to go public.
const PRIVATE = /\/Users\/|\/home\/\w|\/mnt\/|-----BEGIN|AKIA[0-9A-Z]{16}|AIza[\w-]{35}|gh[pousr]_\w{30}|github_pat_|javascript:|sourceMappingURL/;
let count = 0;
for (const f of await readdir(dist, { recursive: true, withFileTypes: true })) {
  if (!f.isFile()) continue;
  const path = join(f.parentPath, f.name), type = extname(f.name);
  if (!ALLOWED.has(type)) throw new Error(`Not meant to be public: ${path}`);
  if (type !== '.webp') {
    const text = await readFile(path, 'utf8'), bad = text.match(PRIVATE);
    if (bad) throw new Error(`Private text or a key in ${path}: ${bad[0].slice(0, 12)}`);
    if (type === '.json') JSON.parse(text);
  }
  count++;
}
await cp(join(root, 'tools/_headers'), join(dist, '_headers'));
console.log(`${count} files in dist/`);
