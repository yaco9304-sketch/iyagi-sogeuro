import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createPrinceStore } from "../src/prince/store.ts";
import {
  createPrincePrototype,
  princePrototypeActions,
  advancePrincePrototype,
} from "../experiments/prince-three-nights.js";
import {
  previewEntry,
  dispatchPreview,
  activeEntry,
  createPreview,
} from "../experiments/prince-preview-state.js";
const script = JSON.parse(
    await readFile(
      new URL(
        "../../output/development/numeric-game-review-2026-11-12/manuscript/dialogue-draft.json",
        import.meta.url,
      ),
    ),
  ),
  reading = JSON.parse(
    await readFile(
      new URL(
        "../../output/development/numeric-game-review-2026-11-12/manuscript/reading-pages.json",
        import.meta.url,
      ),
    ),
  ),
  key = "iyagi-prince-three-nights-v1";
const memory = () => {
  const map = new Map();
  return {
    map,
    fail: false,
    getItem(k) {
      return map.get(k) ?? null;
    },
    setItem(k, v) {
      if (this.fail) throw Error("quota");
      map.set(k, v);
    },
    removeItem(k) {
      if (this.fail) throw Error("blocked");
      map.delete(k);
    },
  };
};
async function fixture(
  t,
  {
    disk = memory(),
    saved,
    records = false,
    production = false,
    load = async () => [script, reading],
  } = {},
) {
  if (saved) disk.setItem(key, JSON.stringify(saved));
  const ui = createPrinceStore({
    storage: () => disk,
    storageKey: key,
    load,
    production,
    records,
  });
  t.after(() => ui.dispose());
  await ui.initialize();
  return { ui, disk };
}
function paths(record, path = []) {
  if (record.state.phase === "reading") return [path];
  return princePrototypeActions(record)
    .filter((a) => !["write", "change_target", "change_choice"].includes(a))
    .flatMap((type) =>
      paths(
        advancePrincePrototype(record, {
          type,
          revision: record.state.revision,
        }),
        [...path, type],
      ),
    );
}
const editionNames = [
  "prince-three-nights-prototype-v2",
  "prince-three-nights-prototype-v3",
  "prince-three-nights-prototype-v4",
];
for (const edition of editionNames)
  test(`${edition}: every frozen engine route and saved UI metadata survive the typed adapter`, async (t) => {
    const routes = paths(createPrincePrototype("reference", null, edition));
    assert(routes.length >= 20);
    for (const [i, route] of routes.entries()) {
      const record = createPrincePrototype("route-" + i, null, edition),
        saved = {
          version: 1,
          revision: 0,
          activeId: record.id,
          attempts: [previewEntry(record)],
          extra: "retained",
        };
      saved.attempts[0].ui.extra = { note: "opaque" };
      const { ui, disk } = await fixture(t, { saved });
      assert.equal(disk.getItem(key), JSON.stringify(saved));
      let reference = saved;
      for (const type of route) {
        reference = dispatchPreview(reference, {
          type,
          revision: activeEntry(reference).record.state.revision,
        });
        ui.command(type);
        const now = ui.getSnapshot();
        assert.equal(now.kind, "ready");
        assert.equal(now.pending, null);
        assert.deepEqual(
          activeEntry(now.bundle).record,
          activeEntry(reference).record,
        );
        assert.equal(now.bundle.extra, "retained");
        assert.deepEqual(activeEntry(now.bundle).ui.extra, { note: "opaque" });
      }
      assert.equal(
        activeEntry(ui.getSnapshot().bundle).record.state.phase,
        "reading",
      );
    }
  });
