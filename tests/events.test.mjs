import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { timeRemaining } from '../src/events.js';

const events = JSON.parse(await readFile(new URL('../data/events.json', import.meta.url), 'utf8'));

test('scheduled events have localized text, explicit time zones, and valid artwork', async () => {
  const ids = new Set(events.map(event => event.id));
  assert.equal(ids.size, events.length);
  for (const { startsAt, title, description, image } of events) {
    assert.match(startsAt, /(?:[+-]\d{2}:\d{2}|Z)$/);
    assert.ok(Number.isFinite(Date.parse(startsAt)));
    assert.ok(title.cs && title.en && description.cs && description.en);
    if (image) {
      assert.match(image, /^events\/[\w.-]+\.webp$/);
      assert.ok((await readFile(new URL('../public/' + image, import.meta.url))).length > 0);
    }
  }
  assert.equal(Date.parse(events.find(event => event.id === 'nether-opening').startsAt), Date.parse('2026-12-05T11:00:00Z'));
});

test('the countdown uses elapsed wall time and never becomes negative', () => {
  const startsAt = '2026-12-05T12:00:00+01:00';
  assert.deepEqual(timeRemaining(startsAt, Date.parse('2026-12-04T09:57:57.999Z')), { days: 1, hours: 1, minutes: 2, seconds: 3 });
  assert.deepEqual(timeRemaining(startsAt, Date.parse(startsAt) - 1), { days: 0, hours: 0, minutes: 0, seconds: 1 });
  assert.deepEqual(timeRemaining(startsAt, Date.parse(startsAt) + 1), { days: 0, hours: 0, minutes: 0, seconds: 0 });
});
