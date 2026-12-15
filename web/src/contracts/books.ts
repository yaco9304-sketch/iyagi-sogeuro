import { ensembleWorks } from '../../dist/ensemble-content.js';
import { episodes } from '../../dist/episode-registry.js';
import { rolePaths, perspectiveReadings } from '../../dist/role-paths.js';
import { soloRoleBriefing } from '../../dist/solo-role-briefing.js';
import { connectedEntry } from '../../dist/connected-entry.js';
import { roleActivityInfo } from '../../dist/role-activity-info.js';
import { workIntroductions } from '../../dist/work-introduction-data.js';
import { workReadingRoutes } from '../../dist/work-reading-route.js';
import { editorialData } from '../../dist/editorial-copy.js';
import { bindings, entryArt } from '../../dist/book-binding-data.js';
import { array, object, text, workId } from './common.ts';
import { briefing } from './ensemble.ts';

function perspective(value: unknown) {
  return array(value, item => {
    const r = object(item), pages = array(r.pages, blocks => array(blocks, item => {
      const b = object(item); return { text: text(b.text), speaker: b.speaker == null ? null : text(b.speaker) };
    }));
    return { title: text(r.title), context: r.context == null ? '' : text(r.context), time: r.time == null ? '작품 속 대목' : text(r.time), readingLabel: r.readingLabel == null ? '현대어 옮김' : text(r.readingLabel), location: text(r.location), question: text(r.question), pages };
  });
}
function book(value: unknown) {
  const e = object(value), id = workId(e.id), plan = object(object(rolePaths)[id]), intro = object(object(workIntroductions)[id]), route = object(object(workReadingRoutes)[id]);
  const main = text(plan.main), contrast = array(plan.contrast, text), reading = array(plan.reading, text);
  return {
    id, title: text(e.title), presentation: text(e.presentation), binding: text(object(bindings)[id]), art: text(object(entryArt)[id]),
    roles: array(e.roles, value => {
      const r = object(value), roleId = text(r.id), situation = object(roleActivityInfo(id, roleId)).situation;
      return { id: roleId, name: text(r.name), connected: array(object(object(ensembleWorks)[id]).roles, text).includes(text(r.name)), situation: text(situation ?? r.situation), activity: roleId === main || contrast.includes(roleId), reading: reading.includes(roleId), briefing: briefing(editorialData(soloRoleBriefing(id, roleId))), connectedBriefing: briefing(editorialData(connectedEntry(id, roleId)?.briefing)), passages: perspective(editorialData(perspectiveReadings(id, roleId))) };
    }),
    intro: { title: text(intro.title), hook: array(intro.intro, text), art: text(intro.art), scope: text(intro.scope), source: text(intro.source), parts: array(intro.parts, value => { const p = object(value); return { title: text(p.title), text: text(p.text) }; }) },
    route: { next: text(route.next), book: text(route.book), bookNote: text(route.bookNote), sourceNote: text(route.sourceNote), url: text(route.url), sourceLabel: text(route.sourceLabel) },
  };
}
export const books = array(episodes, book);
export type Book = ReturnType<typeof book>;
export type Role = Book['roles'][number];
export type BookConfig = {
  work: string; role: string;
  parent: { id: string; name: string } | null;
  resume: { id: string; title: string; kind: 'record' | 'resume' } | null;
};
export type BookStartMode = 'story' | 'scene' | 'play';
export type BookActions = { select(work: string, role: string): void; start(work: string, role: string, mode: BookStartMode, replayOf?: string): void; resume(kind: 'record' | 'resume', id: string): void; cancelRetry(): void };
