/**
 * StarFinder AR - Main Application Controller
 * Connects Astronomy Engine, Star Catalog, Sensor Fusion, Camera AR, Renderer,
 * Milky Way Planner SVG Chart, NPF Calculator, and Offline Checklist UI.
 */

import {
  GALACTIC_CENTER,
  azimuthToCardinal,
  calculateNPF,
  computeMilkyWayNightPlan,
  equatorialToHorizontal,
  findNextSummerPeakDate,
  formatDateYMD,
  formatTimeHM,
  getMagneticDeclination,
  getMoonInfo,
  getSunPosition
} from './astronomy.js';
import {
  CAMERA_PRESETS,
  DEFAULT_CHECKLIST,
  LOCATION_PRESETS
} from './catalog.js';
import { SkyRenderer } from './renderer.js';
import { CameraController, OrientationController } from './sensors.js';

const STORAGE_KEY = 'starfinder-ar-state-v1';

const LAYER_META = [
  { key: 'constLines', label: '별자리 선' },
  { key: 'constLabels', label: '별자리 이름' },
  { key: 'starLabels', label: '주요 별 이름' },
  { key: 'milkyway', label: '은하수 띠' },
  { key: 'mwArc', label: '은하수 이동 경로' },
  { key: 'dso', label: '성운·행성·중심부' },
  { key: 'grid', label: '방위/고도 격자' }
];

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveState(state) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        location: state.location,
        fovDeg: state.fovDeg,
        manualOffsetDeg: state.manualOffsetDeg,
        nightMode: state.nightMode,
        layers: state.layers,
        npf: state.npf,
        checklist: state.checklist
      })
    );
  } catch {
    // ignore storage errors in private mode
  }
}

const saved = loadSaved();

const state = {
  location: saved.location || { ...LOCATION_PRESETS[0], source: 'preset' },
  // Start at a friendly viewing time (if daytime, default to 22:00 tonight so stars shine immediately)
  baseNow: (() => {
    const now = new Date();
    const sun = getSunPosition(now, (saved.location || LOCATION_PRESETS[0]).lat, (saved.location || LOCATION_PRESETS[0]).lon);
    if (sun.altDeg > -6) {
      return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 22, 0, 0);
    }
    return now;
  })(),
  date: null,
  timeOffsetMin: 0,
  playing: false,
  fovDeg: saved.fovDeg || 62,
  manualOffsetDeg: saved.manualOffsetDeg || 0,
  arActive: false,
  nightMode: Boolean(saved.nightMode),
  locked: false,
  activeTab: 'explore',
  selectedId: null,
  selectedTarget: null,
  layers: {
    constLines: true,
    constLabels: true,
    starLabels: true,
    milkyway: true,
    mwArc: true,
    dso: true,
    grid: false,
    ...(saved.layers || {})
  },
  npf: {
    presetId: 'ff-20',
    focal: 20,
    aperture: 1.8,
    pitch: 5.9,
    crop: 1.0,
    ...(saved.npf || {})
  },
  checklist: saved.checklist || DEFAULT_CHECKLIST.map((text, i) => ({ id: i, text, done: false }))
};
state.date = new Date(state.baseNow.getTime());

// DOM refs
const $ = (id) => document.getElementById(id);
const canvas = $('sky-canvas');
const video = $('camera-video');
const renderer = new SkyRenderer(canvas);
const cameraCtrl = new CameraController(video);

let toastTimer = null;
function showToast(msg, ms = 2600) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), ms);
}

const orientation = new OrientationController({
  onStatusChange: (msg) => showToast(msg)
});
orientation.setDeclination(getMagneticDeclination(state.location.lat, state.location.lon));
orientation.setManualOffset(state.manualOffsetDeg);

// Start looking South-East/South upward (or North-West/Orion in winter evenings)
orientation.setManualTarget(30, 175);

let nightPlan = null;
let nightPlanKey = '';

function getNightAnchorDate(d) {
  // If after midnight and before 10:00, consider the night plan starting previous evening
  if (d.getHours() < 10) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 12, 0, 0);
  }
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0);
}

