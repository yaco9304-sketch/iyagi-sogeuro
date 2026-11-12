import { seedLegacyRoom } from './legacy-room.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { episodes, getEpisode, defaultEpisode } from '../dist/episode-registry.js';
import { createAttempt, submitAction, advance, programAction, historyOf, validAttempt, episodeFor } from '../dist/story-engine.js';
import { RoomStore } from '../server/room-store.js';

const hong = getEpisode('honggildong-v3');
const input = (episode = hong.id) => ({ protocol: 3, nickname: '학생', episode, requestId: randomUUID() });
function roomSession(store, episode = hong) {
  const created = seedLegacyRoom(store, input(episode.id));
  const { code } = created.snapshot;
  const command = (type, data = {}) => {
    const snapshot = store.get(code, created.token);
    return store.command(code, created.token, { requestId: randomUUID(), version: snapshot.version, round: snapshot.round, type, ...data });
  };
  command('role', { role: episode.roles[0].id });
  command('ready', { ready: true });
  for (const role of episode.roles.slice(1)) command('npc', { role: role.id });
  command('start');
  return { ...created, code, command };
}

test('all five published episodes support every role and all sixteen paths without shared mutation', () => {
  assert.equal(episodes.length, 5);
  for (const episode of episodes) {
    for (const role of episode.roles) {
      for (let bits = 0; bits < 16; bits++) {
        let attempt = createAttempt('solo', role.id, null, episode.id);
        const initial = structuredClone(attempt);
        for (let index = 0; index < episode.scenes.length; index++) {
          assert(episode.scenes[index].choices.some(choice => choice.id === programAction(attempt)));
          attempt = submitAction(attempt, episode.scenes[index].choices[(bits >> index) & 1].id);
          assert(validAttempt(attempt));
          const item = historyOf(attempt).at(-1);
          assert.equal(item.role.id, episode.scenes[index].actor);
          assert(item.choice.response);
          attempt = advance(attempt);
        }
        assert.equal(attempt.stage, 'compare');
        assert(validAttempt(attempt));
        assert.deepEqual(initial.actions, []);
      }
    }
  }
});

test('unknown editions and cross-work roles or choices never fall back to Tokki', () => {
  assert.equal(getEpisode('missing'), undefined);
  assert.throws(() => createAttempt('solo', 'rabbit', null, 'palace-draft-v1'), /체험/);
  assert.throws(() => episodeFor({ episode: 'missing' }), /작품/);
  assert.throws(() => createAttempt('solo', 'rabbit', null, hong.id), /체험/);
  assert.throws(() => createAttempt('solo', hong.roles[0].id, null, 'missing'), /체험/);
  const valid = createAttempt('solo', hong.roles[0].id, null, hong.id);
  for (const patch of [{ episode: 'missing' }, { role: 'rabbit' }, { actions: ['ask'], stage: 'response' }, { episode: defaultEpisode.id }]) {
    assert.equal(validAttempt({ ...valid, ...patch }), false);
  }
  assert.equal(submitAction(valid, 'ask'), valid);
  const archived = { ...createAttempt('solo', 'rabbit'), episode: 'palace-draft-v1', actions: ['ask'], stage: 'response' };
  assert(validAttempt(archived));
  assert(historyOf(archived)[0].choice.label.includes('먼저 묻는다'));
});

test('room creation binds request identity and roles to its selected episode', () => {
  const store = new RoomStore();
  const creation = input();
  creation.protocol = 4;
  const first = store.create(creation);
  assert.equal(store.create(creation).snapshot.code, first.snapshot.code);
  assert.throws(() => store.create({ ...creation, episode: defaultEpisode.id }), error => error.status === 400);
  assert.throws(() => store.create({ ...input('missing'), protocol: 4 }), error => error.status === 400);
  assert.throws(() => store.create({ ...input('palace-draft-v1'), protocol: 4 }), error => error.status === 400);
  const tokki = roomSession(store, defaultEpisode);
  const gildong = roomSession(store, hong);
  assert.notEqual(tokki.code, gildong.code);
  assert.equal(store.get(gildong.code, gildong.token).episode, hong.id);
  assert.equal(store.get(tokki.code, tokki.token).episode, defaultEpisode.id);
  assert.throws(() => gildong.command('action', { action: 'ask' }), error => error.status === 400);
  assert.throws(() => gildong.command('npc', { role: 'rabbit' }), error => error.status === 400);
  assert.deepEqual(store.get(tokki.code, tokki.token).attempt.actions, []);
});

