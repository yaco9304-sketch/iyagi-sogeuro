// Reuse the recorded class paths so each preview is the actual web asset for that turn.
// The gallery is local evidence. Nothing in the reader downloads the gallery or its images.
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {ensembleWorks} from '../../../web/dist/ensemble-content.js';
import {createEnsembleWorld, ensembleNode, ensembleStep, ensembleWorldView} from '../../../web/dist/ensemble-engine.js';
import {soloDialogueSpeech} from '../../../web/dist/ensemble-content-v13.js';
import {turnIllustration} from '../../../web/dist/ensemble-turn-art.js';
import {choiceClip} from '../../../web/dist/choice-clips.js';
import {settledReactions} from '../../../web/tests/fixtures/settled-reactions.js';

const root = new URL('../../../', import.meta.url);
const out = new URL('output/development/flow-kling-20261215/',root);
mkdirSync(out,{recursive:true});
const uri = file => 'data:' + (file.endsWith('.mp4')?'video/mp4':'image/webp') + ';base64,' +
  readFileSync(new URL('web/dist/'+file,root)).toString('base64');
const titles = {
 'turtle-looks-up':['돌아갈 길을 묻자','토끼가 돌아갈 방법을 묻자 자라가 고개를 듭니다. 아직 돌아가도 좋다는 대답을 들은 건 아니에요.'],
 'shore-foam':['나란히 물가에서','토끼가 물가에서 자라를 돌아봅니다. 자라는 앞발을 물에 담근 채 남아 있습니다.'],
 'shore-footprints':['모래 위의 발자국','토끼는 그대로 물가에 남았습니다. 자라는 모래밭으로 걸어 나와 토끼를 마주 봅니다.'],
 'dawn-son':['날이 밝은 마당에서','아버지가 길동을 곁에 두고 지켜 준 밤이 지났습니다. 길동은 집을 떠나겠다고 말합니다.'],
 'dawn-father':['아침에 건넨 작별 인사','아버지가 길동에게 어디를 가든 몸조심하라고 이릅니다. 두 사람 뒤로 아침 햇살이 비칩니다.'],
 'turtle-bows':['용왕에게 전한 한마디','토끼는 간을 육지에 두고 왔다고 했어요. 자라는 자기가 확인하지 못한 말이라는 점도 함께 아룁니다.'],
 'turtle-speaks':['왜 내 간이 필요한가요?','토끼가 이유를 묻습니다. 자라는 용왕에게 들은 것과 직접 확인하지 못한 것을 나누어 말합니다.'],
 'brother-reply':['처음으로 형을 부르다','아버지가 이제 아버지와 형을 그렇게 불러도 좋다고 하십니다. 길동이 처음으로 “형” 하고 부르자 형이 읽던 책에서 눈을 듭니다.'],
 'father-study':['책을 읽는 까닭','아버지가 길동의 방에 찾아와 왜 병서를 읽느냐고 묻습니다. 길동은 집에서 쓸 곳이 없는 재주라도 갈고 싶다고 대답합니다.'],
 'father-lowers':['아버지라 부르고 싶어요','길동이 마음속에 담아 둔 말을 꺼냅니다. 아버지는 집안의 법도를 이야기하며 시선을 내립니다.'],
 'mother-inclines':['아버지의 말씀을 전하면','길동이 뜰에서 들은 말을 어머니께 전합니다. 어머니가 옷을 개던 손을 멈추고 물으십니다.'],
 'wick-mother':['그 말을 간직하면','길동은 아버지의 말씀을 전하지 않고 곁에 앉습니다. 어머니는 길동이 입을 열 때까지 심지를 다듬습니다.'],
 'gildong-room':['어머니의 눈에 비친 길동','등잔 곁에 아이가 앉아 있습니다. 어머니는 아직 뜰에서 무슨 말이 오갔는지 듣지 못했습니다.'],
 'mother-stay':['곁에 더 머물겠니?','길동이 집에서 두려워하는 일을 털어놓았습니다. 어머니는 곁에 더 머물며 이야기할 수 있을지 물으십니다.'],
 'lamp-pause':['말하지 않아도 괜찮아','아직 다 말하기 어렵다는 길동의 말에 어머니는 더 묻지 않기로 합니다. 등잔 옆에 개어 둔 옷이 보입니다.'],
 'grain-cart':['곡식이 실린 수레','길동의 무리가 함경 감영에서 곡식을 가져왔습니다. 이제 수레를 어디로 끌고 갈지 정할 차례입니다.'],
 'gate-notice':['이름을 남긴 북문','길동이 북문에 ‘활빈당 행수 홍길동’이라고 써 붙입니다. 아버지도 길동의 이름이 붙었다는 소식을 듣습니다.'],
 'gate-bare':['아무 이름도 없이','길동이 이름을 남기지 않고 떠납니다. 수레가 지나간 자국이 흙길에 남았습니다.'],
 'father-dusk':['해가 저문 뜰에서','길동은 백성의 형편부터 더 알아보기로 했습니다. 집에 남은 아버지는 멀리서 오는 소식에 귀를 기울입니다.'],
 'swallow-route':['어디로 가는 길이니?','왕자가 부탁을 꺼내기 전에 제비의 행선지부터 묻습니다. 제비는 이집트로 가려던 길이라고 대답합니다.'],
 'ruby-breeze':['아이의 이마에 닿은 바람','제비는 루비를 골무 곁에 놓고 날갯짓을 했습니다. 이 방에서 아이가 어떻게 했는지 왕자는 아직 모릅니다.'],
 'match-lane':['소녀가 달려간 골목','제비가 왕자에게 소녀가 한 말까지 들려줍니다. “예쁜 유리 조각”이라며 웃고 달려간 소녀의 모습은 제비의 기억에 남아 있습니다.'],
 'last-jewel':['두 보석을 건넨 밤','제비가 소녀에게 마지막 보석을 건넨 뒤 왕자 곁으로 돌아왔어요. 왕자는 제비가 앉은 쪽을 보지 못합니다.'],
 'gold-return':['금빛이 사라진 자리','금박을 나누어 준 제비가 먼저 왕자의 발치로 돌아옵니다. 거리에서 본 일은 아직 왕자에게 전하지 않았습니다.'],
 'reed-companions':['함께 갈 친구들','강가의 제비가 친구들과 갈 길을 살핍니다. 친구들에게 북쪽 도시의 왕자 이야기를 들려준 뒤에도 그 기억이 남습니다.'],
 'reed-landmark':['다시 찾을 수 있는 길','돌아올 길을 기억해 두기로 한 제비가 강줄기와 지붕을 살핍니다. 왕자의 자리에서는 이 풍경이 보이지 않습니다.'],
 'welcome-changnam':['여기 자리 있어!','선생님은 창남이와 약속한 대로 체조에 함께하고 싶다는 말만 전합니다. 다음 날 친구가 한 걸음 옆으로 비켜섭니다.'],
 'school-listen':['둘이서 나눈 이야기','창남이가 웃옷 안에 셔츠를 입지 않았다고 말합니다. 선생님은 친구들에게서 떨어져 따로 이야기를 들을 시간을 냅니다.'],
 'shirt-step':['움직일 수 있어요','선생님이 신발을 고쳐 신은 까닭을 묻습니다. 창남이 두 팔을 벌리고 직접 움직여 보입니다.'],
 'winter-yard':['오늘은 여기까지만','눈이 남은 운동장에 창남이가 짚신을 신고 서 있습니다. 선생님은 신발을 보았지만, 그 까닭까지는 듣지 못했어요.'],
 'jacket-offer':['이대로 함께해도 될까요?','움직여 보이던 창남이가 발을 멈추고 겉옷을 짚습니다. 이 옷을 입은 채 친구들과 체조하고 싶다는 말입니다.'],
 'shirt-silence':['여기까지 들을게','창남이 이웃집 어른의 이야기를 들려주었습니다. 선생님은 들은 말을 되짚고 더 묻지 않습니다.'],
 'shirt-gift':['어머니에게 건넨 셔츠','창남이 어머니께 셔츠를 드리던 일을 떠올립니다. 그날 집에서 일어난 일은 창남의 자리에서만 보입니다.'],
 'street-sleeve':['신하의 소매를 잡은 사람','신하가 옷감을 보지 못했다고 말합니다. 소매를 잡은 사람은 그 말을 곁에 있는 사람에게 전합니다.'],
 'minister-news':['행렬 곁으로 다가온 신하','신하가 길에서 들은 사람들의 말을 임금에게 전하려고 다가갑니다. 이제 임금의 대답을 기다립니다.'],
 'royal-return':['신하가 돌아오자','직공에게 무늬를 물어본 신하가 방을 나옵니다. 임금이 창가에서 보고를 기다립니다. 신하는 무엇을 보았다고 말할까요?'],
 'king-asks':['그대가 직접 보았느냐?','신하가 더 확인해야겠다고 보고했습니다. 임금은 신하가 직접 본 것인지 다시 묻습니다.'],
 'king-considers':['어떻게 확인할 수 있을까?','신하가 직접 본 것과 들은 설명을 나누어 보고합니다. 임금은 확인할 방법을 제안해 보라고 합니다.'],
 'minister-at-loom':['신하의 눈에도','임금이 베틀 앞에서 신하의 대답을 기다립니다. 신하는 직공의 설명을 들었지만 옷감은 보지 못했다고 말합니다.']
};
function replay(episode,seat,path,edition) {
 let world = createEnsembleWorld(episode,['a','b'],edition), view=ensembleWorldView(world,world.members[seat]);
 let still = turnIllustration(view), film;
 for(const act of path.split(' ')) {
  world = ensembleStep(world,ensembleNode(world).actor,act,soloDialogueSpeech(world,act));
  const next = ensembleWorldView(world,world.members[seat]);
  still = turnIllustration(next,still.src);
  film = choiceClip(view,next,false);
  view = next;
 }
 return {view,still,film};
}
const library=Object.entries(ensembleWorks).map(([episode,{title}])=>{
 const pages=settledReactions.filter(row=>row[1]===episode).map(([name,,seat,path,node,cue])=>{
  const {view,still,film}=replay(episode,seat,path,'ensemble-v18');
  const old=replay(episode,seat,path,'ensemble-v17');
  assert.equal(view.node,node);
  assert.equal(old.view.node,node);
  assert.equal(still.src,'assets/scenes/'+name+'-v18.webp');
  assert.equal(film?.id,cue);
  const [heading,body]=titles[name];
  return {name,title:heading,body,role:view.role,chapter:view.title,
    still:uri(still.src),alt:still.alt,before:uri(old.still.src),oldAlt:old.still.alt,
    movie:film?uri(film.src):'',description:film?.description};
 }).sort((a,b)=>Number(!!b.movie)-Number(!!a.movie));
 return {title,pages};
});
const template=readFileSync(new URL('reader.html',import.meta.url),'utf8');
const path=new URL('선택-반응-미리보기.html',out);
writeFileSync(path,template.replace('/*MEDIA*/[]',()=>JSON.stringify(library).replaceAll('<','\\u003c')));
console.log(fileURLToPath(path), library.map(b=>[b.title,b.pages.length,b.pages.filter(p=>p.movie).length]));
