const themes = {
  'korean-tale': { label: '한국 옛이야기', caption: '물길 너머, 용궁', scene: 'palace' },
  'world-literature': { label: '외국 창작동화', caption: '한 권의 이야기', scene: 'forest' },
  'world-tale': { label: '외국 옛이야기', caption: '숲 너머의 성', scene: 'forest' },
  'modern-literature': { label: '현대문학', caption: '창 너머의 하루', scene: 'window' },
};

export function applyPresentation(element, key) {
  element.dataset.bookTheme = Object.hasOwn(themes, key) ? key : 'korean-tale';
}
