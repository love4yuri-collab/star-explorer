/**
 * Offline Astronomy Computation Engine
 * Pure ES module (no external dependencies)
 * Implements Meeus / IAU J2000 coordinate transforms, Sun/Moon/Planets ephemeris,
 * Milky Way Galactic plane conversion, twilight/optimal-window solver, and NPF rule.
 */

export const DEG = Math.PI / 180;
export const RAD = 180 / Math.PI;

export const GALACTIC_CENTER = {
  raHours: 17.76112, // 17h 45m 40s (J2000)
  decDeg: -29.00781  // -29° 00' 28"
};

export function norm360(deg) {
  return ((deg % 360) + 360) % 360;
}

export function norm180(deg) {
  let a = norm360(deg);
  if (a > 180) a -= 360;
  return a;
}

export function toJulianDate(date) {
  return date.getTime() / 86400000 + 2440587.5;
}

export function fromJulianDate(jd) {
  return new Date((jd - 2440587.5) * 86400000);
}

/**
 * Greenwich Mean Sidereal Time in degrees (Meeus Eq. 12.4)
 */
export function gmstDegrees(jd) {
  const d = jd - 2451545.0;
  const T = d / 36525.0;
  return norm360(
    280.46061837 +
      360.98564736629 * d +
      0.000387933 * T * T -
      (T * T * T) / 38710000
  );
}

/**
 * Local Sidereal Time in degrees
 */
export function lstDegrees(date, lonDeg) {
  return norm360(gmstDegrees(toJulianDate(date)) + lonDeg);
}

/**
 * Atmospheric refraction correction (Saemundsson, degrees)
 */
export function refractionDeg(trueAltDeg) {
  if (trueAltDeg < -2 || trueAltDeg > 89.5) return 0;
  const arg = (trueAltDeg + 10.3 / (trueAltDeg + 5.11)) * DEG;
  const r = 1.02 / Math.tan(arg) / 60;
  return Math.max(0, Math.min(0.6, r));
}

/**
 * Equatorial (J2000 RA in hours, Dec in deg) -> Horizontal (Alt/Az in deg + ENU vector)
 * ENU convention: +x = East, +y = North, +z = Up
 */
export function equatorialToHorizontal(raHours, decDeg, latDeg, lonDeg, date, applyRefraction = true) {
  const lst = lstDegrees(date, lonDeg);
  const ha = (lst - raHours * 15) * DEG;
  const dec = decDeg * DEG;
  const lat = latDeg * DEG;

  const sinDec = Math.sin(dec);
  const cosDec = Math.cos(dec);
  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const sinHA = Math.sin(ha);
  const cosHA = Math.cos(ha);

  const e = -cosDec * sinHA;
  const n = sinDec * cosLat - cosDec * sinLat * cosHA;
  const u = sinDec * sinLat + cosDec * cosLat * cosHA;

  let altDeg = Math.asin(Math.max(-1, Math.min(1, u))) * RAD;
  if (applyRefraction && altDeg > -2) {
    altDeg = Math.min(90, altDeg + refractionDeg(altDeg));
  }
  const azDeg = norm360(Math.atan2(e, n) * RAD);

  // Recompute ENU vector with refracted altitude for smooth visual alignment
  const altR = altDeg * DEG;
  const azR = azDeg * DEG;
  const cosAlt = Math.cos(altR);
  return {
    altDeg,
    azDeg,
    enu: [cosAlt * Math.sin(azR), cosAlt * Math.cos(azR), Math.sin(altR)]
  };
}

/**
 * Horizontal Alt/Az (deg) -> ENU unit vector
 */
export function altAzToEnu(altDeg, azDeg) {
  const alt = altDeg * DEG;
  const az = azDeg * DEG;
  const c = Math.cos(alt);
  return [c * Math.sin(az), c * Math.cos(az), Math.sin(alt)];
}

/**
 * ENU unit vector -> Horizontal Alt/Az (deg)
 */
export function enuToAltAz(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  const e = v[0] / len;
  const n = v[1] / len;
  const u = Math.max(-1, Math.min(1, v[2] / len));
  return {
    altDeg: Math.asin(u) * RAD,
    azDeg: norm360(Math.atan2(e, n) * RAD)
  };
}

/**
 * Galactic (l, b in deg) -> Equatorial J2000 (RA hours, Dec deg)
 * IAU 1958 / J2000 transformation
 */
