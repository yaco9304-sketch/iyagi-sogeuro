import type { Frame } from '../contracts/legacy.js';

// Frames here all belong to the current conversation. A student's written reply,
// when present, is the same frame used in the ordinary reading sequence.
export function SceneListening({ frames, index, move }: { frames: Frame[]; index: number; move(delta: number): void }) {
  const voice = frames.findIndex(frame => frame.kind === 'speech' && frame.text.trim());
  const sight = frames.findIndex(frame => frame.kind === 'narration' && !frame.transition && frame.text.trim());
  const spoken = frames[voice];
  if (spoken?.kind !== 'speech' || sight < 0) return null;
  return <div className="scene-discovery-options conversation-listening" role="group" aria-label="장면에서 해 보기">
    <button type="button" data-sense="observe" aria-controls="conversation-current" aria-pressed={index === sight}
      onClick={() => move(sight - index)}>주위 둘러보기</button>
    <button type="button" data-sense="listen" aria-controls="conversation-current" aria-pressed={index === voice}
      onClick={() => move(voice - index)}>{spoken.speaker ? `${spoken.speaker} 말 듣기` : '귀 기울이기'}</button>
  </div>;
}
