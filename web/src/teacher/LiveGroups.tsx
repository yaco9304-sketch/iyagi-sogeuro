import { ChoiceDistribution, insightCue, showInsightGroup } from "./ChoiceDistribution.tsx";
import type { ClassInsight } from "../contracts/class-insight.ts";

type GroupSummary = {
  number: number;
  status: string;
  progress: { label: string; detail: string }[];
  disconnected: string[];
  writing: string;
  insight?: ClassInsight | null;
};

export function LiveGroups({ groups, openGroup }: { groups: GroupSummary[]; openGroup: (number: number) => void }) {
  const disconnected = groups.filter(group => group.disconnected.length);
  return (
    <section className="live-groups" aria-label="모둠별 진행">
      <p className="live-class-connection">
        {disconnected.length ? `연결 확인이 필요한 모둠 · ${disconnected.map(group => `${group.number}모둠`).join(', ')}` : '연결이 끊긴 학생이 없습니다.'}
      </p>
      <ul className="live-group-list">
        {groups.map(group => (
          <li key={group.number} className="live-group" data-live-disconnected={Boolean(group.disconnected.length)}>
            <h2><button type="button" data-live-group={group.number} onClick={() => openGroup(group.number)}>{group.number}모둠 <span aria-hidden="true">→</span></button></h2>
            <p className="live-group-status">{group.status}</p>
            {group.disconnected.length ? <p className="live-group-disconnected">연결 끊김 · {group.disconnected.join(', ')}</p> : null}
            {group.progress.map(item => <p key={item.label}><strong>{item.label}</strong>{item.detail ? <span>{item.detail}</span> : null}</p>)}
            {group.insight ? <p className="live-group-insight"><button type="button" data-live-insight={group.number} onClick={() => showInsightGroup(group.number)}>{insightCue(group.insight)} <span aria-hidden="true">↓</span></button></p> : null}
            <p className="live-group-writing">{group.writing}</p>
          </li>
        ))}
      </ul>
      <ChoiceDistribution groups={groups} />
    </section>
  );
}
