// Roster edition (class-roster-v1): who takes part, as the server says. Shared by the three class screens.
// Every text here describes what the server recorded; none of it stands in for a student's answer.
export const stageNames = { lobby: '시작 전', first: '첫 판단', discuss: '함께 이야기', final: '다시 판단', branch: '내 결과 읽기', compare: '결과 비교', wrap: '마무리', reading: '각자 읽기', original: '원작 읽기' };
export function absentNotice(s, escape) {
  const absent = s?.participation?.absent || []; if (!absent.length || s.participation.me === 'excluded') return '';
  return `<p class="small-note" role="status" data-roster-absent>${absent.map(a => `${escape(a.nickname)}`).join('、')} 친구는 ${absent.length > 1 ? '' : `${escape(stageNames[absent[0].stage] || '')} 단계부터 `}이번 활동에 함께하지 못했어요. 남은 ${s.participation.count}명이 이어 가요.</p>`;
}
export const excludedTitle = '이번 활동에서 빠졌어요';
export function excludedNotice(s, escape) {
  const p = s.participation;
  return `<p data-roster-excluded>연결이 끊긴 동안 선생님이 남은 친구들과 활동을 이어 가기로 했어요. ‘${escape(stageNames[p.excludedAt] || '')}’ 단계에서 빠지기 전까지 내가 고른 것은 그대로 남아 있어요. 내 자리에서 프로그램이 대신 고른 것은 없어요.</p><p>${p.readmittable ? '아직 같은 단계라면 선생님이 다시 넣어 줄 수 있어요. 선생님에게 돌아왔다고 알려 주세요.' : '이번 활동에는 다시 들어갈 수 없어요. 친구들이 이어 가는 동안 내가 쓴 기록을 읽을 수 있어요.'}</p>`;
}
export const lobbyCount = s => s?.rosterVersion ? `${s.players.length}명 · 기본 4명, 선생님이 정하면 3명도 시작해요` : `${s.players.length}/4명`;
