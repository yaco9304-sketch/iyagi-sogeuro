import { useState, useSyncExternalStore } from 'react';
import type { ReadingStore } from '../services/reading-store.js';
import type { TurnNotice } from '../contracts/preferences.js';

export function Settings({ store, dialog, prince, turnNotice }: { store: ReadingStore; dialog: HTMLDialogElement; prince: boolean; turnNotice: TurnNotice }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const message = useSyncExternalStore(turnNotice.subscribe, turnNotice.getSnapshot, turnNotice.getSnapshot);
  const [page, setPage] = useState('reading');
  const p = state.preferences, audio = state.audio.kind === 'ready' ? state.audio.value : null;
  const scaleOutput = prince ? 'prince-scale' : 'text-size-output';
  return <>
    <div className="dialog-header"><h2 id="settings-title">편안하게 읽기</h2><button className="close-button" type="button" autoFocus aria-label="설정 닫기" onClick={() => dialog.close()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" /></svg></button></div>
    <div className="dialog-body">
      <p className="small-note" data-room-turn-notice data-react-turn-notice role="status" hidden={!message}>{message}</p>
      <nav className="settings-pages" aria-label="설정 종류">{[['reading', '읽기'], ['screen', '화면'], ['sound', '소리']].map(([id, title]) => <button key={id} type="button" data-setting-page={id} aria-pressed={page === id} onClick={() => setPage(id || 'reading')}>{title}</button>)}</nav>
      <section data-settings-section="reading" hidden={page !== 'reading'}>
        <label className="setting-label" htmlFor="text-size">글자 크기 <output id={scaleOutput} htmlFor="text-size">{p.scale}%</output></label>
        <input id="text-size" name="scale" type="range" min="100" max="125" step="5" value={p.scale} onChange={e => store.update({ ...p, scale: Number(e.currentTarget.value) })} />
        <p className="reading-preview">나는 잠시 멈추고, 다음 말을 골랐어요.</p>
        <label className="setting-label" htmlFor="line-spacing">줄 간격</label><select id="line-spacing" name="spacing" value={p.spacing} onChange={e => store.update({ ...p, spacing: e.currentTarget.value })}><option value="comfortable">보통</option><option value="wide">넓게</option></select>
        <label className="setting-label" htmlFor="reading-background">읽기 배경</label><select id="reading-background" name="contrast" value={p.contrast} onChange={e => store.update({ ...p, contrast: e.currentTarget.value })}><option value="paper">작품별 종이</option><option value="contrast">선명한 대비</option></select>
      </section>
      <section data-settings-section="screen" hidden={page !== 'screen'}><label className="setting-label" htmlFor="motion-preference">화면 움직임</label><select id="motion-preference" name="motion" value={p.motion} onChange={e => store.update({ ...p, motion: e.currentTarget.value })}><option value="system">기기 설정 따르기</option><option value="reduce">움직임 줄이기</option></select></section>
      <section data-settings-section="sound" hidden={page !== 'sound'} aria-label="소리 설정">
        <h3>배경 음악</h3><button id="music-toggle" className="solid-button" type="button" disabled={!audio} onClick={store.toggleMusic}>{audio?.armed ? '음악 끄기' : '음악 켜기'}</button>
        <p id="music-status" className="small-note" role="status">{audio?.message || (state.audio.kind === 'loading' ? '음악을 준비하고 있어요.' : '지금은 음악을 켤 수 없어요.')}</p>
        <p className="small-note">모둠에서는 한 기기만 켜요.</p>
        <label className="setting-label" htmlFor="music-volume">음량 <output id="music-volume-output" htmlFor="music-volume">{audio?.volume ?? 30}%</output></label><input id="music-volume" type="range" min="0" max="100" step="1" value={audio?.volume ?? 30} disabled={!audio} onChange={e => store.setVolume(Number(e.currentTarget.value))} />
        <p id="music-save-notice" className="small-note" role="status">{audio?.notice}</p>
        <details className="music-source" hidden={!audio}><summary>음악 출처</summary><p id="music-credit">{audio && <>{audio.track.attribution}<br /><a href={audio.track.sourcePage} target="_blank" rel="noopener noreferrer">곡 페이지</a> · <a href={audio.track.licenseUrl} target="_blank" rel="noopener noreferrer">라이선스</a> · {audio.track.modification}</>}</p></details>
        <section aria-label="효과음 설정"><hr /><h3>효과음</h3><button id="effects-toggle" type="button" className="solid-button" disabled={!audio} aria-pressed={audio?.effects.enabled ?? false} onClick={store.toggleEffects}>{audio?.effects.enabled ? '효과음 끄기' : '효과음 켜기'}</button><p className="small-note">책을 펼치거나 말을 확정할 때 짧게 들려요.</p>
          <label className="setting-label" htmlFor="effects-volume">효과음 크기 <output id="effects-volume-output" htmlFor="effects-volume">{audio?.effects.volume ?? 25}%</output></label><input id="effects-volume" type="range" min="0" max="100" step="1" value={audio?.effects.volume ?? 25} disabled={!audio} onChange={e => store.setEffectsVolume(Number(e.currentTarget.value))} /><p id="effects-save-notice" className="small-note" role="status">{audio?.effects.notice}</p>
          <details><summary>효과음 출처</summary><p><a href="https://opengameart.org/content/10-book-page-flips" target="_blank" rel="noopener noreferrer">책장 녹음 — StarNinjas</a> · <a href="https://kenney.nl/assets/interface-sounds" target="_blank" rel="noopener noreferrer">클릭 — Kenney</a> · CC0 · 음량 조정</p></details>
        </section>
      </section>
    </div>
    <div className="dialog-footer"><button className="text-button" type="button" id={prince ? 'prince-reset-settings' : 'reset-settings'} onClick={store.reset}>기본값으로</button><button className="solid-button" type="button" onClick={() => dialog.close()}>이대로 읽기</button></div>
    <p id="save-notice" data-reading-status className="save-notice" role="status">{state.notice}</p>
  </>;
}