test('Honggildong survives server restart, program turns and next round in the same edition', () => {
  const directory = mkdtempSync(join(tmpdir(), 'iyagi-editions-'));
  const file = join(directory, 'rooms.json');
  try {
    let store = new RoomStore({ file });
    const room = roomSession(store);
    room.command('action', { action: hong.scenes[0].choices[0].id });
    store = new RoomStore({ file });
    const command = (type, data = {}) => {
      const snapshot = store.get(room.code, room.token);
      return store.command(room.code, room.token, { type, requestId: randomUUID(), version: snapshot.version, round: snapshot.round, ...data });
    };
    assert.equal(store.get(room.code, room.token).paused, true);
    command('resume'); command('advance');
    for (let i = 1; i < hong.scenes.length; i++) { command('program'); command('advance'); }
    const complete = store.get(room.code, room.token);
    assert.equal(complete.attempt.stage, 'compare');
    assert.equal(complete.attempt.episode, hong.id);
    command('done');
    const next = command('restart');
    assert.equal(next.episode, hong.id);
    assert.equal(next.rounds[0].attempt.episode, hong.id);
    command('ready', { ready: true });
    assert.equal(command('start').attempt.episode, hong.id);
  } finally { rmSync(directory, { recursive: true }); }
});

test('legacy persisted rooms infer an edition once and preserve archived wording', () => {
  const directory = mkdtempSync(join(tmpdir(), 'iyagi-legacy-'));
  const file = join(directory, 'rooms.json');
  try {
    const store = new RoomStore({ file });
    const room = roomSession(store, defaultEpisode);
    room.command('action', { action: 'ask' });
    const saved = JSON.parse(readFileSync(file, 'utf8'));
    delete saved.rooms[room.code].episode;
    saved.rooms[room.code].attempt.episode = 'palace-draft-v1';
    writeFileSync(file, JSON.stringify(saved));
    const restored = new RoomStore({ file });
    const state = restored.get(room.code, room.token);
    assert.equal(state.episode, 'palace-draft-v1');
    assert(historyOf(state.attempt)[0].choice.label.includes('먼저 묻는다'));
    assert.equal(JSON.parse(readFileSync(file, 'utf8')).rooms[room.code].episode, 'palace-draft-v1');
  } finally { rmSync(directory, { recursive: true }); }
});


test('episode definitions are immutable and all branch references belong to adjacent scenes', () => {
  assert.throws(() => episodes.push(hong), TypeError);
  for (const episode of [...episodes, getEpisode('palace-draft-v1')]) {
    assert.throws(() => { episode.scenes[0].choices[0].label = 'changed'; }, TypeError);
    episode.scenes.forEach((scene, index) => {
      const currentIds = new Set(scene.choices.map(choice => choice.id));
      const previousIds = new Set(episode.scenes[index - 1]?.choices.map(choice => choice.id) || []);
      assert(currentIds.has(scene.programChoice));
      for (const [previous, action] of Object.entries(scene.programAfter || {})) {
        assert(previousIds.has(previous)); assert(currentIds.has(action));
      }
      for (const choice of scene.choices) {
        for (const previous of Object.keys(choice.responseAfter || {})) assert(previousIds.has(previous));
      }
    });
  }
});


test('old clients receive a refresh message before entering an unsupported work', () => {
  const store = new RoomStore();
  const hongRoom = seedLegacyRoom(store, input());
  const join = { nickname: '친구', requestId: randomUUID() };
  assert.throws(() => store.join(hongRoom.snapshot.code, join), error => error.status === 409 && error.message.includes('새로고침'));
  assert.equal(store.join(hongRoom.snapshot.code, { ...join, protocol: 3 }).snapshot.episode, hong.id);
  const tokkiRoom = seedLegacyRoom(store, input(defaultEpisode.id));
  assert.equal(store.join(tokkiRoom.snapshot.code, { protocol: 3, nickname: '친구', requestId: randomUUID() }).snapshot.episode, defaultEpisode.id);
});

