import { useState } from 'react';

export function CopyInviteLink({ href, label, id }: { href: string; label: string; id?: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  async function copy() {
    try {
      await navigator.clipboard.writeText(href);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }
  return <>
    <button type="button" id={id} onClick={copy}>{label}</button>
    {status === 'copied' && <span role="status">참가 링크를 복사했어요.</span>}
    {status === 'manual' && <label>복사할 참가 주소<input readOnly value={href} onFocus={e => e.currentTarget.select()} /></label>}
  </>;
}
