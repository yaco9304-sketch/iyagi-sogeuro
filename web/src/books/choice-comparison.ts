import { ensembleReadings } from '../../dist/ensemble-readings.js';
import { sceneLine } from '../../dist/prince-scene-lines.js';
import type { WorkId } from '../contracts/common.ts';
import type { StoryEvent } from '../contracts/ensemble.ts';
import { simpleChoice } from '../experience/choice-language.ts';

export type ChoiceComparison = { scene:string; mine:string; title:string; label:string; original:string; nearby:boolean };
type Anchor = readonly [nodes:string, title:string, paragraph:string];
const anchors: Record<WorkId, readonly Anchor[]> = {
  'palace-draft-v4': [
    ['shore last shore-goodbye shore-positions shore-rabbit-position shore-part', '육지에서 토끼가 한 말', '토끼:'],
    ['plea shore-turtle-position shore-report return-report', '목이 두 동강 난다는 자라', '자라:'],
    ['answer travel-condition escort turtle-condition', '은인이라 믿은 용왕과 의심한 신하', '앞뒤 사건 요약'],
    ['claim clarify need-answer evidence-reply', '토끼는 말을 이어 간다.', '토끼:'],
  ],
  'honggildong-v3': [
    ['den', '힘을 쓴 두 모습', '사찰 사건 요약'],
    ['hwalbin name', '힘을 쓴 두 모습', '이어지는 사건 요약'],
    ['granary', '힘을 쓴 두 모습', '그 뒤 이어지는 원작 서술'],
    ['parting', '아버지와 어머니에게 하직하는 길동', '길동: 집안에'],
    ['permission', '아버지와 어머니에게 하직하는 길동', '아버지:'],
    ['farewell', '아버지와 어머니에게 하직하는 길동', '길동: 소자가'],
    ['mother gildong-mother-answer gildong-mother-decision', '떠나겠다는 말을 들은 어머니', '길동:'],
    ['mother-reply mother-heard mother-quiet', '떠나겠다는 말을 들은 어머니', '어머니:'],
    ['moon gildong-example gildong-rule-answer', '달밤에 나눈 말', '길동:'],
    ['father father-listening father-reason', '달밤에 나눈 말', '아버지:'],
  ],
  'happy-prince-v1': [
    ['gold gold-request', '금박을 나누고 달라진 거리', '“나는 순금으로'],
    ['gold-answer gold-observe gold-return', '금박을 나누고 달라진 거리', '제비가 금박을'],
    ['city gold-question', '금박을 나누고 달라진 거리', '제비는 돌아와'],
    ['last-request last-next-night last-answer last-next-answer', '보석을 받은 작가와 소녀', '그다음 밤의 사건 요약'],
    ['match-look match-return', '보석을 받은 작가와 소녀', '보석을 받은 소녀의 말'],
    ['match-departure farewell-2', '떠나라는 말과 머무르겠다는 말', '“이제 앞을'],
    ['match-prince-reply', '떠나라는 말과 머무르겠다는 말', '“아니야, 작은'],
    ['eye-request eye-reply eye-next-night', '눈의 보석을 부탁받은 제비', '“이제 내게는'],
    ['eye-answer eye-final eye-next-answer', '눈의 보석을 부탁받은 제비', '제비는 왕자의 눈을'],
    ['writer-look writer-return', '보석을 받은 작가와 소녀', '보석을 발견한 작가의 말'],
    ['ruby-request ruby-again ruby-explain ruby-next-night', '하룻밤을 부탁하는 왕자', '왕자: 제비야'],
    ['travel', '하룻밤을 부탁하는 왕자', '제비: 이집트에서'],
    ['ruby-answer ruby-reanswer ruby-next-answer', '하룻밤을 부탁하는 왕자', '제비: 이곳은'],
  ],
  'everlasting-shirt-v1': [
    ['mother-sight final-disclosure', '두 벌 남았다는 거짓말과 어머니의 눈', '창남: “저의 어머니는'],
    ['teacher-understands', '두 벌 남았다는 거짓말과 어머니의 눈', '선생님: “그러나'],
    ['shirt-remainder next-explain', '사정을 들은 교실의 침묵', '“그런데, 동네'],
    ['last teacher-rethink', '사정을 들은 교실의 침묵', '모든 학생들은'],
    ['jacket', '만년 샤쓰라는 말', '창남: 선생님, 만년'],
    ['teacher', '만년 샤쓰라는 말', '선생님: 한창남'],
  ],
  'emperor-clothes-v1': [
    ['last king-hears king-final-word', '아이의 말 뒤에도 계속한 행진', '‘이제 이 행진을'],
    ['public minister-public minister-procession street-listener', '아이의 말 뒤에도 계속한 행진', '“그런데 아무것도 안 입었잖아!”'],
    ['king after-question king-plan-response', '신하의 말, 임금의 말', '임금은 신하들을 데리고'],
    ['inspection inspection-decision', '신하의 말, 임금의 말', '임금: 오,'],
    ['loom loom-notes', '신하의 말, 임금의 말', '신하의 속생각: 맙소사'],
    ['report question', '신하의 말, 임금의 말', '신하: 아,'],
  ],
};

type SourcePage = {title:string; label:string; text:string};
const savedPages = new Map<string, readonly SourcePage[]>();
function comparisonPages(episode:WorkId, edition:string) {
  const key = episode + '/' + edition;
  let pages = savedPages.get(key);
  if (!pages) {
    const loaded:SourcePage[] = ensembleReadings(episode,edition);
    savedPages.set(key,loaded);
    pages = loaded;
  }
  return pages;
}

export function playedLine(episode:WorkId, edition:string, choice:StoryEvent) {
  const line = sceneLine(episode,choice,edition);
  return line.speech ? '“' + line.text + '”' : simpleChoice(line.text);
}

export function compareChoice(episode:WorkId, edition:string, choice:StoryEvent, scene:string):ChoiceComparison | null {
  const pages = comparisonPages(episode,edition);
  const anchor = anchors[episode].find(([nodes]) => nodes.split(' ').includes(choice.node));
  const common = {scene, mine:playedLine(episode,edition,choice)};
  if (anchor) {
    const [,title,prefix] = anchor;
    for (const page of pages.filter(p => p.title === title)) {
      const block = page.text.split(/\n\s*\n/u).find((line:string) => line.startsWith(prefix));
      if (block) {
        const hasCaption = block.startsWith(prefix + '\n');
        return {...common, title, label:hasCaption ? prefix : page.label, original:hasCaption ? block.slice(prefix.length+1) : block, nearby:false};
      }
    }
  }
  const page = pages.find(p => p.title === scene && p.label.includes('요약'));
  return page ? {...common, title:page.title, label:page.label, original:page.text, nearby:true} : null;
}

export function kingComparison(action:string, scene:string, mine:string):ChoiceComparison | null {
  const pages = comparisonPages('palace-draft-v4','ensemble-v16');
  if (action === 'rk-proof' || action === 'rk-doubt') {
    const page = pages.find(p => p.title === (action === 'rk-proof' ? '토끼는 말을 이어 간다.' : '용왕은 곧바로 믿었을까?'));
    const original = page?.text.split(/\n\s*\n/u).at(-1);
    if (page && original) return {scene,mine,title:page.title,label:page.label,original,nearby:false};
  }
  const page = pages.find(p => p.title === '돌아갈 조건');
  return page ? {scene,mine,title:page.title,label:page.label,original:page.text,nearby:true} : null;
}
