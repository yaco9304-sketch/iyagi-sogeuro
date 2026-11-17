import { episodes } from "../../dist/episode-registry.js";
import { mediaCredits } from "../../dist/asset-credits-data.js";
import {
  commonMusic,
  landingMusic,
  workMusic,
} from "../../dist/music-registry.js";
import { array, object, text } from "./common.ts";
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
export function creditsModel() {
  const m = object(mediaCredits);
  return {
    works: array(episodes, (value) => {
      const e = object(value),
        s = object(e.source);
      return {
        title: text(e.title),
        source: {
          url: text(s.url),
          title: text(s.title),
          edition: text(s.edition),
          provider: text(s.provider),
          license: text(s.license),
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
