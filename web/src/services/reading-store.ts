import { defaultReading, readingPreferences } from '../contracts/preferences.js';
import type { ReadingPreferences } from '../contracts/preferences.js';
import type { MusicSession } from './music-session.js';

type AudioState = { kind: 'loading' } | { kind: 'unavailable' } | { kind: 'ready'; value: ReturnType<MusicSession['state']> };
type Snapshot = { preferences: ReadingPreferences; notice: string; audio: AudioState };

export function createReadingStore({ assetBase, autoplay = false }: { assetBase: URL; autoplay?: boolean }) {
  let stored: Record<string, unknown> = {};
  try {
    const value: unknown = JSON.parse(localStorage.getItem('iyagi-reading-settings') || 'null');
    if (value && typeof value === 'object' && !Array.isArray(value)) stored = Object.fromEntries(Object.entries(value));
  } catch {}
  let snapshot: Snapshot = { preferences: readingPreferences(stored), notice: '', audio: { kind: 'loading' } };
  let session: MusicSession | undefined, resetRequested = false, disposed = false;
  const subscribers = new Set<() => void>(), motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const emit = () => subscribers.forEach(listener => listener());
  function apply() {
    const { preferences } = snapshot, root = document.documentElement;
    root.style.setProperty('--read-scale', String(preferences.scale / 100));
    root.dataset.motion = preferences.motion === 'reduce' || motionQuery.matches ? 'reduce' : 'normal';
    root.dataset.spacing = preferences.spacing; root.dataset.contrast = preferences.contrast;
  }
  function save(preferences: ReadingPreferences) {
    let notice = '';
    try { localStorage.setItem('iyagi-reading-settings', JSON.stringify({ ...stored, ...preferences })); }
    catch { notice = '지금 선택한 설정은 이 화면을 이용하는 동안 적용돼요.'; }
    snapshot = { ...snapshot, preferences, notice }; apply(); emit();
  }
  const audioChanged = () => { if (session && !disposed) { snapshot = { ...snapshot, audio: { kind: 'ready', value: session.state() } }; emit(); } };
  const systemMotionChanged = () => { apply(); emit(); };
  motionQuery.addEventListener('change', systemMotionChanged); apply();
  void import('./music-session.js').then(({ createMusicSession }) => {
    if (disposed) return;
    session = createMusicSession({ assetBase, autoplay: autoplay && !resetRequested, changed: audioChanged });
    if (resetRequested) session.reset();
    audioChanged(); void session.start();
  }).catch(() => { if (!disposed) { snapshot = { ...snapshot, audio: { kind: 'unavailable' } }; emit(); } });
  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) { subscribers.add(listener); return () => { subscribers.delete(listener); }; },
    update(value: unknown) { save(readingPreferences(value)); },
    reset() { resetRequested = true; save({ ...defaultReading }); if (session) session.reset(); else {
      try { localStorage.setItem('iyagi-music-volume', '30'); localStorage.setItem('iyagi-sound-effects', JSON.stringify({ enabled: false, volume: 25 })); } catch {}
    } },
    toggleMusic: () => session?.toggle(), setVolume: (value: number) => session?.setVolume(value),
    toggleEffects: () => { if (session) session.configureEffects({ enabled: !session.state().effects.enabled }); },
    setEffectsVolume: (value: number) => session?.configureEffects({ volume: value }),
    dispose() { disposed = true; motionQuery.removeEventListener('change', systemMotionChanged); session?.dispose(); subscribers.clear(); },
  };
}
export type ReadingStore = ReturnType<typeof createReadingStore>;
