// N3: these excerpts belong to the versioned solo manuscripts. Legacy episode passages stay unchanged.
const n = text => ({ kind: 'narration', text });
const s = (speaker, text) => ({ kind: 'speech', speaker, text });
const reading = value => ({ ...value, reading: value.pages.flat().map(p => p.kind === 'speech' ? `${p.speaker}: “${p.text}”` : p.text).join('\n\n') });
const origin = (kind, scene, location, note) => ({ kind, scene, location, note });
const invented = origin('new', '이 선택으로 달라진 가상 대화', 'N3 제작진 원고', '이 선택에 답하도록 새로 만든 말이에요.');

export const princeReading = reading({
  passage: 'prince-feet', title: '하룻밤을 부탁하는 왕자', readingLabel: '제작진 현대어 옮김',
  context: '도시 위 동상이 된 왕자가 아픈 아이와 바느질하는 어머니를 보고, 이집트로 떠나려는 제비에게 부탁해요. 이 대목은 제비가 들려준 이집트 이야기와, 돌을 던지던 아이들이 싫다는 제비의 대답을 생략한 발췌예요.',
  location: 'The Happy Prince, 첫날 밤 “Far away”부터 “Thank you, little Swallow”까지의 부탁과 대답 발췌',
  time: '원작의 첫날 밤 · 첫 부탁', comparePage: 1,
  pages: [
    [s('왕자', '저 멀리 작은 집에 여자가 바느질을 하고 있어. 구석 침대에는 아픈 아이가 누워 있단다. 열이 나서 오렌지를 달라지만, 어머니에게는 강물밖에 없어. 제비야, 제비야, 작은 제비야. 내 칼자루의 루비를 가져다주겠니? 내 발은 받침대에 붙어 있어 움직일 수 없단다.')],
    [s('제비', '이집트에서 친구들이 나를 기다리고 있어요.'), s('왕자', '제비야, 제비야, 작은 제비야. 하룻밤만 내 곁에 머물며 심부름을 해 주지 않겠니? 아이는 몹시 목이 마르고, 어머니는 슬퍼하고 있단다.')],
    [n('왕자가 몹시 슬퍼 보여서 작은 제비는 안타까웠다.'), s('제비', '이곳은 아주 춥지만, 하룻밤은 머물면서 왕자님의 심부름을 할게요.'), s('왕자', '고맙구나, 작은 제비야.')],
  ],
  question: '왕자의 부름과 제비의 대답이 어떻게 들리나요?',
  actions: ['p-ruby', 'p-listen', 'p-time'], momentPriority: ['p-ruby', 'p-listen', 'p-time'],
  help: '왕자는 움직일 수 없고 제비에게는 떠날 길이 있어요. “제비야”의 되풀이와 “하룻밤” 중 마음에 남는 말을 짚어 보세요. 제비가 안타까워했다는 것은 작품이 알려 준 마음이에요. 그 밖에 내가 짐작한 마음과 나누어 생각해 보세요. 더 부탁하기와 보내 주기 중 정답을 고르는 질문은 아니에요.',
});
export const princeReturnReading = reading({
  passage: 'prince-night', title: '추운 밤에 따뜻하다는 말', readingLabel: '제작진 현대어 옮김',
  context: '원작에서는 제비가 루비를 전하고 돌아와 한 말이에요. 루비를 전하지 않은 내 체험과는 다른 사건이에요.',
  location: 'The Happy Prince, 첫 심부름 뒤 “Then the Swallow flew back”부터 “Thinking always made him sleepy”',
  time: '원작의 첫날 밤 · 루비를 전한 뒤', comparePage: 0,
  pages: [
    [n('제비는 왕자에게 돌아와 자기가 한 일을 들려주었다.'), s('제비', '이상해요. 이렇게 추운데도 몸이 아주 따뜻하게 느껴져요.'), s('왕자', '좋은 일을 했기 때문이란다.'), n('제비는 생각에 잠겼다가 잠이 들었다. 제비는 생각만 하면 졸렸다.')],
  ],
  question: '“춥다”와 “따뜻하다”가 함께 나오니 어떤 느낌이 드나요?',
  actions: ['p-night', 'p-send', 'p-stay', 'p-thanks', 'p-hear'],
  momentPriority: ['p-hear', 'p-stay', 'p-thanks', 'p-send', 'p-night'],
  help: '바깥 날씨와 제비가 느끼는 따뜻함을 견주어 보세요. “좋은 일을 했기 때문”은 작품 속 왕자가 한 대답이에요. 내 선택을 맞고 틀림으로 나누는 평가가 아니에요. 마지막에 제비가 잠드는 모습은 어떻게 느껴지나요?',
});
export const princeFinalReading = reading({
  passage: 'prince-useful', title: '왕자를 두고 한 말들', readingLabel: '제작진 현대어 옮김',
  context: '이 체험보다 뒤의 일이에요. 앞쪽은 제비가 왕자의 금을 떼어 나누는 장면, 다음은 제비가 죽은 뒤 시장과 교수가 한 말, 마지막은 작품 끝에서 하느님이 천사에게 한 말이에요.',
  location: 'The Happy Prince, 금박을 나누는 대목(“I am covered with fine gold”)부터 작품 끝까지 발췌. 시장의 포고문, 동상을 녹인 뒤의 회의는 생략',
  time: '체험보다 뒤 · 원작 끝부분', comparePage: 1,
  pages: [
    [s('왕자', '나는 고운 금으로 덮여 있단다. 한 잎 한 잎 떼어서 내 가난한 사람들에게 주렴. 살아 있는 사람들은 언제나 금이 자기들을 행복하게 해 줄 거라고 생각하거든.'),
      n('제비가 고운 금을 한 잎 한 잎 떼어 내자 행복한 왕자는 아주 칙칙한 잿빛이 되었다. 제비가 금을 한 잎 한 잎 가난한 사람들에게 가져다주자, 아이들의 얼굴에 붉은 기가 돌았고, 아이들은 웃으며 거리에서 놀았다.'),
      s('아이들', '이제 빵이 있어!')],
    [n('제비가 죽은 다음 날 아침이었다.'),
      s('시장', '저런! 행복한 왕자가 정말 초라해 보이는군!'), s('시의원들', '정말 초라하군요!'),
      s('시장', '칼에서 루비가 떨어졌고, 두 눈도 없어졌고, 이제 금빛도 아니야. 거지나 다름없군!'), s('시의원들', '거지나 다름없군요.'),
      n('그래서 사람들은 행복한 왕자 동상을 끌어내렸다.'),
      s('미술 교수', '이제 아름답지 않으니 더는 쓸모가 없군.')],
    [n('줄거리 요약: 동상을 녹였지만 깨진 납 심장은 녹지 않았다. 사람들은 죽은 제비가 버려져 있던 쓰레기 더미에 그것을 던졌다.'),
      s('하느님', '이 도시에서 가장 귀한 것 두 가지를 가져오너라.'),
      n('천사가 납 심장과 죽은 새를 가져오자, 하느님이 천사에게 말했다.'),
      s('하느님', '네가 바르게 골랐다. 내 낙원의 정원에서 이 작은 새는 영원히 노래하고, 내 황금의 도시에서 행복한 왕자는 나를 찬양할 것이다.')],
  ],
  question: '같은 왕자를 두고 한 말들이 어떻게 들리나요?',
  actions: [],
  help: '누가 무엇을 보고 왕자를 어떻게 말하는지 짚어 보세요. 이야기 첫머리에서도 어떤 시의원은 왕자 동상을 “바람개비처럼 아름답지만 그만큼 쓸모 있지는 않다”고 했어요. 마지막 쪽은 작품 속 인물들의 말이에요. 내 선택을 평가하는 말이 아니고, 어느 말에 동의해야 한다거나 왕자처럼 해야 한다는 뜻도 아니에요.',
});
export const princeOrigins = {
  invented,
  question: origin('adapted', '왕자와 제비가 처음 나누는 말', 'The Happy Prince, “Who are you?”와 왕자가 우는 까닭을 묻는 첫 대화', '첫 만남의 질문과 이집트로 떠날 계획을 한 대사로 모았어요.'),
  leaving: origin('adapted', '첫 부탁을 들은 제비의 이집트 이야기', 'The Happy Prince, “I am waited for in Egypt”', '이집트에서 친구들이 기다린다는 떠날 사정은 원작에서 가져왔어요. 오늘 밤 떠난다는 말과 내 부탁에 답하는 앞말은 체험에 맞춰 썼어요.'),
  delivery: origin('adapted', '루비를 놓고 아이에게 날갯짓한 뒤 돌아오는 제비', 'The Happy Prince, 첫 심부름과 귀환', '원작의 서술을 제비가 다녀와 말하는 대사로 바꾸었어요.'),
  description: origin('adapted', '왕자가 본 바느질하는 집', 'The Happy Prince, “Far away”의 방과 바느질하는 어머니 묘사', '원작에서는 왕자가 먼저 설명한 모습을, 여기서는 다녀온 제비가 말하게 바꾸었어요.'),
  night: origin('adapted', '제비가 하룻밤 머물겠다고 하는 말', 'The Happy Prince, “I will stay with you for one night”', '원작의 하룻밤 약속을 심부름 뒤에 다시 말하는 대답으로 바꾸었어요.'),
  warmth: origin('adapted', '추운 밤에도 따뜻하다는 제비의 말', 'The Happy Prince, “I feel quite warm now”', '추위와 따뜻함의 표현은 원작에서 가져왔고, 남은 길에 관한 뒷말은 체험을 위해 덧붙였어요.'),
};

