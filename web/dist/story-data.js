export const episode = {
  id: 'palace-draft-v2',
  title: '토끼전',
  presentation: 'korean-tale',
  subtitle: '용궁에서 만난 세 인물',
  status: '가상 장면',
  notice: '판본 선정 전, 제작진이 만든 가상 장면이에요. 원작의 문장이 아니에요.',
  roles: [
    { id: 'rabbit', name: '토끼', mark: '卯', situation: '용궁에 왔는데 내 간이 약으로 필요하대요.', knowledge: '용왕이 내 간을 원한다는 걸 방금 알았어요.', question: '무엇을 말할까?' },
    { id: 'turtle', name: '자라', mark: '水', situation: '용왕의 병을 고치려고 토끼를 데려왔어요.', knowledge: '용왕의 부탁을 받았어요. 토끼의 말도 들어야 해요.', question: '무엇을 확인할까?' },
    { id: 'king', name: '용왕', mark: '王', situation: '병을 고치려고 토끼와 자라의 말을 기다려요.', knowledge: '토끼의 간이 약이 된다고 들었어요. 토끼에게는 아직 묻지 않았어요.', question: '누구의 말을 들을까?' },
  ],
  scenes: [
    { id: 'explain', actor: 'rabbit', title: '뜻밖의 요구', text: '용왕이 토끼의 간을 약으로 쓰려 해요. 토끼는 이제야 그 말을 들었어요.', prompt: '토끼는 무엇을 말할까요?', choices: [
      { id: 'plead', label: '내 목숨도 소중하다고 말한다.', response: '자라가 말을 멈춰요. 자라는 토끼의 말을 듣고 생각에 잠겨요.' },
      { id: 'ask', label: '약이 된다는 말은 누가 했는지 묻는다.', response: '자라가 용왕을 바라봐요. 자라가 토끼에게 약 이야기를 설명해야 해요.' },
    ] },
    { id: 'relay', actor: 'turtle', title: '자라의 대답', text: '용왕이 자라에게 고개를 돌려요. 자라는 토끼의 말을 듣고 답하려 해요.', prompt: '자라는 어떻게 답할까요?', choices: [
      { id: 'check', label: '토끼의 말을 전하며 용왕에게 묻는다.', response: '용왕은 더 확인할 이야기가 있다는 말을 들어요.', responseAfter: { plead: '자라가 토끼의 목숨 이야기를 꺼내요. 용왕은 약을 구하는 일이 토끼에게 어떤 뜻인지 듣게 돼요.', ask: '자라가 약 이야기를 누가 전했는지 물어요. 용왕은 그 말을 다시 확인해야 해요.' } },
      { id: 'request', label: '토끼에게 병이 급하니 설명을 더 부탁한다.', response: '토끼는 용왕의 병이 급하다는 말을 들어요.', responseAfter: { plead: '자라는 용왕의 병도 급하다고 말해요. 토끼는 자기 목숨과 용왕의 병을 함께 생각해야 해요.', ask: '자라는 토끼에게 무슨 점이 궁금한지 물어요. 토끼가 약 이야기를 더 물을 기회가 생겨요.' } },
    ] },
    { id: 'decide', actor: 'king', title: '용왕의 결정', text: '용왕은 병을 고치고 싶어요. 토끼와 자라의 말을 듣고 다음 일을 정하려 해요.', prompt: '용왕은 어떻게 할까요?', choices: [
      { id: 'listen', label: '토끼의 설명을 직접 듣는다.', response: '토끼가 직접 말할 자리가 생겨요.', responseAfter: { check: '용왕은 자라가 물은 점을 토끼에게 직접 물어요. 토끼가 자기 사정을 설명하게 돼요.', request: '용왕은 급한 마음을 잠시 누르고 토끼의 말을 들어요. 자라도 함께 그 설명을 듣게 돼요.' } },
      { id: 'investigate', label: '자라에게 약 이야기를 확인해 오라고 한다.', response: '토끼는 용궁에서 소식을 기다려요.', responseAfter: { check: '자라가 약 이야기를 알아보러 떠나요. 토끼는 용궁에 남아 기다려요.', request: '자라가 약 이야기를 알아보러 떠나요. 용왕은 병이 급해도 소식을 기다리기로 해요.' } },
    ] },
  ],
};

export const roleById = id => episode.roles.find(role => role.id === id);
