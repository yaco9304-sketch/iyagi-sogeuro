import { useState } from 'react';
import type { WorkId } from '../contracts/common.js';

const lessons: Record<WorkId, [string, string, string]> = {
  'palace-draft-v4': ['토끼가 자라에게서 들은 약속을 찾아봅니다.', '토끼와 자라가 물가에서 알고 있던 일을 나란히 적어 봅니다.', '간을 요구받는 장면이 불편하면 토끼의 대사를 낭독하는 대신 읽고 싶은 구절을 가리켜도 됩니다.'],
  'honggildong-v3': ['길동이 아버지를 어떻게 부르고 싶었는지 들어 봅니다.', '아버지의 말 한마디가 길동의 다음 행동에 어떤 영향을 주었는지 비교합니다.', '신분에 따른 차별은 작품 속 집안의 말과 행동을 근거로 이야기합니다. 학생에게 가족 사정을 묻지 않습니다.'],
  'happy-prince-v1': ['제비가 왕자의 첫 부탁을 들었을 때 망설인 까닭을 찾습니다.', '제비가 떠나려던 때와 마지막에 머문 때를 원작에서 찾아봅니다.', '제비의 죽음을 다룹니다. 이별 경험을 발표하는 대신 제비 곁에 있던 왕자의 말을 골라도 됩니다.'],
  'everlasting-shirt-v1': ['창남이가 친구들 앞에서 한 말과 둘만 있을 때 한 말을 살핍니다.', '창남이가 자기 사정을 언제, 누구에게 말했는지 원작을 따라 읽습니다.', '가난과 가족의 사정을 다룹니다. 학생의 옷차림이나 살림살이를 예로 들지 말고 창남이가 한 말을 인용합니다.'],
  'emperor-clothes-v1': ['신하가 직접 본 것과 직공에게 들은 말을 나눠 봅니다.', '행렬에서 아이의 말이 누구를 거쳐 임금에게 닿는지 원작에서 찾습니다.', '몸이나 옷차림을 흉내 내지 않고, 무리 앞에서 사실을 말하기 어려웠던 인물의 입장을 살핍니다.'],
};

const timing = { intro: 5, experience: 15, discuss: 8, original: 7, reflection: 5 };
export function stageMinutes(stage?: string) {
  if (stage === 'discuss') return timing.discuss;
  if (stage === 'compare' || stage === 'original') return timing.original;
  if (stage === 'first' || stage === 'final' || stage === 'branch' || stage === 'reading') return timing.experience;
  return stage === 'wrap' ? timing.reflection : timing.intro;
}

export function LessonGuide({episode, title}: {episode:WorkId; title:string}) {
  const [first,second,care] = lessons[episode];
  return <details className="teacher-lesson-guide"><summary>{title} 수업 운영안</summary>
    <p>초등 6학년 · 1차시 40분</p>
    <p>도입 {timing.intro}분 → 인물 체험 {timing.experience}분 → 짝 토의 {timing.discuss}분 → 원작 읽기 {timing.original}분 → 감상 {timing.reflection}분</p>
    <p><strong>첫 시간</strong>　{first}</p><p><strong>한 시간 더 있다면</strong>　{second} 도서관에서 이 작품의 다른 판본을 찾아 같은 대목을 읽어 봅니다.</p>
    <p><strong>수업 전에</strong>　{care}</p>
  </details>;
}

const observations = [
  '원작이나 장면에서 생각의 근거가 되는 말을 짚었다.',
  '인물이 처한 상황에서 마음을 짐작하고, 사실과 짐작을 구별했다.',
  '다른 선택이나 친구가 그 선택을 한 까닭을 언급했다.',
  '생각이 달라졌거나 더 분명해진 까닭을 설명했다.',
];

export function WritingObservations({checks, earlier, save, disabled}: {
  checks:number; earlier:{revision:number; mask:number}[]; save(index:number,checked:boolean):Promise<void>; disabled:boolean
}) {
  const [pending,setPending] = useState<{index:number; checked:boolean} | null>(null), [message,setMessage] = useState('');
  async function toggle(index:number, checked:boolean) {
    setPending({index,checked});
    setMessage('');
    try { await save(index,checked); }
    catch (error) { setMessage(error instanceof Error ? error.message : '표시를 저장하지 못했어요. 다시 눌러 주세요.'); }
    finally { setPending(null); }
  }
  return <details className="writing-observations"><summary>이 글에서 살펴본 점</summary><p className="small">선생님만 볼 수 있어요. 이 수업을 다시 열면 표시한 점을 이어서 볼 수 있어요.</p>
    {observations.map((label,i) => <label key={label}><input type="checkbox" disabled={disabled || Boolean(pending)} checked={pending?.index === i ? pending.checked : Boolean(checks & (1 << i))} onChange={e => void toggle(i,e.currentTarget.checked)}/> {label}</label>)}
    {message && <p role="alert">{message}</p>}
    {earlier.map(entry => <details key={entry.revision}><summary>{entry.revision}회째 제출 글에 남긴 표시</summary><ul>{observations.map((label,i) => entry.mask & (1 << i) ? <li key={label}>{label}</li> : null)}</ul></details>)}
  </details>;
}
