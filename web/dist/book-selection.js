import { playEffect } from './sound-effects.js';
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

const bindings = {
  'palace-draft-v4': 'tokki', 'honggildong-v3': 'gildong',
  'happy-prince-v1': 'prince', 'everlasting-shirt-v1': 'shirt', 'emperor-clothes-v1': 'emperor'
};
const entryArt = {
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
export const shelfArtAttribute = () => `data-binding-shelf data-shelf-art="${shelfReady}" data-large="${parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--read-scale')) > 1.2}"`;
{
  Promise.all(['study-room-empty-v2.webp', ...Object.values(bindings).map(name => `binding-${name}-v1.webp`)].map(file => {
    const image = new Image();
    image.src = new URL(`./assets/shelf/${file}`, import.meta.url).href;
    return image.decode();
  })).then(() => {
    shelfReady = true;
    document.querySelectorAll('.solo-book-stage').forEach(stage => {
      if (stage.dataset.stage !== 'opening') stage.dataset.shelfArt = 'true';
    });
  }).catch(() => {});
}

const safe = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export function physicalCover(item) {
  return `<span class="book-page-block" aria-hidden="true"></span><span class="book-base" aria-hidden="true"></span><span class="book-flyleaf p3" aria-hidden="true"></span><span class="book-flyleaf p2" aria-hidden="true"></span><span class="book-flyleaf p1" aria-hidden="true"></span><span class="book-cover" ${bindingAttribute(item)}><span class="binding-art" aria-hidden="true"></span>${bindingTitle(item)}</span>`;
}

export class BookSelection {
  phase = 'pick';
  selected = null;
  token = 0;
  animations = [];
  timer = 0;
  soundTimer = 0;
  root = null;
  leaf = null;
  started = false;
  lift = 0;
  pageVideo = null;

  constructor() {
    const environment = () => {
      document.querySelectorAll('.solo-book-stage').forEach(stage => { stage.dataset.large = String(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--read-scale')) > 1.2); });
      this.settle();
    };
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', environment);
    window.addEventListener('resize', environment);
    document.addEventListener('visibilitychange', environment);
    new MutationObserver(environment).observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion', 'data-contrast', 'style'] });
    document.addEventListener('click', event => {
      if (event.target.closest('[data-dialog]')) this.settle();
    }, true);
    document.addEventListener('focusin', event => {
      if (this.phase === 'opening' && this.root && !this.root.contains(event.target)) this.settle();
    });
  }

  stop() {
    clearTimeout(this.soundTimer);
    clearTimeout(this.timer);
    this.timer = 0;
    if (this.pageVideo) {
      const { video, parent, next } = this.pageVideo;
      parent.insertBefore(video, next?.parentNode === parent ? next : null);
      this.pageVideo = null;
    }
    this.leaf?.remove();
    this.leaf = null;
    this.root?.querySelector('.solo-book-details')?.removeAttribute('style');
    this.root?.querySelectorAll('.pile-book[style]').forEach(book => book.removeAttribute('style'));
    this.root?.querySelectorAll('.book-entry-art').forEach(image => image.remove());
    if (this.root) delete this.root.dataset.enterScene;
    for (const animation of this.animations.splice(0)) {
      try { animation.cancel(); } catch { /* Continue unlocking after a browser animation failure. */ }
    }
  }

  reset(details = false) {
    playEffect('stop');
    this.token++;
    this.stop();
    this.root = null;
    this.phase = details ? 'details' : 'pick';
    this.started = false;
    this.onOpen = null;
  }

  beforeRender() {
    if (this.root?.isConnected) this.settle();
    this.root = null;
  }

  choose(id) {
    if (this.phase === 'opening' && this.selected === id) return false;
    const button = [...(this.root?.querySelectorAll('[data-book]') || [])].find(item => item.dataset.book === id);
    this.lift = button ? parseFloat(getComputedStyle(button).translate.split(' ')[1]) || 0 : 0;
    this.reset();
    this.selected = id;
    this.phase = 'opening';
    playEffect('lift');
    return true;
  }

  claimStart() {
    if (this.phase !== 'details' || this.started) return false;
    this.started = true;
    return true;
  }

  markup(works, content, resume, { roleDialog = false } = {}) {
    const opened = this.phase === 'details';
    const tag = roleDialog ? 'dialog' : 'section';
    const dialog = roleDialog ? ' id="solo-role-dialog" aria-labelledby="chapter-title"' : '';
    const pile = works.map((item, i) => `<div class="pile-book physical-book book-${i}" data-work="${safe(item.id)}" ${bindingAttribute(item)}><span class="shelf-book-body"><span class="shelf-spine"></span>${physicalCover(item)}</span></div>`).join('');
    return `<div class="solo-book-stage" ${shelfArtAttribute()} data-stage="${this.phase}"><section class="solo-book-picker" ${opened ? 'hidden inert' : ''} aria-labelledby="${opened ? 'solo-pick-title' : 'chapter-title'}"><header class="chapter-header"><p class="chapter-eyebrow">나의 이야기 한 권</p><h1 id="${opened ? 'solo-pick-title' : 'chapter-title'}" tabindex="-1">어떤 책을 펼칠까요?</h1></header><div class="book-title-choices">${works.map(item => `<button type="button" class="story-button book-title-button" data-action="open-book" data-book="${safe(item.id)}" ${bindingAttribute(item)}>${bindingTitle(item)}</button>`).join('')}</div>${shelfNeighbours()}<div class="book-pile" aria-hidden="true" inert>${pile}</div><div class="book-motion-actions"><button type="button" class="story-button quiet" data-action="cancel-book" ${this.phase !== 'opening' ? 'hidden' : ''}>책으로 돌아가기</button></div></section><${tag}${dialog} class="solo-book-details${roleDialog ? ' solo-role-dialog' : ''}" ${opened ? '' : 'hidden inert'}><button type="button" class="story-button quiet book-back" data-action="pick-book">← 책 고르기</button>${content.replace('id="chapter-title"', `id="${opened ? 'chapter-title' : 'solo-details-title'}"`)}</${tag}></div>${resume}`;
  }

  settle(expected) {
    // Environment changes also clean up any completed transition.
    if (expected === undefined && this.phase === 'details') this.stop();
    if (typeof expected !== 'number') expected = this.token;
    if (expected !== this.token || this.phase !== 'opening' || !this.root?.isConnected) return;
    const picker = this.root.querySelector('.solo-book-picker');
    const details = this.root.querySelector('.solo-book-details');
    const focused = document.activeElement;
    const takeFocus = picker.contains(focused) || focused === document.body;
    this.stop();
    this.phase = 'details';
    this.root.dataset.stage = 'details';
    picker.querySelector('h1').id = 'solo-pick-title';
    picker.setAttribute('aria-labelledby', 'solo-pick-title');
    picker.hidden = picker.inert = true;
    details.hidden = details.inert = false;
    const heading = details.querySelector('h1');
    heading.id = 'chapter-title';
    if (details.tagName === 'DIALOG' && !details.open) details.showModal();
    if (takeFocus && !document.querySelector('dialog[open]:not(#solo-role-dialog)')) heading.focus({ preventScroll: true });
    this.onOpen?.();
    this.onOpen = null;
  }

  mount(container, onOpen) {
    this.onOpen = onOpen;
    const dialog = container.querySelector('#solo-role-dialog');
    if (this.phase === 'details' && dialog && !dialog.open) dialog.showModal();
    if (this.phase === 'details') { this.onOpen?.(); this.onOpen = null; }
    this.root = container.querySelector('.solo-book-stage');
    if (this.phase !== 'opening' || !this.root) return;
    const current = this.token;
    const root = document.documentElement;
    if (this.root.dataset.shelfArt !== 'true' || this.root.dataset.large === 'true' || root.dataset.motion === 'reduce' || root.dataset.contrast === 'contrast' || matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden || typeof Element.prototype.animate !== 'function') {
      this.settle(current);
      return;
    }
    const picker = this.root.querySelector('.solo-book-picker');
    const details = this.root.querySelector('.solo-book-details');
    const books = [...picker.querySelectorAll('.pile-book')].filter(book => book.offsetWidth);
    const slot = books.find(book => book.dataset.work === this.selected);
    if (document.activeElement === document.body) {
      [...picker.querySelectorAll('[data-action="open-book"]')].find(button => button.dataset.book === this.selected)?.focus({ preventScroll: true });
    }
    try {
      // Measure the final layout, then reveal it in place without stretching text or paper.
      this.root.dataset.stage = 'details';
      picker.hidden = true;
      details.hidden = false;
      details.style.visibility = 'hidden';
      const target = details.getBoundingClientRect();
      details.hidden = true;
      details.style.removeProperty('visibility');
      picker.hidden = false;
      this.root.dataset.stage = 'opening';
      const pile = picker.querySelector('.book-pile').getBoundingClientRect();
      const body = slot.querySelector('.shelf-book-body');
      const width = body.offsetWidth, height = body.offsetHeight;
      const startAngle = innerWidth <= 700 ? -Math.acos(Math.min(1, slot.offsetWidth / width)) * 180 / Math.PI : -12;
      const scale = Math.max(.4, Math.min(1.65, (innerWidth - 48) / (width * 2.1), (innerHeight - 230) / height));
      // The spine finishes at the centre of the spread, not the centre of its right page.
      const endX = innerWidth / 2 - pile.left - slot.offsetLeft;
      const endY = Math.max(100, (innerHeight - height * scale) / 2 - 24) - pile.top - slot.offsetTop;
      this.leaf = document.createElement('div');
      this.leaf.className = 'book-opening-wash';
      this.leaf.setAttribute('aria-hidden', 'true');
      this.root.append(this.leaf);
      const video = details.querySelector('.palace-recap-entry video');
      const scene = video?.poster || entryArt[this.selected];
      const enterScene = Boolean(scene);
      this.root.dataset.enterScene = String(enterScene);
      if (enterScene) {
        const pageArt = document.createElement('span');
        pageArt.className = 'book-entry-art'; pageArt.setAttribute('aria-hidden', 'true');
        pageArt.style.backgroundImage = `url("${scene}")`;
        if (video) {
          this.pageVideo = { video, parent: video.parentNode, next: video.nextSibling };
          pageArt.append(video);
        }
        body.append(pageArt);
      }
      this.timer = setTimeout(() => this.settle(current), enterScene ? 3200 : 2200);
      const animate = (element, frames, duration, delay = 0, easing = 'cubic-bezier(.24,.68,.22,1)') => {
        const animation = element.animate(frames, { duration, delay, fill: 'both', easing });
        this.animations.push(animation);
        animation.finished?.catch(() => this.settle(current));
        return animation;
      };
      slot.style.zIndex = '5';
      picker.querySelector(`[data-book="${this.selected}"]`)?.setAttribute('aria-current', 'true');
      animate(slot, [
        { transform: `translate3d(0px, ${this.lift}px, 0px) scale(1) rotateZ(0deg)` },
        { transform: `translate3d(${endX * .45}px, ${endY * .65}px, 35px) scale(${1 + (scale - 1) * .45}) rotateZ(-2deg)`, offset: .42 },
        { transform: `translate3d(${endX}px, ${endY}px, 0px) scale(${scale}) rotateZ(0deg)` }
      ], 920);
      animate(body, [
        { transform: `rotateY(${startAngle}deg) rotateX(0deg)` },
        { transform: `rotateY(${startAngle * .58}deg) rotateX(5deg)`, offset: .4 },
        { transform: 'rotateY(0deg) rotateX(0deg)' }
      ], 940);
      this.soundTimer = setTimeout(() => {
        if (this.token === current && this.phase === 'opening' && this.root?.isConnected) playEffect('open');
      }, 580);
      animate(slot.querySelector('.book-cover'), [
        { transform: 'rotateY(0deg) translateZ(3px)' },
        { transform: 'rotateY(-168deg) translateZ(3px)' }
      ], 720, 580, 'cubic-bezier(.35,0,.2,1)');
      [1, 2, 3].forEach((n, i) => animate(slot.querySelector(`.p${n}`), [
        { transform: 'rotateY(0deg) translateZ(1px)' },
        { transform: `rotateY(${-164 + i * 3}deg) translateZ(1px)` }
      ], 650, 660 + i * 65, 'cubic-bezier(.35,0,.2,1)'));
      animate(this.leaf, [{ opacity: 0 }, { opacity: .88 }], 1160, 240);
      // Keep the viewport stage hidden until the approach into the page has finished.
      if (enterScene) {
        animate(body, [{ transformStyle: 'preserve-3d' }, { transformStyle: 'flat' }], 1, 1440, 'linear');
        const art = slot.querySelector('.book-entry-art');
        animate(art, [{ opacity: 0 }, { opacity: 1 }], 180, 1440);
        const artStyle = getComputedStyle(art);
        const artWidth = parseFloat(artStyle.width), artHeight = parseFloat(artStyle.height);
        const nearScale = Math.max(innerWidth / artWidth, innerHeight / artHeight);
        const nearX = innerWidth / 2 - pile.left - slot.offsetLeft - (parseFloat(artStyle.left) + artWidth / 2) * nearScale;
        const nearY = innerHeight / 2 - pile.top - slot.offsetTop - (parseFloat(artStyle.top) + artHeight / 2) * nearScale;
        const approach = animate(slot, [
          { transform: `translate3d(${endX}px, ${endY}px, 0px) scale(${scale})` },
          { transform: `translate3d(${nearX}px, ${nearY}px, 0px) scale(${nearScale})` }
        ], 1000, 1620, 'cubic-bezier(.55,.02,.25,1)');
        approach.effect.updateTiming({ fill: 'forwards' });
        if (approach.finished?.then) approach.finished.then(() => this.settle(current), () => this.settle(current));
        return;
      }
      Object.assign(details.style, { position: 'fixed', left: `${target.left}px`, top: `${target.top}px`, width: `${target.width}px`, margin: '0', zIndex: '6' });
      details.hidden = false;
      const last = animate(details, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 300, 1420);
      animate(slot, [{ opacity: 1 }, { opacity: 0 }], 280, 1420);
      if (last.finished?.then) last.finished.then(() => this.settle(current), () => this.settle(current));
    } catch {
      picker.hidden = false;
      details.hidden = true;
      details.style.removeProperty('visibility');
      this.settle(current);
    }
  }
}
