import { roleFrameFor } from './role-briefing-view.js';
export { roleBriefingMarkup } from './role-briefing-view.js';
import { characterWorkFor } from './character-experience-data.js';
import { getEpisode } from './episode-registry.js';

// New solo entry follows the current manuscript, not an older shared-room situation.
function openingFor(episodeId, roleId) {
  const role = getEpisode(episodeId)?.roles.find(item => item.id === roleId);
  if (!role) return null;
  if (episodeId === 'happy-prince-v1' && roleId === 'prince-statue') return {
    name: role.name,
    lines: [
      '나는 도시 높은 곳에 선 동상이다. 저 창가에는 바느질하는 어머니와 아픈 아이가 보인다.',
      '내 칼자루에는 루비가 있지만, 발이 받침대에 붙어 있어 직접 갈 수 없다. 제비 한 마리가 내 곁에 와 있다.',
    ],
    basis: 'evidence/literature/phase37/happy-prince.txt:565–614',
  };
  if (episodeId === 'palace-draft-v4' && roleId === 'rabbit') return {
    name: role.name,
    lines: [
      '자라의 등에 타고 바다를 건너 수궁에 왔다. 그런데 용왕이 병을 고치려고 내 간을 구한다는 것을 알게 되었다.',
      '내 앞에는 용왕이 있고, 나를 데려온 자라도 여기 있다. 육지로 돌아갈 길을 찾아야 한다.',
    ],
    basis: 'web/dist/tokki-experience-data-v5.js:opening; 토생전 PDF 16–20쪽',
  };
  const work = characterWorkFor(episodeId, roleId);
  return work?.opening?.length ? {
    name: role.name, lines: [...work.opening],
    basis: `current character manuscript: ${episodeId}/${roleId}`,
  } : null;
}

export function soloRoleBriefing(episodeId, roleId) {
  const opening = openingFor(episodeId, roleId);
  return opening ? { ...opening, ...(roleFrameFor(roleId) ? { frame: roleFrameFor(roleId) } : {}) } : null;
}
