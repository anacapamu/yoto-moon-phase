import { PHASES } from './constants.js';
import { moonAgeDays, moonAngle, phaseIndex } from './moon.js';

function validTimeZone(tz) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function getTimeZone(req) {
  const requested = new URL(req.url).searchParams.get('tz');
  return [requested, req.cf?.timezone].find((tz) => tz && validTimeZone(tz)) || 'UTC';
}

function formatLocal(date, tz) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const v = (type) => parts.find((p) => p.type === type).value;
  return {
    localDate: `${v('year')}-${v('month')}-${v('day')}`,
    localTime: `${v('hour')}:${v('minute')}:${v('second')}`,
  };
}

// The phase depends only on the moment in time, never on the time zone.
// The time zone is used just to display the local date and time.
export function getPhase(req, now = new Date()) {
  const tz = getTimeZone(req);
  const angle = moonAngle(now);
  const idx = phaseIndex(angle);
  return {
    phase: PHASES[idx],
    idx,
    tz,
    ...formatLocal(now, tz),
    ageDays: +moonAgeDays(angle).toFixed(2),
  };
}
