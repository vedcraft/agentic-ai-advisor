import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finishAnswer, safeLength } from '../src/services/answer-stream.ts';

const pages = new Map([['https://a.io/p', 'Page']]);

test('holds a possible Sources heading and streams everything else', () => {
  assert.equal(safeLength('Our data sources: many'), 22);
  assert.equal(safeLength('Answer\nSou'), 7);
  assert.equal(safeLength('Answer\n**Sources**\n- A'), 6);
});

test('lists each source once', () => {
  const replaced = finishAnswer('\n**Sources**\n- A (a.io)', pages);
  assert.equal(replaced.match(/Sources/g)?.length, 1);
  assert.match(replaced, /https:\/\/a\.io\/p/);
  const written = '\n## Sources\n- Page: https://a.io/p';
  assert.equal(finishAnswer(written, pages), written);
  assert.equal(finishAnswer('', new Map()), '');
});
