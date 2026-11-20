// ensemble-v5 meters for 벌거벗은 임금님 (emperor-clothes-v1).
// Sources cited below are line numbers of evidence/literature/phase37/emperor-wikisource.txt
// (Andersen, Keiserens nye Klæder), the transcript the v3 scene sources already cite.
// `basis.interpretive` marks game-design simplifications that the original does not state.
// The meters follow the original's two halves: the praise that passes “fra Mund til Mund” (1038행)
// and the procession the emperor holds out after the child speaks (1062행).
export function meterize(work) {
 work.meters = [
  {key:'praise', label:'옷감을 칭찬한 사람', min:0, max:3, start:0,
   meaning:'보지 못한 옷감을 남 앞에서 아름답다고 말한 사람이에요. 임금이 칭찬하면 따라온 신하들도 같은 말을 해요. 한번 한 말은 나중에 바로잡아도 줄지 않아요.',
   basis:{source:'1014~1016행 신하는 보지 못했지만 말하지 않음, 1020~1022행 칭찬하고 임금에게 그대로 전함, 1036~1038행 임금이 칭찬하자 따라온 신하들도 같은 말을 함',
    interpretive:'원작에서는 관리 두 명이 차례로 칭찬한다. 체험의 신하 한 명으로 셌고, 임금을 따라온 신하들은 한 칸으로 셌다.'}},
  {key:'marched', label:'행진', min:0, max:3, start:0,
   meaning:'임금이 보이지 않는 옷을 입고 걸어간 만큼이에요. 행진이 시작되면 길가 사람들도 옷을 칭찬해요. 아이의 말을 듣고도 걸으면 한 칸, 끝까지 걸으면 또 한 칸이 채워져요.',
   basis:{source:'1038행 새 옷을 입고 행진하라는 권유, 1058행 행진과 길가 사람들의 칭찬, 1060~1062행 아이의 말과 “이제 행진을 끝까지 해야 한다”',
    interpretive:'원작은 행진을 칸으로 나누지 않는다. 아이의 말 뒤에 계속 걷기로 한 때와 끝까지 걸은 때를 두 칸으로 나누었다.'}}
 ];

 // No `units` on marched: the board draws unfilled units as lost pieces (struck through), which reads
 // wrong for steps not walked yet. Plain tally marks show only the steps taken.
 // `marched`, not `procession`: v4 already uses procession:true for “the procession has started”.
 // Only facts set by choices both characters see. loom and loom-notes are private, so checked,
 // heardPattern and observedEmpty never appear here.
 work.keyFacts = [
  {label:'신하의 보고', otherwise:'아직 보고하지 않았다',
   cases:[{when:{lateReport:'corrected'}, text:'행진 중에 확인한 것과 못 한 것을 다시 밝혔다'},
    {when:{publicReport:'corrected'}, text:'확인하지 못한 것을 칭찬한 부분을 바로잡았다'},
    {when:{corrected:true}, text:'앞서 한 보고를 바로잡겠다고 했다'},
    {when:{report:'praise'}, text:'보지 못한 옷감을 아름답다고 보고했다'},
    {when:{report:'empty'}, text:'옷감을 보지 못했다고 말했다'},
    {when:{report:'separated'}, text:'본 것과 들은 설명을 나누어 말했다'},
    {when:{report:'uncertain'}, text:'확신할 수 없어 더 확인해야 한다고 했다'}]},
  {label:'임금이 남 앞에서 한 말', otherwise:'아직 옷감에 대해 밝히지 않았다',
   cases:[{when:{processionPaused:true}, text:'행진을 멈추고 들은 말에 답했다'},
    {when:{publicClaim:'empty'}, text:'옷감이 보이지 않는다고 밝혔다'},
    {when:{publicClaim:'praise'}, text:'베틀 앞에서 아주 아름답다고 말했다'}]},
  {label:'거리의 말', otherwise:'아직 행진 전이다',
   cases:[{when:{procession:true}, text:'사람들은 옷을 칭찬한다. 한 아이가 아무것도 안 입었다고 말한다'}]}
 ];

 const effect = (node, choice, set) => {
  const target = work.nodes[node].choices.find(c => c.id === choice);
  if (!target) throw Error(`${node}/${choice}`);
  target.set = {...target.set, ...set};
 };
 // 1020~1022행: the minister praises the empty loom and repeats it to the emperor. Repeating it later
 // (question/repeat) is the same person, so it adds nobody.
 effect('report', 'praise', {praise:{add:1}});
 // 1038행: the emperor says “O det er meget smukt!”, his retinue says the same, and they advise him to
 // wear the clothes at the coming procession; 1058행 the procession goes out.
 for (const node of ['inspection', 'inspection-decision']) effect(node, 'praise', {praise:{add:2}, marched:{add:1}});
 // 1062행: the emperor thinks the people are right but “nu maa jeg holde Processionen ud”.
 effect('last', 'continue', {marched:{add:1}});
 // 1062행: the chamberlains carry the train that is not there; the procession goes on to the end.
 effect('king-final-word', 'continue', {marched:{add:1}});
 // The first pause had no fact of its own; the board names it like the later one.
 effect('last', 'pause', {processionPaused:true});

 // 1036행: the officials point at the empty loom “for they thought the others could surely see the cloth”.
 // When the minister has praised it, the emperor stands where those words have already been said.
 work.nodes.inspection.variants = [{
  when:{report:'praise'},
  text:'직공들의 베틀 앞에 직접 왔다. 신하는 이 옷감이 아름답다고 보고했다. 직공들은 손을 움직이며 무늬와 빛깔을 설명한다. 그런데 내 눈에는 아무것도 보이지 않는다. 내가 보이지 않는다고 하면, 신하의 말과도 어긋난다. 이 자리에서 칭찬하며 준비를 계속할까, 보이지 않는다고 밝힐까, 결정을 멈출까?'
 }];

 // Endings are chosen by the two meters at the end. Each names what the characters kept or gave up.
 work.endings = [
  {id:'unsaid', when:{praise:{lte:0}, marched:{lte:0}}, title:'아무도 칭찬하지 않은 옷감',
   text:'신하도 임금도 보지 못한 옷감을 아름답다고 말하지 않았다. 행진은 시작되지 않았다. 임금은 새 옷을 자랑할 행진을 얻지 못했다. 대신 두 사람은 보지 못한 것을 본 척하지 않았다.',
   basis:{source:'1014~1016행 보이지 않는다고 말하면 자리를 의심받을까 두려워함, 1038행 임금의 두려움',
    interpretive:'원작에 없는 갈래다. 두 사람이 칭찬하지 않았을 때를 가정했다.'}},
  {id:'minister-word', when:{praise:{gte:1}, marched:{lte:0}}, title:'신하의 칭찬만 남은 베틀',
   text:'신하는 자리를 지키려고 보지 못한 옷감을 임금에게 아름답다고 말했다. 그 말은 나중에 고쳐도 한 번 한 말로 남았다. 임금은 그 말을 따라 하지 않았고, 행진은 시작되지 않았다. 임금은 새 옷과 행진을 내려놓았다.',
   basis:{source:'1016행 “보이지 않는다고 말할 수는 없다”, 1020~1022행 신하가 칭찬을 임금에게 그대로 전함',
    interpretive:'원작의 임금은 신하의 칭찬을 따라 한다. 임금이 따라 하지 않았을 때를 가정했다.'}},
  {id:'child-stop', when:{marched:{gte:1, lte:1}}, title:'아이의 말 앞에서 멈춘 행진',
   text:'임금은 베틀 앞에서 아름답다고 말하고 행진을 시작했다. 아이의 말이 퍼지자 행진은 그 자리에서 더 나아가지 않았다. 임금은 끝까지 걷는 행진을 내려놓았다. 그 대신 사람들이 한 말을 마주했다.',
   basis:{source:'1060~1062행 아이의 말이 퍼지고 임금은 사람들이 옳다고 느낌',
    interpretive:'원작의 임금은 끝까지 걷는다. 아이의 말을 듣고 멈추었을 때를 가정했다.'}},
  {id:'late-stop', when:{marched:{gte:2, lte:2}}, title:'계속 걷다가 멈춘 임금',
   text:'임금은 아이의 말을 들은 뒤에도 계속 걸었다. 그러다 걸음을 멈추고 들은 말에 답했다. 한번 이어 간 행진을 스스로 멈추었다. 사람들 앞에서 체면은 잃었지만, 들은 말을 모른 척하지 않았다.',
   basis:{source:'1062행 “이제 행진을 끝까지 해야 한다”',
    interpretive:'원작의 임금은 끝까지 걷는다. 계속 걷다가 다시 생각해 멈추었을 때를 가정했다.'}},
  {id:'to-the-end', when:{marched:{gte:3}}, title:'끝까지 걸은 행진',
   text:'임금은 사람들이 옳다고 느끼면서도 행진을 끝까지 이어 갔다. 시종들은 있지도 않은 옷자락을 계속 들고 걸었다. 임금은 행진을 지켰다. 하지만 모두가 외친 말에는 답하지 않았다.',
   basis:{source:'1062행 “이제 행진을 끝까지 해야 한다”, 시종들이 없는 옷자락을 들고 감', interpretive:false}}
 ];
}
