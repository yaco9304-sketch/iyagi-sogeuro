import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fullStories } from '../dist/full-story.js';
import { fullStoryPages } from '../src/books/full-story-pages.ts';
import { ensembleWork } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { ensembleReadings } from '../dist/ensemble-readings.js';
import { ensembleDigest } from '../server/ensemble-flow.js';

const older = 'ensemble-v7';
const digests = JSON.parse(readFileSync(new URL('./fixtures/ensemble-v7-digests.json', import.meta.url)));
const noWhitespace = text => text.replace(/\s+/gu, '');

test('every book paginates the whole manuscript in chapter order', () => {
  assert.deepEqual(Object.keys(fullStories), Object.keys(digests));
  for (const [episode, book] of Object.entries(fullStories)) {
    const pages = fullStoryPages(book.chapters);
    for (const [index, [title, text]] of book.chapters.entries()) {
      const chapter = pages.filter(page => page.chapter === index);
      assert(chapter.length > 0, `${episode}: ${title}`);
      assert(chapter.every(page => page.title === title && page.paragraphs.length > 0));
      assert.equal(noWhitespace(chapter.flatMap(page => page.paragraphs).join('')), noWhitespace(text));
    }
  }
});

test('the original reader includes each whole work and every manuscript leaf', () => {
  const originals = new URL('../dist/originals/', import.meta.url);
  for (const [file, first, last] of [
    ['honggildong', '화셜 됴션국', '누리더라.'],
    ['prince', 'High above the city', 'shall praise me.”'],
    ['shirt', '1\n\n박물 시간이었다.', '조용히 들렸다.'],
    ['emperor', 'For mange Aar siden', 'slet ikke var.'],
  ]) {
    const source = readFileSync(new URL(file + '.txt', originals), 'utf8').trim();
    assert(source.startsWith(first) && source.endsWith(last), file);
    const pages = fullStoryPages([[file, source]]);
    assert.equal(noWhitespace(pages.flatMap(page => page.paragraphs).join('')), noWhitespace(source));
  }
  const folios = new URL('tosaeng/', originals);
  assert.equal(readdirSync(folios).length, 69);
  for (let n = 1; n <= 69; n++) {
    const leaf = readFileSync(new URL(n + '.webp', folios));
    assert.equal(leaf.toString('ascii', 8, 12), 'WEBP');
  }
});

test('the clothes-sharing illustration follows the revelation about Changnam’s mother', () => {
  const book = fullStories['everlasting-shirt-v1'];
  const paragraphs = fullStoryPages(book.chapters).flatMap(page => page.paragraphs);
  const reveal = paragraphs.findIndex(paragraph => paragraph.includes('눈이 멀으셔서 보지를 못하고 사신답니다'));
  const illustration = book.illustrations.find(art => art.src.includes('shirt-clothes-sharing'));
  assert(illustration);
  const illustrationParagraph = paragraphs.findIndex(paragraph => paragraph.includes(illustration.at));
  assert(reveal >= 0 && illustrationParagraph > reveal);
});

test('all forty chapters have illustrations and every work has a scene clip at its passage', () => {
  let chapters = 0;
  for (const [episode, book] of Object.entries(fullStories)) {
    const pages = fullStoryPages(book.chapters);
    const illustrated = new Set();
    for (const art of book.illustrations) {
      const matches = pages.filter(page => page.paragraphs.some(paragraph => paragraph.includes(art.at)));
      assert.equal(matches.length, 1, art.src);
      illustrated.add(matches[0].chapter);
      assert(art.alt && art.width > 0 && art.height > 0, art.src);
      assert(existsSync(new URL('../dist/' + art.src, import.meta.url)), art.src);
      if (art.motion) assert(existsSync(new URL('../dist/' + art.motion, import.meta.url)), art.motion);
    }
    assert.equal(illustrated.size, book.chapters.length, episode);
    assert(book.illustrations.some(art => art.motion), episode);
    chapters += illustrated.size;
  }
  assert.equal(chapters, 40);
});

test('the new interactive openings extend the actor’s view and keep v7 worlds and source pages pinned', () => {
  const extended = 'ensemble-v8';
  for (const [episode, digest] of Object.entries(digests)) {
    const before = ensembleWork(episode, older), after = ensembleWork(episode, extended);
    assert.equal(ensembleDigest(episode, older), digest);
    assert.deepEqual(ensembleReadings(episode, extended), ensembleReadings(episode, older));
    assert.deepEqual(after.scenes, before.scenes);
    assert.deepEqual(after.endings, before.endings);
    for (const [id, node] of Object.entries(after.nodes)) {
      assert.deepEqual(node.choices, before.nodes[id].choices);
      assert.deepEqual(node.partner, before.nodes[id].partner);
      assert.equal(node.private, before.nodes[id].private);
    }
    const world = createEnsembleWorld(episode, ['a', 'b'], extended);
    const oldWorld = createEnsembleWorld(episode, ['a', 'b'], older);
    assert(validEnsembleWorld(JSON.parse(JSON.stringify(oldWorld))));
    const seat = after.nodes[after.start].actor;
    const actor = world.members[seat], other = world.members[1 - seat];
    assert(ensembleWorldView(world, actor).text.length > ensembleWorldView(oldWorld, actor).text.length);
    assert.equal(ensembleWorldView(world, other).text, ensembleWorldView(oldWorld, other).text);
  }
});
