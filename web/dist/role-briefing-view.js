// Goals frame a possible attempt; they are not success conditions or quotations.
const frames = {
  rabbit: {
    known: '용왕이 병을 고치려고 내 간을 구한다. 자라와 함께 수궁에 와 있다.',
    purpose: '살아서 육지로 돌아갈 길을 찾고 싶다.',
    constraint: '바다를 건너왔고, 지금은 용왕 앞에 있다.',
    unknown: '내 말을 듣고 용왕과 자라가 어떻게 답할지는 아직 모른다.',
  },
  turtle: {
    known: '내가 데려온 토끼가 간을 몸 밖에 두고 왔다고 말한다.',
    purpose: '용왕의 병을 고칠 수 있도록 맡은 일을 해내고 싶다.',
    constraint: '나는 토끼가 말하는 간을 직접 본 적이 없다.',
    unknown: '토끼의 말이 참인지, 거짓인지 아직 확인하지 못했다.',
  },
  king: {
    known: '자라가 데려온 토끼는 간을 산에 두고 왔다고 한다.',
    purpose: '병을 고칠 방법을 찾고 싶다.',
    constraint: '몸이 아프고, 토끼의 말을 바로 확인할 수 없다.',
    unknown: '토끼가 내게 하는 말만으로는 간이 있는 곳을 확인할 수 없다.',
  },
  gildong: {
    known: '나는 아버지와 형을 다른 집 자식들처럼 부르지 못한다.',
    purpose: '삼켰던 말과 서러운 마음을 아버지께 전하고 싶다.',
    constraint: '어머니의 신분 때문에 집안에서 호칭을 허락하지 않는다.',
    unknown: '아버지가 속으로 나를 어떻게 생각하는지는 직접 알 수 없다.',
  },
  father: {
    known: '밤늦은 마당에서 길동이 내 앞에 서 있다.',
    purpose: '아이에게 답하면서 집안의 법도도 지키고 싶다.',
    constraint: '아이가 가엾지만, 위로하면 법도를 넘으려 할까 걱정된다.',
    unknown: '내 대답을 들은 뒤 길동이 어떤 말을 더 할지는 아직 모른다.',
  },
  'prince-statue': {
    known: '저 창가에 바느질하는 어머니와 아픈 아이가 보인다. 곁에 제비가 있다.',
    purpose: '칼자루의 루비를 보내 저 집을 돕고 싶다.',
    constraint: '발이 받침대에 붙어 있어 직접 갈 수 없다.',
    unknown: '제비가 내 부탁에 어떻게 답할지는 아직 듣지 못했다.',
  },
  'prince-swallow': {
    known: '어젯밤 루비를 전했다. 오늘 밤 왕자의 두 눈은 아직 푸르게 빛난다.',
    purpose: '왕자에게 인사하고 이집트로 떠나고 싶다.',
    constraint: '밤바람이 차갑고, 왕자가 내 앞에 있다.',
    unknown: '오늘 밤 왕자가 무슨 말을 할지는 아직 듣지 못했다.',
  },
  'shirt-changnam': {
    known: '불이 난 뒤 어머니께 셔츠를 드렸다. 지금 웃옷 안에는 셔츠가 없다.',
    purpose: '체조 시간에 내 사정을 어떻게 말할지 정하고 싶다.',
    constraint: '선생님과 친구들이 있는 운동장에서 말을 해야 한다.',
    unknown: '친구들이 내 사정을 알고 어떤 반응을 보일지는 아직 모른다.',
  },
  'shirt-teacher': {
    known: '체조 시간에 다른 학생들은 웃옷을 벗었는데 창남이는 그대로 있다.',
    purpose: '창남이에게 말을 건네고 수업을 이어가려 한다.',
    constraint: '다른 학생들이 기다리고, 창남이가 벗지 않는 까닭은 듣지 못했다.',
    unknown: '창남이의 옷 속이나 집안 사정은 아직 알지 못한다.',
  },
  'emperor-minister': {
    known: '새 옷을 살피러 왔지만 내 눈에는 옷감이 보이지 않는다.',
    purpose: '임금께 새 옷에 대해 무엇을 아뢸지 정하려 한다.',
    constraint: '옷을 못 보면 어리석거나 직책에 맞지 않는다는 말을 들었다.',
    unknown: '다른 사람 눈에는 무엇이 보이는지 직접 알 수 없다.',
  },
  'emperor-king': {
    known: '신하들은 옷이 아름답다고 한다. 내 눈에는 보이지 않는다.',
    purpose: '큰 행진에서 무엇을 입을지 정하려 한다.',
    constraint: '내가 임금 노릇을 할 자격이 없어서 안 보이는 것일까 두렵다.',
    unknown: '신하들도 나처럼 옷을 보지 못하는지는 아직 모른다.',
  },
};

export function roleFrameFor(roleId) { return frames[roleId] ? { ...frames[roleId] } : null; }

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function roleBriefingFactsMarkup(briefing) {
  if (!briefing) return '';
  const frame = briefing.frame;
  if (!frame) return briefing.lines.map(line => `<p>${escape(line)}</p>`).join('');
  return `<dl class="role-briefing-facts" data-role-briefing>${[['내가 아는 일',frame.known],['해 보고 싶은 일',frame.purpose],['걸리는 것',frame.constraint]].map(([label,text])=>`<div><dt>${label}</dt><dd>${escape(text)}</dd></div>`).join('')}</dl>`;
}

export function roleBriefingContextMarkup(briefing) {
  if (!briefing) return '';
  return `${briefing.frame ? `<p data-role-unknown>${escape(briefing.frame.unknown)}</p>` : ''}${briefing.lines.map(line=>`<p>${escape(line)}</p>`).join('')}<p class="small-note">체험을 시작하는 처지를 정리한 안내예요. 다른 말이나 행동을 선택해도 괜찮아요.</p>`;
}

export function roleBriefingMarkup(briefing) {
  return roleBriefingFactsMarkup(briefing) + (briefing?.frame ? `<details class="role-briefing-context"><summary>아직 모르는 것과 앞뒤 상황</summary>${roleBriefingContextMarkup(briefing)}</details>` : '');
}