function refreshNightPlan(force = false, customAnchorDate = null) {
  const anchor = customAnchorDate || getNightAnchorDate(state.date);
  const key = `${formatDateYMD(anchor)}_${state.location.lat.toFixed(2)}_${state.location.lon.toFixed(2)}`;
  if (!force && key === nightPlanKey && nightPlan) return nightPlan;
  nightPlanKey = key;
  nightPlan = computeMilkyWayNightPlan(anchor, state.location.lat, state.location.lon);
  renderMilkyWayPanel();
  updateQuickStatus();
  return nightPlan;
}

function applyNightMode() {
  document.body.classList.toggle('night-mode', state.nightMode);
  $('btn-night').classList.toggle('active', state.nightMode);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', state.nightMode ? '#080000' : '#050814');
}

function updateLocationUI() {
  const { lat, lon, name, source } = state.location;
  const latStr = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
  const lonStr = `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
  $('location-label').textContent = name;
  $('coords-label').textContent = `${latStr} ${lonStr}`;
  $('gps-dot').classList.toggle('active', source === 'gps');

  const decl = getMagneticDeclination(lat, lon);
  orientation.setDeclination(decl);
  $('wmm-info').textContent = `진북 편각(WMM 추정): ${decl > 0 ? '+' : ''}${decl.toFixed(1)}° 자동 적용 중`;

  document.querySelectorAll('#location-presets .chip').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.id === state.location.id && source !== 'gps');
  });
}

function updateTimeUI() {
  const d = state.date;
  $('time-date-label').textContent = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  $('time-clock-label').textContent = formatTimeHM(d);

  const off = Math.round(state.timeOffsetMin);
  if (off === 0) {
    $('time-offset-badge').textContent = '기준';
  } else {
    const sign = off > 0 ? '+' : '-';
    const abs = Math.abs(off);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    $('time-offset-badge').textContent = `${sign}${h ? `${h}h` : ''}${m ? `${m}m` : ''}`;
  }
  $('time-slider').value = Math.max(-720, Math.min(720, off));
}

function updateQuickStatus() {
  const moon = getMoonInfo(state.date, state.location.lat, state.location.lon);
  const sun = getSunPosition(state.date, state.location.lat, state.location.lon);
  let tw = '주간';
  if (sun.altDeg <= -18) tw = '완전 암야';
  else if (sun.altDeg <= -12) tw = '천문박명';
  else if (sun.altDeg <= -6) tw = '항해박명';
  else if (sun.altDeg <= 0) tw = '시민박명';

  $('qs-moon').textContent = `달 ${moon.illuminationPct}% (${moon.phaseName})`;
  $('qs-twilight').textContent = tw;
  if (nightPlan?.primaryWindow) {
    $('qs-window').textContent = `최적 ${formatTimeHM(nightPlan.primaryWindow.start)}~${formatTimeHM(nightPlan.primaryWindow.end)}`;
  } else {
    $('qs-window').textContent = `최적 구간 없음 (${nightPlan?.rating || '-'})`;
  }
}

function renderLocationPresets() {
  const wrap = $('location-presets');
  wrap.innerHTML = '';
  for (const loc of LOCATION_PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.dataset.id = loc.id;
    btn.textContent = loc.name;
    btn.addEventListener('click', () => {
      state.location = { ...loc, source: 'preset' };
      updateLocationUI();
      refreshNightPlan(true);
      saveState(state);
      showToast(`${loc.name} (${loc.bortle}) 기준으로 변경되었습니다.`);
    });
    wrap.appendChild(btn);
  }
}

function renderLayerToggles() {
  const wrap = $('layer-toggles');
  wrap.innerHTML = '';
  for (const item of LAYER_META) {
    const label = document.createElement('label');
    label.className = 'toggle-item';
    label.innerHTML = `<span>${item.label}</span><input type="checkbox" ${state.layers[item.key] ? 'checked' : ''}>`;
    const input = label.querySelector('input');
    input.addEventListener('change', () => {
      state.layers[item.key] = input.checked;
      saveState(state);
    });
    wrap.appendChild(label);
  }
}

function renderChecklist() {
  const ul = $('checklist-items');
  ul.innerHTML = '';
  state.checklist.forEach((item, idx) => {
    const li = document.createElement('li');
    if (item.done) li.classList.add('checked');
    li.innerHTML = `<input type="checkbox" ${item.done ? 'checked' : ''}><span>${item.text}</span>`;
    li.addEventListener('click', (e) => {
      if (e.target.tagName !== 'INPUT') {
        item.done = !item.done;
      } else {
        item.done = e.target.checked;
      }
      li.classList.toggle('checked', item.done);
      li.querySelector('input').checked = item.done;
      saveState(state);
    });
    ul.appendChild(li);
  });
}

function renderNPF() {
  const presetsWrap = $('npf-presets');
  if (!presetsWrap.children.length) {
    for (const p of CAMERA_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.dataset.id = p.id;
      btn.textContent = p.name;
      btn.addEventListener('click', () => {
        state.npf = { presetId: p.id, focal: p.focal, aperture: p.aperture, pitch: p.pitch, crop: p.crop };
        syncNPFInputs();
        updateNPFResults();
        saveState(state);
      });
      presetsWrap.appendChild(btn);
    }
  }
  syncNPFInputs();
  updateNPFResults();
}

function syncNPFInputs() {
  $('npf-focal').value = state.npf.focal;
  $('npf-aperture').value = state.npf.aperture;
  $('npf-pitch').value = state.npf.pitch;
  $('npf-crop').value = state.npf.crop;
  document.querySelectorAll('#npf-presets .chip').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.id === state.npf.presetId);
  });
}

function updateNPFResults() {
  const { focal, aperture, pitch, crop } = state.npf;
  $('npf-focal-val').textContent = `${Number(focal).toFixed(1).replace(/\.0$/, '')} mm`;
  $('npf-aperture-val').textContent = `f/${Number(aperture).toFixed(1)}`;
  $('npf-pitch-val').textContent = `${Number(pitch).toFixed(1)} μm`;
  let cropLabel = `${Number(crop).toFixed(1)}x`;
  if (crop <= 1.05) cropLabel = '1.0x (풀프레임)';
  else if (crop >= 1.45 && crop <= 1.65) cropLabel = `${Number(crop).toFixed(1)}x (APS-C)`;
  else if (crop >= 1.9 && crop <= 2.1) cropLabel = '2.0x (MFT)';
  else if (crop >= 3.0) cropLabel = `${Number(crop).toFixed(1)}x (스마트폰)`;
  $('npf-crop-val').textContent = cropLabel;

  const res = calculateNPF({
    focalLengthMm: focal,
    aperture,
    pixelPitchUm: pitch,
    cropFactor: crop
  });

  $('npf-shutter').textContent = `${res.npfSec.toFixed(1)}초`;
  $('rule500-shutter').textContent = `${res.rule500Sec.toFixed(1)}초`;
  $('npf-badge').textContent = res.verdict;

  $('npf-recipe-items').innerHTML = `
    <div class="recipe-item"><span>권장 셔터 (스톱 기준)</span><strong>${res.safeShutter}초 이하</strong></div>
    <div class="recipe-item"><span>시작 ISO</span><strong>${res.isoRange}</strong></div>
    <div class="recipe-item"><span>화이트밸런스</span><strong>${res.whiteBalance}</strong></div>
    <div class="recipe-item"><span>초점 가이드</span><strong>MF 무한대 미세 조정</strong></div>
  `;
}

function renderMilkyWayPanel() {
  if (!nightPlan) return;
  const plan = nightPlan;

  $('mw-date-input').value = formatDateYMD(plan.start);

  const badge = $('mw-score-badge');
  badge.textContent = plan.rating;
  badge.className = `score-badge ${plan.ratingClass}`;

  if (plan.primaryWindow) {
    $('mw-optimal-window').textContent = `${formatTimeHM(plan.primaryWindow.start)} ~ ${formatTimeHM(plan.primaryWindow.end)} (${Math.round(plan.primaryWindow.minutes)}분)`;
  } else {
    $('mw-optimal-window').textContent = '최적 촬영 구간 없음';
  }
  $('mw-optimal-reason').textContent = plan.reason;

  // Render interactive SVG altitude chart
  renderMilkyWaySVG(plan);

  const peakTime = plan.peakCoreOverall.date ? formatTimeHM(plan.peakCoreOverall.date) : '--';
  const peakAz = azimuthToCardinal(plan.peakCoreOverall.azDeg);
  const tiles = [
    ['은하수 최고 고도', `${Math.round(plan.peakCoreOverall.altDeg)}° (${peakTime} · ${peakAz})`],
    ['달 상태', `${plan.moonPhaseName} · 조명 ${plan.moonIllumPct}%`],
    ['일몰 / 일출', `${plan.sunset ? formatTimeHM(plan.sunset) : '--'} / ${plan.sunrise ? formatTimeHM(plan.sunrise) : '--'}`],
    ['천문박명 끝 / 시작', `${plan.astroDusk ? formatTimeHM(plan.astroDusk) : '--'} / ${plan.astroDawn ? formatTimeHM(plan.astroDawn) : '--'}`],
    ['중심부 출몰', `${plan.coreRise ? formatTimeHM(plan.coreRise) : '--'} / ${plan.coreSet ? formatTimeHM(plan.coreSet) : '--'}`],
    ['월출 / 월몰', `${plan.moonrise ? formatTimeHM(plan.moonrise) : '--'} / ${plan.moonset ? formatTimeHM(plan.moonset) : '--'}`]
  ];
  $('mw-stats-grid').innerHTML = tiles
    .map(([k, v]) => `<div class="stat-tile"><span>${k}</span><strong>${v}</strong></div>`)
    .join('');
}

function renderMilkyWaySVG(plan) {
  const wrap = $('mw-chart-wrap');
  const W = 560;
  const H = 200;
  const padL = 34;
  const padR = 12;
  const padT = 14;
  const padB = 26;
  const cw = W - padL - padR;
  const ch = H - padT - padB;

  const minAlt = -20;
  const maxAlt = 70;
  const totalMin = plan.samples[plan.samples.length - 1].minuteOffset || 840;
  const xOf = (minOff) => padL + (minOff / totalMin) * cw;
  const yOf = (alt) => padT + ((maxAlt - Math.max(minAlt, Math.min(maxAlt, alt))) / (maxAlt - minAlt)) * ch;

  // Shaded dark sky & optimal bands
  let darkRects = '';
  let optRects = '';
  for (let i = 0; i < plan.samples.length - 1; i++) {
    const s = plan.samples[i];
    const x1 = xOf(s.minuteOffset);
    const x2 = xOf(plan.samples[i + 1].minuteOffset);
    if (s.isDark) {
      darkRects += `<rect x="${x1.toFixed(1)}" y="${padT}" width="${(x2 - x1 + 0.6).toFixed(1)}" height="${ch}" fill="rgba(70,100,190,0.16)"/>`;
    }
    if (s.isOptimal) {
      optRects += `<rect x="${x1.toFixed(1)}" y="${padT}" width="${(x2 - x1 + 0.6).toFixed(1)}" height="${ch}" fill="rgba(91,224,160,0.22)"/>`;
    }
  }

  const corePts = plan.samples.map((s) => `${xOf(s.minuteOffset).toFixed(1)},${yOf(s.coreAlt).toFixed(1)}`).join(' ');
  const moonPts = plan.samples.map((s) => `${xOf(s.minuteOffset).toFixed(1)},${yOf(s.moonAlt).toFixed(1)}`).join(' ');

  // Horizontal grid lines
  let yGrid = '';
  for (const a of [0, 15, 30, 45, 60]) {
    const y = yOf(a).toFixed(1);
    const dash = a === 0 ? '' : 'stroke-dasharray="3 4"';
    const stroke = a === 0 ? 'rgba(255,255,255,0.35)' : a === 15 ? 'rgba(255,208,137,0.28)' : 'rgba(255,255,255,0.1)';
    yGrid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${stroke}" ${dash}/>`;
    yGrid += `<text x="${padL - 5}" y="${Number(y) + 3}" text-anchor="end" fill="currentColor" opacity="0.6" font-size="10">${a}°</text>`;
  }

  // Time labels every 2 hours
  let xLabels = '';
  for (const s of plan.samples) {
    if (s.minuteOffset % 120 === 0) {
      const x = xOf(s.minuteOffset).toFixed(1);
      xLabels += `<text x="${x}" y="${H - 7}" text-anchor="middle" fill="currentColor" opacity="0.65" font-size="10">${formatTimeHM(s.date)}</text>`;
    }
  }

  // Current time cursor if inside range
  const curOffset = (state.date.getTime() - plan.start.getTime()) / 60000;
  let cursorLine = '';
  if (curOffset >= 0 && curOffset <= totalMin) {
    const cx = xOf(curOffset).toFixed(1);
    cursorLine = `<line x1="${cx}" y1="${padT}" x2="${cx}" y2="${padT + ch}" stroke="#7cc4ff" stroke-width="1.8"/>`;
  }

  wrap.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="은하수 중심부와 달 고도 곡선">
      ${darkRects}
      ${optRects}
      ${yGrid}
      <polyline points="${moonPts}" fill="none" stroke="rgba(182,200,245,0.75)" stroke-width="2" stroke-dasharray="4 3"/>
      <polyline points="${corePts}" fill="none" stroke="#ffd089" stroke-width="2.6" stroke-linejoin="round"/>
      ${cursorLine}
      ${xLabels}
    </svg>
  `;

  const svg = wrap.querySelector('svg');
  const jumpByEvent = (ev) => {
    const rect = svg.getBoundingClientRect();
    const relX = (ev.clientX - rect.left) / rect.width;
    const svgX = relX * W;
    const frac = Math.max(0, Math.min(1, (svgX - padL) / cw));
    const minOff = Math.round((frac * totalMin) / 5) * 5;
    const target = new Date(plan.start.getTime() + minOff * 60000);
    setTargetDate(target, true);
  };
  svg.addEventListener('click', jumpByEvent);
}

function setTargetDate(targetDate, keepBaseNow = false) {
  state.date = new Date(targetDate.getTime());
  if (keepBaseNow) {
    const diffMin = (state.date.getTime() - state.baseNow.getTime()) / 60000;
    if (Math.abs(diffMin) > 720) {
      state.baseNow = new Date(state.date.getTime());
      state.timeOffsetMin = 0;
    } else {
      state.timeOffsetMin = diffMin;
    }
  } else {
    state.baseNow = new Date(state.date.getTime());
    state.timeOffsetMin = 0;
  }
  updateTimeUI();
  refreshNightPlan();
  updateQuickStatus();
  if (state.activeTab === 'milkyway' && nightPlan) {
    renderMilkyWaySVG(nightPlan);
  }
}

function showDetailCard(hit) {
  state.selectedId = hit.id;
  state.selectedTarget = hit;
  const card = $('detail-card');
  const typeMap = { star: '항성', constellation: '별자리', planet: '행성', dso: '딥스카이', moon: '위성' };
  $('detail-type').textContent = typeMap[hit.kind] || '천체';
  $('detail-name').textContent = hit.data.name;
  $('detail-sub').textContent = hit.data.bayer ? `${hit.data.en} · ${hit.data.bayer}` : (hit.data.en || hit.data.season || '');

  const az = Math.round(hit.hz.azDeg);
  const alt = Math.round(hit.hz.altDeg);
  const thirdLabel = hit.kind === 'constellation' ? '계절' : hit.kind === 'dso' ? '종류' : '등급';
  const thirdVal = hit.kind === 'constellation'
    ? hit.data.season
    : hit.kind === 'dso'
      ? (hit.data.kind === 'CORE' ? '은하 중심' : hit.data.kind)
      : (hit.data.mag != null ? `${hit.data.mag.toFixed(1)}등성` : '-');

  $('detail-metrics').innerHTML = `
    <div class="metric-box"><span>방위각</span><strong>${az}° (${azimuthToCardinal(az)})</strong></div>
    <div class="metric-box"><span>고도</span><strong>${alt}°</strong></div>
    <div class="metric-box"><span>${thirdLabel}</span><strong>${thirdVal}</strong></div>
  `;
  $('detail-desc').textContent = hit.data.tip || hit.data.desc || '현재 위치와 시각 기준으로 투영된 천체입니다.';
  card.classList.remove('hidden');
}

function hideDetailCard() {
  state.selectedId = null;
  state.selectedTarget = null;
  $('detail-card').classList.add('hidden');
}

function switchTab(tab) {
  state.activeTab = tab;
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));

  const sheet = $('sheet-container');
  const timeBar = $('time-bar');

  if (tab === 'explore') {
    sheet.classList.add('hidden');
    timeBar.classList.remove('hidden');
    return;
  }

  hideDetailCard();
  timeBar.classList.add('hidden');
  sheet.classList.remove('hidden');
  $('panel-milkyway').classList.toggle('hidden', tab !== 'milkyway');
  $('panel-npf').classList.toggle('hidden', tab !== 'npf');
  $('panel-settings').classList.toggle('hidden', tab !== 'settings');

  if (tab === 'milkyway') refreshNightPlan();
  if (tab === 'npf') renderNPF();
}

function pointToGalacticCore() {
  const core = equatorialToHorizontal(GALACTIC_CENTER.raHours, GALACTIC_CENTER.decDeg, state.location.lat, state.location.lon, state.date);
  if (orientation.sensorEnabled && orientation.hasSensorSample) {
    showToast(`은하수 중심: 방위 ${Math.round(core.azDeg)}°(${azimuthToCardinal(core.azDeg)}), 고도 ${Math.round(core.altDeg)}°`);
    return;
  }
  orientation.setManualTarget(Math.max(-10, core.altDeg), core.azDeg);
  showToast(`은하수 중심부 방향으로 이동했습니다 (고도 ${Math.round(core.altDeg)}°).`);
}

function jumpToOptimalTime() {
  const plan = refreshNightPlan();
  if (plan.peakOptimal) {
    setTargetDate(plan.peakOptimal.date, true);
    pointToGalacticCore();
    showToast(`최적 촬영 시각(${formatTimeHM(plan.peakOptimal.date)})으로 이동했습니다!`);
  } else {
    const summer = findNextSummerPeakDate(state.date);
    const summerPlan = computeMilkyWayNightPlan(summer, state.location.lat, state.location.lon);
    if (summerPlan.peakOptimal) {
      setTargetDate(summerPlan.peakOptimal.date, false);
      pointToGalacticCore();
      showToast(`현재는 비시즌이라 여름 성수기(${formatDateYMD(summer)})로 미리보기 이동했습니다!`);
    } else {
      showToast('최적 촬영 시각을 찾지 못했습니다.');
    }
  }
}

// Event bindings
function bindEvents() {
  window.addEventListener('resize', () => renderer.resize());

  // Pointer drag & tap hit-test on sky canvas
  let dragging = false;
  let moved = 0;
  let lastX = 0;
  let lastY = 0;
  const pointers = new Map();
  let lastPinchDist = null;

  canvas.addEventListener('pointerdown', (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    } else if (pointers.size === 2) {
      const pts = [...pointers.values()];
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
    canvas.setPointerCapture?.(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 2 && lastPinchDist) {
      const pts = [...pointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const delta = dist - lastPinchDist;
      lastPinchDist = dist;
      state.fovDeg = Math.max(32, Math.min(105, Math.round(state.fovDeg - delta * 0.12)));
      $('fov-slider').value = state.fovDeg;
      $('fov-val').textContent = `${state.fovDeg}°`;
      return;
    }

    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    moved += Math.hypot(dx, dy);

    const degPerPx = state.fovDeg / Math.max(320, renderer.height);
    orientation.dragBy(dx * degPerPx, dy * degPerPx);
    if (orientation.sensorEnabled && orientation.hasSensorSample) {
      state.manualOffsetDeg = Math.round(orientation.manualOffsetDeg * 2) / 2;
      $('calib-offset').value = state.manualOffsetDeg;
      $('calib-offset-val').textContent = `${state.manualOffsetDeg}°`;
    }
  });

  const endPointer = (e) => {
    if (pointers.size === 1 && moved < 9) {
      const hit = renderer.findHit(e.clientX, e.clientY);
      if (hit) showDetailCard(hit);
      else hideDetailCard();
    }
    pointers.delete(e.pointerId);
    if (pointers.size < 2) lastPinchDist = null;
    if (pointers.size === 0) dragging = false;
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    state.fovDeg = Math.max(32, Math.min(105, Math.round(state.fovDeg + Math.sign(e.deltaY) * 4)));
    $('fov-slider').value = state.fovDeg;
    $('fov-val').textContent = `${state.fovDeg}°`;
    saveState(state);
  }, { passive: false });

  // Top HUD controls
  $('btn-location').addEventListener('click', () => switchTab('settings'));
  $('btn-core-jump').addEventListener('click', () => pointToGalacticCore());

  $('btn-ar').addEventListener('click', async () => {
    const btn = $('btn-ar');
    if (state.arActive) {
      cameraCtrl.stop();
      state.arActive = false;
      btn.classList.remove('active');
      showToast('가상 하늘 모드로 전환했습니다 (배터리 절약).');
      return;
    }
    try {
      await cameraCtrl.start();
      state.arActive = true;
      btn.classList.add('active');
      showToast('AR 카메라가 켜졌습니다. 하늘을 향해 들어 보세요!');
      if (!orientation.sensorEnabled) {
        const ok = await orientation.enableSensors();
        if (ok) $('btn-sensor').classList.add('active');
      }
    } catch (err) {
      showToast(`카메라 시작 실패: ${err.message || '권한/HTTPS 확인'}`);
    }
  });

  $('btn-sensor').addEventListener('click', async () => {
    const btn = $('btn-sensor');
    if (orientation.sensorEnabled) {
      orientation.disableSensors();
      btn.classList.remove('active');
      $('mode-badge').textContent = '드래그 탐색';
      showToast('센서 모드를 끄고 드래그 탐색으로 전환했습니다.');
    } else {
      const ok = await orientation.enableSensors();
      btn.classList.toggle('active', ok);
      if (ok) $('mode-badge').textContent = '센서 연동';
    }
  });

  $('btn-lock').addEventListener('click', () => {
    state.locked = !state.locked;
    orientation.setLocked(state.locked);
    $('btn-lock').classList.toggle('active', state.locked);
    showToast(state.locked ? '화면 방향을 고정했습니다.' : '화면 고정을 해제했습니다.');
  });

  $('btn-night').addEventListener('click', () => {
    state.nightMode = !state.nightMode;
    applyNightMode();
    saveState(state);
    showToast(state.nightMode ? '적색 야간 모드 ON (암순응 보호)' : '일반 다크 모드');
  });

  // Time bar
  $('time-slider').addEventListener('input', (e) => {
    state.playing = false;
    $('btn-play-time').textContent = '▶ 재생';
    state.timeOffsetMin = Number(e.target.value);
    state.date = new Date(state.baseNow.getTime() + state.timeOffsetMin * 60000);
    updateTimeUI();
    updateQuickStatus();
  });

  $('btn-play-time').addEventListener('click', () => {
    state.playing = !state.playing;
    $('btn-play-time').textContent = state.playing ? '⏸ 정지' : '▶ 재생';
  });

  $('btn-reset-now').addEventListener('click', () => {
    state.playing = false;
    $('btn-play-time').textContent = '▶ 재생';
    setTargetDate(new Date(), false);
    showToast('현재 시각으로 돌아왔습니다.');
  });

  $('btn-jump-optimal').addEventListener('click', jumpToOptimalTime);

  // Detail card buttons
  $('btn-close-detail').addEventListener('click', hideDetailCard);
  $('btn-point-target').addEventListener('click', () => {
    if (!state.selectedTarget) return;
    orientation.setManualTarget(state.selectedTarget.hz.altDeg, state.selectedTarget.hz.azDeg);
    showToast(`${state.selectedTarget.data.name} 방향으로 이동했습니다.`);
  });
  $('btn-detail-tip').addEventListener('click', () => {
    if (state.selectedTarget?.kind === 'dso' && state.selectedTarget.id === 'gc') {
      switchTab('milkyway');
    } else {
      switchTab('npf');
    }
  });

  // Sheet & Navigation
  $('btn-close-sheet').addEventListener('click', () => switchTab('explore'));
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Milky Way date nav
  $('mw-date-input').addEventListener('change', (e) => {
    if (!e.target.value) return;
    const [y, m, d] = e.target.value.split('-').map(Number);
    const chosen = new Date(y, m - 1, d, 23, 0, 0);
    refreshNightPlan(true, new Date(y, m - 1, d, 12, 0, 0));
    setTargetDate(chosen, false);
  });
  $('btn-prev-day').addEventListener('click', () => {
    const base = nightPlan ? new Date(nightPlan.start.getTime() - 86400000) : new Date(state.date.getTime() - 86400000);
    refreshNightPlan(true, new Date(base.getFullYear(), base.getMonth(), base.getDate(), 12, 0, 0));
  });
  $('btn-next-day').addEventListener('click', () => {
    const base = nightPlan ? new Date(nightPlan.start.getTime() + 86400000) : new Date(state.date.getTime() + 86400000);
    refreshNightPlan(true, new Date(base.getFullYear(), base.getMonth(), base.getDate(), 12, 0, 0));
  });
  $('btn-peak-summer').addEventListener('click', () => {
    const summer = findNextSummerPeakDate(new Date());
    const sPlan = refreshNightPlan(true, summer);
    if (sPlan.peakOptimal) {
      setTargetDate(sPlan.peakOptimal.date, false);
    }
    showToast(`은하수 성수기(${formatDateYMD(summer)} 신월 부근)로 이동했습니다!`);
  });

  // NPF sliders
  ['focal', 'aperture', 'pitch', 'crop'].forEach((k) => {
    $(`npf-${k}`).addEventListener('input', (e) => {
      state.npf[k] = Number(e.target.value);
      state.npf.presetId = 'custom';
      document.querySelectorAll('#npf-presets .chip').forEach((b) => b.classList.remove('active'));
      updateNPFResults();
      saveState(state);
    });
  });

  // Settings
  $('btn-use-gps').addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('이 브라우저는 GPS를 지원하지 않습니다.');
      return;
    }
    showToast('GPS 위치를 가져오는 중…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.location = {
          id: 'gps',
          name: '내 현재 위치',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          bortle: 'GPS',
          source: 'gps'
        };
        updateLocationUI();
        refreshNightPlan(true);
        saveState(state);
        showToast('현재 GPS 위치가 적용되었습니다!');
      },
      (err) => {
        showToast(`GPS 권한/신호 오류: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  $('calib-offset').value = state.manualOffsetDeg;
  $('calib-offset-val').textContent = `${state.manualOffsetDeg}°`;
  $('calib-offset').addEventListener('input', (e) => {
    state.manualOffsetDeg = Number(e.target.value);
    orientation.setManualOffset(state.manualOffsetDeg);
    $('calib-offset-val').textContent = `${state.manualOffsetDeg}°`;
    saveState(state);
  });

  $('fov-slider').value = state.fovDeg;
  $('fov-val').textContent = `${state.fovDeg}°`;
  $('fov-slider').addEventListener('input', (e) => {
    state.fovDeg = Number(e.target.value);
    $('fov-val').textContent = `${state.fovDeg}°`;
    saveState(state);
  });

  document.querySelectorAll('.lens-btns [data-fov]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.fovDeg = Number(btn.dataset.fov);
      $('fov-slider').value = state.fovDeg;
      $('fov-val').textContent = `${state.fovDeg}°`;
      saveState(state);
      showToast(`렌즈 화각 ${state.fovDeg}° 적용`);
    });
  });

  $('btn-reset-checklist').addEventListener('click', () => {
    state.checklist = DEFAULT_CHECKLIST.map((text, i) => ({ id: i, text, done: false }));
    renderChecklist();
    saveState(state);
    showToast('체크리스트를 초기화했습니다.');
  });
}

