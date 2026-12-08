import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseHTML } from 'linkedom';
import { offsetIn } from './text.ts';

test('offsetIn ignores superscript code labels (data-skip) so selections stay on real text', () => {
  const { document } = parseHTML('<!doctype html><html><body></body></html>');
  const p = document.createElement('p');
  p.setAttribute('data-pidx', '0');
  // "Hello world" with a label inserted after "Hello" — same shape as Paragraph tags.
  p.innerHTML = 'Hello<sup data-skip contenteditable="false" class="hl-tags"><button type="button" class="hl-tag">code-a</button></sup> world';
  document.body.appendChild(p);

  const texts = [];
  const walker = document.createTreeWalker(p, 4 /* NodeFilter.SHOW_TEXT */);
  let n: Node | null;
  while ((n = walker.nextNode())) texts.push(n);
  assert.ok(texts.length >= 2);

  const hello = texts[0];
  assert.equal(hello.nodeValue, 'Hello');
  // Caret after "Hello" in the first text node must be offset 5, not past the label.
  assert.equal(offsetIn(p as unknown as HTMLElement, hello, 5), 5);

  const world = texts.find(t => (t.nodeValue || '').includes('world'));
  assert.ok(world);
  const idxInWorld = (world!.nodeValue || '').indexOf('world');
  assert.equal(offsetIn(p as unknown as HTMLElement, world!, idxInWorld), 6); // "Hello " → 6
  assert.equal(offsetIn(p as unknown as HTMLElement, world!, idxInWorld + 5), 11); // full "Hello world"
});

test('offsetIn still works when no labels are present', () => {
  const { document } = parseHTML('<!doctype html><html><body></body></html>');
  const p = document.createElement('p');
  p.textContent = 'Second paragraph phrase';
  document.body.appendChild(p);
  const text = p.firstChild!;
  assert.equal(offsetIn(p as unknown as HTMLElement, text, 7), 7);
  assert.equal(offsetIn(p as unknown as HTMLElement, text, 16), 16);
});
