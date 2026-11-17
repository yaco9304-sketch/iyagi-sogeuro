import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  moduleScriptSources,
  stripModuleScripts,
} from "../tools/html-module-scripts.mjs";
test("USB includes every actual index module, including teacher script with type before src", async () => {
  const html = await readFile(
    new URL("../dist/index.html", import.meta.url),
    "utf8",
  );
  const sources = moduleScriptSources(html);
  assert(sources.includes("teacher-panel.js"));
  assert.equal(sources.length, [...html.matchAll(/\btype="module"/g)].length);
});
test("controlled HTML module entries accept either attribute order, spacing and quote style", () =>
  assert.deepEqual(
    moduleScriptSources(
      `<script src="one.js" type="module"></script><script type='module' src='two.js'></script><script defer type = "module" src = "three.js"> </script><script src="classic.js"></script>`,
    ),
    ["one.js", "two.js", "three.js"],
  ));
test("inline module is rejected instead of silently dropping build behavior", () =>
  assert.throws(
    () => moduleScriptSources('<script type="module">console.log(1)</script>'),
    /외부/,
  ));
test("USB removes bundled modules with either quote style while keeping JSON and classic scripts", () => {
  const json = '<script type="application/json">{"data":1}</script>',
    classic = '<script src="classic.js"></script>';
  assert.equal(
    stripModuleScripts(
      `<script type='module' src='one.js'></script>${json}<script src="two.js" type="module"></script>${classic}`,
    ),
    json + classic,
  );
});
