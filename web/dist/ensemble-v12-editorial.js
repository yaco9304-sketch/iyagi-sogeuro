import { echoEdition } from './ensemble-picture-editions.js';
import { hasSpringEdition } from './ensemble-content.js';
const manuscriptEdits = {
 'palace-draft-v4': [
  ['흘려넘기기는', '흘려 넘기기는'],
  ['“걱정 마시오”라 말하려다가', '“걱정 마시오”라고 말하려다가'],
  ['자라가 돌아올 때까지 조용히 기다리기', '자라의 소식이 올 때까지 기다리기'],
  ['돌아올 자라를 기다리는 토끼', '자라의 소식을 기다리는 토끼'],
  ['용왕께 다시 함께 보내 달라고 청하기', '육지로 보내 달라고 용왕께 다시 청하기'],
 ],
 'honggildong-v3': [
  ['어렵다는 데 감영', '어렵다는데 감영'],
  ['뒤로 하고', '뒤로하고'],
  ['문 밖에서', '문밖에서'],
  ['홍판서', '홍 판서'],
 ],
 'happy-prince-v1': [
  ['한밤만', '하룻밤만'],
  ['한밤 더', '하룻밤 더'],
  ['한 밤 ', '하룻밤 '],
  ['큰집 문 앞', '큰 집 문 앞'],
  ['문 밖에는', '문밖에는'],
  ['왕좌에 살아 있을', '궁전에 살아 있을'],
  ['붉은 빛을', '붉은빛을'],
  ['먼저 가지고 달려간 루비와 사파이어', '먼저 물고 날아간 루비와 사파이어'],
 ],
 'everlasting-shirt-v1': [
  ['털썩거리기', '너덜거리기'],
  ['제 자리에서', '제자리에서'],
  ['그 다음에', '그다음에'],
  ['이 차림으로 걸어 온', '이 차림으로 걸어온'],
  ['이웃에 옷을', '이웃에게 옷을'],
  ['양복 바지', '양복바지'],
 ],
 'emperor-clothes-v1': [
  ['이 날을', '이날을'],
  ['칭찬을 이어가기', '칭찬을 이어 가기'],
  ['걸음을 이어가며', '걸음을 이어 가며'],
  ['행진을 끝까지 이어가기', '행진을 끝까지 이어 가기'],
  ['본 것·남에게 한 말·마지막 행동은 서로 같았나요?', '내 눈으로 본 것과 남에게 한 말, 마지막 행동은 서로 같았나요?'],
 ],
};

export function studentWording(edition, episode, text) {
 if (!hasSpringEdition(edition) || typeof text !== 'string') return text;
 for (const [before, after] of manuscriptEdits[episode] || []) text = text.replaceAll(before, after);
 return text;
}

