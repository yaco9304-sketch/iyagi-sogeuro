// web/experiments/prince-three-nights.js
var princePrototypeEdition = "prince-three-nights-prototype-v4";
var previousEdition = "prince-three-nights-prototype-v2";
var supportedEdition = (edition) => [princePrototypeEdition, previousEdition, "prince-three-nights-prototype-v3"].includes(edition);
function createPrincePrototype(id = crypto.randomUUID(), parentId = null, edition = princePrototypeEdition) {
  return { edition, id, parentId, events: [], state: {
    phase: "n1_context",
    night: 1,
    ruby: 1,
    eyes: 2,
    agreedNights: 0,
    currentTarget: "seamstress",
    history: [],
    deliveries: [],
    draft: "",
    closureAction: null,
    closureReason: null,
    revision: 0
  } };
}
function princePrototypeActions(attempt) {
  if (!supportedEdition(attempt?.edition)) return [];
  const s = attempt.state;
  switch (s.phase) {
    case "n1_reply":
      return ["ask_stay", "finish_request"];
    case "n1_context":
    case "n2_context":
      return ["request", "finish_request"];
    case "n3_context":
      return s.currentTarget ? ["request", "finish_request"] : ["continue"];
    case "target_choice":
      return ["target_writer", "target_matchgirl", "finish_request"];
    case "n3_request":
      return ["request", "change_target"];
    case "eye_refusal":
      return ["maintain", "withdraw"];
    case "utterance_preview":
      return ["write", "confirm", "change_choice"];
    case "acceptance":
    case "n2_eye_offer":
    case "delivery_pending":
    case "return_response":
    case "withdraw_response":
      return ["continue"];
    case "closure_sighted":
      return ["ask_about_egypt", "say_goodbye"];
    case "closure_blind":
      return ["ask_city_report", "ask_leave_for_egypt"];
    case "closure_response":
      return ["read_original"];
    default:
      return [];
  }
}
function commitNight(s, action, edition) {
  const turnId = `night-${s.night}`;
  if (s.history.some((turn) => turn.turnId === turnId)) throw Error("Night already committed");
  s.history.push({
    turnId,
    night: s.night,
    action,
    target: action === "F" ? null : s.currentTarget,
    ...(edition === previousEdition ? action === "D" && s.draft : s.draft.trim()) ? { authored: s.draft } : {}
  });
  if (action === "D") {
    const gem = s.ruby ? "ruby" : "eye";
    if (gem === "ruby") s.ruby--;
    else s.eyes--;
    s.deliveries.push({ turnId, night: s.night, gem, recipient: s.currentTarget });
  }
  s.draft = "";
}
function closeNight(s) {
  if (s.night === 3) {
    s.closureReason = s.eyes === 0 ? "blind_stays" : "swallow_initiated_departure";
    s.phase = s.eyes === 0 ? "closure_blind" : "closure_sighted";
  } else {
    s.night++;
    s.phase = `n${s.night}_context`;
    s.currentTarget = s.night === 2 ? "writer" : s.history.at(-1).action === "K" ? null : "matchgirl";
  }
}
function advancePrincePrototype(attempt, command) {
  if (!command || command.revision !== attempt.state.revision || !princePrototypeActions(attempt).includes(command.type)) return attempt;
  if (command.type === "write" && (typeof command.value !== "string" || command.value.length > 2e3)) return attempt;
  const next = structuredClone(attempt), s = next.state;
  switch (command.type) {
    case "request":
      if (next.edition === princePrototypeEdition && s.phase === "n1_context") s.phase = "n1_reply";
      else {
        s.agreedNights++;
        s.phase = "acceptance";
      }
      break;
    case "ask_stay":
      s.agreedNights++;
      s.phase = "acceptance";
      break;
    case "finish_request":
      commitNight(s, "F", next.edition);
      s.currentTarget = null;
      s.closureReason = "student_stop_request";
      s.phase = "closure_sighted";
      break;
    case "target_writer":
    case "target_matchgirl":
      s.currentTarget = command.type.slice(7);
      s.phase = "n3_request";
      break;
    case "change_target":
      s.currentTarget = null;
      s.phase = "target_choice";
      break;
    case "maintain":
      s.phase = "utterance_preview";
      break;
    case "write":
      s.draft = command.value;
      break;
    case "change_choice":
      if (next.edition === previousEdition) {
        s.draft = "";
        s.phase = "eye_refusal";
      } else {
        commitNight(s, "K", next.edition);
        s.phase = "withdraw_response";
      }
      break;
    case "withdraw":
      commitNight(s, "K", next.edition);
      s.phase = "withdraw_response";
      break;
    case "confirm":
      s.phase = "delivery_pending";
      break;
    case "continue":
      if (s.phase === "acceptance") s.phase = s.night === 1 ? "delivery_pending" : s.night === 2 ? "n2_eye_offer" : "eye_refusal";
      else if (s.phase === "n2_eye_offer") s.phase = "eye_refusal";
      else if (s.phase === "n3_context") s.phase = "target_choice";
      else if (s.phase === "delivery_pending") {
        commitNight(s, "D", next.edition);
        s.phase = "return_response";
      } else closeNight(s);
      break;
    case "ask_about_egypt":
    case "say_goodbye":
    case "ask_city_report":
    case "ask_leave_for_egypt":
      s.closureAction = command.type;
      s.phase = "closure_response";
      break;
    case "read_original":
      s.phase = "reading";
      break;
  }
  s.revision++;
  next.events.push({
    type: command.type,
    revision: command.revision,
    ...command.type === "write" ? { value: command.value } : {}
  });
  return next;
}
function restorePrincePrototype(record) {
  try {
    if (!supportedEdition(record?.edition) || typeof record.id !== "string" || !record.id || record.id.length > 100 || !(record.parentId === null || typeof record.parentId === "string" && record.parentId && record.parentId.length <= 100 && record.parentId !== record.id) || !Array.isArray(record.events)) return null;
    let replay = createPrincePrototype(record.id, record.parentId);
    replay.edition = record.edition;
    for (const event of record.events) {
      const next = advancePrincePrototype(replay, event);
      if (next === replay) return null;
      replay = next;
    }
    return JSON.stringify(replay) === JSON.stringify(record) ? replay : null;
  } catch {
    return null;
  }
}

