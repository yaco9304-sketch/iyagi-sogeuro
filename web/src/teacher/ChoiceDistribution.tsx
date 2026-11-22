import type { ChoiceInsight, ClassInsight, EnsembleInsight } from "../contracts/class-insight.ts";

// Teacher-only: how each group chose, to step into a discussion ("3모둠이 2·2로 나뉘었네, 까닭을 물어보자").
// Counts by choice, never a ranking. Each student's choice stays folded until the teacher opens it.
type GroupInsight = { number: number; insight?: ClassInsight | null };

const percent = (count: number, total: number) => `${total ? Math.round((count / total) * 100) : 0}%`;
function Bar({ count, total, kind }: { count: number; total: number; kind: "first" | "final" }) {
  return <span className="class-insight-bar" data-kind={kind} aria-hidden="true"><span style={{ inlineSize: percent(count, total) }} /></span>;
}
const flags = (s: { excluded: boolean; test: boolean }) => [s.test ? "테스트" : "", s.excluded ? "빠짐" : ""].filter(Boolean);
function Original({ items, total }: { items: { label: string; count: number }[]; total: number }) {
  return <p className="class-insight-original">{items.map((item) => <span key={item.label}>{item.label} <strong>{item.count}/{total}</strong></span>)}</p>;
}

// One line a teacher can act on: still choosing, all the same, or split and how.
function choiceCue(g: ChoiceInsight) {
  const step = g.final ? "final" : "first", name = step === "final" ? "다시 고른 선택" : "처음 선택";
  if (g[step] < g.total) return `${name} ${g[step]}/${g.total}명`;
  const split = g.options.map((o) => o[step]).filter(Boolean).sort((a, b) => b - a);
  const changed = step === "final" && g.changed ? ` · ${g.changed}명 생각 바꿈` : step === "final" ? " · 모두 처음과 같음" : "";
  return `${name} ${split.length === 1 ? "모두 같음" : `${split.join("·")}로 나뉨`}${changed}`;
}
const ensembleCue = (g: EnsembleInsight) => `체험 마친 쌍 ${g.pairs.filter((p) => p.ended).length}/${g.pairs.length}`;
// The same line on the group card, so the teacher sees where to step in before scrolling to the panel.
export const insightCue = (g: ClassInsight) => (g.kind === "choice" ? choiceCue(g) : ensembleCue(g));
const groupAnchor = (number: number) => `class-insight-group-${number}`;
export function showInsightGroup(number: number) {
  const target = document.getElementById(groupAnchor(number));
  if (!target) return;
  target.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  target.focus({ preventScroll: true });
}

