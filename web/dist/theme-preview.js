import { applyPresentation, bookSpread } from './book-presentation.js';
const samples = {
  'korean-tale': { title: '이야기의 첫 장', text: '한국 전래동화 · 고서의 한지색, 가는 먹색 테두리.', source: 'https://www.boribook.com/books/57', reference: '참고: 보리출판사 《팥죽 할멈과 호랑이》' },
  'world-tale': { title: '이야기의 첫 장', text: '외국 전래동화 · 회베이지 양피지와 적갈색 잉크.', source: 'https://minalima.com/product/book-snow-white-and-other-grimms-fairy-tales-uk-edition/', reference: '참고: MinaLima 《그림 형제 동화》' },
  'modern-literature': { title: '이야기의 첫 장', text: '현대문학 · 밝은 종이책과 명조 본문.', source: 'https://annapurnainteractive.com/games/florence', reference: '편집 참고: Florence · 문학 작품 선정과 별개' },
};
const sample = document.querySelector('#sample');
function render(key) {
  const item = samples[key];
  applyPresentation(document.body, key);
  sample.innerHTML = bookSpread(`<header class="chapter-header"><p class="chapter-eyebrow">배경 재질 비교</p><h1>${item.title}</h1></header><p>${item.text}</p><section class="reading-card scene-reading"><p>아이는 문 앞에 멈춰 섰다. 바람이 책장을 살며시 넘겼다.</p><span class="story-badge">가상 장면</span><fieldset class="action-picker"><legend>공통 조작 예시</legend><label class="choice-card"><input type="radio" name="preview-choice" checked><span>선택한 행동</span></label></fieldset><div class="chapter-actions"><button type="button" class="story-button primary" data-preview-dialog>읽기 설정</button><button type="button" class="story-button secondary" data-preview-dialog>보조 버튼</button><button type="button" class="story-button quiet" data-preview-dialog>더 보기</button></div></section>`, key, { illustrated: false });
  document.querySelector('#reference').replaceChildren(Object.assign(document.createElement('a'), { href: item.source, textContent: item.reference }));
  document.querySelectorAll('[data-theme]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.theme === key)));
}
document.querySelectorAll('[data-theme]').forEach(button => button.addEventListener('click', () => render(button.dataset.theme)));
render('korean-tale');

const dialog = document.querySelector('#preview-dialog');
sample.addEventListener('click', event => { if (event.target.closest('[data-preview-dialog]')) dialog.showModal(); });
document.querySelector('[data-preview-close]').addEventListener('click', () => dialog.close());

document.querySelector('#preview-contrast').addEventListener('change', event => { document.documentElement.dataset.contrast = event.target.value; });
