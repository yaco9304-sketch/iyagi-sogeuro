import { princeDiscussionFor } from './prince-discussion.ts';
import type { Turns } from './prince-discussion.ts';

export { princeDiscussionFor };

export function PrinceDiscussion({ turns }: { turns: Turns }) {
  return <div className="pair-discussion">
    <ol><li>{turns[0]}</li><li>{turns[1]}</li></ol>
  </div>;
}
