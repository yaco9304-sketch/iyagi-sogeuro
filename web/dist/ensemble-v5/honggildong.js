// ensemble-v5 meters for 홍길동전 (honggildong-v3).
// Sources are line numbers of evidence/literature/honggildong.txt (30장 경판본 전사), the transcript the
// v3/v4 scene sources already cite. `basis.interpretive` marks what the original does not state.
//
// v4 stops at a reading bridge (`outside`) when 길동 leaves home, so the pair never acts in scene 3
// (집 밖에서 얻은 힘, 1243~1362행). v5 plays that scene: 길동 leads the band, 아버지 hears the rumour.
// The two meters follow what the band's actions did to others: grain that reached the poor, and the
// authorities who set out after 길동. Scenes 0~2 stay as in v4; their choices are words, not costs.
//
// Route changes (each rests on the line given):
// - farewell/* → den instead of the `outside` bridge: right after the farewells 길동 leaves and reaches
//   the bandits' den (1240, 1248). The bridge's reading prompt stays in the scene 3 link question.
// - den → hwalbin, hwalbin → granary → name → father-rumor → next-step → end: the order of 1264~1330행
//   (temple, 활빈당, 함경 감영, the posted name, the eight 길동). 아버지 hears the rumour once the name is out
//   (1316, 1416); in the original he does not report it (another official does, 1416).

const partner = (fallback, after = {}) => ({ fallback, after });

