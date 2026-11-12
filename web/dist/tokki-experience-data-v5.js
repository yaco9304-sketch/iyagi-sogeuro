// Phase K: the rabbit solo manuscript v5. Only the other-medicine branch (help → search, clarify → search) changes.
// The base scan of 『토생전』 (KOL000022582) gives the Dragon King's own information: every medicine has failed
// (PDF 20), and the Taoist said even the medicine of the three sacred mountains would not work, only the rabbit's
// liver (PDF 3). Offering another medicine is still the student's to choose, but it no longer earns the King's
// permission to leave. The v4 module stays unchanged for saved records and the v1 court class.
export * from './tokki-experience-data.js';
import { endings as legacyEndings, turnPrompts as legacyPrompts } from './tokki-experience-data.js';
import { tokkiOrigins as legacyOrigins } from './tokki-reading-origins.js';

export const version = 'tokki-palace-experience-v5';
export const tokkiOrigins = {
  ...legacyOrigins,
  medicine: { kind: 'adapted', scene: '온갖 약이 듣지 않아 토끼의 간을 구하는 용왕', location: '『토생전』 PDF 3·20쪽', note: '원작에서 용왕이 토끼에게 한 말을 바탕으로, 다른 약을 말하는 나에게 답하는 말로 바꾸었어요.' },
};
export const medicineReplies = {
  help: '“다른 약이라니. 이미 온갖 약이 듣지 않았다. 도사는 네 간을 먹으면 나을 거라고 했다.” 용왕이 고개를 젓는다.',
  clarify: '“산에 두었다는 말을 거둔다면, 간은 네 몸 안에 있겠구나. 다른 약은 이미 듣지 않았다.” 용왕이 나를 내려다본다.',
  search: '“네가 약을 찾아 듣는지 알아보는 동안, 내 병은 기다려 주지 않는다.” 용왕이 고개를 젓는다.',
};
const { search, ...kept } = legacyEndings;
export const endings = {
  ...kept,
  refused: { title: '용왕이 다른 약을 받아들이지 않는다.', speaker: 'king', text: '“네가 약을 찾아 듣는지 알아보는 동안, 내 병은 기다려 주지 않는다.” 용왕은 나를 보내지 않았다. 간을 구하는 말도 거두지 않았다. 자라와 나는 용궁에 남았다.', condition: '다른 약을 알아보겠다는 말을 용왕이 받아들이지 않은 자리' },
};
export const turnPrompts = {
  ...legacyPrompts,
  help: { title: '용왕이 다른 약은 듣지 않았다고 한다.', question: '용왕의 말을 듣고 무슨 말을 할까?' },
  clarify: { title: '용왕이 간이 어디 있는지 다시 따진다.', question: '용왕의 말을 듣고 어떻게 답할까?' },
};
export const medicineCondition = '용왕은 다른 약은 이미 듣지 않았다고 한다.';
