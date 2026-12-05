import test from "node:test";
import { sceneLine } from "../dist/prince-scene-lines.js";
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
      n = ensembleWork(work, "ensemble-v12").nodes[node],
      c = n.choices.find((x) => x.id === action);
    assert(c);
    assert(!n.private || c.public);
    for (const path of [clip.src, clip.poster, clip.captions])
      assert(existsSync(new URL("../dist/" + path, import.meta.url)));
  }
});
test("both roles only receive films for the other actor, with no speculative or unsupported branch fallback", () => {
  const w = ensembleWork("happy-prince-v1", "ensemble-v3");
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
        for (const edition of ["ensemble-v1", "ensemble-v2"]) {
          assert.equal(reactionVideoForEvent({ ...v, edition }, event), null);
        }
        assert.equal(
          reactionVideoForEvent({ ...v, episode: "palace-draft-v4" }, event),
          null,
        );
      }
});
const latest = (view) => reactionVideoForEvent(view, view.events.at(-1));
test("the first and renewed public ruby requests share the native-ratio clip seen by the swallow", () => {
  const cases = [
    [["request"], "ruby-request", true],
    [["ask", "tell", "request"], "ruby-again", true],
    [["ask"], "ruby-request", false],
    [["scope"], "ruby-request", false],
    [["withdraw"], "ruby-request", false],
    [["ask", "tell", "withdraw"], "ruby-again", false],
    [["request", "question", "explain"], "ruby-explain", false],
  ];
  for (const [actions, node, expected] of cases) {
    let world = createEnsembleWorld("happy-prince-v1", ["prince", "swallow"]);
    for (const action of actions) {
      world = ensembleStep(world, ensembleNode(world).actor, action);
    }
    const swallow = ensembleWorldView(world, "swallow");
    assert.equal(swallow.events.at(-1).node, node);
    const clip = latest(swallow);
    if (expected) {
      assert.equal(clip?.id, "prince-ruby-request-v1");
      assert.deepEqual([clip.width, clip.height], [1080, 720]);
      assert(swallow.choices.some(choice => choice.id === "decline"));
      assert(swallow.choices.some(choice => choice.id === "accept"));
    } else {
      assert.equal(clip, null);
    }
    assert.equal(latest(ensembleWorldView(world, "prince")), null);
  }
});
test("ruby commitment films match only the new public choice as seen by the prince", () => {
  const accept = "swallow-accept-ruby-v2";
  const refuse = "swallow-refuse-ruby-v2";
  const question = "swallow-question-ruby-v2";
  const cases = [
    [["request", "accept"], "ruby-answer", accept],
    [["request", "decline"], "ruby-answer", refuse],
    [["request", "question", "explain", "accept"], "ruby-reanswer", accept],
    [["request", "question", "explain", "decline"], "ruby-reanswer", refuse],
    [["request", "limit", "accept-scope", "accept"], "ruby-scope-answer", accept],
    [["request", "limit", "accept-scope", "decline"], "ruby-scope-answer", refuse],
    [["scope", "leave"], "ruby-alternative", refuse],
    [["ask", "ask"], "travel", question],
    [["ask", "tell"], "travel", null],
    [["scope", "one-delivery"], "ruby-alternative", null],
    [["request", "accept", "deliver"], "ruby-deliver", "ruby-departure-v1"],
    [["request", "accept", "return"], "ruby-deliver", null],
    [["request", "accept", "deliver", "fan", "report"], "ruby-report", null],
    [["request", "accept", "deliver", "fan", "report", "leave"], "ruby-next-plan", null],
  ];
  for (const [actions, node, film] of cases) {
    let world = createEnsembleWorld("happy-prince-v1", ["prince", "swallow"]);
    for (const action of actions) {
      world = ensembleStep(world, ensembleNode(world).actor, action);
    }
    const princeView = ensembleWorldView(world, "prince");
    assert.equal(princeView.events.at(-1).node, node);
    assert.equal(princeView.events.at(-1).action, actions.at(-1));
    assert.equal(latest(princeView)?.id ?? null, film);
    assert.equal(latest(ensembleWorldView(world, "swallow")), null);
  }
});

