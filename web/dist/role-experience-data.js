// N5 role manuscripts. Register only after the per-role source and path checks.
import { gildongReading, gildongSourceNote } from './gildong-reading.js';
import { shirtMotherReading } from './representative-readings.js';
import { originalPages, provenance } from './tokki-experience-data.js';
import { additionalSceneArt } from './scene-art-assets.js';
const made = { kind: 'new', note: '이 선택 뒤에 이어지도록 새로 만든 가상 대화예요.' };
export const adapted = (scene, location, note = '원작의 말과 상황을 짧게 바꾸어 이 대화에 놓았어요.') => ({ kind: 'adapted', scene, location, note });
export const say = (speaker, text, origin = made) => ({ speaker, text, origin });
export const n = text => ({ kind: 'narration', text }), s = (speaker, text) => ({ kind: 'speech', speaker, text });
export const reading = (id, title, pages, context, location, question, help, actions) => ({ id, passage: id, title, pages, context, location, question, help, actions, momentPriority: actions,
  readingLabel: '제작진 현대어 옮김', time: '원작에서 · 해당 장면 발췌', comparePage: 0,
  reading: pages.flat().map(p => p.kind === 'speech' ? `${p.speaker}: “${p.text}”` : p.text).join('\n\n') });
export const portrait = (file, alt) => ({ src: `assets/portraits/${file}.jpg`, width: 1024, height: 1024, alt, portrait: true });
const scene = (episode, id, alt) => ({ ...additionalSceneArt[episode][id], alt });
export const work = value => ({ flexibleMeaning: true, start: 'start', textOrigins: { opening: 'adapted', observation: 'new', endings: 'new', speech: 'new' },
  sourceNote: '기준 원전에서 새로 옮긴 발췌예요. 현대 출판 번역본은 쓰지 않았어요. 위키문헌 전사·편집을 바탕으로 옮긴 부분의 이용 조건은 기준 원작과 출처 이력을 따라요.', ...value });
const kingIds = ['rk-proof', 'rk-doubt', 'rk-send'];
const fatherIds = ['hf-listen', 'hf-rule', 'hf-ask'];
const motherIds = ['hm-listen', 'hm-stay', 'hm-plan'];
const teacherIds = ['st-stop', 'st-private', 'st-praise'];
const shirtMotherIds = ['sm-clothes', 'sm-warm', 'sm-road'];
const emperorIds = ['ek-delay', 'ek-agree', 'ek-private'];
const parentIds = ['ep-repeat', 'ep-ask', 'ep-quiet'];
export const kingClaim = adapted('간을 따로 둔다고 장담하는 토끼', '『토생전』 PDF27쪽', '토끼의 증거가 분명하다는 말을 짧게 바꾸었어요.');
export const kingReading = reading('role-king-proof', '의심하고 되묻는 용왕', [
 [n('줄거리 요약: 토끼가 간을 몸 밖에 두었다고 말하자 자라가 반박하고, 용왕도 의심한다.'), s('용왕', originalPages[0].text)],
 [n('줄거리 요약: 몇 쪽 뒤, 토끼는 물러서지 않고 다시 말한다.'), s('토끼', originalPages[1].blocks[0].text), s('용왕', originalPages[1].blocks[1].text)],
], '토끼는 간을 몸 밖에 두었다고 주장해요. 23쪽의 의심과 27쪽의 장담·되물음을 두 쪽으로 나누어 옮겼어요. 사이의 줄거리는 요약이에요.', '『토생전』 PDF23·27쪽 · 제작진 현대어 풀이',
 '용왕이 의심하며 되묻는 말은 어떻게 들리나요?', '용왕이 토끼를 믿었다고 단정하기 전에, 의심하는 말과 증거를 묻는 말을 짚어 보세요. 간을 따로 두었다는 말은 작품 속 토끼의 주장이지 몸에 관한 사실이 아니에요.', kingIds);
const fatherReading = { ...gildongReading, id: 'role-father-moon', passage: 'role-father-moon', actions: fatherIds, momentPriority: fatherIds,
 question: '아버지가 속으로 느낀 마음과 실제 한 말은 어떻게 다가오나요?', help: '길동이 가엾고 버릇이 나빠질까 걱정했다는 마음은 서술자가 밝혀 줘요. 그 마음과 꾸짖는 말을 함께 읽어 보세요. 신분을 내세운 말에 동의해야 하는 것은 아니에요.' };