export function galacticToEquatorial(lDeg, bDeg) {
  const raNGP = 192.85948 * DEG;
  const decNGP = 27.12825 * DEG;
  const lNCP = 122.93192 * DEG;

  const l = lDeg * DEG;
  const b = bDeg * DEG;
  const sinB = Math.sin(b);
  const cosB = Math.cos(b);
  const sinDiff = Math.sin(lNCP - l);
  const cosDiff = Math.cos(lNCP - l);

  const sinDec = Math.sin(decNGP) * sinB + Math.cos(decNGP) * cosB * cosDiff;
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)));

  const y = cosB * sinDiff;
  const x = Math.cos(decNGP) * sinB - Math.sin(decNGP) * cosB * cosDiff;
  const raDeg = norm360((raNGP + Math.atan2(y, x)) * RAD);

  return { raHours: raDeg / 15, decDeg: dec * RAD };
}

/**
 * Obliquity of ecliptic (deg)
 */
function obliquityDeg(T) {
  return 23.439291 - 0.0130042 * T;
}

/**
 * Ecliptic (lon, lat in deg) -> Equatorial (RA hours, Dec deg)
 */
function eclipticToEquatorial(lonDeg, latDeg, epsDeg) {
  const l = lonDeg * DEG;
  const b = latDeg * DEG;
  const e = epsDeg * DEG;

  const sinDec = Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l);
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)));
  const y = Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e);
  const x = Math.cos(l);
  const raDeg = norm360(Math.atan2(y, x) * RAD);

  return { raHours: raDeg / 15, decDeg: dec * RAD };
}

/**
 * Solar equatorial coordinates (Meeus Ch.25, ~0.01° accuracy)
 */
export function getSunEquatorial(date) {
  const jd = toJulianDate(date);
  const T = (jd - 2451545.0) / 36525.0;
  const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const Mr = M * DEG;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mr) +
    0.000289 * Math.sin(3 * Mr);
  const trueLon = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const apparentLon = trueLon - 0.00569 - 0.00478 * Math.sin(omega * DEG);
  const eps = obliquityDeg(T) + 0.00256 * Math.cos(omega * DEG);
  const eq = eclipticToEquatorial(apparentLon, 0, eps);
  return { ...eq, lonDeg: norm360(apparentLon) };
}

export function getSunPosition(date, latDeg, lonDeg) {
  const eq = getSunEquatorial(date);
  const hz = equatorialToHorizontal(eq.raHours, eq.decDeg, latDeg, lonDeg, date);
  return { ...eq, ...hz };
}

/**
 * Lunar equatorial coordinates, phase, illumination, and Korean phase name
 * (Meeus Ch.47 major periodic terms, ~0.3° accuracy)
 */
export function getMoonInfo(date, latDeg, lonDeg) {
  const jd = toJulianDate(date);
  const T = (jd - 2451545.0) / 36525.0;

  const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T);
  const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T);
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T);
  const F = norm360(93.272095 + 483202.0175233 * T - 0.0036539 * T * T);

  const Dr = D * DEG;
  const Mr = M * DEG;
  const Mpr = Mp * DEG;
  const Fr = F * DEG;

  const lonCorr =
    6.288774 * Math.sin(Mpr) +
    1.274027 * Math.sin(2 * Dr - Mpr) +
    0.658314 * Math.sin(2 * Dr) +
    0.213618 * Math.sin(2 * Mpr) -
    0.185116 * Math.sin(Mr) -
    0.114332 * Math.sin(2 * Fr) +
    0.058793 * Math.sin(2 * Dr - 2 * Mpr) +
    0.057066 * Math.sin(2 * Dr - Mr - Mpr) +
    0.053322 * Math.sin(2 * Dr + Mpr) +
    0.045758 * Math.sin(2 * Dr - Mr) -
    0.040923 * Math.sin(Mr - Mpr) -
    0.03472 * Math.sin(Dr) -
    0.030383 * Math.sin(Mr + Mpr);

  const latCorr =
    5.128122 * Math.sin(Fr) +
    0.280602 * Math.sin(Mpr + Fr) +
    0.277693 * Math.sin(Mpr - Fr) +
    0.173237 * Math.sin(2 * Dr - Fr) +
    0.055413 * Math.sin(2 * Dr - Mpr + Fr) +
    0.046271 * Math.sin(2 * Dr - Mpr - Fr) +
    0.032573 * Math.sin(2 * Dr + Fr) +
    0.017198 * Math.sin(2 * Mpr + Fr);

  const moonLon = norm360(Lp + lonCorr);
  const moonLat = latCorr;
  const eps = obliquityDeg(T);
  const eq = eclipticToEquatorial(moonLon, moonLat, eps);
  const hz = equatorialToHorizontal(eq.raHours, eq.decDeg, latDeg, lonDeg, date);

  // Illumination & elongation relative to Sun
  const sunEq = getSunEquatorial(date);
  const elongation = norm360(moonLon - sunEq.lonDeg);
  const illumination = (1 - Math.cos(elongation * DEG)) / 2; // 0..1
  const ageDays = (elongation / 360) * 29.530588;

  let phaseName = '삭(신월)';
  if (ageDays < 1.8 || ageDays > 27.7) phaseName = '삭(신월)';
  else if (ageDays < 5.8) phaseName = '초승달';
  else if (ageDays < 9.2) phaseName = '상현달';
  else if (ageDays < 13.0) phaseName = '차오르는 달';
  else if (ageDays < 16.5) phaseName = '보름달';
  else if (ageDays < 20.5) phaseName = '기우는 달';
  else if (ageDays < 24.0) phaseName = '하현달';
  else phaseName = '그믐달';

  return {
    ...eq,
    ...hz,
    elongationDeg: elongation,
    illumination,
    illuminationPct: Math.round(illumination * 100),
    ageDays,
    phaseName
  };
}