function Options({ options, total }: { options: ChoiceInsight["options"]; total: number }) {
  return (
    <table className="class-insight-table">
      <thead><tr><th scope="col">선택</th><th scope="col">처음</th><th scope="col">다시</th></tr></thead>
      <tbody>
        {options.map((o) => (
          <tr key={o.label}>
            <th scope="row">{o.label}</th>
            <td><span className="class-insight-count">{o.first}</span><Bar count={o.first} total={total} kind="first" /></td>
            <td><span className="class-insight-count">{o.final}</span><Bar count={o.final} total={total} kind="final" /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
function ChoiceGroup({ number, g }: { number: number; g: ChoiceInsight }) {
  return (
    <li className="class-insight-group" id={groupAnchor(number)} tabIndex={-1} data-insight-group={number}>
      <h3>{number}모둠 <span data-insight-cue>{choiceCue(g)}</span></h3>
      <Options options={g.options} total={g.total} />
      <Original items={g.original} total={g.total} />
      <details>
        <summary>학생별 선택</summary>
        <ul className="class-insight-students">
          {g.students.map((s, i) => <li key={i}><strong>{s.nickname}{flags(s).length ? ` (${flags(s).join(", ")})` : ""}</strong> {s.first ?? "아직"}{s.final ? ` → ${s.final === s.first ? "그대로" : s.final}` : ""}</li>)}
        </ul>
      </details>
    </li>
  );
}
function ChoiceClass({ groups }: { groups: { number: number; insight: ChoiceInsight }[] }) {
  const total = groups.reduce((sum, g) => sum + g.insight.total, 0);
  const labels = [...new Set(groups.flatMap((g) => g.insight.options.map((o) => o.label)))];
  const options = labels.map((label) => {
    const found = groups.flatMap((g) => g.insight.options.filter((o) => o.label === label));
    return { label, first: found.reduce((s, o) => s + o.first, 0), final: found.reduce((s, o) => s + o.final, 0) };
  });
  const changed = groups.reduce((sum, g) => sum + g.insight.changed, 0), final = groups.reduce((sum, g) => sum + g.insight.final, 0);
  return (
    <div className="class-insight-class" data-insight-class>
      <h3>반 전체 · {total}명</h3>
      <Options options={options} total={total} />
      {final ? <p>다시 고른 {final}명 가운데 {changed}명이 생각을 바꿨어요.</p> : null}
    </div>
  );
}

function Meters({ meters }: { meters: EnsembleInsight["pairs"][number]["meters"] }) {
  return (
    <ul className="class-insight-meters">
      {meters.map((m) => (
        <li key={m.label} aria-label={`${m.label} ${m.value}`}>
          <span>{m.label}</span>
          <span className="class-insight-pips" aria-hidden="true">{Array.from({ length: m.max - m.min }, (_, i) => <span key={i} data-held={i < m.value - m.min} />)}</span>
          <strong aria-hidden="true">{m.value}</strong>
        </li>
      ))}
    </ul>
  );
}
function EnsembleGroup({ number, g }: { number: number; g: EnsembleInsight }) {
  return (
    <li className="class-insight-group" id={groupAnchor(number)} tabIndex={-1} data-insight-group={number}>
      <h3>{number}모둠</h3>
      {g.pairs.map((p) => (
        <section key={p.number} className="class-insight-pair" data-insight-pair={p.number}>
          <h4>{p.number}쌍 · {p.members.map((m) => `${m.nickname}(${[m.role, ...flags(m)].join(", ")})`).join(" · ")}</h4>
          <p data-insight-ending>{p.ended ? (p.ending ? `결말 · ${p.ending}` : "체험 마침") : `지금 · ${p.title}`}</p>
          {p.meters.length ? <Meters meters={p.meters} /> : null}
          {p.steps.length ? (
            <details>
              <summary>고른 행동 {p.steps.length}개</summary>
              <ol className="class-insight-students">{p.steps.map((s, i) => <li key={i}><strong>{s.nickname}({s.role})</strong> {s.label}</li>)}</ol>
            </details>
          ) : <p>아직 고른 행동이 없어요.</p>}
        </section>
      ))}
      <Original items={g.original} total={g.total} />
    </li>
  );
}
function EnsembleClass({ groups }: { groups: { number: number; insight: EnsembleInsight }[] }) {
  const pairs = groups.flatMap((g) => g.insight.pairs), endings = groups[0]?.insight.endings ?? [];
  return (
    <div className="class-insight-class" data-insight-class>
      <h3>반 전체 · 체험을 마친 쌍 {pairs.filter((p) => p.ended).length}/{pairs.length}</h3>
      {endings.length ? (
        <table className="class-insight-table">
          <thead><tr><th scope="col">결말</th><th scope="col">쌍</th></tr></thead>
          <tbody>
            {endings.map((title) => {
              const count = pairs.filter((p) => p.ending === title).length;
              return <tr key={title}><th scope="row">{title}</th><td><span className="class-insight-count">{count}</span><Bar count={count} total={pairs.length} kind="final" /></td></tr>;
            })}
          </tbody>
        </table>
      ) : <p>이 판본에는 수치와 결말이 없어요. 고른 행동만 보여요.</p>}
    </div>
  );
}

// `scoped`: one group's detail screen. The class totals would repeat that group's own table there.
export function ChoiceDistribution({ groups, scoped = false }: { groups: GroupInsight[]; scoped?: boolean }) {
  const live = groups.flatMap((g) => (g.insight ? [{ number: g.number, insight: g.insight }] : []));
  if (!live.length) return null;
  const choice = live.flatMap((g) => (g.insight.kind === "choice" ? [{ number: g.number, insight: g.insight }] : []));
  const ensemble = live.flatMap((g) => (g.insight.kind === "ensemble" ? [{ number: g.number, insight: g.insight }] : []));
  return (
    <section className="class-insight" aria-labelledby="class-insight-title" data-class-insight>
      <div className="class-insight-heading">
        <h2 id="class-insight-title">{scoped ? `${live[0]?.number}모둠 선택` : "모둠별 선택"}</h2>
        <p>선생님 화면에만 보여요. 순위가 아니라 토의를 돕는 자료예요.</p>
      </div>
      {scoped ? null : choice.length ? <ChoiceClass groups={choice} /> : <EnsembleClass groups={ensemble} />}
      <ul className="class-insight-groups">
        {choice.map((g) => <ChoiceGroup key={g.number} number={g.number} g={g.insight} />)}
        {ensemble.map((g) => <EnsembleGroup key={g.number} number={g.number} g={g.insight} />)}
      </ul>
    </section>
  );
}