const motherReading = reading('role-mother-leaving', '떠나겠다는 말을 들은 어머니', [
 [n('잠들지 못하던 길동이 어느 날 어머니를 찾아와 울며 말했다.'), s('길동', '남에게 천대받는 일을 견딜 수가 없습니다. 어머니 곁을 떠나려 하니, 저를 걱정하지 마시고 몸을 잘 돌보십시오.')],
 [n('어머니가 그 말을 듣고 크게 놀랐다.'), s('어머니', '재상 집안에 종에게서 태어난 사람이 너뿐만이 아니거늘, 어찌 좁은 마음을 먹어 어미의 마음을 태우느냐.'), n('길동은 떠나려는 뜻을 더 말했고, 어머니도 슬퍼했다.')],
], '달밤의 아버지 대화보다 뒤, 길동이 떠날 생각을 어머니에게 알리는 장면의 발췌예요.', '홍길동전30장 경판본 · 보관 전사본1104–1116행, 중간의 옛 인물 이야기와 집안 위협 설명은 생략',
 '크게 놀란 어머니의 말은 길동에게 어떻게 들렸을까요?', '크게 놀라고 슬퍼했다는 것은 작품이 밝혀요. “마음을 태우느냐”라는 표현에서 느낀 것과, 어머니가 다른 방법으로 답한 내 체험을 나누어 읽어 보세요.', motherIds);
const teacherReading = reading('role-teacher-shirt', '무서운 말과 다정한 말 사이', [
 [s('선생님', '벗어랏!'), n('창남이가 웃옷을 벗자 안에 입은 셔츠가 없었다. 선생님은 깜짝 놀라고 아이들은 웃었다.'), s('선생님', '왜 셔츠를 안 입었니?'), s('창남', '없어서 못 입었습니다.')],
 [n('선생님의 눈에 눈물이 돌고 학생들의 웃음도 갑자기 사라졌다.'), s('선생님', '창남아, 정말 셔츠가 없니?'), s('창남', '오늘하고 내일만 없습니다. 모레는 인천에서 형님이 올라와 사 줍니다.')],
 [n('선생님은 물러서서 학생들 앞에 큰 소리로 말했다.'), s('선생님', '창남이는 오늘 웃옷을 입고 해도 용서한다. 모두 창남이처럼 용감한 사람이 되란 말이다. 추운 날 셔츠 없이 학교에 온 그 용기와 의기가 좋단 말이다.')],
], '체조 시간에 셔츠가 없는 줄 알게 된 선생님의 반응이에요. 마지막 긴 칭찬은 일부를 골라 옮겼어요.', '만년 셔츠 전사본3절 · 보관 TXT1108–1140행',
 '창남이를 부르는 선생님의 말은 앞뒤에서 어떻게 달라지나요?', '눈물이 돌았다는 것은 서술이에요. “벗어랏”, “용서한다”, “용감한 사람” 중 마음에 걸린 말을 짚어 보세요. 공개 칭찬은 작품 속 선생님의 평가이며, 프로그램이 내 선택에 붙이는 점수가 아니에요.', teacherIds);
const shirtMomReading = { ...shirtMotherReading, id: 'role-shirt-mother', passage: 'role-shirt-mother', actions: shirtMotherIds, momentPriority: shirtMotherIds,
 context: '창남이가 나중에 학교에서, 어머니께 셔츠를 드렸던 지난 아침의 말을 들려줘요. 어머니가 운동장에서 말하는 장면이 아니에요.',
 time: '원작에서 · 창남이 전한 지난 아침', question: '어머니가 아는 사정과 창남이가 전한 사정은 어떻게 다를까요?',
 help: '어머니는 창남이에게 셔츠가 두 벌 남았다는 말을 들었어요. 한 벌뿐이었다는 사실은 나중에 창남이가 들려줘요. 서로 아는 것이 다른 자리에서 “둘을 포개 입을 것을”이라는 말이 어떻게 들리는지 읽어 보세요. 거짓말을 밝혀야 끝나는 활동은 아니에요.' };
const emperorReading = reading('role-emperor-loom', '아무것도 보이지 않는 임금', [
 [n('임금은 신하들을 데리고 직공에게 갔다. 먼저 다녀간 두 신하가 빈 베틀을 가리키며 무늬와 색을 보라고 했다.'), s('임금의 속생각', '아무것도 보이지 않잖아! 내가 어리석은가? 임금 노릇을 할 자격이 없나? 이보다 무서운 일은 없을 거야!')],
 [s('임금', '오, 아주 아름답구나! 내 마음에 몹시 든다!'), n('임금은 만족한 듯 고개를 끄덕였고, 아무것도 안 보인다는 말은 하지 않았다. 따르던 신하들도 아무것도 보지 못했지만 아름답다고 말했다. 그들은 다가오는 큰 행진에서 이 옷을 처음 입으라고 권했다.')],
], '두 신하가 먼저 다녀간 뒤, 임금이 직접 베틀을 찾아간 장면이에요.', 'Keiserens nye Klæder · 보관 덴마크어 TXT1034–1038행',
 '임금의 속생각과 겉으로 한 칭찬은 어떻게 느껴지나요?', '자격이 없을지 모른다는 말은 임금의 두려움이지 사실이 아니에요. 만족한 듯 고개를 끄덕이는 모습과 말하지 않은 것을 함께 읽어 보세요. 임금이 확인을 늦추거나 다시 묻는 길은 가상 전개예요.', emperorIds);
