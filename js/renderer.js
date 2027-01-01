/**
 * High-DPI 60fps HTML5 Canvas Sky Dome & AR Overlay Renderer
 * Supports Virtual Sky Mode, Transparent Camera AR Mode, Red Night-Vision Mode,
 * physically positioned Milky Way band + Galactic Core arc, constellations, stars,
 * accurate Moon phase rendering, planets, Messier DSOs, and tap hit-testing.
 */

import {
  DEG,
  GALACTIC_CENTER,
  altAzToEnu,
  equatorialToHorizontal,
  formatTimeHM,
  galacticToEquatorial,
  getMoonInfo,
  getPlanetaryPositions,
  getSunPosition
} from './astronomy.js';
import { CONSTELLATIONS, DSOS, STAR_MAP, STARS } from './catalog.js';

// Precompute Galactic Plane ribbon points (J2000 equatorial) once at module load
const MILKY_WAY_NODES = (() => {
  const nodes = [];
  for (let l = 0; l < 360; l += 5) {
    const eq = galacticToEquatorial(l, 0);
    // Brightness profile: peaks near l=0° (Sagittarius Galactic Core), secondary peak Cygnus l~80°
    const distFromCore = Math.min(l, 360 - l);
    const coreGlow = Math.exp(-(distFromCore * distFromCore) / (34 * 34));
    const cygnusGlow = 0.48 * Math.exp(-Math.pow(l - 78, 2) / (28 * 28));
    const carinaGlow = 0.35 * Math.exp(-Math.pow(l - 285, 2) / (30 * 30));
    const intensity = Math.min(1, 0.22 + coreGlow * 0.85 + cygnusGlow + carinaGlow);
    nodes.push({
      l,
      ra: eq.raHours,
      dec: eq.decDeg,
      intensity,
      isCoreRegion: distFromCore < 32
    });
  }
  return nodes;
})();

// Deterministic decorative background starfield (so Virtual Sky looks lush)
const BG_STARS = (() => {
  const list = [];
  let seed = 42197;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 420; i++) {
    const ra = rand() * 24;
    const u = rand() * 2 - 1;
    const dec = Math.asin(u) * (180 / Math.PI);
    const mag = 3.8 + rand() * 2.2;
    list.push({ ra, dec, mag, phase: rand() * Math.PI * 2 });
  }
  return list;
})();

