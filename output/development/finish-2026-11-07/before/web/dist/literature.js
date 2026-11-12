import { getEpisode, roleFor } from './episode-registry.js';
import { source as tokkiSource, passages as tokkiPassages } from './tokki-source.js';

export function literatureFor(attemptOrEpisodeId) {
  const id = typeof attemptOrEpisodeId === 'string' ? attemptOrEpisodeId : attemptOrEpisodeId?.episode;
  if (['palace-draft-v2', 'palace-draft-v3'].includes(id)) return { source: tokkiSource, passages: tokkiPassages };
  const episode = getEpisode(id);
  return episode?.source && episode.passages?.length ? { source: episode.source, passages: episode.passages } : null;
}

export function validateReading(attempt) {
  if (!attempt || typeof attempt !== 'object') return false;
  if (!Object.hasOwn(attempt, 'reading')) return true;
  const reading = attempt.reading;
  if (!reading || typeof reading !== 'object' || Array.isArray(reading) || typeof reading.passageId !== 'string' || typeof reading.interpretation !== 'string') return false;
  const passage = literatureFor(attempt)?.passages.find(item => item.id === reading.passageId);
  return Boolean(passage && (!getEpisode(attempt.episode)?.readingSupport || !passage.readingOnly) && (reading.interpretation === '' || passage.interpretations.includes(reading.interpretation)));
}

export function recordText(attempt) {
  const episode = getEpisode(attempt?.episode);
  if (!episode || !validateReading(attempt)) throw new Error('기록의 작품과 근거를 확인해 주세요.');
  const lines = [
    `${episode.title} · 체험 기록`,
    `인물: ${roleFor(episode, attempt.role).name}`,
    `방식: ${attempt.mode === 'group' ? '모둠 활동' : attempt.mode === 'preview' ? '한 기기 미리보기' : '혼자 하기'}`,
    '',
    '프로그램의 가상 장면 · 인물들의 행동과 후속 반응',
  ];
  if (attempt.discussion) {
    const scene = episode.scenes.find(item => item.actor === attempt.role);
    const label = id => scene.choices.find(choice => choice.id === id)?.label || '아직 고르지 않음';
    lines.push(`개인 마무리: ${attempt.stage === 'finish' ? '마침' : '미완료'}`, `라운드: ${attempt.discussion.aborted ? '중단 · 미완료' : '중단하지 않음'}`,
      `첫 선택: ${label(attempt.discussion.first)}`, `다시 고른 행동: ${attempt.discussion.final ? label(attempt.discussion.final) : '아직 고르지 않음'}`, '');
  }
  attempt.actions.forEach((id, index) => {
    const scene = episode.scenes[index];
    const choice = scene.choices.find(item => item.id === id);
    lines.push(`${index + 1}. ${scene.title} · ${roleFor(episode, scene.actor).name}`, `행동: ${choice.label}`, `반응: ${choice.responseAfter?.[attempt.actions[index - 1]] || choice.response}`, '');
  });
  if (attempt.reading) {
    const { source, passages } = literatureFor(attempt);
    const passage = passages.find(item => item.id === attempt.reading.passageId);
    lines.push('내가 연결한 원작 대목', `${source.title} · ${source.edition}`, passage.location,
      `원작 대목 · 현대어로 옮김: ${passage.reading}`,
      `출처: ${source.provider}`, source.url, `이용 조건: ${source.license}`, '',
      ...(episode.readingSupport ? [] : [`내가 고른 해석: ${attempt.reading.interpretation || '아직 고르지 않음'}`, '']));
  } else lines.push('연결한 원작 대목: 기록 없음', '');
  if (attempt.stance) lines.push(`내 생각의 변화: ${attempt.stance}`, '');
  if (episode.readingSupport) lines.push(attempt.reflection.trim() ? '내가 쓴 생각' : '글로 남기지 않았어요', attempt.reflection, '', '개인 메모 · 나만 보던 내용', attempt.memo || '기록 없음');
  else lines.push('내가 직접 쓴 생각', attempt.reflection || '기록 없음', '', '개인 메모 · 나만 보던 내용', attempt.memo || '기록 없음');
  return lines.join('\n');
}
