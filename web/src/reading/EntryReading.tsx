import { Button } from "../components/Button.js";
import { InformationDialog } from "../components/InformationDialog.js";
import type { Briefing, FirstConfig, FirstReadingState } from '../contracts/ensemble.js';

export type EntryReadingProps = { config: FirstConfig; reading: Pick<FirstReadingState, 'note'>; briefing: Briefing; legacyReading: boolean; compact?: boolean; onBegin(): void; onNote(note: string): void };
type Page = FirstConfig['pages'][number];
function Passage({ page }: { page: Page }) {
  return <section className="first-reading-passage"><div className="first-reading-passage-head"><h2>{page.title}</h2><span className="palace-kicker">{page.label}</span></div>{page.blocks.map((block, i) => block.kind === 'speech' ? <blockquote key={i}><span className="palace-speaker">{block.speaker}</span>{block.text}</blockquote> : <p key={i} className={block.kind === 'summary' ? 'small-note' : undefined}>{block.kind === 'summary' ? '앞뒤 상황 · 원작 요약: ' : ''}{block.text}</p>)}<div className="first-reading-source"><InformationDialog title="이 대목의 출처"><p>{page.location}</p></InformationDialog></div></section>;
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
  return <section className={simplified ? 'first-reading-stage first-reading-stage--compact first-reading-spread' : 'first-reading-stage first-reading-spread'}>
    <div className="first-reading-left">
      <header className="first-reading-header">
        <p className="palace-kicker">{legacyReading ? '전에 읽던 원작 대목' : '체험 전 원작 읽기'}</p>
        <h1 id="chapter-title" tabIndex={-1}>인물이 마주한 상황 읽기</h1>
      </header>
      {frame ? <div className="first-reading-role-boundary first-reading-situation-card">
        <h2 className="first-reading-situation-title">인물이 놓인 처지</h2>
        <dl className="role-briefing-facts" data-role-briefing>
          <div><dt>내가 아는 일</dt><dd>{frame.known}</dd></div>
          <div><dt>해 보고 싶은 일</dt><dd>{frame.purpose}</dd></div>
          <div><dt>걸리는 것</dt><dd>{frame.constraint}</dd></div>
          <div><dt>아직 모르는 일</dt><dd data-role-unknown>{frame.unknown}</dd></div>
        </dl>
        {!simplified && briefing.lines.length ? <div className="first-reading-situation-lines">{briefing.lines.map((line, i) => <p key={i} className="small-note">{line}</p>)}</div> : null}
        <p className="small-note first-reading-boundary-note">원작에서 미리 읽은 다른 인물의 속마음은, 체험 속 내가 직접 아는 사실과 달라요.</p>
      </div> : null}
      <form id="first-reading-form" data-first-reading-form
        aria-labelledby={simplified ? 'first-reading-note-summary' : 'first-reading-note-label'}
        onSubmit={event => { event.preventDefault(); onBegin(); }}>
        {simplified ? <details className="first-reading-more first-reading-note-box">
          <summary id="first-reading-note-summary">떠오른 생각 쓰기 (선택)</summary>{note}
        </details> : note}
      </form>
    </div>
    <div className="first-reading-right">
      <div className="first-reading-book-body">
        {first ? <Passage page={first} /> : null}
        {rest.length ? <details className="first-reading-more first-reading-extra-passages">
          <summary>이어지는 원작 대목 · {rest.length === 1 ? '1대목' : `${rest.length}대목`} 더 읽기</summary>
          {rest.map((page, i) => <Passage key={i} page={page} />)}
        </details> : null}
        {config.question ? <p className="first-reading-question"><strong>읽으며 생각해 보기:</strong> {config.question}</p> : null}
      </div>
      <div className="first-reading-actions">
        <Button type="submit" form="first-reading-form" variant="primary" data-first-reading="start">인물이 되어 시작하기</Button>
      </div>
    </div>
  </section>;
}