// web/experiments/prince-first-request.js
var firstRequestPresentation = {
  context: [
    {
      scene: "swallow",
      speaker: "\uC81C\uBE44",
      text: "\uC65C \uC6B8\uACE0 \uC788\uC5B4? \uB124 \uB208\uBB3C\uC5D0 \uB0B4\uAC00 \uD760\uBED1 \uC816\uC5C8\uC796\uC544.",
      note: "\uB098\uB294 \uB192\uC740 \uBC1B\uCE68\uB300 \uC704\uC5D0 \uC11C \uC788\uB2E4. \uBC1C\uC774 \uBD99\uC5B4 \uC788\uC5B4 \uC6C0\uC9C1\uC77C \uC218 \uC5C6\uB2E4.",
      next: "\uC81C\uBE44\uC5D0\uAC8C \uC800 \uC9D1 \uC774\uC57C\uAE30\uD558\uAE30",
      kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D",
      sourceLines: [565, 593, 611, 614]
    },
    {
      scene: "window",
      speaker: "\uB0B4\uAC00 \uBC14\uB77C\uBCF4\uB294 \uACF3",
      text: "\uC800 \uC9D1\uC5D0\uC11C \uC5B4\uBA38\uB2C8\uAC00 \uBC14\uB290\uC9C8\uD558\uACE0 \uC788\uB2E4. \uC5F4\uC774 \uB098\uB294 \uC544\uC774\uAC00 \uC624\uB80C\uC9C0\uB97C \uB2EC\uB77C\uBA70 \uC6B8\uC9C0\uB9CC, \uC5B4\uBA38\uB2C8\uC5D0\uAC8C\uB294 \uAC15\uBB3C\uBC16\uC5D0 \uC5C6\uB2E4.",
      next: "\uC81C\uBE44\uC5D0\uAC8C \uBD80\uD0C1\uD560 \uB9D0 \uC0DD\uAC01\uD558\uAE30",
      kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D",
      sourceLines: [601, 614]
    },
    {
      scene: "swallow",
      speaker: "\uC81C\uBE44\uC5D0\uAC8C \uC774\uB807\uAC8C \uB9D0\uD560\uAE4C?",
      text: "\uC800 \uC9D1\uC758 \uC544\uC774\uAC00 \uC544\uD508\uB370, \uC5B4\uBA38\uB2C8\uB294 \uC904 \uAC83\uC774 \uC5C6\uB300. \uB0B4 \uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB97C \uC5B4\uBA38\uB2C8\uC5D0\uAC8C \uAC00\uC838\uB2E4\uC8FC\uACA0\uB2C8? \uB098\uB294 \uC6C0\uC9C1\uC77C \uC218 \uC5C6\uC5B4.",
      kind: "\uC6D0\uC791 \uBD80\uD0C1\uC744 \uC9E7\uAC8C \uC62E\uAE34 \uB300\uC0AC",
      sourceLines: [601, 614]
    }
  ],
  acceptance: [
    { scene: "swallow", speaker: "\uC81C\uBE44", text: "\uC774\uC9D1\uD2B8\uC5D0\uC11C \uCE5C\uAD6C\uB4E4\uC774 \uB098\uB97C \uAE30\uB2E4\uB9AC\uACE0 \uC788\uC5B4.", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [617, 624] },
    { scene: "swallow", speaker: "\uB0B4\uAC00 \uB2E4\uC2DC \uD55C \uBD80\uD0C1", text: "\uD558\uB8FB\uBC24\uB9CC \uBA38\uBB3C\uBA70 \uB0B4 \uC2EC\uBD80\uB984\uC744 \uD574 \uC8FC\uACA0\uB2C8? \uC544\uC774\uB294 \uBAB9\uC2DC \uBAA9\uC774 \uB9C8\uB974\uACE0, \uC5B4\uBA38\uB2C8\uB294 \uC2AC\uD37C\uD558\uACE0 \uC788\uC5B4.", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [627, 630] },
    { scene: "swallow", speaker: "\uC81C\uBE44", text: "\uC5EC\uAE30\uB294 \uBAB9\uC2DC \uCDA5\uC9C0\uB9CC, \uD558\uB8FB\uBC24 \uBA38\uBB3C\uBA70 \uB124 \uC2EC\uBD80\uB984\uC744 \uD574 \uC904\uAC8C.", kind: "\uC6D0\uC791 \uD604\uB300\uC5B4 \uC694\uC57D", sourceLines: [642, 645] }
  ]
};
var firstRequestObservations = {
  swallow: { scene: "swallow", speaker: "\uC81C\uBE44", text: "\uC65C \uC6B8\uACE0 \uC788\uC5B4? \uB124 \uB208\uBB3C\uC5D0 \uB0B4\uAC00 \uD760\uBED1 \uC816\uC5C8\uC796\uC544.", note: "\uB098\uB294 \uB192\uC740 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC11C \uC788\uB2E4. \uC800 \uC9D1\uC758 \uC544\uC774\uC5D0\uAC8C \uB3C4\uC6C0\uC774 \uD544\uC694\uD558\uB2E4.", sourceLines: [565, 601, 614] },
  window: { ...firstRequestPresentation.context[1], next: void 0 },
  ruby: { scene: "swallow", speaker: "\uB0B4\uAC00 \uD560 \uC218 \uC788\uB294 \uC77C", text: "\uB0B4 \uCE7C\uC790\uB8E8\uC5D0\uB294 \uB8E8\uBE44\uAC00 \uC788\uB2E4. \uD558\uC9C0\uB9CC \uBC1C\uC774 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC788\uC5B4, \uB0B4\uAC00 \uC9C1\uC811 \uC800 \uC9D1\uC73C\uB85C \uAC08 \uC218\uB294 \uC5C6\uB2E4.", sourceLines: [611, 614] }
};

