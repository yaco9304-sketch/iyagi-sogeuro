import type { PlayedFork } from '../services/played-fork.ts';

export function PlayedPaths({ fork }: { fork: PlayedFork }) {
  return <dl className="played-paths" aria-label={fork.scene + '에서 다르게 고른 두 선택'} data-fork-turn={fork.id}>
    {[fork.previous, fork.current].map((side, index) => <div key={index}>
      <dt>{index === 0 ? '지난번 선택' : '이번 선택'}</dt>
      <dd>{side.action}</dd>
      <dd>{side.result}</dd>
    </div>)}
  </dl>;
}
