const themes = {
  'korean-tale': { label: '한국 옛이야기', caption: '물길 너머, 용궁', scene: 'palace' },
  'world-literature': { label: '외국 창작동화', caption: '한 권의 이야기', scene: 'forest' },
  'world-tale': { label: '외국 옛이야기', caption: '숲 너머의 성', scene: 'forest' },
  'modern-literature': { label: '현대문학', caption: '창 너머의 하루', scene: 'window' },
};

const palace = `<g class="plate-fine"><path d="M28 87q41-17 80 0t80 0 80 0 80 0M18 102q45-16 85 0t83 0 82 0 89 0M30 317q58-18 114-1t91-1 111 1M28 339q57-17 112-1t93 0 117-3"/><circle cx="305" cy="145" r="5"/><circle cx="319" cy="126" r="3"/><circle cx="75" cy="158" r="4"/></g>
  <path class="plate-water" d="M29 119q82 11 148 0t176-1v7q-89-7-172 2t-152-2Z"/>
  <g class="plate-building"><path d="M112 227h154v67H112Z"/><path class="plate-roof" d="M88 223q46-12 102-51 42 36 100 51-89 16-202 0Z"/><path d="M127 223v71m26-66v66m73-66v66m25-71v71M106 294h166v10H106Z"/><path d="M175 294v-39q15-18 30 0v39m-92-43h40m74 0h39m-151 17h38m74 0h37"/><path class="plate-roof" d="M156 180q18-5 34-23 18 18 35 23-28 7-69 0Z"/><path d="M177 180v14m27-14v14"/></g>
  <path class="plate-kelp" d="M58 319q16-36-8-69-9-20 4-39-24 17-12 43 21 34 12 65Zm-15 0q1-27-18-43 10 23 12 43Zm275 2q-8-34 10-64 12-25-4-48 5 28-8 48-14 28-5 64Zm9-10q27-18 22-47-2 23-23 38Z"/>
  <g class="plate-fine"><path d="M89 135q7 5 14 0m133 14q8 5 16 0M105 327q7-6 14 0t14 0m99-2q7-6 14 0t14 0"/></g>`;
const forest = `<g class="plate-fine"><path d="M47 332V114m0 68-24-35m24 12 33-35M332 332V95m0 85-32-38m32 9 24-31M173 340q-20-39 30-61t-5-52M46 339q30-12 69 0m148 0q37-14 77-2"/></g>
  <g class="plate-leaves"><path d="m17 148 3-34 10 7-1-29 18-20 12 24 13-5-5 30 20-6-14 29-25 14Zm280-5-11-27 17 2-1-26 16-22 13 24 11-7 8 30 15-7-11 34-25 13Z"/></g>
  <g class="plate-building"><path d="M154 240v-84h36v42h41v-59h31v101Z"/><path class="plate-roof" d="m147 156 25-39 25 39Zm77-17 22-42 23 42Z"/><path d="M192 240v-27q13-15 26 0v27m-51-65h10m-10 15h10m65-35h9m-9 17h9M149 240h119"/></g>
  <g class="plate-fine"><path d="m111 276 6-9 6 9-6 9Zm150-4 4-7 4 7-4 7ZM96 308q11-8 22 0m146 6q11-8 22 0M20 73q168-24 338 0M24 350q166 20 330 0"/></g>`;
const windowScene = `<path class="plate-wash" d="M51 104h277v222H51Z"/>
  <g class="plate-building"><path d="M81 92h218v220H81Zm12 12h194v195H93Zm97 0v195M93 219h194"/><path d="M101 217v-49h40v49m4 0V139h35v78m20 0v-63h36v63m6 0v-91h36v91"/></g>
  <g class="plate-fine"><path d="M108 181h10m10 0h7m-27 15h10m10 0h7m19-43h17m-17 15h17m-17 15h17m-17 15h17m38-31h15m-15 15h15m-15 15h15m22-55h17m-17 16h17m-17 16h17m-17 16h17M105 126q14-11 28 0m78 119 8 11 8-11m-8 11v27"/><circle cx="239" cy="111" r="11"/></g>
  <path class="plate-roof" d="M73 311h235v10H73Z"/>
  <g class="plate-building"><path d="M121 311v-29h29v29m0-23q18-4 13 9-3 6-13 4M224 311l-6-28h40l-6 28Z"/><path d="M238 283v-21m0 8q-28-5-17-23 17 0 17 23Zm0 5q24-2 21-19-18-6-21 19Z"/></g>
  <path class="plate-fine" d="M47 342h292m-242 0 20-15h41l-13 15m-28-15 9 15"/>`;
const scenes = { palace, forest, window: windowScene };

export function presentationFor(key) {
  return Object.hasOwn(themes, key) ? themes[key] : themes['korean-tale'];
}

export function bookSpread(content, key, { preparation = false, illustrated = true, art = null } = {}) {
  const theme = presentationFor(key);
  if (art) return `<div class="book-spread book-illustrated${preparation ? ' book-preparation' : ''}"><div class="book-copy">${content}</div><figure class="scene-illustration" aria-hidden="true"><img src="${art.src}" width="${art.width}" height="${art.height}" alt="" decoding="async"></figure></div>`;
  if (!illustrated) return `<div class="book-spread book-plain"><div class="book-copy">${content}</div></div>`;
  return `<div class="book-spread${preparation ? ' book-preparation' : ''}"><div class="book-copy">${content}</div><figure class="book-plate" aria-hidden="true"><div class="plate-heading"><span>${theme.label}</span></div><svg viewBox="0 0 380 400" focusable="false" xmlns="http://www.w3.org/2000/svg">${scenes[theme.scene]}</svg><figcaption>${theme.caption}</figcaption><span class="plate-rule"></span></figure></div>`;
}

export function applyPresentation(element, key) {
  element.dataset.bookTheme = Object.hasOwn(themes, key) ? key : 'korean-tale';
}