const parentReading = reading('role-parent-voice', '아이의 말이 사람들 사이로 번진다', [
 [n('사람들이 임금의 새 옷을 칭찬했다.'), s('아이', '그런데 아무것도 안 입었잖아요.'), s('아버지', '세상에, 저 순진한 아이의 목소리를 들어 보시오.'), n('한 사람이 다른 사람에게 아이의 말을 속삭여 전했다.')],
 [n('마침내 사람들이 임금이 아무것도 입지 않았다고 소리쳤다. 임금은 그들의 말이 맞는 듯해 움찔했지만 생각했다.'), s('임금의 속생각', '이제는 행진을 끝까지 해야 해.'), n('시종들은 있지도 않은 옷자락을 계속 들고 갔다.')],
], '아버지의 말을 뒤따라 사람들이 아이의 말을 전하는 짧은 대목이에요. 다음 쪽은 임금의 뒤 반응이에요.', 'Keiserens nye Klæder · 보관 덴마크어 TXT1058–1062행',
 '아버지가 아이의 말을 받아 전하는 모습은 어떻게 보이나요?', '원작은 아버지가 직접 옷을 보았는지나 속마음을 밝혀 주지 않아요. 밝힌 말과 사람들이 전하는 행동에서 느낀 것을 이야기해 보세요. 다음 쪽의 임금 반응을 내가 직접 만든 결과라고 여기지는 말아요.', parentIds);

