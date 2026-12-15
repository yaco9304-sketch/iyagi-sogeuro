const rabbit='palace-draft-v4', family='honggildong-v3', prince='happy-prince-v1',
 school='everlasting-shirt-v1', emperor='emperor-clothes-v1';
// Same public partner reply (or no reply), same subsequent choices in the baseline.
// Only the student's own outgoing message is excluded from the comparison.
export const echoCases = [
 [family,0,'wish rule','reply','reason leave'],
 [rabbit,1,'liver separate-evidence claim','evidence-report','both quote'],
 [rabbit,0,'stop relay swear-demand mission rabbit-water turtle-sand','shore','reveal hear'],
 [family,0,'ask explain-fear','gildong-rule-answer','difference separate finish'],
 [family,0,'wish rule reason wish stay','parting','regret ask'],
 [family,0,'wish rule reason threat why threat stay','gildong-mother-decision','explain uncertain'],
 [family,0,'wish rule reason wish stay tell safe-tell','farewell','thanks worry wish'],
 [family,1,'wish rule leave relay-father','mother-heard','ask-rule hear'],
 [family,1,'wish comfort reason relay-father ask-sorry threat stay sit ask-shelter offer stay hear stay-again','household','watch talk'],
 [prince,0,'request question explain accept deliver thimble fan child-word','ruby-prince-message','ask-child send-thanks'],
 [prince,0,'request question explain accept deliver thimble fan child-word ask-child stay request-tell object ask deliver detail heard stay request deliver detail grateful stay tell','gold','request report-back'],
 [prince,1,'request question explain decline bird','egypt','forget wonder'],
 [prince,1,'request accept deliver fan','ruby-report','report brief'],
 [prince,1,'request accept deliver fan report stay request-tell','eye-answer','object ask-purpose'],
 [school,1,'greet fire private','teacher','listen question'],
 [school,1,'ask show-movement join propose allow join','teacher-follow','acknowledge listen'],
 [school,1,'ask show-movement join propose private mother','teacher-private','keep-jacket time'],
 [school,1,'greet fire private listen invite-line pass remember separate ask limit','teacher-boundary','respect later'],
 [emperor,0,'look truth inspect check witness heard admit','truth-response','confirm own'],
 [emperor,1,'separate-notes both compare inspect praise to-crowd follow','last','continue ask']
];

// Executed in an isolated browser profile. Capture utterances without a speech service.
export function captureNarration() {
 window.narrated = [];
 Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {
  constructor(text){this.text=text;}
 }});
 Object.defineProperty(window,'speechSynthesis',{value:{
  getVoices:()=>[], speak:line=>window.narrated.push(line.text), cancel:()=>{},
 }});
}
