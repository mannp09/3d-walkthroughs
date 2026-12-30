import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FILMS = readdirSync(ROOT).filter((name) => existsSync(join(ROOT, name, 'film.js')));
const read = (...path) => readFileSync(join(ROOT, ...path), 'utf8');
const pages = [['index.html', ROOT], ...FILMS.map((film) => [join(film, 'index.html'), join(ROOT, film)])];

test('the gallery lists every walkthrough, and nothing else', () => {
  const listed = [...read('index.html').matchAll(/class="card" href="([^"]+)\/"/g)].map((m) => m[1]);
  assert.deepEqual([...listed].sort(), [...FILMS].sort());
  assert.equal(listed.length, 6);
});

test('every file a page asks for is there', () => {
  for (const [page, folder] of pages) {
    for (const [, path] of read(page).matchAll(/(?:src|href)="([^"#]+)"/g)) {
      if (/^https?:/.test(path)) continue;
      const file = resolve(folder, path);
      assert.ok(existsSync(statSync(file, { throwIfNoEntry: false })?.isDirectory() ? join(file, 'index.html') : file), `${page} asks for ${path}`);
    }
  }
  for (const film of FILMS) for (const file of ['clip.mp4', 'still.webp', 'preview.jpg', 'voice.mp3']) assert.ok(existsSync(join(ROOT, film, file)), `${film}/${file}`);
});

test('every import leads to a file in this repo', () => {
  for (const folder of ['shared', ...FILMS]) {
    for (const file of readdirSync(join(ROOT, folder)).filter((name) => name.endsWith('.js') && name !== 'words.js')) {
      for (const [, path] of read(folder, file).matchAll(/(?:from\s*|import\()['"]([^'"]+)['"]/g)) {
        assert.ok(path.startsWith('.') && existsSync(resolve(ROOT, folder, path)), `${folder}/${file} imports ${path}`);
      }
    }
  }
});

test('nothing is loaded from another site', () => {
  for (const [page] of pages) {
    const html = read(page);
    assert.match(html, /Content-Security-Policy" content="default-src 'none'/);
    assert.doesNotMatch(html, /<(?:script|img|audio|video)[^>]+src="https?:/);
    assert.doesNotMatch(html, /<link[^>]+href="https?:/);
  }
});

for (const film of FILMS) {
  test(`${film}: the words on screen follow the voice`, async () => {
    const { WORDS, LINES } = await import(pathToFileURL(join(ROOT, film, 'words.js')));
    for (let i = 0; i < WORDS.length; i++) {
      const [word, start, end] = WORDS[i];
      assert.ok(word && end >= start, `${word} ends before it starts`);
      if (i) assert.ok(start >= WORDS[i - 1][1], `${word} comes before the word ahead of it`);
    }
    if (LINES) {
      assert.equal(LINES[0], 0);
      LINES.forEach((at, i) => assert.ok(at < WORDS.length && (!i || at > LINES[i - 1])));
    }
    const [minutes, seconds] = new RegExp(`href="${film}/".*?<span>(\\d):(\\d\\d)</span>`).exec(read('index.html')).slice(1).map(Number);
    const over = minutes * 60 + seconds - WORDS.at(-1)[2];
    assert.ok(over > 0 && over < 6, `the gallery's length is ${over} seconds past the last word`);
  });
}
