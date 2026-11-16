import { roomClient } from './room-client.js';
import { getEpisode } from './episode-registry.js';

export function currentTurnNotice() {
  const state = roomClient.snapshot;
  const role = state?.players.find(player => player.id === state.me)?.role;
  const actor = getEpisode(state?.episode)?.scenes[state?.attempt?.actions.length]?.actor;
  const myTurn = location.hash === '#room' && roomClient.connected && state?.phase === 'playing' &&
    !state.paused && (state.activityVersion ? ['first', 'final'].includes(state.stage) && !state.current?.[state.stage] : state.attempt?.stage === 'scene' && role && role === actor);
  const message = myTurn ? '내 차례예요. 닫고 행동을 골라요.' : '';
  return message;
}
export function subscribeTurnNotice(listener) {
  const unsubscribe = roomClient.subscribe(listener);
  window.addEventListener('hashchange', listener);
  return () => { unsubscribe(); window.removeEventListener('hashchange', listener); };
}
function updateTurnNotice() {
  const message = currentTurnNotice();
  document.querySelectorAll('[data-room-turn-notice]:not([data-react-turn-notice])').forEach(notice => {
    notice.hidden = !message;
    if (notice.textContent !== message) notice.textContent = message;
  });
}

roomClient.subscribe(updateTurnNotice);
window.addEventListener('hashchange', updateTurnNotice);
updateTurnNotice();
