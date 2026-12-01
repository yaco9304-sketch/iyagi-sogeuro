import test from "node:test";
import assert from "node:assert/strict";
import { creditsModel } from "../src/contracts/credits.ts";
import { episodes } from "../dist/episode-registry.js";
import { mediaCredits } from "../dist/asset-credits-data.js";
import {
  commonMusic,
  landingMusic,
  workMusic,
} from "../dist/music-registry.js";
test("published source model preserves every displayed edition, media record, font and complete music attribution", () => {
  const c = creditsModel();
  assert.deepEqual(
    c.works.map(({ title, source }) => ({ title, source })),
    episodes.map((e) => ({
      title: e.title,
      source: {
        url: e.source.url,
        title: e.source.title,
        edition: e.source.edition,
        provider: e.source.provider,
        license: e.source.license,
        licenseUrl: e.source.licenseUrl,
      },
    })),
  );
  assert.equal(c.works.length, 5);
  assert(c.works.every(work => work.passages.length > 0));
  const prince = c.works.find(work => work.title === "행복한 왕자");
  assert(prince.passages.some(p => p.title === "떠나라는 말과 머무르겠다는 말" && p.location.endsWith("831~841행")));
  assert(c.works.every(work => work.readingCredit.includes("프로그램 제작진")));
  assert.match(c.works.find(work => work.title === "행복한 왕자").readingCredit, /영어 원문/);
  assert.match(c.works.find(work => work.title === "벌거벗은 임금님").readingCredit, /덴마크어 원문/);
  for (const [group, raw] of [
    [c.illustrations, [...mediaCredits.landing, ...mediaCredits.illustrations]],
    [c.materials, mediaCredits.materials],
  ]) {
    assert.equal(group.length, raw.length);
    group.forEach((item, i) =>
      assert.deepEqual(item, {
        label: raw[i].label,
        tool: raw[i].tool,
        model: raw[i].model ?? "",
        license: raw[i].license ?? "",
        files: raw[i].files ?? [],
      }),
    );
  }
  assert.deepEqual(
    c.fonts,
    mediaCredits.fonts.map((f) => ({
      name: f.name,
      url: f.url,
      license: f.license,
    })),
  );
  assert.deepEqual(
    c.music,
    [landingMusic, commonMusic, ...Object.values(workMusic)].map((t) => ({
      title: t.title,
      artist: t.artist,
      sourcePage: t.sourcePage,
      license: t.license,
      licenseUrl: t.licenseUrl,
      modification: t.modification,
      attribution: t.attribution,
    })),
  );
});
