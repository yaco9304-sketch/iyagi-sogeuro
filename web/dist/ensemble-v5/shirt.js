// ensemble-v5 meters for 만년 샤쓰 (everlasting-shirt-v1).
// Sources are line numbers of evidence/literature/phase37/shirt.txt (방정환, 만년 셔츠, 위키문헌),
// the transcript the v1~v4 scene sources already cite as “전사N행”.
// `basis.interpretive` marks game-design simplifications that the original does not state.
//
// In the original nobody knows how 창남 lives (988~993행) until the teacher asks and he answers,
// one piece at a time: the fire (1186~1187), the clothes given to the neighbours (1193~1202),
// his shirt given to his mother with “two are left” (1209~1223), and her blindness (1235).
// The one meter counts those four pieces once each, only when 창남 says them. Only 창남's choices
// move it, and none of the teacher's: the teacher learns nothing that 창남 does not say.
// No route changes: every v4 path is kept.

const pieces = [
 ['fireKnown', '마을에 난 불'],
 ['neighborsKnown', '이웃에게 나눈 옷'],
 ['motherKnown', '어머니께 드린 셔츠'],
 ['motherSightKnown', '앞을 보지 못하시는 어머니'],
];

export function meterize(work) {
 const choice = (node, id) => {
  const found = work.nodes[node].choices.find(c => c.id === id);
  if (!found) throw Error(`${node}/${id}`);
  return found;
 };
 const addSet = (node, id, set) => { const c = choice(node, id); c.set = {...c.set, ...set}; };

 work.meters = [
  {key:'known', label:'선생님이 들은 창남의 사정', min:0, max:pieces.length, start:0,
   meaning:'창남이 선생님께 직접 말한 집안 사정의 수예요. 하나를 말할 때마다 늘어요. 많고 적음에 좋고 나쁨은 없어요. 무엇을 말할지는 창남이 정해요.',
   basis:{source:'전사988~993행 아무도 창남의 집 사정을 몰랐고 창남은 집안 일을 말하지 않았다, 1186~1187행 마을의 불, 1193~1202행 이웃에게 나눈 옷, 1209~1223행 어머니께 드린 셔츠, 1235행 앞을 보지 못하시는 어머니',
    interpretive:'원작에서 선생님은 운동장에서 한 번에 차례로 듣는다. 들은 사정을 네 가지로 나누어 하나씩 셌다.'}}
 ];

 // Each piece is a flag that starts false on the first choice, so a later telling can be offered
 // as new (+1) or as already heard (no change). The opening node is the teacher's, before 창남 says anything.
 for (const c of work.nodes.shoes.choices) c.set = {...c.set, ...Object.fromEntries(pieces.map(([flag]) => [flag, false]))};

 // A telling choice becomes one copy per combination of the pieces it may repeat. Copies keep the v4 id,
 // so partner responses and saved labels still match, and their `when` lets exactly one show at a time.
 // `fresh` pieces cannot have been told before this node; `maybe` pieces can.
 const tells = (node, id, {fresh = [], maybe = [], repeatLabel}) => {
  const list = work.nodes[node].choices, index = list.findIndex(c => c.id === id), base = list[index];
  if (index < 0) throw Error(`${node}/${id}`);
  const copies = Array.from({length: 2 ** maybe.length}, (_, mask) => {
   const known = maybe.filter((_, bit) => mask & (1 << bit)), add = fresh.length + maybe.length - known.length;
   const copy = {...base, set:{...base.set, ...Object.fromEntries([...fresh, ...maybe].map(flag => [flag, true])), boundary:'open', ...(add ? {known:{add}} : {})}};
   if (maybe.length) copy.when = Object.fromEntries(maybe.map(flag => [flag, known.includes(flag)]));
   if (!add && repeatLabel) copy.label = repeatLabel;
   return copy;
  });
  list.splice(index, 1, ...copies);
 };
 // 1186~1187행: “저희 동리에 큰 불이 나서, 저의 집도 반이나 넘어 탔어요.”
 tells('explain', 'fire', {fresh:['fireKnown']});
 tells('quiet-answer', 'fire', {fresh:['fireKnown']});
 tells('private-detail', 'fire', {maybe:['fireKnown'], repeatLabel:'마을에 불이 난 일을 따로 조금 더 이야기하기'});
 tells('today', 'fire', {maybe:['fireKnown'], repeatLabel:'불이 난 마을 이야기를 조금 더 하기'});
 // 1193~1202행: the clothes went to the neighbours after the fire, so telling it also tells the fire.
 // The v4 reply already reads “불을 겪은 이웃에게 옷을 나누어 준 일” (neighbor-response).
 tells('next-explain', 'neighbors', {fresh:['neighborsKnown'], maybe:['fireKnown']});
 // 1209~1223행: “두 벌 남았으니, 하나는 어머니 입으시지요.” 하고 입고 있던 셔츠를 드렸다.
 tells('private-detail', 'mother', {fresh:['motherKnown']});
 tells('today', 'mother', {maybe:['motherKnown'], repeatLabel:'어머니께 셔츠를 드린 일을 조금 더 이야기하기'});
 tells('next-explain', 'mother', {maybe:['motherKnown'], repeatLabel:'어머니께 셔츠를 드린 일을 다시 설명하기'});
 tells('next-explain', 'separate', {maybe:['motherKnown']});
 tells('shirt-remainder', 'mother', {maybe:['motherKnown']});
 // 1235행: “저의 어머니는 제가 여덟 살 되던 해에 눈이 멀으셔서 보지를 못하고 사신답니다.”
 tells('mother-sight', 'tell', {fresh:['motherSightKnown']});

 // 창남's choices to keep something back are acts too, and the board says so (992~993행: he never
 // talked about his family). Telling a piece afterwards sets `boundary:'open'` above.
 for (const [node, id] of [['explain', 'private'], ['jacket', 'private'], ['movement-answer', 'private'], ['participation-step', 'explain']]) addSet(node, id, {boundary:'private'});
 for (const [node, id] of [['quiet-answer', 'later'], ['today', 'wait'], ['private-detail', 'later']]) addSet(node, id, {boundary:'later'});
 for (const [node, id] of [['next-explain', 'limit'], ['shirt-remainder', 'limit']]) addSet(node, id, {boundary:'limit'});
 addSet('mother-sight', 'limit', {boundary:'family'});

 // Both seats see only what was said aloud: the list grows with what 창남 told, never ahead of it.
 const subsets = Array.from({length: 2 ** pieces.length - 1}, (_, i) => pieces.filter((_, bit) => (i + 1) & (1 << bit)));
 work.keyFacts = [
  {label:'선생님이 들은 사정', otherwise:'아직 듣지 못했다',
   cases:subsets.map(told => ({when:Object.fromEntries(pieces.map(piece => [piece[0], told.includes(piece)])), text:told.map(([, name]) => name).join(' · ')}))},
  {label:'창남이 정한 범위', otherwise:'어디까지 말할지 창남이 정한다',
   cases:[{when:{boundary:'family'}, text:'가족 이야기는 지금 더 하지 않기로 했다'},
    {when:{boundary:'limit'}, text:'말하고 싶은 부분까지만 말하기로 했다'},
    {when:{boundary:'later'}, text:'자세한 이야기는 나중에 하기로 했다'},
    {when:{boundary:'private'}, text:'반 아이들 앞이 아니라 따로 말하고 싶다고 했다'}]}
 ];

 // Endings are chosen by how much the teacher heard. Each names what the two kept or gave up, not a grade.
 work.endings = [
  {id:'kept', when:{known:{lte:0}}, title:'창남이 지켜 둔 이야기',
   text:'창남은 집안 이야기를 꺼내지 않았다. 늘 그랬듯 자기 집 일은 마음속에 두었다. 선생님은 고쳐 신은 구두와 옷차림을 보았지만, 그 까닭은 듣지 못했다.',
   basis:{source:'전사988~993행 아무도 창남의 집 사정을 몰랐고 창남은 집안 일을 말하는 법이 없었다', interpretive:'원작의 창남은 선생님이 물을 때마다 사정을 말한다. 끝까지 말하지 않았을 때를 가정했다.'}},
  {id:'partial', when:{known:{gte:1, lte:pieces.length - 1}}, title:'들은 만큼 달라 보이는 차림',
   text:'창남은 집안 사정 가운데 일부를 선생님께 말했다. 선생님은 들은 만큼 창남의 차림을 다르게 보게 되었다. 아직 말하지 않은 이야기는 창남의 마음에 남아 있다.',
   basis:{source:'전사1186~1189행 불 이야기를 듣고 모두 혀끝을 참, 1193~1205행 옷을 나눈 사정을 듣고 고개를 숙임', interpretive:'원작은 어머니의 눈 이야기까지 이어진다. 중간에 멈추었을 때를 가정했다.'}},
  {id:'all', when:{known:{gte:pieces.length}}, title:'차림 뒤의 이야기를 모두 들은 날',
   text:'창남은 마을의 불, 이웃에게 나눈 옷, 어머니께 드린 셔츠, 앞을 보지 못하시는 어머니까지 말했다. 선생님은 창남의 차림 뒤에 있던 일을 모두 알게 되었다. 창남은 어머니께 셔츠가 한 벌 더 있다고 했던 말까지 꺼내야 했다.',
   basis:{source:'전사1209~1223행 두 벌 남았다며 어머니께 셔츠를 드림, 1235~1239행 앞을 보지 못하시는 어머니와 선생님의 눈물', interpretive:false}}
 ];
}
