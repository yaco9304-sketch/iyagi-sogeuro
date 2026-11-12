// Reading edition r2 of the rabbit solo manuscript. Only the shore pages change; the v5 rules, the v4 and v5 modules
// and every record or class that pinned them stay as written. Source: 『토생전』 scan PDF 35–39, read from the image.
// Illegible letters and the phrases around them are left out, marked by the omission line.
export * from './tokki-experience-data-v5.js';
import { originalPages as r1 } from './tokki-experience-data-v5.js';

export const originalReadingEdition = 'tokki-reading-r2';

const narration = text => ({ kind: 'narration', text });
const asText = blocks => blocks.map(block => (block.speaker ? `${block.speaker}: “${block.text}”` : block.text)).join('\n');

const pleaBlocks = [
  { speaker: '자라', text: '간이 상해 없어졌다면 그대는 죽든 살든 뜻대로 하겠지만, 나는 긴 목이 두 동강 날 것이오. 나를 위해, 간이 다 상해 없어졌더라도 남은 것이라도 가져다주시오. 그러면 우리 왕께서 병을 고치실 수 있으니 어서 가 봅시다.' },
  narration('자라는 힘을 다해 긴 목을 움츠렸다 뺐다 하고, 짧은 발을 자꾸 놀리며 비지땀을 흘렸다.'),
];
const reversalBlocks = [
  narration('토끼가 허허 웃으며 하늘에 고맙다고 인사하자, 자라는 토끼가 수궁 구경을 잘하고 나왔다고 고마워하는 줄로 여겼다.'),
  { speaker: '토끼', text: '이놈아, 미련한 네 용왕이며 둔한 신하들이구나! …… 요술인 줄 몰랐더냐? 오장육부에 달린 간을 어찌 마음대로 넣었다 뺐다 하겠느냐? …… 나도 네게 속아 용궁 귀신이 될 뻔했다.' },
  { kind: 'omission', text: '‘……’은 원작의 말을 줄인 자리예요.' },
];
const passage = (id, title, location, quote, scanPage, blocks) => ({
  id, sceneId: 'shore', title, location, quote, quoteLabel: '원문 · 현대 표기로 전사',
  reading: asText(blocks.filter(block => block.kind !== 'omission')), readingLabel: '제작진 현대어 옮김',
  context: '', question: '', interpretations: [], scanPage,
});

export const originalPages = [r1[0], r1[1],
  {
    id: 'shore-plea', topicId: 'shore', art: 'shore', title: '목이 두 동강 난다는 자라',
    before: '토끼와 자라가 육지에 닿았다. 자라가 어서 간을 찾아 들어가자고 하자, 토끼는 간을 감추어 두었지만 요즘 날이 더워 상해 없어졌을지도 모른다고 한다. 그러면서 자기는 빈손으로 왕을 뵐 수 없으니 자라더러 먼저 수궁에 돌아가 알리라고 한다.',
    passage: passage('tokki-shore-plea', '자라의 애원', '스캔 PDF 37쪽 10열–38쪽 6열, 하단 번호 36–37',
      '간이 슬허시면 그ᄃᆡ는 죽으나 사나 임의로 ᄒᆞᆫ더니와 나는 긴 목이 두 동강에 날 거시니', '37–38', pleaBlocks),
    text: asText(pleaBlocks), blocks: pleaBlocks, after: '',
    location: '앞 줄거리 PDF 35–37쪽 요약 · 자라의 말과 서술 PDF 37–38쪽 제작진 현대어 옮김',
    question: '', help: '',
  },
  {
    id: 'shore', title: '육지에서 토끼가 한 말', before: '',
    compareBefore: '자라는 목이 두 동강 날 것이라며 남은 것이라도 달라고 매달렸다. 토끼가 허허 웃자, 자라는 구경을 잘했다는 인사로 여겼다.',
    passage: passage('tokki-shore-reversal', '토끼의 말', '스캔 PDF 38쪽 6–9열, 39쪽 3–4열·7–8열, 하단 번호 37–38',
      '요술인 줄 모로든가 오장뉵부에 달인 간을 임의로 츌입헐손가 … 나도 네게 속아 용궁 귀신이 될 번ᄒᆞᆫ 기', '38–39', reversalBlocks),
    text: asText(reversalBlocks.filter(block => block.kind !== 'omission')), blocks: reversalBlocks, after: '',
    location: '서술과 대사 PDF 38–39쪽 제작진 현대어 옮김 · 가운데 일부 생략',
    question: '자라에게 “요술인 줄 몰랐더냐?”라고 말하는 토끼가 어떻게 보이니?',
    help: '용왕 앞에서 “분명합니다”라고 한 말과 자라에게 “요술인 줄 몰랐더냐?”라고 한 말을 나란히 놓아 봐. 긴 목이 두 동강 난다는 자라의 말도 함께 살펴봐. 어떤 느낌이 들었는지 말해도 좋아. 처음 생각을 유지해도, 바꾸어도 괜찮아.',
  },
];