// Main 60fps animation loop
let lastFrame = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;

  if (state.playing) {
    state.timeOffsetMin += dt * 45; // ~45 min sky travel per real second
    if (state.timeOffsetMin > 720) state.timeOffsetMin = -720;
    state.date = new Date(state.baseNow.getTime() + state.timeOffsetMin * 60000);
    updateTimeUI();
    updateQuickStatus();
  }

  const basis = orientation.tick();
  renderer.render(state, basis, nightPlan);

  const center = orientation.getCenterAltAz();
  $('hud-az').textContent = `${Math.round(center.azDeg)}°`;
  $('hud-alt').textContent = `${Math.round(center.altDeg)}°`;

  const core = equatorialToHorizontal(GALACTIC_CENTER.raHours, GALACTIC_CENTER.decDeg, state.location.lat, state.location.lon, state.date);
  $('hud-core-alt').textContent = `${Math.round(core.altDeg)}°`;

  if (orientation.sensorEnabled && orientation.hasSensorSample) {
    $('mode-badge').textContent = '센서 연동';
  }

  requestAnimationFrame(loop);
}

// Init
applyNightMode();
renderLocationPresets();
renderLayerToggles();
renderChecklist();
renderNPF();
updateLocationUI();
updateTimeUI();
refreshNightPlan(true);
bindEvents();
requestAnimationFrame(loop);

// Register service worker for offline PWA support
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
