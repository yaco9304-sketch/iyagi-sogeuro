import { build } from "esbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  reflection,
  sourcePage,
  history,
} from "../src/services/legacy-reading.ts";
import { createLegacySceneStore } from "../src/services/legacy-scene-store.ts";
import { soloRoleBriefing } from "../dist/solo-role-briefing.js";
import {
  firstConfig,
  firstReadingState,
  briefing,
} from "../src/contracts/ensemble.ts";
import { editorialData } from "../dist/editorial-copy.js";
import { art } from "../src/contracts/legacy.ts";
import { roleSceneArt } from "../dist/role-scene-art.js";
const source = `export {EntryReading} from ${JSON.stringify(fileURLToPath(new URL("../src/reading/EntryReading.tsx", import.meta.url)))};export {Illustration} from ${JSON.stringify(fileURLToPath(new URL("../src/legacy/LegacyElements.tsx", import.meta.url)))};export {SceneBody,Actions} from ${JSON.stringify(fileURLToPath(new URL("../src/legacy/LegacyScene.tsx", import.meta.url)))};export {Receipt,SourceText,Resources,Writing,Support,RetryComparison,ResponseOrigins} from ${JSON.stringify(fileURLToPath(new URL("../src/legacy/ReadingCycle.tsx", import.meta.url)))};`;
const built = await build({
  stdin: {
    contents: source,
    resolveDir: fileURLToPath(new URL("..", import.meta.url)),
  },
  loader: { ".vtt": "text" },
  bundle: true,
  format: "esm",
  platform: "node",
  write: false,
  jsx: "automatic",
  plugins: [
    {
      name: "shared-react",
      setup(b) {
        b.onResolve({ filter: /^react(?:-dom)?(?:\/.*)?$/ }, (a) => ({
          path: import.meta.resolve(a.path),
          external: true,
        }));
      },
    },
  ],
});
const dir = await mkdtemp(join(tmpdir(), "iyagi-legacy-render-")),
  file = join(dir, "Legacy.mjs");
await writeFile(file, built.outputFiles[0].text);
const jsx = await import(pathToFileURL(file).href);
await rm(dir, { recursive: true, force: true });
const controllers = new WeakMap();
export function legacyStore(owner) {
  let s = controllers.get(owner);
  if (!s) {
    s = createLegacySceneStore(owner, () => {});
    controllers.set(owner, s);
  }
  s.refresh();
  return s;
}
export function renderLegacy(owner, panel = "view") {
  const store = legacyStore(owner),
    state = store.getSnapshot(),
    scene = state.screen;
  // Server rendering fixes a wide reading viewport; browser suites cover both actual orientations.
  const previous = globalThis.matchMedia;
  globalThis.matchMedia = () => ({ matches: true });
  try {
    const common = { state, store, onPerspective() {} };
    let element;
    if (panel === "comparison")
      element = createElement(jsx.Receipt, { turn: reflection(owner).moment });
    else if (
      ["resources", "writing", "support", "compare", "sources"].includes(panel)
    )
      element = createElement(
        jsx[
          {
            resources: "Resources",
            writing: "Writing",
            support: "Support",
            compare: "RetryComparison",
            sources: "ResponseOrigins",
          }[panel]
        ],
        { ...common, scene: reflection(owner) },
      );
    else if (panel === "source")
      element = createElement(jsx.SourceText, {
        source: sourcePage(owner, owner.page === "original"),
        rabbit: state.rabbit,
      });
    else if (panel === "actions")
      element =
        scene.kind === "conversation"
          ? createElement(jsx.Actions, common)
          : null;
    else element = createElement(jsx.SceneBody, common);
    return renderToStaticMarkup(element);
  } finally {
    if (previous === undefined) delete globalThis.matchMedia;
    else globalThis.matchMedia = previous;
  }
}

export function renderTurn(owner, item) {
  return renderToStaticMarkup(
    createElement(jsx.Receipt, {
      turn: history(owner, { state: { history: [item] } })[0],
    }),
  );
}
export function renderFirstReading(config, reading, customBriefing) {
  const [work, role] = config.key.split("/");
  return renderToStaticMarkup(
    createElement(jsx.EntryReading, {
      config: firstConfig(editorialData(config)),
      reading: firstReadingState(reading),
      briefing: briefing(
        editorialData(customBriefing ?? soloRoleBriefing(work, role)),
      ),
      legacyReading: false,
      onBegin() {},
      onNote() {},
      onPage() {},
    }),
  );
}
export function renderRetryPair(pair) {
  return renderToStaticMarkup(
    createElement(jsx.RetryComparison, { scene: { retry: pair } }),
  );
}
export function renderRoleArt(owner, base, moment) {
  return renderToStaticMarkup(
    createElement(jsx.Illustration, {
      value: art(roleSceneArt(owner.work, base, moment)),
    }),
  );
}
