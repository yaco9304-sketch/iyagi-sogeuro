import { support } from './own-reading-data.js';

export const episode = {
  "id": "everlasting-shirt-v1",
  "title": "만년 샤쓰",
  "presentation": "modern-literature",
  "genre": "한국 근대 창작동화",
  "subtitle": "웃음 뒤에 있던 사정",
  "status": "학습용 각색 · 가상 전개",
  "notice": "옛 학교를 배경으로 한 작품이에요. 체험의 대화와 선택 결과는 새로 만들었어요. 친구의 몸이나 형편을 공개하도록 강요하지 않아요.",
  "source": {
    "id": "bang-shirt-263594",
    "title": "만년 셔츠",
    "edition": "위키문헌 전사본 263594 · 초출 1927년, 초출본 영인 대조는 미완료",
    "author": "방정환 (1899–1931)",
    "url": "https://ko.wikisource.org/w/index.php?title=만년_셔츠&oldid=263594",
    "provider": "위키문헌",
    "revision": "263594",
    "license": "원작 저작재산권 만료. 위키문헌 부가 편집과 이를 바탕으로 한 표시 대목은 CC BY-SA 4.0.",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "rightsNote": "현대 출판사의 번역·그림·주석은 사용하지 않았다. 표시 대목은 아래 기준 전사본에서 새로 옮겼고, 체험 대화와 분기는 창작한 가상 전개다.",
    "checkedAt": "2026-11-03",
    "evidence": "evidence/literature/phase37/shirt.html"
  },
  "roles": [
    {
      "id": "shirt-changnam",
      "name": "창남",
      "mark": "창",
      "situation": "추운 날, 셔츠 없이 웃옷만 입고 학교에 왔어요.",
      "knowledge": "마을에 불이 났어요. 어머니가 추워하셔서 내 셔츠를 드렸어요.",
      "question": "무엇을 말할까?"
    },
    {
      "id": "shirt-friend",
      "name": "친구",
      "mark": "친",
      "situation": "늘 웃기던 창남이가 오늘은 말을 망설여요.",
      "knowledge": "친구들은 창남이 옷을 보고 웃지만, 나는 무슨 일이 있었는지 몰라요.",
      "question": "어떻게 물을까?"
    },
    {
      "id": "shirt-teacher",
      "name": "선생님",
      "mark": "선",
      "situation": "추운 날 체조를 시키다가 창남이 사정을 알게 됐어요.",
      "knowledge": "웃옷을 벗으라고 했지만, 창남이는 안에 입을 셔츠가 없어요.",
      "question": "수업을 어떻게 바꿀까?"
    },
    {
      "id": "shirt-mother",
      "name": "어머니",
      "mark": "어",
      "situation": "불이 난 뒤 이웃들과 옷을 나누었어요.",
      "knowledge": "앞을 볼 수 없어, 창남이가 옷을 잘 입었는지 말을 듣고 알아요.",
      "question": "창남이에게 무엇을 물을까?"
    }
  ],
  "scenes": [
    {
      "id": "shirt-speak",
      "actor": "shirt-changnam",
      "title": "벗지 못한 웃옷",
      "text": "체조 시간, 선생님이 웃옷을 벗으라고 해요. 창남이는 셔츠가 없어 망설여요. 친구들이 보고 있어요.",
      "prompt": "창남이는 어떻게 말할까요?",
      "programChoice": "say-now",
      "choices": [
        {
          "id": "say-now",
          "label": "셔츠가 없어 웃옷을 입고 하겠다고 말한다.",
          "response": "창남이는 모두 앞에서 필요한 것을 말해요. 선생님은 창남이에게 웃옷이 필요하다는 것을 알게 돼요."
        },
        {
          "id": "say-alone",
          "label": "선생님께 따로 말씀드리고 싶다고 한다.",
          "response": "창남이는 집안 사정을 모두에게 말하지 않고, 선생님께만 웃옷을 입어야 하는 까닭을 전해요."
        }
      ]
    },
    {
      "id": "shirt-friend",
      "actor": "shirt-friend",
      "title": "웃던 친구들 사이에서",
      "text": "옷을 보고 웃던 아이들이 잠잠해졌어요. 창남이는 말을 아껴요. 친구는 창남이에게 무슨 말을 할지 생각해요.",
      "prompt": "친구는 어떻게 할까요?",
      "programChoice": "ask-quietly",
      "choices": [
        {
          "id": "ask-quietly",
          "label": "옆에 가서 필요한 것이 있는지 조용히 묻는다.",
          "response": "친구가 조용히 묻자 창남이는 말할 범위를 스스로 정할 수 있어요."
        },
        {
          "id": "stay-near",
          "label": "지금 묻지 않고 곁에서 함께 체조한다.",
          "response": "친구는 다른 아이들의 웃음에 끼지 않고 창남이 옆에 서요. 창남이가 먼저 말할 때까지 기다려요."
        }
      ]
    },
    {
      "id": "shirt-class",
      "actor": "shirt-teacher",
      "title": "선생님이 바꿀 일",
      "text": "선생님은 창남이에게 셔츠가 없다는 것을 알았어요. 다른 아이들도 추워해요. 선생님은 수업을 계속할 방법을 생각해요.",
      "prompt": "선생님은 어떻게 할까요?",
      "programChoice": "keep-coats",
      "choices": [
        {
          "id": "keep-coats",
          "label": "모두 웃옷을 입고 할 수 있는 운동으로 바꾼다.",
          "response": "아이들은 웃옷을 입고 움직여요. 창남이만 따로 구분되지 않지만, 추위가 심하면 장소도 바꿔야 해요."
        },
        {
          "id": "go-inside",
          "label": "따뜻한 교실로 옮겨 몸을 풀게 한다.",
          "response": "아이들은 교실에서 몸을 녹여요. 운동장에서 하려던 활동은 다른 날에 하기로 해요."
        }
      ]
    },
    {
      "id": "shirt-home",
      "actor": "shirt-mother",
      "title": "집으로 돌아온 창남",
      "text": "집으로 돌아온 창남이는 어머니가 걱정하실까 봐 춥지 않았다고 말해요. 어머니는 창남이에게 받은 셔츠를 입고 있어요.",
      "prompt": "어머니는 무엇을 물을까요?",
      "programChoice": "ask-clothes",
      "choices": [
        {
          "id": "ask-clothes",
          "label": "학교에 갈 때 입을 옷이 남아 있는지 묻는다.",
          "response": "어머니는 창남이에게 남은 옷을 하나씩 말해 달라고 해요. 두 사람이 함께 추위를 피할 방법을 찾기 시작해요."
        },
        {
          "id": "ask-day",
          "label": "오늘 학교에서 가장 힘들었던 일을 묻는다.",
          "response": "창남이는 학교에서 있었던 일을 말해요. 어머니는 걱정을 숨기지 않고 말해도 된다고 전해요."
        }
      ]
    }
  ],
  "passages": [
    {
      "id": "shirt-hesitation",
      "sceneId": "shirt-speak",
      "title": "늘 씩씩하던 창남",
      "location": "위키문헌 3절, 웃옷을 벗으라는 말을 들은 직후",
      "quote": "창남이의 얼굴은 푹 숙이면서 빨개졌다. 그가 이러기는 처음이었다.",
      "reading": "창남이는 고개를 푹 숙였고, 얼굴이 빨개졌어요. 창남이가 이런 모습을 보인 것은 처음이었어요.",
      "readingLabel": "제작진 현대 표기·풀이",
      "context": "평소 창남이는 친구들을 웃기는 쾌활한 학생이에요.",
      "question": "평소와 달라진 창남이의 모습에서 어떤 마음을 읽었나요?",
      "interpretations": [],
      "examples": [
        "'고개를 푹 숙였고'라는 말에서 창남이가 말하기 어려워한다고 읽었어요."
      ]
    },
    {
      "id": "shirt-silence",
      "sceneId": "shirt-friend",
      "title": "웃음이 멎은 까닭",
      "location": "위키문헌 4절, 창남이가 불이 난 마을의 사정을 말한 뒤",
      "quote": "모든 학생들은 죽은 듯이 고요하고, 고개들이 말없이 수그러졌다. 선생님도 고개를 숙였다.",
      "reading": "학생들은 아무 말 없이 조용해졌고 고개를 숙였어요. 선생님도 고개를 숙였어요.",
      "readingLabel": "제작진 현대 표기·풀이",
      "context": "창남이는 이웃에게 옷을 나누어 준 사정을 말해요. 그전까지 아이들은 옷차림을 보고 웃었어요.",
      "question": "사정을 들은 사람들은 왜 고개를 숙였을까요?",
      "interpretations": [],
      "examples": [
        "웃던 사람들이 고개를 숙이는 모습에서 미안한 마음이 생겼다고 읽었어요."
      ]
    },
    {
      "id": "shirt-concern",
      "sceneId": "shirt-home",
      "title": "어머니의 걱정",
      "location": "위키문헌 4절, 창남이가 전하는 어머니의 말",
      "quote": "네가 먼 길에 학교 가기 추울 텐데, 둘을 포개 입을 것을 그랬구나.",
      "reading": "먼 학교까지 가려면 추울 텐데, 두 벌을 겹쳐 입을 걸 그랬구나.",
      "readingLabel": "제작진 현대 표기·풀이",
      "context": "어머니는 창남이가 자기에게 셔츠를 주고도 한 벌이 더 남아 있다고 알고 있어요.",
      "question": "어머니가 아는 사정과 실제 사정은 어떻게 다른가요?",
      "interpretations": [],
      "examples": [
        "'두 벌을 겹쳐'라는 말에서 어머니는 창남이에게 옷이 더 남아 있다고 생각했다고 읽었어요."
      ]
    }
  ]
};
episode.readingSupport = structuredClone(support);
