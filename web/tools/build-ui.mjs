import { build } from "esbuild";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { basename, resolve } from "node:path";

const web = fileURLToPath(new URL("..", import.meta.url));
const output = resolve(web, "dist/react");
const development = process.env.IYAGI_UI_DEV === "1";
const entries = {
  "perspective-panel": "src/overlays/perspective.tsx",
  "teacher-panel": "src/overlays/TeacherPanel.tsx",
  "credits-panel": "src/overlays/credits.tsx",
  "archive-story": "src/archive/mount.tsx",
  "prince-workspace": "src/prince/mount.tsx",
  "class-teacher": "src/teacher/class-mount.tsx",
  "teacher-workspace": "src/teacher/mount.tsx",
  "ensemble-workspace": "src/experience/mount.tsx",
  "reading-settings": "src/settings/mount.tsx",
  "book-workspace": "src/books/mount.tsx",
  "legacy-scene": "src/legacy/mount.tsx",
  "record-workspace": "src/records/mount.tsx",
  "entry-workspace": "src/entry/mount.tsx",
  "room-workspace": "src/room/mount.tsx",
  "deep-reading": "src/deep-reading/mount.tsx",
  "class-dialogue": "src/classroom/mount.tsx",
  "story-runtime": "dist/story-app.js",
};
await mkdir(output, { recursive: true });
const result = await build({
  absWorkingDir: web,
  entryPoints: entries,
  loader: { ".vtt": "text" },
  splitting: true,
  chunkNames: "shared-[hash]",
  outdir: output,
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["chrome110", "edge110", "safari16"],
  jsx: "automatic",
  charset: "utf8",
  minify: !development,
  sourcemap: false,
  metafile: true,
  define: {
    "process.env.NODE_ENV": JSON.stringify(
      development ? "development" : "production",
    ),
  },
  plugins: [
    {
      name: "captured-prince-reading",
      setup(builder) {
        builder.onResolve(
          {
            filter:
              /numeric-game-review-2026-11-12\/manuscript\/reading-pages\.json$/,
          },
          () => ({
            path: resolve(web, "dist/prince-three-nights/reading-pages.json"),
          }),
        );
      },
    },
    {
      name: "shared-browser-modules",
      setup(builder) {
        builder.onResolve({ filter: /^\.\/react\/.+\.js$/ }, ({ path }) => ({
          path: resolve(web, entries[basename(path, ".js")]),
        }));
        // These readers resolve assets beside their own module. The landing also
        // subscribes to the same turn-notice instance before the story starts.
        builder.onResolve({ filter: /\/(book-selection|literary-reader|turn-notice)\.js$/ }, ({ path }) => ({
          path: "../" + basename(path), external: true,
        }));
      },
    },
  ],
});
const generated = new Set(
  Object.keys(result.metafile.outputs).map((path) => resolve(web, path)),
);
for (const name of await readdir(output))
  if (
    (name === "auxiliary-workspace.js" || /^shared-[A-Z0-9]+\.js$/.test(name)) &&
    !generated.has(resolve(output, name))
  )
    await rm(resolve(output, name));
await writeFile(
  resolve(web, "build-ui-meta.json"),
  JSON.stringify(result.metafile, null, 2) + "\n",
);
console.log(
  JSON.stringify({
    mode: development ? "development" : "production",
    outputs: Object.keys(result.metafile.outputs),
  }),
);
