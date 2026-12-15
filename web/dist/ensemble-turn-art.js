import { responsiveIllustrations } from './ensemble-responsive-art.js';
import { picturePlate } from './ensemble-picture-scenes.js';
import { ensembleArt } from './ensemble-art.js';
import { ensembleArtCatalog as art } from './ensemble-art-catalog.js';
import { turnPlates as plate } from './ensemble-turn-plates.js';
import { reactionVideos } from './reaction-videos.js';
import { dialogueScene, hasClassroomDialogue } from './ensemble-content-v13.js';

function rabbit(view, base, last) {
  const { node, seat, scene, ending } = view;
  if (node === 'turtle-resolve' && last?.node === 'court-presses') {
    if (last.action === 'swear-ask') return [plate['tokki-turtle-listens'], art.t02b];
    if (last.action === 'swear-demand') return [plate['tokki-court-v1'], art.t02b];
  }
  if (node === 'shore' && last?.node === 'turtle-resolve') {
    return last.action === 'scope' ? [plate['tokki-shore-reply'], art.t04] : [art.shore, art.t04];
  }
  if (node === 'palace-rabbit' || ending?.id.startsWith('held-')) {
    if (seat === 0) return [base, plate['chamber-v1']];
    if (base === art.court) return [base, art.t03b];
    return [base, base.src.includes('solitary') ? art.t04 : art.t02b];
  }
  if (node === 'palace-kept' || node === 'court-presses' || node === 'turtle-resolve') {
    return [base, plate['tokki-king-ill-v1'], plate['tokki-court-v1']];
  }
  if (scene === 2) {
    if (last?.action === 'leave' || last?.node === 'shore-goodbye') return [plate['tokki-shore-separation-v1'], art.t04];
    if (node === 'plea' || node === 'last' || node === 'return-report') return [plate['tokki-shore-reply'], art.t04, art.shore];
    return [base, plate['tokki-shore-reply'], art.shore];
  }
  if (['travel-condition', 'turtle-condition', 'escort'].includes(node)) {
    return node === 'escort' ? [art['tokki-doorway'], plate['tokki-threshold']] : [plate['tokki-threshold'], art['tokki-doorway']];
  }
  if (last?.node === 'relay' && seat === 1) return [plate['turtle-court-pov-v1'], plate['tokki-court-v1']];
  if (last?.actor === 0) return [art.t01b, plate['turtle-court-pov-v1'], art.rabbit];
  if (last?.actor === 1) return [last.action === 'quote' ? art.t02b : plate['turtle-court-pov-v1'], plate['tokki-court-v1'], art.court];
  return [base, plate['tokki-court-v1']];
}

function gildong(view, base, last) {
  const { node, seat, scene, ending } = view;
  if (scene === 3) {
    if (ending?.id === 'home-mother' && seat === 0) return [art.mother, plate['gildong-mother-listens']];
    if (node.startsWith('household') || ending?.id.startsWith('home-')) return node === 'household-gildong' ? [plate['gildong-crow'], art['gildong-annex']] : [art['gildong-annex'], plate['gildong-crow']];
    if (seat === 1) return [base, plate['gildong-empty-room']];
    if (node === 'end' && last?.action === 'decoys') return [plate['gildong-decoys'], art['gildong-camp']];
    if ((node === 'end' && last?.action === 'give') || (node === 'name' && last?.action === 'share')) return [plate['gildong-share'], plate['gildong-hwalbin']];
    if (node === 'granary' || node === 'name') return node === 'granary' ? [plate['gildong-north-gate'], art['gildong-storehouse']] : [art['gildong-storehouse'], plate['gildong-north-gate']];
    return node === 'den' ? [art['gildong-camp'], plate['gildong-hwalbin']] : [plate['gildong-hwalbin'], art['gildong-camp']];
  }
  if (scene === 1) return [last?.actor === 0 && node !== 'mother' ? plate['gildong-mother-listens'] : base, seat === 0 ? art['gildong-mother'] : art.mother, plate['gildong-mother-listens']];
  if (node.startsWith('morning')) return [plate['gildong-morning'], plate['gildong-morning-detail']];
  if (node.startsWith('shelter')) return [art['gildong-annex'], art.father];
  if (last?.node === 'permission' && node === 'farewell') return [last.action === 'safe-ask' ? art.h01 : art.h03, art.gildong];
  if (last?.node === 'father' || last?.node === 'father-reason' || last?.node === 'father-listening') {
    const reply = { listen: art.h01, rule: art.h02, comfort: art.h03 };
    return [reply[last.action] ?? base, art.gildong, art.father];
  }
  return [last?.actor === 0 ? art.gildong : base, art.father, art.gildong];
}