test('four seats are required, a fifth is rejected, and the fourth actor owns a real branch', () => {
  for (const episode of episodes) {
    const store = new RoomStore();
    const first = seedLegacyRoom(store, input(episode.id));
    const code = first.snapshot.code;
    const players = [first, ...episode.roles.slice(1).map(() => store.join(code, input(episode.id)))];
    const send = (index, type, fields = {}) => {
      const state = store.get(code, players[index].token);
      return store.command(code, players[index].token, { type, requestId: randomUUID(), version: state.version, round: state.round, ...fields });
    };
    assert.equal(players.length, 4);
    assert.throws(() => store.join(code, input(episode.id)), /모든 인물/);
    episode.roles.forEach((role,index) => { send(index,'role',{role:role.id}); if(index<3)send(index,'ready',{ready:true}); });
    assert.throws(() => send(0,'start'), /준비/);
    send(3,'ready',{ready:true});send(0,'start');
    episode.scenes.forEach((scene,index) => {
      const actor=episode.roles.findIndex(role=>role.id===scene.actor);
      assert.throws(()=>send((actor+1)%4,'action',{action:scene.choices[0].id}),/다른 인물/);
      send(actor,'action',{action:scene.choices[0].id});send(0,'advance');
    });
    assert.equal(store.get(code,first.token).attempt.stage,'compare');
    assert.equal(store.get(code,first.token).attempt.actions.length,4);
    const last=episode.scenes[3];assert.notEqual(last.choices[0].response,last.choices[1].response);
  }
});

test('three-person completed and in-progress records keep their edition and remain readable', () => {
  for (const id of ['palace-draft-v2','honggildong-v1']) {
    const old=getEpisode(id);assert.equal(old.roles.length,3);assert.equal(old.scenes.length,3);
    let attempt={...createAttempt('solo',episodes.find(e=>e.title===old.title).roles[0].id,null,episodes.find(e=>e.title===old.title).id),episode:id};
    assert(validAttempt(attempt));
    for(const scene of old.scenes){attempt=advance(submitAction(attempt,scene.choices[0].id));assert(validAttempt(attempt));}
    assert.equal(attempt.stage,'compare');assert.equal(historyOf(attempt).length,3);
    assert.throws(()=>createAttempt('solo',old.roles[0].id,null,id),/체험/);
  }
});

test('persisted three-person rooms keep capacity and can finish their active round', () => {
  const directory=mkdtempSync(join(tmpdir(),'iyagi-three-'));const file=join(directory,'rooms.json');
  try {
    const store=new RoomStore({file});const session=roomSession(store,defaultEpisode);
    session.command('action',{action:'ask'});
    const saved=JSON.parse(readFileSync(file));const room=saved.rooms[session.code];
    delete room.episode;room.attempt.episode='palace-draft-v2';room.players=room.players.filter(p=>p.role!=='minister');writeFileSync(file,JSON.stringify(saved));
    const restored=new RoomStore({file});const send=(type)=>{const state=restored.get(session.code,session.token);return restored.command(session.code,session.token,{type,requestId:randomUUID(),version:state.version,round:state.round});};
    assert.equal(restored.get(session.code,session.token).episode,'palace-draft-v2');
    send('resume');send('advance');send('program');send('advance');send('program');
    assert.equal(send('advance').attempt.stage,'compare');assert.throws(()=>send('restart'),/이전 판본/);
  } finally {rmSync(directory,{recursive:true});}
});

test('cached three-person clients receive refresh guidance before edition validation', () => {
  const store = new RoomStore();
  for (const episode of ['palace-draft-v2','honggildong-v1']) {
    assert.throws(()=>store.create({...input(episode),protocol:2}),error=>error.status===409&&error.message.includes('새로고침'));
  }
  assert.throws(()=>store.create({ ...input('missing'), protocol: 4 }),error=>error.status===400);
});
