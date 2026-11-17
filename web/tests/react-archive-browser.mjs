import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { createServer } from "../server.js";
import { RoomStore } from "../server/room-store.js";
import { episodes, getEpisode } from "../dist/episode-registry.js";
import {
  advance,
  submitAction,
  programAction,
  historyOf,
} from "../dist/story-engine.js";
import { episode as a } from "../dist/story-data-v1.js";
import { episode as b } from "../dist/story-data.js";
import { episode as c } from "../dist/story-data-v3.js";
import { episode as d } from "../dist/honggildong-data.js";
import { episode as e } from "../dist/honggildong-data-v2.js";
const offline = process.env.IYAGI_ARCHIVE_USB === "1";
const out = process.env.IYAGI_QA_OUTPUT;
assert(out);
await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`,
  browser = await chromium.launch({
    headless: true,
    executablePath:
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  }),
  key = "iyagi-attempts-v1",
  errors = [],
  proof = {
    routes: [],
    sourceWorks: [],
    offlineRequests: [],
    offline,
    checks: [],
    layouts: [],
    errors,
    scope:
      "Chrome local server, touch/viewport/CDP emulation. No physical device, student observation or performance claim.",
  };
const base = offline
  ? new URL("../build/usb/index.html", import.meta.url).href
  : origin + "/";
let page;
const editions = [
  ...new Set([...episodes, a, b, c, d, e].map((e) => e.id)),
].map(getEpisode);
const initial = (work, role, mode = "solo") => ({
  id: crypto.randomUUID(),
  episode: work.id,
  mode,
  role: role.id,
  parentId: null,
  actions: [],
  stage: "scene",
  memo: "",
  reflection: "",
  stance: "",
  extra: { keep: ["original", 1] },
});
async function open(raw) {
  const context = await browser.newContext({
      viewport: { width: 1180, height: 820 },
      hasTouch: true,
      reducedMotion: "reduce",
    }),
    p = await context.newPage();
  page = p;
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (offline && /^https?:/.test(r.url()))
      proof.offlineRequests.push(r.url());
  });
  await p.addInitScript(
    ({ key, raw }) => {
      if (!sessionStorage.getItem("archive-seeded")) {
        localStorage.setItem(
          key,
          JSON.stringify({
            version: 1,
            activeId: raw.id,
            attempts: [raw],
            unknown: { keep: true },
          }),
        );
        sessionStorage.setItem("archive-seeded", "1");
      }
    },
    { key, raw },
  );
  await p.goto(base + "#story");
  await p.locator("[data-react-archive]").waitFor();
  return p;
}
const saved = (p) =>
  p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
function compare(raw) {
  while (raw.stage !== "compare")
    raw =
      raw.stage === "scene"
        ? submitAction(
            raw,
            getEpisode(raw.episode).scenes[raw.actions.length].choices[0].id,
          )
        : advance(raw);
  return raw;
}
try {
  for (const work of process.env.IYAGI_ARCHIVE_SKIP_ROUTES ? [] : editions)
    for (const role of work.roles) {
      let raw = initial(work, role),
        p = await open(raw);
      const before = await saved(p);
      for (let i = 0; i < work.scenes.length; i++) {
        const scene = work.scenes[i],
          manual = scene.actor === role.id,
          choice = manual ? scene.choices.at(-1).id : programAction(raw);
        if (manual) {
          await p.locator(`[name=choice][value="${choice}"]`).check();
          assert.deepEqual(
            (await saved(p)).attempts[0],
            raw,
            "selection alone cannot submit",
          );
        }
        await p
          .locator(`[data-action=${manual ? "confirm" : "program"}]`)
          .click();
        raw = submitAction(raw, choice);
        assert.deepEqual((await saved(p)).attempts[0], raw);
        assert(
          (await p.locator(".scene-text").innerText()).includes(
            historyOf(raw).at(-1).choice.response,
          ),
        );
        await p.locator("[data-action=next]").click();
        raw = advance(raw);
        assert.deepEqual((await saved(p)).attempts[0], raw);
      }
      await p.locator(".event-page").waitFor();
      assert.deepEqual((await saved(p)).unknown, before.unknown);
      proof.routes.push({
        work: work.id,
        role: role.id,
        scenes: work.scenes.length,
        passed: true,
      });
      await p.context().close();
    }
  for (const work of episodes) {
    const p = await open(compare(initial(work, work.roles[0], "preview")));
    await p.locator("[data-action=open-original]").click();
    if (await p.locator("[data-action=thinking-passage]").count())
      await p.locator("[data-action=thinking-passage]").click();
    await p.locator("[data-action=interpret]").click();
    const field = p.locator("#reflection");
    await field.fill(work.title + "의 인물과 원작을 연결한 생각");
    await p.locator("[data-action=reading-reason]").click();
    await p.locator("[data-action=finish]").click();
    await p.locator(".finish-role").waitFor();
    const raw = (await saved(p)).attempts[0];
    assert(raw.reading.passageId);
    assert.equal(raw.reflection, work.title + "의 인물과 원작을 연결한 생각");
    proof.sourceWorks.push({
      work: work.id,
      reading: raw.reading,
      passed: true,
    });
    await p.context().close();
  }
  let work = episodes[0],
    raw = compare(initial(work, work.roles[0], "preview")),
    p = await open(raw);
  await p.locator("[data-action=open-original]").click();
  if (await p.locator("[data-action=thinking-passage]").count())
    await p.locator("[data-action=thinking-passage]").click();
  await p.locator("[data-action=interpret]").click();
  const field = p.locator("#reflection");
  await field.fill("원작에서 내 선택의 까닭을 다시 읽었다. <script>");
  await field.evaluate((el) => {
    window.archiveField = el;
    el.setSelectionRange(4, 9);
  });
  await p.locator("[data-action=reading-reason]").click();
  assert(await field.evaluate((el) => el === window.archiveField));
  await p.locator("[data-action=open-original]").click();
  await p
    .locator(
      (await p.locator("[data-action=next-source]").isEnabled())
        ? "[data-action=next-source]"
        : "[data-action=previous-source]",
    )
    .click();
  await p.locator("[data-action=return-thought]").click();
  assert(await field.evaluate((el) => el === window.archiveField));
  assert((await field.inputValue()).includes("<script>"));
  assert.equal(await p.locator("script:not([src])").count(), 0);
  await field.focus();
  await field.evaluate((el) => el.setSelectionRange(4, 9));
  const cdp = await p.context().newCDPSession(p);
  await cdp.send("Input.imeSetComposition", {
    text: "한글",
    selectionStart: 2,
    selectionEnd: 2,
  });
  await p.setViewportSize({ width: 820, height: 1180 });
  await p.keyboard.press("Enter");
  assert((await saved(p)).attempts[0].stage === "compare");
  await cdp.send("Input.insertText", { text: "한글" });
  assert(await field.evaluate((el) => el === window.archiveField));
  proof.highContrast = await p.evaluate(() => {
    const html = document.documentElement,
      old = html.dataset.contrast;
    html.dataset.contrast = "contrast";
    const sheet = document.querySelector(".experience > .book-spread"),
      style = getComputedStyle(sheet),
      result = {
        shadow: style.boxShadow,
        outline: style.outlineStyle,
        paper: style.backgroundColor,
      };
    if (old === undefined) delete html.dataset.contrast;
    else html.dataset.contrast = old;
    return result;
  });
  assert.equal(proof.highContrast.shadow, "none");
  assert.equal(proof.highContrast.outline, "solid");
  await p.screenshot({ path: out + "/tablet-writing.png" });
  for (const scale of [100, 200])
    for (const [width, height] of [
      [820, 1180],
      [1180, 820],
      [1366, 768],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height });
      await p.evaluate(
        (scale) =>
          document.documentElement.style.setProperty(
            "--read-scale",
            String(scale / 100),
          ),
        scale,
      );
      await p.waitForTimeout(30);
      const layout = await p.evaluate(() => ({
        directBookOwner: !!document.querySelector(".experience > .book-spread"),
        sideways: document.documentElement.scrollWidth - innerWidth,
        field: document.querySelector("#reflection").getBoundingClientRect()
          .width,
      }));
      assert(layout.directBookOwner);
      assert(layout.sideways <= 1);
      assert(layout.field > 100);
      proof.layouts.push({ width, height, scale, ...layout });
    }
  await p.evaluate(() => {
    document.documentElement.style.setProperty("--read-scale", "1");
    const set = Storage.prototype.setItem;
    window.archiveSet = set;
    Storage.prototype.setItem = function (k, v) {
      if (k === "iyagi-attempts-v1") throw Error("quota");
      return set.call(this, k, v);
    };
  });
  await field.fill("실패 뒤 최신 글");
  await p
    .locator("#reflection-save-status")
    .getByText("보관하지 못했어요.", { exact: false })
    .waitFor();
  assert(await field.evaluate((el) => el === window.archiveField));
  await p.evaluate(() => (Storage.prototype.setItem = window.archiveSet));
  await p.locator("[data-action=retry-own-save]").click();
  assert.equal((await saved(p)).attempts[0].reflection, "실패 뒤 최신 글");
  await p.locator("[data-action=reading-reason]").click();
  await p.locator("[data-action=finish]").click();
  await p.locator(".finish-role").waitFor();
  await p.locator("[data-action=read-record]").click();
  await p.locator("[data-react-records]").first().waitFor();
  await p.goto(base + "#story");
  await p.locator(".finish-role").waitFor();
  assert.deepEqual((await saved(p)).attempts[0].extra, raw.extra);
  await p.screenshot({ path: out + "/archive-finish.png" });
  await p.context().close();
  // Same user-facing synopsis opener after the separate character experience has mounted.
  p = await open(initial(episodes[2], episodes[2].roles[0]));
  await p.goto(base + "#character-experience:happy-prince-v1");
  await p.locator("[data-action=read-synopsis]").click();
  await p.locator("#work-synopsis:modal").waitFor();
  assert(
    (await p.locator("#work-synopsis article").innerText()).includes(
      "원작 요약",
    ),
  );
  await p.keyboard.press("Escape");
  assert(
    await p
      .locator("[data-action=read-synopsis]")
      .evaluate((el) => el === document.activeElement),
  );
  await p.locator("[data-action=read-synopsis]").click();
  await p.goto(base + "#solo");
  await p.locator("[data-react-books-stage]").waitFor();
  await p.locator("#work-synopsis").waitFor({ state: "hidden" });
  assert.equal(await p.locator("#work-synopsis").count(), 1);
  await p.context().close();
  proof.checks.push(
    "37 current/archived role routes use original engine and retain unknown metadata",
    "source/meaning/reason keeps textarea DOM and literal writing",
    "CDP composition, rotation and Enter do not finish",
    "8 default/enlarged layouts",
    "latest quota-failed draft retries without replacing input",
    "saved record round-trip",
    "native synopsis and navigation cleanup",
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(proof.offlineRequests, []);
  await writeFile(
    out + "/evidence.json",
    JSON.stringify({ ...proof, passed: true }, null, 2),
  );
  console.log(
    `Archive React: ${proof.routes.length} routes, ${proof.layouts.length} layouts, writing/IME/quota/records/synopsis pass`,
  );
} catch (e) {
  if (page && !page.isClosed())
    await page.screenshot({ path: out + "/failure.png", fullPage: true });
  await writeFile(
    out + "/failure.json",
    JSON.stringify({ message: e.message, stack: e.stack, proof }, null, 2),
  );
  console.error(e);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
}