function shirt(view, base, last) {
  const { node, seat } = view;
  if (node === 'end' && last?.node === 'after-class') return [plate['shirt-classroom-bench'], plate['shirt-friend-v1']];
  if (node === 'after-class') return [plate['shirt-class-v1'], plate['shirt-exercise']];
  if (node === 'teacher-movement' && seat === 1) return [plate['shirt-friend-v1'], art.s04];
  if (node === 'classroom-practice' || node === 'classroom-reply') return [node === 'classroom-practice' ? plate['shirt-exercise'] : art.s01, plate['teacher-changnam-pov-v2'], art.s01];
  if (node === 'explain' && seat === 0) return [art['shirt-repaired-shoe'], plate['teacher-changnam-pov-v2']];
  if (last?.node === 'teacher') return [base, plate['teacher-changnam-pov-v2'], art.s02];
  if (last?.action === 'join' || last?.action === 'line' || last?.action === 'place') return [plate['shirt-exercise'], plate['shirt-class-v1']];
  if (seat === 0 && ['neighbor-response','shirt-remainder'].includes(node) && view.events.some(e => e.action === 'fire')) return [plate['shirt-clothes-sharing-v1'], art.s04];
  if (node === 'quiet-question' || node === 'teacher-private' || node === 'quiet-answer') {
    if (seat === 1) return [plate['teacher-changnam-pov-v2'], art.s04];
    return node === 'quiet-question' ? [art.s02, art.s03] : [art['shirt-teacher-aside'], art.s02];
  }
  if (view.scene === 2 && ['next-explain','last'].includes(node)) return [base, art.s04, plate['teacher-changnam-pov-v2']];
  if (last) return [last.actor === 0 ? plate['teacher-changnam-pov-v2'] : art.teacher, last.actor === 0 ? art.s04 : art.s02, plate['shirt-class-v1']];
  return [base, plate['shirt-class-v1']];
}

function emperor(view, base, last) {
  const { node, ending } = view;
  if (ending?.id === 'spoke-plainly') return [base, plate['emperor-listening']];
  if (node === 'end' && base.src.includes('e03b')) return [base, art.minister];
  if (base === art.procession || base === art.e04d || (view.scene === 2 && !node.startsWith('exposed-') && !ending)) {
    if (node === 'last' || node === 'king-hears') return [plate['emperor-listening'], art.procession];
    return [base, plate['emperor-listening'], plate['parent-child-pov-v1']];
  }
  if (node === 'loom-notes' || node === 'weavers-press' || node === 'exposed-weavers') return [plate['emperor-weavers'], art.loom];
  if (base === art.loom) return [base, plate['emperor-weavers']];
  if (node.startsWith('inspection') || node === 'minister-witness') return [base, plate['emperor-weavers'], plate['emperor-report-v1']];
  if (node === 'report') return [plate['emperor-private-report'], base, art.minister];
  if (last?.node === 'report') return [last.action === 'truth' ? art.e01 : art.e02, plate['emperor-private-report']];
  return [base, last?.actor === 0 ? art.king : art.minister, art.e03b];
}

function prince(view, base, last) {
  const { node, seat, ending } = view;
  const apart = seat === 1 && (node === 'spring-alone' || ending?.id === 'spring-apart');
  if (apart || base === art['prince-nile']) return [plate['prince-nile-reeds'], art['prince-nile']];
  const blind = seat === 0 && (!base || view.events.some(e => e.node === 'last-answer' && e.action === 'deliver'));
  if (blind) return [plate['prince-stone-ledge'], plate['prince-wind']];
  if (node === 'winter-window' && seat === 0) return [plate['prince-frosted-window'], art['prince-winter']];
  if (base === art['prince-winter']) return [base, plate['prince-frosted-window']];
  if (ending?.id.startsWith('spring-') || node.startsWith('spring-') && node !== 'spring-choice') return [base, plate['prince-stone-ledge']];
  if (base === art['prince-writer-look']) return [base, plate['prince-writer-observation-v1']];
  if (base === art['prince-match-look']) return [base, plate['prince-matchgirl-observation-v5']];
  if (base === art['prince-gold-observe']) return [base, plate['sapphire-roof-v2']];
  if (['ruby-observe','ruby-report'].includes(node) && seat === 1) {
    if (last?.action === 'fan') return [plate['prince-ruby-fan'], art['ruby-room']];
    return [art['ruby-room'], plate['seamstress-lamp']];
  }
  if (base === art['ruby-away']) return [base, art['prince-night-roofs']];
  if (last && !last.private && !ending) {
    const fork = dialogueScene(view.episode, view.edition);
    const action = fork?.node === last.node && fork.lines.some(line => line.id === last.action) ? fork.action : last.action;
    const clip = reactionVideos[`${view.episode}/${last.node}/${action}`];
    // A jewel close-up stays valid only until the jewel moves.
    const jewelChanged = [art.p03b, art.p04, art.p05].includes(base);
    if (clip && !jewelChanged) return [{ src: clip.poster, width: clip.width, height: clip.height, alt: clip.description }, base, plate['prince-stone-ledge']];
  }
  if (node === 'ruby-request' && seat === 0 && !last) return [art['ruby-before'], base];
  if (base === art['prince-night-roofs']) return [base, plate['sapphire-roof-v2']];
  if (base === art.p03b) return [base, plate['prince-one-eye']];
  if (base === art.p05) return [base, plate['prince-gold-shoulder']];
  if (last && !ending && (base === art['ruby-before'] || base === art['ruby-returned'] || base === art.p01 || base === art.p02)) {
    if (last.actor === 1 && ['object','ask','ask-purpose','question','decline'].includes(last.action)) return [art.p02, plate['prince-swallow-pov-v1'], base];
    return [base, plate['prince-swallow-pov-v1'], art['prince-night-roofs']];
  }
  return [base, plate['prince-stone-ledge'], plate['prince-wind']];
}

