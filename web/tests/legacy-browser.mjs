import { readFileSync } from 'node:fs';
import { seedLegacyRoom } from './legacy-room.js';
let fixtures;
const consumed = new Set();
// Only old-mode regression entry is seeded. Its real join/commands remain server operations.
export async function legacyCreation(page, store = null, editionId = null) {
  if (!store && !process.env.IYAGI_LEGACY_FIXTURES) throw Error('Explicit legacy fixture is required');
  await page.route('**/api/rooms', async route => {
    if (route.request().method() !== 'POST') return route.continue();
    const body = route.request().postDataJSON();
    if (editionId) body.episode = editionId;
    let value;
    if (store) value = seedLegacyRoom(store, { ...body, protocol: 3 });
    else {
      fixtures ||= JSON.parse(readFileSync(process.env.IYAGI_LEGACY_FIXTURES, 'utf8'));
      let fixture;
      for (const candidate of fixtures.filter(item => item.snapshot.episode === (body.episode || 'palace-draft-v3') && !consumed.has(item.snapshot.code))) {
        const response = await fetch(`${route.request().url()}/${candidate.snapshot.code}?protocol=4`, {headers:{Authorization:`Bearer ${candidate.token}`}});
        const current = (await response.json()).snapshot;
        if (current?.phase === 'lobby' && current.version === 1 && current.players.length === 1) { fixture = candidate; break; }
      }
      if (!fixture) throw Error('No unused explicit legacy fixture for selected edition');
      consumed.add(fixture.snapshot.code); value = fixture;
    }
    await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(value) });
  });
}
