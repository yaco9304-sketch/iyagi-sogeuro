import { episode as previous } from './story-data.js';

export const episode = {
  ...previous,
  id: 'palace-draft-v3',
  subtitle: '용궁에서 만난 네 인물',
  notice: '원작을 바탕으로 새로 만든 가상 장면이에요. 대신의 대화도 체험을 위해 덧붙였어요.',
  roles: [...previous.roles, {
    id: 'minister', name: '대신', mark: '臣',
    situation: '용왕의 명령을 맡았어요. 토끼의 처지도 마음에 걸려요.',
    knowledge: '용왕은 병을 고치고 싶고, 토끼는 목숨을 지키고 싶어 해요.',
    question: '무엇부터 할까?',
  }],
  scenes: [...previous.scenes, {
    id: 'follow-through', actor: 'minister', title: '명령을 맡은 대신',
    text: '용왕이 다음 일을 정했어요. 곁에서 이야기를 들은 대신이 그 일을 도우려 해요.',
    prompt: '대신은 무엇부터 할까요?',
    programChoice: 'protect', programAfter: { listen: 'protect', investigate: 'verify' },
    choices: [
      { id: 'protect', label: '확인하는 동안 토끼를 해치지 말자고 한다.',
        response: '대신은 토끼가 안전하게 기다릴 수 있도록 용왕에게 부탁해요.',
        responseAfter: { listen: '대신이 토끼 곁에 서서 말을 마칠 때까지 기다려 달라고 해요. 토끼는 자기 사정을 끝까지 설명해요.', investigate: '대신은 자라가 돌아올 때까지 토끼를 해치지 말자고 해요. 용왕이 허락하고 토끼는 안전하게 소식을 기다려요.' } },
      { id: 'verify', label: '약 이야기를 한 이에게 이유를 묻자고 한다.',
        response: '대신은 약 이야기를 처음 한 이에게 확인할 말을 정리해요.',
        responseAfter: { listen: '대신은 토끼의 설명과 약 이야기를 함께 확인하자고 해요. 용왕은 한쪽 말만 듣고 결정하지 않기로 해요.', investigate: '대신은 떠난 자라에게 약이 된다는 이유도 알아봐 달라고 전해요. 자라는 그 부탁을 듣고 확인할 내용을 더해요.' } },
    ],
  }],
};