// web/experiments/prince-entry-reading.js
var princeEntryReading = {
  version: "prince-entry-reading-v1",
  source: "Oscar Wilde, The Happy Prince \xB7 Project Gutenberg #902",
  url: "https://www.gutenberg.org/files/902/902-h/902-h.htm",
  evidence: "evidence/literature/phase37/happy-prince.txt",
  label: "\uC6D0\uC791 \uB300\uBAA9 \xB7 \uC81C\uC791\uC9C4 \uD55C\uAD6D\uC5B4 \uC62E\uAE40",
  omissions: "\uC81C\uBE44\uAC00 \uB3C4\uC2DC\uC5D0 \uB3C4\uCC29\uD558\uAE30 \uC804 \uC774\uC57C\uAE30\uB294 \uC55E\uC5D0 \uB354 \uC788\uC5B4\uC694. \uB450 \uBC88\uC9F8\uC640 \uC138 \uBC88\uC9F8 \uB300\uBAA9 \uC0AC\uC774\uC5D0\uC11C\uB294 \uC81C\uBE44\uAC00 \uB3D9\uC0C1\uC758 \uC7AC\uB8CC\uB97C \uD63C\uC7A3\uB9D0\uB85C \uC0DD\uAC01\uD558\uB294 \uBD80\uBD84\uC744 \uC0DD\uB7B5\uD588\uC5B4\uC694. \uB300\uBAA9 \uC81C\uBAA9\uC740 \uC81C\uC791\uC9C4\uC774 \uBD99\uC600\uC5B4\uC694.",
  question: "\uC655\uC790\uB294 \uAD81\uC804\uC5D0 \uC788\uC744 \uB54C\uC640 \uC9C0\uAE08, \uBB34\uC5C7\uC744 \uB2E4\uB974\uAC8C \uBCF4\uACE0 \uC788\uB098\uC694? \uAE00\uC5D0\uC11C \uCC3E\uC740 \uB9D0\uC744 \uD568\uAED8 \uB0A8\uACA8\uB3C4 \uC88B\uC544\uC694.",
  pages: [
    { title: "\uD589\uBCF5\uD55C \uC655\uC790\uC758 \uB208\uBB3C", lines: [565, 578], paragraphs: [
      "\uD589\uBCF5\uD55C \uC655\uC790\uC758 \uB208\uC5D0\uB294 \uB208\uBB3C\uC774 \uAC00\uB4DD\uD588\uACE0, \uB208\uBB3C\uC740 \uAE08\uBE5B \uBEA8\uC744 \uD0C0\uACE0 \uD758\uB800\uB2E4. \uB2EC\uBE5B\uC5D0 \uBE44\uCE5C \uC5BC\uAD74\uC774 \uB108\uBB34\uB098 \uC544\uB984\uB2E4\uC6CC \uC791\uC740 \uC81C\uBE44\uB294 \uAC00\uC5FE\uC740 \uB9C8\uC74C\uC774 \uB4E4\uC5C8\uB2E4.",
      "\u201C\uB204\uAD6C\uC138\uC694?\u201D \uC81C\uBE44\uAC00 \uBB3C\uC5C8\uB2E4.\n\u201C\uB098\uB294 \uD589\uBCF5\uD55C \uC655\uC790\uC57C.\u201D\n\u201C\uADF8\uB7F0\uB370 \uC65C \uC6B8\uACE0 \uACC4\uC138\uC694?\u201D \uC81C\uBE44\uAC00 \uBB3C\uC5C8\uB2E4. \u201C\uC800\uB97C \uD760\uBED1 \uC801\uC168\uC796\uC544\uC694.\u201D"
    ] },
    { title: "\uB2F4\uC7A5 \uC548\uACFC \uB192\uC740 \uBC1B\uCE68\uB300", lines: [581, 593], paragraphs: [
      "\u201C\uB0B4\uAC00 \uC0B4\uC544\uC11C \uC0AC\uB78C\uC758 \uC2EC\uC7A5\uC744 \uAC00\uC9C0\uACE0 \uC788\uC744 \uB54C\uB294 \uB208\uBB3C\uC774 \uBB34\uC5C7\uC778\uC9C0 \uBAB0\uB790\uC5B4. \uC2AC\uD514\uC774 \uB4E4\uC5B4\uC62C \uC218 \uC5C6\uB294 \uC0C1\uC218\uC2DC \uAD81\uC804\uC5D0\uC11C \uC0B4\uC558\uAC70\uB4E0. \uB0AE\uC5D0\uB294 \uC815\uC6D0\uC5D0\uC11C \uCE5C\uAD6C\uB4E4\uACFC \uB180\uACE0, \uC800\uB141\uC5D0\uB294 \uD070 \uD640\uC5D0\uC11C \uC55E\uC7A5\uC11C \uCDA4\uC744 \uCD94\uC5C8\uC9C0. \uC815\uC6D0 \uB458\uB808\uC5D0\uB294 \uC544\uC8FC \uB192\uC740 \uB2F4\uC7A5\uC774 \uC788\uC5C8\uC9C0\uB9CC, \uADF8 \uB108\uBA38\uC5D0 \uBB34\uC5C7\uC774 \uC788\uB294\uC9C0 \uBB3C\uC73C\uB824 \uD558\uC9C0 \uC54A\uC558\uC5B4. \uB0B4 \uC8FC\uC704\uB294 \uBAA8\uB450 \uC544\uB984\uB2E4\uC6E0\uC73C\uB2C8\uAE4C. \uC2E0\uD558\uB4E4\uC740 \uB098\uB97C \uD589\uBCF5\uD55C \uC655\uC790\uB77C \uBD88\uB800\uACE0, \uC990\uAC70\uC6C0\uC774 \uD589\uBCF5\uC774\uB77C\uBA74 \uB098\uB294 \uC815\uB9D0 \uD589\uBCF5\uD588\uC9C0.\u201D",
      "\u201C\uADF8\uB807\uAC8C \uC0B4\uB2E4\uAC00 \uC8FD\uC5C8\uC5B4. \uC774\uC81C \uC0AC\uB78C\uB4E4\uC740 \uC8FD\uC740 \uB098\uB97C \uC774 \uB192\uC740 \uACF3\uC5D0 \uC138\uC6CC \uB193\uC558\uC9C0. \uADF8\uB798\uC11C \uB098\uB294 \uC6B0\uB9AC \uB3C4\uC2DC\uC758 \uCD94\uD55C \uBAA8\uC2B5\uACFC \uC628\uAC16 \uBE44\uCC38\uD568\uC744 \uBCFC \uC218 \uC788\uC5B4. \uB0B4 \uC2EC\uC7A5\uC740 \uB0A9\uC73C\uB85C \uB418\uC5B4 \uC788\uC9C0\uB9CC, \uADF8\uB798\uB3C4 \uC6B8\uC9C0 \uC54A\uC744 \uC218 \uC5C6\uAD6C\uB098.\u201D"
    ] },
    { title: "\uCC3D\uBB38 \uB108\uBA38\uC758 \uC5B4\uBA38\uB2C8\uC640 \uC544\uC774", lines: [601, 614], paragraphs: [
      "\u201C\uBA40\uB9AC, \uC800 \uC791\uC740 \uAC70\uB9AC\uC5D0\uB294 \uAC00\uB09C\uD55C \uC9D1\uC774 \uC788\uC5B4.\u201D \uB3D9\uC0C1\uC774 \uB0AE\uACE0 \uC74C\uC545 \uAC19\uC740 \uBAA9\uC18C\uB9AC\uB85C \uB9D0\uC744 \uC774\uC5C8\uB2E4. \u201C\uCC3D\uBB38 \uD558\uB098\uAC00 \uC5F4\uB824 \uC788\uC5B4\uC11C, \uD0C1\uC790\uC5D0 \uC549\uC740 \uC5EC\uC790\uAC00 \uBCF4\uC5EC. \uC5BC\uAD74\uC740 \uC5EC\uC704\uACE0 \uC9C0\uCCE4\uACE0, \uAC70\uCE60\uACE0 \uBD89\uC740 \uC190\uC5D0\uB294 \uBC14\uB298\uC5D0 \uCC14\uB9B0 \uC790\uAD6D\uC774 \uAC00\uB4DD\uD574. \uBC14\uB290\uC9C8\uD558\uB294 \uC0AC\uB78C\uC774\uAC70\uB4E0. \uB2E4\uC74C \uAD81\uC911 \uBB34\uB3C4\uD68C\uC5D0\uC11C \uC655\uBE44\uC758 \uAC00\uC7A5 \uC544\uB984\uB2E4\uC6B4 \uC2DC\uB140\uAC00 \uC785\uC744 \uACF5\uB2E8 \uB4DC\uB808\uC2A4\uC5D0 \uC2DC\uACC4\uAF43\uC744 \uC218\uB193\uACE0 \uC788\uC5B4.\u201D",
      "\u201C\uBC29\uAD6C\uC11D \uCE68\uB300\uC5D0\uB294 \uC5B4\uB9B0 \uC544\uB4E4\uC774 \uC544\uD30C\uC11C \uB204\uC6CC \uC788\uC5B4. \uC5F4\uC774 \uB098\uC11C \uC624\uB80C\uC9C0\uB97C \uB2EC\uB77C\uACE0 \uD558\uC9C0\uB9CC, \uC5B4\uBA38\uB2C8\uAC00 \uC904 \uAC83\uC774\uB77C\uACE0\uB294 \uAC15\uBB3C\uBFD0\uC774\uB77C \uC544\uC774\uAC00 \uC6B8\uACE0 \uC788\uAD6C\uB098. \uC81C\uBE44\uC57C, \uC81C\uBE44\uC57C, \uC791\uC740 \uC81C\uBE44\uC57C, \uB0B4 \uCE7C\uC790\uB8E8\uC758 \uB8E8\uBE44\uB97C \uC800 \uC5EC\uC790\uC5D0\uAC8C \uAC00\uC838\uB2E4\uC8FC\uC9C0 \uC54A\uACA0\uB2C8? \uB0B4 \uBC1C\uC740 \uC774 \uBC1B\uCE68\uB300\uC5D0 \uBD99\uC5B4 \uC788\uC5B4\uC11C \uC6C0\uC9C1\uC77C \uC218\uAC00 \uC5C6\uC5B4.\u201D"
    ] }
  ]
};
function validEntryReading(value) {
  return value && value.version === princeEntryReading.version && Number.isInteger(value.page) && value.page >= 0 && value.page <= princeEntryReading.pages.length && typeof value.note === "string" && value.note.length <= 2e3 && typeof value.entered === "boolean";
}

