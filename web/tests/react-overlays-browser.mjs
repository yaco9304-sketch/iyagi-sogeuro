import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { createServer } from "../server.js";
import { RoomStore } from "../server/room-store.js";
import { creditsModel } from "../src/contracts/credits.ts";
import { experienceFixture, recordTargets } from "./record-fixtures.mjs";
import { experienceStorageKey } from "../dist/experience-records.js";
const offline = process.env.IYAGI_OVERLAYS_USB === "1";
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
  report = {
    credits: {},
    perspectives: [],
    teacher: [],
    errors: [],
    layouts: [],
    offline,
    network: [],
    scope:
      "Local Chrome native dialogs, viewport/touch emulation. No physical device, learner study or external review.",
  };
const base = offline
  ? new URL("../build/usb/index.html", import.meta.url).href
  : origin + "/";
let page;
async function open() {
  const context = await browser.newContext({
      viewport: { width: 1024, height: 768 },
      hasTouch: true,
      reducedMotion: "reduce",
    }),
    p = await context.newPage();
  page = p;
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => report.errors.push(e.message));
  p.on("request", (r) => {
    if (offline && /^https?:/.test(r.url())) report.network.push(r.url());
  });
  p.on("console", (m) => {
    if (
      m.type() === "error" &&
      /unmount|while rendering|unique.*key/i.test(m.text())
    )
      report.errors.push(m.text());
  });
  return p;
}
async function measure(p, selector, kind) {
  for (const scale of [1, 2])
    for (const [width, height] of [
      [820, 1180],
      [1180, 820],
      [1366, 620],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height });
      await p.evaluate(
        (scale) =>
          document.documentElement.style.setProperty(
            "--read-scale",
            String(scale),
          ),
        scale,
      );
      const g = await p.locator(selector).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          readScale: Number.parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue(
              "--read-scale",
            ),
          ),
          horizontal: el.scrollWidth - el.clientWidth,
          document: document.documentElement.scrollWidth - innerWidth,
        };
      });
      assert(
        g.left >= -1 &&
          g.top >= -1 &&
          g.right <= width + 1 &&
          g.bottom <= height + 1,
        JSON.stringify({ kind, width, height, scale, g }),
      );
      assert(Math.abs(g.readScale - scale) < 0.01);
      assert(
        g.horizontal <= 1 && g.document <= 1,
        JSON.stringify({ kind, width, height, scale, g }),
      );
      report.layouts.push({ kind, width, height, scale, ...g });
    }
  await p.setViewportSize({ width: 1024, height: 768 });
  await p.evaluate(() =>
    document.documentElement.style.setProperty("--read-scale", "1"),
  );
}
try {
  let p = await open();
  await p.goto(base);
  assert.equal(await p.locator("#all-sources, [data-dialog=sources-dialog]").count(), 0);
  await p.goto(new URL("teacher-guide.html", base).href);
  await p.getByRole("link", { name: "작품별 원작 위치와 전체 출처" }).click();
  await p
    .locator("#all-sources > details")
    .first()
    .waitFor({ state: "attached" });
  const content = await p.locator("#all-sources").textContent(),
    c = creditsModel();
  for (const w of c.works)
    for (const value of [
      w.title,
      w.source.title,
      w.source.edition,
      w.source.provider,
      w.readingCredit,
      w.fullStoryCredit,
      ...w.passages.flatMap(p => [p.title, p.location]),
      w.source.license,
    ])
      assert(content.includes(value));
  for (const m of [...c.illustrations, ...c.materials])
    for (const value of [m.label, m.tool, m.model, m.license, ...m.files])
      assert(content.includes(value));
  for (const f of c.fonts)
    assert(content.includes(f.name) && content.includes(f.license));
  for (const m of c.music)
    for (const value of [
      m.title,
      m.artist,
      m.license,
      m.modification,
      m.attribution,
    ])
      assert(content.includes(value));
  assert.equal(await p.locator("#all-sources [data-reading-credit]").count(), 5);
  assert(content.includes("Veo 3.1 - Lite") && content.includes("swallow-question-ruby-v2.mp4"));
  assert(!/Inherits source status|Undeployed review evidence|개별 실행 로그 미제공/.test(content));
  const links = await p.locator("#all-sources a").evaluateAll((els) =>
    els.map((e) => ({
      url: e.getAttribute("href"),
      rel: e.rel,
      target: e.target,
    })),
  );
  assert.deepEqual(
    links.map((l) => l.url),
    [
      ...c.works.flatMap((w) => [w.source.url, w.source.licenseUrl]),
      ...c.fonts.map((f) => f.url),
      ...c.music.flatMap((m) => [m.sourcePage, m.licenseUrl]),
      "https://opengameart.org/content/10-book-page-flips",
      "https://kenney.nl/assets/interface-sounds",
    ],
  );
  assert(
    links.every(
      (l) => l.rel === "noopener noreferrer" && l.target === "_blank",
    ),
  );
  for (const width of [390, 1180]) {
    await p.setViewportSize({ width, height: 844 });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }
  await p.getByRole("link", { name: "교사용 안내로" }).click();
  assert(p.url().endsWith("/teacher-guide.html"));
  report.credits = {
    passed: true,
    works: c.works.length,
    media: c.illustrations.length + c.materials.length,
    fonts: c.fonts.length,
    music: c.music.length,
    links: links.length,
  };
  await p.context().close();
  for (const [work, role] of recordTargets) {
    const record = experienceFixture(work, role, "active");
    p = await open();
    await p.addInitScript(
      ({ key, record, work }) =>
        localStorage.setItem(
          key,
          JSON.stringify({
            version: 1,
            records: [record],
            active: { [record.work]: record.id },
          }),
        ),
      { key: experienceStorageKey, record, work },
    );
    await p.goto(
      base +
        (role === "rabbit"
          ? "#tokki-experience"
          : `#character-experience:${work}`),
    );
    await p.locator("[data-record-action=resume]").click();
    if (await p.locator("[data-reflection=next]").isVisible())
      await p.locator("[data-reflection=next]").click();
    await p.locator("[data-reflection=write]").click();
    await p
      .locator("dialog:modal [data-record-action=finish-activity]")
      .click();
    await p.locator(".perspective-after > summary").click();
    const buttons = p.locator(
        ".perspective-after [data-action=perspective-reading]",
      ),
      count = await buttons.count();
    assert(count);
    const before = await p.evaluate(
      (k) => localStorage.getItem(k),
      experienceStorageKey,
    );
    for (let i = 0; i < count; i++) {
      const trigger = buttons.nth(i),
        roleId = await trigger.getAttribute("data-role");
      await trigger.click();
      const dialog = p.locator(".perspective-reader:modal");
      await dialog.waitFor();
      assert((await dialog.locator("article").innerText()).trim());
      assert((await dialog.locator("h2").innerText()).trim());
      if (i === 0) await measure(p, ".perspective-reader:modal", work);
      let turns = 0;
      while (await dialog.locator("[data-perspective=next]").isEnabled()) {
        await dialog.locator("[data-perspective=next]").click();
        turns++;
        assert(turns < 100);
      }
      const last = await dialog.locator("footer > p").innerText();
      await p.keyboard.press("Escape");
      assert(await trigger.evaluate((el) => document.activeElement === el));
      await trigger.click();
      assert.equal(
        await p.locator(".perspective-reader:modal footer > p").innerText(),
        last,
      );
      await p.keyboard.press("Escape");
      assert.equal(
        await p.evaluate((k) => localStorage.getItem(k), experienceStorageKey),
        before,
      );
      report.perspectives.push({
        work,
        role: roleId,
        pages: turns + 1,
        positionRetained: true,
        recordUnchanged: true,
      });
    }
    await buttons.first().click();
    const handle = await p.locator(".perspective-reader:modal").elementHandle();
    await p.goto(base + "#solo");
    await p.locator("[data-react-books-stage]").waitFor();
    assert.equal(await handle.evaluate((el) => el.isConnected), false);
    await p.context().close();
  }
  if (offline) {
    p = await open();
    await p.goto(base);
    const trigger = p.getByRole("button", { name: "메뉴 모음", exact: true });
    await trigger.click();
    await p.locator("#teacher-dialog [data-teacher-offline]").waitFor();
    assert.equal(await p.locator("#teacher-dialog .teacher-mode").count(), 0);
    await p
      .getByRole("button", { name: "메뉴 모음 닫기", exact: true })
      .click();
    assert(await trigger.evaluate((el) => el === document.activeElement));
    await p.context().close();
    report.teacher.push({ offlinePanel: true, noHTTP: true });
  } else {
    p = await open();
    let failure = true,
      loads = 0;
    await p.route("**/react/teacher-workspace.js", async (route) => {
      loads++;
      if (failure) {
        failure = false;
        await route.abort("failed");
      } else await route.continue();
    });
    await p.goto(base);
    const launch = p.getByRole("button", { name: "메뉴 모음", exact: true });
    await launch.click();
    await p
      .locator("#teacher-dialog .teacher-error")
      .getByText("메뉴를 불러오지 못했어요.", { exact: false })
      .waitFor();
    await p
      .getByRole("button", { name: "메뉴 모음 닫기", exact: true })
      .click();
    await launch.click();
    await p.locator("#teacher-dialog .teacher-home").waitFor();
    assert.equal(await p.locator("#teacher-dialog .teacher-home").count(), 1);
    report.teacher.push({ coldFailureRetry: true, loads });
    await p
      .getByRole("button", { name: "메뉴 모음 닫기", exact: true })
      .click();
    assert(await launch.evaluate((el) => document.activeElement === el));
    await p.context().close();
    p = await open();
    let release,
      seen = false;
    const gate = new Promise((r) => {
      release = r;
    });
    await p.route("**/react/teacher-workspace.js", async (route) => {
      seen = true;
      await gate;
      try {
        await route.continue();
      } catch {}
    });
    await p.goto(base);
    await p.getByRole("button", { name: "메뉴 모음", exact: true }).click();
    await p.waitForFunction(
      () => document.querySelector("#teacher-dialog")?.open,
    );
    for (let i = 0; i < 100 && !seen; i++) await p.waitForTimeout(10);
    assert(seen);
    await p
      .getByRole("button", { name: "메뉴 모음 닫기", exact: true })
      .click();
    release();
    await p.waitForTimeout(150);
    assert.equal(await p.locator("#teacher-dialog .teacher-home").count(), 0);
    await p.getByRole("button", { name: "메뉴 모음", exact: true }).click();
    await p.locator("#teacher-dialog .teacher-home").waitFor();
    assert.equal(await p.locator("#teacher-dialog .teacher-home").count(), 1);
    report.teacher.push({
      lateImportAfterCloseNoMount: true,
      reopenWorks: true,
    });
    await p.screenshot({ path: out + "/teacher-panel.png" });
    await p.context().close();
  }
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.network, []);
  await writeFile(
    out + "/evidence.json",
    JSON.stringify({ ...report, passed: true }, null, 2),
  );
  console.log(
    JSON.stringify({
      passed: true,
      credits: report.credits,
      perspectiveRoles: report.perspectives.length,
      teacher: report.teacher,
    }),
  );
} catch (e) {
  if (page && !page.isClosed())
    await page.screenshot({ path: out + "/failure.png", fullPage: true });
  await writeFile(
    out + "/failure.json",
    JSON.stringify({ message: e.message, stack: e.stack, report }, null, 2),
  );
  console.error(e);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
}
