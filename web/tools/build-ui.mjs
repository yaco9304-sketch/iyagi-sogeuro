import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { relative, resolve } from 'node:path';

const web = fileURLToPath(new URL('..', import.meta.url));
const output = resolve(web, 'dist/react');
const development = process.env.IYAGI_UI_DEV === '1';
await mkdir(output, { recursive: true });
const result = await build({
  absWorkingDir: web, entryPoints: { 'teacher-workspace': 'src/teacher/mount.tsx' },
  outdir: output, bundle: true, format: 'esm', platform: 'browser',
  target: ['chrome110', 'edge110', 'safari16'], jsx: 'automatic', charset: 'utf8',
  minify: !development, sourcemap: false, metafile: true,
  define: { 'process.env.NODE_ENV': JSON.stringify(development ? 'development' : 'production') },
  plugins: [{ name: 'preserve-legacy-modules', setup(builder) {
    builder.onResolve({ filter: /dist\/.*\.js$/ }, args => ({ path: '../' + relative(resolve(web, 'dist'), resolve(args.resolveDir, args.path)).replaceAll('\\', '/'), external: true }));
  } }],
});
await writeFile(resolve(web, 'build-ui-meta.json'), JSON.stringify(result.metafile, null, 2) + '\n');
console.log(JSON.stringify({ mode: development ? 'development' : 'production', outputs: Object.keys(result.metafile.outputs) }));