// web/experiments/prince-preview-state.js
function restorePreview(value) {
  try {
    if (!value || value.version !== 1 || !Number.isSafeInteger(value.revision) || value.revision < 0 || !Array.isArray(value.attempts) || !value.attempts.length) return null;
    const ids = /* @__PURE__ */ new Set();
    for (const { record, ui } of value.attempts) {
      if (!restorePrincePrototype(record) || ids.has(record.id) || !ui || !(ui.entryReading === void 0 || validEntryReading(ui.entryReading) && (ui.entryReading.entered || record.state.phase === "n1_context" && record.state.history.length === 0)) || !(ui.firstRequestPresentation === void 0 || ui.firstRequestPresentation === 2 || ui.firstRequestPresentation === 3) || !(ui.firstLook === void 0 || ["swallow", "window", "ruby"].includes(ui.firstLook)) || !Number.isInteger(ui.beat) || ui.beat < 0 || ui.beat > 30 || !Number.isInteger(ui.page) || ui.page < 0 || ui.page >= 13 || typeof ui.reflection !== "string" || ui.reflection.length > 2e3 || !(ui.evidence === null || Number.isInteger(ui.evidence) && ui.evidence >= 0 && ui.evidence < 13) || typeof ui.completed !== "boolean" || ui.completed && record.state.phase !== "reading") return null;
      ids.add(record.id);
    }
    if (!ids.has(value.activeId)) return null;
    return structuredClone(value);
  } catch {
    return null;
  }
}

