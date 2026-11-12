import { support } from './own-reading-data.js';

export const episode = {
  "id": "happy-prince-v1",
  "title": "행복한 왕자",
  "presentation": "world-literature",
  "genre": "외국 창작동화",
  "subtitle": "누구에게 필요한 도움일까",
  "status": "학습용 각색 · 가상 전개",
  "notice": "왕자와 제비가 사람들을 돕는 원작에서 출발해 새로 만든 장면이에요. 체험의 대화와 선택 결과는 원작과 달라요.",
  "source": {
    "id": "wilde-902-1910",
    "title": "The Happy Prince",
    "edition": "David Nutt, 1910년 7쇄 영문판 · Project Gutenberg 902",
    "author": "Oscar Wilde (1854–1900)",
    "url": "https://www.gutenberg.org/cache/epub/902/pg902-images.html",
    "provider": "Project Gutenberg",
    "revision": "",
    "license": "Oscar Wilde 영문 원작 저작재산권 만료. Project Gutenberg 이용 조건 별도.",
    "licenseUrl": "https://www.gutenberg.org/policy/license.html",
    "rightsNote": "현대 출판사의 번역·그림·주석은 사용하지 않았다. 표시 대목은 아래 기준 전사본에서 새로 옮겼고, 체험 대화와 분기는 창작한 가상 전개다.",
    "checkedAt": "2026-11-03",
    "evidence": "evidence/literature/phase37/happy-prince.html"
  },
  "roles": [
    {
      "id": "prince-statue",
      "name": "왕자",
      "mark": "왕",
      "situation": "아픈 아이를 보았지만, 동상이라 움직일 수 없어요.",
      "knowledge": "제비는 따뜻한 나라로 떠나려 해요. 내 칼에는 붉은 보석이 있어요.",
      "question": "어떻게 부탁할까?"
    },
    {
      "id": "prince-mother",
      "name": "재봉사",
      "mark": "재",
      "situation": "아이가 아픈데 옷을 지어야 먹고살 수 있어요.",
      "knowledge": "제비가 왕자의 부탁으로 찾아왔어요. 아이에게는 돌봄과 먹을 것이 필요해요.",
      "question": "어떤 도움을 청할까?"
    },
    {
      "id": "prince-swallow",
      "name": "제비",
      "mark": "제",
      "situation": "왕자를 돕고 싶지만 추운 곳에 오래 머물 수 없어요.",
      "knowledge": "왕자는 움직일 수 없고, 도시에는 도움이 필요한 사람이 많아요.",
      "question": "언제까지 도울까?"
    },
    {
      "id": "prince-mayor",
      "name": "시장",
      "mark": "시",
      "situation": "도시의 어려운 사정을 전해 들었어요.",
      "knowledge": "왕자가 자기 보석을 내어 주려 해요. 도시에서도 할 일을 정해야 해요.",
      "question": "무엇부터 살필까?"
    }
  ],
  "scenes": [
    {
      "id": "prince-request",
      "actor": "prince-statue",
      "title": "동상 아래의 제비",
      "text": "왕자는 열이 나는 아이와 바느질하는 어머니를 보았어요. 발이 받침대에 붙어 있어, 아래에 쉬는 제비에게 부탁하려 해요.",
      "prompt": "왕자는 제비에게 어떻게 부탁할까요?",
      "programChoice": "bring-ruby",
      "choices": [
        {
          "id": "bring-ruby",
          "label": "붉은 보석을 아이의 집에 가져다 달라고 한다.",
          "response": "왕자는 보석으로 아이에게 먹을 것을 사 줄 수 있다고 말해요. 제비는 먼저 그 집으로 가요."
        },
        {
          "id": "ask-needs",
          "label": "아이의 집에 가서 필요한 것을 물어 달라고 한다.",
          "response": "왕자는 자기 보석을 줄 수 있다고 말해요. 제비는 무엇이 필요한지 들으러 그 집으로 가요."
        }
      ]
    },
    {
      "id": "prince-listen",
      "actor": "prince-mother",
      "title": "창가에 온 제비",
      "text": "제비가 창가로 와서 왕자의 뜻을 전했어요. 어머니는 일하던 손을 멈추고, 열이 나는 아이를 바라봐요.",
      "prompt": "재봉사는 무엇을 부탁할까요?",
      "programChoice": "food-first",
      "choices": [
        {
          "id": "food-first",
          "label": "아이에게 먹일 것을 구해 달라고 한다.",
          "response": "제비는 먹을 것을 먼저 구해야 한다는 말을 왕자에게 전해요.",
          "responseAfter": {
            "bring-ruby": "재봉사는 보석으로 아이에게 먹일 것을 구하고 싶다고 말해요. 제비는 그 뜻을 왕자에게 전해요.",
            "ask-needs": "재봉사는 아이가 먹고 싶은 것이 있어도 살 수 없었다고 말해요. 제비는 먹을 것이 먼저 필요하다고 전해요."
          }
        },
        {
          "id": "stay-child",
          "label": "일하는 동안 아이 곁에 있어 달라고 한다.",
          "response": "제비가 아이 곁에 머무는 동안 어머니는 바느질을 해요. 제비가 돌아갈 때, 어머니는 그 도움을 왕자에게도 전해 달라고 해요."
        }
      ],
      "programAfter": {
        "ask-needs": "stay-child"
      }
    },
    {
      "id": "prince-depart",
      "actor": "prince-swallow",
      "title": "추워지는 밤",
      "text": "왕자에게 돌아온 제비는 몸을 움츠렸어요. 도시에는 도움이 필요한 사람이 더 있지만, 제비도 따뜻한 곳으로 가야 해요.",
      "prompt": "제비는 왕자에게 무엇을 말할까요?",
      "programChoice": "one-night",
      "choices": [
        {
          "id": "one-night",
          "label": "오늘 밤 더 돕고 아침에 떠나겠다고 한다.",
          "response": "제비는 도울 수 있는 시간을 말해요. 왕자는 오늘 밤에 할 부탁을 하나로 줄여요."
        },
        {
          "id": "find-help",
          "label": "떠나기 전에 도시 사람에게 도움을 부탁하자고 한다.",
          "response": "제비는 혼자 계속 도울 수 없다고 말해요. 왕자는 도시 사람들에게 사정을 전할 방법을 함께 생각해요."
        }
      ]
    },
    {
      "id": "prince-city",
      "actor": "prince-mayor",
      "title": "도시가 할 일",
      "text": "다음 날, 시장은 왕자와 제비가 아픈 아이의 집을 도우려 했다는 소식을 들었어요. 왕자가 내놓을 보석은 한정되어 있어요.",
      "prompt": "시장은 무엇부터 할까요?",
      "programChoice": "visit-home",
      "choices": [
        {
          "id": "visit-home",
          "label": "아이의 집에 찾아가 필요한 도움을 묻는다.",
          "response": "시장은 재봉사에게 이야기를 들어요. 한 집의 사정을 자세히 알게 되었지만, 다른 집들도 살펴야 해요."
        },
        {
          "id": "gather-city",
          "label": "주민을 모아 함께 도울 방법을 의논한다.",
          "response": "시장은 주민들과 역할을 나눠요. 도움을 오래 이어 갈 준비를 하면서, 당장 필요한 일도 확인하기로 해요."
        }
      ]
    }
  ],
  "passages": [
    {
      "id": "prince-feet",
      "sceneId": "prince-request",
      "title": "움직일 수 없는 왕자",
      "location": "왕자가 재봉사의 집에 보석을 보내 달라고 부탁하는 대목",
      "quote": "My feet are fastened to this pedestal and I cannot move.",
      "reading": "내 발은 이 받침대에 붙어 있어서 움직일 수 없어.",
      "readingLabel": "제작진 번역",
      "context": "왕자는 높은 곳에서 아픈 아이를 보며 제비에게 도움을 부탁해요.",
      "question": "움직일 수 없는 왕자는 제비에게 어떤 마음으로 부탁했을까요?",
      "interpretations": [],
      "examples": [
        "'움직일 수 없어'라는 말에서 왕자가 제비의 도움이 꼭 필요했다고 읽었어요."
      ]
    },
    {
      "id": "prince-night",
      "sceneId": "prince-depart",
      "title": "하룻밤의 약속",
      "location": "왕자의 부탁을 들은 제비의 첫 대답",
      "quote": "but I will stay with you for one night, and be your messenger.",
      "reading": "하지만 하룻밤은 네 곁에 머물며 네 심부름을 해 줄게.",
      "readingLabel": "제작진 번역",
      "context": "제비는 이집트로 가려 했지만, 왕자의 부탁을 듣고 하룻밤 머물기로 해요.",
      "question": "제비는 왜 하룻밤이라고 말했을까요?",
      "interpretations": [],
      "examples": [
        "'하룻밤'이라는 말에서 돕고 싶은 마음과 떠날 생각이 함께 있다고 읽었어요."
      ]
    },
    {
      "id": "prince-useful",
      "sceneId": "prince-city",
      "title": "아름답지 않으면 쓸모없을까",
      "location": "왕자가 보석과 금을 나누어 준 뒤, 미술 교수의 말",
      "quote": "As he is no longer beautiful he is no longer useful,",
      "reading": "이제 아름답지 않으니 더는 쓸모가 없군.",
      "readingLabel": "제작진 번역",
      "context": "원작 뒷부분에서 미술 교수는 빛을 잃은 왕자 동상을 보고 이렇게 말해요. 체험 속 시장의 말이 아니에요.",
      "question": "교수는 무엇을 보고 왕자의 쓸모를 판단했나요? 나는 어떻게 생각하나요?",
      "interpretations": [],
      "examples": [
        "'아름답지 않으니'라는 말에서 교수는 겉모습을 기준으로 판단했다고 읽었어요."
      ]
    }
  ]
};
episode.readingSupport = structuredClone(support);
