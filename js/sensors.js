/**
 * Sensor Fusion, Manual Sky Orientation & Camera AR Controller
 * Uses W3C Rz(alpha)*Rx(beta)*Ry(gamma) orthonormal basis (no gimbal lock at zenith)
 * with magnetic declination + manual offset rotation around zenith (Up).
 */

import { DEG, RAD, norm360 } from './astronomy.js';

function normalize(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

function rotateAroundZ(v, angleRad) {
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
}

function lerpVec(a, b, t) {
  return normalize([
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t
  ]);
}

/**
 * Build world ENU basis { right, up, forward } from manual Azimuth / Altitude (deg)
 */
export function basisFromAltAz(altDeg, azDeg) {
  const alt = Math.max(-89, Math.min(89, altDeg)) * DEG;
  const az = norm360(azDeg) * DEG;
  const cosAlt = Math.cos(alt);
  const forward = [cosAlt * Math.sin(az), cosAlt * Math.cos(az), Math.sin(alt)];
  const worldUp = [0, 0, 1];
  const right = normalize(cross(forward, worldUp));
  const up = normalize(cross(right, forward));
  return { right, up, forward };
}

/**
 * Build world ENU basis from W3C DeviceOrientation Euler angles (alpha, beta, gamma in deg)
 * and screen orientation angle.
 */
function basisFromDeviceOrientation(alphaDeg, betaDeg, gammaDeg, screenAngleDeg, isTrueNorth, declinationDeg, manualOffsetDeg) {
  const a = alphaDeg * DEG;
  const b = betaDeg * DEG;
  const g = gammaDeg * DEG;

  const cA = Math.cos(a), sA = Math.sin(a);
  const cB = Math.cos(b), sB = Math.sin(b);
  const cG = Math.cos(g), sG = Math.sin(g);

  // R = Rz(a) * Rx(b) * Ry(g)
  // Columns are device +X, +Y, +Z axes in world ENU frame
  const colX = [
    cA * cG - sA * sB * sG,
    sA * cG + cA * sB * sG,
    -cB * sG
  ];
  const colY = [
    -sA * cB,
    cA * cB,
    sB
  ];
  const colZ = [
    cA * sG + sA * sB * cG,
    sA * sG - cA * sB * cG,
    cB * cG
  ];

  // Rotate around screen Z by -screenAngle to handle landscape/portrait cleanly
  const sr = -screenAngleDeg * DEG;
  const cS = Math.cos(sr), sS = Math.sin(sr);
  let right = [colX[0] * cS + colY[0] * sS, colX[1] * cS + colY[1] * sS, colX[2] * cS + colY[2] * sS];
  let up = [-colX[0] * sS + colY[0] * cS, -colX[1] * sS + colY[1] * cS, -colX[2] * sS + colY[2] * cS];
  let forward = [-colZ[0], -colZ[1], -colZ[2]]; // Rear camera points out the back (-Z_dev)

  // Apply Magnetic Declination (Magnetic -> True North) + Manual user fine-tune offset
  // East-positive decl: Magnetic N is decl° clockwise from True N -> rotate CCW by -decl
  const totalYawFixRad = (-(isTrueNorth ? 0 : declinationDeg) - manualOffsetDeg) * DEG;
  if (Math.abs(totalYawFixRad) > 1e-5) {
    right = rotateAroundZ(right, totalYawFixRad);
    up = rotateAroundZ(up, totalYawFixRad);
    forward = rotateAroundZ(forward, totalYawFixRad);
  }

  forward = normalize(forward);
  right = normalize(cross(forward, up));
  up = normalize(cross(right, forward));
  return { right, up, forward };
}

export class OrientationController {
  constructor({ onStatusChange } = {}) {
    this.onStatusChange = onStatusChange || (() => {});
    this.sensorEnabled = false;
    this.locked = false;
    this.hasAbsolute = false;
    this.hasSensorSample = false;
    this.declinationDeg = -8.5; // Seoul default, updated from GPS/preset
    this.manualOffsetDeg = 0;

    // Manual pointing (fallback & drag exploration)
    this.manualAzDeg = 180;
    this.manualAltDeg = 28;

    // Current smoothed orthonormal basis
    this.basis = basisFromAltAz(this.manualAltDeg, this.manualAzDeg);
    this.targetBasis = this.basis;

    this._boundOrientation = this._handleOrientation.bind(this);
    this._boundAbsolute = (e) => this._handleOrientation(e, true);
  }

  setDeclination(deg) {
    this.declinationDeg = Number.isFinite(deg) ? deg : -8.5;
  }

  setManualOffset(deg) {
    this.manualOffsetDeg = Number.isFinite(deg) ? deg : 0;
  }

  setLocked(locked) {
    this.locked = Boolean(locked);
  }

  setManualTarget(altDeg, azDeg) {
    this.manualAltDeg = Math.max(-85, Math.min(89, altDeg));
    this.manualAzDeg = norm360(azDeg);
    if (!this.sensorEnabled || !this.hasSensorSample) {
      this.targetBasis = basisFromAltAz(this.manualAltDeg, this.manualAzDeg);
    }
  }

  dragBy(deltaXDeg, deltaYDeg) {
    if (this.locked) return;
    if (this.sensorEnabled && this.hasSensorSample) {
      // Allow horizontal fine-tune dragging directly on sky even in sensor mode
      this.manualOffsetDeg = Math.max(-30, Math.min(30, this.manualOffsetDeg - deltaXDeg * 0.4));
      return;
    }
    this.manualAzDeg = norm360(this.manualAzDeg - deltaXDeg);
    this.manualAltDeg = Math.max(-25, Math.min(89, this.manualAltDeg + deltaYDeg));
    this.targetBasis = basisFromAltAz(this.manualAltDeg, this.manualAzDeg);
  }

  async enableSensors() {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      this.onStatusChange('이 기기/브라우저는 방향 센서를 지원하지 않아 드래그 모드로 동작합니다.');
      return false;
    }

    // iOS 13+ explicit permission prompt
    if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const res = await window.DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') {
          this.onStatusChange('방향 센서 권한이 거부되었습니다. 드래그 모드로 탐색할 수 있습니다.');
          return false;
        }
      } catch (err) {
        this.onStatusChange('방향 센서 권한 요청 실패 (HTTPS 환경인지 확인하세요).');
        return false;
      }
    }

    this.sensorEnabled = true;
    this.hasSensorSample = false;
    window.addEventListener('deviceorientationabsolute', this._boundAbsolute, true);
    window.addEventListener('deviceorientation', this._boundOrientation, true);
    this.onStatusChange('센서 대기 중… 스마트폰을 하늘로 들어 보세요.');
    return true;
  }

  disableSensors() {
    this.sensorEnabled = false;
    this.hasAbsolute = false;
    this.hasSensorSample = false;
    window.removeEventListener('deviceorientationabsolute', this._boundAbsolute, true);
    window.removeEventListener('deviceorientation', this._boundOrientation, true);
    this.targetBasis = basisFromAltAz(this.manualAltDeg, this.manualAzDeg);
  }

  _handleOrientation(event, isAbsoluteEvent = false) {
    if (!this.sensorEnabled || this.locked) return;
    if (isAbsoluteEvent) this.hasAbsolute = true;
    // Ignore non-absolute events when absolute feed is active (Android Chrome)
    if (!isAbsoluteEvent && this.hasAbsolute && event.webkitCompassHeading == null) return;

    let alpha = event.alpha;
    let isTrueNorth = false;

    if (typeof event.webkitCompassHeading === 'number' && !Number.isNaN(event.webkitCompassHeading)) {
      alpha = norm360(360 - event.webkitCompassHeading);
      isTrueNorth = true; // iOS webkitCompassHeading is already referenced to True North when location granted
    } else if (alpha == null) {
      return;
    } else if (isAbsoluteEvent || event.absolute === true) {
      // Android deviceorientationabsolute reports magnetic north on most devices
      isTrueNorth = false;
    }

    const beta = event.beta ?? 90;
    const gamma = event.gamma ?? 0;
    const screenAngle = (window.screen?.orientation?.angle ?? window.orientation ?? 0) || 0;

    this.targetBasis = basisFromDeviceOrientation(
      alpha,
      beta,
      gamma,
      screenAngle,
      isTrueNorth,
      this.declinationDeg,
      this.manualOffsetDeg
    );

    if (!this.hasSensorSample) {
      this.hasSensorSample = true;
      this.basis = this.targetBasis;
      this.onStatusChange('실시간 센서 연동됨 (WMM 진북 보정 적용)');
    }
  }

  /**
   * Call once per animation frame for smooth slerp-like interpolation
   */
  tick() {
    if (this.locked) return this.basis;
    const alpha = this.sensorEnabled && this.hasSensorSample ? 0.24 : 0.28;
    const forward = lerpVec(this.basis.forward, this.targetBasis.forward, alpha);
    const upGuess = lerpVec(this.basis.up, this.targetBasis.up, alpha);
    const right = normalize(cross(forward, upGuess));
    const up = normalize(cross(right, forward));
    this.basis = { right, up, forward };
    return this.basis;
  }

  getCenterAltAz() {
    const f = this.basis.forward;
    return {
      altDeg: Math.asin(Math.max(-1, Math.min(1, f[2]))) * RAD,
      azDeg: norm360(Math.atan2(f[0], f[1]) * RAD)
    };
  }
}

export class CameraController {
  constructor(videoEl) {
    this.videoEl = videoEl;
    this.stream = null;
    this.active = false;
  }

  async start() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('이 브라우저는 카메라 API를 지원하지 않습니다.');
    }
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1920 },
        height: { ideal: 1080 }
      },
      audio: false
    });
    this.videoEl.srcObject = this.stream;
    await this.videoEl.play();
    this.videoEl.classList.remove('hidden');
    this.active = true;
  }

  stop() {
    if (this.stream) {
      for (const track of this.stream.getTracks()) track.stop();
      this.stream = null;
    }
    this.videoEl.srcObject = null;
    this.videoEl.classList.add('hidden');
    this.active = false;
  }
}