// web/experiments/prince-records.js
var princeStorageKey = "iyagi-prince-three-nights-v1";
function princeRecordSummary(storage) {
  try {
    const raw = storage?.getItem(princeStorageKey);
    if (!raw) return null;
    const value = restorePreview(JSON.parse(raw));
    return value ? { count: value.attempts.length, finished: value.attempts.filter((e) => e.ui.completed).length } : { unreadable: true };
  } catch {
    return { unreadable: true };
  }
}
function princeThoughts(storage) {
  try {
    const raw = storage?.getItem(princeStorageKey);
    if (!raw) return { items: [], unreadable: false };
    const value = restorePreview(JSON.parse(raw));
    if (!value) return { items: [], unreadable: true };
    return { items: value.attempts.flatMap((entry, index) => [
      { label: "\uCCB4\uD5D8 \uC804 \uC0DD\uAC01", text: entry.ui.entryReading?.note },
      { label: "\uC6D0\uC791\uC744 \uC77D\uACE0 \uB0A8\uAE34 \uC0DD\uAC01", text: entry.ui.reflection }
    ].filter((item) => item.text?.trim()).map((item) => ({ ...item, role: "prince-statue", roleName: "\uC655\uC790", edition: entry.record.edition, attempt: index + 1 }))), unreadable: false };
  } catch {
    return { items: [], unreadable: true };
  }
}
function princeMemories(storage) {
  try {
    const raw = storage?.getItem(princeStorageKey);
    if (!raw) return { items: [], unreadable: false };
    const value = restorePreview(JSON.parse(raw));
    if (!value) return { items: [], unreadable: true };
    const targets = { seamstress: "\uC5B4\uBA38\uB2C8\uC640 \uC544\uC774", writer: "\uCCAD\uB144", matchgirl: "\uC131\uB0E5\uD314\uC774 \uC544\uC774" };
    return { unreadable: false, items: value.attempts.map((entry, index) => ({
      role: "prince-statue",
      roleName: "\uC655\uC790",
      title: "\uC138 \uBC24\uC758 \uBD80\uD0C1",
      attempt: index + 1,
      lines: entry.record.state.history.map((turn) => ({ label: `${turn.night}\uBC88\uC9F8 \uBC24 \xB7 \uB0B4\uAC00 \uACE0\uB978 \uD589\uB3D9`, text: (turn.action === "F" ? "\uC624\uB298 \uBD80\uD0C1\uC744 \uB9C8\uCCE4\uB2E4" : turn.action === "K" ? `${targets[turn.target]}\uC5D0\uAC8C \uC804\uD558\uB294 \uBD80\uD0C1\uC744 \uAC70\uB450\uC5C8\uB2E4` : `${targets[turn.target]}\uC5D0\uAC8C \uBCF4\uC11D\uC744 \uC804\uD588\uB2E4`) + (turn.authored?.trim() ? `
\uB0B4\uAC00 \uC4F4 \uB9D0: ${turn.authored}` : "") })),
      readings: [
        ...entry.ui.entryReading?.note?.trim() ? [{
          title: "\uCCB4\uD5D8 \uC804 \uC0DD\uAC01",
          response: entry.ui.entryReading.note,
          label: princeEntryReading.label,
          text: princeEntryReading.pages.map((p) => [p.title, ...p.paragraphs].join("\n")).join("\n\n")
        }] : [],
        ...entry.ui.reflection?.trim() ? [{
          title: "\uC6D0\uC791\uC744 \uC77D\uACE0 \uB0A8\uAE34 \uC0DD\uAC01",
          response: entry.ui.reflection,
          label: "\uB0B4\uAC00 \uC4F4 \uD574\uC11D",
          text: "",
          ...entry.ui.evidence !== null ? { marked: `\uB2F9\uC2DC \uC6D0\uC791 \uC77D\uAE30 \uD654\uBA74\uC758 ${entry.ui.evidence + 1}\uBC88\uC9F8 \uB300\uBAA9\uC744 \uACE8\uB790\uC5B4\uC694. \uC6D0\uC804\uC758 \uCABD \uBC88\uD638\uB294 \uC544\uB2C8\uC5D0\uC694.` } : {}
        }] : []
      ]
    })) };
  } catch {
    return { items: [], unreadable: true };
  }
}
export {
  princeMemories,
  princeRecordSummary,
  princeStorageKey,
  princeThoughts
};
