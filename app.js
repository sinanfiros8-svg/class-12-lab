(function () {
  'use strict';

  const DATA = window.SALT_DATA;
  if (!DATA) return;

  // =========================================================================
  // 1. BENZENE LOADING OVERLAY
  // =========================================================================
  const appShell = document.getElementById('appShell');
  const loaderEl = document.getElementById('benzeneLoader');
  const startLoaderExit = () => {
    setTimeout(() => {
      if (!loaderEl) return;
      loaderEl.classList.add('is-done');
      setTimeout(() => { loaderEl.style.display = 'none'; }, 660);
    }, 900);
  };
  if (document.readyState === 'interactive' || document.readyState === 'complete') startLoaderExit();
  else document.addEventListener('DOMContentLoaded', startLoaderExit);

  const dismissRotateBtn = document.getElementById('dismissRotateBtn');
  const phoneNoticeBanner = document.getElementById('phoneNoticeBanner');
  const phoneNoticeDismiss = document.getElementById('phoneNoticeDismiss');
  const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  const isPhoneScreen = isTouchDevice && Math.min(window.screen.width || 999, window.screen.height || 999) < 600;

  function updatePhoneNotice() {
    if (!phoneNoticeBanner || !isPhoneScreen) return;
    let dismissed = false;
    try { dismissed = sessionStorage.getItem('phoneNoticeDismissed') === '1'; } catch (_) {}
    if (dismissed) {
      phoneNoticeBanner.classList.remove('open');
      phoneNoticeBanner.setAttribute('aria-hidden', 'true');
      return;
    }
    const portraitBlocked =
      window.matchMedia('(max-width: 760px) and (orientation: portrait)').matches &&
      !document.body.classList.contains('allow-portrait');
    const shouldShow = !portraitBlocked;
    phoneNoticeBanner.classList.toggle('open', shouldShow);
    phoneNoticeBanner.setAttribute('aria-hidden', String(!shouldShow));
  }

  if (dismissRotateBtn) {
    dismissRotateBtn.addEventListener('click', () => {
      document.body.classList.add('allow-portrait');
      updatePhoneNotice();
    });
  }
  if (phoneNoticeDismiss) {
    phoneNoticeDismiss.addEventListener('click', () => {
      try { sessionStorage.setItem('phoneNoticeDismissed', '1'); } catch (_) {}
      updatePhoneNotice();
    });
  }
  if (isPhoneScreen) {
    setTimeout(updatePhoneNotice, 1300);
  }

  // On touch devices in landscape, switch viewport meta to desktop 1280px so
  // mobile browsers render the full PC layout (splitting lines + all HUD parts).
  const viewportMeta = document.querySelector('meta[name="viewport"]');
  function syncMobileLandscapeViewport() {
    if (!viewportMeta || !isTouchDevice) return;
    const isLandscape = window.matchMedia('(orientation: landscape)').matches;
    const target = isLandscape ? 'width=1280' : 'width=device-width, initial-scale=1.0';
    if (viewportMeta.getAttribute('content') !== target) {
      viewportMeta.setAttribute('content', target);
      if (typeof resizeCanvases === 'function') setTimeout(resizeCanvases, 60);
    }
    updatePhoneNotice();
  }
  window.addEventListener('orientationchange', () => setTimeout(syncMobileLandscapeViewport, 80));
  window.addEventListener('resize', syncMobileLandscapeViewport);
  syncMobileLandscapeViewport();

  // =========================================================================
  // 2. KINETIC TEXT SCRAMBLE & LIVE CLOCK (from portfolio/index2.html)
  // =========================================================================
  const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/@._';

  function scrambleElement(el, targetText, duration = 380) {
    if (!el) return;
    const cleanTarget = targetText || '';
    if (el._scramRaf) cancelAnimationFrame(el._scramRaf);
    if (!cleanTarget) { el.textContent = ''; return; }
    const start = performance.now();
    const len = cleanTarget.length;
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const locked = Math.floor(p * len);
      let out = '';
      for (let i = 0; i < len; i++) {
        const ch = cleanTarget[i];
        if (ch === ' ' || ch === '\n' || i < locked) out += ch;
        else out += SCRAMBLE_CHARS[(i * 7 + Math.floor(now * 0.03)) % SCRAMBLE_CHARS.length];
      }
      el.textContent = out;
      if (p < 1) el._scramRaf = requestAnimationFrame(step);
      else { el.textContent = cleanTarget; el._scramRaf = 0; }
    };
    el._scramRaf = requestAnimationFrame(step);
  }

  const liveClockEl = document.getElementById('liveClock');
  function updateClock() {
    if (!liveClockEl) return;
    const d = new Date();
    const pad = (v) => String(v).padStart(2, '0');
    const tzPart = d.toTimeString().match(/\(([^)]+)\)/);
    let tzAbbr = 'IST';
    if (tzPart && tzPart[1]) {
      const initials = tzPart[1].split(/\s+/).map((w) => w[0]).join('');
      if (initials.length >= 2 && initials.length <= 5) tzAbbr = initials;
    }
    liveClockEl.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${tzAbbr}`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  // Procedural Barcode Strip on Home Bottom-Left (from index2.html)
  function drawBarcode() {
    const cv = document.getElementById('homeBarcode');
    if (!cv) return;
    const c = cv.getContext('2d');
    const isLight = document.body.classList.contains('lights-on');
    c.clearRect(0, 0, cv.width, cv.height);
    c.fillStyle = isLight ? '#0b0b0e' : '#f4f4f6';
    let cx = 0;
    let seed = 43;
    while (cx < cv.width) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const bw = 1 + (seed % 4);
      const gap = 2 + ((seed >> 4) % 4);
      if (cx + bw <= cv.width) c.fillRect(cx, 0, bw, cv.height);
      cx += bw + gap;
    }
  }
  drawBarcode();

  // =========================================================================
  // 3. SMALLER NEGATIVE MOTION-BLUR CURSOR + INVERTED HUD TAG
  // =========================================================================
  const cursorLayer = document.getElementById('cursorMotionBlur');
  const brainHudTag = document.getElementById('brainHudTag');
  const CURSOR_NODE_COUNT = 24;
  const CURSOR_DURATION_MS = 46;
  const CURSOR_STAGGER_DIV = 850;
  const cursorNodes = [];
  const pointerHistory = [];
  const cursorState = {
    active: false,
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
    lastTime: performance.now()
  };

  const coordHomeEl = document.getElementById('coordReadoutHome');
  const coordStudyEl = document.getElementById('coordReadoutStudy');
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (cursorLayer && isFinePointer) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < CURSOR_NODE_COUNT; i++) {
      const el = document.createElement('div');
      el.className = 'cursor-blur-node';
      frag.appendChild(el);
      cursorNodes.push({
        el,
        x: cursorState.x,
        y: cursorState.y,
        delayMs: (i / CURSOR_STAGGER_DIV) * 1000
      });
    }
    cursorLayer.appendChild(frag);

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const now = performance.now();
      if (!cursorState.active) {
        cursorState.active = true;
        for (let i = 0; i < cursorNodes.length; i++) {
          cursorNodes[i].x = e.clientX;
          cursorNodes[i].y = e.clientY;
          cursorNodes[i].el.style.transform = `translate3d(${e.clientX.toFixed(1)}px, ${e.clientY.toFixed(1)}px, 0)`;
        }
        pointerHistory.length = 0;
        cursorLayer.classList.add('visible');
      }
      cursorState.x = e.clientX;
      cursorState.y = e.clientY;
      pointerHistory.push({ t: now, x: e.clientX, y: e.clientY });
      const cutoff = now - 230;
      while (pointerHistory.length > 2 && pointerHistory[1].t < cutoff) pointerHistory.shift();

      const coordStr = `X: ${String(Math.round(e.clientX)).padStart(4, '0')} · Y: ${String(Math.round(e.clientY)).padStart(4, '0')}`;
      if (coordHomeEl) coordHomeEl.textContent = coordStr;
      if (coordStudyEl) coordStudyEl.textContent = coordStr;

      const tagHolder = e.target && e.target.closest ? e.target.closest('[data-hud-tag]') : null;
      const overInteractive = Boolean(e.target && e.target.closest && e.target.closest('button, a, input'));
      cursorLayer.classList.toggle('is-hovering', overInteractive);

      if (brainHudTag) {
        if (tagHolder) {
          brainHudTag.textContent = tagHolder.getAttribute('data-hud-tag') || 'OPEN';
          brainHudTag.style.transform = `translate3d(${(e.clientX + 16).toFixed(1)}px, ${(e.clientY + 14).toFixed(1)}px, 0)`;
          brainHudTag.classList.add('visible');
        } else {
          brainHudTag.classList.remove('visible');
        }
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      cursorState.active = false;
      cursorLayer.classList.remove('visible');
      clearCursorTooltip();
    });

    window.addEventListener('blur', () => {
      cursorState.active = false;
      cursorLayer.classList.remove('visible');
      clearCursorTooltip();
    });

    window.addEventListener('click', () => {
      clearCursorTooltip();
    }, true);
  }

  function clearCursorTooltip() {
    if (brainHudTag) brainHudTag.classList.remove('visible');
    if (cursorLayer) cursorLayer.classList.remove('is-hovering');
  }

  function samplePointerAt(targetTime) {
    const len = pointerHistory.length;
    if (len === 0) return { x: cursorState.x, y: cursorState.y };
    if (targetTime <= pointerHistory[0].t) return pointerHistory[0];
    if (targetTime >= pointerHistory[len - 1].t) return pointerHistory[len - 1];
    for (let i = len - 1; i > 0; i--) {
      const b = pointerHistory[i];
      const a = pointerHistory[i - 1];
      if (targetTime >= a.t && targetTime <= b.t) {
        const span = b.t - a.t;
        const frac = span > 0 ? (targetTime - a.t) / span : 1;
        return { x: a.x + (b.x - a.x) * frac, y: a.y + (b.y - a.y) * frac };
      }
    }
    return pointerHistory[len - 1];
  }

  function updateMotionBlurCursor(now) {
    if (!cursorState.active || cursorNodes.length === 0) return;
    const dt = Math.min(48, Math.max(1, now - cursorState.lastTime));
    cursorState.lastTime = now;
    const followAlpha = 1 - Math.exp(-dt / (CURSOR_DURATION_MS * 0.34));
    for (let i = 0; i < cursorNodes.length; i++) {
      const node = cursorNodes[i];
      const target = samplePointerAt(now - node.delayMs);
      node.x += (target.x - node.x) * followAlpha;
      node.y += (target.y - node.y) * followAlpha;
      node.el.style.transform = `translate3d(${node.x.toFixed(2)}px, ${node.y.toFixed(2)}px, 0)`;
    }
  }

  // =========================================================================
  // 4. GEOMETRY + PERIODIC PARTICLES + OCEAN WAVE + INDEX2 FLUID/GRAIN SHADER
  // =========================================================================
  const fallbackCanvas = document.getElementById('bgFallbackCanvas');
  const fluidOverlayCanvas = document.getElementById('fluidOverlayCanvas');
  const stage2dCanvas = document.createElement('canvas');

  const gl = fluidOverlayCanvas ? (
    fluidOverlayCanvas.getContext('webgl', {
      alpha: false, antialias: false, depth: false, stencil: false,
      premultipliedAlpha: false, preserveDrawingBuffer: false
    }) || fluidOverlayCanvas.getContext('experimental-webgl', { alpha: false })
  ) : null;

  const useWebGL = Boolean(gl);
  const drawCanvas = useWebGL ? stage2dCanvas : fallbackCanvas;
  const ctx2d = drawCanvas.getContext('2d', { alpha: false });

  // Exact index2.html FLUID_CFG defaults
  const FLUID_CFG = {
    fluidDistortion: 0.017,
    fluidChroma: 0.005,
    fluidRadius: 0.030,
    fluidDecay: 0.790,
    fluidAdvection: 0.22,
    fluidSpecular: 0.04,
    oceanWave: 1.00
  };

  const fluidPointer = {
    x: 0.5, y: 0.5, prevX: 0.5, prevY: 0.5,
    vx: 0, vy: 0, impulse: 0, active: false,
    normScreenX: 0.5, normScreenY: 0.5
  };

  window.addEventListener('pointermove', (e) => {
    const nx = Math.min(Math.max(e.clientX / Math.max(window.innerWidth, 1), 0), 1);
    const ny = 1.0 - Math.min(Math.max(e.clientY / Math.max(window.innerHeight, 1), 0), 1);
    if (!fluidPointer.active) {
      fluidPointer.prevX = nx;
      fluidPointer.prevY = ny;
      fluidPointer.active = true;
    }
    fluidPointer.x = nx;
    fluidPointer.y = ny;
    fluidPointer.normScreenX = nx;
    fluidPointer.normScreenY = 1.0 - ny;
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    fluidPointer.x = Math.min(Math.max(e.clientX / Math.max(window.innerWidth, 1), 0), 1);
    fluidPointer.y = 1.0 - Math.min(Math.max(e.clientY / Math.max(window.innerHeight, 1), 0), 1);
    fluidPointer.impulse = 1.0;
  }, { passive: true });

  const ELEMENTS = [
    ['1', 'H'], ['3', 'Li'], ['6', 'C'], ['7', 'N'], ['8', 'O'],
    ['11', 'Na'], ['12', 'Mg'], ['13', 'Al'], ['15', 'P'], ['16', 'S'],
    ['17', 'Cl'], ['19', 'K'], ['20', 'Ca'], ['24', 'Cr'], ['25', 'Mn'],
    ['26', 'Fe'], ['27', 'Co'], ['29', 'Cu'], ['30', 'Zn'], ['35', 'Br'],
    ['47', 'Ag'], ['53', 'I'], ['56', 'Ba'], ['82', 'Pb']
  ];

  function halton(index, base) {
    let f = 1, r = 0, i = index;
    while (i > 0) {
      f /= base;
      r += f * (i % base);
      i = Math.floor(i / base);
    }
    return r;
  }

  const particles = ELEMENTS.map((el, idx) => ({
    num: el[0],
    sym: el[1],
    x: 0.04 + halton(idx + 1, 2) * 0.92,
    y: 0.06 + halton(idx + 1, 3) * 0.78,
    vx: ((idx % 2 === 0 ? 1 : -1) * (0.005 + (idx % 5) * 0.0014) * 0.42),
    vy: ((idx % 3 === 0 ? -1 : 1) * (0.0035 + (idx % 4) * 0.0012) * 0.42),
    phase: idx * 0.72,
    size: 11.5 + (idx % 3) * 1.4
  }));

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (drawCanvas.width !== w || drawCanvas.height !== h) {
      drawCanvas.width = w;
      drawCanvas.height = h;
    }
    if (useWebGL && (fluidOverlayCanvas.width !== w || fluidOverlayCanvas.height !== h)) {
      fluidOverlayCanvas.width = w;
      fluidOverlayCanvas.height = h;
    }
  }
  window.addEventListener('resize', resizeCanvases);
  resizeCanvases();

  function renderAmbientScene(t, dtSec) {
    const w = drawCanvas.width;
    const h = drawCanvas.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const lightsOn = document.body.classList.contains('lights-on');
    const inkRGB = lightsOn ? '11, 11, 14' : '244, 244, 246';

    ctx2d.fillStyle = lightsOn ? '#f2f2f0' : '#050507';
    ctx2d.fillRect(0, 0, w, h);

    // 1. Minimal Straight-Line Architectural Geometry
    ctx2d.save();
    ctx2d.lineWidth = Math.max(1, 0.85 * dpr);
    const cols = 6;
    const rows = 4;

    ctx2d.strokeStyle = `rgba(${inkRGB}, 0.065)`;
    for (let i = 1; i < cols; i++) {
      const gx = (w / cols) * i;
      ctx2d.beginPath();
      ctx2d.moveTo(gx, 0);
      ctx2d.lineTo(gx, h);
      ctx2d.stroke();
    }
    for (let j = 1; j < rows; j++) {
      const gy = (h / rows) * j;
      ctx2d.beginPath();
      ctx2d.moveTo(0, gy);
      ctx2d.lineTo(w, gy);
      ctx2d.stroke();
    }

    ctx2d.strokeStyle = `rgba(${inkRGB}, 0.078)`;
    ctx2d.beginPath();
    ctx2d.moveTo(w * 0.08, h * 0.14);
    ctx2d.lineTo(w * 0.42, h * 0.86);
    ctx2d.moveTo(w * 0.92, h * 0.12);
    ctx2d.lineTo(w * 0.58, h * 0.88);
    ctx2d.stroke();

    ctx2d.strokeStyle = `rgba(${inkRGB}, 0.18)`;
    const tick = 4.5 * dpr;
    for (let i = 1; i < cols; i++) {
      for (let j = 1; j < rows; j++) {
        const cx = (w / cols) * i;
        const cy = (h / rows) * j;
        ctx2d.beginPath();
        ctx2d.moveTo(cx - tick, cy);
        ctx2d.lineTo(cx + tick, cy);
        ctx2d.moveTo(cx, cy - tick);
        ctx2d.lineTo(cx, cy + tick);
        ctx2d.stroke();
      }
    }
    ctx2d.restore();

    // 2. Periodic Table Element Particles
    ctx2d.save();
    const mx = fluidPointer.normScreenX * w;
    const my = fluidPointer.normScreenY * h;
    const inStudy = appShell && !appShell.classList.contains('is-home');
    const dimMul = inStudy ? 0.42 : 1.0;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx * dtSec;
      p.y += p.vy * dtSec;
      if (p.x < -0.04) p.x = 1.04;
      if (p.x > 1.04) p.x = -0.04;
      if (p.y < 0.02) p.y = 0.88;
      if (p.y > 0.90) p.y = 0.03;

      const px = p.x * w;
      const py = p.y * h + Math.sin(t * 0.6 + p.phase) * (5 * dpr);
      p._sx = px;
      p._sy = py;

      const dist = Math.hypot(px - mx, py - my);
      const near = Math.max(0, 1 - dist / (210 * dpr));
      const baseAlpha = (0.24 + 0.06 * Math.sin(t * 0.8 + p.phase) + near * 0.36) * dimMul;

      if (i > 0) {
        const prev = particles[i - 1];
        const linkDist = Math.hypot(px - prev._sx, py - prev._sy);
        if (linkDist < 240 * dpr) {
          ctx2d.strokeStyle = `rgba(${inkRGB}, ${((1 - linkDist / (240 * dpr)) * 0.08 * dimMul).toFixed(3)})`;
          ctx2d.lineWidth = Math.max(1, 0.7 * dpr);
          ctx2d.beginPath();
          ctx2d.moveTo(prev._sx, prev._sy);
          ctx2d.lineTo(px, py);
          ctx2d.stroke();
        }
      }

      ctx2d.fillStyle = `rgba(${inkRGB}, ${(baseAlpha * 0.56).toFixed(3)})`;
      ctx2d.font = `400 ${Math.round(8.5 * dpr)}px ui-monospace, "SF Mono", "JetBrains Mono", monospace`;
      ctx2d.fillText(p.num, px - 6 * dpr, py - 9 * dpr);

      ctx2d.fillStyle = `rgba(${inkRGB}, ${baseAlpha.toFixed(3)})`;
      ctx2d.font = `500 ${Math.round(p.size * dpr)}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
      ctx2d.fillText(p.sym, px - 6 * dpr, py + 4 * dpr);
    }
    ctx2d.restore();

    // 3. Delicate Ocean-Like Horizon Wave
    if (FLUID_CFG.oceanWave > 0.01) {
      ctx2d.save();
      const wm = FLUID_CFG.oceanWave * dimMul;
      const waveConfigs = [
        { baseY: 0.908, amp1: 8.5, amp2: 3.8, freq1: 0.0024, freq2: 0.0052, speed: 0.52, fill: `rgba(${inkRGB}, ${(0.018 * wm).toFixed(3)})`, stroke: `rgba(${inkRGB}, ${(0.12 * wm).toFixed(3)})` },
        { baseY: 0.928, amp1: 6.5, amp2: 3.2, freq1: 0.0031, freq2: 0.0064, speed: -0.40, fill: `rgba(56, 189, 248, ${(0.024 * wm).toFixed(3)})`, stroke: `rgba(${inkRGB}, ${(0.18 * wm).toFixed(3)})` },
        { baseY: 0.948, amp1: 5.0, amp2: 2.4, freq1: 0.0038, freq2: 0.0076, speed: 0.30, fill: `rgba(${inkRGB}, ${(0.022 * wm).toFixed(3)})`, stroke: `rgba(${inkRGB}, ${(0.10 * wm).toFixed(3)})` }
      ];
      const stepX = Math.max(8, Math.floor(w / 90));
      waveConfigs.forEach((wv) => {
        ctx2d.beginPath();
        const y0 = h * wv.baseY;
        for (let x = 0; x <= w + stepX; x += stepX) {
          const nx = x / dpr;
          const y = y0 + Math.sin(nx * wv.freq1 + t * wv.speed) * (wv.amp1 * dpr)
            + Math.cos(nx * wv.freq2 - t * wv.speed * 0.7) * (wv.amp2 * dpr);
          if (x === 0) ctx2d.moveTo(x, y);
          else ctx2d.lineTo(x, y);
        }
        ctx2d.strokeStyle = wv.stroke;
        ctx2d.lineWidth = Math.max(1, 0.85 * dpr);
        ctx2d.stroke();

        ctx2d.lineTo(w, h);
        ctx2d.lineTo(0, h);
        ctx2d.closePath();
        ctx2d.fillStyle = wv.fill;
        ctx2d.fill();
      });
      ctx2d.restore();
    }
  }

  // WebGL 2-Pass Fluid Distortion + Ocean-Swell + Analog Grain + Vignette (from index2.html)
  const fluidState = (() => {
    if (!gl) return null;
    const VERT_SRC = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;
    const FLUID_FRAG_SRC = `
      precision highp float;
      varying vec2 v_uv;
      uniform sampler2D u_prev;
      uniform vec2 u_texel;
      uniform float u_aspect;
      uniform vec2 u_mouse;
      uniform vec2 u_prevMouse;
      uniform vec2 u_mouseVel;
      uniform float u_radius;
      uniform float u_decay;
      uniform float u_advection;
      uniform float u_impulse;
      const float ZERO = 128.0 / 255.0;
      vec2 decodeVel(vec2 rg) { return (rg - vec2(ZERO)) * 2.0; }
      float distToSegment(vec2 p, vec2 a, vec2 b) {
        vec2 pa = p - a, ba = b - a;
        float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
        return length(pa - ba * h);
      }
      void main() {
        vec4 cur = texture2D(u_prev, v_uv);
        vec2 curVel = decodeVel(cur.rg);
        vec2 backUV = clamp(v_uv - curVel * u_texel * (u_advection * 5.2), vec2(0.002), vec2(0.998));
        vec4 adv = texture2D(u_prev, backUV);
        vec2 advVel = decodeVel(adv.rg);
        float advEnergy = adv.b;
        vec4 nL = texture2D(u_prev, backUV - vec2(u_texel.x, 0.0));
        vec4 nR = texture2D(u_prev, backUV + vec2(u_texel.x, 0.0));
        vec4 nB = texture2D(u_prev, backUV - vec2(0.0, u_texel.y));
        vec4 nT = texture2D(u_prev, backUV + vec2(0.0, u_texel.y));
        vec2 avgVel = (decodeVel(nL.rg) + decodeVel(nR.rg) + decodeVel(nB.rg) + decodeVel(nT.rg)) * 0.25;
        float avgEnergy = (nL.b + nR.b + nB.b + nT.b) * 0.25;
        vec2 vel = mix(advVel, avgVel, 0.22);
        float energy = mix(advEnergy, avgEnergy, 0.20);
        float curl = (decodeVel(nT.rg).x - decodeVel(nB.rg).x) - (decodeVel(nR.rg).y - decodeVel(nL.rg).y);
        vel += vec2(-vel.y, vel.x) * curl * 0.08 * u_advection;
        vel *= u_decay;
        energy *= (u_decay * 0.992);
        vec2 aspectScale = vec2(u_aspect, 1.0);
        vec2 p = v_uv * aspectScale;
        vec2 m0 = u_prevMouse * aspectScale;
        vec2 m1 = u_mouse * aspectScale;
        float d = distToSegment(p, m0, m1);
        float speed = length(u_mouseVel);
        float influence = exp(-(d * d) / max(u_radius * u_radius * 0.36, 1e-5));
        vel += clamp(u_mouseVel * 2.2, vec2(-1.0), vec2(1.0)) * influence * 0.65;
        float haloInfluence = exp(-(d * d) / max(u_radius * u_radius * 0.62, 1e-5));
        energy = clamp(energy + haloInfluence * min(speed * 2.8, 0.75), 0.0, 1.0);
        if (u_impulse > 0.001) {
          vec2 delta = p - m1;
          float dist = length(delta);
          float ring = exp(-pow((dist - u_radius * 0.55) / (u_radius * 0.35), 2.0));
          vel += (dist > 0.0001 ? normalize(delta) : vec2(0.0)) * ring * u_impulse * 0.55;
          energy = clamp(energy + ring * u_impulse * 0.85, 0.0, 1.0);
        }
        vel = clamp(vel, vec2(-1.0), vec2(1.0));
        if (abs(vel.x) < 0.006) vel.x = 0.0;
        if (abs(vel.y) < 0.006) vel.y = 0.0;
        if (energy < 0.004) energy = 0.0;
        gl_FragColor = vec4(vel * 0.5 + vec2(ZERO), energy, 1.0);
      }
    `;
    const DISPLAY_FRAG_SRC = `
      precision highp float;
      varying vec2 v_uv;
      uniform sampler2D u_scene;
      uniform sampler2D u_fluid;
      uniform vec2 u_resolution;
      uniform vec2 u_sceneSize;
      uniform vec2 u_fluidTexel;
      uniform float u_distortion;
      uniform float u_chroma;
      uniform float u_specular;
      uniform float u_oceanWave;
      uniform float uTime;
      uniform float uLightMode;
      const float ZERO = 128.0 / 255.0;
      vec2 decodeVel(vec2 rg) { return (rg - vec2(ZERO)) * 2.0; }
      float rand2(vec2 co) { return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453); }
      vec2 coverUV(vec2 uv) {
        float ca = u_resolution.x / max(u_resolution.y, 1.0);
        float ia = u_sceneSize.x / max(u_sceneSize.y, 1.0);
        vec2 sc = vec2(1.0);
        if (ca > ia) sc.y = ia / ca; else sc.x = ca / ia;
        vec2 c = (uv - 0.5) * sc + 0.5;
        return vec2(c.x, 1.0 - c.y);
      }
      void main() {
        vec4 fC = texture2D(u_fluid, v_uv);
        vec2 vel = decodeVel(fC.rg);
        float energy = fC.b;
        float eL = texture2D(u_fluid, v_uv - vec2(u_fluidTexel.x * 2.0, 0.0)).b;
        float eR = texture2D(u_fluid, v_uv + vec2(u_fluidTexel.x * 2.0, 0.0)).b;
        float eB = texture2D(u_fluid, v_uv - vec2(0.0, u_fluidTexel.y * 2.0)).b;
        float eT = texture2D(u_fluid, v_uv + vec2(0.0, u_fluidTexel.y * 2.0)).b;
        vec2 grad = vec2(eR - eL, eT - eB);
        vec2 disp = (vel * 0.85 + grad * 1.15) * u_distortion;

        float ow1 = sin(v_uv.x * 8.2 + uTime * 0.78 + v_uv.y * 2.6);
        float ow2 = cos(v_uv.y * 6.8 - uTime * 0.64 + v_uv.x * 2.4);
        float ow3 = sin((v_uv.x - v_uv.y) * 11.5 + uTime * 0.96);
        vec2 oceanDisp = vec2(ow1 * 0.55 + ow2 * 0.30 + ow3 * 0.22, ow2 * 0.55 - ow1 * 0.30 + ow3 * 0.22) * (0.0028 * u_oceanWave);
        vec2 warpedUV = v_uv - disp - oceanDisp;

        float activity = clamp(length(vel) * 1.15 + energy * 0.85 + length(grad) * 1.6, 0.0, 1.6);
        vec2 caDir = vel * 0.65 + grad * 1.45;
        float caLen = length(caDir);
        vec2 caUnit = caLen > 0.0005 ? (caDir / caLen) : vec2(0.707, 0.707);
        vec2 caOffset = caUnit * (u_chroma * activity * (0.45 + 0.55 * energy));

        vec3 color;
        if (activity > 0.002 && u_chroma > 0.00001) {
          vec3 colR = texture2D(u_scene, clamp(coverUV(warpedUV + caOffset * 1.15), 0.001, 0.999)).rgb;
          vec3 colG = texture2D(u_scene, clamp(coverUV(warpedUV),                   0.001, 0.999)).rgb;
          vec3 colB = texture2D(u_scene, clamp(coverUV(warpedUV - caOffset * 1.15), 0.001, 0.999)).rgb;
          color = vec3(colR.r, colG.g, colB.b);
        } else {
          color = texture2D(u_scene, clamp(coverUV(warpedUV), 0.001, 0.999)).rgb;
        }

        if (u_specular > 0.001 && (activity > 0.002 || u_oceanWave > 0.01)) {
          vec2 waveSlope = vec2(ow1 + ow3 * 0.4, ow2 - ow3 * 0.4) * (0.06 * u_oceanWave);
          vec3 nrm = normalize(vec3(-grad * 42.0 - waveSlope, 1.0));
          float spec = pow(max(0.0, dot(nrm, normalize(vec3(0.4, 0.55, 0.8)))), 14.0);
          color += vec3(spec * u_specular * (0.35 * clamp(activity, 0.0, 1.0) + 0.12 * u_oceanWave));
        }

        float grain = (rand2(v_uv + fract(uTime * 0.73)) - 0.5) * 0.018;
        color += grain;
        float dist = length(v_uv - 0.5);
        color *= 1.0 - smoothstep(0.55, 1.05, dist) * mix(0.22, 0.05, uLightMode);
        gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    }
    function link(vsSrc, fsSrc) {
      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
    }
    const fluidProg = link(VERT_SRC, FLUID_FRAG_SRC);
    const displayProg = link(VERT_SRC, DISPLAY_FRAG_SRC);
    if (!fluidProg || !displayProg) return null;

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

    const FLUID_W = 256, FLUID_H = 256;
    function createFluidFBO() {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      const init = new Uint8Array(FLUID_W * FLUID_H * 4);
      for (let i = 0; i < init.length; i += 4) { init[i] = 128; init[i + 1] = 128; init[i + 2] = 0; init[i + 3] = 255; }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FLUID_W, FLUID_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, init);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { tex, fb };
    }
    const sceneTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, sceneTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    fluidOverlayCanvas.classList.add('active');

    return {
      FLUID_W, FLUID_H, fluidProg, displayProg, quadBuf,
      fluidAttr: gl.getAttribLocation(fluidProg, 'a_pos'),
      displayAttr: gl.getAttribLocation(displayProg, 'a_pos'),
      fluidA: createFluidFBO(), fluidB: createFluidFBO(), sceneTex,
      fluidLocs: {
        u_prev: gl.getUniformLocation(fluidProg, 'u_prev'),
        u_texel: gl.getUniformLocation(fluidProg, 'u_texel'),
        u_aspect: gl.getUniformLocation(fluidProg, 'u_aspect'),
        u_mouse: gl.getUniformLocation(fluidProg, 'u_mouse'),
        u_prevMouse: gl.getUniformLocation(fluidProg, 'u_prevMouse'),
        u_mouseVel: gl.getUniformLocation(fluidProg, 'u_mouseVel'),
        u_radius: gl.getUniformLocation(fluidProg, 'u_radius'),
        u_decay: gl.getUniformLocation(fluidProg, 'u_decay'),
        u_advection: gl.getUniformLocation(fluidProg, 'u_advection'),
        u_impulse: gl.getUniformLocation(fluidProg, 'u_impulse')
      },
      displayLocs: {
        u_scene: gl.getUniformLocation(displayProg, 'u_scene'),
        u_fluid: gl.getUniformLocation(displayProg, 'u_fluid'),
        u_resolution: gl.getUniformLocation(displayProg, 'u_resolution'),
        u_sceneSize: gl.getUniformLocation(displayProg, 'u_sceneSize'),
        u_fluidTexel: gl.getUniformLocation(displayProg, 'u_fluidTexel'),
        u_distortion: gl.getUniformLocation(displayProg, 'u_distortion'),
        u_chroma: gl.getUniformLocation(displayProg, 'u_chroma'),
        u_specular: gl.getUniformLocation(displayProg, 'u_specular'),
        u_oceanWave: gl.getUniformLocation(displayProg, 'u_oceanWave'),
        uTime: gl.getUniformLocation(displayProg, 'uTime'),
        uLightMode: gl.getUniformLocation(displayProg, 'uLightMode')
      }
    };
  })();

  function renderFluidFrame(tSec) {
    if (!fluidState || !gl) return;
    const aspect = fluidOverlayCanvas.width / Math.max(fluidOverlayCanvas.height, 1);
    if (fluidPointer.active) {
      const dx = (fluidPointer.x - fluidPointer.prevX) * aspect;
      const dy = fluidPointer.y - fluidPointer.prevY;
      fluidPointer.vx = fluidPointer.vx * 0.35 + dx * 6.5 * 0.65;
      fluidPointer.vy = fluidPointer.vy * 0.35 + dy * 6.5 * 0.65;
    } else {
      fluidPointer.vx *= 0.7;
      fluidPointer.vy *= 0.7;
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fluidState.sceneTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, stage2dCanvas);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fluidState.fluidB.fb);
    gl.viewport(0, 0, fluidState.FLUID_W, fluidState.FLUID_H);
    gl.useProgram(fluidState.fluidProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, fluidState.quadBuf);
    gl.enableVertexAttribArray(fluidState.fluidAttr);
    gl.vertexAttribPointer(fluidState.fluidAttr, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fluidState.fluidA.tex);
    gl.uniform1i(fluidState.fluidLocs.u_prev, 0);
    gl.uniform2f(fluidState.fluidLocs.u_texel, 1.0 / fluidState.FLUID_W, 1.0 / fluidState.FLUID_H);
    gl.uniform1f(fluidState.fluidLocs.u_aspect, aspect);
    gl.uniform2f(fluidState.fluidLocs.u_mouse, fluidPointer.x, fluidPointer.y);
    gl.uniform2f(fluidState.fluidLocs.u_prevMouse, fluidPointer.prevX, fluidPointer.prevY);
    gl.uniform2f(fluidState.fluidLocs.u_mouseVel, fluidPointer.vx, fluidPointer.vy);
    gl.uniform1f(fluidState.fluidLocs.u_radius, FLUID_CFG.fluidRadius);
    gl.uniform1f(fluidState.fluidLocs.u_decay, FLUID_CFG.fluidDecay);
    gl.uniform1f(fluidState.fluidLocs.u_advection, FLUID_CFG.fluidAdvection);
    gl.uniform1f(fluidState.fluidLocs.u_impulse, fluidPointer.impulse);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    const tmp = fluidState.fluidA;
    fluidState.fluidA = fluidState.fluidB;
    fluidState.fluidB = tmp;
    fluidPointer.prevX = fluidPointer.x;
    fluidPointer.prevY = fluidPointer.y;
    fluidPointer.impulse *= 0.72;
    if (fluidPointer.impulse < 0.01) fluidPointer.impulse = 0;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, fluidOverlayCanvas.width, fluidOverlayCanvas.height);
    gl.useProgram(fluidState.displayProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, fluidState.quadBuf);
    gl.enableVertexAttribArray(fluidState.displayAttr);
    gl.vertexAttribPointer(fluidState.displayAttr, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fluidState.sceneTex);
    gl.uniform1i(fluidState.displayLocs.u_scene, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, fluidState.fluidA.tex);
    gl.uniform1i(fluidState.displayLocs.u_fluid, 1);
    gl.uniform2f(fluidState.displayLocs.u_resolution, fluidOverlayCanvas.width, fluidOverlayCanvas.height);
    gl.uniform2f(fluidState.displayLocs.u_sceneSize, stage2dCanvas.width, stage2dCanvas.height);
    gl.uniform2f(fluidState.displayLocs.u_fluidTexel, 1.0 / fluidState.FLUID_W, 1.0 / fluidState.FLUID_H);
    gl.uniform1f(fluidState.displayLocs.u_distortion, FLUID_CFG.fluidDistortion);
    gl.uniform1f(fluidState.displayLocs.u_chroma, FLUID_CFG.fluidChroma);
    gl.uniform1f(fluidState.displayLocs.u_specular, FLUID_CFG.fluidSpecular);
    gl.uniform1f(fluidState.displayLocs.u_oceanWave, FLUID_CFG.oceanWave);
    gl.uniform1f(fluidState.displayLocs.uTime, tSec);
    gl.uniform1f(fluidState.displayLocs.uLightMode, document.body.classList.contains('lights-on') ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  let lastFrameTime = performance.now();
  function tick(now) {
    const dtSec = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    const tSec = now * 0.001;
    renderAmbientScene(tSec, dtSec);
    if (useWebGL) renderFluidFrame(tSec);
    updateMotionBlurCursor(now);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // =========================================================================
  // 5. SEMANTIC CHEMICAL ICONOGRAPHY (Colored dot ONLY for precipitates)
  // =========================================================================
  const LIGHT_MODE_ACCENT_MAP = {
    '#e2e8f0': '#334155',
    '#f8fafc': '#334155',
    '#e0f2fe': '#334155',
    '#cbd5e1': '#475569',
    '#94a3b8': '#475569',
    '#facc15': '#a16207',
    '#eab308': '#a16207',
    '#fbbf24': '#b45309',
    '#86efac': '#15803d',
    '#4ade80': '#15803d',
    '#60a5fa': '#1d4ed8',
    '#fb7185': '#be123c',
    '#f472b6': '#be185d',
    '#d97706': '#b45309'
  };

  function resolveThemeColor(hex, isLight) {
    if (!hex) return isLight ? '#334155' : '#e2e8f0';
    if (!isLight) return hex;
    return LIGHT_MODE_ACCENT_MAP[hex.toLowerCase()] || hex;
  }

  function renderPhenomIcon(br, size = 18) {
    const c = br.colorHex || '#e2e8f0';
    const isLight = document.body.classList.contains('lights-on');
    const mutedStroke = isLight ? 'rgba(11, 11, 14, 0.44)' : 'rgba(244, 244, 246, 0.36)';
    const tubeStroke = isLight ? 'rgba(11, 11, 14, 0.72)' : 'rgba(244, 244, 246, 0.68)';
    const strokeCol = resolveThemeColor(c, isLight);

    switch (br.obsKind) {
      case 'ppt': {
        const dotPx = Math.round(size * 0.62);
        return `<span class="phenom-icon" title="Precipitate"><span class="ppt-dot" style="width:${dotPx}px;height:${dotPx}px;--phenom-color:${c};${br.pptRing ? `--ppt-ring:${br.pptRing};` : ''}"></span></span>`;
      }

      case 'ppt-curdy':
        return `
          <span class="phenom-icon" title="Curdy precipitate">
            <svg width="${size}" height="${size}" viewBox="0 0 18 18" fill="none">
              <circle cx="6.5" cy="7" r="3" fill="${c}" stroke="${isLight ? 'rgba(11,11,14,0.4)' : 'none'}" stroke-width="0.9"/>
              <circle cx="11.5" cy="9.5" r="2.7" fill="${c}" stroke="${isLight ? 'rgba(11,11,14,0.4)' : 'none'}" stroke-width="0.9" opacity="0.9"/>
              <circle cx="7.5" cy="12" r="2.3" fill="${c}" stroke="${isLight ? 'rgba(11,11,14,0.4)' : 'none'}" stroke-width="0.9" opacity="0.85"/>
            </svg>
          </span>`;

      case 'ppt-gel':
        return `
          <span class="phenom-icon" title="Gelatinous precipitate">
            <svg width="${size}" height="${size}" viewBox="0 0 18 18" fill="none">
              <path d="M5 10.5C5 7.5 7 5.5 9.5 5.5C12 5.5 13.5 7.8 13.5 10.2C13.5 12.2 11.8 13.5 9.2 13.5C6.8 13.5 5 12.4 5 10.5Z" fill="${c}" fill-opacity="0.72" stroke="${strokeCol}" stroke-width="1"/>
            </svg>
          </span>`;

      case 'ppt-spangles':
        return `
          <span class="phenom-icon" title="Golden spangles">
            <svg width="${size}" height="${size}" viewBox="0 0 18 18" fill="none">
              <path d="M9 2.2L10.6 7.4L15.8 9L10.6 10.6L9 15.8L7.4 10.6L2.2 9L7.4 7.4L9 2.2Z" fill="${c}" stroke="${isLight ? '#854d0e' : 'none'}" stroke-width="0.9"/>
            </svg>
          </span>`;

      case 'smell':
        return `
          <span class="phenom-icon" title="Odour / Smell">
            <svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="none">
              <path d="M4.5 15.5C6.5 16.8 13.5 16.8 15.5 15.5" stroke="${tubeStroke}" stroke-width="1.3" stroke-linecap="round"/>
              <path d="M6.2 12.5C5 10.5 7.6 8.8 6.4 6.8C5.8 5.8 6 4.8 6.7 4" stroke="${strokeCol}" stroke-width="1.4" stroke-linecap="round"/>
              <path d="M10 12.8C8.8 10.6 11.4 8.8 10.2 6.6C9.6 5.6 9.8 4.4 10.5 3.4" stroke="${strokeCol}" stroke-width="1.4" stroke-linecap="round"/>
              <path d="M13.8 12.5C12.6 10.5 15.2 8.8 14 6.8C13.4 5.8 13.6 4.8 14.3 4" stroke="${strokeCol}" stroke-width="1.4" stroke-linecap="round"/>
            </svg>
          </span>`;

      case 'gas':
        // Standard chemistry gas-evolution icon: test-tube rim + rising bubbles + upward evolution arrow ↑
        return `
          <span class="phenom-icon" title="Gas evolution (↑)">
            <svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="none">
              <path d="M5.5 12V15.5C5.5 16.9 6.6 18 8 18H9.2C10.6 18 11.7 16.9 11.7 15.5V12" stroke="${tubeStroke}" stroke-width="1.25" stroke-linecap="round"/>
              <line x1="4.7" y1="12" x2="12.5" y2="12" stroke="${tubeStroke}" stroke-width="1.25" stroke-linecap="round"/>
              <circle cx="7.4" cy="14.9" r="1.05" fill="${strokeCol}"/>
              <circle cx="9.8" cy="13.8" r="0.9" fill="${strokeCol}"/>
              <circle cx="8.4" cy="9.2" r="1.35" stroke="${strokeCol}" stroke-width="1.2"/>
              <circle cx="10.7" cy="6.2" r="1.05" stroke="${strokeCol}" stroke-width="1.2"/>
              <path d="M15.4 12.5V3.5M15.4 3.5L13.1 5.9M15.4 3.5L17.7 5.9" stroke="${strokeCol}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>`;

      case 'fumes':
        return `
          <span class="phenom-icon" title="Dense fumes">
            <svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="none">
              <path d="M7.2 13.5V16.2C7.2 17.3 8.1 18.2 9.2 18.2H10.8C11.9 18.2 12.8 17.3 12.8 16.2V13.5" stroke="${tubeStroke}" stroke-width="1.25" stroke-linecap="round"/>
              <path d="M5.2 11.2C4 11.2 3.2 10.3 3.4 9.1C3.6 8.1 4.5 7.4 5.5 7.4C6.1 5.5 7.9 4.3 9.9 4.5C11.8 4.7 13.2 6.2 13.4 7.8C14.9 7.8 16.2 8.9 16.2 10.4C16.2 11.7 15.1 12.5 13.7 12.5H6.2" fill="${strokeCol}" fill-opacity="0.16" stroke="${strokeCol}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>`;

      case 'flame':
        return `
          <span class="phenom-icon" title="Flame colour">
            <svg width="${size}" height="${size}" viewBox="0 0 18 18" fill="none">
              <path d="M9.4 2.3C10.4 5.2 13.4 6.8 13.4 10.3C13.4 13 11.5 15 9 15C6.5 15 4.6 13 4.6 10.4C4.6 8.2 6.1 6.6 7.1 5.3C7.4 6.7 8.1 7.3 8.6 7.5C8.1 5.8 8.3 3.8 9.4 2.3Z" fill="${strokeCol}" fill-opacity="0.32" stroke="${strokeCol}" stroke-width="1.3" stroke-linejoin="round"/>
            </svg>
          </span>`;

      case 'ash':
        return `
          <span class="phenom-icon" title="Charred ash">
            <svg width="${size}" height="${size}" viewBox="0 0 18 18" fill="none">
              <path d="M4.2 11.5L6.5 5.2L10.8 6.4L13.8 4.6L12.6 12.2L8.1 13.8L4.2 11.5Z" fill="${strokeCol}" fill-opacity="0.32" stroke="${strokeCol}" stroke-width="1.25" stroke-linejoin="round"/>
            </svg>
          </span>`;

      case 'solution':
        return `
          <span class="phenom-icon" title="Coloured solution">
            <svg width="${size}" height="${size}" viewBox="0 0 18 18" fill="none">
              <path d="M6.5 3V11.5C6.5 12.9 7.6 14 9 14C10.4 14 11.5 12.9 11.5 11.5V3" stroke="${tubeStroke}" stroke-width="1.2" stroke-linecap="round"/>
              <path d="M7.2 8.2H10.8V11.5C10.8 12.5 10 13.3 9 13.3C8 13.3 7.2 12.5 7.2 11.5V8.2Z" fill="${c}"/>
            </svg>
          </span>`;

      case 'ring':
        return `
          <span class="phenom-icon" title="Brown ring at junction">
            <svg width="${size}" height="${size}" viewBox="0 0 18 18" fill="none">
              <path d="M6.5 2.8V12.2C6.5 13.6 7.6 14.7 9 14.7C10.4 14.7 11.5 13.6 11.5 12.2V2.8" stroke="${tubeStroke}" stroke-width="1.2" stroke-linecap="round"/>
              <line x1="6.8" y1="9.2" x2="11.2" y2="9.2" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>
            </svg>
          </span>`;

      case 'none':
      default:
        return `
          <span class="phenom-icon" title="No reaction / Colourless">
            <svg width="${size}" height="${size}" viewBox="0 0 18 18" fill="none">
              <line x1="5" y1="9" x2="13" y2="9" stroke="${mutedStroke}" stroke-width="1.4" stroke-linecap="round"/>
            </svg>
          </span>`;
    }
  }

  function buildForkSvg(branches) {
    const count = branches.length;
    const w = 54, h = 100, midY = 50;
    const isLight = document.body.classList.contains('lights-on');
    const negStroke = isLight ? 'rgba(11, 11, 14, 0.30)' : 'rgba(244, 244, 246, 0.20)';
    const posFallback = isLight ? 'rgba(11, 11, 14, 0.72)' : 'rgba(244, 244, 246, 0.72)';

    const strokeFor = (br) => {
      if (!br.isPositive) return negStroke;
      return resolveThemeColor(br.colorHex, isLight) || posFallback;
    };

    if (count === 1) {
      const col = strokeFor(branches[0]);
      return `
        <svg class="fork-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" y1="${midY}" x2="${w - 4}" y2="${midY}" stroke="${col}" stroke-width="1.3"/>
          <path d="M${w - 9} ${midY - 4} L${w - 2} ${midY} L${w - 9} ${midY + 4}" fill="none" stroke="${col}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `;
    }

    const targets = count === 2 ? [25, 75] : count === 3 ? [18, 50, 82] : [13, 38, 63, 88];
    const paths = targets.map((ty, idx) => {
      const br = branches[idx];
      const stroke = strokeFor(br);
      return `
        <path d="M 0 ${midY} C 26 ${midY}, 26 ${ty}, ${w - 3} ${ty}" fill="none" stroke="${stroke}" stroke-width="1.25"/>
        <path d="M ${w - 8} ${ty - 3.5} L ${w - 2} ${ty} L ${w - 8} ${ty + 3.5}" fill="none" stroke="${stroke}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    }).join('');

    return `<svg class="fork-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>`;
  }

  const LANE_ARROW_SVG = `
    <svg width="24" height="14" viewBox="0 0 24 14" fill="none" aria-hidden="true">
      <path d="M1 7H21M21 7L16.5 2.8M21 7L16.5 11.2" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  // =========================================================================
  // 6. INDEX2.HTML LIQUID GLASS PHYSICS + HUD + ROUTING + SCHEMATIC RENDER
  // =========================================================================
  const catGlassHit = document.getElementById('catGlassHit');
  const catGlassWrap = document.getElementById('catGlassWrap');
  const catGlassThumb = document.getElementById('catGlassThumb');
  const catGlassRipple = document.getElementById('catGlassRipple');
  const catBtns = Array.from(catGlassWrap.querySelectorAll('.cat-glass-btn[data-category]'));

  const subGlassWrap = document.getElementById('subGlassWrap');
  const subGlass = document.getElementById('subGlass');
  const subGlassThumb = document.getElementById('subGlassThumb');
  const subBtns = Array.from(subGlass.querySelectorAll('.cat-glass-btn[data-submode]'));

  const backHomeBtn = document.getElementById('backHomeBtn');
  const hudContextLabel = document.getElementById('hudContextLabel');
  const schemeHead = document.getElementById('schemeHead');
  const inlineSymbolStrip = document.getElementById('inlineSymbolStrip');
  const schemeMap = document.getElementById('schemeMap');

  const homeGlassDock = document.getElementById('homeGlassDock');
  const homeGlassWrap = document.getElementById('homeGlassWrap');
  const homeGlassRipple = document.getElementById('homeGlassRipple');

  const homeIndexRows = Array.from(document.querySelectorAll('#homeIndex .index-row'));
  const homeKicker = document.getElementById('homeKicker');
  const homeDesc = document.getElementById('homeDesc');
  const HOME_INDEX_META = [
    {
      kicker: '{ 001 / 006 // PRELIMINARY }',
      desc: 'Dry preliminary inspection: salt colour, conc. HCl flame colours (Ba²⁺, Ca²⁺), and cobalt nitrate ash tests (Al³⁺, Zn²⁺, Mg²⁺).'
    },
    {
      kicker: '{ 002 / 006 // ANIONS (01–05) }',
      desc: 'Sequential wet & dry anion scheme: dil. HCl (CO₃²⁻), dil. H₂SO₄ (CH₃COO⁻), conc. H₂SO₄ (Cl⁻, NO₃⁻), and BaCl₂ (SO₄²⁻).'
    },
    {
      kicker: '{ 003 / 006 // ANION CONFIRMATORY }',
      desc: 'Specific confirmatory tests: BaCl₂ (CO₃²⁻), neutral FeCl₃ red solution (CH₃COO⁻), AgNO₃ curdy ppt (Cl⁻), Brown Ring (NO₃⁻), lead acetate (SO₄²⁻).'
    },
    {
      kicker: '{ 004 / 006 // CATION GROUPS 0–VI }',
      desc: 'Strict sequential group precipitation from Group 0 (NH₄⁺) through Group VI (Mg²⁺) using group reagents.'
    },
    {
      kicker: '{ 005 / 006 // CATION GROUP ANALYSIS }',
      desc: 'Ion-specific confirmatory tests inside each group: Nessler’s reagent, KI golden spangles, NaOH excess, K₂CrO₄, Magneson, and flame/ash checks.'
    },
    {
      kicker: '{ ★ / 006 // EXAM SHORTCUTS }',
      desc: 'Anion-to-Cation group skip matrix (colourless salt shortcuts & carbonate solubility fork) plus the Weak → Strong → Solution anion order ladder.'
    }
  ];

  homeIndexRows.forEach((row) => {
    row.addEventListener('pointerenter', () => {
      const idx = Number(row.dataset.idx || 0);
      homeIndexRows.forEach((r) => r.classList.toggle('active', r === row));
      const meta = HOME_INDEX_META[idx];
      if (meta) {
        scrambleElement(homeKicker, meta.kicker, 320);
        homeDesc.textContent = meta.desc;
      }
    });
    row.addEventListener('click', () => handleJumpKey(row.dataset.jump));
  });

  document.querySelectorAll('.home-cat-btn[data-jump]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (homeGlassRipple && homeGlassWrap) {
        const r = homeGlassWrap.getBoundingClientRect();
        homeGlassRipple.style.left = `${Math.max(0, Math.min(r.width, e.clientX - r.left))}px`;
        homeGlassRipple.style.top = `${Math.max(0, Math.min(r.height, e.clientY - r.top))}px`;
        homeGlassRipple.classList.remove('burst');
        void homeGlassRipple.offsetWidth;
        homeGlassRipple.classList.add('burst');
      }
      handleJumpKey(btn.dataset.jump);
    });
  });

  if (homeGlassDock && homeGlassWrap) {
    homeGlassDock.addEventListener('pointermove', (e) => {
      const r = homeGlassWrap.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1));
      homeGlassWrap.style.transform = `perspective(560px) translate3d(0, -3px, 0) rotateX(${(-ny * 7).toFixed(2)}deg) rotateY(${(nx * 7).toFixed(2)}deg)`;
    });
    homeGlassDock.addEventListener('pointerleave', () => {
      homeGlassWrap.style.transform = 'perspective(560px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg)';
    });
  }

  function handleJumpKey(key) {
    if (key === 'anion') setView('anion', 'scheme');
    else if (key === 'anion-confirmatory') setView('anion', 'confirmatory');
    else if (key === 'cation') setView('cation', 'scheme');
    else if (key === 'cation-confirmatory') setView('cation', 'confirmatory');
    else if (key === 'preliminary') setView('preliminary', 'scheme');
    else if (key === 'tips') setView('tips', 'scheme');
  }

  // Liquid Glass 3D tilt + ripple
  const glassUI = { hovered: false, pressed: false, tiltX: 0, tiltY: 0 };
  function applyGlassTransform() {
    const sc = glassUI.pressed ? 0.96 : 1;
    const lift = glassUI.hovered && !glassUI.pressed ? -4 : (glassUI.pressed ? -1 : 0);
    catGlassWrap.style.transform = `perspective(560px) translate3d(0, ${lift}px, 0) rotateX(${glassUI.tiltX.toFixed(2)}deg) rotateY(${glassUI.tiltY.toFixed(2)}deg) scale(${sc})`;
  }
  function triggerGlassRipple(clientX, clientY) {
    const r = catGlassWrap.getBoundingClientRect();
    const lx = Math.max(0, Math.min(r.width, clientX - r.left));
    const ly = Math.max(0, Math.min(r.height, clientY - r.top));
    catGlassRipple.style.left = `${lx}px`;
    catGlassRipple.style.top = `${ly}px`;
    catGlassRipple.classList.remove('burst');
    void catGlassRipple.offsetWidth;
    catGlassRipple.classList.add('burst');
  }
  catGlassHit.addEventListener('pointerenter', () => { glassUI.hovered = true; applyGlassTransform(); });
  catGlassHit.addEventListener('pointermove', (e) => {
    if (!glassUI.hovered) return;
    const r = catGlassWrap.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1));
    glassUI.tiltY = nx * 8;
    glassUI.tiltX = -ny * 8;
    applyGlassTransform();
  });
  catGlassHit.addEventListener('pointerleave', () => {
    glassUI.hovered = false; glassUI.pressed = false; glassUI.tiltX = 0; glassUI.tiltY = 0;
    applyGlassTransform();
  });
  catGlassHit.addEventListener('pointerdown', (e) => {
    glassUI.pressed = true;
    triggerGlassRipple(e.clientX, e.clientY);
    applyGlassTransform();
  });
  window.addEventListener('pointerup', () => {
    if (glassUI.pressed) { glassUI.pressed = false; applyGlassTransform(); }
  });

  const state = { category: null, submode: 'scheme', sheetTarget: null };

  function syncThumbs() {
    const activeCat = catBtns.find((b) => b.dataset.category === state.category);
    if (!activeCat) {
      catGlassThumb.classList.remove('visible');
    } else {
      catGlassThumb.style.width = `${activeCat.offsetWidth}px`;
      catGlassThumb.style.transform = `translate3d(${activeCat.offsetLeft - 4}px, 0, 0)`;
      catGlassThumb.classList.add('visible');
    }
    const activeSub = subBtns.find((b) => b.dataset.submode === state.submode);
    if (activeSub) {
      subGlassThumb.style.width = `${activeSub.offsetWidth}px`;
      subGlassThumb.style.transform = `translate3d(${activeSub.offsetLeft - 4}px, 0, 0)`;
      subGlassThumb.classList.add('visible');
    }
  }
  window.addEventListener('resize', syncThumbs);

  function setView(cat, submode = 'scheme') {
    clearCursorTooltip();
    state.category = cat;
    state.submode = submode;

    appShell.classList.toggle('is-home', !cat);
    document.body.classList.toggle('in-study', Boolean(cat));

    catBtns.forEach((b) => {
      const act = b.dataset.category === cat;
      b.classList.toggle('active', act);
      b.setAttribute('aria-selected', String(act));
    });

    const hasSub = cat === 'anion' || cat === 'cation';
    subGlassWrap.classList.toggle('open', hasSub);
    subBtns.forEach((b) => b.classList.toggle('active', b.dataset.submode === submode));

    if (!cat) {
      scrambleElement(hudContextLabel, 'EXAM STUDY ARCHIVE', 320);
      schemeHead.innerHTML = '';
      schemeMap.innerHTML = '';
      if (inlineSymbolStrip) inlineSymbolStrip.innerHTML = '';
    } else {
      const labelMap = {
        anion: submode === 'confirmatory' ? 'PART II // ANION CONFIRMATORY' : 'PART II // ANION SCHEME',
        cation: submode === 'confirmatory' ? 'PART III // CATION ANALYSIS' : 'PART III // CATION GROUPS',
        preliminary: 'PART I // PRELIMINARY TESTS',
        tips: '★ EXAM SHORTCUTS'
      };
      scrambleElement(hudContextLabel, labelMap[cat] || 'SALT ANALYSIS', 340);
      renderScheme();
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    requestAnimationFrame(syncThumbs);
  }

  catBtns.forEach((btn) => btn.addEventListener('click', (e) => {
    triggerGlassRipple(e.clientX, e.clientY);
    setView(btn.dataset.category, 'scheme');
  }));
  subBtns.forEach((btn) => btn.addEventListener('click', () => {
    if (!state.category) return;
    setView(state.category, btn.dataset.submode);
  }));
  backHomeBtn.addEventListener('click', () => setView(null));

  function applyHashRoute() {
    const h = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    if (h === 'anion') setView('anion', 'scheme');
    else if (h === 'anion-confirmatory') setView('anion', 'confirmatory');
    else if (h === 'cation') setView('cation', 'scheme');
    else if (h === 'cation-confirmatory') setView('cation', 'confirmatory');
    else if (h === 'preliminary') setView('preliminary', 'scheme');
    else if (h === 'tips') setView('tips', 'scheme');
    else if (h === 'guide') openSymbolGuide();
    else if (h === 'about') openAboutSheet();
  }
  window.addEventListener('hashchange', applyHashRoute);

  function esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  const CONF_LINK_ARROW_SVG = `<svg class="conf-link-arrow" width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 2V7.25H9.5M7.25 4.75L9.75 7.25L7.25 9.75" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  function buildBranchLaneHtml(br) {
    const posCls = br.isPositive ? 'is-positive' : '';
    const isLight = document.body.classList.contains('lights-on');
    const accentHex = resolveThemeColor(br.colorHex, isLight);
    const confBtn = br.isPositive && (br.confirmatoryKey || br.confirmatoryGroup)
      ? `<button class="conf-link-btn" type="button" data-conf-key="${br.confirmatoryKey || ''}" data-conf-group="${br.confirmatoryGroup || ''}" data-hud-tag="PEEK TEST">${CONF_LINK_ARROW_SVG}<span>CONFIRMATORY</span></button>`
      : '';
    const ionTag = br.ionSymbol ? `<span class="ion-tag">${esc(br.ionSymbol)}</span>` : '';
    const norm = (s) => String(s || '').toLowerCase().replace(/^(a|an)\s+/g, '').replace(/\s+is\s+(formed|produced)\.?$/g, '').replace(/\.$/, '').trim();
    const showExact = Boolean(br.observation && norm(br.observation) !== norm(br.shortObs));

    return `
      <div class="branch-lane ${posCls}" style="--phenom-color:${br.colorHex};--phenom-accent:${accentHex};">
        <div class="obs-cell">
          ${renderPhenomIcon(br)}
          <div class="obs-copy">
            <span class="obs-title">${esc(br.shortObs)}</span>
            ${showExact ? `<span class="obs-exact">${esc(br.observation)}</span>` : ''}
          </div>
        </div>
        <div class="lane-arrow">${LANE_ARROW_SVG}</div>
        <div class="inf-cell">
          <span class="inf-text">${esc(br.inference)}</span>
          ${ionTag}
          ${confBtn}
        </div>
      </div>
    `;
  }

  function createStepRow(step, idx) {
    const row = document.createElement('div');
    row.className = 'step-row';
    row.style.animationDelay = `${Math.min(idx * 45, 260)}ms`;
    row.innerHTML = `
      <div class="reagent-col">
        <span class="step-index">${esc(step.no)}</span>
        <div class="reagent-content">
          ${step.groupTitle ? `<span class="group-kicker">${esc(step.groupTitle)}</span>` : ''}
          <div class="reagent-name">${esc(step.shortReagent)}</div>
          <p class="reagent-detail">${esc(step.experiment)}</p>
        </div>
      </div>
      <div class="fork-col">${buildForkSvg(step.branches)}</div>
      <div class="branches-col">${step.branches.map(buildBranchLaneHtml).join('')}</div>
    `;
    row.querySelectorAll('.conf-link-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.confKey) openAnionSheet(btn.dataset.confKey);
        else if (btn.dataset.confGroup) openCationSheet(btn.dataset.confGroup);
      });
    });
    return row;
  }

  function renderInlineSymbolStrip() {
    if (!inlineSymbolStrip) return;
    inlineSymbolStrip.innerHTML = `
      <div class="strip-items">
        <span class="strip-chip">${renderPhenomIcon({ obsKind: 'ppt', colorHex: '#f8fafc' }, 15)} PRECIPITATE (COLOURED DOT)</span>
        <span class="strip-chip">${renderPhenomIcon({ obsKind: 'gas', colorHex: '#e2e8f0' }, 15)} GAS EVOLUTION (↑)</span>
        <span class="strip-chip">${renderPhenomIcon({ obsKind: 'fumes', colorHex: '#e2e8f0' }, 15)} FUMES</span>
        <span class="strip-chip">${renderPhenomIcon({ obsKind: 'smell', colorHex: '#fbbf24' }, 15)} SMELL</span>
        <span class="strip-chip">${renderPhenomIcon({ obsKind: 'flame', colorHex: '#86efac' }, 15)} FLAME</span>
        <span class="strip-chip">${renderPhenomIcon({ obsKind: 'ash', colorHex: '#60a5fa' }, 15)} ASH</span>
        <span class="strip-chip">${renderPhenomIcon({ obsKind: 'ring', colorHex: '#b45309' }, 15)} SOLUTION / RING</span>
        <span class="strip-chip">${renderPhenomIcon({ obsKind: 'none' }, 15)} NEGATIVE</span>
      </div>
      <button class="strip-guide-btn" id="inlineGuideBtn" data-hud-tag="VISUAL KEY" type="button">? VISUAL GUIDE</button>
    `;
    const btn = document.getElementById('inlineGuideBtn');
    if (btn) btn.addEventListener('click', openSymbolGuide);
  }

  function renderSchemeHead(kicker, title, subtitle, rightHtml) {
    schemeHead.innerHTML = `
      <span class="brk tl"></span><span class="brk tr"></span>
      <span class="brk bl"></span><span class="brk br"></span>
      <div>
        <div class="scheme-kicker">${esc(kicker)}</div>
        <h2 class="scheme-head-title">${esc(title)}</h2>
        <p class="scheme-head-sub">${esc(subtitle)}</p>
      </div>
      <div class="scheme-col-labels">${rightHtml || '<span>REAGENT</span><span>→</span><span>OBSERVATION</span><span>→</span><span>INFERENCE</span>'}</div>
    `;
    renderInlineSymbolStrip();
  }

  function renderTipsView() {
    const tips = DATA.tips;
    renderSchemeHead(
      '{ ★ HIGHLIGHTED // EXAM SHORTCUTS }',
      tips.title,
      tips.subtitle,
      '<span>ANION</span><span>→</span><span>CATION SKIP MATRIX</span><span>·</span><span>STRENGTH LADDER</span>'
    );
    if (inlineSymbolStrip) inlineSymbolStrip.innerHTML = '';

    // 1. Universal Colourless Salt Callout
    const banner = document.createElement('div');
    banner.className = 'tips-banner';
    banner.innerHTML = `
      <div class="tips-banner-left">
        <span class="tips-banner-tag">RULE #0</span>
        <span class="tips-banner-text"><strong>Colourless Salt Shortcut:</strong> ${esc(tips.universalRule)}</span>
      </div>
      <span class="skip-grp2-pill">× SKIP GRP II (Cu²⁺)</span>
    `;
    schemeMap.appendChild(banner);

    // 2. Visual Anion -> Cation Skip Matrix Header
    const sec1 = document.createElement('div');
    sec1.className = 'tips-section-bar';
    sec1.innerHTML = `
      <h3 class="tips-section-title">1. Anion Confirmed → Skip Cation Groups</h3>
      <div class="tips-matrix-legend">
        <span class="tips-legend-pill"><span class="legend-box is-skip"></span>Skip</span>
        <span class="tips-legend-pill"><span class="legend-box is-check"></span>Check</span>
        <span class="tips-legend-pill"><span class="legend-box is-common"></span>Most Common</span>
        <span class="tips-legend-pill"><span class="legend-box is-direct"></span>Soluble Only</span>
      </div>
    `;
    schemeMap.appendChild(sec1);

    // Matrix Rows
    tips.skipMatrix.forEach((row, idx) => {
      const el = document.createElement('article');
      el.className = 'skip-row';
      el.style.animationDelay = `${Math.min(idx * 45, 240)}ms`;

      const cellsHtml = tips.cationGroups.map((g) => {
        const isSkip = row.skipGroups.includes(g.id);
        const override = row.groupOverrides && row.groupOverrides[g.id];
        let cls, stateLbl;
        if (isSkip) {
          cls = 'is-skip';
          stateLbl = '× SKIP';
        } else if (override) {
          cls = override.cls;
          stateLbl = override.lbl;
        } else if (row.commonGroups.includes(g.id)) {
          cls = 'is-common';
          stateLbl = '★ COMMON';
        } else {
          cls = 'is-check';
          stateLbl = '✓ CHECK';
        }
        return `
          <div class="grp-cell ${cls}">
            <span class="grp-id">${esc(g.label)}</span>
            <span class="grp-ion">${esc(g.ion)}</span>
            <span class="grp-state">${stateLbl}</span>
          </div>
        `;
      }).join('');

      const forkHtml = row.solubilityFork ? `
        <div class="solubility-fork">
          ${row.solubilityFork.map((f) => `
            <div class="sol-branch ${f.isDirect ? 'is-direct' : ''}">
              <span class="sol-head">${esc(f.branch)} → ${esc(f.skip)}</span>
              <span class="sol-detail">Result: <strong>${esc(f.target)}</strong></span>
            </div>
          `).join('')}
        </div>
      ` : '';

      el.innerHTML = `
        <div class="skip-left">
          <span class="step-index">${esc(row.no)}</span>
          <div class="skip-meta">
            <div class="skip-anion-head">
              <span class="skip-anion-name">${esc(row.anion)}</span>
              <span class="ion-tag">${esc(row.ionSymbol)}</span>
            </div>
            <div class="skip-summary-lines">
              <span><strong>Skip:</strong> ${esc(row.skipText)}</span>
              <span><strong>Check:</strong> ${esc(row.checkText)}</span>
            </div>
            <span class="common-chip">★ ${esc(row.commonNote)}</span>
          </div>
        </div>
        <div class="skip-right">
          <div class="group-strip-7">${cellsHtml}</div>
          ${forkHtml}
        </div>
      `;
      schemeMap.appendChild(el);
    });

    // 3. Anion Order Shortcut (Weak -> Strong -> Solution)
    const sec2 = document.createElement('div');
    sec2.className = 'tips-section-bar';
    sec2.innerHTML = `
      <h3 class="tips-section-title">2. Anion Order Shortcut</h3>
      <div class="ladder-flow-track">
        <span class="tier-pill tier-weak">WEAK ACID</span>
        <span>──▶</span>
        <span class="tier-pill tier-strong">STRONG ACID</span>
        <span>──▶</span>
        <span class="tier-pill tier-solution">SOLUTION</span>
      </div>
    `;
    schemeMap.appendChild(sec2);

    const ladder = document.createElement('div');
    ladder.className = 'ladder-grid';
    ladder.innerHTML = tips.anionLadder.map((step) => `
      <div class="ladder-card">
        <div>
          <div class="ladder-top">
            <span class="step-index">${esc(step.no)}</span>
            <span class="tier-pill tier-${step.tierTone}">${esc(step.tier)}</span>
          </div>
          <div class="ladder-reagent" style="margin-top:10px;">${esc(step.reagent)}</div>
        </div>
        <div class="ladder-cue">
          ${renderPhenomIcon({ obsKind: step.obsKind, colorHex: step.colorHex }, 18)}
          <span>${esc(step.cue)}</span>
        </div>
        <div class="ladder-foot">
          <span class="ladder-anion-name">${esc(step.anionName)}</span>
          <span class="ion-tag">${esc(step.ionSymbol)}</span>
        </div>
      </div>
    `).join('');
    schemeMap.appendChild(ladder);
  }

  function renderScheme() {
    schemeMap.innerHTML = '';

    if (state.category === 'tips') {
      renderTipsView();
      return;
    }

    if (state.category === 'preliminary') {
      const cat = DATA.preliminary;
      renderSchemeHead('{ 001 / PART I // DRY TESTS }', cat.title, cat.subtitle);
      cat.steps.forEach((s, i) => schemeMap.appendChild(createStepRow(s, i)));
      return;
    }

    if (state.category === 'anion') {
      const cat = DATA.anion;
      const isConf = state.submode === 'confirmatory';
      renderSchemeHead(
        isConf ? '{ 003 / PART II // CONFIRMATORY }' : '{ 002 / PART II // ANION SCHEME }',
        isConf ? 'Confirmatory Tests for Anions' : cat.title,
        isConf ? 'Specific confirmatory test for each identified anion.' : cat.subtitle
      );
      if (!isConf) {
        cat.steps.forEach((s, i) => schemeMap.appendChild(createStepRow(s, i)));
      } else {
        cat.confirmatory.forEach((item, idx) => {
          const row = document.createElement('div');
          row.className = 'step-row';
          row.id = `conf-${item.key}`;
          row.style.animationDelay = `${Math.min(idx * 45, 260)}ms`;
          const br = {
            obsKind: item.obsKind, shortObs: item.shortObs, observation: item.observation,
            inference: item.inference, isPositive: true, ionSymbol: item.ionSymbol, colorHex: item.colorHex
          };
          row.innerHTML = `
            <div class="reagent-col">
              <span class="step-index">0${idx + 1}</span>
              <div class="reagent-content">
                <span class="group-kicker">${esc(item.ionSymbol)}</span>
                <div class="reagent-name">${esc(item.shortReagent)}</div>
                <p class="reagent-detail">${esc(item.experiment)}</p>
              </div>
            </div>
            <div class="fork-col">${buildForkSvg([br])}</div>
            <div class="branches-col">${buildBranchLaneHtml(br)}</div>
          `;
          schemeMap.appendChild(row);
        });
      }
      return;
    }

    if (state.category === 'cation') {
      const cat = DATA.cation;
      const isConf = state.submode === 'confirmatory';
      renderSchemeHead(
        isConf ? '{ 005 / PART III // GROUP ANALYSIS }' : '{ 004 / PART III // CATION GROUPS }',
        isConf ? 'Group-wise Cation Analysis' : cat.title,
        isConf ? 'Identification and confirmatory reactions for Groups Zero through Six.' : cat.subtitle
      );
      if (!isConf) {
        cat.steps.forEach((s, i) => schemeMap.appendChild(createStepRow(s, i)));
      } else {
        cat.groups.forEach((grp, idx) => {
          const block = document.createElement('section');
          block.className = 'conf-group-block';
          block.id = `conf-${grp.key}`;
          block.style.animationDelay = `${Math.min(idx * 45, 260)}ms`;
          block.innerHTML = `
            <div class="conf-group-titlebar">
              <h3>${esc(grp.title)}</h3>
              <span class="ion-tag">${esc(grp.ionSymbol)}</span>
            </div>
          `;
          grp.tests.forEach((tst, tIdx) => block.appendChild(createStepRow(tst, tIdx)));
          schemeMap.appendChild(block);
        });
      }
    }
  }

  // =========================================================================
  // 7. LIGHTS ON/OFF & FLUID FX SETTINGS PANEL (from index2.html)
  // =========================================================================
  const lightsBtn = document.getElementById('lightsToggle');
  let lightsOn = false;
  lightsBtn.addEventListener('click', () => {
    lightsOn = !lightsOn;
    document.body.classList.toggle('lights-on', lightsOn);
    lightsBtn.textContent = lightsOn ? 'LIGHTS OFF' : 'LIGHTS ON';
    drawBarcode();
    if (state.category) renderScheme();
    if (guideBackdrop && guideBackdrop.classList.contains('open')) renderSymbolGuideBody();
  });

  const fluidPanel = document.getElementById('fluidSettingsPanel');
  const fluidPanelBtn = document.getElementById('fluidPanelToggle');
  const fluidPanelClose = document.getElementById('fluidPanelClose');

  const fluidControls = [
    ['rngFluidDistortion', 'valFluidDistortion', 'fluidDistortion', 3],
    ['rngFluidChroma', 'valFluidChroma', 'fluidChroma', 3],
    ['rngFluidRadius', 'valFluidRadius', 'fluidRadius', 3],
    ['rngFluidDecay', 'valFluidDecay', 'fluidDecay', 3],
    ['rngFluidAdvection', 'valFluidAdvection', 'fluidAdvection', 2],
    ['rngFluidSpecular', 'valFluidSpecular', 'fluidSpecular', 2],
    ['rngOceanWave', 'valOceanWave', 'oceanWave', 2]
  ];

  function syncFluidPanelUI() {
    fluidControls.forEach(([rngId, valId, key, dec]) => {
      document.getElementById(rngId).value = String(FLUID_CFG[key]);
      document.getElementById(valId).textContent = FLUID_CFG[key].toFixed(dec);
    });
  }

  fluidControls.forEach(([rngId, valId, key, dec]) => {
    document.getElementById(rngId).addEventListener('input', (e) => {
      FLUID_CFG[key] = parseFloat(e.target.value);
      document.getElementById(valId).textContent = FLUID_CFG[key].toFixed(dec);
    });
  });

  const FLUID_PRESETS = {
    subtle: { fluidDistortion: 0.010, fluidChroma: 0.002, fluidRadius: 0.040, fluidDecay: 0.825, fluidAdvection: 0.20, fluidSpecular: 0.00, oceanWave: 0.35 },
    heavy:  { fluidDistortion: 0.032, fluidChroma: 0.012, fluidRadius: 0.075, fluidDecay: 0.915, fluidAdvection: 0.55, fluidSpecular: 0.35, oceanWave: 0.75 },
    oil:    { fluidDistortion: 0.045, fluidChroma: 0.008, fluidRadius: 0.090, fluidDecay: 0.945, fluidAdvection: 0.82, fluidSpecular: 0.65, oceanWave: 1.00 },
    reset:  { fluidDistortion: 0.017, fluidChroma: 0.005, fluidRadius: 0.030, fluidDecay: 0.790, fluidAdvection: 0.22, fluidSpecular: 0.04, oceanWave: 1.00 }
  };

  document.getElementById('presetSubtleGlass').addEventListener('click', () => { Object.assign(FLUID_CFG, FLUID_PRESETS.subtle); syncFluidPanelUI(); });
  document.getElementById('presetHeavyPrism').addEventListener('click', () => { Object.assign(FLUID_CFG, FLUID_PRESETS.heavy); syncFluidPanelUI(); });
  document.getElementById('presetLiquidOil').addEventListener('click', () => { Object.assign(FLUID_CFG, FLUID_PRESETS.oil); syncFluidPanelUI(); });
  document.getElementById('presetResetFluid').addEventListener('click', () => { Object.assign(FLUID_CFG, FLUID_PRESETS.reset); syncFluidPanelUI(); });

  function setFluidPanelOpen(isOpen) {
    fluidPanel.classList.toggle('open', isOpen);
    fluidPanelBtn.classList.toggle('active', isOpen);
    fluidPanelBtn.setAttribute('aria-expanded', String(isOpen));
  }

  fluidPanelBtn.setAttribute('aria-expanded', 'false');
  fluidPanelBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setFluidPanelOpen(!fluidPanel.classList.contains('open'));
  });
  fluidPanelClose.addEventListener('click', () => setFluidPanelOpen(false));
  document.addEventListener('click', (e) => {
    if (!fluidPanel.classList.contains('open')) return;
    if (fluidPanel.contains(e.target) || fluidPanelBtn.contains(e.target)) return;
    setFluidPanelOpen(false);
  });

  // =========================================================================
  // 8. CONFIRMATORY OVERLAY SHEET
  // =========================================================================
  const sheetBackdrop = document.getElementById('confSheetBackdrop');
  const sheetKicker = document.getElementById('sheetKicker');
  const sheetTitle = document.getElementById('sheetTitle');
  const sheetBody = document.getElementById('sheetBody');
  const sheetFullTabBtn = document.getElementById('sheetFullTabBtn');
  const closeSheetBtn = document.getElementById('closeSheetBtn');

  function openAnionSheet(key) {
    clearCursorTooltip();
    const item = DATA.anion.confirmatory.find((c) => c.key === key);
    if (!item) return;
    scrambleElement(sheetKicker, `ANION CONFIRMATORY // ${item.ionSymbol}`, 320);
    sheetTitle.textContent = item.title;
    const br = {
      obsKind: item.obsKind, shortObs: item.shortObs, observation: item.observation,
      inference: item.inference, isPositive: true, ionSymbol: item.ionSymbol, colorHex: item.colorHex
    };
    sheetBody.innerHTML = `
      <div class="sheet-test-block">
        <div class="reagent-name">${esc(item.shortReagent)}</div>
        <p class="reagent-detail">${esc(item.experiment)}</p>
        ${buildBranchLaneHtml(br)}
      </div>
    `;
    state.sheetTarget = { category: 'anion', submode: 'confirmatory', scrollId: `conf-${key}` };
    sheetBackdrop.classList.add('open');
    sheetBackdrop.setAttribute('aria-hidden', 'false');
  }

  function openCationSheet(groupKey) {
    clearCursorTooltip();
    const grp = DATA.cation.groups.find((g) => g.key === groupKey);
    if (!grp) return;
    scrambleElement(sheetKicker, `CATION GROUP ANALYSIS // ${grp.ionSymbol}`, 320);
    sheetTitle.textContent = grp.title;
    sheetBody.innerHTML = grp.tests.map((tst) => `
      <div class="sheet-test-block">
        <div class="reagent-name">${esc(tst.no)} · ${esc(tst.shortReagent)}</div>
        <p class="reagent-detail">${esc(tst.experiment)}</p>
        ${tst.branches.map(buildBranchLaneHtml).join('')}
      </div>
    `).join('');
    state.sheetTarget = { category: 'cation', submode: 'confirmatory', scrollId: `conf-${groupKey}` };
    sheetBackdrop.classList.add('open');
    sheetBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeSheet() {
    clearCursorTooltip();
    sheetBackdrop.classList.remove('open');
    sheetBackdrop.setAttribute('aria-hidden', 'true');
  }

  closeSheetBtn.addEventListener('click', closeSheet);
  sheetBackdrop.addEventListener('click', (e) => { if (e.target === sheetBackdrop) closeSheet(); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (aboutBackdrop && aboutBackdrop.classList.contains('open')) closeAboutSheet();
      else if (guideBackdrop && guideBackdrop.classList.contains('open')) closeSymbolGuide();
      else if (sheetBackdrop.classList.contains('open')) closeSheet();
      else if (fluidPanel.classList.contains('open')) setFluidPanelOpen(false);
    }
  });

  // =========================================================================
  // 8B. VISUAL DOCUMENTATION / SYMBOL FIELD GUIDE
  // =========================================================================
  const guideBackdrop = document.getElementById('symbolGuideBackdrop');
  const guideBody = document.getElementById('symbolGuideBody');
  const symbolGuideBtn = document.getElementById('symbolGuideBtn');
  const closeGuideBtn = document.getElementById('closeGuideBtn');

  function renderSymbolGuideBody() {
    if (!guideBody) return;
    const tiles = [
      {
        title: 'Precipitate',
        sub: 'Solid settles out of solution (colored dot = exact precipitate colour)',
        icon: renderPhenomIcon({ obsKind: 'ppt', colorHex: '#f8fafc' }, 24),
        examples: [
          { dot: '#f8fafc', label: 'White (BaSO₄, PbCl₂)' },
          { dot: '#1e293b', label: 'Black (CuS)' },
          { dot: '#facc15', label: 'Yellow (PbCrO₄)' },
          { dot: '#b45309', label: 'Brown (Nessler’s · NH₄⁺)' },
          { dot: '#3b82f6', label: 'Blue (Magneson · Mg²⁺)' }
        ]
      },
      {
        title: 'Curdy · Gel · Spangles',
        sub: 'Texture of special precipitates',
        icon: renderPhenomIcon({ obsKind: 'ppt-spangles', colorHex: '#eab308' }, 26),
        examples: [
          { svg: renderPhenomIcon({ obsKind: 'ppt-curdy', colorHex: '#f8fafc' }, 14), label: 'Curdy (Cl⁻)' },
          { svg: renderPhenomIcon({ obsKind: 'ppt-gel', colorHex: '#e0f2fe' }, 14), label: 'Gelatinous (Al³⁺)' },
          { svg: renderPhenomIcon({ obsKind: 'ppt-spangles', colorHex: '#eab308' }, 14), label: 'Spangles (PbI₂)' }
        ]
      },
      {
        title: 'Gas Evolution (↑)',
        sub: 'Tube releasing rising bubbles + upward arrow',
        icon: renderPhenomIcon({ obsKind: 'gas', colorHex: '#e2e8f0' }, 26),
        examples: [
          { svg: renderPhenomIcon({ obsKind: 'gas', colorHex: '#e2e8f0' }, 14), label: 'CO₂ ↑ Colourless' },
          { svg: renderPhenomIcon({ obsKind: 'gas', colorHex: '#d97706' }, 14), label: 'NO₂ ↑ Brown gas' }
        ]
      },
      {
        title: 'Dense Fumes',
        sub: 'Thick vapour cloud at test-tube mouth',
        icon: renderPhenomIcon({ obsKind: 'fumes', colorHex: '#e2e8f0' }, 26),
        examples: [
          { svg: renderPhenomIcon({ obsKind: 'fumes', colorHex: '#e2e8f0' }, 14), label: 'HCl + NH₄OH rod (Cl⁻)' },
          { svg: renderPhenomIcon({ obsKind: 'fumes', colorHex: '#e2e8f0' }, 14), label: 'NH₃ + HCl rod (NH₄⁺)' }
        ]
      },
      {
        title: 'Odour / Smell',
        sub: 'Wavy airborne scent streaks from watch glass',
        icon: renderPhenomIcon({ obsKind: 'smell', colorHex: '#fbbf24' }, 26),
        examples: [
          { svg: renderPhenomIcon({ obsKind: 'smell', colorHex: '#fbbf24' }, 14), label: 'Vinegar (CH₃COO⁻)' }
        ]
      },
      {
        title: 'Flame Colour',
        sub: 'Non-luminous Bunsen flame tint',
        icon: renderPhenomIcon({ obsKind: 'flame', colorHex: '#86efac' }, 26),
        examples: [
          { svg: renderPhenomIcon({ obsKind: 'flame', colorHex: '#86efac' }, 14), label: 'Pale Green (Ba²⁺)' },
          { svg: renderPhenomIcon({ obsKind: 'flame', colorHex: '#fb7185' }, 14), label: 'Brick Red (Ca²⁺)' }
        ]
      },
      {
        title: 'Ash Test',
        sub: 'Burnt filter-paper residue with Co(NO₃)₂',
        icon: renderPhenomIcon({ obsKind: 'ash', colorHex: '#60a5fa' }, 26),
        examples: [
          { svg: renderPhenomIcon({ obsKind: 'ash', colorHex: '#60a5fa' }, 14), label: 'Blue (Al³⁺)' },
          { svg: renderPhenomIcon({ obsKind: 'ash', colorHex: '#4ade80' }, 14), label: 'Green (Zn²⁺)' },
          { svg: renderPhenomIcon({ obsKind: 'ash', colorHex: '#f472b6' }, 14), label: 'Pink (Mg²⁺)' }
        ]
      },
      {
        title: 'Solution & Brown Ring',
        sub: 'Coloured liquid or ring at acid junction',
        icon: renderPhenomIcon({ obsKind: 'ring', colorHex: '#b45309' }, 26),
        examples: [
          { svg: renderPhenomIcon({ obsKind: 'solution', colorHex: '#ef4444' }, 14), label: 'Red Soln (CH₃COO⁻)' },
          { svg: renderPhenomIcon({ obsKind: 'ring', colorHex: '#b45309' }, 14), label: 'Brown Ring (NO₃⁻)' }
        ]
      },
      {
        title: 'No Reaction / Colourless',
        sub: 'Negative result — continue to next step down',
        icon: renderPhenomIcon({ obsKind: 'none' }, 24),
        examples: [
          { label: 'No ppt / No flame / No gas' }
        ]
      }
    ];

    guideBody.innerHTML = `
      <div class="guide-anatomy">
        <div class="anatomy-box">
          <span class="anatomy-lbl">01 · REAGENT</span>
          <span class="anatomy-val">Salt + dil. HCl</span>
        </div>
        <span class="anatomy-arrow">──▶</span>
        <div class="anatomy-box">
          <span class="anatomy-lbl">02 · SYMBOL + OBSERVATION</span>
          <span class="anatomy-val">${renderPhenomIcon({ obsKind: 'gas', colorHex: '#e2e8f0' }, 18)} Brisk effervescence</span>
        </div>
        <span class="anatomy-arrow">──▶</span>
        <div class="anatomy-box">
          <span class="anatomy-lbl">03 · INFERENCE + CONFIRM</span>
          <span class="anatomy-val">Carbonate <span class="ion-tag">CO₃²⁻</span></span>
        </div>
      </div>

      <div class="guide-grid">
        ${tiles.map((t) => `
          <div class="guide-tile">
            <div class="guide-tile-top">
              <div class="guide-visual-box">${t.icon}</div>
              <div>
                <div class="guide-tile-title">${esc(t.title)}</div>
                <div class="guide-tile-sub">${esc(t.sub)}</div>
              </div>
            </div>
            <div class="guide-examples">
              ${t.examples.map((ex) => `
                <span class="guide-ex-chip">
                  ${ex.dot ? `<span class="guide-mini-dot" style="background:${ex.dot};"></span>` : ''}
                  ${ex.svg ? ex.svg : ''}
                  <span>${esc(ex.label)}</span>
                </span>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function openSymbolGuide() {
    clearCursorTooltip();
    renderSymbolGuideBody();
    const kickerEl = document.getElementById('guideKicker');
    scrambleElement(kickerEl, 'VISUAL DOCUMENTATION // SYMBOL KEY', 320);
    guideBackdrop.classList.add('open');
    guideBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeSymbolGuide() {
    clearCursorTooltip();
    guideBackdrop.classList.remove('open');
    guideBackdrop.setAttribute('aria-hidden', 'true');
  }

  if (symbolGuideBtn) symbolGuideBtn.addEventListener('click', openSymbolGuide);
  if (closeGuideBtn) closeGuideBtn.addEventListener('click', closeSymbolGuide);
  if (guideBackdrop) guideBackdrop.addEventListener('click', (e) => { if (e.target === guideBackdrop) closeSymbolGuide(); });

  // =========================================================================
  // 8C. ABOUT CREATOR & BUY ME A TEA SHEET
  // =========================================================================
  const aboutBackdrop = document.getElementById('aboutCreatorBackdrop');
  const aboutCreatorBtn = document.getElementById('aboutCreatorBtn');
  const closeAboutBtn = document.getElementById('closeAboutBtn');
  const copyUpiBtn = document.getElementById('copyUpiBtn');
  const upiIdText = document.getElementById('upiIdText');

  function openAboutSheet() {
    clearCursorTooltip();
    const kickerEl = document.getElementById('aboutKicker');
    scrambleElement(kickerEl, 'ABOUT CREATOR // ZERO ADS', 320);
    if (aboutBackdrop) {
      aboutBackdrop.classList.add('open');
      aboutBackdrop.setAttribute('aria-hidden', 'false');
    }
  }

  function closeAboutSheet() {
    clearCursorTooltip();
    if (aboutBackdrop) {
      aboutBackdrop.classList.remove('open');
      aboutBackdrop.setAttribute('aria-hidden', 'true');
    }
  }

  if (aboutCreatorBtn) aboutCreatorBtn.addEventListener('click', openAboutSheet);
  if (closeAboutBtn) closeAboutBtn.addEventListener('click', closeAboutSheet);
  if (aboutBackdrop) aboutBackdrop.addEventListener('click', (e) => { if (e.target === aboutBackdrop) closeAboutSheet(); });
  if (copyUpiBtn && upiIdText) {
    copyUpiBtn.addEventListener('click', async () => {
      const upi = upiIdText.textContent.trim();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(upi);
        }
        copyUpiBtn.textContent = 'COPIED ✓';
        setTimeout(() => { copyUpiBtn.textContent = 'COPY UPI'; }, 1800);
      } catch (_) {
        copyUpiBtn.textContent = upi;
      }
    });
  }

  applyHashRoute();
  sheetFullTabBtn.addEventListener('click', () => {
    const tgt = state.sheetTarget;
    closeSheet();
    if (!tgt) return;
    setView(tgt.category, tgt.submode);
    requestAnimationFrame(() => {
      const el = document.getElementById(tgt.scrollId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
})();