test("a failed choice keeps the committed scene and retries the same event once", async (t) => {
  const { ui, disk } = await fixture(t),
    before = disk.getItem(key);
  disk.fail = true;
  ui.command("request");
  let s = ui.getSnapshot();
  assert.equal(activeEntry(s.bundle).record.state.phase, "n1_context");
  assert.equal(activeEntry(s.pending.bundle).record.state.phase, "n1_reply");
  assert.equal(disk.getItem(key), before);
  disk.fail = false;
  ui.retrySave();
  s = ui.getSnapshot();
  assert.equal(activeEntry(s.bundle).record.events.length, 1);
  assert.equal(activeEntry(s.bundle).record.state.phase, "n1_reply");
  ui.retrySave();
  assert.equal(activeEntry(ui.getSnapshot().bundle).record.events.length, 1);
});
test("a latest unsaved draft, including deliberate empty text, survives an explicit retry", async (t) => {
  const { ui, disk } = await fixture(t);
  for (const a of [
    "request",
    "ask_stay",
    "continue",
    "continue",
    "continue",
    "request",
    "continue",
    "continue",
    "maintain",
  ])
    ui.command(a);
  assert.equal(
    activeEntry(ui.getSnapshot().bundle).record.state.phase,
    "utterance_preview",
  );
  disk.fail = true;
  ui.command("write", "first");
  ui.command("write", "");
  assert.equal(
    activeEntry(ui.getSnapshot().pending.bundle).record.state.draft,
    "",
  );
  disk.fail = false;
  ui.retrySave();
  assert.equal(activeEntry(ui.getSnapshot().bundle).record.state.draft, "");
});
test("a stale tab cannot overwrite or delete the other tab; unrelated local records are untouched", async (t) => {
  const disk = memory(),
    { ui: a } = await fixture(t, { disk }),
    { ui: b } = await fixture(t, { disk });
  disk.setItem("unrelated", "preserve");
  a.command("request");
  const actual = disk.getItem(key);
  b.command("request");
  assert.equal(b.getSnapshot().pending.reason, "conflict");
  assert.equal(b.retrySave(), false);
  b.deleteRecords();
  assert(b.getSnapshot().deleteError.includes("다른 탭"));
  assert.equal(disk.getItem(key), actual);
  assert.equal(disk.getItem("unrelated"), "preserve");
  a.deleteRecords();
  assert.equal(a.getSnapshot().cleared, true);
  assert.equal(disk.getItem(key), null);
  assert.equal(disk.getItem("unrelated"), "preserve");
});
test("opening an empty records link never recreates storage; starting a new attempt is explicit", async (t) => {
  const { ui, disk } = await fixture(t, { records: true, production: true });
  assert.equal(ui.getSnapshot().cleared, true);
  assert.equal(disk.getItem(key), null);
  assert.deepEqual(ui.getSnapshot().modals, ["records"]);
  ui.startNew();
  assert(disk.getItem(key));
  assert(activeEntry(ui.getSnapshot().bundle).ui.entryReading);
  assert.equal(ui.getSnapshot().modals.length, 0);
});
test("a first-reading note is kept across paging and cannot advance the engine before entering", async (t) => {
  const { ui, disk } = await fixture(t, { production: true });
  ui.command("request");
  assert.equal(activeEntry(ui.getSnapshot().bundle).record.events.length, 0);
  ui.changeEntry({ page: 3 });
  ui.changeEntry({ note: "my first thought" });
  ui.changeEntry({ page: 1 });
  ui.changeEntry({ page: 3 });
  assert.equal(
    activeEntry(ui.getSnapshot().bundle).ui.entryReading.note,
    "my first thought",
  );
  ui.changeEntry({ entered: true });
  ui.command("request");
  assert.equal(
    activeEntry(ui.getSnapshot().bundle).record.state.phase,
    "n1_reply",
  );
  assert(JSON.parse(disk.getItem(key)).attempts[0].ui.entryReading.entered);
});
test("unreadable local data and load failures are not converted into new attempts", async (t) => {
  const disk = memory();
  disk.setItem(key, "{broken");
  const { ui } = await fixture(t, { disk });
  assert.equal(ui.getSnapshot().kind, "error");
  assert.equal(disk.getItem(key), "{broken");
  const b = await fixture(t, {
    load: async () => {
      throw Error("unavailable");
    },
  });
  assert.equal(b.ui.getSnapshot().kind, "error");
  assert.equal(b.disk.getItem(key), null);
});
test("duplicate initialization shares one load and a disposed pending load never writes", async (t) => {
  const disk = memory();
  let calls = 0,
    release;
  const wait = new Promise((r) => (release = r)),
    ui = createPrinceStore({
      storage: () => disk,
      storageKey: key,
      load: async () => {
        calls++;
        await wait;
        return [script, reading];
      },
    });
  t.after(() => ui.dispose());
  const a = ui.initialize(),
    b = ui.initialize();
  ui.dispose();
  release();
  await Promise.all([a, b]);
  assert.equal(calls, 1);
  assert.equal(disk.getItem(key), null);
});

test("an explicit fresh URL creates one new attempt, preserves the parent bytes, and clears the URL once", async (t) => {
  const disk = memory(),
    saved = createPreview("kept");
  saved.attempts[0].ui.extra = "keep";
  disk.setItem(key, JSON.stringify(saved));
  let cleared = 0;
  const ui = createPrinceStore({
    storage: () => disk,
    storageKey: key,
    production: true,
    fresh: true,
    clearFresh: () => cleared++,
    load: async () => [script, reading],
  });
  t.after(() => ui.dispose());
  await Promise.all([ui.initialize(), ui.initialize()]);
  const s = ui.getSnapshot();
  assert.equal(s.bundle.attempts.length, 2);
  assert.deepEqual(s.bundle.attempts[0], saved.attempts[0]);
  assert(activeEntry(s.bundle).ui.entryReading);
  assert.equal(cleared, 1);
});

test("a rendered action cannot repeat into a later phase with the old revision", async (t) => {
  const { ui } = await fixture(t);
  ui.command("request");
  ui.command("ask_stay");
  const revision = activeEntry(ui.getSnapshot().bundle).record.state.revision;
  ui.command("continue", undefined, revision);
  ui.command("continue", undefined, revision);
  assert.equal(
    activeEntry(ui.getSnapshot().bundle).record.state.phase,
    "delivery_pending",
  );
  assert.equal(activeEntry(ui.getSnapshot().bundle).record.events.length, 3);
});