export const shirtReading = reading({
  passage: 'shirt-hesitation', title: '만년 샤쓰라는 말', readingLabel: '제작진 현대어 옮김',
  context: '늘 동무들을 웃기던 창남이예요. 몹시 추운 날, 체조 선생님이 모두에게 웃옷을 벗으라고 했어요.',
  location: '만년 셔츠 전사본3절, “온반 학생이 일제히”부터 “모두 생각하였다”까지',
  time: '원작의 첫날 · 체조 시간', comparePage: 1,
  pages: [
    [n('학생들이 모두 웃옷을 벗었는데 창남이만 그대로 있었다.'), s('선생님', '한창남! 왜 웃옷을 안 벗나?'), n('창남이는 고개를 푹 숙이고 얼굴이 빨개졌다. 이런 모습은 처음이었다. 한참 멈칫하다가 고개를 들었다.')],
    [s('창남', '선생님, 만년 샤쓰도 좋습니까?'), s('선생님', '무엇? 만년 샤쓰? 그게 무어냐?'), s('창남', '매, 매, 맨몸 말씀입니다.'), n('선생님이 성을 내며 다가와 벗으라고 호령했다. 창남이가 웃옷을 벗자, 안에는 셔츠도 적삼도 없었다.')],
    [n('선생님은 깜짝 놀라고 아이들은 깔깔 웃었다.'), s('선생님', '한창남! 왜 셔츠를 안 입었니?'), s('창남', '없어서 못 입었습니다.'), n('그때 무섭던 선생님의 눈에 눈물이 돌았다. 학생들의 웃음도 갑자기 사라졌다. 모두 창남이의 집이 몹시 가난했구나 하고 생각했다.')],
  ],
  question: '“만년 샤쓰”라는 말은 앞뒤에서 어떻게 다르게 들리나요?',
  actions: ['s-public', 's-private', 's-joke'], momentPriority: ['s-joke', 's-public', 's-private'],
  help: '“샤쓰”는 셔츠를 부르던 말이에요. 창남이가 무엇을 샤쓰라고 불렀는지 짚고, 멈칫한 모습과 앞뒤의 웃음도 함께 읽어 보세요. 모두 가난한 사정을 생각했다는 것은 작품의 서술이에요. 그 말 밖에 내가 짐작한 마음은 내 생각이에요. 가상 체험에서 집안 사정을 공개해야 한다는 뜻은 아니에요.',
});
export const shirtMotherReading = reading({
  passage: 'shirt-concern', title: '어머니에게 남긴 말', readingLabel: '제작진 현대어 옮김',
  context: '다음 날 창남이가 불난 마을의 사정을 이야기한 뒤, 어머니께 셔츠를 드린 일을 선생님께 들려주는 대목이에요.',
  location: '만년 셔츠 전사본4절, “아니오, 양말과 셔츠만은”의 셔츠 대목 발췌',
  time: '체험 다음 날 · 원작에서 창남이 전한 어머니와의 말', comparePage: 0,
  pages: [
    [s('창남', '어머니께서 추워서 벌벌 떠시기에 ‘어머니, 제 셔츠라도 입으실까요?’ 하고 여쭈었어요. 어머니께서 ‘네 셔츠도 다 남에게 주었는데, 두 벌이나 남았겠니?’ 하셨어요. 저는 입고 있던 한 벌뿐이면서도 ‘예, 두 벌 남았으니 하나는 어머니 입으시지요.’ 하고 그 셔츠를 벗어 드렸습니다. 그러니까 ‘네가 먼 길에 학교 가기 추울 텐데, 둘을 포개 입을 것을 그랬구나.’ 하시면서 받아 입으셨어요.')],
  ],
  question: '어머니의 걱정은 창남이에게 어떻게 들렸을까요?',
  actions: ['s-private-fire', 's-fire', 's-share'],
  help: '원작에서는 창남이가 선생님께 지난 일을 들려주며 어머니의 말을 전해요. 어머니가 아는 것과 창남이가 말하지 않은 것을 나누어 읽어 보세요. 내 체험의 선생님 대답과 같은 말은 아니에요.',
});
export const shirtOrigins = {
  invented,
  question: origin('modern', '웃옷을 벗지 않는 창남이를 부르는 선생님', '만년 셔츠3절 “한창남! 왜 웃옷을 안 벗나?”', '원작의 질문을 짧게 현대 표기로 옮겼어요.'),
  permission: origin('adapted', '셔츠가 없는 줄 안 선생님이 웃옷을 입도록 함', '만년 셔츠3절 “웃옷을 입고 해도 용서한다”', '원작에서는 셔츠가 없는 줄 안 뒤예요. 체험에서는 내가 말할 범위를 정했을 때의 대답으로 바꾸었어요.'),
  joke: origin('adapted', '만년 셔츠가 무엇이냐고 되묻는 선생님', '만년 셔츠3절 “무엇? 만년 셔츠? 만년 셔츠란 무어야?”', '원작에서 선생님이 창남이의 말을 되물어요. 해지지 않는 샤쓰라는 말과 웃옷을 벗기 어려운 까닭을 묻는 뒷말은 체험에 맞춰 썼어요.'),
  asking: origin('adapted', '셔츠가 없는 까닭을 묻는 선생님', '만년 셔츠3절 “왜 셔츠를 안 입었니?”', '원작의 물음을 가져왔고, 웃옷을 여미라는 뒷말은 체험을 위해 썼어요.'),
};