test("the unasked swallow's terminal choice selects a distinct film for the prince in v4 and v5", () => {
  for (const edition of ["ensemble-v4", "ensemble-v5"]) {
    const start = createEnsembleWorld("happy-prince-v1", ["prince", "swallow"], edition);
    const unasked = ensembleStep(start, 0, "withdraw");
    assert.equal(unasked.node, "ruby-no-request");
    assert.equal(latest(ensembleWorldView(unasked, "prince")), null);
    for (const [action, id] of [
      ["leave", "swallow-leave-empty-v1"],
      ["rest", "swallow-rest-ledge-v1"],
    ]) {
      const ended = ensembleStep(unasked, 1, action);
      assert.equal(ended.node, "end");
      assert.equal(latest(ensembleWorldView(ended, "prince"))?.id, id);
      assert.equal(latest(ensembleWorldView(ended, "swallow")), null);
    }
  }
  const legacy = createEnsembleWorld("happy-prince-v1", ["prince", "swallow"], "ensemble-v3");
  const ended = ensembleStep(legacy, 0, "withdraw");
  assert.equal(ended.node, "end");
  assert.equal(latest(ensembleWorldView(ended, "swallow")), null);
});
test("sapphire delivery shows the public flight while writer observations stay private", () => {
  let answer = createEnsembleWorld("happy-prince-v1", ["prince", "swallow"]);
  while (answer.node !== "eye-answer")
    answer = ensembleStep(answer, ensembleNode(answer).actor, ensembleChoices(answer)[0].id);
  const objection = ensembleStep(answer, 1, "object");
  const final = ensembleStep(objection, 0, "ask");
  for (const [world, alternative] of [[answer, "object"], [final, "decline"]]) {
    const other = ensembleStep(world, 1, alternative);
    assert.equal(latest(ensembleWorldView(other, "prince")), null);
    const delivered = ensembleStep(world, 1, "deliver");
    const prince = ensembleWorldView(delivered, "prince");
    const swallow = ensembleWorldView(delivered, "swallow");
    assert.equal(prince.node, "writer-look");
    assert.equal(latest(prince)?.id, "sapphire-roof-v2");
    assert.equal(latest(swallow), null);
    assert.notEqual(prince.text, swallow.text);
    assert.deepEqual(prince.choices, []);
    assert(swallow.choices.some(choice => choice.id === "wait" && choice.private));
    const waited = ensembleStep(delivered, 1, "wait");
    const princeAfter = ensembleWorldView(waited, "prince");
    const swallowAfter = ensembleWorldView(waited, "swallow");
    assert.deepEqual(princeAfter.events, prince.events);
    assert.equal(latest(swallowAfter), null);
    assert.equal(
      reactionVideoForEvent(princeAfter, swallowAfter.events.at(-1)),
      null,
    );
    const reported = ensembleStep(waited, 1, "detail");
    assert.equal(latest(ensembleWorldView(reported, "prince")), null);
  }
});
test("a delayed update can resolve several distinct already-committed reactions in their original order", () => {
  let world = createEnsembleWorld("happy-prince-v1", ["prince", "swallow"]);
  for (const action of ["ask", "ask", "request", "question", "explain", "accept"]) {
    world = ensembleStep(world, ensembleNode(world).actor, action);
  }
  const view = ensembleWorldView(world, "prince");
  const clips = view.events.map((event) => reactionVideoForEvent(view, event)).filter(Boolean);
  assert.deepEqual(
    clips.map((clip) => [clip.event.id, clip.id]),
    [
      [2, "swallow-question-ruby-v2"],
      [4, "swallow-question-ruby-v2"],
      [6, "swallow-accept-ruby-v2"],
    ],
  );
});

test("the swallow's follow-up questions preserve their action labels in every supported edition", () => {
  for (const edition of ["ensemble-v3", "ensemble-v4", "ensemble-v5"]) {
    let world = createEnsembleWorld("happy-prince-v1", ["prince", "swallow"], edition);
    for (const action of ["request", "accept", "deliver", "fan", "report"]) {
      world = ensembleStep(world, ensembleNode(world).actor, action);
    }
    const eyeAnswer = ensembleStep(ensembleStep(world, 1, "stay"), 0, "request");
    for (const [state, node, action, next] of [
      [world, "ruby-next-plan", "ask", "ruby-next-reply"],
      [eyeAnswer, "eye-answer", "ask-purpose", "eye-reply"],
    ]) {
      assert.equal(state.node, node);
      const label = ensembleChoices(state).find(choice => choice.id === action).label;
      const committed = ensembleStep(state, 1, action);
      assert.equal(committed.node, next);
      const film = latest(ensembleWorldView(committed, "prince"));
      assert.equal(film?.id, "swallow-question-ruby-v2");
      assert.equal(film.event.label, label);
      assert.equal(latest(ensembleWorldView(committed, "swallow")), null);
    }
    for (const alternative of [
      ensembleStep(world, 1, "leave"),
      ensembleStep(eyeAnswer, 1, "object"),
    ]) {
      assert.equal(latest(ensembleWorldView(alternative, "prince")), null);
    }
  }
});

