export const princePrototypeEdition = 'prince-three-nights-prototype-v4';
const previousEdition = 'prince-three-nights-prototype-v2';
const supportedEdition = edition => [princePrototypeEdition, previousEdition, 'prince-three-nights-prototype-v3'].includes(edition);
export const princePrototypeStoragePrefix = 'iyagi-internal-prince-three-nights-v2:';

export function createPrincePrototype(id = crypto.randomUUID(), parentId = null, edition = princePrototypeEdition) {
  return { edition, id, parentId, events: [], state: {
    phase: 'n1_context', night: 1, ruby: 1, eyes: 2, agreedNights: 0,
    currentTarget: 'seamstress', history: [], deliveries: [], draft: '',
    closureAction: null, closureReason: null, revision: 0,
  } };
}

export function princePrototypeActions(attempt) {
  if (!supportedEdition(attempt?.edition)) return [];
  const s = attempt.state;
  switch (s.phase) {
    case 'n1_reply': return ['ask_stay', 'finish_request'];
    case 'n1_context': case 'n2_context': return ['request', 'finish_request'];
    case 'n3_context': return s.currentTarget ? ['request', 'finish_request'] : ['continue'];
    case 'target_choice': return ['target_writer', 'target_matchgirl', 'finish_request'];
    case 'n3_request': return ['request', 'change_target'];
    case 'eye_refusal': return ['maintain', 'withdraw'];
    case 'utterance_preview': return ['write', 'confirm', 'change_choice'];
    case 'acceptance': case 'n2_eye_offer': case 'delivery_pending':
    case 'return_response': case 'withdraw_response': return ['continue'];
    case 'closure_sighted': return ['ask_about_egypt', 'say_goodbye'];
    case 'closure_blind': return ['ask_city_report', 'ask_leave_for_egypt'];
    case 'closure_response': return ['read_original'];
    default: return [];
  }
}

function commitNight(s, action, edition) {
  const turnId = `night-${s.night}`;
  if (s.history.some(turn => turn.turnId === turnId)) throw Error('Night already committed');
  s.history.push({ turnId, night: s.night, action, target: action === 'F' ? null : s.currentTarget,
    ...((edition === previousEdition ? action === 'D' && s.draft : s.draft.trim()) ? { authored: s.draft } : {}) });
  if (action === 'D') {
    const gem = s.ruby ? 'ruby' : 'eye';
    if (gem === 'ruby') s.ruby--; else s.eyes--;
    s.deliveries.push({ turnId, night: s.night, gem, recipient: s.currentTarget });
  }
  s.draft = '';
}

function closeNight(s) {
  if (s.night === 3) {
    s.closureReason = s.eyes === 0 ? 'blind_stays' : 'swallow_initiated_departure';
    s.phase = s.eyes === 0 ? 'closure_blind' : 'closure_sighted';
  } else {
    s.night++;
    s.phase = `n${s.night}_context`;
    s.currentTarget = s.night === 2 ? 'writer' : s.history.at(-1).action === 'K' ? null : 'matchgirl';
  }
}

