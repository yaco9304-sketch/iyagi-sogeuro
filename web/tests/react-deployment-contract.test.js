import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { matchesGlob } from "node:path";
test("browser build source inputs fit the actual Vercel project and upload allowlist", async () => {
  const meta = JSON.parse(
      await readFile(new URL("../build-ui-meta.json", import.meta.url)),
    ),
    rules = (
      await readFile(new URL("../.vercelignore", import.meta.url), "utf8")
    )
      .split(/\r?\n/)
      .map((v) => v.trim())
      .filter((v) => v && !v.startsWith("#"));
  const included = (path) => {
    let value = true;
    for (const line of rules) {
      const keep = line.startsWith("!"),
        pattern = keep ? line.slice(1) : line;
      if (matchesGlob(path, pattern)) value = keep;
    }
    return value;
  };
  for (const input of Object.keys(meta.inputs)) {
    if (input.startsWith("node_modules/") || input.includes("/node_modules/"))
      continue;
    assert(
      !input.startsWith("../") && !input.startsWith("/"),
      `outside deployed web root: ${input}`,
    );
    assert(included(input), `excluded build input: ${input}`);
    let dir = input.slice(0, input.lastIndexOf("/"));
    while (dir) {
      assert(included(dir), `excluded parent of ${input}: ${dir}`);
      dir = dir.includes("/") ? dir.slice(0, dir.lastIndexOf("/")) : "";
    }
  }
});

test("captured prince reading data equals the acquired fixed-edition manuscript", async () => {
  const expected = await readFile(
    new URL(
      "../../output/development/numeric-game-review-2026-11-12/manuscript/reading-pages.json",
      import.meta.url,
    ),
  );
  const captured = await readFile(
    new URL("../dist/prince-three-nights/reading-pages.json", import.meta.url),
  );
  assert.deepEqual(captured, expected);
});
