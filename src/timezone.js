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