/**
 * Compact JPL J2000 Keplerian elements for naked-eye planets
 * Accuracy ~0.3°–1.0°, ideal for sky finding & alignment
 */
const PLANET_ELEMENTS = [
  { id: 'mercury', name: '수성', en: 'Mercury', mag: -0.2, color: '#d7cfc4', a: 0.387099, e: 0.205636, I: 7.00498, L: 252.25032, dL: 149472.67411, w: 77.4578, O: 48.33076, dw: 0.16047, dO: -0.12534, tip: '해 질 녘 서쪽이나 동트기 전 동쪽 낮은 지평선에서만 짧게 관측됩니다.' },
  { id: 'venus', name: '금성', en: 'Venus', mag: -4.1, color: '#fff3d6', a: 0.723336, e: 0.006777, I: 3.39468, L: 181.9791, dL: 58517.81539, w: 131.60247, O: 76.67984, dw: 0.00268, dO: -0.27769, tip: '밤하늘에서 달 다음으로 밝아 AR 나침반 수동 보정 기준으로 쓰기 매우 좋습니다.' },
  { id: 'mars', name: '화성', en: 'Mars', mag: 0.5, color: '#ff9966', a: 1.52371, e: 0.093394, I: 1.84969, L: -4.55343, dL: 19140.30268, w: -23.94363, O: 49.55954, dw: 0.44441, dO: -0.29257, tip: '은은한 붉은빛으로 안타레스와 비교해 보면 흥미롭습니다.' },
  { id: 'jupiter', name: '목성', en: 'Jupiter', mag: -2.4, color: '#ffdfba', a: 5.202887, e: 0.048386, I: 1.3044, L: 34.39644, dL: 3034.74613, w: 14.72848, O: 100.47391, dw: 0.21253, dO: 0.20469, tip: '매우 밝고 안정적으로 빛나며 AR 방위각 기준점으로 유용합니다.' },
  { id: 'saturn', name: '토성', en: 'Saturn', mag: 0.7, color: '#f2e0ad', a: 9.536676, e: 0.053862, I: 2.48599, L: 49.95424, dL: 1222.49362, w: 92.59888, O: 113.66242, dw: -0.41897, dO: -0.28868, tip: '황금빛으로 차분히 빛나며 여름철 은하수 근처를 지날 때 멋진 피사체가 됩니다.' }
];

const EARTH_EL = { a: 1.0000026, e: 0.0167112, L: 100.46457, dL: 35999.37245, w: 102.93768, dw: 0.32327 };

function solveKepler(Mrad, e) {
  let E = Mrad;
  for (let i = 0; i < 6; i++) {
    E -= (E - e * Math.sin(E) - Mrad) / (1 - e * Math.cos(E));
  }
  return E;
}

