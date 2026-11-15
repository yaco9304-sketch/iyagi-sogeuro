// Consecutive passages within each range; the gap between pages 2 and 3 is disclosed.
export const princeEntryReading = {
  version: 'prince-entry-reading-v1',
  source: 'Oscar Wilde, The Happy Prince · Project Gutenberg #902',
  url: 'https://www.gutenberg.org/files/902/902-h/902-h.htm',
  evidence: 'evidence/literature/phase37/happy-prince.txt',
  label: '원작 대목 · 제작진 한국어 옮김',
  omissions: '제비가 도시에 도착하기 전 이야기는 앞에 더 있어요. 두 번째와 세 번째 대목 사이에서는 제비가 동상의 재료를 혼잣말로 생각하는 부분을 생략했어요. 대목 제목은 제작진이 붙였어요.',
  question: '왕자는 궁전에 있을 때와 지금, 무엇을 다르게 보고 있나요? 글에서 찾은 말을 함께 남겨도 좋아요.',
  pages: [
    { title: '행복한 왕자의 눈물', lines: [565,578], paragraphs: [
      '행복한 왕자의 눈에는 눈물이 가득했고, 눈물은 금빛 뺨을 타고 흘렀다. 달빛에 비친 얼굴이 너무나 아름다워 작은 제비는 가엾은 마음이 들었다.',
      '“누구세요?” 제비가 물었다.\n“나는 행복한 왕자야.”\n“그런데 왜 울고 계세요?” 제비가 물었다. “저를 흠뻑 적셨잖아요.”',
    ] },
    { title: '담장 안과 높은 받침대', lines: [581,593], paragraphs: [
      '“내가 살아서 사람의 심장을 가지고 있을 때는 눈물이 무엇인지 몰랐어. 슬픔이 들어올 수 없는 상수시 궁전에서 살았거든. 낮에는 정원에서 친구들과 놀고, 저녁에는 큰 홀에서 앞장서 춤을 추었지. 정원 둘레에는 아주 높은 담장이 있었지만, 그 너머에 무엇이 있는지 물으려 하지 않았어. 내 주위는 모두 아름다웠으니까. 신하들은 나를 행복한 왕자라 불렀고, 즐거움이 행복이라면 나는 정말 행복했지.”',
      '“그렇게 살다가 죽었어. 이제 사람들은 죽은 나를 이 높은 곳에 세워 놓았지. 그래서 나는 우리 도시의 추한 모습과 온갖 비참함을 볼 수 있어. 내 심장은 납으로 되어 있지만, 그래도 울지 않을 수 없구나.”',
    ] },
    { title: '창문 너머의 어머니와 아이', lines: [601,614], paragraphs: [
      '“멀리, 저 작은 거리에는 가난한 집이 있어.” 동상이 낮고 음악 같은 목소리로 말을 이었다. “창문 하나가 열려 있어서, 탁자에 앉은 여자가 보여. 얼굴은 여위고 지쳤고, 거칠고 붉은 손에는 바늘에 찔린 자국이 가득해. 바느질하는 사람이거든. 다음 궁중 무도회에서 왕비의 가장 아름다운 시녀가 입을 공단 드레스에 시계꽃을 수놓고 있어.”',
      '“방구석 침대에는 어린 아들이 아파서 누워 있어. 열이 나서 오렌지를 달라고 하지만, 어머니가 줄 것이라고는 강물뿐이라 아이가 울고 있구나. 제비야, 제비야, 작은 제비야, 내 칼자루의 루비를 저 여자에게 가져다주지 않겠니? 내 발은 이 받침대에 붙어 있어서 움직일 수가 없어.”',
    ] },
  ],
};

export function newEntryReading() {
  return { version: princeEntryReading.version, page: 0, note: '', entered: false };
}

export function validEntryReading(value) {
  return value && value.version === princeEntryReading.version &&
    Number.isInteger(value.page) && value.page >= 0 && value.page <= princeEntryReading.pages.length &&
    typeof value.note === 'string' && value.note.length <= 2000 && typeof value.entered === 'boolean';
}
