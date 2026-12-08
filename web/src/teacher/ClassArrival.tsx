type ArrivalGroup = {
  number: number;
  phase: string;
  canStart: boolean;
  players: { connected: boolean; ready: boolean }[];
};

export function ClassArrival({ groups, openGroup }: { groups: ArrivalGroup[]; openGroup: (number: number) => void }) {
  return <table className="class-arrival">
    <caption>모둠별 입장과 준비</caption>
    <thead><tr><th scope="col">모둠</th><th scope="col">현재 접속</th><th scope="col">시작 준비</th><th scope="col">진행</th></tr></thead>
    <tbody>{groups.map(group => {
      const connected = group.players.filter(player => player.connected);
      const lobby = group.phase === 'lobby';
      const status = lobby ? (group.canStart ? '시작 가능' : '입장 중') : group.phase === 'closed' ? '수업 마침' : '체험 중';
      return <tr key={group.number}>
        <th scope="row"><button type="button" data-live-group={group.number} onClick={() => openGroup(group.number)}>{group.number}모둠</button></th>
        <td>{connected.length}명</td>
        <td>{lobby ? connected.filter(player => player.ready).length + '명' : '—'}</td>
        <td>{status}</td>
      </tr>;
    })}</tbody>
  </table>;
}
