import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getMoon, moonAngle, phaseIndex } from '../src/moon.js';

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

test('matches known phase times to within 0.15 degrees (about 20 minutes)', () => {
  for (const [iso, expected] of KNOWN) {
    const angle = moonAngle(new Date(iso));
    const error = Math.abs(((angle - expected + 540) % 360) - 180);
    assert.ok(error < 0.15, `${iso}: expected ${expected}, got ${angle}`);
  }
});

const phaseOn = (iso, tz) => getMoon(new Date(iso), tz).phase.label;

test('main phases are named only when the day contains them', () => {
  assert.equal(phaseIndex(80, 89), 1);
  assert.equal(phaseIndex(85, 97), 2);
  assert.equal(phaseIndex(97, 109), 3);
  assert.equal(phaseIndex(170, 182), 4);
  assert.equal(phaseIndex(265, 277), 6);
  assert.equal(phaseIndex(277, 289), 7);
  assert.equal(phaseIndex(355, 7), 0);
  assert.equal(phaseIndex(7, 19), 1);
});

test('last quarter of December 30, 2026 lasts one local day', () => {
  const tz = 'America/Los_Angeles'; // exact moment: 10:59 AM
  assert.equal(phaseOn('2026-12-30T07:59:00Z', tz), 'Waning Gibbous');
  assert.equal(phaseOn('2026-12-30T08:00:00Z', tz), 'Last Quarter');
  assert.equal(phaseOn('2026-12-31T07:59:00Z', tz), 'Last Quarter');
  assert.equal(phaseOn('2026-12-31T08:00:00Z', tz), 'Waning Crescent');
  assert.equal(phaseOn('2027-01-01T05:00:00Z', tz), 'Waning Crescent');
});

test('the day of a main phase depends on the time zone', () => {
  // Full moon at 2025-04-13 00:22 UTC, which is still April 12 in Los Angeles.
  assert.equal(phaseOn('2025-04-12T20:00:00Z', 'America/Los_Angeles'), 'Full Moon');
  assert.equal(phaseOn('2025-04-12T20:00:00Z', 'UTC'), 'Waxing Gibbous');
});