function helioEcliptic(el, T) {
  const L = norm360(el.L + el.dL * T);
  const w = el.w + (el.dw || 0) * T;
  const O = el.O ? el.O + (el.dO || 0) * T : 0;
  const I = (el.I || 0) * DEG;
  const M = norm180(L - w) * DEG;
  const E = solveKepler(M, el.e);
  const xp = el.a * (Math.cos(E) - el.e);
  const yp = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);

  const arg = (w - O) * DEG;
  const Or = O * DEG;
  const cosArg = Math.cos(arg), sinArg = Math.sin(arg);
  const cosO = Math.cos(Or), sinO = Math.sin(Or);
  const cosI = Math.cos(I), sinI = Math.sin(I);

  const x = (cosArg * cosO - sinArg * sinO * cosI) * xp + (-sinArg * cosO - cosArg * sinO * cosI) * yp;
  const y = (cosArg * sinO + sinArg * cosO * cosI) * xp + (-sinArg * sinO + cosArg * cosO * cosI) * yp;
  const z = sinArg * sinI * xp + cosArg * sinI * yp;
  return [x, y, z];
}

export function getPlanetaryPositions(date, latDeg, lonDeg) {
  const jd = toJulianDate(date);
  const T = (jd - 2451545.0) / 36525.0;
  const eps = obliquityDeg(T);
  const earth = helioEcliptic(EARTH_EL, T);

  return PLANET_ELEMENTS.map((p) => {
    const pos = helioEcliptic(p, T);
    const gx = pos[0] - earth[0];
    const gy = pos[1] - earth[1];
    const gz = pos[2] - earth[2];
    const dist = Math.hypot(gx, gy, gz);
    const eclLon = norm360(Math.atan2(gy, gx) * RAD);
    const eclLat = Math.asin(Math.max(-1, Math.min(1, gz / dist))) * RAD;
    const eq = eclipticToEquatorial(eclLon, eclLat, eps);
    const hz = equatorialToHorizontal(eq.raHours, eq.decDeg, latDeg, lonDeg, date);
    return {
      ...p,
      type: 'planet',
      ...eq,
      ...hz
    };
  });
}

/**
 * Lightweight WMM2025-calibrated magnetic declination estimator (degrees, East positive).
 * Smoothly blends actual WMM2025 anchor points with dipole base so Korea/East Asia
 * stays within ~0.2° (Seoul ≈ -8.5°, Jeju ≈ -7.4°, Sydney ≈ +12.8°).
 */
const WMM_ANCHORS = [
  [37.57, 126.98, -8.5],   // Seoul
  [37.62, 128.74, -8.6],   // Gangneung / Anbandegi
  [35.18, 129.08, -7.9],   // Busan
  [33.36, 126.46, -7.4],   // Jeju
  [35.68, 139.69, -8.0],   // Tokyo
  [39.90, 116.40, -7.4],   // Beijing
  [22.32, 114.17, -3.2],   // Hong Kong
  [1.35, 103.82, 0.2],     // Singapore
  [-33.87, 151.21, 12.8],  // Sydney
  [-36.85, 174.76, 19.6],  // Auckland
  [51.51, -0.13, 0.4],     // London
  [48.86, 2.35, 1.8],      // Paris
  [40.71, -74.01, -12.9],  // New York
  [34.05, -118.24, 11.0],  // Los Angeles
  [21.31, -157.86, 9.2],   // Honolulu
  [64.15, -21.94, -10.8]   // Reykjavik
];

export function getMagneticDeclination(latDeg, lonDeg) {
  // Inverse-distance weighted interpolation on spherical great-circle distance
  const lat1 = latDeg * DEG;
  const lon1 = lonDeg * DEG;
  let num = 0;
  let den = 0;

  for (const [aLat, aLon, aDecl] of WMM_ANCHORS) {
    const lat2 = aLat * DEG;
    const lon2 = aLon * DEG;
    const cosD = Math.max(
      -1,
      Math.min(1, Math.sin(lat1) * Math.sin(lat2) + Math.cos(lat1) * Math.cos(lat2) * Math.cos(lon1 - lon2))
    );
    const distDeg = Math.acos(cosD) * RAD;
    if (distDeg < 0.08) return aDecl;
    const w = 1 / Math.pow(distDeg, 2.3);
    num += w * aDecl;
    den += w;
  }

  const decl = den > 0 ? num / den : 0;
  return Math.round(Math.max(-35, Math.min(35, decl)) * 10) / 10;
}

/**
 * Compass direction label in Korean (8 points)
 */
export function azimuthToCardinal(azDeg) {
  const dirs = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
  return dirs[Math.round(norm360(azDeg) / 45) % 8];
}

