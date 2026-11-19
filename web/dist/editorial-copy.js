// Apply only to source descriptions and curated manuscript metadata, never student writing.
export function editorialText(value) {
  return String(value ?? '')
    .replace(/원작 줄거리 · 제작진 요약/g, '원작 요약')
    .replace(/제작진 (?:줄거리 )?요약/g, '원작 요약')
    .replace(/제작진의 한 읽기/g, '하나의 해석')
    .replace(/제작진의 다른 읽기/g, '다른 해석')
    .replace(/제작진이 붙였어요/g, '읽기 쉽게 붙였어요')
    .replace(/제작진이 만든/g, '새로 만든')
    .replace(/제작진이 썼어요/g, '이 프로그램을 위해 썼어요')
    .replace(/제작진(?:이|의)?\s*/g, '')
    .replace(/토생전 필사본 · 스캔 PDF\s?(?=\d)/g, '토생전 필사본 · 사진 ')
    .replace(/(?:스캔 )?PDF\s?(?=\d)/g, '필사본 사진 ');
}
const views = new WeakMap();
export function editorialData(value) {
  if (typeof value === 'string') return editorialText(value);
  if (!value || typeof value !== 'object') return value;
  if (views.has(value)) return views.get(value);
  const copy = Array.isArray(value) ? value.map(editorialData) : Object.fromEntries(Object.entries(value).map(([key, item]) => [key, editorialData(item)]));
  views.set(value, copy);
  return copy;
}