export const ministerReading = reading({
  passage: 'emperor-fear', title: '속으로 한 말, 입 밖으로 한 말', readingLabel: '제작진 현대어 옮김',
  context: '직공들은 일을 감당하지 못하거나 몹시 어리석으면 옷감이 보이지 않는다고 했어요. 임금은 믿음직한 늙은 신하를 먼저 보냈어요.',
  location: 'Keiserens nye Klæder, “Jeg vil sende min gamle ærlige Minister”부터 “og det gjorde han”까지',
  time: '원작의 행진 전 · 늙은 신하의 첫 방문', comparePage: 2,
  pages: [
    [n('늙은 신하가 들어갔다. 두 사기꾼은 빈 베틀에서 일하는 시늉을 하고 있었다.'), s('신하의 속생각', '맙소사! 아무것도 보이지 않잖아!'), n('그러나 그는 그 말을 입 밖에 내지 않았다. 두 사기꾼은 빈 베틀을 가리키며 색과 무늬가 아름답지 않으냐고 물었다.')],
    [s('신하의 속생각', '내가 어리석다는 말인가? 그런 생각을 해 본 적도 없는데, 아무도 이걸 알아서는 안 돼! 내 일을 감당하지 못하는 걸까? 옷감이 보이지 않는다고 말할 수는 없어!'), s('직공', '아무 말씀도 없으시군요!')],
    [s('신하', '아, 아름답군요! 정말 멋집니다! 이 무늬와 색깔이라니! 임금님께 제가 대단히 마음에 들어 한다고 전하겠습니다.'), n('직공들은 색과 무늬의 이름을 늘어놓았다. 신하는 임금에게 똑같이 전하려고 귀를 기울였고, 돌아가서 그대로 말했다.')],
  ],
  question: '신하가 속으로 한 말과 밖으로 한 말이 어떻게 느껴지나요?',
  actions: ['e-unseen', 'e-detail', 'e-praise'], momentPriority: ['e-unseen', 'e-detail', 'e-praise'],
  help: '보이지 않았다는 사실, 신하가 걱정한 것, 입 밖으로 한 칭찬 중 마음에 걸린 말을 짚어 보세요. 베틀이 비었다는 것은 서술자가 알려 줘요. 신하의 걱정이 사실이라는 뜻은 아니에요. 두 말이 나란히 놓이면 웃기거나 답답하거나 다른 느낌이 들 수도 있어요. 내 선택에 정답을 붙이는 질문은 아니에요.',
});
export const ministerOrigins = {
  invented,
  question: origin('adapted', '빈 베틀을 가리키며 색과 무늬를 묻는 직공들', 'Keiserens nye Klæder, “Begge Bedragerne bad ham”', '원작의 물음을 이 선택 전의 대사로 바꾸고, 보이겠지요라는 말을 덧붙였어요.'),
  pressure: origin('adapted', '신하가 자격과 어리석음을 걱정하는 상황', 'Keiserens nye Klæder, 신하의 첫 방문과 속생각', '원작에서는 신하가 속으로 두려워해요. 체험에서는 직공이 그 걱정을 건드리는 대답으로 바꾸었어요.'),
  pleased: origin('adapted', '칭찬을 듣고 기뻐하는 직공들', 'Keiserens nye Klæder, “Naa det fornøier os!”', '원작에서 직공들이 신하의 칭찬을 듣고 기뻐해요. 임금께 전해 달라는 뒷말은 체험에 맞춰 썼어요. 원작에서는 신하가 먼저 임금께 전하겠다고 말해요.'),
  description: origin('adapted', '직공이 색과 무늬 이름을 설명함', 'Keiserens nye Klæder, “nu nævnede de Farverne ved Navn”', '색과 무늬를 설명한 사건은 원작에 있어요. 금빛 바탕이라는 구체적인 말은 체험을 위해 새로 썼어요.'),
};
