import { build } from "esbuild";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { basename, resolve } from "node:path";

const web = fileURLToPath(new URL("..", import.meta.url));
const output = resolve(web, "dist/react");
const development = process.env.IYAGI_UI_DEV === "1";
const workspaceExports = {
  "perspective-panel": "openPerspectiveReading",
  "archive-story": "mountArchiveStory, mountArchiveNotice, openSynopsis",
  "book-workspace": "mountBookWorkspace",
  "record-workspace": "mountRecordWorkspace, recordsRoute, mountActivityTools",
  "room-workspace": "mountRoomWorkspace, supportsRoom, mountClassTimer",
  "deep-reading": "mountDeepReading",
  "class-dialogue": "mountClassDialogue",
  "legacy-scene": "mountLegacyScene, supportsLegacyScene",
  "entry-workspace": "createEntryStore, entryRoute, mountEntryWorkspace",
};
const entries = {
  "teacher-panel": "src/overlays/TeacherPanel.tsx",
  "credits-panel": "src/overlays/credits.tsx",
  "prince-workspace": "src/prince/mount.tsx",
  "class-teacher": "src/teacher/class-mount.tsx",
  "teacher-workspace": "src/teacher/mount.tsx",
  "ensemble-workspace": "src/experience/mount.tsx",
  "reading-settings": "src/settings/mount.tsx",
  "story-runtime": "dist/story-app.js",
  "story-workspaces": "src/story-workspaces.ts",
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
        // These panels all open through the same router. Give them one entry so
        // the browser can fetch their shared code in a single group.
        builder.onResolve({ filter: /^\.\/react\/.+\.js$/ }, ({ path }) => {
          const name = basename(path, ".js");
          const entry = Object.hasOwn(workspaceExports, name) ? "story-workspaces" : name;
          return { path: resolve(web, entries[entry]) };
        });
        // These readers resolve assets beside their own module. The landing also
        // subscribes to the same turn-notice instance before the story starts.
        builder.onResolve({ filter: /\/(book-selection|literary-reader|turn-notice)\.js$/ }, ({ path }) => ({
          path: "../" + basename(path), external: true,
        }));
      },
    },
  ],
});
const startup = result.metafile.outputs["dist/react/story-runtime.js"];
const dependencies = startup.imports
  .filter(item => item.kind === "import-statement" && !item.external)
  .map(item => "./react/" + basename(item.path));
await writeFile(resolve(output, "story-intent.js"), "export const dependencies = " + JSON.stringify(dependencies) + ";\n");

// Keep the existing module URLs usable by older pages and saved browser tabs.
for (const [name, names] of Object.entries(workspaceExports)) {
  await writeFile(resolve(output, name + ".js"), `export { ${names} } from "./story-workspaces.js";\n`);
}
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