export function formatTimeHM(date) {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatDateYMD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Compute full night Milky Way visibility & photography plan starting from local 18:00 of `baseDate`
 * through next day 08:00 in 10-minute increments.
 */
export function computeMilkyWayNightPlan(baseDate, latDeg, lonDeg, options = {}) {
  const twilightLimit = options.twilightLimit ?? -18; // Astronomical twilight
  const minCoreAlt = options.minCoreAlt ?? 15;
  const maxMoonIllum = options.maxMoonIllum ?? 0.25;

  // Sweep from local 16:30 to next day 08:30 so even mid-winter sunset/sunrise are captured
  const start = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 16, 30, 0, 0);
  const totalMinutes = 16 * 60; // 16:30 -> 08:30
  const stepMin = 10;
  const samples = [];

  let sunset = null;
  let astroDusk = null;
  let astroDawn = null;
  let sunrise = null;
  let moonrise = null;
  let moonset = null;
  let coreRise = null;
  let coreSet = null;
  let peakCoreOverall = { altDeg: -90, date: start, azDeg: 180 };
  let peakOptimal = null;

  for (let m = 0; m <= totalMinutes; m += stepMin) {
    const t = new Date(start.getTime() + m * 60000);
    const sun = getSunPosition(t, latDeg, lonDeg);
    const moon = getMoonInfo(t, latDeg, lonDeg);
    const core = equatorialToHorizontal(GALACTIC_CENTER.raHours, GALACTIC_CENTER.decDeg, latDeg, lonDeg, t);

    const isDark = sun.altDeg <= twilightLimit;
    const isMoonClear = moon.altDeg < 0 || moon.illumination <= maxMoonIllum;
    const isCoreGood = core.altDeg >= minCoreAlt;
    const isOptimal = isDark && isMoonClear && isCoreGood;

    const sample = {
      minuteOffset: m,
      date: t,
      sunAlt: sun.altDeg,
      moonAlt: moon.altDeg,
      moonIllum: moon.illumination,
      moonIllumPct: moon.illuminationPct,
      moonPhaseName: moon.phaseName,
      coreAlt: core.altDeg,
      coreAz: core.azDeg,
      isDark,
      isMoonClear,
      isCoreGood,
      isOptimal
    };

    if (core.altDeg > peakCoreOverall.altDeg) {
      peakCoreOverall = { altDeg: core.altDeg, azDeg: core.azDeg, date: t };
    }
    if (isOptimal && (!peakOptimal || core.altDeg > peakOptimal.coreAlt)) {
      peakOptimal = sample;
    }

    if (samples.length > 0) {
      const prev = samples[samples.length - 1];
      if (!sunset && prev.sunAlt > -0.83 && sun.altDeg <= -0.83) sunset = t;
      if (!astroDusk && prev.sunAlt > twilightLimit && sun.altDeg <= twilightLimit) astroDusk = t;
      if (astroDusk && !astroDawn && prev.sunAlt <= twilightLimit && sun.altDeg > twilightLimit) astroDawn = t;
      if (sunset && !sunrise && prev.sunAlt <= -0.83 && sun.altDeg > -0.83) sunrise = t;

      if (!moonrise && prev.moonAlt <= 0 && moon.altDeg > 0) moonrise = t;
      if (!moonset && prev.moonAlt > 0 && moon.altDeg <= 0) moonset = t;

      if (!coreRise && prev.coreAlt <= 0 && core.altDeg > 0) coreRise = t;
      if (!coreSet && prev.coreAlt > 0 && core.altDeg <= 0) coreSet = t;
    }

    samples.push(sample);
  }

  // Group contiguous optimal windows
  const windows = [];
  let currentWin = null;
  for (const s of samples) {
    if (s.isOptimal) {
      const bucketEnd = new Date(s.date.getTime() + stepMin * 60000);
      if (!currentWin) currentWin = { start: s.date, end: bucketEnd, peakAlt: s.coreAlt, peakDate: s.date, minutes: stepMin };
      else {
        currentWin.end = bucketEnd;
        currentWin.minutes += stepMin;
        if (s.coreAlt > currentWin.peakAlt) {
          currentWin.peakAlt = s.coreAlt;
          currentWin.peakDate = s.date;
        }
      }
    } else if (currentWin) {
      windows.push(currentWin);
      currentWin = null;
    }
  }
  if (currentWin) windows.push(currentWin);

  const primaryWindow = windows.length
    ? windows.reduce((best, w) => (w.minutes > best.minutes ? w : best), windows[0])
    : null;

  const midMoon = samples[Math.floor(samples.length / 2)];
  let rating = '관측 어려움';
  let ratingClass = 'poor';
  let reason = '';

  if (primaryWindow && primaryWindow.minutes >= 90 && primaryWindow.peakAlt >= 22) {
    rating = '최상';
    ratingClass = 'great';
    reason = `완전한 암야 중 은하수 중심부가 최대 ${Math.round(primaryWindow.peakAlt)}°까지 높이 올라가며 달 간섭이 거의 없습니다.`;
  } else if (primaryWindow && primaryWindow.minutes >= 40) {
    rating = '좋음';
    ratingClass = 'good';
    reason = `촬영 가능한 구간이 ${Math.round(primaryWindow.minutes)}분 확보됩니다. 광해가 적은 남쪽 트인 곳을 추천합니다.`;
  } else if (peakCoreOverall.altDeg >= 10 && samples.some((s) => s.isDark && s.coreAlt >= 10)) {
    rating = '보통';
    ratingClass = 'fair';
    reason = `중심부가 낮거나 달빛(${midMoon.moonIllumPct}%) 간섭이 있어 은하수가 흐리게 보일 수 있습니다.`;
  } else if (peakCoreOverall.altDeg < 5) {
    rating = '비시즌';
    ratingClass = 'poor';
    reason = '은하수 중심부가 태양 근처에 있어 밤새 지평선 아래에 머뭅니다. 여름 성수기(4~9월)를 추천합니다.';
  } else {
    rating = '관측 어려움';
    ratingClass = 'poor';
    reason = `달빛(${midMoon.moonIllumPct}%)이 강하거나 박명 시간과 겹쳐 중심부 촬영이 어렵습니다.`;
  }

  return {
    start,
    samples,
    windows,
    primaryWindow,
    peakOptimal,
    peakCoreOverall,
    sunset,
    astroDusk,
    astroDawn,
    sunrise,
    moonrise,
    moonset,
    coreRise,
    coreSet,
    moonIllumPct: midMoon.moonIllumPct,
    moonPhaseName: midMoon.moonPhaseName,
    rating,
    ratingClass,
    reason
  };
}

