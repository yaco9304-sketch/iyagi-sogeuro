import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  reactionVideoForEvent,
  reactionVideos,
} from "../dist/reaction-videos.js";
import {
  createEnsembleWorld,
  ensembleNode,
  ensembleChoices,
  ensembleStep,
  ensembleWorldView,
} from "../dist/ensemble-engine.js";
import { ensembleWork } from "../dist/ensemble-content.js";
test("every mapped film names an existing public committed action and real video, poster and text track", () => {
  for (const [key, clip] of Object.entries(reactionVideos)) {
    const [work, node, action] = key.split("/"),
      n = ensembleWork(work).nodes[node],
      c = n.choices.find((x) => x.id === action);
    assert(c);
    assert(!n.private || c.public);
    for (const path of [clip.src, clip.poster, clip.captions])
      assert(existsSync(new URL("../dist/" + path, import.meta.url)));
  }
});
test("both roles only receive films for the other actor, with no speculative or unsupported branch fallback", () => {
  const w = ensembleWork("happy-prince-v1");
  for (const [node, n] of Object.entries(w.nodes))
    for (const c of n.choices)
      for (const seat of [0, 1]) {
        const event = {
            id: 3,
            node,
            action: c.id,
            actor: n.actor,
            private: Boolean(n.private && !c.public),
            label: c.label,
            role: w.scenes[n.scene].roles[n.actor],
          },
          v = {
            episode: "happy-prince-v1",
            edition: "ensemble-v3",
            seat,
            revision: 3,
            events: [event],
          },
          actual = reactionVideoForEvent(v, event),
          expected =
            seat !== n.actor &&
            !event.private &&
            reactionVideos[`happy-prince-v1/${node}/${c.id}`];
        assert.equal(actual?.id ?? null, expected ? expected.id : null);
        assert.equal(
          reactionVideoForEvent({ ...v, edition: "ensemble-v2" }, event),
          null,
        );
        assert.equal(
          reactionVideoForEvent({ ...v, episode: "palace-draft-v4" }, event),
          null,
        );
      }
});
const latest = (view) => reactionVideoForEvent(view, view.events.at(-1));
test("withheld delivery and private observation both stay in text", () => {
  let w = createEnsembleWorld("happy-prince-v1", ["me", "partner"]);
  while (w.node !== "eye-answer")
    w = ensembleStep(w, ensembleNode(w).actor, ensembleChoices(w)[0].id);
  assert.equal(latest(ensembleWorldView(w, "me")), null);
  w = ensembleStep(w, 1, "deliver");
  assert.equal(latest(ensembleWorldView(w, "me")), null);
  assert.equal(latest(ensembleWorldView(w, "partner")), null);
  w = ensembleStep(w, 1, "wait");
  assert.equal(latest(ensembleWorldView(w, "me")), null);
  assert.equal(latest(ensembleWorldView(w, "partner")), null);
});
test("a delayed update can resolve several distinct already-committed reactions in their original order", () => {
  const events = [
    {
      id: 2,
      node: "ruby-answer",
      action: "question",
      actor: 1,
      private: false,
    },
    { id: 4, node: "travel", action: "ask", actor: 1, private: false },
  ];
  const view = {
    episode: "happy-prince-v1",
    edition: "ensemble-v3",
    seat: 0,
    revision: 4,
    events,
  };
  assert.deepEqual(
    events.map((e) => reactionVideoForEvent(view, e).event.id),
    [2, 4],
  );
});
