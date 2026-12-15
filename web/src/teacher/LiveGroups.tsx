import { ChoiceDistribution, insightCue, showInsightGroup } from "./ChoiceDistribution.tsx";
import type { ClassInsight } from "../contracts/class-insight.ts";

type GroupSummary = {
  number: number;
  status: string;
  teacherTurn?: boolean;
  readingChecks?: number;
  progress: { label: string; detail: string }[];
  disconnected: string[];
  writing: string;
  insight?: ClassInsight | null;
};

type LiveProps = {
  groups: GroupSummary[];
  checkOnly: boolean;
  onFilter: (checkOnly: boolean) => void;
  openGroup: (number: number) => void;
};

export function LiveGroups({ groups, checkOnly, onFilter, openGroup }: LiveProps) {
  const needsTeacher = (group: GroupSummary) => group.disconnected.length > 0 || group.teacherTurn || Boolean(group.readingChecks);
  const check = groups.filter(needsTeacher);
  const visible = checkOnly ? check : [...check, ...groups.filter(group => !needsTeacher(group))];
  return (
    <section className="live-groups" aria-label="모둠별 진행">
      <div className="teacher-filters" role="group" aria-label="모둠 표시">
        <button type="button" aria-pressed={!checkOnly} onClick={() => onFilter(false)}>전체 모둠 {groups.length}</button>
        <button type="button" aria-pressed={checkOnly} onClick={() => onFilter(true)}>확인할 모둠 {check.length}</button>
      </div>
      {checkOnly && !check.length && <p role="status">지금 확인할 모둠이 없습니다.</p>}
      <ul className="live-group-list">
        {visible.map(group => (
          <li key={group.number} className="live-group" data-live-disconnected={Boolean(group.disconnected.length)}>
            <h2><button type="button" data-live-group={group.number} onClick={() => openGroup(group.number)}>{group.number}모둠 <span aria-hidden="true">→</span></button></h2>
            <p className="live-group-status">{group.status}</p>
            {group.disconnected.length ? <p className="live-group-disconnected">연결 끊김 · {group.disconnected.join(', ')}</p> : null}
            {Boolean(group.readingChecks) && <p className="live-group-disconnected">읽기 확인 {group.readingChecks}명</p>}
            {group.teacherTurn && <p className="live-group-disconnected">선생님이 다음 장을 열 차례</p>}
            {group.progress.map(item => <p key={item.label}><strong>{item.label}</strong>{item.detail ? <span>{item.detail}</span> : null}</p>)}
            {group.insight && !checkOnly ? <p className="live-group-insight"><button type="button" data-live-insight={group.number} onClick={() => showInsightGroup(group.number)}>{insightCue(group.insight)} <span aria-hidden="true">↓</span></button></p> : null}
            <p className="live-group-writing">{group.writing}</p>
          </li>
        ))}
      </ul>
      {!checkOnly && <ChoiceDistribution groups={groups} />}
    </section>
  );
}
