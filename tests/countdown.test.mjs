import test from 'node:test';
import assert from 'node:assert/strict';
import { launchState, remainingSeconds, updateDelay } from '../src/countdown.ts';
import { site } from '../src/config.ts';
import { copy } from '../src/locales.ts';

const target = Date.parse(site.launch);
const second = 1000;
const minute = 60 * second;
const hour = 60 * minute;
const day = 24 * hour;

test('the configured time is exactly midnight in Prague', () => {
  assert.equal(new Date(target).toISOString(), '2026-11-28T23:00:00.000Z');
  const format = new Intl.DateTimeFormat('cs-CZ', {
    timeZone: site.timezone, year: 'numeric', month: 'numeric', day: 'numeric',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const parts = Object.fromEntries(format.formatToParts(target).map(({ type, value }) => [type, value]));
  assert.equal(parts.year, '2026');
  assert.equal(parts.month, '11');
  assert.equal(parts.day, '29');
  assert.equal(parts.hour, '00');
  assert.equal(parts.minute, '00');
});

test('the four units retain all remaining days across calendar months', () => {
  const now = target - 100 * day - 7 * hour - 4 * minute - 3 * second;
  assert.deepEqual(launchState(target, now), { online: false, units: [100, 7, 4, 3] });
  assert.deepEqual(launchState(target, target - 7 * hour).units, [0, 7, 0, 0]);
});

test('the last fractional second stays visible until the exact instant', () => {
  assert.deepEqual(launchState(target, target - 1), { online: false, units: [0, 0, 0, 1] });
  assert.deepEqual(launchState(target, target), { online: true, units: [0, 0, 0, 0] });
  assert.equal(launchState(target, target + day).online, true);
});

test('the seconds-only phase starts when the display leaves 01:00', () => {
  assert.equal(remainingSeconds(target, target - 59_001), 60);
  assert.equal(remainingSeconds(target, target - 59_000), 59);
  assert.equal(remainingSeconds(target, target + 1), 0);
});

test('skipping hours recomputes the display directly from wall-clock time', () => {
  assert.deepEqual(launchState(target, target - day).units, [1, 0, 0, 0]);
  assert.deepEqual(launchState(target, target - minute - 500).units, [0, 0, 1, 1]);
  assert.equal(updateDelay(target, target - minute - 500), 500);
  assert.equal(updateDelay(target, target - second), second);
  assert.equal(updateDelay(target, target), 0);
});

test('both translations contain the same interface keys and the address has no port', () => {
  assert.deepEqual(Object.keys(copy.cs), Object.keys(copy.en));
  assert.equal(site.address, 'approaching-practically.tun.ply.gg');
});
