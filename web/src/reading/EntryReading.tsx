import { Button } from "../components/Button.js";
import { InformationDialog } from "../components/InformationDialog.js";
import type { Briefing, FirstConfig, FirstReadingState } from '../contracts/ensemble.js';

export type EntryReadingProps = { config: FirstConfig; reading: Pick<FirstReadingState, 'note'>; briefing: Briefing; legacyReading: boolean; compact?: boolean; onBegin(): void; onNote(note: string): void };
type Page = FirstConfig['pages'][number];
function Passage({ page }: { page: Page }) {
  return <section className="first-reading-passage"><p className="palace-kicker">{page.label}</p><h2>{page.title}</h2>{page.blocks.map((block, i) => block.kind === 'speech' ? <blockquote key={i}><span className="palace-speaker">{block.speaker}</span>{block.text}</blockquote> : <p key={i} className={block.kind === 'summary' ? 'small-note' : undefined}>{block.kind === 'summary' ? '앞뒤 상황 · 원작 요약: ' : ''}{block.text}</p>)}<InformationDialog title="이 대목의 출처"><p>{page.location}</p></InformationDialog></section>;
}
export function EntryReading({ config, reading, briefing, legacyReading, compact = false, onBegin, onNote }: EntryReadingProps) {
  const [first, ...rest] = config.pages;
  const frame = briefing?.frame;
  const simplified = compact && !legacyReading;
  const note = <>
    <label id="first-reading-note-label" htmlFor="first-reading-note">
      {simplified ? config.question : '지금 떠오른 생각 · 쓰지 않아도 괜찮아요.'}
    </label>
    <textarea id="first-reading-note" name="initialThought" rows={2} maxLength={1000}
      aria-describedby="first-reading-help" value={reading.note} onChange={event => onNote(event.currentTarget.value)} />
    <p id="first-reading-help" className="small-note">이 기기에 저장해요. 같은 기기를 쓰는 사람도 볼 수 있어요. 교사나 친구에게 자동 전송하지 않아요.</p>
  </>;
  return <section className={simplified ? 'first-reading-stage first-reading-stage--compact' : 'first-reading-stage'}>
    <p className="palace-kicker">{legacyReading ? '전에 읽던 원작 대목' : '체험 전 원작 읽기'}</p>
    <h1 id="chapter-title" tabIndex={-1}>인물이 마주한 상황 읽기</h1>
    {first ? <Passage page={first} /> : null}
    {rest.length ? <details className="first-reading-more">
      <summary>이어지는 원작 대목 · {rest.length === 1 ? '1대목' : `${rest.length}대목`} 더 읽기</summary>
      {rest.map((page, i) => <Passage key={i} page={page} />)}
    </details> : null}
    {!simplified ? <p className="first-reading-question">{config.question}</p> : null}
    {frame ? <div className="first-reading-role-boundary">
      <InformationDialog title="인물이 되어 시작할 때, 내가 아는 것은?" label="인물의 처지">
        <dl className="role-briefing-facts" data-role-briefing>
          <div><dt>내가 아는 일</dt><dd>{frame.known}</dd></div>
          <div><dt>해 보고 싶은 일</dt><dd>{frame.purpose}</dd></div>
          <div><dt>걸리는 것</dt><dd>{frame.constraint}</dd></div>
          {simplified ? <div><dt>아직 모르는 일</dt><dd data-role-unknown>{frame.unknown}</dd></div> : null}
        </dl>
        <p className="small-note">원작에서 미리 읽은 다른 인물의 속마음은, 체험 속 내가 직접 아는 사실과 달라요.</p>
      </InformationDialog>
      {!simplified ? <InformationDialog title="아직 모르는 것과 앞뒤 상황" label="장면의 상황">
        <p data-role-unknown>{frame.unknown}</p>
        {briefing.lines.map((line, i) => <p key={i}>{line}</p>)}
        <p className="small-note">체험을 시작하는 처지를 정리한 안내예요. 다른 말이나 행동을 선택해도 괜찮아요.</p>
      </InformationDialog> : null}
    </div> : null}
    <form id="first-reading-form" data-first-reading-form
      aria-labelledby={simplified ? 'first-reading-note-summary' : 'first-reading-note-label'}
      onSubmit={event => { event.preventDefault(); onBegin(); }}>
      {simplified ? <details className="first-reading-more">
        <summary id="first-reading-note-summary">떠오른 생각 쓰기 (선택)</summary>{note}
      </details> : note}
    </form>
    <div className="first-reading-actions">
      <Button type="submit" form="first-reading-form" variant="primary" data-first-reading="start">인물이 되어 시작하기</Button>
    </div>
  </section>;
}
