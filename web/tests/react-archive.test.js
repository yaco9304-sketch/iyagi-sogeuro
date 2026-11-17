import test from "node:test";
import assert from "node:assert/strict";
import { createArchiveStore } from "../src/archive/store.ts";
import {
  createAttempt,
  submitAction,
  advance,
  programAction,
  validAttempt,
  historyOf,
} from "../dist/story-engine.js";
import { episodes, getEpisode } from "../dist/episode-registry.js";
import { episode as a } from "../dist/story-data-v1.js";
import { episode as b } from "../dist/story-data.js";
import { episode as c } from "../dist/story-data-v3.js";
import { episode as d } from "../dist/honggildong-data.js";
import { episode as e } from "../dist/honggildong-data-v2.js";
function fixture(attempt) {
  let raw = attempt,
    blocked = false,
    writes = 0,
    retries = 0;
  const ui = createArchiveStore({
    read: () => ({
      attempt: raw,
      storageBlocked: blocked,
      warning: "",
      canCompare: false,
    }),
    update(value) {
      raw = value;
      writes++;
      return !blocked;
    },
    retrySave() {
      blocked = false;
      retries++;
    },
    retry() {},
    navigate() {},
    returnRoom() {},
  });
  return {
    ui,
    get raw() {
      return raw;
    },
    get writes() {
      return writes;
    },
    get retries() {
      return retries;
    },
    block() {
      blocked = true;
      ui.refresh();
    },
    replace(value) {
      raw = value;
      ui.refresh();
    },
  };
}
const editions = [
  ...new Set([...episodes, a, b, c, d, e].map((e) => e.id)),
].map(getEpisode);
for (const work of editions)
  for (const role of work.roles)
    test(`${work.id}/${role.id}: archive UI store preserves actual engine progression, editions and extra metadata`, () => {
      const initial = {
          id: crypto.randomUUID(),
          episode: work.id,
          mode: "solo",
          role: role.id,
          parentId: null,
          actions: [],
          stage: "scene",
          memo: "",
          reflection: "",
          stance: "",
          extra: { source: "preserve", unknown: [1, 2] },
        },
        f = fixture(initial);
      let expected = initial;
      assert.equal(f.writes, 0);
      for (let i = 0; i < work.scenes.length; i++) {
        const state = f.ui.getSnapshot(),
          manual = work.scenes[i].actor === role.id,
          choice = manual
            ? work.scenes[i].choices.at(-1).id
            : programAction(expected);
        if (manual) {
          f.ui.select(choice);
          assert.equal(f.writes, i * 2);
        }
        f.ui.command(manual ? "confirm" : "program", state.key);
        expected = submitAction(expected, choice);
        assert.deepEqual(f.raw, expected);
        assert.equal(
          f.ui.getSnapshot().a.experienced.at(-1).response,
          historyOf(expected).at(-1).choice.response,
        );
        f.ui.command("next", f.ui.getSnapshot().key);
        expected = advance(expected);
        assert.deepEqual(f.raw, expected);
      }
      assert.equal(f.raw.stage, "compare");
      assert(validAttempt(f.raw));
      assert.deepEqual(f.raw.extra, initial.extra);
      f.ui.dispose();
    });
test("preview assigns every choice to the user, and an old action cannot skip the response", () => {
  const work = episodes[0],
    f = fixture(createAttempt("preview", work.roles[0].id, null, work.id)),
    s = f.ui.getSnapshot();
  assert(s.scene.manual);
  f.ui.select(s.scene.choices[1].id);
  f.ui.command("confirm", s.key);
  f.ui.command("next", s.key);
  assert.equal(f.raw.stage, "response");
  assert.equal(f.writes, 1);
  f.ui.dispose();
});
test("source binding, reading-only handling, latest failed draft and retry preserve the original metadata", () => {
  const work = episodes[0];
  let raw = {
    ...createAttempt("preview", work.roles[0].id, null, work.id),
    extra: { keep: true },
  };
  while (raw.stage !== "compare")
    raw =
      raw.stage === "scene"
        ? submitAction(
            raw,
            getEpisode(raw.episode).scenes[raw.actions.length].choices[0].id,
          )
        : advance(raw);
  const f = fixture(raw);
  f.ui.reading("original");
  f.ui.reading("thinking");
  const p = f.ui.getSnapshot().a.passages[f.ui.getSnapshot().reading.index];
  f.ui.reading("interpret");
  assert.equal(f.raw.reading.passageId, p.id);
  f.block();
  f.ui.write("실패 뒤에도 최신 글 <script>");
  f.ui.reading("reason");
  assert.equal(
    f.ui.getSnapshot().a.record.reflection,
    "실패 뒤에도 최신 글 <script>",
  );
  assert(f.ui.getSnapshot().storageBlocked);
  f.ui.retrySave();
  assert.equal(f.retries, 1);
  assert(!f.ui.getSnapshot().storageBlocked);
  assert.deepEqual(f.raw.extra, { keep: true });
  f.ui.dispose();
  const before = JSON.stringify(f.raw);
  f.ui.write("닫힌 뒤");
  assert.equal(JSON.stringify(f.raw), before);
});
test("saved thought initializes its original page, unrelated refreshes keep the selection and focus object", () => {
  const work = episodes[0];
  let raw = createAttempt("preview", work.roles[0].id, null, work.id);
  while (raw.stage !== "compare")
    raw =
      raw.stage === "scene"
        ? submitAction(
            raw,
            getEpisode(raw.episode).scenes[raw.actions.length].choices[0].id,
          )
        : advance(raw);
  let f = fixture(raw);
  f.ui.reading("thinking");
  f.ui.reading("interpret");
  f.ui.write("내 생각");
  raw = structuredClone(f.raw);
  f.ui.dispose();
  f = fixture(raw);
  assert.equal(f.ui.getSnapshot().reading.step, 2);
  assert.equal(f.ui.getSnapshot().a.reading.id, raw.reading.passageId);
  const focus = f.ui.getSnapshot().focus;
  f.ui.refresh();
  assert.equal(f.ui.getSnapshot().focus, focus);
  assert.equal(f.writes, 0);
  f.ui.dispose();
});