export function meterize(work) {
 work.meters = [
  {key:'shared', label:'가난한 사람에게 간 몫', min:0, max:2, start:0,
   meaning:'활빈당이 빼앗은 곡식이나 재물을 가난한 사람에게 나눌 때마다 늘어요. 빼앗기만 하고 나누지 않으면 그대로예요.',
   basis:{source:'1308행 “지빈무의한 자 있으면 구제”, 1312행 함경감사의 수탈, 1468행 “수령의 준민고택하는 재물을 탈취”',
    interpretive:'원작은 구제를 요약으로만 말한다. 감영 곡식을 나누는 일은 원작에 없다(원작은 처소로 가져간다, 1320행).'}},
  {key:'pursuit', label:'길동을 쫓는 관아', min:0, max:4, start:0,
   meaning:'관아가 길동이 한 일을 알고 잡으러 나설 때마다 늘어요. 늘어날수록 더 높은 곳에서 길동을 잡으라는 명령이 내려와요.',
   basis:{source:'1278행 “홍판서 댁 자제”, 1298행 합천 관군, 1316~1318행 북문의 방과 감사의 군사, 1322행 길동의 걱정, 1324~1330행 여덟 길동과 임금의 명, 1406~1408행 수령을 벌한 일과 임금의 노여움, 1416~1424행 조정이 길동의 집안을 앎',
    interpretive:'관아가 나선 일을 한 칸씩 셌다. 이름을 남기지 않은 감영 습격은 세지 않았다. 아버지가 조정에 알리는 일은 원작에 없다(원작은 다른 신하가 알린다, 1416행).'}}
 ];

 work.keyFacts = [
  {label:'길동의 이름', otherwise:'무리 밖에서는 아무도 모른다',
   cases:[{when:{decoys:true}, text:'여덟 명의 홍길동이 팔도에 나타났다'},
    {when:{fatherChoice:'report'}, text:'조정이 도적 길동의 집안을 안다'},
    {when:{named:true}, text:'감영 북문에 ‘활빈당 행수 홍길동’이 붙었다'},
    {when:{temple:true}, text:'절에서는 ‘홍판서 댁 자제’로 알려졌다'}]},
  {label:'최근에 한 일', otherwise:'아직 아무것도 빼앗지 않았다',
   cases:[{when:{decoys:true}, text:'고을 창고의 곡식과 서울로 가던 물건을 가져갔다'},
    {when:{gave:true}, text:'수령의 재물을 가난한 사람들에게 나눴다'},
    {when:{granary:'shared'}, text:'감영 곡식을 굶주린 백성에게 나눴다'},
    {when:{granary:'kept'}, text:'감영 곡식을 무리의 소굴로 가져갔다'},
    {when:{temple:true}, text:'절의 재물을 무리의 소굴로 가져갔다'}]},
  {label:'아버지', otherwise:'길동의 소식을 모른다',
   cases:[{when:{fatherChoice:'report'}, text:'도적이 내 아들이라고 조정에 알렸다'},
    {when:{fatherChoice:'letter'}, text:'길동에게 집으로 돌아오라고 전했다'},
    {when:{fatherChoice:'wait'}, text:'아무에게도 말하지 않고 기다린다'}]}
 ];

 // 1240, 1248: the farewells lead straight out of the house to the den.
 for (const choice of work.nodes.farewell.choices) choice.next = 'den';
 delete work.nodes.outside;

 Object.assign(work.nodes, {
  // 1248~1264행: the den, the thousand-geun stone, the band's proposal to raid the temple at 합천.
  den: {scene:3, actor:0,
   text:'아버지와 어머니에게 하직하고 집을 나왔다. 정처 없이 걷다가 큰 바위 밑 돌문 안으로 들어서니, 도적들이 모여 사는 곳이었다. 내가 천 근이나 되는 돌을 들어 보이자 무리는 나를 우두머리로 삼았다. 이제 무리가 묻는다. “합천의 절에 재물이 많은데, 장군 생각은 어떻소?”',
   choices:[
    {id:'temple', label:'공부하러 온 척 절을 속여 재물을 빼앗기', next:'hwalbin', set:{temple:true, known:true, pursuit:{add:1}}}, // 1278 “홍판서 댁 자제”, 1296 재물을 가져감, 1298 불목한이 관가에 알려 관군이 쫓음.
    {id:'refuse', label:'절의 재물은 건드리지 말자고 하기', next:'hwalbin', set:{}} // interpretive: 원작의 길동은 무리의 뜻을 따른다(1268).
   ],
   readingQuestions:{
    temple:'원작에서 절의 재물은 누구에게 갔나요? 뒤에 이어지는 활빈당 서술과 견주어 보세요.',
    refuse:'네 장면의 길동은 절의 재물을 건드리지 않았어요. 원작의 길동은 무리의 제안에 어떻게 답하나요?'
   },
   partner:partner('temple')},

  // 1302~1312행: back at the den, the name 활빈당, news of 함경감사.
  hwalbin: {scene:3, actor:0,
   text:'나는 무리와 함께 무예를 익혔다. 무리의 이름을 ‘활빈당’이라고 지었다. 가난한 사람을 살린다는 뜻이다. 그때 소식이 들려온다. 함경감사가 백성의 재물을 마구 거두어, 백성들이 견디지 못한다고 한다. 감영 창고에는 곡식이 쌓여 있다.',
   variants:[{when:{temple:true},
    text:'나는 ‘홍판서 댁 자제’라며 절에 들어갔고, 그사이 무리가 절의 재물을 가져갔다. 쫓아온 관군에게는 승려 차림으로 엉뚱한 길을 알려 주었다. 나는 무리의 이름을 ‘활빈당’이라고 지었다. 그때 함경감사가 백성의 재물을 마구 거두어, 백성들이 견디지 못한다는 소식이 들려온다.'}],
   choices:[
    {id:'granary', label:'함경 감영의 창고를 열어 곡식을 가져오기', next:'granary', set:{}}, // 1312~1314.
    {id:'watch', label:'아직 감영을 치지 않고 백성의 형편을 더 알아보기', next:'father-rumor', set:{}} // interpretive.
   ],
   readingQuestions:{
    granary:'원작의 길동은 함경감사를 그냥 두지 못한다고 해요. 그 까닭으로 든 말은 무엇인가요?',
    watch:'네 장면의 길동은 감영을 바로 치지 않았어요. 원작에서 길동이 함경감사를 치려는 까닭은 무엇인가요?'
   },
   partner:partner('granary')},

  // 1314행: the fire at the south gate, the granary opened, out through the north gate.
  granary: {scene:3, actor:0,
   text:'남문 밖에 불을 지르자 관아 사람들과 백성들이 모두 불을 끄러 달려갔다. 그사이 우리는 감영 창고를 열고 곡식과 돈, 무기를 수레에 실었다. 북문을 빠져나온 지금, 이 곡식을 어디로 가져갈지 정한다.',
   choices:[
    {id:'share', label:'굶주린 백성에게 곡식을 나누어 주기', next:'name', set:{granary:'shared', shared:{add:1}}}, // interpretive: 1308 구제의 서술을 이 사건에 적용.
    {id:'keep', label:'곡식을 무리의 소굴로 가져가기', next:'name', set:{granary:'kept'}} // 1320 “전곡을 많이 도적하여 … 처소에 돌아오니”.
   ],
   readingQuestions:{
    share:'체험에서는 감영 곡식을 백성에게 나눴어요. 원작에서 길동의 무리는 가져온 곡식과 무기를 어떻게 하나요?',
    keep:'원작에서도 무리는 곡식을 소굴로 가져가요. 활빈당이 가난한 사람을 구제했다는 서술과 이 행동을 함께 읽으면 어떤 생각이 드나요?'
   },
   partner:partner('keep')},

  // 1316~1322행: the notice on the north gate and 길동's own worry that the name makes capture likely.
  name: {scene:3, actor:0,
   text:'날이 밝으면 감사는 창고가 빈 것을 알게 된다. 북문에 내 이름을 써 붙이면 누가 이 일을 했는지 모두 알게 된다. 이름이 알려지면 나를 잡으려는 사람도 늘어날 것이다.',
   choices:[
    {id:'post', label:'북문에 ‘활빈당 행수 홍길동’이라고 써 붙이기', next:'father-rumor', set:{named:true, known:true, pursuit:{add:1}}}, // 1316~1318 감사 발군, 1322.
    {id:'nameless', label:'이름을 남기지 않고 떠나기', next:'father-rumor', set:{}} // interpretive.
   ],
   readingQuestions:{
    post:'원작의 길동은 이름을 써 붙인 뒤 무엇을 걱정하나요? 그래도 이름을 알린 까닭을 생각해 보세요.',
    nameless:'네 장면의 길동은 이름을 남기지 않았어요. 원작의 길동은 왜 북문에 이름을 붙였을까요?'
   },
   partner:partner('post')},

  // 아버지 hears of the band. In the original he says nothing and falls ill (1428); another official
  // tells the king whose son 길동 is (1416). The letter follows the brother's notice (1436).
  'father-rumor': {scene:3, actor:1,
   text:'길동이 집을 떠난 지 여러 달이 지났다. 어디에서 무엇을 하는지 아무 소식이 없다. 나는 떠나는 아이를 붙잡지 못하고 무사하기만 당부했다. 이제 아버지로서 무엇을 할까?',
   variants:[
    {when:{named:true},
     text:'함경 감영 북문에 ‘활빈당 행수 홍길동’이라는 글이 붙었다는 소문이 서울까지 들려온다. 집을 나간 내 아들의 이름이다. 이 일이 알려지면 우리 집안도 무사하기 어렵다. 그래도 그 아이는 내 아들이다.'},
    {when:{temple:true},
     text:'합천의 절에 ‘홍판서 댁 자제’라는 젊은이가 다녀간 뒤, 절의 재물이 사라졌다는 소문이 들려온다. 집을 나간 길동일지도 모른다. 집안이 화를 입을까 두렵고, 아이도 걱정된다.'}
   ],
   choices:[
    {id:'wait', label:'아무에게도 말하지 않고 소식을 기다리기', next:'next-step', set:{fatherChoice:'wait'}}, // 1416, 1428.
    {id:'report', label:'그 도적이 내 아들이라고 조정에 먼저 알리기', when:{known:true}, next:'next-step', set:{fatherChoice:'report', pursuit:{add:1}}}, // interpretive; effect 1416~1432: 조정이 집안을 알자 형에게 잡으라 명함.
    {id:'letter', label:'사람을 보내 길동에게 집으로 돌아오라고 전하기', next:'next-step', set:{fatherChoice:'letter'}} // interpretive; 1436 형의 방 “일찍 자현하면 너의 죄도 덜릴 것”.
   ],
   readingQuestions:{
    wait:'아버지는 소식을 기다렸어요. 원작에서 길동은 무리에게 집을 떠난 까닭을 어떻게 말하나요?',
    report:'네 장면의 아버지는 조정에 먼저 알렸어요. 원작에서 집을 나간 길동은 무리 앞에서 자신을 누구의 아들이라고 소개하나요?',
    letter:'아버지는 돌아오라는 말을 전했어요. 원작에서 길동이 무리에게 말한, 집을 떠난 까닭은 무엇인가요?'
   },
   partner:partner('wait')},

  // 1320~1330행 (eight 길동, the 장계, the king's order) or 1308·1406행 (the 수령's wealth to the poor).
  'next-step': {scene:3, actor:0,
   text:'아직 무리 밖에서는 내 이름을 아는 사람이 거의 없다. 활빈당은 내 말을 기다린다. 이제 무리를 어떻게 움직일까?',
   variants:[
    {when:{fatherChoice:'letter'},
     text:'아버지가 보낸 사람이 나를 찾아왔다. 아버지는 집으로 돌아오라고 하신다. 아버지를 아버지라 부를 수 있게 되었지만, 서자인 나는 글을 잘해도 높은 벼슬에 오를 수 없다. 이제 무리를 어떻게 움직일까?'},
    {when:{fatherChoice:'report'},
     text:'조정이 도적 홍길동이 홍판서의 아들이라는 것을 알았다는 소문이 들린다. 이제 집안사람들까지 나를 잡는 일에 나서게 될지 모른다. 이제 무리를 어떻게 움직일까?'},
    {when:{named:true},
     text:'북문에 내 이름을 써 붙였으니 소문이 빠르게 퍼질 것이다. 오래지 않아 잡히기 쉽다. 활빈당은 내 말을 기다린다. 이제 무리를 어떻게 움직일까?'}
   ],
   choices:[
    {id:'decoys', label:'허수아비 일곱을 만들어 여덟 길동이 팔도로 흩어지기', when:{named:true}, next:'end',
     set:{decoys:true, pursuit:{add:1}, outcome:'여덟 명의 길동이 팔도에 나타나 고을 창고의 곡식과 서울로 가던 물건을 가져갔다. 팔도의 감사들이 이 일을 임금에게 알렸다.'}}, // 1322~1330.
    {id:'give', label:'수령이 백성에게서 거둔 재물을 빼앗아 가난한 사람들에게 나누기', next:'end',
     set:{gave:true, shared:{add:1}, pursuit:{add:1}, outcome:'활빈당은 수령이 백성에게서 거둔 재물을 빼앗아 가난한 사람들에게 나누었다. 재물을 빼앗긴 수령들은 활빈당을 잡아 달라고 조정에 알렸다.'}}, // 1308, 1406~1408.
    {id:'rest', label:'소굴로 돌아가 한동안 움직이지 않기', next:'end',
     set:{outcome:'활빈당은 소굴로 돌아가 한동안 움직이지 않았다. 바깥에서는 활빈당의 소식이 잦아들었다.'}} // interpretive.
   ],
   readingQuestions:{
    decoys:'여덟 길동은 고을 창고와 서울로 가던 물건을 가져갔어요. 원작의 활빈당 서술에서 건드리지 않았다고 한 재물은 무엇인가요?',
    give:'체험의 활빈당은 수령의 재물을 나누었어요. 원작 서술에서 활빈당이 빼앗는 재물과 건드리지 않는 재물은 무엇인가요?',
    rest:'네 장면의 길동은 무리를 멈췄어요. 원작에서 길동이 우두머리가 된 뒤 무리와 처음 한 일은 무엇인가요?'
   },
   // The partner 길동 answers the father's plea as he answers the king (1468): he takes only the 수령's
   // wealth and spares the people. Otherwise he follows the original (1322~1324).
   partner:partner('give', {'father-rumor/letter':'give', 'name/post':'decoys'})}
 });

 // The ending is read from the two meters. Each names what 길동 and 아버지 gained or gave up.
 work.endings = [
  {id:'hidden', when:{pursuit:{lte:1}, shared:{lte:0}}, title:'소굴 안의 우두머리',
   text:'길동은 무리의 우두머리가 되었고 아직 크게 쫓기지 않는다. 그러나 가난한 사람에게 간 몫은 없다. 임금은 길동이 누구인지, 왜 집을 떠났는지 모른다. 아버지의 집은 아직 길동의 일로 조정의 의심을 받지 않는다.',
   basis:{source:'1258~1260행 우두머리가 됨, 1544행 이름을 알려 임금이 알게 하려 했다는 길동의 말',
    interpretive:'원작의 길동은 여기서 멈추지 않는다. 무리를 크게 움직이지 않았을 때를 가정했다.'}},
  {id:'quiet-help', when:{pursuit:{lte:1}, shared:{gte:1}}, title:'조용히 나눈 몫',
   text:'활빈당이 빼앗은 것 가운데 일부가 가난한 사람들에게 갔다. 길동은 아직 크게 쫓기지 않는다. 그러나 임금은 길동이 누구인지, 왜 집을 떠났는지 모른다. 아버지의 집은 아직 길동의 일로 조정의 의심을 받지 않는다.',
   basis:{source:'1308행 가난한 사람을 구제함, 1544행 이름을 알려 임금이 알게 하려 했다는 길동의 말',
    interpretive:'원작의 길동은 이름을 알려 임금까지 알게 한다(1316, 1328, 1544행). 크게 쫓기지 않고 나눴을 때를 가정했다.'}},
  {id:'wanted', when:{pursuit:{gte:2}, shared:{lte:0}}, title:'쫓기는 도적의 우두머리',
   text:'관아가 여러 곳에서 길동의 무리를 잡으려고 나섰다. 빼앗은 것은 무리가 가졌고, 가난한 사람에게 간 몫은 없다. 길동은 쫓기는 몸이 되었다. 길동의 일로 아버지의 집안도 무사하기 어렵게 되었다.',
   basis:{source:'1302행 절의 재물, 1320행 감영 곡식을 처소로 가져옴, 1324~1330행 고을 창곡·봉물과 임금의 명, 1422·1428행 아버지가 갇히고 병듦',
    interpretive:'원작은 활빈당이 가난한 사람을 구제했다고 요약한다(1308행). 이 결말은 원작에 나온 사건(절·감영·고을 창고)만 따랐다.'}},
  {id:'hwalbin', when:{pursuit:{gte:2}, shared:{gte:1}}, title:'쫓기는 활빈당',
   text:'활빈당이 빼앗은 것 가운데 일부가 가난한 사람들에게 갔다. 관아가 여러 곳에서 길동의 무리를 잡으려고 나섰다. 길동은 ‘활빈당’이라는 이름에 맞는 일을 했지만 쫓기는 몸이 되었다. 길동의 일로 아버지의 집안도 무사하기 어렵게 되었다.',
   basis:{source:'1308행 수령의 불의한 재물을 빼앗아 구제함, 1328~1330행 임금의 명, 1422·1428행 아버지가 갇히고 병듦, 1468행 “백성은 추호불범 … 수령의 재물을 탈취”',
    interpretive:false}}
 ];

 // v4 records a fact for almost every line of scenes 0~2 (first, father, night, ...), but only
 // nightResponse and motherDecision are read, by variants. Each unread fact multiplies the (node, facts)
 // states without changing anything a student sees: v4 has over 1.7 million. v5 keeps only the facts
 // some condition reads, plus the outcome the ending shows. Texts, labels and routes are unchanged.
 const read = new Set(['outcome']);
 const conditions = [...Object.values(work.nodes).flatMap(n => [...(n.variants || []), ...n.choices]),
  ...work.keyFacts.flatMap(f => f.cases), ...work.endings];
 for (const item of conditions) for (const key of Object.keys(item.when || {})) read.add(key);
 for (const node of Object.values(work.nodes)) for (const choice of node.choices)
  if (choice.set) choice.set = Object.fromEntries(Object.entries(choice.set).filter(([key]) => read.has(key)));
}
