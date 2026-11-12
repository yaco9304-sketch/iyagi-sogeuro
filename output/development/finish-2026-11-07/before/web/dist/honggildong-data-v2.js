import { episode as previous } from './honggildong-data.js';

export const episode = {
  ...previous,
  id: 'honggildong-v2',
  notice: '옛 신분 차별을 다룬 이야기예요. 형과 나누는 대화를 비롯해 체험의 말과 행동은 새로 만든 가상 장면이에요.',
  roles: [...previous.roles, {
    id: 'brother', name: '형', mark: '兄',
    situation: '길동이 나와 다르게 대우받아 서럽다는 것을 알게 됐어요.',
    knowledge: '길동은 나를 형이라 부르지도 못하고, 집 밖에서 길을 찾으려 해요.',
    question: '무엇을 함께할까?',
  }],
  scenes: [...previous.scenes, {
    id: 'brother', actor: 'brother', title: '형이 건네는 말',
    text: '어머니와 이야기한 뒤, 길동이 형을 만났어요. 형은 길동이 집을 떠나려는 까닭을 들었어요.',
    prompt: '형은 길동에게 무엇을 말할까요?',
    programChoice: 'stand-with', programAfter: { 'ask-plan': 'plan-together', stay: 'stand-with' },
    choices: [
      { id: 'stand-with', label: '아버지에게 함께 차별 이야기를 하자고 한다.',
        response: '형은 길동이 혼자 말하지 않도록 아버지에게 함께 가자고 해요.',
        responseAfter: { 'ask-plan': '길동은 떠난 뒤의 일뿐 아니라 집에서 바뀌어야 할 일도 말해요. 형은 그 이야기를 아버지에게 함께 전하기로 해요.', stay: '길동이 잠시 머무는 동안 형이 곁에서 함께 말하기로 해요. 두 사람은 아버지에게 전할 말을 정리해요.' } },
      { id: 'plan-together', label: '길동이 바라는 삶을 듣고 도울 일을 묻는다.',
        response: '형은 길동의 뜻을 먼저 듣고 자신이 도울 일을 물어요.',
        responseAfter: { 'ask-plan': '길동은 집 밖에서 해 보고 싶은 일을 말해요. 형은 길동의 뜻을 들으며 떠날 준비를 함께 살펴봐요.', stay: '길동은 더 이야기할 시간을 갖되 자기 뜻도 존중받고 싶다고 말해요. 형은 길동 대신 결정하지 않고 필요한 도움을 물어요.' } },
    ],
  }],
};
