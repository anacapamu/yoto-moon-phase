import { PHASES } from './phases.js';
import { localDayBounds } from './timezone.js';

// Moon phase from the Sun-Moon angle, using the largest terms of the series in
// Jean Meeus, "Astronomical Algorithms" (chapters 25 and 47). Good to about 0.1 degrees.

const DAY_MS = 86400000;
const J2000_MS = Date.UTC(2000, 0, 1, 12);
const DAYS_PER_CENTURY = 36525;
const SYNODIC_DAYS = 29.530588853; // average length of a lunar cycle

const sin = (degrees) => Math.sin((degrees * Math.PI) / 180);
const normalize = (degrees) => ((degrees % 360) + 360) % 360;

// How far the Moon is ahead of the Sun, in degrees:
// 0 = new, 90 = first quarter, 180 = full, 270 = last quarter.
export function moonAngle(date) {
  const T = (date.getTime() - J2000_MS) / DAY_MS / DAYS_PER_CENTURY;

  const D = 297.8501921 + 445267.1114034 * T; // average Sun-Moon angle
  const M = 357.5291092 + 35999.0502909 * T; // Sun's position in its orbit
  const Mm = 134.9633964 + 477198.8675055 * T; // Moon's position in its orbit
  const F = 93.272095 + 483202.0175233 * T; // Moon's distance from its node

  // Corrections because the orbits are ellipses, not circles.
  const moon =
    6.288774 * sin(Mm) +
    1.274027 * sin(2 * D - Mm) +
    0.658314 * sin(2 * D) +
    0.213618 * sin(2 * Mm) -
    0.185116 * sin(M) -
    0.114332 * sin(2 * F) +
    0.058793 * sin(2 * D - 2 * Mm) +
    0.057066 * sin(2 * D - M - Mm) +
    0.053322 * sin(2 * D + Mm) +
    0.045758 * sin(2 * D - M) -
    0.040923 * sin(M - Mm) -
    0.03472 * sin(D) -
    0.030383 * sin(M + Mm);
  const sun = 1.914602 * sin(M) + 0.019993 * sin(2 * M);

  return normalize(D + moon - sun);
}

// Index into PHASES (0 = new ... 7 = waning crescent) for a day that starts and ends at
// these angles. New, first quarter, full and last quarter are named only on the day they
// happen. Every other day is a crescent or gibbous.
export function phaseIndex(startAngle, endAngle) {
  const startQuarter = Math.floor(startAngle / 90);
  const endQuarter = Math.floor(endAngle / 90);
  return startQuarter === endQuarter ? startQuarter * 2 + 1 : endQuarter * 2;
}

// Approximate days since the last new moon.
export function moonAgeDays(angle) {
  return (angle / 360) * SYNODIC_DAYS;
}

// The phase for the calendar day that contains this moment in the given time zone.
export function getMoon(date, tz) {
  const { start, end } = localDayBounds(date, tz);
  const index = phaseIndex(moonAngle(start), moonAngle(end));
  return {
    index,
    phase: PHASES[index],
    ageDays: +moonAgeDays(moonAngle(date)).toFixed(2),
  };
}
