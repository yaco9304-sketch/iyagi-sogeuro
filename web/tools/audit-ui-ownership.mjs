import { build } from "esbuild";
import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
const web = fileURLToPath(new URL("..", import.meta.url));
async function walk(folder) {
  const result = [];
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = resolve(folder, entry.name);
    if (entry.isDirectory()) result.push(...(await walk(path)));
    else result.push(path);
  }
  return result;
}
const files = await walk(resolve(web, "dist")),
  html = files.filter((p) => p.endsWith(".html")),
  entries = new Set();
for (const path of html) {
  const source = await readFile(path, "utf8");
  for (const match of source.matchAll(
    /<script\b[^>]*\bsrc=["']([^"']+)["']/g,
  )) {
    const src = match[1];
    if (/^(https?:|data:)/.test(src)) continue;
    entries.add(
      src.startsWith("/")
        ? resolve(web, "dist", src.slice(1))
        : resolve(dirname(path), src),
    );
  }
}
const graph = await build({
  absWorkingDir: web,
  entryPoints: [...entries],
  bundle: true,
  write: false,
  metafile: true,
  outdir: resolve(web, "build/ownership-audit"),
  platform: "browser",
  loader: { ".vtt": "text" },
  logLevel: "silent",
});
const used = new Set(
  Object.keys(graph.metafile.inputs).map((p) => resolve(web, p)),
);
const migrated = [
  "dist/app.js",
  "dist/story-startup.js",
  "dist/story-app.js",
  "dist/classroom.js",
  "dist/ensemble-ui.js",
  "dist/teacher-entry.js",
  "dist/teacher-panel.js",
  "dist/asset-credits.js",
  "experiments/prince-preview.js",
];
const violations = [];
for (const path of migrated) {
  const source = await readFile(resolve(web, path), "utf8");
  if (/\b(?:innerHTML|outerHTML|insertAdjacentHTML)\b/.test(source))
    violations.push({
      path,
      reason: "HTML string writer in a migrated product bootstrap",
    });
}
for (const path of [
  "dist/character-experience.js",
  "dist/tokki-experience.js",
]) {
  const source = await readFile(resolve(web, path), "utf8");
  if (
    /^\s*(?:view|recordAction|mount)\(/m.test(source) ||
    /<(?:button|section|article|dialog|textarea)\b/.test(source)
  )
    violations.push({
      path,
      reason:
        "Retired HTML renderer or DOM adapter returned to a data owner; use src/legacy JSX and LegacySceneStore",
    });
}
const retired = [
  "dist/work-synopsis.js",
  "dist/theme-preview.html",
  "dist/theme-preview.js",
  "dist/conversation-stage.js",
  "dist/lesson-sequence.js",
  "dist/perspective-reading.js",
  "dist/comparison-view.js",
  "dist/tokki-recap.js",
];
const sourceFiles = [
  ...files.filter(
    (p) =>
      /\.(?:js|html)$/.test(p) &&
      !p.includes("/dist/react/") &&
      !p.includes("/dist/prince-three-nights/"),
  ),
  ...(await walk(resolve(web, "src"))).filter((p) => /\.(?:ts|tsx)$/.test(p)),
  ...(await walk(resolve(web, "tools"))).filter(
    (p) => p.endsWith(".mjs") && p !== fileURLToPath(import.meta.url),
  ),
];
for (const path of retired) {
  if (existsSync(resolve(web, path)))
    violations.push({ path, reason: "Retired UI module was reintroduced" });
  for (const source of sourceFiles)
    if ((await readFile(source, "utf8")).includes(path.split("/").at(-1)))
      violations.push({
        path: relative(web, source),
        reason: "Reference to retired " + path,
      });
}
const candidateModules = files
  .filter(
    (p) =>
      p.endsWith(".js") &&
      !p.includes("/react/") &&
      !p.includes("/prince-three-nights/") &&
      !used.has(p),
  )
  .map((p) => relative(web, p));
const remainingHtmlWriters = [];
for (const path of sourceFiles) {
  if (!path.endsWith(".js") || migrated.includes(relative(web, path))) continue;
  if (
    /\b(?:innerHTML|outerHTML|insertAdjacentHTML)\b/.test(
      await readFile(path, "utf8"),
    )
  )
    remainingHtmlWriters.push(relative(web, path));
}
console.log(
  JSON.stringify(
    {
      passed: violations.length === 0,
      entries: [...entries].map((p) => relative(web, p)),
      runtimeGraphInputs: used.size,
      migrated,
      retired,
      violations,
      candidateModules,
      remainingHtmlWriters,
      limits:
        "Static JS import graph from every local HTML script. Candidate modules are not automatically deleted: tests, build tools, archived editions and runtime-composed paths need separate checks. Media, CSS URLs, manuscripts and evidence are outside deletion scope.",
    },
    null,
    2,
  ),
);
if (violations.length) process.exitCode = 1;
