import { useEffect, useRef, useState } from 'react';
import { playEffect } from '../../dist/sound-effects.js';

export function ReadAloud({text}: {text:string}) {
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  const [playing, setPlaying] = useState(false), [message, inform] = useState('');
  const synth = typeof window === 'undefined' ? undefined : window.speechSynthesis;
  useEffect(() => {
    synth?.getVoices();
    setPlaying(false); inform('');
    return () => {
      if (active.current) { active.current = null; synth?.cancel(); }
    };
  }, [synth, text]);
  function toggle() {
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      inform('이 브라우저에서는 읽어 주기를 사용할 수 없어요.'); return;
    }
    if (active.current) { active.current = null; synth.cancel(); setPlaying(false); return; }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    const voices = synth.getVoices().filter(v => /^ko\b/i.test(v.lang));
    const voice = voices.find(v => v.localService) ?? voices[0];
    if (voice) utterance.voice = voice;
    function finish(failed: boolean) {
      if (active.current !== utterance) return;
      active.current = null; setPlaying(false);
      if (failed) inform('소리를 재생하지 못했어요. 기기의 한국어 음성을 확인해 주세요.');
    }
    utterance.onend = () => finish(false);
    utterance.onerror = () => finish(true);
    playEffect('stop');
    active.current = utterance; inform(''); setPlaying(true); synth.speak(utterance);
  }
  return <><button type="button" disabled={!text.trim()} aria-pressed={playing} onClick={toggle}>{playing ? '읽기 멈추기' : '이 쪽 읽어 주기'}</button>{message && <small role="status">{message}</small>}</>;
}