export class SkyRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 1;
    this.height = 1;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.hitTargets = []; // updated every frame for tapping objects
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, rect.width || window.innerWidth);
    this.height = Math.max(1, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /**
   * Project world ENU unit vector into screen pixels using perspective/gnomonic projection
   */
  project(enu, basis, focalPx) {
    const cx = enu[0] * basis.right[0] + enu[1] * basis.right[1] + enu[2] * basis.right[2];
    const cy = enu[0] * basis.up[0] + enu[1] * basis.up[1] + enu[2] * basis.up[2];
    const cz = enu[0] * basis.forward[0] + enu[1] * basis.forward[1] + enu[2] * basis.forward[2];
    if (cz <= 0.06) return null; // behind camera / extreme angle clip

    const sx = this.width / 2 + (cx / cz) * focalPx;
    const sy = this.height / 2 - (cy / cz) * focalPx;
    if (sx < -220 || sx > this.width + 220 || sy < -220 || sy > this.height + 220) return null;
    return { x: sx, y: sy, depth: cz };
  }

  findHit(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let best = null;
    let bestDist = 34; // forgiving mobile touch target
    for (const t of this.hitTargets) {
      const d = Math.hypot(t.x - x, t.y - y);
      if (d < Math.min(bestDist, t.radius || 32)) {
        bestDist = d;
        best = t;
      }
    }
    return best;
  }

  render(state, basis, nightPlan) {
    const ctx = this.ctx;
    const { width, height } = this;
    const { date, location, fovDeg, arActive, nightMode, layers, selectedId } = state;

    const focalPx = (height / 2) / Math.tan((fovDeg * DEG) / 2);
    const nowSec = performance.now() / 1000;
    this.hitTargets = [];

    // 1. Background (sky gradient in Virtual mode, transparent/subtle tint in AR mode)
    const sun = getSunPosition(date, location.lat, location.lon);
    ctx.clearRect(0, 0, width, height);

    if (!arActive) {
      this._drawSkyBackground(ctx, sun.altDeg, nightMode);
    } else if (nightMode) {
      ctx.fillStyle = 'rgba(20, 0, 0, 0.28)';
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.fillStyle = 'rgba(4, 8, 22, 0.18)';
      ctx.fillRect(0, 0, width, height);
    }

    // 2. Optional Alt/Az grid
    if (layers.grid) {
      this._drawGrid(ctx, basis, focalPx, nightMode);
    }

    // 3. Milky Way Galactic Band (soft glowing nebula puffs along b=0°)
    if (layers.milkyway) {
      this._drawMilkyWayBand(ctx, date, location, basis, focalPx, nightMode, arActive);
    }

    // 4. Decorative background stars (virtual mode only, keeps AR clean)
    if (!arActive) {
      this._drawBackgroundStars(ctx, date, location, basis, focalPx, nightMode, nowSec);
    }

    // 5. Milky Way Tonight Galactic Core Trajectory Arc
    if (layers.mwArc && nightPlan) {
      this._drawGalacticCoreArc(ctx, nightPlan, basis, focalPx, nightMode, date);
    }

    // 6. Compute horizontal coords for catalog stars
    const starCoords = {};
    for (const s of STARS) {
      const hz = equatorialToHorizontal(s.ra, s.dec, location.lat, location.lon, date);
      const p = this.project(hz.enu, basis, focalPx);
      starCoords[s.id] = { star: s, hz, p };
    }

    // 7. Constellation lines & labels
    if (layers.constLines) {
      ctx.save();
      ctx.strokeStyle = nightMode ? 'rgba(255, 58, 58, 0.42)' : 'rgba(130, 185, 255, 0.44)';
      ctx.lineWidth = arActive ? 1.5 : 1.25;
      ctx.beginPath();
      for (const c of CONSTELLATIONS) {
        for (const [idA, idB] of c.lines) {
          const a = starCoords[idA]?.p;
          const b = starCoords[idB]?.p;
          if (!a || !b) continue;
          // avoid extreme edge stretching
          if (Math.hypot(a.x - b.x, a.y - b.y) > Math.max(width, height) * 0.9) continue;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    if (layers.constLabels) {
      ctx.save();
      ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const c of CONSTELLATIONS) {
        const anchor = starCoords[c.anchor];
        if (!anchor?.p || anchor.hz.altDeg < -4) continue;
        const lx = anchor.p.x;
        const ly = anchor.p.y - (c.id === 'sgr' ? 28 : 18);
        ctx.fillStyle = nightMode ? 'rgba(255, 76, 76, 0.85)' : 'rgba(155, 206, 255, 0.82)';
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 4;
        ctx.fillText(c.name, lx, ly);
        this.hitTargets.push({
          id: `const-${c.id}`,
          kind: 'constellation',
          data: c,
          hz: anchor.hz,
          x: lx,
          y: ly,
          radius: 30
        });
      }
      ctx.restore();
    }

    // 8. Catalog Stars
    for (const s of STARS) {
      const entry = starCoords[s.id];
      if (!entry?.p) continue;
      const { x, y } = entry.p;
      const below = entry.hz.altDeg < 0;
      const alphaScale = below ? 0.25 : 1;
      const radius = Math.max(1.4, Math.min(6.4, (4.3 - s.mag) * 1.15));
      const twinkle = s.mag < 1.8 ? 0.9 + 0.1 * Math.sin(nowSec * 2.2 + s.ra * 3) : 1;

      const color = nightMode ? '#ff3a3a' : s.color;
      ctx.save();
      ctx.globalAlpha = alphaScale * twinkle;

      // Halo for bright stars
      if (s.mag < 2.2) {
        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius * 3.6);
        grad.addColorStop(0, nightMode ? 'rgba(255,58,58,0.65)' : 'rgba(255,255,255,0.75)');
        grad.addColorStop(0.3, nightMode ? 'rgba(255,40,40,0.22)' : 'rgba(170,210,255,0.22)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius * 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      // Highlight selected star
      if (selectedId === s.id) {
        ctx.strokeStyle = nightMode ? '#ff6666' : '#ffd089';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(x, y, radius + 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Label bright stars
      if (layers.starLabels && (s.mag <= 1.98 || s.id === 'polaris' || s.id === 'alnasl')) {
        ctx.font = '500 10.5px -apple-system, BlinkMacSystemFont, "Noto Sans KR", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = nightMode ? 'rgba(255,95,95,0.88)' : 'rgba(240,246,255,0.86)';
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 3;
        ctx.fillText(s.shortName || s.name, x + radius + 5, y + 1);
      }

      ctx.restore();

      if (s.mag <= 2.6 || s.id === 'polaris' || s.id === 'alnasl') {
        this.hitTargets.push({
          id: s.id,
          kind: 'star',
          data: s,
          hz: entry.hz,
          x,
          y,
          radius: 24
        });
      }
    }

    // 9. DSOs (Galactic Core marker + Messier photography targets)
    if (layers.dso) {
      this._drawDSOs(ctx, date, location, basis, focalPx, nightMode, selectedId, nowSec, fovDeg);
    }

    // 10. Planets
    if (layers.dso) {
      const planets = getPlanetaryPositions(date, location.lat, location.lon);
      for (const pl of planets) {
        const p = this.project(pl.enu, basis, focalPx);
        if (!p) continue;
        const r = pl.id === 'venus' || pl.id === 'jupiter' ? 5.2 : 3.8;
        ctx.save();
        ctx.globalAlpha = pl.altDeg < 0 ? 0.3 : 1;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.8);
        g.addColorStop(0, nightMode ? 'rgba(255,60,60,0.85)' : pl.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = nightMode ? '#ff4a4a' : pl.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '700 11px -apple-system, BlinkMacSystemFont, "Noto Sans KR", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = nightMode ? '#ff6b6b' : '#ffe3ad';
        ctx.fillText(pl.name, p.x + r + 5, p.y + 4);
        ctx.restore();

        this.hitTargets.push({
          id: `planet-${pl.id}`,
          kind: 'planet',
          data: pl,
          hz: pl,
          x: p.x,
          y: p.y,
          radius: 28
        });
      }
    }

    // 11. Moon (with phase crescent) & Sun
    const moon = getMoonInfo(date, location.lat, location.lon);
    this._drawMoon(ctx, moon, basis, focalPx, nightMode, selectedId);
    this._drawSun(ctx, sun, basis, focalPx, nightMode);

    // 12. Horizon line & cardinal compass labels
    this._drawHorizon(ctx, basis, focalPx, nightMode, arActive);

    return { sun, moon };
  }

  _drawSkyBackground(ctx, sunAlt, nightMode) {
    const { width, height } = this;
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    if (nightMode) {
      grad.addColorStop(0, '#050000');
      grad.addColorStop(0.65, '#120000');
      grad.addColorStop(1, '#1d0202');
    } else if (sunAlt > -2) {
      grad.addColorStop(0, '#102854');
      grad.addColorStop(0.6, '#284a7a');
      grad.addColorStop(1, '#5d4a58');
    } else if (sunAlt > -12) {
      grad.addColorStop(0, '#060c1f');
      grad.addColorStop(0.62, '#101d3f');
      grad.addColorStop(1, '#2d2642');
    } else {
      grad.addColorStop(0, '#02040d');
      grad.addColorStop(0.55, '#070e22');
      grad.addColorStop(1, '#0e1730');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  _drawBackgroundStars(ctx, date, location, basis, focalPx, nightMode, nowSec) {
    ctx.save();
    for (const s of BG_STARS) {
      const hz = equatorialToHorizontal(s.ra, s.dec, location.lat, location.lon, date, false);
      if (hz.altDeg < -2) continue;
      const p = this.project(hz.enu, basis, focalPx);
      if (!p) continue;
      const twinkle = 0.65 + 0.35 * Math.sin(nowSec * 1.4 + s.phase);
      const r = Math.max(0.5, (6.5 - s.mag) * 0.42);
      ctx.fillStyle = nightMode
        ? `rgba(255, 58, 58, ${(0.28 * twinkle).toFixed(2)})`
        : `rgba(218, 232, 255, ${(0.42 * twinkle).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawMilkyWayBand(ctx, date, location, basis, focalPx, nightMode, arActive) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const scaleBoost = arActive ? 0.65 : 1.0;

    for (const node of MILKY_WAY_NODES) {
      const hz = equatorialToHorizontal(node.ra, node.dec, location.lat, location.lon, date, false);
      if (hz.altDeg < -12) continue;
      const p = this.project(hz.enu, basis, focalPx);
      if (!p) continue;

      const bandRadius = focalPx * (node.isCoreRegion ? 0.24 : 0.17);
      const alpha = node.intensity * (hz.altDeg < 0 ? 0.12 : 0.28) * scaleBoost;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, bandRadius);
      if (nightMode) {
        g.addColorStop(0, `rgba(255, 45, 45, ${(alpha * 0.7).toFixed(3)})`);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (node.isCoreRegion) {
        g.addColorStop(0, `rgba(255, 206, 140, ${(alpha * 0.88).toFixed(3)})`);
        g.addColorStop(0.45, `rgba(148, 132, 210, ${(alpha * 0.5).toFixed(3)})`);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        g.addColorStop(0, `rgba(145, 178, 255, ${(alpha * 0.55).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(92, 118, 198, ${(alpha * 0.25).toFixed(3)})`);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, bandRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawGalacticCoreArc(ctx, nightPlan, basis, focalPx, nightMode, activeDate) {
    ctx.save();
    const samples = nightPlan.samples;
    let started = false;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = nightMode ? 'rgba(255, 80, 80, 0.55)' : 'rgba(255, 208, 137, 0.58)';
    ctx.beginPath();

    for (const s of samples) {
      if (s.coreAlt < -2) {
        started = false;
        continue;
      }
      const p = this.project(altAzToEnu(s.coreAlt, s.coreAz), basis, focalPx);
      if (!p) {
        started = false;
        continue;
      }
      if (!started) {
        ctx.moveTo(p.x, p.y);
        started = true;
      } else {
        ctx.lineTo(p.x, p.y);
      }
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Hour markers along the arc
    ctx.font = '600 10px -apple-system, BlinkMacSystemFont, "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    for (const s of samples) {
      if (s.coreAlt < 1 || s.date.getMinutes() !== 0) continue;
      if (s.date.getHours() % 2 !== 0 && !s.isOptimal) continue;
      const p = this.project(altAzToEnu(s.coreAlt, s.coreAz), basis, focalPx);
      if (!p) continue;
      ctx.fillStyle = s.isOptimal
        ? (nightMode ? '#ff6464' : '#5be0a0')
        : (nightMode ? 'rgba(255,95,95,0.75)' : 'rgba(255,214,150,0.85)');
      ctx.beginPath();
      ctx.arc(p.x, p.y, s.isOptimal ? 4 : 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText(formatTimeHM(s.date), p.x, p.y - 9);
    }
    ctx.restore();
  }

  _drawDSOs(ctx, date, location, basis, focalPx, nightMode, selectedId, nowSec, fovDeg = 62) {
    for (const d of DSOS) {
      const hz = equatorialToHorizontal(d.ra, d.dec, location.lat, location.lon, date);
      const p = this.project(hz.enu, basis, focalPx);
      if (!p) continue;
      const isCore = d.kind === 'CORE';

      ctx.save();
      ctx.globalAlpha = hz.altDeg < 0 ? 0.35 : 1;

      if (isCore) {
        const pulse = 1 + 0.14 * Math.sin(nowSec * 2.5);
        ctx.strokeStyle = nightMode ? '#ff4a4a' : '#ffd089';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 13 * pulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = nightMode ? '#ff4a4a' : '#ffd089';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "Noto Sans KR", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★ 은하수 중심', p.x, p.y - 20);
      } else {
        ctx.strokeStyle = nightMode ? 'rgba(255,70,70,0.72)' : 'rgba(255,160,210,0.75)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        if (d.kind === 'GAL') {
          ctx.ellipse(p.x, p.y, 7, 3.5, -0.4, 0, Math.PI * 2);
        } else if (d.kind === 'NEB') {
          ctx.rect(p.x - 4.5, p.y - 4.5, 9, 9);
        } else {
          ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        }
        ctx.stroke();

        if (d.id !== 'm7' || fovDeg <= 50) {
          ctx.font = '500 10px -apple-system, BlinkMacSystemFont, "Noto Sans KR", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillStyle = nightMode ? 'rgba(255,95,95,0.82)' : 'rgba(255,196,225,0.82)';
          ctx.fillText(d.name, p.x + 8, p.y + 3);
        }
      }

      if (selectedId === d.id) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 19, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      this.hitTargets.push({
        id: d.id,
        kind: 'dso',
        data: d,
        hz,
        x: p.x,
        y: p.y,
        radius: isCore ? 36 : 26
      });
    }
  }

  _drawMoon(ctx, moon, basis, focalPx, nightMode, selectedId) {
    const p = this.project(moon.enu, basis, focalPx);
    if (!p) return;
    const r = 13;
    ctx.save();
    ctx.globalAlpha = moon.altDeg < 0 ? 0.25 : 1;

    // Glow
    const glow = ctx.createRadialGradient(p.x, p.y, r * 0.4, p.x, p.y, r * 3.1);
    glow.addColorStop(0, nightMode ? 'rgba(255,58,58,0.45)' : 'rgba(220,234,255,0.42)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 3.1, 0, Math.PI * 2);
    ctx.fill();

    // Dark disc
    ctx.fillStyle = nightMode ? '#280000' : '#1b2236';
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Lit phase (waxing lights right side, waning lights left side in Northern Hemisphere)
    const illum = moon.illumination;
    const waxing = moon.elongationDeg < 180;
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = nightMode ? '#ff5454' : '#f4f0de';
    // Base lit half
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, waxing ? -Math.PI / 2 : Math.PI / 2, waxing ? Math.PI / 2 : -Math.PI / 2);
    ctx.closePath();
    ctx.fill();
    // Terminator ellipse
    const k = Math.cos(moon.elongationDeg * DEG); // 1 new, 0 quarter, -1 full
    ctx.fillStyle = k > 0 ? (nightMode ? '#280000' : '#1b2236') : (nightMode ? '#ff5454' : '#f4f0de');
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, Math.abs(k) * r, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (selectedId === 'moon') {
      ctx.strokeStyle = nightMode ? '#ff7070' : '#ffd089';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r + 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.font = '700 11.5px -apple-system, BlinkMacSystemFont, "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = nightMode ? '#ff6464' : '#eef2ff';
    ctx.fillText(`달 (${Math.round(illum * 100)}%)`, p.x, p.y + r + 14);
    ctx.restore();

    this.hitTargets.push({
      id: 'moon',
      kind: 'moon',
      data: {
        name: `달 (${moon.phaseName})`,
        en: 'Moon',
        mag: -12.6,
        tip: `현재 조명률 ${moon.illuminationPct}%. 은하수 촬영 시 달이 지평선 아래에 있거나 25% 미만일 때가 최적입니다.`
      },
      hz: moon,
      x: p.x,
      y: p.y,
      radius: 30
    });
  }

  _drawSun(ctx, sun, basis, focalPx, nightMode) {
    if (sun.altDeg < -22) return;
    const p = this.project(sun.enu, basis, focalPx);
    if (!p) return;
    const r = 13;
    ctx.save();
    ctx.globalAlpha = sun.altDeg < 0 ? 0.35 : 0.95;
    const g = ctx.createRadialGradient(p.x, p.y, r * 0.3, p.x, p.y, r * 3.8);
    g.addColorStop(0, nightMode ? '#ff3a3a' : '#fff0b3');
    g.addColorStop(0.5, nightMode ? 'rgba(255,40,40,0.28)' : 'rgba(255,180,80,0.32)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '700 11px -apple-system, BlinkMacSystemFont, "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = nightMode ? '#ff5959' : '#ffd88c';
    ctx.fillText('태양', p.x, p.y + r + 13);
    ctx.restore();
  }

  _drawGrid(ctx, basis, focalPx, nightMode) {
    ctx.save();
    ctx.strokeStyle = nightMode ? 'rgba(255,48,48,0.14)' : 'rgba(130,165,235,0.14)';
    ctx.lineWidth = 1;

    // Altitude rings
    for (const alt of [15, 30, 45, 60, 75]) {
      ctx.beginPath();
      let started = false;
      for (let az = 0; az <= 360; az += 6) {
        const p = this.project(altAzToEnu(alt, az), basis, focalPx);
        if (!p) { started = false; continue; }
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    // Azimuth meridians
    for (let az = 0; az < 360; az += 45) {
      ctx.beginPath();
      let started = false;
      for (let alt = 0; alt <= 85; alt += 5) {
        const p = this.project(altAzToEnu(alt, az), basis, focalPx);
        if (!p) { started = false; continue; }
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawHorizon(ctx, basis, focalPx, nightMode, arActive) {
    ctx.save();
    // Horizon line
    ctx.strokeStyle = nightMode ? 'rgba(255, 58, 58, 0.45)' : 'rgba(124, 196, 255, 0.35)';
    ctx.lineWidth = arActive ? 1.8 : 1.2;
    ctx.beginPath();
    let started = false;
    for (let az = 0; az <= 360; az += 4) {
      const p = this.project(altAzToEnu(0, az), basis, focalPx);
      if (!p) { started = false; continue; }
      if (!started) { ctx.moveTo(p.x, p.y); started = true; }
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    // Cardinal & intercardinal labels
    const labels = [
      { az: 0, text: '북 N', major: true },
      { az: 45, text: '북동', major: false },
      { az: 90, text: '동 E', major: true },
      { az: 135, text: '남동', major: false },
      { az: 180, text: '남 S', major: true },
      { az: 225, text: '남서', major: false },
      { az: 270, text: '서 W', major: true },
      { az: 315, text: '북서', major: false }
    ];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const lb of labels) {
      const p = this.project(altAzToEnu(0, lb.az), basis, focalPx);
      if (!p) continue;
      ctx.font = lb.major
        ? '700 13px -apple-system, BlinkMacSystemFont, "Noto Sans KR", sans-serif'
        : '500 10.5px -apple-system, BlinkMacSystemFont, "Noto Sans KR", sans-serif';
      ctx.fillStyle = lb.az === 0
        ? (nightMode ? '#ff3a3a' : '#ff8a8a')
        : (nightMode ? 'rgba(255,80,80,0.85)' : 'rgba(200,225,255,0.82)');
      ctx.fillText(lb.text, p.x, p.y + 8);
    }
    ctx.restore();
  }
}