export const roleWorks = [
 work({ episode: 'palace-draft-v4', role: 'king', roleName: '용왕', version: 'king-perspective-v1', title: '의심과 다급함 사이', location: '용궁 · 토끼의 말을 들은 뒤', sourceNote: provenance.rightsNote, art: portrait('rabbit','내 앞에서 말하는 토끼의 얼굴'),
  opening: ['병이 깊어져 왕좌에 기대어 있다. 자라가 데려온 토끼는 간을 산에 두고 왔다고 한다.', '병은 고치고 싶지만 토끼의 말을 어떻게 확인할지 아직 모르겠다.'], speakers: { rabbit: '토끼', turtle: '자라' },
  sourceExplanation: '토끼의 장담과 용왕의 의심에서 시작한 가상 대화예요. 내가 고르는 말과 자라에게 확인하는 길은 새로 꾸몄어요. 토끼의 장담을 짧게 바꾼 말 외의 반응은 새 전개예요.',
  nodes: {
   start: { title:'토끼가 간을 산에 두었다고 한다.',observation:'자라와 토끼가 내 앞에 있다.',line:say('rabbit','간을 따로 두고 다닌다는 증거가 분명합니다.',kingClaim),question:'용왕인 나는 무엇부터 확인할까?',choices:[
    {id:'rk-proof',label:'무슨 증거인지 묻기',speech:'어떤 증거가 있느냐?',sets:{proofAsked:true},reply:say('rabbit','산에 가서 확인하게 해 주십시오.'),next:'check'},
    {id:'rk-doubt',label:'몸 밖에 두었다는 말을 의심하기',speech:'몸 밖에 간을 둔다는 말을 바로 믿기 어렵구나.',reply:say('rabbit','육지에 가야 제 말을 확인할 수 있습니다.'),next:'check'},
    {id:'rk-send',label:'자라와 함께 가서 확인하게 하기',speech:'자라와 함께 가서 간이 있는지 확인하라.',sets:{escortNamed:true},reply:say('turtle','토끼와 함께 가라는 말씀이십니까?'),next:'check'},
   ]},
   check: {title:'보내기 전에 남은 물음이 있다.',observation:'토끼는 육지에 가야 한다고 한다. 확인된 간은 아직 없다.',question:'이 말을 듣고 어떻게 할까?',choices:[
    {id:'rk-together',label:'둘이 확인한 뒤 돌아오게 하기',speech:'둘이 함께 확인한 뒤 돌아오너라.',reply:say('turtle','명에 따라 함께 확인하러 가겠습니다.'),after:{'rk-proof':say('turtle','증거를 물으셨지요. 함께 가서 확인하겠습니다.')},next:'sent'},
    {id:'rk-turtle',label:'자라가 듣고 온 사정을 먼저 묻기',speech:'자라야, 토끼를 데려올 때 무슨 말을 들었느냐?',reply:say('turtle','토끼를 데려왔지만 간이 어디 있는지는 직접 보지 못했습니다.'),next:'waiting'},
    {id:'rk-wait',label:'지금은 보내지 않고 더 듣기',speech:'아직 보내겠다고 정하지 않겠다. 더 들어 보자.',reply:say('rabbit','제 말을 더 들으시겠습니까?'),after:{'rk-send':say('turtle','함께 가라는 명은 잠시 미루시는 것입니까?')},next:'waiting'},
   ]},
  }, endings:{sent:{title:'자라가 토끼 곁으로 간다.',text:'확인하러 보내기로 했다. 간을 가져왔다는 소식은 아직 듣지 못했다.'},waiting:{title:'아직 답을 기다리는 용궁',text:'토끼와 자라가 내 앞에 남아 있다. 급한 마음과 확인하지 못한 말이 함께 남는다.'}},readings:[kingReading] }),
 work({ episode:'honggildong-v3',role:'father',roleName:'아버지',version:'father-perspective-v1',title:'측은한 마음, 엄한 말',location:'길동과 마주한 달밤',art:portrait('gildong','내 앞에서 말하는 길동의 얼굴'),sourceNote:gildongSourceNote,
  opening:['길동이 밤늦도록 잠들지 못하고 마당에 나와 있다. 무슨 말을 하려는지 짐작은 간다.','아이가 가엾지만, 뜻을 위로해 주면 집안의 법도를 넘으려 할까 걱정된다.'],speakers:{gildong:'길동'},sourceExplanation:'원작이 밝힌 아버지의 마음과 길동의 호소를 바탕으로 쓴 가상 장면이에요. 듣거나 되묻는 길과 길동의 대답은 새로 만들었어요. 원작의 꾸짖음을 내 선택의 정답으로 두지 않아요.',
  nodes:{start:{title:'길동이 내게 가족을 부르는 말을 꺼낸다.',observation:'길동이 내 앞에 서 있다.',line:say('gildong','아버지를 아버지라, 형을 형이라 부르지 못하니 서럽습니다.',adapted('길동의 호소','홍길동전 전사본1094–1098행')),question:'아버지인 나는 어떻게 답할까?',choices:[
   {id:'hf-listen',label:'서러운 마음을 끝까지 들어 보기',speech:'네가 서러웠던 일을 더 들어 보자.',sets:{listened:true},reply:say('gildong','배운 것이 있어도 형과 같은 길을 갈 수 없으니 답답합니다.'),next:'answer'},
   {id:'hf-rule',label:'집안의 신분 규칙을 내세우기',speech:'집안의 법도를 넘는 말은 삼가라.',sets:{rebuked:true},reply:say('gildong','더 말씀드리기 두렵습니다.'),next:'answer'},
   {id:'hf-ask',label:'내게 바라는 것을 물어보기',speech:'지금 내게 무엇을 바라고 있느냐?',reply:say('gildong','다른 집 자식들처럼 아버지라 불러 보고 싶습니다.'),next:'answer'},
  ]},answer:{title:'들은 말이 마음에 남는다.',observation:'길동은 아직 내 앞에 있다. 집안의 규칙과 아이의 서러움이 함께 떠오른다.',question:'길동에게 어떤 말을 더 건넬까?',choices:[
   {id:'hf-hear',label:'지금 못 한 말도 들어 주겠다고 하기',speech:'아직 못 한 말이 있으면 해 보아라.',reply:say('gildong','제 말을 더 해도 되는 것입니까?'),after:{'hf-rule':say('gildong','아까는 삼가라 하셔서 망설였습니다. 지금 말씀드려도 됩니까?')},next:'staying'},
   {id:'hf-later',label:'오늘은 쉬고 다시 이야기하자고 하기',speech:'오늘은 물러가 쉬어라. 이 이야기는 다시 하자.',reply:say('gildong','오늘 다 하지 못한 말은 남겨 두겠습니다.'),next:'later'},
   {id:'hf-end',label:'더 말하지 말고 물러가라고 하기',speech:'더 말하지 말고 물러가거라.',reply:say('gildong','물러가겠습니다.'),next:'later'},
  ]}},endings:{staying:{title:'대화는 아직 끝나지 않았다.',text:'서러운 마음을 들었지만 신분의 제약이 사라진 것은 아니다. 길동이 다음 말을 꺼내려 한다.'},later:{title:'물러가는 길동을 바라본다.',text:'길동이 자리를 떠난다. 내가 한 말과 속에 남은 마음이 같았는지 돌아본다.'}},readings:[fatherReading] }),
 work({episode:'honggildong-v3',role:'mother',roleName:'어머니',version:'mother-perspective-v1',title:'떠날 생각을 들은 날',location:'길동이 찾아온 방',art:portrait('gildong','내 앞에서 말하는 길동의 얼굴'),sourceNote:gildongSourceNote,
  opening:['길동이 내 방에 찾아와 집을 떠나려 한다고 말한다.','그 말을 듣고 크게 놀란다. 나도 종의 몸이라 아이가 받는 천대를 모르지 않지만, 곁에 두고 싶은 마음이 앞선다.'],speakers:{gildong:'길동'},sourceExplanation:'길동이 떠날 뜻을 밝힌 날의 어머니를 상상하는 가상 대화예요. 원작 어머니의 말은 비교 대목에 두었고, 지금 내가 고르는 세부 대답과 길동의 반응은 새로 만들었어요.',
  nodes:{start:{title:'길동이 내 곁을 떠나겠다고 한다.',observation:'아이의 말을 듣는다.',line:say('gildong','어머니 곁을 떠나려 합니다. 제 걱정은 마시고 몸을 돌보십시오.',adapted('떠나려는 뜻을 알리는 길동','홍길동전 전사본1106행')),question:'어머니인 나는 무엇을 말할까?',choices:[
   {id:'hm-listen',label:'떠나려는 까닭을 먼저 듣기',speech:'어떤 마음으로 떠나려 하는지 들어 보자.',sets:{heardReason:true},reply:say('gildong','천대받는 일을 견디기가 어렵습니다. 다른 길을 찾고 싶습니다.'),next:'answer'},
   {id:'hm-stay',label:'내 곁에 머물러 달라고 하기',speech:'갑자기 떠난다 하니 놀랐구나. 지금은 내 곁에 있어 다오.',reply:say('gildong','어머니를 두고 가는 일이 저도 마음에 걸립니다.'),next:'answer'},
   {id:'hm-plan',label:'가려는 길을 물어보기',speech:'어디로 가서 어떻게 지내려 하느냐?',reply:say('gildong','아직 정한 곳은 없습니다. 제가 갈 길을 찾고 싶습니다.'),next:'answer'},
  ]},answer:{title:'머물 마음과 떠날 마음 사이',observation:'길동은 내가 답하기를 기다린다.',question:'이 말을 듣고 어떻게 답할까?',choices:[
   {id:'hm-tomorrow',label:'서로 조금 더 생각할 시간을 갖기',speech:'지금 떠나기보다 조금 더 이야기할 시간을 갖자.',reply:say('gildong','떠나고 싶은 마음은 그대로지만 더 말씀드리겠습니다.'),next:'time'},
   {id:'hm-news',label:'떠나더라도 소식을 전해 달라고 하기',speech:'가더라도 네 소식은 전해 다오.',reply:say('gildong','어머니가 걱정하신다는 것을 잊지 않겠습니다.'),next:'parting'},
   {id:'hm-worry',label:'아직 보내기 두렵다는 마음 전하기',speech:'나는 아직 너를 보내기가 두렵구나.',reply:say('gildong','떠나려는 제 마음도 쉽게 정해지는 것은 아닙니다.'),next:'time'},
  ]}},endings:{time:{title:'아직 함께 있는 방',text:'길동이 아직 내 곁에 있다. 붙잡고 싶은 마음과 아이에게 들은 말이 함께 남는다.'},parting:{title:'말로 남긴 당부',text:'소식을 부탁했다. 길동이 떠난 뒤의 일은 이 장면에서 아직 겪지 않았다.'}},readings:[motherReading] }),
 work({episode:'everlasting-shirt-v1',role:'shirt-teacher',roleName:'선생님',version:'teacher-perspective-v1',title:'웃음이 멎은 운동장',location:'추운 날의 체조 시간',art:scene('everlasting-shirt-v1','shirt-speak','운동장에서 말하는 체조 선생님과 뒤에 선 아이들의 삽화'),
  opening:['창남이가 셔츠가 없어 입지 못했다고 말한다. 아까 웃던 학생들의 소리가 잦아든다.','나는 수업을 지시한 사람이다. 지금부터 내 말은 반 아이들이 함께 듣는다.'],speakers:{changnam:'창남'},sourceExplanation:'원작에서 사정을 알게 된 선생님의 자리로 바꾸어 쓴 가상 체험이에요. 공개 칭찬은 원작에 있지만, 내가 고른 말에 돌아오는 창남의 대답과 따로 이야기하는 길은 새로 만들었어요.',
  nodes:{start:{title:'없어서 못 입었다는 말을 듣는다.',observation:'창남은 내 앞에서 대답을 기다린다.',line:say('changnam','없어서 못 입었습니다.',adapted('셔츠를 안 입은 까닭을 말하는 창남','만년 셔츠3절')),question:'선생님인 나는 어떻게 말할까?',choices:[
   {id:'st-stop',label:'웃음을 멈추고 수업을 이어 가자고 하기',speech:'모두 웃음을 그치고 제자리에 서자. 창남이는 웃옷을 입고 하자.',reply:say('changnam','웃옷을 입고 제자리에 서겠습니다.'),next:'class'},
   {id:'st-private',label:'창남에게 따로 이야기할지 물어보기',speech:'지금 더 말하기 어렵다면 수업 뒤에 따로 이야기할까?',sets:{privateOffered:true},reply:say('changnam','지금은 더 말하기가 어렵습니다.'),next:'class'},
   {id:'st-praise',label:'반 앞에서 학교에 온 용기를 말하기',speech:'추운 날에도 학교에 온 창남이의 용기를 보아라.',reply:say('changnam','친구들이 모두 제 쪽을 보고 있어요.'),next:'class'},
  ]},class:{title:'창남의 말을 듣고 반을 바라본다.',observation:'반 아이들이 우리를 보고 있다. 창남이가 더 말하고 싶은지는 아직 듣지 못했다.',question:'수업을 어떻게 이어 갈까?',choices:[
   {id:'st-coats',label:'모두 웃옷을 입고 활동하게 하기',speech:'오늘은 모두 웃옷을 입고 함께하자.',reply:say('changnam','저도 다른 친구들과 같이 서겠습니다.'),next:'lesson'},
   {id:'st-choice',label:'창남이 더 말할 범위를 정하게 하기',speech:'더 말할 것이 있으면 네가 말할 범위를 정해 보렴.',reply:say('changnam','지금은 셔츠가 없다는 것까지만 말씀드리겠습니다.'),after:{'st-private':say('changnam','따로 말할 수 있다고 하셨지요. 지금은 더 말하지 않겠습니다.')},next:'boundary'},
   {id:'st-after',label:'수업 뒤에 들을 시간을 남기기',speech:'나머지 이야기는 수업 뒤에 듣자. 지금은 함께하자.',reply:say('changnam','수업이 끝나면 말씀드릴게요.'),next:'lesson'},
  ]}},endings:{lesson:{title:'웃옷을 여미고 다시 선다.',text:'체조는 이어지지만 창남의 생활이 해결된 것은 아니다. 내 말이 어떻게 들렸을지는 더 들어야 한다.'},boundary:{title:'말하지 않은 사정도 있다.',text:'창남이 지금 말할 범위를 정했다. 알려 주지 않은 사정을 내가 다 안다고 할 수는 없다.'}},readings:[teacherReading] }),
 work({episode:'everlasting-shirt-v1',role:'shirt-mother',roleName:'어머니',version:'shirt-mother-perspective-v1',title:'두 벌 남았다는 말',location:'창남이 회상한 지난 아침',art:scene('everlasting-shirt-v1','shirt-home','방 안에서 손으로 옷을 매만지는 창남 어머니의 삽화'),
  opening:['불이 난 뒤 이웃들에게 옷을 나누었다. 추워하는 내게 창남이가 셔츠를 건넨다.','앞을 볼 수 없어 옷이 몇 벌 남았는지는 창남이의 말을 듣는다. 아이는 학교까지 먼 길을 가야 한다.'],speakers:{changnam:'창남'},sourceExplanation:'창남이 나중에 들려준 회상 속 어머니를 상상해 보는 가상 체험이에요. 지난 아침의 말을 지금 나누는 대화로 바꾸었어요. 어머니는 한 벌뿐이었다는 사실을 그때 알지 못해요. 가상 갈래에서 내 말을 듣고 답하는 문장들은 새로 만들었어요.',
  nodes:{start:{title:'창남이 셔츠를 건넨다.',observation:'창남이의 목소리를 듣는다.',line:say('changnam','어머니, 제 셔츠라도 입으실까요?',adapted('어머니께 셔츠를 드리려는 창남','만년 셔츠4절, 창남이 전한 말')),question:'어머니인 나는 무엇을 물을까?',choices:[
   {id:'sm-clothes',label:'창남이 입을 옷도 남았는지 묻기',speech:'네 옷도 남에게 주었는데 두 벌이나 남았겠니?',sets:{askedClothes:true},reply:say('changnam','예, 두 벌 남았으니 하나는 어머니 입으시지요.',adapted('두 벌 남았다는 창남의 대답','만년 셔츠4절, 창남이 나중에 선생님께 전한 말')),next:'answer'},
   {id:'sm-warm',label:'받아 입되 창남도 춥지 않은지 묻기',speech:'고맙구나. 너도 입을 옷이 있느냐?',reply:say('changnam','저는 괜찮습니다. 어머니가 먼저 입으세요.'),next:'answer'},
   {id:'sm-road',label:'학교 가는 먼 길을 걱정해 묻기',speech:'오늘같이 추운 날 학교 가는 길은 괜찮겠니?',reply:say('changnam','춥지 않게 다녀오겠습니다.'),next:'answer'},
  ]},answer:{title:'아이의 말만으로 다 알 수 있을까?',observation:'창남이는 내가 입기를 바란다. 내가 확인하지 못한 사정도 있다.',question:'이 말을 듣고 어떤 말을 남길까?',choices:[
   {id:'sm-layer',label:'남은 옷을 겹쳐 입으라고 당부하기',speech:'먼 길에 추울 테니 남은 옷도 포개 입어라.',reply:say('changnam','네, 어머니. 다녀오겠습니다.'),next:'wear'},
   {id:'sm-listen',label:'힘든 일이 있으면 다시 말해 달라고 하기',speech:'괜찮다고만 하지 말고, 힘들면 내게 말해 다오.',reply:say('changnam','힘든 일이 있으면 다시 말씀드릴게요.'),next:'talk'},
   {id:'sm-wait',label:'아이 옷 이야기를 조금 더 듣기',speech:'네 옷 이야기를 조금 더 들은 뒤에 입으마.',reply:say('changnam','어머니가 먼저 따뜻해지시면 좋겠습니다.'),after:{'sm-clothes':say('changnam','두 벌이라고 말씀드렸는데, 아직도 제 걱정이 되세요?')},next:'waiting'},
  ]}},endings:{wear:{title:'셔츠를 받아 입는다.',text:'몸은 덜 춥다. 창남이가 먼 길을 가는 일은 아직 걱정된다.'},talk:{title:'아이와 나누는 말',text:'옷을 건네받고 이야기를 더 나눈다. 창남이가 말해 준 만큼만 알고 있다.'},waiting:{title:'아직 손에 든 셔츠',text:'셔츠를 바로 입지 않고 아이의 말을 더 듣는다. 알지 못하는 사정은 아직 남아 있다.'}},readings:[shirtMomReading] }),
 work({episode:'emperor-clothes-v1',role:'emperor-king',roleName:'임금',version:'emperor-perspective-v1',title:'행진에서 입을 옷',location:'직공들의 작업실 · 행진 전',art:scene('emperor-clothes-v1','emperor-check','빈 베틀을 가리키며 설명하는 두 직공의 삽화'),
  opening:['내가 직접 새 옷을 살피러 왔다. 신하들은 아름답다지만 내 눈에는 옷감이 보이지 않는다.','임금 노릇을 할 자격이 없어서 그런 것일까 두렵다. 곧 큰 행진에서 무엇을 입을지도 정해야 한다.'],speakers:{weaver:'직공',courtier:'곁의 신하'},sourceExplanation:'임금의 첫 방문과 행진을 준비하는 사정을 모아 만든 가상 대화예요. 원작에서는 임금도 아름답다고 말해요. 확인을 미루거나 따로 묻는 길, 그 말에 돌아오는 대답은 새로 꾸몄어요.',
  nodes:{start:{title:'신하들이 행진에서 입으라고 권한다.',observation:'아름답다는 말이 내 주위에서 이어진다. 나는 아직 옷을 보지 못한다.',line:say('courtier','다가오는 큰 행진에서 이 옷을 처음 입으시지요.',adapted('임금의 수행원들이 권한 말','Keiserens nye Klæder TXT1038행')),question:'임금인 나는 어떻게 할까?',choices:[
   {id:'ek-delay',label:'더 살핀 뒤 행진 옷을 정하겠다고 하기',speech:'아직 옷을 정하지 않겠다. 더 살필 시간이 필요하다.',sets:{delayed:true},reply:say('weaver','행진 준비를 기다리게 하시겠습니까?'),next:'decide'},
   {id:'ek-agree',label:'아름답다고 칭찬하고 행진 준비를 시키기',speech:'아주 아름답다. 이 옷으로 행진을 준비하라.',sets:{praised:true},reply:say('courtier','명에 따라 행진 준비를 하겠습니다.'),next:'decide'},
   {id:'ek-private',label:'신하 한 명에게 따로 확인하기',speech:'잠깐 따로 듣겠다. 그대는 직접 무엇을 보았느냐?',reply:say('courtier','직공들은 고운 빛깔과 무늬라고 설명했습니다.'),next:'decide'},
  ]},decide:{title:'대답을 듣고도 내 눈은 그대로다.',observation:'신하들은 내 지시를 기다린다. 내 눈에는 여전히 옷감이 보이지 않는다.',question:'행진 준비에 어떤 지시를 내릴까?',choices:[
   {id:'ek-check',label:'설명과 직접 본 것을 나누어 말하게 하기',speech:'들은 설명 말고, 직접 본 것을 말해 보아라.',reply:say('courtier','말씀드리기 조심스럽습니다. 다시 살피겠습니다.'),next:'waiting'},
   {id:'ek-go',label:'지금의 대답으로 행진 준비를 계속하기',speech:'지금 들은 말대로 행진 준비를 계속하라.',reply:say('courtier','행진 준비를 계속하겠습니다.'),after:{'ek-delay':say('courtier','기다리라 하셨다가 계속하라 명하시는군요. 준비하겠습니다.')},next:'parade'},
   {id:'ek-wait',label:'옷을 입겠다는 결정은 남겨 두기',speech:'어떤 옷으로 행진할지는 아직 정하지 않겠다.',reply:say('weaver','결정을 기다리겠습니다.'),next:'waiting'},
  ]}},endings:{waiting:{title:'아직 결정하지 않은 옷',text:'준비하는 사람들은 기다린다. 내 두려움과 보이지 않는 옷감은 아직 남아 있다.'},parade:{title:'준비하라는 명이 전해진다.',text:'행진을 준비하기로 했지만 실제 행진은 아직 겪지 않았다. 옷이 보이지 않는다는 의문도 남는다.'}},readings:[emperorReading] }),
 work({episode:'emperor-clothes-v1',role:'emperor-parent',roleName:'아버지',version:'parent-perspective-v1',title:'아이의 한마디를 들은 뒤',location:'임금의 행진을 보는 거리',art:scene('emperor-clothes-v1','emperor-listen','거리에서 아이와 어른들이 함께 있는 장면의 삽화'),
  opening:['사람들이 임금의 새 옷을 칭찬하는 거리에서 아이와 함께 있다. 옷이 안 보인다고 하면 어리석다는 말을 들을까 봐, 거리의 누구도 그런 말을 하지 않는다.','아이의 목소리가 들린다. 주위 사람들이 말하는 것과 다른 말이다.'],speakers:{child:'아이',neighbor:'곁의 사람'},sourceExplanation:'원작의 아버지가 아이의 말을 듣고 한 반응에서 출발한 가상 대화예요. 원작은 아버지 자신의 눈에 무엇이 보였는지 밝히지 않아요. 거리의 누구도 안 보인다고 말하지 않는다는 설명은 원작 서술을 옮겼어요. 아이에게 되묻거나 조용히 말하는 길과 그 반응은 새로 만들었어요.',
  nodes:{start:{title:'아이의 말이 귀에 들어온다.',observation:'사람들의 칭찬 사이로 아이의 목소리가 들린다.',line:say('child','그런데 아무것도 안 입었잖아요.',adapted('행진을 보며 한 아이의 말','Keiserens nye Klæder TXT1060행')),question:'아이의 말을 듣고 어떻게 답할까?',choices:[
   {id:'ep-repeat',label:'아이의 말을 주위에도 전하기',speech:'여기 아이가 한 말을 들어 보시오.',sets:{shared:true},reply:say('neighbor','아이가 임금의 옷에 대해 무슨 말을 했나요?'),next:'answer'},
   {id:'ep-ask',label:'아이에게 무슨 뜻인지 먼저 묻기',speech:'네 말이 무슨 뜻인지 더 들려주겠니?',reply:say('child','다들 옷을 칭찬하는데 저는 옷이 안 보여요.'),next:'answer'},
   {id:'ep-quiet',label:'아이와 조금 조용한 자리에서 말하기',speech:'잠깐 옆에서 네 말을 더 듣자.',reply:say('child','저는 정말 옷이 안 보여요.'),next:'answer'},
  ]},answer:{title:'들은 말을 어떻게 전할까?',observation:'아이의 말과 사람들의 칭찬이 함께 남아 있다.',question:'이 말을 듣고 무엇을 할까?',choices:[
   {id:'ep-together',label:'아이와 내가 들은 말을 함께 짚기',speech:'사람들이 한 말과 네가 한 말을 함께 생각해 보자.',reply:say('child','저는 옷이 안 보이는데 어른들은 왜 멋지다고 해요?'),next:'talk'},
   {id:'ep-neighbor',label:'옆 사람에게 아이가 한 말 그대로 전하기',speech:'아이는 임금이 아무것도 입지 않았다고 말했소.',reply:say('neighbor','그 말을 다른 사람에게도 물어보겠습니다.'),after:{'ep-repeat':say('neighbor','조금 전 전하려던 말이 그 말이군요. 저도 옆 사람에게 물어보겠습니다.')},next:'spread'},
   {id:'ep-wait',label:'지금은 더 전하지 않고 아이 말을 듣기',speech:'지금은 더 전하지 않고 네 말을 들어 보마.',reply:say('child','제가 말한 까닭을 더 이야기해도 되지요?'),next:'talk'},
  ]}},endings:{talk:{title:'아이와 남긴 대화',text:'이야기를 들었지만 사람들 모두가 같은 생각인지 아직 모른다.'},spread:{title:'곁의 사람에게 전해진 말',text:'곁의 사람이 다른 사람을 돌아본다. 군중과 임금의 뒤 반응은 원작에서 따로 읽는다.'}},readings:[parentReading] }),
];