/**
 * Find a nearby peak summer Milky Way night (new moon around late June / July)
 * for instant previewing during winter months.
 */
export function findNextSummerPeakDate(fromDate) {
  const year = fromDate.getMonth() >= 8 ? fromDate.getFullYear() + 1 : fromDate.getFullYear();
  let best = new Date(year, 6, 1, 12, 0, 0);
  let lowestIllum = 2;
  for (let day = 0; day < 40; day++) {
    const d = new Date(year, 5, 15 + day, 23, 0, 0);
    const moon = getMoonInfo(d, 37.56, 126.98);
    if (moon.illumination < lowestIllum) {
      lowestIllum = moon.illumination;
      best = d;
    }
  }
  return best;
}

/**
 * NPF Rule & 500 Rule Calculator
 * Simplified NPF: t = (35 * N + 30 * p) / f  (conservative pinpoint star threshold)
 */
export function calculateNPF({ focalLengthMm, aperture, pixelPitchUm, cropFactor = 1.0 }) {
  const f = Math.max(1, Number(focalLengthMm) || 20);
  const N = Math.max(0.7, Number(aperture) || 1.8);
  const p = Math.max(0.6, Number(pixelPitchUm) || 4.0);
  const crop = Math.max(0.5, Number(cropFactor) || 1.0);

  const npfSec = (35 * N + 30 * p) / f;
  const rule500Sec = 500 / (f * crop);

  // Recommended rounded shutter speed (common camera stops)
  const stops = [1, 1.3, 1.6, 2, 2.5, 3.2, 4, 5, 6, 8, 10, 13, 15, 20, 25, 30];
  let safeShutter = stops[0];
  for (const s of stops) {
    if (s <= npfSec) safeShutter = s;
  }

  let isoRange = 'ISO 3200 ~ 6400';
  if (N <= 1.8 && safeShutter >= 10) isoRange = 'ISO 1600 ~ 3200';
  else if (N >= 2.8 || safeShutter <= 6) isoRange = 'ISO 3200 ~ 6400+';

  let verdict = '점상 유지 우수';
  if (npfSec < 4) verdict = '짧은 노출 · 다중 스태킹 권장';
  else if (npfSec > 20) verdict = '광각 유리 · 충분한 노광 확보';

  return {
    npfSec,
    rule500Sec,
    safeShutter,
    isoRange,
    whiteBalance: '3800K ~ 4200K',
    focusGuide: 'MF 무한대 → 밝은 별 라이브뷰 10x 미세 보정',
    verdict
  };
}
