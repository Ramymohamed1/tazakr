/**
 * Prayer-time math for a chosen city.
 * Pure functions: no DOM, no storage, no network, no framework. Give it a date
 * and a place, get absolute Date instants back.
 *
 * Method: standard solar position (declination + equation of time) with the
 * Egyptian General Authority of Survey angles (Fajr 19.5, Isha 17.5) and the
 * Shafi'i shadow factor for Asr. Times are instants, so daylight-saving changes
 * are handled by the clock, not by hand.
 */

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;
const sin = (x) => Math.sin(x * D2R);
const cos = (x) => Math.cos(x * D2R);
const tan = (x) => Math.tan(x * D2R);
const asin = (x) => Math.asin(Math.max(-1, Math.min(1, x))) * R2D;
const acos = (x) => Math.acos(Math.max(-1, Math.min(1, x))) * R2D;
const atan2 = (y, x) => Math.atan2(y, x) * R2D;

export const METHOD = {
  name: 'الهيئة المصرية العامة للمساحة',
  fajrAngle: 19.5,
  ishaAngle: 17.5,
  asrShadow: 1,
};

export const PRAYER_KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const PRAYER_LABELS = {
  fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء',
};

export function julianDay(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
}

/** Sun declination (degrees) and equation of time (hours) at a Julian day. */
export function sunPosition(jd) {
  const d = jd - 2451545.0;
  const g = (357.529 + 0.98560028 * d) % 360;
  const q = (280.459 + 0.98564736 * d) % 360;
  const L = (q + 1.915 * sin(g) + 0.020 * sin(2 * g)) % 360;
  const e = 23.439 - 0.00000036 * d;
  const ra = ((atan2(cos(e) * sin(L), cos(L)) / 15) % 24 + 24) % 24;
  let eqt = q / 15 - ra;
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;
  return { declination: asin(sin(e) * sin(L)), equation: eqt };
}

function hourAngle(angle, declination, lat) {
  const c = (-sin(angle) - sin(declination) * sin(lat)) / (cos(declination) * cos(lat));
  if (c > 1 || c < -1) return null; // the sun never reaches this angle today
  return acos(c) / 15;
}

/**
 * Prayer times for a calendar date at a location.
 * @param {{y:number,m:number,d:number}} date calendar date at the location
 * @param {{lat:number,lon:number}} loc
 * @returns {{fajr:Date,sunrise:Date,dhuhr:Date,asr:Date,maghrib:Date,isha:Date}} instants
 */
export function prayerTimes(date, loc) {
  if (!loc || typeof loc.lat !== 'number' || typeof loc.lon !== 'number') {
    throw new Error('prayerTimes needs a location with lat/lon');
  }
  const { lat, lon } = loc;
  const { fajrAngle, ishaAngle, asrShadow } = METHOD;
  const jd0 = julianDay(date.y, date.m, date.d);

  const noonAt = (jd) => 12 - sunPosition(jd).equation - lon / 15;

  let noon = 12;
  for (let i = 0; i < 3; i++) noon = noonAt(jd0 + noon / 24);

  const angleTime = (angle, ccw) => {
    let t = noon;
    for (let i = 0; i < 3; i++) {
      const jd = jd0 + t / 24;
      const { declination, equation } = sunPosition(jd);
      const n = 12 - equation - lon / 15;
      const ha = hourAngle(angle, declination, lat);
      if (ha === null) return null;
      t = n + (ccw ? -ha : ha);
    }
    return t;
  };

  const asrTime = () => {
    let t = noon;
    for (let i = 0; i < 3; i++) {
      const jd = jd0 + t / 24;
      const { declination, equation } = sunPosition(jd);
      const n = 12 - equation - lon / 15;
      const angle = -atan2(1, asrShadow + tan(Math.abs(lat - declination)));
      const ha = hourAngle(angle, declination, lat);
      if (ha === null) return null;
      t = n + ha;
    }
    return t;
  };

  const base = Date.UTC(date.y, date.m - 1, date.d, 0, 0, 0, 0);
  const at = (hours) => (hours === null ? null : new Date(base + Math.round(hours * 3600000)));

  return {
    fajr: at(angleTime(fajrAngle, true)),
    sunrise: at(angleTime(0.833, true)),
    dhuhr: at(noon),
    asr: at(asrTime()),
    maghrib: at(angleTime(0.833, false)),
    isha: at(angleTime(ishaAngle, false)),
  };
}

/** Calendar date in a given IANA timezone. */
export function zonedDateParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return { y: get('year'), m: get('month'), d: get('day') };
}

/** The two adhkar moments for a day: morning at Fajr, evening at Asr, plus offsets. */
export function adhkarMoments(date, settings = {}, loc) {
  const times = prayerTimes(date, loc);
  const m = (settings.morningOffset ?? 0) * 60000;
  const e = (settings.eveningOffset ?? 0) * 60000;
  return {
    morning: times.fajr ? new Date(times.fajr.getTime() + m) : null,
    evening: times.asr ? new Date(times.asr.getTime() + e) : null,
  };
}

/** Which adhkar moment comes next, and when. */
export function nextAdhkar(now, settings, loc) {
  const today = zonedDateParts(now, loc.t);
  const moments = adhkarMoments(today, settings, loc);
  if (moments.morning && now < moments.morning) return { kind: 'morning', at: moments.morning, day: today };
  if (moments.evening && now < moments.evening) return { kind: 'evening', at: moments.evening, day: today };
  const tomorrow = zonedDateParts(new Date(now.getTime() + 86400000), loc.t);
  const t = adhkarMoments(tomorrow, settings, loc);
  return { kind: 'morning', at: t.morning, day: tomorrow };
}

/** Next prayer strictly after `now`. */
export function nextPrayer(now, loc) {
  const today = prayerTimes(zonedDateParts(now, loc.t), loc);
  for (const key of PRAYER_KEYS) {
    if (today[key] && today[key] > now) return { key, at: today[key] };
  }
  const tomorrow = prayerTimes(zonedDateParts(new Date(now.getTime() + 86400000), loc.t), loc);
  return { key: 'fajr', at: tomorrow.fajr };
}
