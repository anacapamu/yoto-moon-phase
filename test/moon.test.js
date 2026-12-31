import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPhase } from '../src/helpers.js';
import { moonAngle, phaseIndex } from '../src/moon.js';

// Exact phase times (UTC), generated with the astronomy-engine library.
const KNOWN = [
  ['2024-04-02T03:15:19Z', 270],
  ['2024-04-08T18:21:25Z', 0],
  ['2024-04-15T19:13:46Z', 90],
  ['2024-04-23T23:49:38Z', 180],
  ['2025-04-05T02:15:16Z', 90],
  ['2025-04-13T00:22:56Z', 180],
  ['2025-04-21T01:36:07Z', 270],
  ['2025-04-27T19:31:43Z', 0],
  ['2027-04-06T23:51:45Z', 0],
  ['2027-04-13T22:57:13Z', 90],
  ['2027-04-20T22:27:45Z', 180],
  ['2027-04-28T20:18:33Z', 270],
  ['2030-04-02T22:03:12Z', 0],
  ['2030-04-11T02:57:32Z', 90],
  ['2030-04-18T03:20:30Z', 180],
  ['2030-04-24T18:39:32Z', 270],
];

const request = (query = '', timezone) => ({
  url: `https://example.com/moon${query}`,
  cf: { timezone },
});

test('matches known phase times to within 0.15 degrees (about 20 minutes)', () => {
  for (const [iso, expected] of KNOWN) {
    const angle = moonAngle(new Date(iso));
    const error = Math.abs(((angle - expected + 540) % 360) - 180);
    assert.ok(error < 0.15, `${iso}: expected ${expected}, got ${angle}`);
  }
});

test('each phase covers 45 degrees, and new moon wraps around', () => {
  assert.equal(phaseIndex(22.4), 0);
  assert.equal(phaseIndex(22.6), 1);
  assert.equal(phaseIndex(180), 4);
  assert.equal(phaseIndex(337.4), 7);
  assert.equal(phaseIndex(337.6), 0);
});

test('time zone changes the local date but not the phase', () => {
  const now = new Date('2025-04-13T00:22:56Z');
  const la = getPhase(request('?tz=America/Los_Angeles'), now);
  const auckland = getPhase(request('?tz=Pacific/Auckland'), now);
  assert.equal(la.phase.key, 'full');
  assert.equal(auckland.phase.key, 'full');
  assert.equal(la.ageDays, auckland.ageDays);
  assert.equal(la.localDate, '2025-04-12');
  assert.equal(la.localTime, '17:22:56');
  assert.equal(auckland.localDate, '2025-04-13');
});

test('an invalid time zone falls back instead of throwing', () => {
  assert.equal(getPhase(request('?tz=bogus', 'Asia/Tokyo')).tz, 'Asia/Tokyo');
  assert.equal(getPhase(request('?tz=bogus')).tz, 'UTC');
});
