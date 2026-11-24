let roomClient;
let getEpisode;
const listeners = new Set();

export function currentTurnNotice() {
  const state = roomClient?.snapshot;
  if (!state) return '';
  const role = state?.players.find(player => player.id === state.me)?.role;
  const actor = getEpisode(state?.episode)?.scenes[state?.attempt?.actions.length]?.actor;
  const myTurn = location.hash === '#room' && roomClient.connected && state?.phase === 'playing' &&
    !state.paused && (state.activityVersion ? ['first', 'final'].includes(state.stage) && !state.current?.[state.stage] : state.attempt?.stage === 'scene' && role && role === actor);
  const message = myTurn ? '내 차례예요. 닫고 행동을 골라요.' : '';
  return message;
}
export function subscribeTurnNotice(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function updateTurnNotice() {
  const message = currentTurnNotice();
  document.querySelectorAll('[data-room-turn-notice]:not([data-react-turn-notice])').forEach(notice => {
    notice.hidden = !message;
    if (notice.textContent !== message) notice.textContent = message;
  });
}

function notifyTurn() {
  updateTurnNotice();
  listeners.forEach(listener => listener());
}
export function attachRoomTurnNotice(room, episodeLookup) {
  roomClient = room;
  getEpisode = episodeLookup;
  roomClient.subscribe(notifyTurn);
  notifyTurn();
}
window.addEventListener('hashchange', notifyTurn);
