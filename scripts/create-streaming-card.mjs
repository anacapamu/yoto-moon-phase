// Creates the Moon Phases card, or overwrites an existing one when YOTO_CARD_ID is set.
// Usage: see "Deploy to Yoto" in README.md

import { audioUrl, iconUrl } from '../src/assets.js';
import { optionalEnv, requireAccessToken, requireEnv, yotoApi } from './lib/yoto.js';

const token = requireAccessToken();
const workerBase = requireEnv(
  'WORKER_BASE',
  'e.g. https://your-worker.subdomain.workers.dev'
).replace(/\/+$/, '');
const cardId = optionalEnv('YOTO_CARD_ID');
// Updating replaces the whole card, so leaving out the cover could remove it.
const mediaUrl = cardId
  ? requireEnv('MEDIA_URL', 'needed when updating, to keep the cover')
  : optionalEnv('MEDIA_URL');

const description = `Learn About Moon Phases
Explore how the moon changes shape in our sky and try a simple hands-on demo at home.

Tracks
1) Moon Tonight — Dynamic audio with a matching pixel icon for tonight's phase.
2) Intro to Moon Phases — A quick intro on why the Moon doesn't actually glow.
3) Create Moon Phases at Home - Recreate all 8 moon phases at home using a lamp (Sun), a ball (Moon), and you (Earth), with step-by-step instructions.

Features:
- No AI voices`;

const moonIcon = `${workerBase}/moon/icon.png`;

const streamTrack = (key, title, trackUrl, icon) => ({
  key,
  type: 'stream',
  format: 'mp3',
  title,
  trackUrl,
  display: { iconUrl16x16: icon },
});

const card = {
  ...(cardId && { cardId }),
  title: 'Moon Phases',
  content: {
    chapters: [
      {
        key: '01',
        title: 'Learn About Moon Phases',
        tracks: [
          streamTrack('01', 'Moon Tonight', `${workerBase}/moon`, moonIcon),
          streamTrack(
            '02',
            'Intro to Moon Phases',
            audioUrl('intro-to-moon-phases'),
            iconUrl('crescent_moon')
          ),
          streamTrack(
            '03',
            'Create Moon Phases at Home',
            audioUrl('moon-phase-lab'),
            iconUrl('full_moon_with_face')
          ),
        ],
        display: { iconUrl16x16: moonIcon },
      },
    ],
  },
  metadata: {
    description,
    cover: { imageL: mediaUrl },
  },
};

// Quick read to confirm the token works before changing anything
await yotoApi('/content/mine', { token, action: 'Token check' });

const result = await yotoApi('/content', {
  token,
  action: cardId ? 'Update' : 'Create',
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(card),
});

console.log(cardId ? 'Updated streaming playlist:' : 'Created streaming playlist:');
console.log(typeof result === 'string' ? result : JSON.stringify(result, null, 2));
