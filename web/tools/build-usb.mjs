import { moduleScriptSources, stripModuleScripts } from './html-module-scripts.mjs';
import { build } from 'esbuild';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destination = join(web, 'build');
const usb = join(destination, 'usb');
const source = join(destination, 'source');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
async function files(root) {
  const entries = await readdir(root, { withFileTypes: true });
  const nested = await Promise.all(entries.map(entry => entry.isDirectory() ? files(join(root, entry.name)) : [join(root, entry.name)]));
  return nested.flat().sort();
}
async function inventory(root) {
  return Promise.all((await files(root)).map(async file => {
    const bytes = await readFile(file);
    return { path: relative(destination, file).split('\\').join('/'), bytes: bytes.length, sha256: hash(bytes) };
  }));
}

await import('./build-reading-guide.mjs');
await import('./build-ui.mjs');
await rm(usb, { recursive: true, force: true });
await rm(source, { recursive: true, force: true });
await mkdir(usb, { recursive: true });
await mkdir(source, { recursive: true });
// Build from the captured sources so the manifest describes exactly this build.
for (const name of ['dist', 'src', 'experiments', 'tsconfig.json', 'server', 'server.js', 'package.json', 'package-lock.json', 'tools', 'assets-provenance.json', 'README.md']) {
  await cp(join(web, name), join(source, name), { recursive: true });
}
const sourceDist = join(source, 'dist');
// Keep the encoding sources in the rebuildable snapshot; the offline player uses the delivery copies.
const sourceOnlyAssets = new Set([
  join('assets', 'video', 'tokki-recap-v2.mp4'),
  join('assets', 'fonts', 'nanummyeongjo', 'NanumMyeongjo-Regular.ttf'),
  join('assets', 'fonts', 'nanummyeongjo', 'NanumMyeongjo-Bold.ttf'),
  join('assets', 'fonts', 'hahmlet', 'Hahmlet[wght].ttf'),
]);
await cp(sourceDist, usb, {
  recursive: true,
  filter: file => !sourceOnlyAssets.has(relative(sourceDist, file)),
});
const readerData = JSON.parse(await readFile(join(source, 'dist/literary-reader-data.json'), 'utf8'));
const originalIndex = await readFile(join(usb, 'index.html'), 'utf8');
const entries = moduleScriptSources(originalIndex).map(entry => `import './${entry}';`).join('\n');
if (!entries) throw Error('시작 스크립트를 찾지 못했어요.');
const result = await build({
  absWorkingDir: web,
  stdin: { contents: entries, resolveDir: join(source, 'dist'), sourcefile: 'usb-entry.js' },
  bundle: true, format: 'iife', platform: 'browser', target: ['chrome110', 'edge110', 'safari16'],
  outfile: join(usb, 'usb-app.js'), write: false, charset: 'utf8',
  define: { 'import.meta.url': 'globalThis.location.href' },
  plugins: [{
    name: 'embedded-reader-data',
    setup(builder) {
      builder.onLoad({ filter: /literary-reader\.js$/ }, async ({ path }) => {
        const contents = await readFile(path, 'utf8');
        const pattern = /fetch\(new URL\(['"]\.\/literary-reader-data\.json['"], import\.meta\.url\)\)/g;
        if ([...contents.matchAll(pattern)].length !== 1) throw Error('읽기 데이터 로딩 방식이 바뀌었어요. USB 빌드를 갱신해 주세요.');
        return { contents: contents.replace(pattern, () => `Promise.resolve({ ok: true, json: async () => (${JSON.stringify(readerData)}) })`), loader: 'js' };
      });
      // A USB browser has no room server, even if an old browser session remains.
      builder.onLoad({ filter: /room-client\.js$/ }, async ({ path }) => {
        let contents = await readFile(path, 'utf8');
        if (!contents.includes('if (roomClient.session) roomClient.start();')) throw Error('방 연결 초기화를 확인해 주세요.');
        contents = contents.replace('if (roomClient.session) roomClient.start();', '');
        return { contents, loader: 'js' };
      });
    },
  }],
});
await writeFile(join(usb, 'usb-app.js'), result.outputFiles[0].contents);
let index = await readFile(join(usb, 'index.html'), 'utf8');
index = stripModuleScripts(index);
index = index.replace(/\s*<link\b[^>]*as="font"[^>]*>/g, '');
index = index.replace('</head>', '  <script src="usb-app.js" defer></script>\n</head>');
await writeFile(join(usb, 'index.html'), index);

// Keep attribution available from the separate teacher reference on file://.
const sourcesHtml = await readFile(join(usb, 'sources.html'), 'utf8');
await build({
  absWorkingDir: web,
  entryPoints: [join(sourceDist, 'asset-credits.js')],
  bundle: true, format: 'iife', platform: 'browser', target: ['chrome110', 'edge110', 'safari16'],
  outfile: join(usb, 'usb-credits.js'), charset: 'utf8',
});
await writeFile(join(usb, 'sources.html'),
  stripModuleScripts(sourcesHtml).replace('</head>', '  <script src="usb-credits.js" defer></script>\n</head>'));


// The current book entry navigates to ensemble.html. It also needs a classic
// script: a local file cannot load the original ESM graph in Chrome.
const ensembleHtml = await readFile(join(usb, 'ensemble.html'), 'utf8');
const ensembleEntries = moduleScriptSources(ensembleHtml);
if (!ensembleEntries.length || ensembleEntries.some(entry => !entry)) throw Error('연결 사건 시작 스크립트를 확인해 주세요.');
const ensembleBundle = await build({
  absWorkingDir: web,
  stdin: { contents: ensembleEntries.map(entry => `import './${entry}';`).join('\n'), resolveDir: join(source, 'dist'), sourcefile: 'usb-ensemble-entry.js' },
  bundle: true, format: 'iife', platform: 'browser', target: ['chrome110', 'edge110', 'safari16'],
  outfile: join(usb, 'usb-ensemble.js'), write: false, charset: 'utf8',
  define: { 'import.meta.url': 'globalThis.location.href' },
  plugins: [{ name: 'offline-room-client', setup(builder) {
    builder.onLoad({ filter: /room-client\.js$/ }, async ({ path }) => {
      const contents = await readFile(path, 'utf8');
      if (!contents.includes('if (roomClient.session) roomClient.start();')) throw Error('방 연결 초기화를 확인해 주세요.');
      return { contents: contents.replace('if (roomClient.session) roomClient.start();', ''), loader: 'js' };
    });
  } }],
});
const { ensembleWorks } = await import('../dist/ensemble-content.js');
const offlineNotice = '<main><h1>교사·모둠 수업은 서버 실행이 필요해요</h1><a href="index.html#solo">혼자 하기로</a></main>';
await writeFile(join(usb, 'usb-ensemble.js'), `if(new URLSearchParams(location.search).has('teacher')||!${JSON.stringify(Object.keys(ensembleWorks))}.includes(new URLSearchParams(location.search).get('solo'))){document.body.innerHTML=${JSON.stringify(offlineNotice)};}else{\n${ensembleBundle.outputFiles[0].text}\n}\n`);
await writeFile(join(usb, 'ensemble.html'), stripModuleScripts(ensembleHtml).replace('</head>', '<script src="usb-ensemble.js" defer></script></head>'));

// The separate three-night edition shares the same settings UI. Bundle its
// asynchronous import into its classic script too, so file:// needs no ESM fetch.
await build({ entryPoints: [join(source, 'experiments/prince-preview.js')], bundle: true, format: 'iife', platform: 'browser', target: ['chrome110', 'edge110', 'safari16'], outfile: join(usb, 'prince-three-nights/prince-preview.js'), charset: 'utf8', plugins: [{ name: 'captured-prince-manuscript', setup(builder) {
  builder.onResolve({ filter: /numeric-game-review-2026-11-12\/manuscript\/reading-pages\.json$/ }, () => ({ path: join(source, 'dist/prince-three-nights/reading-pages.json') }));
} }] });

// Font requests from a null origin are blocked in Chrome. Keep the same font bytes.
for (const file of (await files(usb)).filter(file => file.endsWith('.css'))) {
  const css = await readFile(file, 'utf8');
  let embedded = css;
  for (const match of css.matchAll(/url\(["']?([^"')]+\.(?:woff2?|ttf|otf))["']?\)/g)) {
    const font = await readFile(resolve(dirname(file), match[1]));
    const type = match[1].endsWith('.woff2') ? 'woff2' : match[1].endsWith('.woff') ? 'woff' : 'ttf';
    embedded = embedded.replace(match[0], `url("data:font/${type};base64,${font.toString('base64')}")`);
  }
  if (embedded !== css) await writeFile(file, embedded);
}
const serverNotice = '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>모둠 수업 안내</title><body><main><h1>모둠 수업은 서버 실행이 필요해요</h1><a href="index.html">첫 화면으로</a></main></body></html>\n';
await writeFile(join(usb, 'classroom.html'), serverNotice);
await writeFile(join(usb, 'teacher.html'), serverNotice);
await writeFile(join(usb, 'README.txt'), '이야기 속으로 · 초등 6학년 · USB 혼자 하기\n\nindex.html을 웹 브라우저로 열어 주세요.\nNode.js 설치와 서버 실행 없이 혼자 하기를 사용할 수 있습니다.\n개인 글은 이 기기의 브라우저에 보관됩니다. USB를 옮겨도 글은 자동 이동하지 않습니다. 필요한 기록은 내려받아 주세요.\n\n교사·모둠 수업을 하려면 함께 제공된 source 폴더에서 서버를 실행합니다.\nNode.js 설치 후 source 폴더에서 node server.js를 실행하고 http://127.0.0.1:4173을 엽니다.\n다른 학생 기기의 접속, 교사·학생 복구, 제출 글 보관과 삭제는 source/README.md를 읽어 주세요.\nteacher-guide.html에는 교사용 읽기·대화 안내가 있습니다.\n');
const manifest = {
  schemaVersion: 1, algorithm: 'SHA-256',
  rebuild: 'npm ci && npm run build:usb', rebuildFrom: 'source/',
  builder: { node: process.version, esbuild: JSON.parse(await readFile(join(web, 'node_modules/esbuild/package.json'), 'utf8')).version },
  executable: await inventory(usb), source: await inventory(source),
};
await writeFile(join(destination, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`USB: ${usb}\nSource: ${source}\nManifest: ${join(destination, 'manifest.json')}`);
