import {createPrincePrototype,advancePrincePrototype,restorePrincePrototype} from './prince-three-nights.js';

function secondNight(record) {
  let replay=createPrincePrototype(record.id,record.parentId,record.edition),start=null;
  for(const event of record.events){
    replay=advancePrincePrototype(replay,event);
    if(!start && replay.state.phase==='n2_context') start=structuredClone(replay.state);
    if(replay.state.history.some(turn=>turn.night===2)) return {start,result:replay.state,turn:replay.state.history.find(turn=>turn.night===2)};
  }
  return null;
}

// Compare the first committed second-night result, not the later ending or a guessed counterfactual.
export function princeReplayComparison(parent,child) {
  if(!restorePrincePrototype(parent) || !restorePrincePrototype(child) || child.parentId!==parent.id || child.edition!==parent.edition) return null;
  const before=secondNight(parent),after=secondNight(child);
  if(!before?.start || !after?.start || JSON.stringify(before.start)!==JSON.stringify(after.start)) return null;
  return {start:before.start,before,after,sameAction:before.turn.action===after.turn.action && before.turn.target===after.turn.target};
}
