export const legacyReadingActivity = 'literary-class-v1';
export const secondReadingActivity = 'literary-class-v2';
export const readingActivity = 'literary-class-v3';
export const readingVersions = [legacyReadingActivity, secondReadingActivity, readingActivity];
export const editionForReading = version => `happy-prince-swallow-reading-${version.split('-').at(-1)}`;
export const readingEdition = editionForReading(readingActivity);
export const isReadingActivity = value => readingVersions.includes(value?.activityVersion);
export const readingContent = (manuscript, version = readingActivity) => JSON.stringify({ readingActivity: version, readingEdition: editionForReading(version), manuscript: manuscriptForReading(manuscript, version) });
export const comparisonCapacity = capacity => Math.floor(capacity * .6);

export function readingComparisons(paths, manuscript, version = readingActivity) {
  const groups = [];
  for (const path of paths) {
    const page = manuscript.pages.find(p => p.id === `${path.final}-result`);
    const same = version !== legacyReadingActivity && groups.find(group => JSON.stringify(group.page.blocks) === JSON.stringify(page.blocks));
    if (same) same.paths.push(path);
    else groups.push({ page, paths: [path] });
  }
  return groups;
}

export function manuscriptForReading(source, version = readingActivity) {
  if (version !== readingActivity) return source;
  const data = structuredClone(source);
  const command = data.pages.find(p => p.id === 'o02');
  for (const block of command.blocks) block.text = block.text.replace('내가 시키는 대로 해 주렴', '내가 명령하는 대로 하렴');
  data.labels['source-based-fiction'] = '원작 사건을 바탕으로 한 체험 각색';
  for (const block of data.pages.find(p => p.id === 'a1').blocks) block.kind = 'source-based-fiction';
  const prompt = data.reflection.prompts.find(p => p.id === 'change');
  prompt.text = '원작의 제비는 남으면서 무엇을 잃고 무엇을 지켰을까? 너는 그 선택을 어떻게 보니?';
  prompt.reread = ['r02', 'r04', 'o02', 'o03', 'o04', 'o05'];
  return data;
}
export const decisionRereads = (first, version) => version === readingActivity ? ['r02', `${first}2`, `${first}1`, 'r04'] : ['r02', `${first}2`];