export function studentSceneText(world, text) {
 const {edition, episode, node, facts} = world;
 text = studentWording(edition, episode, text);
 if (!hasSpringEdition(edition) || !text) return text;
 switch (episode) {
  case 'palace-draft-v4':
   if (node === 'palace-kept') return text.replace('토끼는 간을 바위 밑에 두었다고 했다.', '내가 어디로 가야 하느냐고 묻자 토끼가 말했다. “물가에 바위가 하나 있소. 간은 그 밑에 두었소.”');
   if (node === 'palace-rabbit' && facts.palaceTurtle === 'ask')
    return text.replace('나는 용궁의 방 안에 앉아 있다.', '자라는 내 말을 듣고 혼자 물가로 떠났다. 나는 용궁의 방 안에 앉아 있다.');
   if (node === 'end' && facts.palaceTurtle === 'plead' && facts.palaceEnd === 'wait')
    return '토끼는 용궁의 방에서 자라에 대한 소식이 오기를 기다렸다. 용왕은 아직 답을 내리지 않았다.';
   if (node === 'end' && facts.palaceTurtle !== 'plead' && facts.palaceEnd === 'bargain')
    return text.replace('자라와 함께 보내 달라고', '자라를 따라 육지로 보내 달라고');
   return text;
  case 'honggildong-v3':
   if (node === 'moon') return text.replace('나보다 먼저 난 인형이 있다', '나보다 먼저 태어난 형 인형이 있다');
   if (node === 'father') return text.replace('밤늦게 뜰을 지나다 길동을 만났다. 아이가 말을 꺼내자 걸음을 멈추었다.', '나는 걸음을 멈추고 아이의 말을 들었다.');
   if (node === 'mother') return text.replace('지금은 다른 날이다. 아버지 앞에서 처음 입을 열 때와는 달리, 나는 가까이 앉아 어머니의 얼굴을 볼 수 있다.', '아버지와 나눈 말이 자꾸 마음에 걸렸다.')
    .replace('어머니가 계신 방 문을 열었다.', '나는 어머니가 계신 방 문을 열고 가까이 앉았다.');
   if (node === 'household' || node === 'household-gildong') return text.replace('산정', '산정(길동이 지내며 공부하는 곳)');
   if (node === 'household-evening')
    return text.replace('재주가 많은 아이가 큰 뜻을 품으면 언젠가 관상녀가 한 말처럼 될까 걱정이 된다.', '관상녀는 길동의 얼굴을 보고 이 아이가 자라면 집안에 큰 화를 불러올 거라고 했다. 길동이 큰 뜻을 품으면 그 말이 이루어질까 걱정이 된다.');
   return text;
  case 'happy-prince-v1':
   if (node === 'travel') return text.replace('해가 져서 잠자리를 찾다가 왕자의 발치에 내려앉았다. 지붕들보다 높은 곳이라 몸을 숨기면 하룻밤을 보낼 수 있겠다고 생각했다.', '왕자의 발치는 지붕들보다 높아 하룻밤을 보내기에 좋아 보였다.');
   if (node === 'prince-winter' && (facts.eyesGiven === 2 || facts.treasure <= 1))
    return text.replace('보고, 듣고, 기다리는 일', '듣고 기다리는 일');
   if (node === 'ruby-no-request')
    return text.replace('사람들이 지붕 아래에서 무엇을 하는지, 이 돌에 내려앉은 나에게는 창들이 멀다.', '이 돌 위에서는 창들이 멀어 지붕 아래 사람들이 무엇을 하는지 보이지 않는다.');
   return text;
  case 'everlasting-shirt-v1':
   if (edition === echoEdition && node === 'last' && world.events.at(-1)?.node === 'teacher-rethink') {
    if (facts.sightResponse === 'revised')
     return '창남의 차림을 처음 보았을 때 나는 겉옷만 보고 아이의 집안 사정까지 다 아는 듯이 물었다. 잘못 짐작했다는 내 말을 창남이 조용히 듣고 있다.\n\n내가 무엇을 잘못 짚었는지 한 가지 더 말해 줄까? 아니면 여기서 아이에게 말할 틈을 줄까?';
    if (facts.sightResponse === 'heard')
     return '잠시 말이 끊겼다. 옆에서 체조하는 아이들의 발소리가 들린다. 창남이 천천히 눈을 들어 나를 바라본다.\n\n아이의 이야기를 듣고 내 생각이 어떻게 달라졌는지 말해 줄까? 창남이 먼저 말을 꺼낼 때까지 곁에 있어도 된다.';
   }
   return text.replaceAll('창남이 쪽으로', '창남 쪽으로').replaceAll('창남이 앞에', '창남 앞에');
  default:
   return text;
 }
}

