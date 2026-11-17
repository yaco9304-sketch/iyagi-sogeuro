import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { RoomStore } from "../server/room-store.js";
import { createServer } from "../server.js";
import {
  createPrincePrototype,
  princePrototypeActions,
  advancePrincePrototype,
} from "../experiments/prince-three-nights.js";
import {
  createPreview,
  previewEntry,
  activeEntry,
} from "../experiments/prince-preview-state.js";
import { princeSourceQuotes } from "../experiments/prince-reading-evidence.js";
const out = process.env.IYAGI_QA_OUTPUT;
assert(out);
await mkdir(out, { recursive: true });
const key = "iyagi-prince-three-nights-v1",
  store = new RoomStore(),
  server = createServer({ store });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`,
  browser = await chromium.launch({
    headless: true,
    executablePath:
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  }),
  proof = {
    routes: [],
    checks: [],
    layouts: [],
    errors: [],
    scope:
      "Actual React UI on isolated local server; independent Chrome contexts, touch/viewport/CDP emulation, no physical tablet or student observation.",
  };
let page;
function paths(r, path = []) {
  if (r.state.phase === "reading") return [path];
  return princePrototypeActions(r)
    .filter((a) => !["write", "change_target", "change_choice"].includes(a))
    .flatMap((type) =>
      paths(advancePrincePrototype(r, { type, revision: r.state.revision }), [
        ...path,
        type,
      ]),
    );
}
async function next(p) {
  for (
    let i = 0;
    i < 20 && (await p.locator("[data-action=next-beat]").count());
    i++
  )
    await p.locator("[data-action=next-beat]").click();
}
const snap = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
const seed = (record) => ({
  version: 1,
  revision: 0,
  activeId: record.id,
  attempts: [previewEntry(record)],
});
async function open(saved) {
  const context = await browser.newContext({
      viewport: { width: 1180, height: 820 },
      hasTouch: true,
      reducedMotion: "reduce",
    }),
    p = await context.newPage();
  page = p;
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => proof.errors.push(e.message));
  await p.addInitScript(
    ({ key, saved }) => {
      if (!sessionStorage.getItem("prince-qa-seeded")) {
        localStorage.setItem(key, JSON.stringify(saved));
        sessionStorage.setItem("prince-qa-seeded", "yes");
      }
    },
    { key, saved },
  );
  await p.goto(origin + "/prince-three-nights/index.html");
  await p.locator("#stage[data-phase]").waitFor();
  return p;
}
try {
  const current = "prince-three-nights-prototype-v4",
    routes = paths(createPrincePrototype("enumerate", null, current));
  for (const edition of [
    "prince-three-nights-prototype-v2",
    "prince-three-nights-prototype-v3",
    current,
  ]) {
    const list =
      edition === current
        ? routes
        : [
            paths(createPrincePrototype("enumerate", null, edition))[0],
            paths(createPrincePrototype("enumerate", null, edition)).at(-1),
          ];
    for (const [index, route] of list.entries()) {
      let reference = createPrincePrototype("browser-" + index, null, edition);
      const p = await open(seed(reference));
      for (const type of route) {
        await next(p);
        if (
          reference.state.phase === "utterance_preview" &&
          type === "confirm"
        ) {
          const authored =
            "제비야 <img src=x onerror=alert(1)> 눈의 보석을 전해 줄래?";
          await p.locator("#utterance-draft").fill(authored);
          reference = advancePrincePrototype(reference, {
            type: "write",
            revision: reference.state.revision,
            value: authored,
          });
        }
        await p.locator(`[data-action=${type}]`).click();
        reference = advancePrincePrototype(reference, {
          type,
          revision: reference.state.revision,
        });
        assert.deepEqual(activeEntry(await snap(p)).record, reference);
        if (reference.state.eyes === 0 && reference.state.phase !== "reading")
          assert.equal(
            await p.locator("#stage img").count(),
            0,
            "blind scenes never show a city image",
          );
      }
      await p.locator("#stage[data-phase=reading]").waitFor();
      assert.equal(await p.locator("#save-status").innerText(), "");
      proof.routes.push({
        edition,
        index,
        actions: route,
        exactEngineRecord: true,
        blindness: true,
      });
      await p.context().close();
    }
  }
  let rapid = createPrincePrototype("stale-button");
  for (const type of ["request", "ask_stay"])
    rapid = advancePrincePrototype(rapid, {
      type,
      revision: rapid.state.revision,
    });
  const rapidPage = await open(seed(rapid));
  await rapidPage.locator("[data-action=continue]").evaluate((el) => {
    window.princeOldAction = el;
    el.click();
    el.click();
  });
  await rapidPage.locator("#stage[data-phase=delivery_pending]").waitFor();
  assert.equal(activeEntry(await snap(rapidPage)).record.events.length, 3);
  assert(await rapidPage.evaluate(() => !window.princeOldAction.isConnected));
  await rapidPage.context().close();
  let record = createPrincePrototype("writing");
  for (let i = 0; record.state.phase !== "reading" && i < 60; i++) {
    const type = princePrototypeActions(record).find((a) =>
      [
        "request",
        "ask_stay",
        "continue",
        "maintain",
        "confirm",
        "ask_city_report",
        "read_original",
      ].includes(a),
    );
    assert(type);
    record = advancePrincePrototype(record, {
      type,
      revision: record.state.revision,
    });
  }
  assert.equal(record.state.phase, "reading");
  const saved = seed(record),
    p = await open(saved);
  await p.locator("[data-action=reflection]").click();
  const field = p.locator("#reflection-draft"),
    dialog = p.locator("dialog:modal");
  await field.fill("제비의 대답을 다시 읽으니 부탁을 다르게 생각했다.");
  await field.evaluate((el) => {
    window.princeWritingField = el;
    el.focus();
    el.setSelectionRange(2, 5);
  });
  const ime = await p.context().newCDPSession(p);
  await ime.send("Input.imeSetComposition", {
    text: "함",
    selectionStart: 1,
    selectionEnd: 1,
  });
  await p.setViewportSize({ width: 768, height: 1024 });
  assert(
    await field.evaluate(
      (el) => el === window.princeWritingField && document.activeElement === el,
    ),
  );
  await p.keyboard.press("Enter");
  assert.equal(activeEntry(await snap(p)).ui.completed, false);
  await ime.send("Input.insertText", { text: "함께" });
  await ime.detach();
  const reflection =
    "“제비야”라는 부름과 제비의 “하룻밤”을 함께 읽고 생각을 고쳤다.";
  await field.fill(reflection);
  await field.evaluate((el) => el.setSelectionRange(2, 5));
  for (const action of ["writing-next", "writing-previous"]) {
    await dialog.locator(`[data-action=${action}]`).click();
    assert(await field.evaluate((el) => el === window.princeWritingField));
    assert.equal(await field.inputValue(), reflection);
    assert.deepEqual(
      await field.evaluate((el) => [el.selectionStart, el.selectionEnd]),
      [2, 5],
    );
  }
  const quotePage = Array.from({ length: 13 }, (_, i) => i).find(
    (i) => princeSourceQuotes(i).length,
  );
  assert.notEqual(quotePage, undefined);
  await p.keyboard.press("Escape");
  assert(
    await p
      .locator("[data-action=reflection]")
      .evaluate((el) => document.activeElement === el),
  );
  await p.locator("[data-action=contents]").click();
  assert.equal(await p.locator(".contents button").count(), 13);
  await p.locator(`[data-action=page-${quotePage}]`).click();
  await p.locator("[data-action=reflection]").click();
  await field.evaluate((el) => (window.princeWritingField = el));
  await dialog.locator(".evidence-quotes summary").click();
  await dialog.locator("[data-action=mark-evidence]").first().click();
  assert(await p.locator("[data-selected-evidence]").innerText());
  await p.locator("[name=prince-thought-change][value=changed]").check();
  for (const [width, height] of [
    [1180, 820],
    [768, 1024],
    [1366, 620],
    [390, 844],
  ])
    for (const scale of [1, 2]) {
      await p.setViewportSize({ width, height });
      await p.evaluate(
        (v) =>
          document.documentElement.style.setProperty("--read-scale", String(v)),
        scale,
      );
      const m = await dialog.evaluate((d) => ({
        w: innerWidth,
        h: innerHeight,
        x: d.getBoundingClientRect().x,
        right: d.getBoundingClientRect().right,
        bottom: d.getBoundingClientRect().bottom,
        overflow: d.scrollWidth - d.clientWidth,
      }));
      assert(
        m.x >= 0 &&
          m.right <= m.w + 1 &&
          m.bottom <= m.h + 1 &&
          m.overflow <= 1,
        JSON.stringify(m),
      );
      assert.equal(await field.inputValue(), reflection);
      proof.layouts.push({ width, height, scale, ...m });
    }
  await p.setViewportSize({ width: 1180, height: 820 });
  await p.evaluate(() =>
    document.documentElement.style.setProperty("--read-scale", "1"),
  );
  await p.screenshot({ path: out + "/writing.png" });
  await p.evaluate(() => {
    window.princeSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === "iyagi-prince-three-nights-v1") throw Error("quota");
      return window.princeSet.call(this, k, v);
    };
  });
  await field.fill("저장하지 못한 글을 다시 고쳤다.");
  const pendingText = "마지막으로 고친 생각을 그대로 보관한다.";
  await field.fill(pendingText);
  assert(await dialog.locator("[data-action=retry-save]").isVisible());
  const downloadEvent = p.waitForEvent("download");
  await dialog.locator("[data-action=download-unsaved]").click();
  const d = await downloadEvent;
  assert((await readFile(await d.path(), "utf8")).includes(pendingText));
  await p.evaluate(() => (Storage.prototype.setItem = window.princeSet));
  await dialog.locator("[data-action=retry-save]").click();
  assert.equal(await field.inputValue(), pendingText);
  assert(await field.evaluate((el) => el === window.princeWritingField));
  assert.equal(await dialog.locator("#save-status").innerText(), "");
  await dialog.locator("[data-action=finish]").click();
  await p.locator(".result").waitFor();
  assert((await p.locator(".result").innerText()).includes(pendingText));
  const parent = structuredClone(activeEntry(await snap(p)));
  await p.locator("[data-action=retry-night]").click();
  await p.locator("#stage[data-phase=n2_context]").waitFor();
  assert.deepEqual((await snap(p)).attempts[0], parent);
  await p.locator("#records").click();
  await p.locator("[data-action=record-0]").click();
  assert((await p.locator(".result").innerText()).includes(pendingText));
  const beforeSynopsis = await p.evaluate((k) => localStorage.getItem(k), key);
  await p.locator("#synopsis").click();
  await p.locator("#work-synopsis:modal .synopsis-scope").waitFor();
  assert(await p.locator("#work-synopsis .work-reading-route").count());
  await p.keyboard.press("Escape");
  assert(
    await p
      .locator("#synopsis")
      .evaluate((el) => document.activeElement === el),
  );
  assert.equal(
    await p.evaluate((k) => localStorage.getItem(k), key),
    beforeSynopsis,
  );
  await p.locator('.top a[href="../index.html#records"]').click();
  await p.locator('a[href*="prince-three-nights/index.html#records"]').click();
  await p.locator("#records-dialog:modal").waitFor();
  await p.locator("#records-dialog [data-action=record-0]").click();
  assert((await p.locator(".result").innerText()).includes(pendingText));
  await p.locator("#records").click();
  await p.locator("#records-dialog [data-action=delete-records]").click();
  assert.equal(await p.locator("dialog:modal").count(), 2);
  assert(
    await p
      .locator("[data-action=cancel-delete]")
      .evaluate((el) => document.activeElement === el),
  );
  const before = await p.evaluate((k) => localStorage.getItem(k), key);
  await p.locator("[data-action=cancel-delete]").click();
  assert.equal(await p.evaluate((k) => localStorage.getItem(k), key), before);
  assert(
    await p
      .locator("#records-dialog [data-action=delete-records]")
      .evaluate((el) => document.activeElement === el),
  );
  await p.locator("#records-dialog [data-action=delete-records]").click();
  await p.locator("[data-action=confirm-delete]").click();
  assert.equal(await p.evaluate((k) => localStorage.getItem(k), key), null);
  assert(
    await p
      .locator("#stage [data-action=new]")
      .evaluate((el) => document.activeElement === el),
  );
  await p.reload();
  await p.locator("#records-dialog:modal").waitFor();
  assert.equal(await p.evaluate((k) => localStorage.getItem(k), key), null);
  await p.locator("#records-dialog [data-action=new]").click();
  await p.locator("#stage[data-phase=entry_reading]").waitFor();
  assert(activeEntry(await snap(p)).ui.entryReading);
  await p.context().close();
  proof.checks.push({
    synopsisJSXAndFocus: true,
    staleDetachedActionNoAdvance: true,
    mainRecordsRoundTrip: true,
    continuousWritingDOM: true,
    sourcePagingCursor: true,
    realCDPCompositionAndRotation: true,
    compositionEnterNoFinish: true,
    evidenceAndThoughtChoice: true,
    measuredLayouts: proof.layouts.length,
    unsavedDownloadAndRetry: true,
    newestText: true,
    retryParentUnchanged: true,
    nestedNativeDeleteCancelAndFocus: true,
    deleteAndExplicitReloadSemantics: true,
  });
  assert.deepEqual(proof.errors, []);
  proof.passed = true;
} catch (e) {
  proof.failure = e.stack;
  if (page && !page.isClosed())
    await page.screenshot({ path: out + "/failure.png", fullPage: true });
  console.error(e);
  process.exitCode = 1;
} finally {
  await writeFile(out + "/evidence.json", JSON.stringify(proof, null, 2));
  await browser.close();
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
}
if (proof.passed)
  console.log(
    `React prince: ${proof.routes.length} current/archived UI routes, writing/cursor/IME/failure/records and ${proof.layouts.length} layouts: pass`,
  );
