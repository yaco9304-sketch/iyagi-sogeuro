import { support } from './own-reading-data.js';

export const episode = {
  "id": "emperor-clothes-v1",
  "title": "벌거벗은 임금님",
  "presentation": "world-literature",
  "genre": "외국 창작동화",
  "subtitle": "보이지 않는다고 말할 수 있을까",
  "status": "학습용 각색 · 가상 전개",
  "notice": "보이지 않는 옷을 둘러싼 원작에서 출발해 새로 만든 장면이에요. 체험에서는 행진 전에 서로 확인할 기회를 만들었어요.",
  "source": {
    "id": "andersen-clothes-68277",
    "title": "Keiserens nye Klæder",
    "edition": "덴마크어 위키문헌 전사본 68277 · 초출 1837년",
    "author": "Hans Christian Andersen (1805–1875)",
    "url": "https://da.wikisource.org/w/index.php?title=Keiserens_nye_Klæder&oldid=68277",
    "provider": "위키문헌",
    "revision": "68277",
    "license": "원작 저작재산권 만료. 위키문헌 부가 편집과 이를 바탕으로 한 표시 대목은 CC BY-SA 4.0.",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "rightsNote": "현대 출판사의 번역·그림·주석은 사용하지 않았다. 표시 대목은 아래 기준 전사본에서 새로 옮겼고, 체험 대화와 분기는 창작한 가상 전개다.",
    "checkedAt": "2026-11-03",
    "evidence": "evidence/literature/phase37/emperor-wikisource.html"
  },
  "roles": [
    {
      "id": "emperor-minister",
      "name": "신하",
      "mark": "신",
      "situation": "새 옷을 살피러 왔는데 아무것도 보이지 않아요.",
      "knowledge": "옷을 만든 사람들은 어리석은 사람에게만 옷이 안 보인다고 주장해요.",
      "question": "무엇을 보고할까?"
    },
    {
      "id": "emperor-king",
      "name": "임금",
      "mark": "임",
      "situation": "멋진 옷이라는 말을 들었지만 내 눈에는 안 보여요.",
      "knowledge": "내가 임금 노릇을 못해서 그런 것은 아닐까 걱정돼요.",
      "question": "어떻게 확인할까?"
    },
    {
      "id": "emperor-child",
      "name": "아이",
      "mark": "아",
      "situation": "궁전 앞에서 새 옷을 구경하는데 옷이 보이지 않아요.",
      "knowledge": "주위에서는 옷이 멋지다고 말해요. 내가 본 것과 달라요.",
      "question": "누구에게 말할까?"
    },
    {
      "id": "emperor-parent",
      "name": "아버지",
      "mark": "아",
      "situation": "아이도 새 옷이 보이지 않는다고 말했어요.",
      "knowledge": "주위 사람들의 말과 아이의 말이 달라요. 나도 옷을 보지 못했어요.",
      "question": "어떻게 답할까?"
    }
  ],
  "scenes": [
    {
      "id": "emperor-report",
      "actor": "emperor-minister",
      "title": "텅 빈 베틀 앞에서",
      "text": "옷을 만드는 사람들은 어리석은 사람에게만 옷이 안 보인다고 해요. 신하의 눈에는 빈 베틀만 보여요. 임금에게 돌아갈 시간이에요.",
      "prompt": "신하는 무엇을 보고할까요?",
      "programChoice": "report-seen",
      "choices": [
        {
          "id": "report-seen",
          "label": "내 눈에는 옷이 보이지 않았다고 말한다.",
          "response": "신하는 자기 눈으로 본 사실을 말해요. 임금은 다른 보고와 달라서 직접 확인하려 해요."
        },
        {
          "id": "report-words",
          "label": "만드는 사람들이 한 설명만 전한다.",
          "response": "신하는 색과 무늬에 관해 들은 말만 전해요. 임금은 신하가 직접 보았는지는 알지 못해요."
        }
      ]
    },
    {
      "id": "emperor-check",
      "actor": "emperor-king",
      "title": "임금의 눈에도",
      "text": "임금이 직접 찾아왔지만 옷이 보이지 않아요. 곁에서는 아름답다는 말이 들려요. 밖에는 새 옷을 구경하려고 사람들이 모였어요.",
      "prompt": "임금은 어떻게 확인할까요?",
      "programChoice": "ask-public",
      "choices": [
        {
          "id": "ask-public",
          "label": "모두 앞에서 옷이 보이지 않는다고 말한다.",
          "response": "임금은 자기 눈에 보이는 것을 밝혀요. 다른 사람들도 무엇을 보았는지 이야기할 자리가 생겨요."
        },
        {
          "id": "ask-private",
          "label": "신하를 따로 불러 무엇을 보았는지 묻는다.",
          "response": "임금은 조용히 신하의 말을 들어요. 두 사람은 확인할 기회를 얻지만, 밖의 사람들은 그 대화를 몰라요."
        }
      ]
    },
    {
      "id": "emperor-child",
      "actor": "emperor-child",
      "title": "구경 나온 아이",
      "text": "옷을 만든 사람들이 궁전 앞에 나와 새 옷을 들어 보이는 시늉을 해요. 사람들은 술렁거려요. 아이의 눈에는 그 손이 비어 보여요.",
      "prompt": "아이는 누구에게 말할까요?",
      "programChoice": "tell-parent",
      "choices": [
        {
          "id": "tell-parent",
          "label": "아버지에게 옷이 보이지 않는다고 말한다.",
          "response": "아이는 가까이 있는 아버지에게 먼저 물어요. 아버지는 아이가 무엇을 보았는지 듣게 돼요."
        },
        {
          "id": "ask-crowd",
          "label": "주위 사람들에게 어떤 옷이 보이는지 묻는다.",
          "response": "아이의 질문을 들은 사람들이 자기 눈을 다시 살펴요. 아버지도 아이의 물음을 들어요."
        }
      ]
    },
    {
      "id": "emperor-listen",
      "actor": "emperor-parent",
      "title": "아이의 말을 듣고",
      "text": "아버지도 옷을 보지 못했어요. 아이의 말을 들은 뒤, 주위에서 들었던 칭찬을 떠올려요.",
      "prompt": "아버지는 어떻게 할까요?",
      "programChoice": "share-doubt",
      "choices": [
        {
          "id": "share-doubt",
          "label": "나도 보이지 않는다며 다른 사람에게 함께 묻는다.",
          "response": "아버지는 아이 혼자 말하게 두지 않아요. 주변 사람들에게 무엇을 보았는지 함께 물어요."
        },
        {
          "id": "check-together",
          "label": "아이와 더 가까이 가서 확인해 보자고 한다.",
          "response": "아버지와 아이는 거리를 좁혀 살펴봐요. 남들이 하는 말과 직접 확인한 것을 나누어 생각해요."
        }
      ]
    }
  ],
  "passages": [
    {
      "id": "emperor-fear",
      "sceneId": "emperor-report",
      "title": "보았지만 말하지 못한 신하",
      "location": "늙은 신하가 베틀 앞에서 속으로 하는 말",
      "quote": "skulde jeg ikke due til mit Embede? Nei det gaaer ikke an, at jeg fortæller, jeg ikke kan see Tøiet!",
      "reading": "내가 이 일을 맡을 자격이 없다는 걸까? 아니야, 옷이 보이지 않는다고 말해서는 안 돼!",
      "readingLabel": "제작진 번역",
      "context": "옷을 만드는 사람들은 자격이 없거나 어리석은 사람에게 옷이 안 보인다고 주장했어요.",
      "question": "신하는 무엇을 잃을까 걱정하고 있나요?",
      "interpretations": [],
      "examples": [
        "'자격이 없다는 걸까'에서 신하가 자기 자리를 잃을까 걱정했다고 읽었어요."
      ]
    },
    {
      "id": "emperor-voice",
      "sceneId": "emperor-child",
      "title": "아이의 한마디",
      "location": "원작 끝부분, 행진을 보던 아이의 말",
      "quote": "“Men han har jo ikke noget paa,” sagde et lille Barn.",
      "reading": "“그런데 아무것도 안 입었잖아요.” 어린아이가 말했어요.",
      "readingLabel": "제작진 번역",
      "context": "원작에서는 임금이 행진을 시작한 뒤 아이가 말해요. 체험에서는 행진 전에 옷을 확인해 봤어요.",
      "question": "아이의 말과 다른 사람들의 말은 무엇이 다른가요?",
      "interpretations": [],
      "examples": [
        "'아무것도 안 입었잖아요'에서 아이는 자기 눈에 보이는 것을 말했다고 읽었어요."
      ]
    },
    {
      "id": "emperor-parade",
      "sceneId": "emperor-check",
      "title": "그대로 계속한 행진",
      "location": "아이의 말이 퍼진 뒤, 임금의 생각",
      "quote": "nu maa jeg holde Processionen ud",
      "reading": "이제 이 행진을 끝까지 계속해야 해.",
      "readingLabel": "제작진 번역",
      "context": "사람들이 아이의 말을 따라 외치자 임금도 그 말이 맞다고 느껴요. 그런데도 행진을 계속해요.",
      "question": "잘못을 알아차린 임금은 왜 행진을 계속했을까요?",
      "interpretations": [],
      "examples": [
        "'끝까지 계속해야 해'라는 말에서 임금이 멈추기 어렵다고 느꼈을 것 같아요."
      ]
    }
  ]
};
episode.readingSupport = structuredClone(support);
