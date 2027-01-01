import { getMoon } from './moon.js';
import { formatLocal, getTimeZone } from './timezone.js';

const text = (body, status = 200) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

// Send a hosted file on to the player. Range requests are passed along so that
// seeking and resuming work.
async function proxyFile(req, url, { contentType, cacheControl, cf }) {
  const range = req.headers.get('Range');
  const upstream = await fetch(url, { headers: range ? { Range: range } : {}, cf });
  if (!upstream.ok && upstream.status !== 416) {
    console.error(`Upstream ${upstream.status}: ${url}`);
    return text('Upstream error.', 502);
  }

  const headers = new Headers({
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    'Accept-Ranges': 'bytes',
  });
  const contentRange = upstream.headers.get('Content-Range');
  if (contentRange) headers.set('Content-Range', contentRange);
  return new Response(await upstream.arrayBuffer(), { status: upstream.status, headers });
}

function debug(req) {
  const now = new Date();
  const timezone = getTimeZone(req);
  const { phase, index, ageDays } = getMoon(now, timezone);
  const body = {
    utc: now.toISOString(),
    timezone,
    ...formatLocal(now, timezone),
    ageDays,
    phaseIndex: index,
    phaseName: phase.label,
    icon: phase.icon.url,
    audio: phase.audio.url,
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/json' },
  });
}

function moonAudio(req) {
  const { phase } = getMoon(new Date(), getTimeZone(req));
  console.log(`Phase: ${phase.label}`);
  return proxyFile(req, phase.audio.url, {
    contentType: 'audio/mpeg',
    cacheControl: 'no-store',
  });
}

function moonIcon(req) {
  return proxyFile(req, getMoon(new Date(), getTimeZone(req)).phase.icon.url, {
    contentType: 'image/png',
    cacheControl: 'public, max-age=3600',
    cf: { cacheTtl: 3600 },
  });
}

const ROUTES = {
  '/': () =>
    text('Try /moon for audio, /moon/icon.png for icon, /debug for text, /health for status.'),
  '/health': () => text('Healthy.'),
  '/debug': debug,
  '/moon': moonAudio,
  '/moon/icon.png': moonIcon,
};

export default {
  async fetch(req) {
    const { pathname } = new URL(req.url);
    const route = Object.hasOwn(ROUTES, pathname) ? ROUTES[pathname] : null;
    return route ? route(req) : text('Not found.', 404);
  },
};