export function advancePrincePrototype(attempt, command) {
  if (!command || command.revision !== attempt.state.revision ||
      !princePrototypeActions(attempt).includes(command.type)) return attempt;
  if (command.type === 'write' && (typeof command.value !== 'string' || command.value.length > 2000)) return attempt;
  const next = structuredClone(attempt), s = next.state;
  switch (command.type) {
    case 'request':
      if (next.edition === princePrototypeEdition && s.phase === 'n1_context') s.phase = 'n1_reply';
      else { s.agreedNights++; s.phase = 'acceptance'; }
      break;
    case 'ask_stay': s.agreedNights++; s.phase = 'acceptance'; break;
    case 'finish_request':
      commitNight(s, 'F', next.edition); s.currentTarget = null;
      s.closureReason = 'student_stop_request'; s.phase = 'closure_sighted'; break;
    case 'target_writer': case 'target_matchgirl':
      s.currentTarget = command.type.slice(7); s.phase = 'n3_request'; break;
    case 'change_target': s.currentTarget = null; s.phase = 'target_choice'; break;
    case 'maintain': s.phase = 'utterance_preview'; break;
    case 'write': s.draft = command.value; break;
    case 'change_choice':
      if (next.edition === previousEdition) { s.draft = ''; s.phase = 'eye_refusal'; }
      else { commitNight(s, 'K', next.edition); s.phase = 'withdraw_response'; }
      break;
    case 'withdraw': commitNight(s, 'K', next.edition); s.phase = 'withdraw_response'; break;
    case 'confirm': s.phase = 'delivery_pending'; break;
    case 'continue':
      if (s.phase === 'acceptance') s.phase = s.night === 1 ? 'delivery_pending' : s.night === 2 ? 'n2_eye_offer' : 'eye_refusal';
      else if (s.phase === 'n2_eye_offer') s.phase = 'eye_refusal';
      else if (s.phase === 'n3_context') s.phase = 'target_choice';
      else if (s.phase === 'delivery_pending') { commitNight(s, 'D', next.edition); s.phase = 'return_response'; }
      else closeNight(s);
      break;
    case 'ask_about_egypt': case 'say_goodbye': case 'ask_city_report': case 'ask_leave_for_egypt':
      s.closureAction = command.type; s.phase = 'closure_response'; break;
    case 'read_original': s.phase = 'reading'; break;
  }
  s.revision++;
  next.events.push({ type: command.type, revision: command.revision,
    ...(command.type === 'write' ? { value: command.value } : {}) });
  return next;
}

export function restorePrincePrototype(record) {
  try {
    if (!supportedEdition(record?.edition) || typeof record.id !== 'string' || !record.id || record.id.length > 100 ||
        !(record.parentId === null || (typeof record.parentId === 'string' && record.parentId && record.parentId.length <= 100 && record.parentId !== record.id)) ||
        !Array.isArray(record.events)) return null;
    let replay = createPrincePrototype(record.id, record.parentId);
    replay.edition = record.edition;
    for (const event of record.events) {
      const next = advancePrincePrototype(replay, event);
      if (next === replay) return null;
      replay = next;
    }
    return JSON.stringify(replay) === JSON.stringify(record) ? replay : null;
  } catch { return null; }
}

export function retryPrinceSecondNight(record, id = crypto.randomUUID()) {
  if (!restorePrincePrototype(record) || id === record.id || typeof id !== 'string' || !id || id.length > 100) return null;
  let replay = createPrincePrototype(id, record.id, record.edition);
  for (const event of record.events) {
    replay = advancePrincePrototype(replay, event);
    if (replay.state.phase === 'n2_context') return replay;
  }
  return null;
}

export function princePrototypeView(attempt) {
  const s = attempt.state;
  return { phase: s.phase, canSeeCity: s.eyes > 0, actions: princePrototypeActions(attempt),
    ornaments: { ruby: s.ruby, eyes: s.eyes }, agreedNights: s.agreedNights,
    deliveries: structuredClone(s.deliveries), closureAction: s.closureAction,
    originalReadingAvailable: s.phase === 'reading' };
}

export function createPrincePrototypeSession(storage, record) {
  const initial = restorePrincePrototype(record);
  if (!initial) throw Error('Invalid prototype record');
  const key = princePrototypeStoragePrefix + initial.id;
  let expectedRaw = storage.getItem(key), current = initial;
  if (expectedRaw !== null) {
    const stored = restorePrincePrototype(JSON.parse(expectedRaw));
    if (!stored || stored.id !== initial.id) throw Error('Invalid stored prototype');
    current = stored;
  }
  return {
    snapshot: () => structuredClone(current),
    dispatch(command) {
      const next = advancePrincePrototype(current, command);
      if (next === current) return { ok: false, reason: 'invalid_or_stale_action' };
      const serialized = JSON.stringify(next);
      try {
        if (storage.getItem(key) !== expectedRaw) return { ok: false, reason: 'storage_changed' };
        storage.setItem(key, serialized);
        if (storage.getItem(key) !== serialized) return { ok: false, reason: 'save_failed' };
      } catch { return { ok: false, reason: 'save_failed' }; }
      expectedRaw = serialized; current = next;
      return { ok: true };
    },
  };
}
