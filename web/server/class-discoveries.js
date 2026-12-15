import { ensembleFor, isEnsemble } from '../dist/ensemble-content.js';
import { ensembleEnding } from '../dist/ensemble-engine.js';
import { dialogueDefinitionFor, replayDialogue } from '../dist/dialogue-activity.js';
import { readFileSync } from 'node:fs';
import { isReadingActivity } from '../dist/reading-activity.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { roleFor } from '../dist/episode-registry.js';
import { isTestPlayer } from './teacher-test.js';

const manuscript = JSON.parse(readFileSync(new URL('../dist/literary-reader-data.json', import.meta.url),'utf8'));
const readingPaths = manuscript.paths.map(path => ({
  id:path.id,
  title:manuscript.decisions.map(d => d.options.find(o => o.id === path.choices[d.id]).label).join(' → '),
}));

// The map is returned only in the teacher's classroom snapshot.
export function classDiscoveries(classroom, rooms) {
  const ensemble = ensembleFor(classroom);
  const dialogue = dialogueDefinitionFor(rooms.find(r => dialogueDefinitionFor(r)) || classroom);
  const reading = isReadingActivity(classroom);
  const primary = ensemble?.endings || (dialogue && Object.entries(dialogue.work.endings).map(([id,e]) => ({id,title:e.title})));
  const catalog = primary || (reading ? readingPaths : !ensemble && choiceScene(classroom.episode,classroom.role)?.choices.map(c=>({id:c.id,title:c.label})));
  if (!catalog?.length) return null;
  const ends = new Map(), roles = new Set();
  const roleName = roleFor(classroom.episode,classroom.role)?.name;
  for (const room of rooms) {
    const people = new Set(room.players.filter(p => !isTestPlayer(p)).map(p => p.id));
    if (isEnsemble(room)) {
      for (const world of room.worlds || []) {
        if (!world.members.some(id => people.has(id))) continue;
        for (const event of world.events) {
          if (people.has(world.members[event.actor])) roles.add(ensemble.roles[event.actor]);
        }
        // A pair whose other seat was filled by the teacher is a rehearsal.
        if (world.members.every(id => people.has(id))) {
          const ending = ensembleEnding(world);
          if (ending) ends.set(ending.id,ending.title);
        }
      }
    } else if (dialogue) {
      for (const [id, path] of Object.entries(room.dialogue || {})) {
        if (!people.has(id) || !path.actions?.length) continue;
        let state;
        try { ({state} = replayDialogue(path.actions, undefined, dialogue)); }
        catch { continue; } // A partial or incompatible saved path cannot identify an ending.
        roles.add(dialogue.work.roleName);
        if (state.place === 'ended' && dialogue.work.endings[state.end]) ends.set(state.end,dialogue.work.endings[state.end].title);
      }
    } else {
      for (const id of people) {
        const choices = room.readers?.[id]?.choices, saved = room.submissions?.[id];
        if (roleName && (choices?.first || saved?.first)) roles.add(roleName);
        if (!room.acks?.read?.[id] && !room.finalPublished) continue;
        const key = reading ? manuscript.paths.find(p => p.choices.d1 === choices?.first && p.choices.d2 === choices?.final)?.id : saved?.final?.action;
        const route = catalog.find(e=>e.id===key);
        if (route) ends.set(key,route.title);
      }
    }
  }
  return {kind:primary ? 'ending' : 'route', total:catalog.length, endings:catalog.filter(e => ends.has(e.id)).map(e => ({id:e.id,title:ends.get(e.id)})), roles:[...roles]};
}
