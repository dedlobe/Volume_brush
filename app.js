(function () {
  const canvas = document.getElementById('paintCanvas');
  const ctx = canvas.getContext('2d');
  const guideCanvas = document.getElementById('guideCanvas');
  const gCtx = guideCanvas.getContext('2d');

  // 8 Core Material Brushes
  const BRUSHES = [
    {
      key: 'plasticine',
      name: 'Plasticine',
      desc: 'Soft matte clay',
      swatch: 'radial-gradient(circle at 35% 30%, #f1a88d, #d68060 65%, #7e3f2b)',
      defaultTint: [214, 128, 96]
    },
    {
      key: 'molten',
      name: 'Molten metal',
      desc: 'Liquid metal, bright sheen',
      swatch: 'radial-gradient(circle at 30% 28%, #ffffff, #c8d0db 42%, #525965 80%, #242830)',
      defaultTint: [208, 214, 224]
    },
    {
      key: 'carved',
      name: 'Carved metal',
      desc: 'Chiselled stroke, sharp spine',
      swatch: 'linear-gradient(135deg, #ffffff 0%, #9aa2b0 48%, #343942 52%, #b0b7c4 100%)',
      defaultTint: [176, 184, 198]
    },
    {
      key: 'recycled',
      name: 'Recycled plastic',
      desc: 'Satin plastic, coloured chips',
      swatch: 'radial-gradient(circle at 35% 30%, #f2f4f0, #d4d8cf 70%, #8a9085)',
      defaultTint: [224, 228, 220]
    },
    {
      key: 'fused',
      name: 'Fused drops',
      desc: 'Liquid chrome, melts together',
      swatch: 'radial-gradient(circle at 35% 25%, #fff, #e1e8f2 30%, #4b5563 65%, #111827)',
      defaultTint: [218, 226, 238]
    },
    {
      key: 'ribbed',
      name: 'Ribbed metal',
      desc: 'Up to eight ribs along line',
      swatch: 'repeating-linear-gradient(90deg, #4b5058 0px, #e6ebf2 3px, #4b5058 6px)',
      defaultTint: [192, 198, 210]
    },
    {
      key: 'ink',
      name: 'Ink',
      desc: 'Volume built from dot size',
      swatch: 'radial-gradient(circle, #18181b 35%, transparent 38%), radial-gradient(circle at 20% 20%, #f4f4f5, #d4d4d8)',
      defaultTint: [238, 238, 240]
    },
    {
      key: 'negink',
      name: 'Negative ink',
      desc: 'Empty line, dots around it',
      swatch: 'radial-gradient(circle, #ffffff 28%, #18181b 32%, #d4d4d8 75%)',
      defaultTint: [240, 240, 244]
    }
  ];

  // Per-brush tunable parameters
  const BRUSH_PARAMS = {
    plasticine: [
      { key: 'softness', label: 'Softness', min: 0.2, max: 1.5, step: 0.05, val: 0.85 },
      { key: 'grain', label: 'Matte Grain', min: 0, max: 1, step: 0.05, val: 0.25 }
    ],
    molten: [
      { key: 'sheen', label: 'Liquid Sheen', min: 0.3, max: 2.0, step: 0.05, val: 1.2 },
      { key: 'flow', label: 'Edge Smooth', min: 0.2, max: 1.4, step: 0.05, val: 0.9 }
    ],
    carved: [
      { key: 'sharpness', label: 'Spine Sharpness', min: 0.5, max: 3.0, step: 0.1, val: 1.8 },
      { key: 'chisel', label: 'Bevel Steepness', min: 0.3, max: 1.5, step: 0.05, val: 1.0 }
    ],
    recycled: [
      { key: 'chipDensity', label: 'Chip Density', min: 0, max: 1, step: 0.05, val: 0.45 },
      { key: 'gloss', label: 'Satin Gloss', min: 0.1, max: 1.2, step: 0.05, val: 0.45 }
    ],
    fused: [
      { key: 'fusePower', label: 'Melt Tension', min: 0.4, max: 2.0, step: 0.05, val: 1.15 },
      { key: 'chrome', label: 'Chrome Reflect', min: 0.4, max: 2.0, step: 0.05, val: 1.3 }
    ],
    ribbed: [
      { key: 'ribDepth', label: 'Rib Depth', min: 0.1, max: 1.0, step: 0.05, val: 0.65 },
      { key: 'ribGloss', label: 'Metal Sheen', min: 0.2, max: 1.6, step: 0.05, val: 1.0 }
    ],
    ink: [
      { key: 'dotScale', label: 'Dot Scale', min: 0.5, max: 2.0, step: 0.05, val: 1.0 },
      { key: 'inkDensity', label: 'Ink Density', min: 0.2, max: 1.5, step: 0.05, val: 0.9 }
    ],
    negink: [
      { key: 'haloGap', label: 'Empty Gap', min: 0.2, max: 0.8, step: 0.05, val: 0.45 },
      { key: 'dotScale', label: 'Dot Scale', min: 0.5, max: 2.0, step: 0.05, val: 1.0 }
    ],
    custom: [
      { key: 'texStrength', label: 'Height Contrast', min: 0.2, max: 2.5, step: 0.05, val: 1.0 },
      { key: 'texGloss', label: 'Surface Gloss', min: 0.0, max: 1.6, step: 0.05, val: 0.45 }
    ]
  };

  // Application State
  const state = {
    w: 0,
    h: 0,
    brush: BRUSHES[0],
    mode: 'fuse', // fuse | stack | press | cut
    mirror: 'off', // off | h | v | radial
    radialSlices: 6,
    showGuides: true,
    size: 44,
    depth: 1.0,
    ribs: 5,
    tint: [...BRUSHES[0].defaultTint],
    params: {
      softness: 0.85, grain: 0.25,
      sheen: 1.2, flow: 0.9,
      sharpness: 1.8, chisel: 1.0,
      chipDensity: 0.45, gloss: 0.45,
      fusePower: 1.15, chrome: 1.3,
      ribDepth: 0.65, ribGloss: 1.0,
      dotScale: 1.0, inkDensity: 0.9,
      haloGap: 0.45,
      texStrength: 1.0, texGloss: 0.45
    },
    customTex: {
      colorData: null, colorW: 0, colorH: 0,
      depthData: null, depthW: 0, depthH: 0
    },
    lightAngle: Math.PI * 1.25,
    lightElev: 0.72,
    drawing: false,
    lastX: 0,
    lastY: 0,
    dirX: 1,
    dirY: 0
  };

  // Volumetric Field Buffers
  let heightBuf = new Float32Array(0);
  let colorBuf = new Uint8ClampedArray(0); // RGB
  let matBuf = new Uint8Array(0); // 0=empty, 1=matte, 2=metal, 3=satin, 4=chrome, 5=ink
  let imgData = null;

  // History (Undo/Redo)
  const MAX_HISTORY = 12;
  let history = [];
  let historyIndex = -1;

  function pushHistory() {
    if (historyIndex < history.length - 1) {
      history = history.slice(0, historyIndex + 1);
    }
    history.push({
      h: new Float32Array(heightBuf),
      c: new Uint8ClampedArray(colorBuf),
      m: new Uint8Array(matBuf)
    });
    if (history.length > MAX_HISTORY) {
      history.shift();
    } else {
      historyIndex++;
    }
  }

  function restoreHistory(idx) {
    const snap = history[idx];
    if (!snap) return;
    heightBuf.set(snap.h);
    colorBuf.set(snap.c);
    matBuf.set(snap.m);
    renderRect(0, 0, state.w, state.h);
  }

  function undo() {
    if (historyIndex > 0) {
      historyIndex--;
      restoreHistory(historyIndex);
      showToast('Undo');
    }
  }

  function redo() {
    if (historyIndex < history.length - 1) {
      historyIndex++;
      restoreHistory(historyIndex);
      showToast('Redo');
    }
  }

  // Helpers
  let toastTimer = null;
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1400);
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  }

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  function syncTintUI() {
    const hex = rgbToHex(state.tint[0], state.tint[1], state.tint[2]);
    const inp = document.getElementById('inputTintColor');
    const lbl = document.getElementById('valTintHex');
    if (inp) inp.value = hex;
    if (lbl) lbl.textContent = hex;
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);
    if (w === state.w && h === state.h) return;

    canvas.width = w;
    canvas.height = h;
    guideCanvas.width = w;
    guideCanvas.height = h;
    state.w = w;
    state.h = h;
    heightBuf = new Float32Array(w * h);
    colorBuf = new Uint8ClampedArray(w * h * 3);
    matBuf = new Uint8Array(w * h);
    imgData = ctx.createImageData(w, h);
    history = [];
    historyIndex = -1;
    pushHistory();
    renderRect(0, 0, w, h);
    drawGuides();
  }

  // Draw Mirror Axis Guides
  function drawGuides() {
    const w = guideCanvas.width;
    const h = guideCanvas.height;
    gCtx.clearRect(0, 0, w, h);
    if (!state.showGuides || state.mirror === 'off') return;

    gCtx.save();
    gCtx.strokeStyle = 'rgba(24, 24, 27, 0.25)';
    gCtx.lineWidth = 1.5;
    gCtx.setLineDash([6, 6]);

    const hw = w * 0.5;
    const hh = h * 0.5;

    if (state.mirror === 'h') {
      gCtx.beginPath();
      gCtx.moveTo(hw, 0);
      gCtx.lineTo(hw, h);
      gCtx.stroke();
    } else if (state.mirror === 'v') {
      gCtx.beginPath();
      gCtx.moveTo(0, hh);
      gCtx.lineTo(w, hh);
      gCtx.stroke();
    } else if (state.mirror === 'radial') {
      const rad = Math.hypot(hw, hh);
      for (let i = 0; i < state.radialSlices; i++) {
        const ang = (Math.PI * 2 * i) / state.radialSlices;
        gCtx.beginPath();
        gCtx.moveTo(hw, hh);
        gCtx.lineTo(hw + Math.cos(ang) * rad, hh + Math.sin(ang) * rad);
        gCtx.stroke();
      }
    }
    gCtx.restore();
  }

  // Render Dynamic Per-Brush Parameter Sliders
  function renderBrushParams(key) {
    const container = document.getElementById('dynamicParams');
    if (!container) return;
    container.innerHTML = '';
    const defs = BRUSH_PARAMS[key] || [];
    defs.forEach(def => {
      if (state.params[def.key] === undefined) state.params[def.key] = def.val;
      const wrap = document.createElement('div');
      wrap.className = 'control';
      wrap.innerHTML = `
        <div class="control-head">
          <span>${def.label}</span>
          <span class="control-val">${Number(state.params[def.key]).toFixed(2)}</span>
        </div>
        <input type="range" min="${def.min}" max="${def.max}" step="${def.step}" value="${state.params[def.key]}" />
      `;
      const range = wrap.querySelector('input');
      const valEl = wrap.querySelector('.control-val');
      range.addEventListener('input', () => {
        const v = parseFloat(range.value);
        state.params[def.key] = v;
        valEl.textContent = v.toFixed(2);
      });
      container.appendChild(wrap);
    });
  }

  // Load Texture Image into Offscreen Pixel Buffer
  function loadTextureFile(file, isDepth) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const tw = Math.max(16, Math.round(img.width * scale));
        const th = Math.max(16, Math.round(img.height * scale));
        const off = document.createElement('canvas');
        off.width = tw;
        off.height = th;
        const oCtx = off.getContext('2d');
        oCtx.drawImage(img, 0, 0, tw, th);
        const data = oCtx.getImageData(0, 0, tw, th).data;
        if (isDepth) {
          state.customTex.depthData = data;
          state.customTex.depthW = tw;
          state.customTex.depthH = th;
          document.getElementById('depthTexStatus').textContent = `Depth: ${file.name}`;
          showToast('Depth map loaded');
        } else {
          state.customTex.colorData = data;
          state.customTex.colorW = tw;
          state.customTex.colorH = th;
          document.getElementById('colorTexStatus').textContent = `Color: ${file.name}`;
          showToast('Color texture loaded');
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  // Real-time Lighting & Shading Renderer
  function renderRect(x0, y0, x1, y1) {
    const w = state.w;
    const h = state.h;
    x0 = Math.max(1, Math.floor(x0));
    y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(w - 2, Math.ceil(x1));
    y1 = Math.min(h - 2, Math.ceil(y1));

    const lx = Math.cos(state.lightAngle) * Math.cos(state.lightElev);
    const ly = Math.sin(state.lightAngle) * Math.cos(state.lightElev);
    const lz = Math.sin(state.lightElev);

    const data = imgData.data;
    const bgR = 232, bgG = 232, bgB = 236;

    for (let y = y0; y <= y1; y++) {
      const row = y * w;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const pIdx = idx * 4;
        const z = heightBuf[idx];

        if (z <= 0.002) {
          data[pIdx] = bgR;
          data[pIdx + 1] = bgG;
          data[pIdx + 2] = bgB;
          data[pIdx + 3] = 255;
          continue;
        }

        // Compute surface normal from height gradient
        const dzdx = (heightBuf[idx + 1] - heightBuf[idx - 1]) * 0.5;
        const dzdy = (heightBuf[idx + w] - heightBuf[idx - w]) * 0.5;
        let nx = -dzdx * 1.4;
        let ny = -dzdy * 1.4;
        let nz = 1.0;
        const invLen = 1.0 / Math.hypot(nx, ny, nz);
        nx *= invLen; ny *= invLen; nz *= invLen;

        // Diffuse + Blinn-Phong specular
        const ndotl = Math.max(0, nx * lx + ny * ly + nz * lz);
        const hx = lx;
        const hy = ly;
        const hz = lz + 1.0;
        const hLen = 1.0 / Math.hypot(hx, hy, hz);
        const ndoth = Math.max(0, nx * hx * hLen + ny * hy * hLen + nz * hz * hLen);

        const m = matBuf[idx];
        const cr = colorBuf[idx * 3];
        const cg = colorBuf[idx * 3 + 1];
        const cb = colorBuf[idx * 3 + 2];

        let ambient = 0.28;
        let diff = 0.72 * ndotl;
        let spec = 0;

        if (m === 1) { // Matte clay
          spec = Math.pow(ndoth, 10) * 0.1;
        } else if (m === 2) { // Metal
          ambient = 0.18;
          diff = 0.58 * ndotl;
          spec = Math.pow(ndoth, 38) * 1.1;
        } else if (m === 3) { // Satin plastic
          spec = Math.pow(ndoth, 24) * 0.42;
        } else if (m === 4) { // Liquid chrome
          ambient = 0.22;
          diff = 0.45 * ndotl;
          spec = Math.pow(ndoth, 64) * 1.45;
          const rim = Math.pow(1.0 - nz, 2.2) * 0.4;
          diff += rim;
        } else if (m === 5) { // Ink dots
          ambient = 0.42;
          diff = 0.58 * ndotl;
        }

        const shade = ambient + diff;
        const specAdd = spec * 255;

        data[pIdx] = Math.min(255, cr * shade + specAdd);
        data[pIdx + 1] = Math.min(255, cg * shade + specAdd);
        data[pIdx + 2] = Math.min(255, cb * shade + specAdd);
        data[pIdx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  // Single Brush Stamp
  function stampAt(cx, cy, dx, dy) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const r = state.size * dpr * 0.5;
    const r2 = r * r;
    const w = state.w;
    const h = state.h;
    const x0 = Math.max(1, Math.floor(cx - r - 2));
    const y0 = Math.max(1, Math.floor(cy - r - 2));
    const x1 = Math.min(w - 2, Math.ceil(cx + r + 2));
    const y1 = Math.min(h - 2, Math.ceil(cy + r + 2));

    const key = state.brush.key;
    const depth = state.depth * (r * 0.55);
    const mode = state.mode;
    const p = state.params;

    const dirLen = Math.hypot(dx, dy) || 1;
    const ux = dx / dirLen;
    const uy = dy / dirLen;
    const px = -uy;
    const py = ux;

    let matCode = 1;
    if (key === 'molten' || key === 'carved' || key === 'ribbed') matCode = 2;
    else if (key === 'recycled') matCode = 3;
    else if (key === 'fused') matCode = 4;
    else if (key === 'ink' || key === 'negink') matCode = 5;

    const baseR = state.tint[0];
    const baseG = state.tint[1];
    const baseB = state.tint[2];

    for (let y = y0; y <= y1; y++) {
      const dy0 = y - cy;
      const row = y * w;
      for (let x = x0; x <= x1; x++) {
        const dx0 = x - cx;
        const d2 = dx0 * dx0 + dy0 * dy0;
        if (d2 > r2) continue;

        const t = Math.sqrt(d2) / r;
        let profile = 0;
        let cR = baseR, cG = baseG, cB = baseB;

        if (key === 'plasticine') {
          const s = p.softness || 0.85;
          profile = Math.pow(Math.max(0, 1 - t * t), s);
          const grain = (Math.sin(x * 1.7 + y * 2.3) * 0.5) * (p.grain || 0.25) * 2.2;
          profile *= Math.max(0, 1 + grain * 0.08);
        } else if (key === 'molten') {
          const fl = p.flow || 0.9;
          profile = Math.pow(Math.max(0, 1 - t * t), fl * 0.65);
        } else if (key === 'carved') {
          const across = Math.abs(dx0 * px + dy0 * py) / r;
          const sharp = p.sharpness || 1.8;
          profile = Math.max(0, 1 - Math.pow(across, 1 / sharp)) * (1 - t * t * 0.5);
        } else if (key === 'recycled') {
          profile = Math.pow(Math.max(0, 1 - t * t), 0.72);
          const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
          const frac = hash - Math.floor(hash);
          if (frac < (p.chipDensity || 0.45) * 0.14) {
            cR = frac < 0.025 ? 235 : frac < 0.05 ? 46 : 242;
            cG = frac < 0.025 ? 88 : frac < 0.05 ? 168 : 196;
            cB = frac < 0.025 ? 74 : frac < 0.05 ? 132 : 52;
          }
        } else if (key === 'fused') {
          const f = p.fusePower || 1.15;
          profile = Math.pow(Math.max(0, 1 - t * t), 0.55 / f);
        } else if (key === 'ribbed') {
          const across = (dx0 * px + dy0 * py) / r;
          const wave = Math.cos(across * Math.PI * state.ribs) * 0.5 + 0.5;
          const rDepth = p.ribDepth || 0.65;
          profile = (1 - t * t) * (1 - rDepth + rDepth * wave);
        } else if (key === 'ink') {
          const scale = p.dotScale || 1.0;
          const cell = Math.max(3, 7 * scale);
          const gx = (x % cell) - cell * 0.5;
          const gy = (y % cell) - cell * 0.5;
          const dotR = (1 - t) * cell * 0.58 * (p.inkDensity || 0.9);
          profile = (gx * gx + gy * gy <= dotR * dotR) ? (1 - t) * 0.85 : 0;
          cR = 26; cG = 26; cB = 30;
        } else if (key === 'negink') {
          const gap = p.haloGap || 0.45;
          if (t < gap) {
            profile = 0;
          } else {
            const scale = p.dotScale || 1.0;
            const cell = Math.max(3, 7 * scale);
            const gx = (x % cell) - cell * 0.5;
            const gy = (y % cell) - cell * 0.5;
            const ring = Math.sin(((t - gap) / (1 - gap)) * Math.PI);
            const dotR = ring * cell * 0.5;
            profile = (gx * gx + gy * gy <= dotR * dotR) ? ring * 0.9 : 0;
            cR = 24; cG = 24; cB = 28;
          }
        } else if (key === 'custom') {
          const u = (dx0 / (r * 2)) + 0.5;
          const v = (dy0 / (r * 2)) + 0.5;
          const falloff = Math.max(0, 1 - t * t);
          if (state.customTex.depthData) {
            const tx = Math.max(0, Math.min(state.customTex.depthW - 1, Math.floor(u * state.customTex.depthW)));
            const ty = Math.max(0, Math.min(state.customTex.depthH - 1, Math.floor(v * state.customTex.depthH)));
            const ti = (ty * state.customTex.depthW + tx) * 4;
            const lum = state.customTex.depthData[ti] / 255;
            profile = Math.pow(lum, 1 / (p.texStrength || 1.0)) * falloff;
          } else {
            profile = falloff;
          }
          if (state.customTex.colorData) {
            const tx = Math.max(0, Math.min(state.customTex.colorW - 1, Math.floor(u * state.customTex.colorW)));
            const ty = Math.max(0, Math.min(state.customTex.colorH - 1, Math.floor(v * state.customTex.colorH)));
            const ti = (ty * state.customTex.colorW + tx) * 4;
            cR = state.customTex.colorData[ti];
            cG = state.customTex.colorData[ti + 1];
            cB = state.customTex.colorData[ti + 2];
          }
          matCode = (p.texGloss || 0.45) > 0.7 ? 2 : 3;
        }

        if (profile <= 0.001) continue;

        const idx = row + x;
        const addZ = profile * depth;
        const curZ = heightBuf[idx];
        let newZ = curZ;

        if (mode === 'fuse') {
          newZ = Math.max(curZ, addZ) + Math.min(curZ, addZ) * 0.14;
        } else if (mode === 'stack') {
          newZ = curZ + addZ * 0.55;
        } else if (mode === 'press') {
          newZ = Math.max(0, curZ - addZ * 0.55);
        } else if (mode === 'cut') {
          newZ = Math.max(0, curZ - addZ * 1.15);
        }

        heightBuf[idx] = Math.min(260, newZ);
        if (mode !== 'cut' && mode !== 'press') {
          const blend = Math.min(1, profile * 0.85);
          const ci = idx * 3;
          colorBuf[ci] = colorBuf[ci] * (1 - blend) + cR * blend;
          colorBuf[ci + 1] = colorBuf[ci + 1] * (1 - blend) + cG * blend;
          colorBuf[ci + 2] = colorBuf[ci + 2] * (1 - blend) + cB * blend;
          matBuf[idx] = matCode;
        }
      }
    }
    renderRect(x0, y0, x1, y1);
  }

  // Mirroring Dispatcher
  function stampMirrored(cx, cy, dx, dy) {
    const w = state.w;
    const h = state.h;
    const hw = w * 0.5;
    const hh = h * 0.5;

    if (state.mirror === 'off') {
      stampAt(cx, cy, dx, dy);
    } else if (state.mirror === 'h') {
      stampAt(cx, cy, dx, dy);
      stampAt(w - cx, cy, -dx, dy);
    } else if (state.mirror === 'v') {
      stampAt(cx, cy, dx, dy);
      stampAt(cx, h - cy, dx, -dy);
    } else if (state.mirror === 'radial') {
      const rx = cx - hw;
      const ry = cy - hh;
      const slices = state.radialSlices;
      for (let i = 0; i < slices; i++) {
        const ang = (Math.PI * 2 * i) / slices;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        stampAt(hw + rx * c - ry * s, hh + rx * s + ry * c, dx * c - dy * s, dx * s + dy * c);
      }
    }
  }

  // Pointer Handling
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    return {
      x: (e.clientX - rect.left) * dpr,
      y: (e.clientY - rect.top) * dpr
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const p = getPos(e);
    state.drawing = true;
    state.lastX = p.x;
    state.lastY = p.y;
    stampMirrored(p.x, p.y, state.dirX, state.dirY);
  });

  window.addEventListener('pointermove', (e) => {
    if (!state.drawing) return;
    const p = getPos(e);
    const dx = p.x - state.lastX;
    const dy = p.y - state.lastY;
    const dist = Math.hypot(dx, dy);
    const step = Math.max(2, state.size * 0.16);
    if (dist > 0.5) {
      state.dirX = dx / dist;
      state.dirY = dy / dist;
    }
    const steps = Math.max(1, Math.ceil(dist / step));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      stampMirrored(state.lastX + dx * t, state.lastY + dy * t, state.dirX, state.dirY);
    }
    state.lastX = p.x;
    state.lastY = p.y;
  });

  window.addEventListener('pointerup', () => {
    if (!state.drawing) return;
    state.drawing = false;
    pushHistory();
  });

  // Build UI Controls
  function initUI() {
    const brushList = document.getElementById('brushList');
    BRUSHES.forEach((b, idx) => {
      const el = document.createElement('button');
      el.className = 'brush-item' + (idx === 0 ? ' active' : '');
      el.innerHTML = `
        <div class="brush-swatch" style="background:${b.swatch};"></div>
        <div class="brush-meta">
          <div class="brush-name">${b.name}</div>
          <div class="brush-desc">${b.desc}</div>
        </div>
      `;
      el.addEventListener('click', () => {
        document.querySelectorAll('.brush-item').forEach(i => i.classList.remove('active'));
        el.classList.add('active');
        state.brush = b;
        state.tint = [...b.defaultTint];
        syncTintUI();
        renderBrushParams(b.key);
        document.getElementById('ribsControl').style.display = b.key === 'ribbed' ? 'flex' : 'none';
        showToast(b.name);
      });
      brushList.appendChild(el);
    });

    // Initialize tint & dynamic params for default brush
    syncTintUI();
    renderBrushParams(state.brush.key);

    // Base Color Tint Picker & Reset
    document.getElementById('inputTintColor').addEventListener('input', (e) => {
      state.tint = hexToRgb(e.target.value);
      document.getElementById('valTintHex').textContent = e.target.value;
    });

    document.getElementById('btnResetParams').addEventListener('click', () => {
      const defs = BRUSH_PARAMS[state.brush.key] || [];
      defs.forEach(def => { state.params[def.key] = def.val; });
      if (state.brush.defaultTint) {
        state.tint = [...state.brush.defaultTint];
        syncTintUI();
      }
      renderBrushParams(state.brush.key);
      showToast('Material reset');
    });

    // Custom Texture File Inputs & Drag-and-Drop
    document.getElementById('inputColorTex').addEventListener('change', (e) => {
      if (e.target.files[0]) loadTextureFile(e.target.files[0], false);
    });
    document.getElementById('inputDepthTex').addEventListener('change', (e) => {
      if (e.target.files[0]) loadTextureFile(e.target.files[0], true);
    });

    const dropZone = document.getElementById('uploadDropZone');
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
      files.forEach(f => {
        const isDepth = /(depth|height|bump|disp|normal)/i.test(f.name);
        loadTextureFile(f, isDepth);
      });
    });

    document.getElementById('btnUseCustom').addEventListener('click', () => {
      document.querySelectorAll('.brush-item').forEach(i => i.classList.remove('active'));
      state.brush = { key: 'custom', name: 'Custom Texture', defaultTint: [...state.tint] };
      document.getElementById('ribsControl').style.display = 'none';
      renderBrushParams('custom');
      showToast('Active: Custom Texture Brush');
    });

    // Volume Modes
    document.querySelectorAll('#modeGroup .mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#modeGroup .mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.mode = btn.dataset.mode;
        showToast(`Mode: ${btn.textContent}`);
      });
    });

    // Mirroring Modes
    document.querySelectorAll('#mirrorGroup .mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#mirrorGroup .mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.mirror = btn.dataset.mirror;
        document.getElementById('radialControl').style.display = state.mirror === 'radial' ? 'flex' : 'none';
        drawGuides();
        showToast(`Mirror: ${btn.textContent}`);
      });
    });

    document.getElementById('rangeSlices').addEventListener('input', (e) => {
      state.radialSlices = parseInt(e.target.value, 10);
      document.getElementById('valSlices').textContent = state.radialSlices;
      drawGuides();
    });

    document.getElementById('chkGuides').addEventListener('change', (e) => {
      state.showGuides = e.target.checked;
      drawGuides();
    });

    // Size, Depth, Ribs
    document.getElementById('rangeSize').addEventListener('input', (e) => {
      state.size = parseInt(e.target.value, 10);
      document.getElementById('valSize').textContent = `${state.size} px`;
    });
    document.getElementById('rangeDepth').addEventListener('input', (e) => {
      state.depth = parseFloat(e.target.value);
      document.getElementById('valDepth').textContent = state.depth.toFixed(2);
    });
    document.getElementById('rangeRibs').addEventListener('input', (e) => {
      state.ribs = parseInt(e.target.value, 10);
      document.getElementById('valRibs').textContent = state.ribs;
    });

    // Top Bar Buttons
    document.getElementById('btnUndo').addEventListener('click', undo);
    document.getElementById('btnRedo').addEventListener('click', redo);
    document.getElementById('btnClear').addEventListener('click', () => {
      heightBuf.fill(0);
      colorBuf.fill(0);
      matBuf.fill(0);
      pushHistory();
      renderRect(0, 0, state.w, state.h);
      showToast('Canvas cleared');
    });
    document.getElementById('btnExport').addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = 'vooolume-painting.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('Exported PNG');
    });

    // Light Compass Dial
    const dial = document.getElementById('lightDial');
    const knob = document.getElementById('lightKnob');
    let draggingLight = false;

    function updateKnob() {
      const r = 34;
      const dist = (1 - state.lightElev / (Math.PI * 0.48)) * (r - 8);
      knob.style.left = `${r + Math.cos(state.lightAngle) * dist}px`;
      knob.style.top = `${r + Math.sin(state.lightAngle) * dist}px`;
      const deg = Math.round(((state.lightAngle * 180) / Math.PI + 360) % 360);
      const elev = Math.round((state.lightElev * 180) / Math.PI);
      document.getElementById('valLight').textContent = `${deg}° · ${elev}°`;
    }

    function setLightFromEvent(e) {
      const rect = dial.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const d = Math.min(rect.width * 0.5 - 4, Math.hypot(dx, dy));
      state.lightAngle = Math.atan2(dy, dx);
      state.lightElev = Math.max(0.18, (1 - d / (rect.width * 0.5)) * Math.PI * 0.46);
      updateKnob();
      renderRect(0, 0, state.w, state.h);
    }

    dial.addEventListener('pointerdown', (e) => {
      draggingLight = true;
      dial.setPointerCapture(e.pointerId);
      setLightFromEvent(e);
    });
    dial.addEventListener('pointermove', (e) => {
      if (draggingLight) setLightFromEvent(e);
    });
    dial.addEventListener('pointerup', () => { draggingLight = false; });
    updateKnob();

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
      } else if (e.key === '[') {
        state.size = Math.max(8, state.size - 4);
        document.getElementById('rangeSize').value = state.size;
        document.getElementById('valSize').textContent = `${state.size} px`;
      } else if (e.key === ']') {
        state.size = Math.min(140, state.size + 4);
        document.getElementById('rangeSize').value = state.size;
        document.getElementById('valSize').textContent = `${state.size} px`;
      }
    });
  }

  window.addEventListener('resize', resizeCanvas);
  initUI();
  resizeCanvas();
})();