test("only the request for the remaining sapphire shows the prince's eye to the swallow", () => {
  let world = createEnsembleWorld("happy-prince-v1", ["prince", "swallow"]);
  while (world.node !== "last-request") {
    world = ensembleStep(world, ensembleNode(world).actor, ensembleChoices(world)[0].id);
  }
  const kept = ensembleStep(world, 0, "keep");
  for (const name of ["prince", "swallow"]) {
    assert.equal(latest(ensembleWorldView(kept, name)), null);
  }
  const requested = ensembleStep(world, 0, "request");
  const swallow = ensembleWorldView(requested, "swallow");
  assert.equal(latest(swallow)?.id, "last-sapphire-request-v1");
  assert.equal(latest(ensembleWorldView(requested, "prince")), null);
  assert.deepEqual(swallow.choices.map(choice => choice.id), ["deliver", "decline"]);
  for (const action of ["deliver", "decline"]) {
    const answered = ensembleStep(requested, 1, action);
    for (const name of ["prince", "swallow"]) {
      assert.equal(latest(ensembleWorldView(answered, name)), null);
    }
  }
});

test("the requests for a first sapphire show both eyes and never imply withdrawal or removal", () => {
  let request = createEnsembleWorld("happy-prince-v1", ["prince", "swallow"], "ensemble-v12");
  while (request.node !== "eye-request") {
    request = ensembleStep(request, ensembleNode(request).actor, ensembleChoices(request)[0].id);
  }
  const asked = ensembleStep(request, 0, "request");
  const objection = ensembleStep(asked, 1, "object");
  const renewed = ensembleStep(objection, 0, "ask");
  for (const [world, action, result] of [
    [request, "request", asked],
    [objection, "ask", renewed],
  ]) {
    const film = latest(ensembleWorldView(result, "swallow"));
    assert.equal(film?.id, "first-sapphire-request-v1");
    assert.match(film.description, /두 눈/);
    assert.equal(film.event.label, ensembleChoices(world).find(choice => choice.id === action).label);
    assert.equal(latest(ensembleWorldView(result, "prince")), null);
  }
  for (const noRequest of [
    ensembleStep(request, 0, "stop"),
    ensembleStep(request, 0, "ask-travel"),
    ensembleStep(objection, 0, "withdraw"),
    ensembleStep(asked, 1, "leave"),
    ensembleStep(renewed, 1, "decline"),
  ]) {
    for (const name of ["prince", "swallow"]) {
      assert.equal(latest(ensembleWorldView(noRequest, name)), null);
    }
  }
});

test("gold films depict the prince's public request while keeping the response and observation separate", () => {
  let gold = createEnsembleWorld("happy-prince-v1", ["prince", "swallow"]);
  while (gold.node !== "gold") {
    gold = ensembleStep(gold, ensembleNode(gold).actor, ensembleChoices(gold)[0].id);
  }
  const capacity = ensembleStep(gold, 0, "ask");
  const laterRequest = ensembleStep(capacity, 1, "able");
  for (const [world, request, alternate] of [
    [gold, "request", "stop"],
    [gold, "report-back", "ask"],
    [laterRequest, "request", "rest"],
  ]) {
    const avoided = ensembleStep(world, 0, alternate);
    const requested = ensembleStep(world, 0, request);
    const swallow = ensembleWorldView(requested, "swallow");
    const film = latest(swallow);
    assert.equal(film?.id, "gold-leaf-request-v2");
    assert.equal(film.event.label, ensembleChoices(world).find(choice => choice.id === request).label);
    assert.equal(latest(ensembleWorldView(requested, "prince")), null);
    assert.deepEqual(swallow.choices.map(choice => choice.id), ["give", "rest"]);
    const given = ensembleStep(requested, 1, "give");
    const rested = ensembleStep(requested, 1, "rest");
    for (const name of ["prince", "swallow"]) {
      for (const state of [avoided, given, rested]) {
        assert.equal(latest(ensembleWorldView(state, name)), null);
      }
    }
    const beforeReport = ensembleStep(given, 1, "return");
    const princeBeforeReport = ensembleWorldView(beforeReport, "prince");
    const swallowBeforeReport = ensembleWorldView(beforeReport, "swallow");
    assert(!princeBeforeReport.events.some(event => event.node === "gold-observe"));
    assert(swallowBeforeReport.events.at(-1).private);
    assert.equal(reactionVideoForEvent(princeBeforeReport, swallowBeforeReport.events.at(-1)), null);
  }
});


test('Prince scenes show character lines or witnessed actions after every choice', () => {
  const episode = 'happy-prince-v1';
  for (const [node, turn] of Object.entries(ensembleWork(episode, "ensemble-v12").nodes)) {
    for (const choice of turn.choices) {
      const event = { node, action: choice.id, label: choice.label };
      const line = sceneLine(episode, event, "ensemble-v12");
      assert.notEqual(line.text, choice.label, node + '/' + choice.id);
      assert.equal(sceneLine(episode, { ...event, speech: '제가 쓴 말이에요.' }).text, '제가 쓴 말이에요.');
    }
  }
  assert.deepEqual(sceneLine(episode, { node: 'ruby-reanswer', action: 'accept' }), { speech: true, text: '오늘 밤은 제가 루비를 전할게요.' });
  assert.equal(sceneLine(episode, { node: 'ruby-no-request', action: 'leave' }).speech, false);
});
