import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { episodes, getEpisode } from '../dist/episode-registry.js';
import { createAttempt } from '../dist/story-engine.js';
import { seedLegacyRoom } from './legacy-room.js';
const directory = process.argv[2];
if (!directory || !directory.includes('iyagi-verify')) throw Error('Only isolated verification state is allowed');
const store = new RoomStore(), sessions = [];
for (const episode of episodes) for (let i=0;i<8;i++) sessions.push(seedLegacyRoom(store,{protocol:3,episode:episode.id,nickname:'하나',requestId:crypto.randomUUID()}));
// Old editions cannot begin a new round. These explicit QA fixtures continue an already active round.
for (const episode of [getEpisode('palace-draft-v3'), getEpisode('honggildong-v2')]) {
 const created=seedLegacyRoom(store,{protocol:3,episode:episode.id,nickname:'구판학생0',requestId:crypto.randomUUID()});
 const participants=[created,...episode.roles.slice(1).map((_,i)=>store.join(created.snapshot.code,{protocol:3,nickname:'구판학생'+(i+1),requestId:crypto.randomUUID()}))];
 const room=store.rooms[created.snapshot.code];room.players.forEach((player,i)=>{player.role=episode.roles[i].id;player.ready=true;});
 room.phase='playing';room.attempt={...createAttempt('group',episode.roles[0].id,null,episodes.find(item=>item.title===episode.title).id),episode:episode.id};store.commit(room);
 sessions.push({...created,snapshot:store.get(room.code,created.token),participants:participants.map(item=>({code:room.code,token:item.token}))});
}
writeFileSync(join(directory,'rooms.json'),JSON.stringify({version:1,rooms:store.rooms}),{mode:0o600});
writeFileSync(join(directory,'legacy-fixtures.json'),JSON.stringify(sessions),{mode:0o600});
