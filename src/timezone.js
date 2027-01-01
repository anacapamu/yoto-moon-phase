const DAY_MS = 86400000;

function isValid(tz) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

// ?tz= first, then the location Cloudflare detected, then UTC.
export function getTimeZone(req) {
  const requested = new URL(req.url).searchParams.get('tz');
  return [requested, req.cf?.timezone].find((tz) => tz && isValid(tz)) || 'UTC';
}

export function formatLocal(date, tz) {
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

// The moment when a calendar day (UTC midnight of that date, in ms) begins in a time zone.
function startOfDay(utcMidnight, tz) {
  let start = utcMidnight;
  // The second pass corrects for a clock change between the first guess and midnight.
  for (let i = 0; i < 2; i++) {
    const { localDate, localTime } = formatLocal(new Date(start), tz);
    const offset = Date.parse(`${localDate}T${localTime}Z`) - start;
    start = utcMidnight - offset;
  }
  return new Date(start);
}

// Midnight to midnight for the local calendar day that contains this moment.
export function localDayBounds(date, tz) {
  const utcMidnight = Date.parse(formatLocal(date, tz).localDate);
  return { start: startOfDay(utcMidnight, tz), end: startOfDay(utcMidnight + DAY_MS, tz) };
}
