import { audioUrl, iconUrl } from './assets.js';

const definePhase = (key, label, audio = key) => ({
  key,
  label,
  icon: { url: iconUrl(`${key.replaceAll('-', '_')}_moon_symbol`) },
  audio: { url: audioUrl(audio) },
});

// In order through the lunar cycle, 45 degrees apart. See phaseIndex() in moon.js.
export const PHASES = [
  definePhase('new', 'New Moon', 'new-moon'),
  definePhase('waxing-crescent', 'Waxing Crescent'),
  definePhase('first-quarter', 'First Quarter'),
  definePhase('waxing-gibbous', 'Waxing Gibbous'),
  definePhase('full', 'Full Moon', 'full-moon'),
  definePhase('waning-gibbous', 'Waning Gibbous'),
  definePhase('last-quarter', 'Last Quarter', 'third-quarter'),
  definePhase('waning-crescent', 'Waning Crescent'),
];