export function studentEndingText(world, ending, seat) {
 const {edition, episode, facts} = world;
 const text = studentWording(edition, episode, ending.text);
 if (!hasSpringEdition(edition)) return text;
 const blind = facts.eyesGiven === 2 || facts.treasure <= 1;
 switch (ending.id) {
  case 'held-waiting':
   return facts.palaceTurtle === 'plead'
    ? '토끼는 용궁에 남아 자라의 소식을 기다렸다. 자라가 둘을 함께 보내 달라고 했지만 용왕은 아직 답을 내리지 않았다. 자라가 혼자 가게 된다면 물가에서 빈 바위만 들추게 될 것이다. 그 바위 밑에 간이 없다는 것은 토끼만 알았다.\n\n복도를 오가는 발소리가 들릴 때마다 토끼는 문 쪽으로 몸을 돌렸다. 용왕의 결정은 아직 전해지지 않았다. 토끼에게는 장담 한마디로 번 시간이 조금 더 남아 있었다.'
    : text + '\n\n토끼는 문 너머 발소리가 가까워질 때마다 자라가 돌아왔는지 귀를 기울였다.';
  case 'held-bargain':
   return facts.palaceTurtle === 'plead'
    ? text + '\n\n토끼는 자라가 둘을 함께 보내 달라고 했던 말을 기억했다. 용왕의 답은 아직이었다.'
    : text.replace('자라와 함께 보내 달라고 다시 청했다', '자라를 따라 육지로 보내 달라고 다시 청했다') + '\n\n자라가 이미 바닷길에 올랐으니, 토끼에게는 용왕의 답을 기다리는 일도 길게 느껴졌다.';
  case 'held-listening':
   return facts.palaceTurtle === 'plead'
    ? '토끼는 문을 지키는 군졸에게 바다 위 소식을 물었다. 처음에 군졸은 묻는 말에도 움직이지 않았다. 한참 뒤에야 안쪽에서 신하들이 둘을 함께 보낼지, 자라만 보낼지 아직 의논 중이라고 했다.\n\n토끼는 곧 자라가 떠날 것이라 짐작할 수 없게 되었다. 용궁의 문은 여전히 닫혀 있었다. 토끼는 군졸에게서 다음 소식을 들을 수 있을까 싶어 문 가까이 앉았다.'
    : text.replace('자라가 육지에 닿았다는 말을 조금 흘렸다', '물 위에서 돌아온 파수꾼에게 자라가 육지에 닿았다는 말을 들었다고 했다')
      + '\n\n토끼는 문 가까이에 앉았다. 이제 기다리는 것은 자라의 발소리였다.';
  case 'trusted':
   return text.replace('더는 땅에 서 있으려고 자라의 도움이 필요하지 않았다', '땅 위에서는 더 이상 자라의 도움이 필요하지 않았다');
  case 'home-study':
   return text.replace('산정에서', '거처인 산정에서');
  case 'spring-return': {
   const greeting = blind ? '왕자는 제비를 볼 수 없었지만 목소리를 듣자 지난가을 발치에 앉았던 작은 새를 알아보았다.' : '왕자는 발치로 내려오는 제비를 보고 먼저 인사를 건넸다.';
   const reunion = {
    tell: '제비는 나일강 위에 친구들이 돌아오던 날 이야기를 들려주었다. 왕자는 눈 덮인 광장에서 들은 아이들의 소리로 답했다.',
    look: '제비는 왕자 아래에 펼쳐진 거리를 둘러보기로 했다. 둘이 헤어진 사이에 달라진 것을 하나씩 이야기하고 싶었다.',
    listen: '제비는 왕자가 먼저 겨울 이야기를 꺼낼 때까지 발치에서 기다렸다. 광장에 난 소리가 가을에 듣던 것과 조금 달랐다.',
    stay: '제비는 오늘은 더 날아가지 않겠다고 했다. 광장에 저녁 종소리가 퍼질 때에도 작은 새는 왕자 발치에 앉아 있었다.',
   }[world.events.at(-1)?.action] || '같은 기둥에 다시 앉고서야 두 사람은 서로 보지 못했던 겨울 이야기를 나눌 수 있었다.';
   return `봄에 제비는 북쪽 도시로 돌아왔다. 왕자는 지난가을에 떠났던 제비를 같은 자리에서 맞았다. ${greeting}\n\n${reunion} 지난가을에 둘이 나눈 말은 심부름과 떠나는 일에 관한 것이었다. 이 저녁에는 서두르지 않고, 서로 없을 때 있었던 일을 이야깃거리로 삼을 수 있었다.`;
  }
  case 'spring-apart':
   if (seat === 0) return `봄이 왔다. 처마 밑에서 돌아온 제비들이 집을 짓는 소리가 들렸다. 왕자는 ${blind ? '그중에 아는 목소리가 있는지 귀를 기울였다' : '그 가운데 지난가을의 작은 제비가 있는지 살폈다'}. 그 제비가 어디에 있는지, 다시 이곳에 올지는 알 수 없었다.\n\n광장의 창이 열리고 아이들이 돌길을 뛰어가는 소리가 났다. 지난가을에는 작은 새에게 도시의 이야기를 먼저 꺼내곤 했다. 올해 첫 봄날에는 그 이야기를 누구에게 들려줄지 생각하며 바람이 잦아들기를 기다렸다.`;
   if (seat === 1) return '제비는 친구들과 다른 강을 따라 날았다. 물가에 내려앉으니 북쪽 도시의 돌기둥 대신, 물결에 흔들리는 갈대가 발밑에 있었다. 가을의 마지막 날에 떠났던 그 광장은 여기서 보이지 않았다.\n\n친구들이 물 위로 몸을 낮추자 제비도 그 뒤를 따랐다. 저녁이 되어 쉬는 동안, 낯선 곳의 이야기를 들어 주던 왕자의 목소리가 떠올랐다. 왕자가 혼자 겨울을 어떻게 보냈는지는 제비가 알 수 없었다.';
   return text + '\n\n한쪽에는 강물 위로 날아오르는 친구들이 있었고, 다른 한쪽에는 겨울 동안 닫혀 있던 창들이 하나씩 열렸다.';
  case 'child-stop':
   return text.replace('베틀 앞에서 내놓았던 칭찬을 사람들 목소리로 다시 가릴 수 없는 자리였다.',
    facts.publicClaim === 'unseen' ? '임금이 베틀을 살피지 않고 시작한 행진이었다. 이제는 길가에서 들려온 말을 지나칠 수 없었다.'
     : '사람들의 말이 퍼진 뒤에는 임금도 새 옷이 아름답다는 말을 되풀이할 수 없었다.');
  case 'late-stop':
   return text.replace('한번 내놓은 칭찬과 한번 이어 간 행진은 그대로 기억되겠지만',
    facts.publicClaim === 'unseen' ? '옷을 확인하지 않은 채 시작한 행진은 사람들에게 그대로 기억되겠지만' : '앞서 오간 칭찬과 먼저 시작한 행진은 그대로 기억되겠지만');
  case 'spoke-plainly':
   return text + '\n\n사람들은 궁으로 이어지는 계단 아래에 서서, 자신이 직접 본 것과 남에게 전해 들은 말을 하나씩 되짚었다.';
  case 'quiet-close':
   return text + '\n\n빈 베틀은 궁 안에 남았다. 길에서 한참 기다린 사람들에게는, 시종들이 거두어 간 행진의 자리만 보였다.';
  case 'weavers-seized':
   return text + '\n\n남은 비단이 방 한구석에 쌓였다. 비어 있던 베틀 옆에 서서 임금과 신하는 그 비단을 바라보았다.';
  default:
   return text;
 }
}
