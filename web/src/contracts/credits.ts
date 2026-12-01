import { episodes } from "../../dist/episode-registry.js";
import { ensembleReadings } from "../../dist/ensemble-readings.js";
import { fullStories } from "../../dist/full-story.js";
import { perspectiveReadings } from "../../dist/role-paths.js";
import { mediaCredits } from "../../dist/asset-credits-data.js";
import {
  commonMusic,
  landingMusic,
  workMusic,
} from "../../dist/music-registry.js";
import { array, object, text, workId } from "./common.ts";
const readingCredits: Record<string, string> = {
  "palace-draft-v4": "필사본을 읽어 현대 표기로 옮김 · 프로그램 제작진",
  "honggildong-v3": "경판본을 현대 표기로 옮김 · 프로그램 제작진",
  "happy-prince-v1": "영어 원문을 한국어로 옮김 · 프로그램 제작진",
  "everlasting-shirt-v1": "전사본의 옛 표기를 오늘날 표기로 옮김 · 프로그램 제작진",
  "emperor-clothes-v1": "덴마크어 원문을 한국어로 옮김 · 프로그램 제작진",
};
const optional = (value: unknown) => (value == null ? "" : text(value));
function media(value: unknown) {
  const m = object(value);
  return {
    label: text(m.label),
    tool: text(m.tool),
    model: optional(m.model),
    license: optional(m.license),
    files: m.files == null ? [] : array(m.files, text),
  };
}
function track(value: unknown) {
  const t = object(value);
  return {
    title: text(t.title),
    artist: text(t.artist),
    sourcePage: text(t.sourcePage),
    license: text(t.license),
    licenseUrl: text(t.licenseUrl),
    modification: text(t.modification),
    attribution: text(t.attribution),
  };
}
function passageCredit(value: unknown) {
  const passage = object(value);
  const title = text(passage.title);
  const location = text(passage.location ?? passage.source);
  // Correct the reference here so older rooms retain their published manuscript digests.
  return { title, location: location === "The Happy Prince · 보관 전사838~849행"
    ? "The Happy Prince · 보관 전사 831~841행" : location };
}
export function creditsModel() {
  const m = object(mediaCredits);
  return {
    works: array(episodes, (value) => {
      const e = object(value),
        id = workId(e.id),
        s = object(e.source);
      const citations = [
        ...array(ensembleReadings(id), passageCredit),
        ...array(e.passages, passageCredit),
        ...array(e.roles, role => array(perspectiveReadings(id, text(object(role).id)), passageCredit)).flat(),
      ];
      return {
        title: text(e.title),
        readingCredit: readingCredits[id],
        fullStoryCredit: fullStories[id].source,
        passages: Array.from(new Map(citations.filter(p => p.location).map(p => [JSON.stringify(p), p])).values()),
        source: {
          url: text(s.url),
          title: text(s.title),
          edition: text(s.edition),
          provider: text(s.provider),
          license: text(s.license),
          licenseUrl: text(s.licenseUrl),
        },
      };
    }),
    illustrations: [
      ...array(m.landing, media),
      ...array(m.illustrations, media),
    ],
    materials: array(m.materials, media),
    fonts: array(m.fonts, (value) => {
      const f = object(value);
      return { name: text(f.name), url: text(f.url), license: text(f.license) };
    }),
    music: [landingMusic, commonMusic, ...Object.values(workMusic)].map(track),
  };
}
export type Media = ReturnType<typeof media>;
