import { enableLegacyLocalIds } from './local-id.js';
// A separate court-only class manuscript, derived from the solo rules of one edition.
// v1 replays the v4 rules for classes opened before Phase K; v2 follows the v5 other-medicine branch.
import { createExperience, enterCourt, availableActions, applyAction, outcome, turnPrompt, legacyVersion, currentVersion } from './tokki-experience-engine.js';
import { actions, originalPages, provenance } from './tokki-experience-data.js';
import { originalPages as readingR2 } from './tokki-experience-data-v5r2.js';
import { originalPages as readingR2Interim } from './tokki-experience-data-v5r2-interim.js';

enableLegacyLocalIds();

const art = { src: 'assets/pov/court-immersive-v4.webp', width: 1672, height: 941, alt: '내 앞에서 용왕이 말을 건네고 자라가 곁에서 듣고 있다.' };
function courtWork(edition, version, shoreActions, sourceExplanation, order = [originalPages[1], originalPages[0], originalPages[2]]) {
  const nodes = {}, endings = {}, queue = [{ key: 'court', attempt: enterCourt(createExperience(edition)) }];
  for (let i = 0; i < queue.length; i++) {
    const { key, attempt } = queue[i], prompt = turnPrompt(attempt);
    const choices = availableActions(attempt).map(id => {
      const next = applyAction(attempt, id), end = outcome(next), nextKey = end ? `end-${end.id}` : `${key}/${id}`;
      if (end) endings[nextKey] = { title: end.title, text: end.condition };
      else queue.push({ key: nextKey, attempt: next });
      return { id, ...actions[id], reply: { ...next.state.last }, next: nextKey, listeners: next.state.history.at(-1).listeners };
    });
    nodes[key] = { title: prompt.title, observation: '', line: { ...attempt.state.last }, question: prompt.question, choices };
  }
  // An entry may be several reading pages under one topic; the class compares against the last of them.
  const readings = order.map(entry => {
    const parts = [entry].flat(), p = parts.at(-1), lead = parts[0];
    const id = `class-tokki-${p.id}`;
    const pages = parts.map(part => part.blocks ? part.blocks.map(b => ({ kind: 'speech', ...b })) : [{ kind: part.passage ? 'speech' : 'narration', ...(part.passage ? { speaker: '용왕' } : {}), text: part.text }]);
    if (p.after) pages.push([{ kind: 'narration', text: `뒤 줄거리 요약: ${p.after}` }]);
    return { id, passage: id, title: p.title, readingLabel: p.passage ? '제작진 현대어 옮김' : '제작진 요약',
      context: `${lead.before} (앞뒤 줄거리 요약)${p.id === 'shore' ? ' 내 체험은 육지에 도착하기 전에 멈췄어요.' : p.id === 'claim' ? ' ‘내 체험에서’에 보이는 말이 다른 약을 알아보겠다는 말이라면, 작품의 토끼와 다른 길을 겪은 거예요.' : ''}`,
      location: [...new Set(parts.map(part => part.location))].join(' / '), time: '작품에서', reading: [lead.before + ' (줄거리 요약)', ...parts.map(part => part.text), p.after ? '뒤 줄거리 요약: ' + p.after : ''].filter(Boolean).join('\n\n'), pages, comparePage: parts.length - 1,
      question: p.question, help: p.help,
      actions: p.id === 'claim' ? ['persist', 'claim', 'help'] : p.id === 'doubt' ? ['claim'] : shoreActions };
  });
  return {
    episode: 'palace-draft-v4', role: 'rabbit', roleName: '토끼', version, start: 'court',
    flexibleMeaning: true, mixedDialogue: true, title: '용왕 앞에서 꺼낼 말', location: '용궁 · 용왕 앞', art,
    opening: ['자라를 따라 용궁에 왔더니, 용왕이 내 간으로 병을 고치려 한다.', '지금 나는 용왕 앞에 서 있다. 자라도 내 말을 함께 듣는다.'],
    speakers: { king: '용왕', turtle: '자라' }, nodes, endings, readings,
    textOrigins: { opening: 'adapted', observation: 'new', endings: 'new', speech: 'new' },
    sourceNote: provenance.rightsNote,
    sourceExplanation,
  };
}
const lead = '용왕 앞에서 시작하는 가상 수업이에요. 혼자 하기의 병풍 밖 대화는 겪지 않았어요. 상대의 반응은 고른 뜻에 따라 이어지며 직접 쓴 문장의 뜻을 분석하지 않아요. 증거를 묻고 육지로 보내는 사건은 원작을 바탕으로 바꾸었고, ';
export const tokkiCourtWork = courtWork(legacyVersion, 'tokki-court-class-v1', ['escort', 'search'], `${lead}다른 약을 찾는 길은 새로 만든 전개예요.`);
const leadV2 = `${lead}다른 약을 찾겠다는 말은 새로 만든 전개예요. 그 말에 답하는 용왕은 온갖 약이 듣지 않았다는 원작의 사정을 바탕으로 했어요.`;
export const tokkiCourtWorkV2 = courtWork(currentVersion, 'tokki-court-class-v2', ['escort'], leadV2);
// New classes read the shore in the same r2 reading as new solo activities; the rules stay v5.
export const tokkiCourtWorkV3 = courtWork(currentVersion, 'tokki-court-class-v3', ['escort'], leadV2, [readingR2[1], readingR2[0], [readingR2[2], readingR2[3]]]);
// Classes opened before two lines of the r2 translation were corrected stay on the wording they opened with.
export const tokkiCourtWorkV3Interim = courtWork(currentVersion, 'tokki-court-class-v3', ['escort'], leadV2, [readingR2Interim[1], readingR2Interim[0], [readingR2Interim[2], readingR2Interim[3]]]);
