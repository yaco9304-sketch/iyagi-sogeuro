// Presentation only: no attempts, room commands, or persistence.
const sheet = document.createElement('link');
sheet.rel = 'stylesheet';
sheet.href = new URL('./book-selection.css', import.meta.url).href;
document.head.append(sheet);
const studySheet = document.createElement('link');
studySheet.rel = 'stylesheet';
studySheet.href = new URL('./study-entry.css', import.meta.url).href;
document.head.append(studySheet);
const bindingSheet = document.createElement('link');
bindingSheet.rel = 'stylesheet';
bindingSheet.href = new URL('./book-bindings.css', import.meta.url).href;
document.head.append(bindingSheet);

export const bindings = {
  'palace-draft-v4': 'tokki', 'honggildong-v3': 'gildong',
  'happy-prince-v1': 'prince', 'everlasting-shirt-v1': 'shirt', 'emperor-clothes-v1': 'emperor'
};
export const entryArt = {
  'palace-draft-v4': 'assets/reading/tokki-king-ill-v1.webp',
  'honggildong-v3': 'assets/scenes/S05.webp',
  'happy-prince-v1': 'assets/scenes/prince-request-v1.webp',
  'everlasting-shirt-v1': 'assets/scenes/shirt-class-v1.webp',
  'emperor-clothes-v1': 'assets/scenes/emperor-check-v1.webp'
};
export const bindingAttribute = item => `data-binding="${bindings[item.id] || ''}"`;
export const bindingTitle = item => `<span class="binding-title">${safe(item.title)}</span>`;
export const shelfNeighbours = () => `<div class="shelf-neighbours" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<span class="neighbour-cluster cluster-${i}"><i></i><i></i><i></i></span>`).join('')}</div>`;

// Decode the shared room before showing it; an opening keeps its original skin.
let shelfReady = false;
const shelfListeners = new Set();
export const isShelfReady = () => shelfReady;
export function subscribeShelfReady(listener) { shelfListeners.add(listener); return () => shelfListeners.delete(listener); }
export const shelfArtAttribute = () => `data-binding-shelf data-shelf-art="${shelfReady}" data-large="${parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--read-scale')) > 1.2}"`;
let shelfRequested = false;
export function prepareShelfArt() {
  if (shelfRequested) return;
  shelfRequested = true;
  Promise.all(['study-room-empty-v2.webp', ...Object.values(bindings).map(name => `binding-${name}-v1.webp`)].map(file => {
    const image = new Image();
    image.src = new URL(`./assets/shelf/${file}`, import.meta.url).href;
    return image.decode();
  })).then(() => {
    shelfReady = true;
    shelfListeners.forEach(listener => listener());
    document.querySelectorAll('.solo-book-stage:not([data-react-books-stage])').forEach(stage => {
      if (stage.dataset.stage !== 'opening') stage.dataset.shelfArt = 'true';
    });
  }).catch(() => {});
}

const safe = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
