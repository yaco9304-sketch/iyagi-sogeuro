import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
const directory=process.argv[2];if(!directory?.includes('iyagi-verify'))throw Error('Only isolated fixture state is allowed');
const store=new RoomStore(),created=store.create({protocol:4,nickname:'학생',episode:'palace-draft-v3',requestId:crypto.randomUUID()});
const room=store.rooms[created.snapshot.code];room.episode='deleted-edition';room.contentDigest='content-changed-fixture';
writeFileSync(join(directory,'rooms.json'),JSON.stringify({version:2,rooms:store.rooms},null,2),{mode:0o600});
writeFileSync(join(directory,'blocked-session.json'),JSON.stringify({code:room.code,token:created.token}),{mode:0o600});