const illustrations = {
  'palace-draft-v4': rabbit, 'honggildong-v3': gildong, 'happy-prince-v1': prince,
  'everlasting-shirt-v1': shirt, 'emperor-clothes-v1': emperor,
};

// A second view of the same place lets two successive actions change the plate
// without disclosing a distant character's choice.
const companionPlates = {
  shore: art.t04, t04: art.shore, 'tokki-shore-reply': art.shore,
  'tokki-shore-separation-v1': art.t04, 'tokki-court-v1': plate['turtle-court-pov-v1'],
  'seamstress-arrival': plate['seamstress-at-work'], 'seamstress-at-work': plate['seamstress-lamp'],
  'shirt-exercise': art.s01, 'shirt-friend-v1': art.s04,
  'ruby-room': plate['seamstress-lamp'], 'seamstress-lamp': art['ruby-room'],
  'ruby-away': art['prince-night-roofs'], 'ruby-returned': plate['prince-stone-ledge'],
  'prince-night-roofs': art['ruby-away'], 'gildong-mother-listens': art['gildong-mother'],
  mother: plate['gildong-mother-listens'], 'gildong-mother': plate['gildong-mother-listens'],
  s02: art.s01, 'shirt-teacher-aside': art.s02, 'teacher-changnam-pov-v2': art.s04,
  procession: plate['emperor-listening'], 'emperor-listening': art.procession,
  king: plate['emperor-listening'], 'emperor-weavers': plate['emperor-empty-loom'],
};

// Only events visible to this reader reach the illustrator. A solo turn can include
// several partner answers, so compare with the plate shown before the whole turn.
export function turnIllustrations(view) {
  const response = responsiveIllustrations(view);
  if (response) return response;
  const picture = picturePlate(view);
  if (picture) return [plate[picture] || art[picture], companionPlates[picture]].filter(Boolean);
  const base = ensembleArt(view);
  if (!hasClassroomDialogue(view.edition)) return [base];
  return illustrations[view.episode](view, base, view.events.at(-1));
}

// Memories inside a long passage have their own plate. The decision always returns
// to the present scene. Match the first sentence on the fitted page after reflow.
export function passageIllustration(view, start, fallback) {
  if (!hasClassroomDialogue(view.edition) || !view.myTurn || start < 0) return fallback;
  const cues = passageCues[view.episode]?.[view.node];
  if (!cues) return fallback;
  let chosen = fallback;
  for (const [phrase, image] of cues) {
    const offset = view.text.indexOf(phrase);
    if (offset >= 0 && offset <= start) chosen = image ?? fallback;
  }
  return chosen;
}

const passageCues = {
  'honggildong-v3': {
    moon: [['나는 어렸을 때부터', plate['gildong-brothers']], ['집에는 나보다', plate['gildong-brothers']], ['밤에 책상을', null]],
    den: [['문을 밀고 들어가니', plate['gildong-hwalbin']]],
  },
  'palace-draft-v4': {
    claim: [['봄날 산에서', plate['tokki-meet']], ['집에 들러', plate['tokki-rabbit-ride-v2']], ['용궁 문턱', null]],
    relay: [['왕이 왜 나를 보냈는지', plate['tokki-rabbit-ride-v2']], ['토끼가 입을 열자', null]],
  },
  'happy-prince-v1': {
    'ruby-request': [['해가 진 뒤', plate['prince-swallow-pov-v1']], ['사람들은 높은 기둥', plate['prince-pov-v2']], ['작은 집에 창 하나', art['prince-night-roofs']], ['내 발치에 작은 제비', art['ruby-before']]],
  },
  'everlasting-shirt-v1': {
    shoes: [['그렇다고 뭐든', plate['shirt-class-v1']], ['추운 아침', plate['shirt-exercise']], ['처음에는 신발', null]],
  },
  'emperor-clothes-v1': {
    loom: [['그 옷감을 보려면', plate['emperor-wardrobe']], ['임금의 명을 받고', plate['emperor-report-v1']], ['아무것도 보이지', null]],
  },
};

export function turnIllustration(view, previousSrc = '', restoredSrc = '') {
  const plates = turnIllustrations(view);
  return plates.find(plate => plate?.src === restoredSrc)
    ?? plates.find(plate => plate && plate.src !== previousSrc) ?? plates[0];
}
