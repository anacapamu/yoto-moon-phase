import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import worker from '../src/index.js';
import { PHASES } from '../src/phases.js';
import { formatLocal, getTimeZone, localDayBounds } from '../src/timezone.js';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const get = (path, headers) => worker.fetch(new Request(`https://example.com${path}`, { headers }));

test('asset URLs are the expected files', () => {
  const files = PHASES.map(({ icon, audio }) =>
    [icon.url, audio.url].map((url) => url.split('/').pop())
  );
  assert.deepEqual(files, [
    ['new_moon_symbol.png', 'new-moon.mp3'],
    ['waxing_crescent_moon_symbol.png', 'waxing-crescent.mp3'],
    ['first_quarter_moon_symbol.png', 'first-quarter.mp3'],
    ['waxing_gibbous_moon_symbol.png', 'waxing-gibbous.mp3'],
    ['full_moon_symbol.png', 'full-moon.mp3'],
    ['waning_gibbous_moon_symbol.png', 'waning-gibbous.mp3'],
    ['last_quarter_moon_symbol.png', 'third-quarter.mp3'],
    ['waning_crescent_moon_symbol.png', 'waning-crescent.mp3'],
  ]);
});

test('/moon returns the whole file', async () => {
  globalThis.fetch = async () => new Response('audio');
  const res = await get('/moon');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Content-Type'), 'audio/mpeg');
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
  assert.equal(await res.text(), 'audio');
});

test('/moon passes range requests through', async () => {
  globalThis.fetch = async (url, { headers }) => {
    assert.equal(headers.Range, 'bytes=0-1');
    return new Response('au', { status: 206, headers: { 'Content-Range': 'bytes 0-1/5' } });
  };
  const res = await get('/moon', { Range: 'bytes=0-1' });
  assert.equal(res.status, 206);
  assert.equal(res.headers.get('Content-Range'), 'bytes 0-1/5');
});

test('a missing file is a 502', async () => {
  globalThis.fetch = async () => new Response('', { status: 404 });
  assert.equal((await get('/moon')).status, 502);
  assert.equal((await get('/moon/icon.png')).status, 502);
});

test('other routes', async () => {
  assert.equal((await get('/')).status, 200);
  assert.equal((await get('/health')).status, 200);
  assert.equal((await get('/nope')).status, 404);
  const debug = await (await get('/debug?tz=Asia/Tokyo')).json();
  assert.equal(debug.timezone, 'Asia/Tokyo');
  assert.equal(debug.phaseName, PHASES[debug.phaseIndex].label);
});

test('time zone: uses ?tz, then the detected one, then UTC', () => {
  const zone = (query, timezone) =>
    getTimeZone({ url: `https://example.com/${query}`, cf: { timezone } });
  assert.equal(zone('?tz=Europe/Paris', 'Asia/Tokyo'), 'Europe/Paris');
  assert.equal(zone('?tz=bogus', 'Asia/Tokyo'), 'Asia/Tokyo');
  assert.equal(zone('?tz=bogus'), 'UTC');
});

test('local date and time', () => {
  const date = new Date('2025-04-13T07:05:09Z');
  assert.deepEqual(formatLocal(date, 'America/Los_Angeles'), {
    localDate: '2025-04-13',
    localTime: '00:05:09',
  });
});

test('local days are the right length when the clocks change', () => {
  const hours = (iso) => {
    const { start, end } = localDayBounds(new Date(iso), 'America/Los_Angeles');
    return (end - start) / 3600000;
  };
  assert.equal(hours('2026-03-08T20:00:00Z'), 23);
  assert.equal(hours('2026-11-01T20:00:00Z'), 25);
  assert.equal(hours('2026-12-31T20:00:00Z'), 24);
});
