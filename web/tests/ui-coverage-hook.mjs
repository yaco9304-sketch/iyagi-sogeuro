import { chromium } from 'playwright-core';
import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const file = process.env.IYAGI_CONTROL_LOG;
if (file) {
  mkdirSync(dirname(file), { recursive: true });
  const write = value => appendFileSync(file, JSON.stringify({ suite: process.env.IYAGI_SUITE, time: new Date().toISOString(), ...value }) + '\n');
  const launch = chromium.launch.bind(chromium);
  chromium.launch = async (...args) => {
    const browser = await launch(...args), create = browser.newContext.bind(browser);
    browser.newContext = async (...options) => {
      const context = await create(...options);
      context.on('page', page => page.on('console', message => { const value = message.text(); if (value.startsWith('__IYAGI_AUDIT__')) { try { write({ url: page.url(), ...JSON.parse(value.slice(15)) }); } catch {} } }));
      await context.addInitScript(() => {
        const attributes = ['character','palace','reader','reading-room','class-command','command','action','dialog','setting-page','mode','source-page','theme'];
        const key = el => {
          for (const attribute of attributes) if (el.hasAttribute('data-' + attribute)) return attribute + ':' + el.getAttribute('data-' + attribute);
          if (el.hasAttribute('data-close')) return 'dialog:close';
          if (el.tagName === 'SUMMARY') return 'summary:' + (el.textContent || '').trim().slice(0, 60);
          if (el.matches('a[href]')) return 'link:' + el.getAttribute('href').replace(/(#(?:record|compare):)[^#]*/, '$1*');
          if (el.id) return 'id:' + el.id;
          if (el.name) return 'field:' + el.name + (['radio','checkbox'].includes(el.type) ? ':' + el.value : '');
          if (el.type === 'submit') return 'submit:' + (el.closest('form')?.id || 'anonymous');
          return el.tagName.toLowerCase() + ':' + (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 70);
        };
        const send = value => console.debug('__IYAGI_AUDIT__' + JSON.stringify(value));
        const seen = new Set(); let scheduled = false;
        const scan = () => {
          scheduled = false;
          document.querySelectorAll('button,a[href],input:not([type="hidden"]),select,textarea,summary,video').forEach(el => {
            const visible = !!el.getClientRects().length && !el.closest('[hidden]') && getComputedStyle(el).visibility !== 'hidden';
            const k = key(el), signature = k + ':' + visible + ':' + Boolean(el.disabled);
            if (seen.has(signature)) return; seen.add(signature);
            send({ type: 'discovered', key: k, visible, disabled: Boolean(el.disabled), label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 90) });
          });
        };
        for (const type of ['click','change','input','submit','keydown','play','pause','seeking','volumechange']) document.addEventListener(type, event => {
          if (type === 'keydown' && !['Enter',' ','Escape','ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End','Tab'].includes(event.key)) return;
          const el = type === 'submit' ? event.target : event.target.closest?.('button,a[href],input,select,textarea,summary,video');
          if (!el) return;
          send({ type, key: type === 'submit' ? 'submit:' + (el.id || 'anonymous') : key(el), trusted: event.isTrusted, disabled: Boolean(el.disabled), keyboard: event.key, heading: document.querySelector('#experience:not([hidden]) #chapter-title, #classroom h1, #page-title')?.textContent?.slice(0, 100) });
          if (type === 'click' || type === 'change' || type === 'submit') setTimeout(() => send({ type: 'after', key: key(el), heading: document.querySelector('#experience:not([hidden]) #chapter-title, #classroom h1, #page-title')?.textContent?.slice(0, 100), page: document.querySelector('[data-character-page],[data-palace-page],[data-reader-position]')?.getAttributeNames().filter(n => /data-(character-page|palace-page|reader-position)/.test(n)).map(n => document.querySelector(`[${n}]`)?.getAttribute(n)).join('|') }), 120);
        }, true);
        addEventListener('DOMContentLoaded', () => { scan(); new MutationObserver(() => { if (!scheduled) { scheduled = true; setTimeout(scan, 75); } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden','disabled','open'] }); });
      });
      return context;
    };
    return browser;
  };
}
