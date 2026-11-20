// ensemble-v5 meters for 토끼전 (palace-draft-v4). The v4 routes stay as they are: every change here is a meter
// effect, a meter-driven variant, a key fact or an ending.
//
// Sources are the 『토생전』 필사본 scan (evidence/literature/tosaeng-scan.pdf, 국립중앙도서관 KOL000022582), cited by
// PDF page and column (열, counted from the right of the page), the way the v3 scene sources and
// tokki-experience-data-v5r2.js cite it. tokki.txt (1903 규장각본, CC BY-NC) and tosaeng.txt (어듸메 전사) are kept
// as research history only (evidence/literature/README.md), so they are not cited.
// `basis.interpretive` marks game-design simplifications that the original does not state.

const scan = '『토생전』 필사본 스캔 PDF';

export function meterize(work) {
 work.meters = [
  {key:'doubt', label:'용궁의 의심', min:0, max:3, start:2,
   meaning:'용왕과 신하, 자라가 토끼의 간 이야기를 믿지 못하는 정도예요. 토끼가 간을 육지에 두었다고 장담하면 하나 줄어요. 확인하지 못한 말이라는 보고나 혼자 나가겠다는 청이 들리면 하나 늘어요.',
   basis:{source:`${scan} 20쪽 2~8열 용왕이 토끼를 “조그만 짐승”이라 하며 결박함, 23쪽 6열 “네 말이 가장 간사한 말이로다”, 27쪽 1~2열 “표적이 분명하오니”, 27쪽 9~10열 증거를 보고 웃는 용왕, 29쪽 1~6열 “그러할 듯”과 신하들의 의심, 33쪽 7~10열 자가사리`,
    interpretive:'원작에는 수치가 없다. 용왕은 처음 장담에 더 화를 냈다가(25쪽 2~6열) 증거와 거듭된 장담 끝에 믿는다. 이 흐름을 장담 한 번에 하나씩 줄어드는 값으로 단순하게 셌다. 자라도 용궁 쪽에 넣어 셌다.'}},
  {key:'road', label:'육지로 가는 길', min:0, max:2, start:0,
   units:['용왕의 허락','육지 도착'],
   meaning:'토끼가 살아서 육지로 돌아가는 길이에요. 용왕이 내보내기로 하면 한 칸, 육지에 닿으면 한 칸이 채워져요.',
   basis:{source:`${scan} 32쪽 9열~33쪽 2열 토끼가 자라와 함께 가겠다고 청하고 용왕이 기뻐함, 35쪽 3~8열 용왕의 전송과 바닷길, 36쪽 10열~37쪽 1열 육지에서 간을 찾자는 자라`,
    interpretive:'허락과 도착을 한 칸씩 셌다. 바닷길은 원작에서도 “순식간”이라 따로 세지 않았다.'}}
 ];

 work.keyFacts = [
  {label:'토끼가 한 말', otherwise:'아직 간에 대해 말하지 않았다',
   cases:[{when:{revealed:true}, text:'간을 몸 밖에 둘 수 없다고 자라에게 밝혔다'},
    {when:{leaving:true}, text:'용궁으로 돌아가지 않겠다고 말했다'},
    {when:{liverClaim:true}, text:'간을 육지에 두고 왔다고 말했다'},
    {when:{refused:true}, text:'간을 내줄 수 없다고 말했다'},
    {when:{askedReturn:true}, text:'육지로 돌아갈 방법을 물었다'}]},
  {label:'자라의 보고', otherwise:'아직 왕에게 전하지 않았다',
   cases:[{when:{returnReport:'full'}, text:'간을 못 구한 일과 토끼의 까닭을 함께 전하겠다고 했다'},
    {when:{returnReport:'result'}, text:'간을 못 구했다는 결과를 전하겠다고 했다'},
    {when:{returnReport:'confirm'}, text:'왕에게 전할 토끼의 뜻을 되묻고 있다'},
    {when:{relay:'unchecked'}, text:'토끼의 말을 확인하지 못했다고 함께 알렸다'},
    {when:{relay:'claim'}, text:'토끼에게 들은 말이라고 전했다'}]},
  {label:'자라의 처지', otherwise:'왕의 명으로 토끼를 데려왔다. 간은 직접 보지 못했다',
   cases:[{when:{pleaded:true}, text:'빈손으로 돌아갈 처지를 토끼에게 털어놓았다'},
    {when:{road:{gte:2}}, text:'육지에 닿았지만 간은 아직 받지 못했다'},
    {when:{road:{gte:1}}, text:'토끼와 함께 간을 가져오라는 명을 받았다'}]}
 ];

 const effect = (node, choice, set) => {
  const target = work.nodes[node].choices.find(c => c.id === choice);
  if (!target) throw Error(`${node}/${choice}`);
  target.set = {...target.set, ...set};
 };
 // Each time the rabbit insists the liver is on land, the palace doubts a little less: 24쪽 1~7열 the first claim,
 // 25쪽 7열~26쪽 2열 and 26쪽 6열~27쪽 2열 the claim repeated “with an unchanged face”, 27쪽 9~10열 and 29쪽 1~2열 the
 // king half believes, 33쪽 5열 “토공은 나의 은인”.
 for (const [node, choice] of [['claim','liver'], ['clarify','claim'], ['answer','claim-now'], ['need-answer','claim'], ['evidence-reply','claim']])
  effect(node, choice, {doubt:{add:-1}});
 // A report that the claim is unchecked feeds the courtiers' doubt: 29쪽 3~6열 “모두 거짓말이니 배를 가르고 보자”,
 // 30쪽 2~4열 소갈치. (Interpretive: in the original the courtiers doubt, not the turtle.)
 effect('relay', 'check', {doubt:{add:1}});
 effect('evidence-report', 'both', {doubt:{add:1}});
 // Asking to go alone is the worry 자가사리 raises, that the rabbit will not bring the liver back (33쪽 7~10열).
 effect('answer', 'alone', {doubt:{add:1}});
 // The king lets the rabbit go with the turtle (32쪽 9열~33쪽 2열); they cross the sea and land (35쪽 3~8열).
 effect('answer', 'escort', {road:{add:1}});
 effect('alone', 'accompany', {road:{add:1}});
 for (const choice of ['scope', 'mission']) effect('turtle-condition', choice, {road:{add:1}});

 // The doubt shows in the scene text where the original voices it. 자가사리 asks to keep the rabbit and send the
 // turtle alone, and the king refuses (33쪽 7~10열, 34쪽 1~3열).
 work.nodes.escort.variants = [{
  when:{doubt:{gte:2}},
  text:'용왕이 간을 가져오라며 토끼와 함께 육지에 다녀오도록 한다. 신하 하나는 토끼를 용궁에 남겨 두고 나만 보내자고 했지만, 용왕은 그 말을 물리쳤다. 이제 바닷길을 나설 수 있지만, 토끼의 간을 직접 확인한 것은 아니다. 출발하기 전에 왕의 부탁을 토끼에게 다시 전할까? 확인하지 못한 점을 남겨 두고 길을 나서도 될지, 한 번 더 생각한다.'
 }];
 // Interpretive: the same worry, heard when the rabbit asks to go alone.
 work.nodes.alone.variants = [{
  when:{doubt:{gte:2}},
  text:'토끼가 혼자 육지로 나가게 해 달라고 한다. 신하들 사이에서 토끼가 혼자 나가면 간을 가져오지 않을 것이라는 말이 나온다. 나는 토끼를 데려오라는 임무를 받아 여기까지 왔다. 왕은 토끼를 혼자 보내도 된다는 명을 내리지 않았다. 이 자리에서 내가 마음대로 허락할 수는 없다. 함께 가는 조건을 다시 꺼낼지, 왕의 뜻이 정해질 때까지 기다릴지 정해야 한다.'
 }];

 // Endings are chosen by the two meters at the end. Each names what the characters gained or gave up, not a grade.
 work.endings = [
  {id:'held', when:{road:{lte:0}, doubt:{gte:3}}, title:'의심 속에 남은 토끼',
   text:'용궁에서는 토끼의 말을 믿을 수 없다는 목소리가 커졌다. 토끼는 육지로 나갈 허락을 얻지 못하고 용궁에 붙잡혀 있다. 자라는 토끼를 데려왔지만 왕에게 드릴 간은 얻지 못했다.',
   basis:{source:`${scan} 25쪽 2~6열 “간이 오장육부에 달렸거늘”, 29쪽 3~6열 신하들 “모두 거짓말이니 배를 가르고 보자”, 33쪽 7~10열 자가사리 “토끼는 수궁에 머무르게 하자”`,
    interpretive:'원작의 용왕은 의심하는 신하를 물리치고 토끼를 내보낸다(34쪽 1~3열). 의심이 끝까지 커져 허락이 나지 않은 때를 가정했다.'}},
  {id:'palace', when:{road:{lte:0}, doubt:{lte:2}}, title:'아직 용궁에 있는 토끼',
   text:'토끼는 육지로 나갈 허락을 아직 얻지 못해 용궁에 남아 있다. 용궁은 토끼의 다음 말을 기다린다. 토끼는 간을 내주지 않았고, 자라는 왕에게 드릴 간을 아직 얻지 못했다.',
   basis:{source:`${scan} 20쪽 2~8열 용왕의 명과 결박, 32쪽 9열~33쪽 2열 토끼가 자라와 함께 가겠다고 청함`,
    interpretive:'원작의 토끼는 간을 가져오겠다고 청해 허락을 받는다. 그 허락이 나기 전에 멈춘 때를 가정했다.'}},
  {id:'harbor', when:{road:{gte:1, lte:1}}, title:'허락을 받고 멈춘 바닷길',
   text:'용왕은 토끼에게 자라와 함께 육지에 다녀오라고 허락했다. 토끼는 떠날 허락을 얻었지만 아직 용궁 안에 있다. 자라는 간을 가져오라는 명을 받았지만 아직 길을 나서지 않았다. 출발 전에 따진 조건이 두 인물 사이에 남아 있다.',
   basis:{source:`${scan} 33쪽 1~6열 용왕이 간을 가져오라며 치하함, 35쪽 1~7열 용왕의 전송`,
    interpretive:'원작에서는 허락을 받은 뒤 곧바로 떠난다. 떠나기 전에 멈춘 때를 가정했다.'}},
  {id:'trusted', when:{road:{gte:2}, doubt:{lte:1}}, title:'믿고 기다리는 용궁, 빈손의 자라',
   text:'토끼는 육지에 닿아 목숨을 지켰다. 용궁은 토끼의 말을 믿고 간을 기다린다. 자라는 간 없이 그 용궁으로 돌아가야 한다.',
   basis:{source:`${scan} 33쪽 5열 “토공은 나의 은인이로다”, 35쪽 3~5열 “내일 안으로 돌아오면”, 37쪽 4~7열 토끼가 자라에게 돌아가 알리라 함, 37쪽 10열~38쪽 1열 “나는 긴 목이 두 동강에 날 것이니”`,
    interpretive:false}},
  {id:'doubted', when:{road:{gte:2}, doubt:{gte:2}}, title:'의심을 뒤로하고 닿은 육지',
   text:'용궁에는 토끼의 말을 다 믿지 않는 목소리가 남아 있었다. 그래도 토끼는 육지에 닿아 목숨을 지켰다. 자라는 간 없이 돌아가야 한다. 용궁이 품은 의심은 맞았지만, 그 의심으로 간을 얻지는 못했다.',
   basis:{source:`${scan} 33쪽 7~10열 자가사리의 말, 34쪽 1~3열 용왕이 그 말을 물리침, 38쪽 8열~39쪽 2열 토끼가 자가사리를 두고 한 말, 39쪽 3~4열 “요술인 줄 모르던가”`,
    interpretive:'의심이 2 이상이면 원작의 자가사리처럼 의심하는 목소리가 남았다고 읽었다.'}}
 ];
}
