// Real-Data Scientific Plotters (Atera Obsidian Dark Theme + Clinical Light Theme)
const CLUSTER_PALETTE = ['#58b3ff','#71be4b','#efbc1b','#c084fc','#e84b50','#22d3ee','#818cf8','#34d399','#fb923c','#94a3b8'];

// Authentic 5-stop scientific colormaps (Viridis, Inferno, Plasma, DAB Brightfield, Metal-Cyan)
const CMAP_STOPS = {
  viridis: [[68,1,84],[59,82,139],[33,145,140],[94,201,98],[253,231,37]],
  inferno: [[0,0,4],[87,16,110],[188,55,84],[249,142,9],[252,255,164]],
  plasma:  [[13,8,135],[126,3,168],[204,71,120],[248,149,64],[240,249,33]],
  dab:     [[245,239,230],[224,196,158],[194,138,76],[142,76,26],[74,32,6]],
  metal:   [[6,18,40],[14,92,138],[0,178,196],[110,231,183],[254,240,138]]
};
function sampleCmapRGB(cmapName, t) {
  const stops = CMAP_STOPS[cmapName] || CMAP_STOPS.viridis;
  const c = Math.max(0, Math.min(1, t));
  const scaled = c * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(scaled));
  const f = scaled - i;
  const a = stops[i], b = stops[i + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * f),
    Math.round(a[1] + (b[1] - a[1]) * f),
    Math.round(a[2] + (b[2] - a[2]) * f)
  ];
}
function viridisRGB(t) { return sampleCmapRGB('viridis', t); }
function colorCmap(cmapName, t) {
  const [r, g, b] = sampleCmapRGB(cmapName, t);
  return `rgb(${r},${g},${b})`;
}
function color10xViridis(t) { return colorCmap('viridis', t); }

// Unified Obsidian Scientific Plot Theme & Palette Mapper + 2x-3x Retina HiDPI Engine
const OBS_THEME = {
  bg: '#080c14',
  plotBg: '#0c1220',
  panelBg: '#101829',
  grid: 'rgba(148,163,184,0.12)',
  border: 'rgba(148,163,184,0.22)',
  text: '#e2e8f0',
  textMuted: '#94a3b8'
};
const ATERA_PLOT_COLORS = {
  '#fff': '#080c14',
  '#ffffff': '#080c14',
  '#f8fafc': '#080c14',
  '#f1f5f9': '#111827',
  '#edf2f7': '#161f30',
  '#e2e8f0': '#293548',
  '#cbd5e1': '#424e64',
  '#94a3b8': '#6d7b93',
  '#64748b': '#9fb0c8',
  '#475569': '#ced8e6',
  '#334155': '#e4ebf4',
  '#1e293b': '#f0f4fa',
  '#0f172a': '#f8fafc',
  '#142538': '#f0f5fa',
  '#0c2d54': '#f2f6fc',
  '#0068b7': '#38bdf8',
  '#0066cc': '#38bdf8',
  '#0066b3': '#38bdf8',
  '#005294': '#60a5fa',
  '#0f8a4b': '#4ade80',
  '#00a6b4': '#2dd4bf',
  'rgba(148,163,184,0.58)': 'rgba(148,163,184,0.34)',
  'rgba(148,163,184,0.65)': 'rgba(148,163,184,0.38)',
  'rgba(0,104,183,0.86)': 'rgba(56,189,248,0.88)',
  'rgba(0,104,183,0.75)': 'rgba(56,189,248,0.82)',
  'rgba(0,104,183,0.22)': 'rgba(56,189,248,0.24)',
  'rgba(0,104,183,0.18)': 'rgba(56,189,248,0.20)'
};
function drawScrimPill(ctx, text, x, y, opts = {}) {
  const font = opts.font || '600 10.5px IBM Plex Mono, Consolas, monospace';
  const padX = opts.padX ?? 7, padY = opts.padY ?? 4;
  ctx.save();
  ctx.font = font;
  const tw = ctx.measureText(text).width;
  const bw = tw + padX * 2, bh = 18;
  const bx = opts.align === 'right' ? x - bw : (opts.align === 'center' ? x - bw / 2 : x);
  ctx.fillStyle = opts.bg || 'rgba(8,12,20,0.84)';
  ctx.strokeStyle = opts.border || 'rgba(148,163,184,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(bx, y - 13, bw, bh, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = opts.color || '#f8fafc';
  ctx.textAlign = 'left';
  ctx.fillText(text, bx + padX, y);
  ctx.restore();
}
function getLogicalSize(canvas) {
  if (!canvas) return {W: 500, H: 260};
  if (!canvas._lw) {
    canvas._lw = canvas.width || 500;
    canvas._lh = canvas.height || 260;
  }
  return {W: canvas._lw, H: canvas._lh};
}
function prepareHiDPI(canvas) {
  const {W, H} = getLogicalSize(canvas);
  const dpr = Math.max(2, Math.min(3, window.devicePixelRatio || 2));
  const bw = Math.round(W * dpr), bh = Math.round(H * dpr);
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
    canvas.style.aspectRatio = `${W} / ${H}`;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return {ctx, W, H, dpr};
}
function getThemedCtx(canvas) {
  const {ctx} = prepareHiDPI(canvas);
  if (canvas && canvas.closest && canvas.closest('.light-theme')) return ctx;
  return new Proxy(ctx, {
    get(target, prop) {
      const val = target[prop];
      return typeof val === 'function' ? val.bind(target) : val;
    },
    set(target, prop, value) {
      if ((prop === 'fillStyle' || prop === 'strokeStyle') && typeof value === 'string') {
        const key = value.toLowerCase().replace(/\s+/g, '');
        target[prop] = ATERA_PLOT_COLORS[key] || value;
        return true;
      }
      target[prop] = value;
      return true;
    }
  });
}

function fmtNum(v, digits = 2) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return '—';
  const n = Number(v);
  if (Math.abs(n) >= 1000 && Number.isInteger(n)) return n.toLocaleString();
  if (Math.abs(n) >= 1000) return Math.round(n).toLocaleString();
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(digits);
}

function showCanvasTip(e, html) {
  const tip = document.getElementById('canvas-live-tip');
  if (!tip) return;
  tip.innerHTML = html;
  tip.style.display = 'block';
  const tw = tip.offsetWidth || 340;
  const th = tip.offsetHeight || 110;
  const cx = e?.clientX ?? 120;
  const cy = e?.clientY ?? 120;
  let x = cx + 16;
  let y = cy + 16;
  if (x + tw > window.innerWidth - 8) x = Math.max(8, cx - tw - 16);
  if (y + th > window.innerHeight - 8) y = Math.max(8, cy - th - 16);
  tip.style.left = x + 'px';
  tip.style.top = y + 'px';
}
function hideCanvasTip() {
  const tip = document.getElementById('canvas-live-tip');
  if (tip) tip.style.display = 'none';
}

// Universal Reusable Algorithm / Model / Skill Hover Card Registry
const _ALGO_TIP_STORE = {};
const _ALGO_TIP_KEYMAP = {};
let _algoTipSeq = 0;

function regAlgoCardTip(spec) {
  if (!spec) return '';
  const k = spec.key || `${spec.badge || ''}|${spec.title || ''}|${spec.sub || ''}|${(spec.metrics || []).join(',')}`;
  let id = _ALGO_TIP_KEYMAP[k];
  if (!id) {
    id = 'at_' + (++_algoTipSeq);
    _ALGO_TIP_KEYMAP[k] = id;
  }
  _ALGO_TIP_STORE[id] = spec;
  return id;
}

function showAlgoCardTip(ev, id) {
  const s = _ALGO_TIP_STORE[id];
  if (!s) return;
  const escT = v => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const col = s.color || '#38bdf8';
  const metricsHtml = Array.isArray(s.metrics) && s.metrics.length
    ? `<div class="ax-tip-kv">${s.metrics.filter(Boolean).map(m => `<span>${escT(m)}</span>`).join('')}</div>`
    : '';
  const eqHtml = s.formula ? `<div class="ax-tip-eq" style="color:${col}">${escT(s.formula)}</div>` : '';
  const subHtml = s.sub ? `<div style="font-size:10.5px;color:#94a3b8;margin-bottom:3px;font-family:var(--font-mono)">${escT(s.sub)}</div>` : '';
  const footHtml = s.foot ? `<div class="ax-tip-foot">${escT(s.foot)}</div>` : '';
  const html = `
    <div class="ax-tip-head">
      ${s.badge ? `<span class="ax-badge" style="background:${col}22;color:${col};border:1px solid ${col}55">${escT(s.badge)}</span>` : ''}
      <strong style="color:#f8fafc">${escT(s.title)}</strong>
    </div>
    ${subHtml}
    ${eqHtml}
    <div class="ax-tip-body">${escT(s.desc)}</div>
    ${metricsHtml}
    ${footHtml}
  `;
  showCanvasTip(ev, html);
}

function algoHoverAttrs(spec) {
  const id = regAlgoCardTip(spec);
  if (!id) return '';
  return `onmouseenter="showAlgoCardTip(event,'${id}')" onmousemove="showAlgoCardTip(event,'${id}')" onmouseleave="hideCanvasTip()"`;
}

// Universal X/Y Axis Hover Guide:
// 1) Hovering directly over a chart's X-axis (bottom or heatmap top) or Y-axis (left) displays axis meaning at cursor.
// 2) Injects a compact "X/Y 轴" hover pill into the card header so both axis meanings are also readable at a glance.
function bindCanvasAxisGuide(canvas, meta) {
  if (!canvas || !meta) return;
  const {W, H} = getLogicalSize(canvas);
  const padL = meta.padL ?? 46;
  const padB = meta.padB ?? 30;
  const padT = meta.padT ?? 18;
  const xAxisTop = !!meta.xAxisTop;
  const xLabel = meta.xLabel || '横坐标 (X)';
  const yLabel = meta.yLabel || '纵坐标 (Y)';
  const xDesc = meta.xDesc || '横轴表示样本、特征、空间位置或统计分组维度。';
  const yDesc = meta.yDesc || '纵轴表示对应指标的实测定量值、频数或亚群类别。';
  canvas._axisMeta = {xLabel, yLabel, xDesc, yDesc, padL, padB, padT, xAxisTop};

  // Attach/update "X/Y 轴" pill in parent card tools bar
  const box = canvas.closest && (canvas.closest('.chart-box') || canvas.closest('.region-details-card') || canvas.closest('.vc-card'));
  if (box) {
    let tools = box.querySelector('.chart-tools');
    if (!tools && box.classList.contains('vc-card')) {
      const hd = box.querySelector('.vc-card-head');
      if (hd) {
        tools = hd.querySelector('.vc-axis-host');
        if (!tools) {
          tools = document.createElement('span');
          tools.className = 'vc-axis-host';
          tools.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin-left:auto';
          hd.appendChild(tools);
        }
      }
    }
    if (tools) {
      let pill = tools.querySelector('.axis-guide-trigger');
      if (!pill) {
        pill = document.createElement('span');
        pill.className = 'fig-info-trigger axis-guide-trigger';
        pill.tabIndex = 0;
        tools.insertBefore(pill, tools.firstChild);
      }
      pill.innerHTML = `
        <span class="fig-info-btn" title="悬停查看横纵坐标含义"><span>X/Y 轴</span></span>
        <span class="fig-info-popover">
          <span class="fh-row" style="display:block"><span class="fh-tag fh-tag-x">横坐标 X</span><strong>${esc(xLabel)}</strong><br><span style="color:#d4d8df">${esc(xDesc)}</span></span>
          <span class="fh-row" style="display:block;margin-top:6px"><span class="fh-tag fh-tag-y">纵坐标 Y</span><strong>${esc(yLabel)}</strong><br><span style="color:#d1fae5">${esc(yDesc)}</span></span>
        </span>
      `;
    }
  }

  if (meta.skipMouseWrap) return;

  if (canvas.onmousemove && !canvas.onmousemove._isAxisWrapper) {
    canvas._origAxisMove = canvas.onmousemove;
  } else if (!canvas.onmousemove) {
    canvas._origAxisMove = null;
  }
  if (canvas.onmouseleave && !canvas.onmouseleave._isAxisWrapper) {
    canvas._origAxisLeave = canvas.onmouseleave;
  }
  const origMove = canvas._origAxisMove || null;
  const origLeave = canvas._origAxisLeave || hideCanvasTip;

  const wrapperMove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    const m = canvas._axisMeta || meta;
    const yZoneX = Math.max(38, (m.padL ?? 46) + 4);
    const xZoneBottom = H - Math.max(26, (m.padB ?? 30) + 4);
    const xZoneTop = Math.max(24, (m.padT ?? 24) + 2);
    const hitX = m.xAxisTop
      ? (my <= xZoneTop && mx >= Math.max(0, (m.padL ?? 46) - 6))
      : (my >= xZoneBottom && mx >= Math.max(0, (m.padL ?? 46) - 8));
    const hitY = mx <= yZoneX && (m.xAxisTop ? my > xZoneTop : my < xZoneBottom);

    if (hitY) {
      canvas.style.cursor = 'help';
      showCanvasTip(e, `<div class="ax-tip-head"><span class="ax-badge ax-y">Y 纵坐标</span><strong>${esc(m.yLabel)}</strong></div><div class="ax-tip-body">${esc(m.yDesc)}</div><div class="ax-tip-foot">${m.xAxisTop ? '悬停顶部列标签' : '悬停底部横轴'}可查看横坐标 (X) 含义</div>`);
      return;
    }
    if (hitX) {
      canvas.style.cursor = 'help';
      showCanvasTip(e, `<div class="ax-tip-head"><span class="ax-badge ax-x">X 横坐标</span><strong>${esc(m.xLabel)}</strong></div><div class="ax-tip-body">${esc(m.xDesc)}</div><div class="ax-tip-foot">悬停左侧纵轴可查看纵坐标 (Y) 含义</div>`);
      return;
    }
    canvas.style.cursor = origMove ? 'crosshair' : 'default';
    if (origMove) origMove(e);
    else hideCanvasTip();
  };
  wrapperMove._isAxisWrapper = true;

  const wrapperLeave = e => {
    canvas.style.cursor = 'default';
    if (origLeave) origLeave(e);
    else hideCanvasTip();
  };
  wrapperLeave._isAxisWrapper = true;

  canvas.onmousemove = wrapperMove;
  canvas.onmouseleave = wrapperLeave;
}

// 1. Real 24-bin Before vs After Histogram (from real JSON `metrics[]`) + Live Hover
function drawRealBeforeAfterHist(canvas, m) {
  if (!canvas || !m || !Array.isArray(m.before)) return;
  const ctx = getThemedCtx(canvas);
  const {W, H} = getLogicalSize(canvas);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);

  const padL = 54, padR = 18, padT = 18, padB = 34;
  const pw = W - padL - padR, ph = H - padT - padB;
  const bArr = m.before || [], aArr = m.after || [];
  const maxY = Math.max(1, ...bArr, ...aArr);

  ctx.strokeStyle = '#edf2f7'; ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g++) {
    const y = padT + (ph * g / 4);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + pw, y); ctx.stroke();
  }
  ctx.strokeStyle = '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(padL + pw, padT + ph);
  ctx.stroke();

  const n = bArr.length;
  const step = pw / n;
  for (let i = 0; i < n; i++) {
    const x = padL + i * step;
    const hb = (bArr[i] / maxY) * ph;
    const ha = ((aArr[i] || 0) / maxY) * ph;
    ctx.fillStyle = 'rgba(148,163,184,0.58)';
    ctx.fillRect(x + 1, padT + ph - hb, step * 0.48, hb);
    ctx.fillStyle = 'rgba(0,104,183,0.86)';
    ctx.fillRect(x + 1 + step * 0.44, padT + ph - ha, step * 0.48, ha);
  }

  const ext = m.extent || [0, n];
  ctx.fillStyle = '#475569'; ctx.font = '10.5px IBM Plex Mono, Consolas, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(fmtNum(maxY, 0), padL - 7, padT + 7);
  ctx.fillText(fmtNum(maxY / 2, 0), padL - 7, padT + ph / 2 + 4);
  ctx.fillText('0', padL - 7, padT + ph + 3);
  ctx.textAlign = 'left';
  ctx.fillText(fmtNum(ext[0], 1), padL, padT + ph + 16);
  ctx.textAlign = 'center';
  ctx.fillText(fmtNum((ext[0] + ext[1]) / 2, 1), padL + pw / 2, padT + ph + 16);
  ctx.textAlign = 'right';
  ctx.fillText(fmtNum(ext[1], 1) + (m.unit ? ' ' + m.unit : ''), padL + pw, padT + ph + 16);
  ctx.textAlign = 'left';

  // Top-right Before/After swatch legend & dashed median markers
  if (Array.isArray(m.median) && ext[1] > ext[0]) {
    const drawMed = (val, col) => {
      const f = (Number(val) - ext[0]) / (ext[1] - ext[0]);
      if (f < 0 || f > 1) return;
      const mx = padL + f * pw;
      ctx.save(); ctx.strokeStyle = col; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(mx, padT); ctx.lineTo(mx, padT + ph); ctx.stroke();
      ctx.restore();
    };
    drawMed(m.median[0], '#94a3b8');
    drawMed(m.median[1], '#38bdf8');
  }
  const lx = padL + pw - 122;
  ctx.save();
  ctx.fillStyle = '#0c1220'; ctx.strokeStyle = 'rgba(148,163,184,0.25)';
  ctx.fillRect(lx, padT + 4, 118, 22); ctx.strokeRect(lx, padT + 4, 118, 22);
  ctx.fillStyle = '#94a3b8'; ctx.fillRect(lx + 8, padT + 11, 8, 8);
  ctx.fillStyle = '#cbd5e1'; ctx.font = '10px system-ui, sans-serif'; ctx.fillText('QC前', lx + 20, padT + 19);
  ctx.fillStyle = '#38bdf8'; ctx.fillRect(lx + 62, padT + 11, 8, 8);
  ctx.fillStyle = '#e2e8f0'; ctx.fillText('QC后', lx + 74, padT + 19);
  ctx.restore();

  // Interactive cursor tooltip on histogram bars
  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const bi = Math.floor((mx - padL) / step);
    if (bi >= 0 && bi < n) {
      const lo = ext[0] + (ext[1] - ext[0]) * (bi / n);
      const hi = ext[0] + (ext[1] - ext[0]) * ((bi + 1) / n);
      showCanvasTip(e, `<strong>${m.label} · 区间 [${fmtNum(lo,1)}, ${fmtNum(hi,1)}] ${m.unit||''}</strong><br>QC 前单元数：${fmtNum(bArr[bi],0)}<br>QC 后保留数：${fmtNum(aArr[bi]||0,0)}<br>整体中位数：${fmtNum(m.median?.[0],1)} → ${fmtNum(m.median?.[1],1)}`);
    } else hideCanvasTip();
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {
    padL, padB, padT,
    xLabel: `${m.label}${m.unit ? ` (${m.unit})` : ''}`,
    xDesc: `单个细胞/空间单元的「${m.label}」实测数值区间，越靠右数值越高（范围 ${fmtNum(ext[0],1)}–${fmtNum(ext[1],1)}）。`,
    yLabel: '单元频数 (Count)',
    yDesc: '落入对应数值区间的细胞/空间单元数量；灰色为 QC 过滤前分布，蓝色为 QC 过滤后保留分布。'
  });
}

// 2. Real Flat Spatial Matrix Heatmap + Live Grid Coordinate Tooltip
function drawRealFlatGridHeatmap(canvas, flatArr, side, maxVal, validArr, label = '空间信号') {
  if (!canvas || !Array.isArray(flatArr) || !flatArr.length) return;
  const ctx = getThemedCtx(canvas);
  const {W, H} = getLogicalSize(canvas);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, W, H);

  const s = side || Math.round(Math.sqrt(flatArr.length));
  const padL = 16, padT = 14, padR = 72, padB = 16;
  const plotSide = Math.min(W - padL - padR, H - padT - padB);
  const offX = padL + ((W - padL - padR) - plotSide) / 2;
  const offY = padT + ((H - padT - padB) - plotSide) / 2;
  const cw = plotSide / s, ch = plotSide / s;

  let mVal = maxVal;
  if (!mVal || mVal <= 0) {
    mVal = 0;
    for (let i = 0; i < flatArr.length; i++) if (flatArr[i] > mVal) mVal = flatArr[i];
    if (mVal <= 0) mVal = 1;
  }

  for (let r = 0; r < s; r++) {
    for (let c = 0; c < s; c++) {
      const idx = r * s + c;
      const v = flatArr[idx] || 0;
      const isValid = validArr ? Boolean(validArr[idx]) : v > 0;
      ctx.fillStyle = (!isValid || v <= 0) ? '#edf2f7' : color10xViridis(v / mVal);
      ctx.fillRect(offX + c * cw, offY + r * ch, Math.max(1, cw - 0.4), Math.max(1, ch - 0.4));
    }
  }

  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1;
  ctx.strokeRect(offX, offY, plotSide, plotSide);

  const bx = Math.min(W - 56, offX + plotSide + 14), by = offY, bw = 12, bh = plotSide;
  for (let i = 0; i < bh; i++) {
    ctx.fillStyle = color10xViridis(1 - i / bh);
    ctx.fillRect(bx, by + i, bw, 1.5);
  }
  ctx.strokeStyle = '#cbd5e1'; ctx.strokeRect(bx, by, bw, bh);
  ctx.fillStyle = '#475569'; ctx.font = '10.5px IBM Plex Mono, Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(fmtNum(mVal, 1), bx + bw + 6, by + 9);
  ctx.fillText(fmtNum(mVal / 2, 1), bx + bw + 6, by + bh / 2 + 4);
  ctx.fillText('0', bx + bw + 6, by + bh);

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    const c = Math.floor((mx - offX) / cw), r = Math.floor((my - offY) / ch);
    if (c >= 0 && c < s && r >= 0 && r < s) {
      const idx = r * s + c;
      const v = flatArr[idx] || 0;
      const ok = validArr ? Boolean(validArr[idx]) : v > 0;
      showCanvasTip(e, `<strong>${label} · 空间网格 (${c}, ${r})</strong><br>实测值：${ok ? fmtNum(v, 2) : '背景/过滤剔除'}<br>相对峰值：${ok ? ((v / mVal) * 100).toFixed(1) + '%' : '—'}`);
    } else hideCanvasTip();
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {
    padL: Math.max(36, offX), padB: Math.max(24, H - (offY + plotSide)), padT: offY,
    xLabel: '组织空间横坐标 X (网格列)',
    xDesc: `二维组织切片水平方向物理网格位置（共 ${s} 列），用于定位 ${label} 在组织中的左右分区。`,
    yLabel: '组织空间纵坐标 Y (网格行)',
    yDesc: `二维组织切片垂直方向物理网格位置（共 ${s} 行）；色阶亮暗反映 ${label} 实测强度，右侧色条标定数值上下限。`
  });
}

// 3. Real PCA / UMAP / Spatial Cluster Scatter + Live Cluster Hover
function drawRealClusterScatter(canvas, points, axes) {
  if (!canvas || !Array.isArray(points) || !points.length) return;
  const ctx = getThemedCtx(canvas);
  const {W, H} = getLogicalSize(canvas);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);

  const padL = 52, padR = 16, padT = 14, padB = 34;
  const pw = W - padL - padR, ph = H - padT - padB;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const pt of points) {
    const x = Number(pt[0]), y = Number(pt[1]);
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  const rx = (maxX - minX) || 1, ry = (maxY - minY) || 1;
  ctx.strokeStyle = '#edf2f7'; ctx.lineWidth = 1;
  for (let g = 1; g < 4; g++) {
    const gx = padL + (g / 4) * pw, gy = padT + (g / 4) * ph;
    ctx.beginPath(); ctx.moveTo(gx, padT); ctx.lineTo(gx, padT + ph); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
  }
  ctx.strokeStyle = '#cbd5e1'; ctx.strokeRect(padL, padT, pw, ph);

  const uniq = [...new Set(points.map(p => String(p[2] ?? '0')))].sort();
  const cmap = Object.fromEntries(uniq.map((u, i) => [u, CLUSTER_PALETTE[i % CLUSTER_PALETTE.length]]));

  for (const pt of points) {
    const cx = padL + ((Number(pt[0]) - minX) / rx) * pw;
    const cy = padT + ph - ((Number(pt[1]) - minY) / ry) * ph;
    ctx.fillStyle = cmap[String(pt[2] ?? '0')] || '#38bdf8';
    ctx.globalAlpha = 0.84;
    ctx.beginPath(); ctx.arc(cx, cy, points.length > 800 ? 2.2 : 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#64748b'; ctx.font = '9.5px IBM Plex Mono, Consolas, monospace';
  ctx.textAlign = 'left'; ctx.fillText(fmtNum(minX, 1), padL, padT + ph + 13);
  ctx.textAlign = 'right'; ctx.fillText(fmtNum(maxX, 1), padL + pw, padT + ph + 13);
  ctx.textAlign = 'right'; ctx.fillText(fmtNum(maxY, 1), padL - 5, padT + 9);
  ctx.fillText(fmtNum(minY, 1), padL - 5, padT + ph);
  ctx.fillStyle = '#475569'; ctx.font = '10.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText((axes && axes[0]) || 'Dim 1', padL + pw / 2, H - 6);
  ctx.save();
  ctx.translate(14, padT + ph / 2); ctx.rotate(-Math.PI / 2);
  ctx.fillText((axes && axes[1]) || 'Dim 2', 0, 0);
  ctx.restore();
  ctx.textAlign = 'left';

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    let best = null, bestD = 225;
    for (let i = 0; i < points.length; i += Math.max(1, Math.floor(points.length / 600))) {
      const pt = points[i];
      const cx = padL + ((Number(pt[0]) - minX) / rx) * pw;
      const cy = padT + ph - ((Number(pt[1]) - minY) / ry) * ph;
      const d = (mx - cx) ** 2 + (my - cy) ** 2;
      if (d < bestD) { bestD = d; best = pt; }
    }
    if (best) {
      const lbl = /^\d+$/.test(String(best[2] ?? '0')) ? `Cluster ${best[2] ?? '0'}` : String(best[2]);
      showCanvasTip(e, `<strong>聚类亚群 ${esc(lbl)}</strong><br>${(axes && axes[0]) || 'X'}：${fmtNum(best[0], 2)} · ${(axes && axes[1]) || 'Y'}：${fmtNum(best[1], 2)}<br>说明：同色点为表达谱/表型高度相似的细胞或空间域`);
    } else hideCanvasTip();
  };
  canvas.onmouseleave = hideCanvasTip;
  const ax0 = (axes && axes[0]) || 'Dim 1', ax1 = (axes && axes[1]) || 'Dim 2';
  const isSp = /spatial/i.test(ax0), isLsi = /lsi/i.test(ax0);
  bindCanvasAxisGuide(canvas, {
    padL, padB, padT,
    xLabel: ax0,
    xDesc: isSp ? '单细胞或空间捕获单元在组织切片上的水平物理位置 (µm)。' : (isLsi ? '潜语义索引第一主维 (LSI1)，表征染色质开放性矩阵的最大全局变异方向。' : `高维表达/表型矩阵降维嵌入的第一坐标轴 (${ax0})，空间距离越近表示分子特征越相近。`),
    yLabel: ax1,
    yDesc: isSp ? '单细胞或空间捕获单元在组织切片上的垂直物理位置 (µm)，不同颜色代表独立细胞/空间域亚群。' : (isLsi ? '潜语义索引第二主维 (LSI2)，与 LSI1 共同区分脑区特异染色质开放域。' : `高维矩阵降维嵌入的第二坐标轴 (${ax1})，用于分离不同细胞谱系与功能状态群落。`)
  });
  return uniq.map(u => ({label: /^\d+$/.test(u) ? `Cluster ${u}` : u, color: cmap[u]}));
}

// 4. Real Gene-Gene Spearman Association Scatter + Live Hover
function drawRealAssociationScatter(canvas, assoc) {
  if (!canvas || !assoc || !Array.isArray(assoc.points) || !assoc.points.length) return;
  const ctx = getThemedCtx(canvas);
  const {W, H} = getLogicalSize(canvas);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);

  const padL = 52, padR = 16, padT = 16, padB = 34;
  const pw = W - padL - padR, ph = H - padT - padB;
  const pts = assoc.points;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (const pt of pts) {
    const x = Number(pt[0]), y = Number(pt[1]);
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    sx += x; sy += y; sxx += x * x; sxy += x * y;
  }
  const rx = (maxX - minX) || 1, ry = (maxY - minY) || 1;
  ctx.strokeStyle = '#edf2f7'; ctx.lineWidth = 1;
  for (let g = 1; g < 4; g++) {
    const gx = padL + (g / 4) * pw, gy = padT + (g / 4) * ph;
    ctx.beginPath(); ctx.moveTo(gx, padT); ctx.lineTo(gx, padT + ph); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
  }
  ctx.strokeStyle = '#cbd5e1';
  ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(padL + pw, padT + ph); ctx.stroke();

  for (const pt of pts) {
    const cx = padL + ((Number(pt[0]) - minX) / rx) * pw;
    const cy = padT + ph - ((Number(pt[1]) - minY) / ry) * ph;
    ctx.fillStyle = 'rgba(0,166,180,0.65)';
    ctx.beginPath(); ctx.arc(cx, cy, pts.length > 600 ? 2.2 : 3.1, 0, Math.PI * 2); ctx.fill();
  }
  // OLS trendline overlay
  const nPts = pts.length, denom = nPts * sxx - sx * sx;
  if (nPts > 2 && Math.abs(denom) > 1e-6) {
    const slope = (nPts * sxy - sx * sy) / denom, intercept = (sy - slope * sx) / nPts;
    const y0v = Math.max(minY, Math.min(maxY, slope * minX + intercept));
    const y1v = Math.max(minY, Math.min(maxY, slope * maxX + intercept));
    ctx.save(); ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(padL, padT + ph - ((y0v - minY) / ry) * ph);
    ctx.lineTo(padL + pw, padT + ph - ((y1v - minY) / ry) * ph);
    ctx.stroke(); ctx.restore();
  }
  const lbs = assoc.labels || ['Feature A', 'Feature B'];
  ctx.fillStyle = '#64748b'; ctx.font = '9.5px IBM Plex Mono, Consolas, monospace';
  ctx.textAlign = 'left'; ctx.fillText(fmtNum(minX, 1), padL, padT + ph + 13);
  ctx.textAlign = 'right'; ctx.fillText(fmtNum(maxX, 1), padL + pw, padT + ph + 13);
  ctx.fillText(fmtNum(maxY, 1), padL - 5, padT + 9);
  ctx.fillText(fmtNum(minY, 1), padL - 5, padT + ph);
  ctx.fillStyle = '#334155'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(lbs[0], padL + pw / 2, H - 6);
  ctx.save(); ctx.translate(14, padT + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(lbs[1], 0, 0); ctx.restore();
  ctx.textAlign = 'left';
  drawScrimPill(ctx, `Spearman ρ = ${fmtNum(assoc.rho, 4)} (n=${fmtNum(assoc.n, 0)})`, padL + 8, padT + 20, {color:'#58b3ff'});

  const strength = Math.abs(assoc.rho) >= 0.7 ? '极强正/负共表达' : (Math.abs(assoc.rho) >= 0.3 ? '中等协同相关' : '独立/弱相关表达');
  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    const gx = minX + ((mx - padL) / pw) * rx;
    const gy = minY + ((padT + ph - my) / ph) * ry;
    if (mx >= padL && mx <= padL + pw && my >= padT && my <= padT + ph) {
      showCanvasTip(e, `<strong>${lbs[0]} vs ${lbs[1]}</strong><br>当前坐标：(${fmtNum(gx, 2)}, ${fmtNum(gy, 2)})<br>整体 Spearman ρ = ${fmtNum(assoc.rho, 4)}（${strength}，n=${fmtNum(assoc.n, 0)}）`);
    } else hideCanvasTip();
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {
    padL, padB, padT,
    xLabel: `${lbs[0]} 表达/丰度`,
    xDesc: `横轴为第一个分子特征「${lbs[0]}」在各有效空间单元中的实测定量水平。`,
    yLabel: `${lbs[1]} 表达/丰度`,
    yDesc: `纵轴为第二个分子特征「${lbs[1]}」的同步定量水平；整体趋势斜率与 Spearman ρ = ${fmtNum(assoc.rho, 4)} 反映二者空间协同强度。`
  });
}

// 5. Real Cluster × Feature Mean Expression Heatmap + Live Cell Hover
function drawRealClusterHeatmap(canvas, features, groups) {
  if (!canvas || !features || !features.length || !groups) return;
  const gKeys = Object.keys(groups);
  if (!gKeys.length) return;
  const ctx = getThemedCtx(canvas);
  const {W, H} = getLogicalSize(canvas);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);

  const feats = features.slice(0, 10);
  const padL = 96, padR = 58, padT = 28, padB = 14;
  const cw = (W - padL - padR) / gKeys.length;
  const ch = (H - padT - padB) / feats.length;
  let maxV = 0;
  gKeys.forEach(k => (groups[k] || []).slice(0, feats.length).forEach(v => { if (v > maxV) maxV = v; }));
  if (maxV <= 0) maxV = 1;

  gKeys.forEach((k, ci) => {
    ctx.fillStyle = '#334155'; ctx.font = '600 10.5px IBM Plex Sans, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`C${k}`, padL + ci * cw + cw / 2, 18);
    ctx.textAlign = 'left';
    const arr = groups[k] || [];
    feats.forEach((f, ri) => {
      const v = arr[ri] || 0;
      ctx.fillStyle = color10xViridis(v / maxV);
      ctx.fillRect(padL + ci * cw + 1, padT + ri * ch + 1, cw - 2, ch - 2);
    });
  });
  ctx.fillStyle = '#334155'; ctx.font = '10.5px IBM Plex Mono, Consolas, monospace';
  ctx.textAlign = 'right';
  feats.forEach((f, ri) => {
    const s = String(f);
    ctx.fillText(s.length > 12 ? s.slice(0, 11) + '…' : s, padL - 8, padT + ri * ch + ch * 0.68);
  });
  // Right vertical Viridis colorbar
  const cbX = W - padR + 12, cbW = 10, cbY = padT, cbH = H - padT - padB;
  for (let i = 0; i < cbH; i++) {
    ctx.fillStyle = color10xViridis(1 - i / cbH);
    ctx.fillRect(cbX, cbY + i, cbW, 1.5);
  }
  ctx.strokeStyle = '#cbd5e1'; ctx.strokeRect(cbX, cbY, cbW, cbH);
  ctx.textAlign = 'left'; ctx.font = '9.5px IBM Plex Mono, Consolas, monospace'; ctx.fillStyle = '#475569';
  ctx.fillText(fmtNum(maxV, 1), cbX + cbW + 4, cbY + 8);
  ctx.fillText('0.0', cbX + cbW + 4, cbY + cbH);

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    const ci = Math.floor((mx - padL) / cw), ri = Math.floor((my - padT) / ch);
    if (ci >= 0 && ci < gKeys.length && ri >= 0 && ri < feats.length) {
      const k = gKeys[ci], f = feats[ri], v = (groups[k] || [])[ri] || 0;
      showCanvasTip(e, `<strong>标志基因 ${f} · 亚群 Cluster ${k}</strong><br>平均归一化表达：${fmtNum(v, 3)}<br>说明：颜色越亮表示该基因在 Cluster ${k} 中越显著富集`);
    } else hideCanvasTip();
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {
    padL, padB, padT, xAxisTop: true,
    xLabel: '聚类亚群 (Cluster 编号)',
    xDesc: '热图列维度：经图社区聚类划分的独立细胞或空间域亚群，用于横向比较标志特征特异性。',
    yLabel: '亚群 Top 标志特征',
    yDesc: '热图行维度：高变差异基因/蛋白/开放峰；色块越亮代表该特征在对应亚群中平均归一化表达越高。'
  });
}

// 6. Interactive Tissue / Simulation & 3D Organ Canvas (HiDPI 1:1 Aspect Square + Obsidian Theme)
function drawTissueSimCanvas(canvas, realFlatArr, side, opts = {}) {
  if (!canvas) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  ctx.fillStyle = OBS_THEME.bg; ctx.fillRect(0, 0, W, H);
  const s = side || 16;
  const padL = 16, padT = 14, padR = 76, padB = 16;
  const plotSide = Math.min(W - padL - padR, H - padT - padB);
  const offX = padL + ((W - padL - padR) - plotSide) / 2;
  const offY = padT + ((H - padT - padB) - plotSide) / 2;
  const cw = plotSide / s, ch = plotSide / s;
  let maxV = 1;
  if (Array.isArray(realFlatArr) && realFlatArr.length) {
    for (const v of realFlatArr) if (v > maxV) maxV = v;
  }
  ctx.fillStyle = OBS_THEME.plotBg; ctx.fillRect(offX, offY, plotSide, plotSide);
  for (let r = 0; r < s; r++) {
    for (let c = 0; c < s; c++) {
      const idx = r * s + c;
      const v = realFlatArr ? (realFlatArr[idx] || 0) : 0;
      if (v <= 0) continue;
      const t = v / maxV;
      ctx.fillStyle = opts.heMode
        ? `rgba(${Math.round(182 + t * 62)},${Math.round(98 + (1 - t) * 74)},${Math.round(176 + t * 48)},0.90)`
        : color10xViridis(t);
      ctx.fillRect(offX + c * cw + 0.6, offY + r * ch + 0.6, Math.max(1, cw - 1.2), Math.max(1, ch - 1.2));
    }
  }
  ctx.strokeStyle = OBS_THEME.border; ctx.lineWidth = 1;
  ctx.strokeRect(offX, offY, plotSide, plotSide);

  if (opts.rois) {
    opts.rois.forEach((roi, i) => {
      const rx = offX + (roi.col - 1) * cw, ry = offY + (roi.row - 1) * ch;
      const rw = cw * 3, rh = ch * 3;
      ctx.strokeStyle = i === 0 ? '#facc15' : '#38bdf8';
      ctx.lineWidth = 2.0;
      ctx.strokeRect(rx, ry, rw, rh);
      const lblY = Math.max(offY + 15, ry - 4);
      drawScrimPill(ctx, roi.id, rx, lblY, {color: i === 0 ? '#facc15' : '#38bdf8', padX: 5});
    });
  }
  if (opts.simMode && opts.coords) {
    const sx = offX + opts.coords.x * cw + cw / 2, sy = offY + opts.coords.y * ch + ch / 2;
    if (opts.simMode === 'perturb') {
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.2; ctx.setLineDash([5, 3]);
      ctx.strokeRect(sx - cw * 1.6, sy - ch * 1.6, cw * 3.2, ch * 3.2); ctx.setLineDash([]);
      drawScrimPill(ctx, '套索扰动 ROI', sx - cw * 1.6, Math.max(offY + 15, sy - ch * 1.8), {color: '#facc15'});
    } else if (opts.simMode === 'add') {
      ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fillStyle = '#22d3ee'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      drawScrimPill(ctx, '+ 虚拟细胞注入点', sx + 10, sy + 4, {color: '#fff'});
    } else if (opts.simMode === 'move') {
      const ex = offX + opts.coords.x2 * cw + cw / 2, ey = offY + opts.coords.y2 * ch + ch / 2;
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(ex, ey, 7, 0, Math.PI * 2); ctx.fill();
      drawScrimPill(ctx, '起点', sx - 14, sy - 10, {color: '#7dd3fc'});
      drawScrimPill(ctx, '终点', ex - 14, ey - 10, {color: '#fda4af'});
    }
  }

  // Right Intensity Colorbar Legend (H&E Morphology or Viridis Intensity)
  const bx = Math.min(W - 58, offX + plotSide + 14), bw = 11, by = offY, bh = plotSide;
  for (let i = 0; i < bh; i++) {
    const t = 1 - i / bh;
    ctx.fillStyle = opts.heMode
      ? `rgb(${Math.round(182 + t * 62)},${Math.round(98 + (1 - t) * 74)},${Math.round(176 + t * 48)})`
      : color10xViridis(t);
    ctx.fillRect(bx, by + i, bw, 1.5);
  }
  ctx.strokeStyle = OBS_THEME.border; ctx.strokeRect(bx, by, bw, bh);
  ctx.fillStyle = OBS_THEME.textMuted; ctx.font = '9.5px IBM Plex Mono, Consolas, monospace'; ctx.textAlign = 'left';
  ctx.fillText(opts.heMode ? '高密度' : fmtNum(maxV, 0), bx + bw + 5, by + 8);
  ctx.fillText(opts.heMode ? '基质' : '0', bx + bw + 5, by + bh);

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    const c = Math.floor((mx - offX) / cw), r = Math.floor((my - offY) / ch);
    if (c >= 0 && c < s && r >= 0 && r < s && typeof showCanvasTip === 'function') {
      const v = realFlatArr ? (realFlatArr[r * s + c] || 0) : 0;
      showCanvasTip(e, `<strong>${opts.heMode ? 'H&amp;E 配准底图' : '空间密度'} · (${c}, ${r})</strong><br>捕获强度：${v > 0 ? fmtNum(v, 1) : '背景空白'}`);
    } else if (typeof hideCanvasTip === 'function') hideCanvasTip();
  };
  canvas.onmouseleave = () => { if (typeof hideCanvasTip === 'function') hideCanvasTip(); };
}

function drawLineChart10x(canvas, labels, series) {
  if (!canvas) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  ctx.fillStyle = OBS_THEME.bg; ctx.fillRect(0, 0, W, H);
  const padL = 42, padR = 16, padT = 18, padB = 28;
  const pw = W - padL - padR, ph = H - padT - padB;
  ctx.strokeStyle = OBS_THEME.border;
  ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(padL + pw, padT + ph); ctx.stroke();
  series.forEach(s => {
    ctx.strokeStyle = s.color; ctx.lineWidth = 2.4; ctx.beginPath();
    s.values.forEach((v, i) => {
      const x = padL + (i / (labels.length - 1)) * pw, y = padT + ph - v * ph;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });
  ctx.fillStyle = OBS_THEME.textMuted; ctx.font = '10px system-ui, sans-serif'; ctx.textAlign = 'center';
  labels.forEach((lb, i) => ctx.fillText(lb, padL + (i / (labels.length - 1)) * pw, padT + ph + 15));
  ctx.textAlign = 'left';
}

function drawVirtualOrgan3D(canvas, angle = 0.45, gene = 'COL1A1') {
  if (!canvas) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  ctx.fillStyle = OBS_THEME.bg; ctx.fillRect(0, 0, W, H);
  let seed = 1337 + gene.charCodeAt(0) * 31;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const pts = [];
  for (let i = 0; i < 440; i++) {
    const u = rnd() * Math.PI * 2, v = Math.acos(2 * rnd() - 1);
    const lobe = i % 2 === 0 ? -0.58 : 0.58;
    const r = 0.62 + 0.14 * Math.sin(u * 2) * Math.sin(v * 2) + (rnd() - 0.5) * 0.1;
    const x = lobe + r * 0.72 * Math.sin(v) * Math.cos(u), y = r * 1.15 * Math.cos(v), z = r * 0.72 * Math.sin(v) * Math.sin(u);
    const expr = Math.max(0.05, Math.min(1, 0.35 + 0.65 * Math.exp(-((x - 0.3) ** 2 + (y + 0.2) ** 2) * 1.8) + (rnd() - 0.5) * 0.2));
    pts.push({rx: x * Math.cos(angle) - z * Math.sin(angle), ry: y, rz: x * Math.sin(angle) + z * Math.cos(angle), expr});
  }
  pts.sort((a, b) => a.rz - b.rz);
  pts.forEach(p => {
    const sc = 128 / (2.6 - p.rz * 0.45);
    ctx.beginPath(); ctx.arc(W / 2 + p.rx * sc * 1.75, H / 2 + p.ry * sc * 1.25, Math.max(1.8, (p.rz + 1.6) * 2.1), 0, Math.PI * 2);
    ctx.fillStyle = color10xViridis(p.expr); ctx.globalAlpha = 0.45 + 0.55 * ((p.rz + 1.5) / 3); ctx.fill();
  });
  ctx.globalAlpha = 1; ctx.fillStyle = OBS_THEME.text; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`虚拟器官 3D 空间表达视图 · 基因：${gene}`, 14, 22);
}

// ==================== PLATFORM-EXCLUSIVE SPATIAL TISSUE QC OVERLAY RENDERER ====================
function _buildOverlayTextures(grid, validGrid, side, isDiscreteExclusion, visualStyle = 'xenium_dapi') {
  const tw = 320, th = 256;
  const morph = document.createElement('canvas'); morph.width = tw; morph.height = th;
  const mctx = morph.getContext('2d');
  const mImg = mctx.createImageData(tw, th);

  const vals = new Float32Array(tw * th);
  const mask = new Uint8Array(tw * th);
  const s = Math.max(2, side || Math.round(Math.sqrt(grid.length)));

  let gMax = 0;
  for (let i = 0; i < grid.length; i++) if (grid[i] > gMax) gMax = grid[i];
  if (gMax <= 0) gMax = 1;

  const hash = (x, y) => {
    let n = (x * 374761393 + y * 668265263) ^ (s * 1274126177);
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  };
  const isPuck = visualStyle === 'slideseq_puck';
  const isHE = visualStyle === 'visium_he';
  const isIHC = visualStyle === 'ihc_dab';
  const isSSDNA = visualStyle === 'stereo_ssdna';

  for (let py = 0; py < th; py++) {
    const gy = (py / (th - 1)) * (s - 1);
    const y0 = Math.floor(gy), y1 = Math.min(s - 1, y0 + 1), fy = gy - y0;
    const ny = (py / th - 0.5) * 2;
    for (let px = 0; px < tw; px++) {
      const gx = (px / (tw - 1)) * (s - 1);
      const x0 = Math.floor(gx), x1 = Math.min(s - 1, x0 + 1), fx = gx - x0;
      const nx = (px / tw - 0.5) * 2 * (tw / th);

      const i00 = y0 * s + x0, i10 = y0 * s + x1, i01 = y1 * s + x0, i11 = y1 * s + x1;
      const v00 = grid[i00] || 0, v10 = grid[i10] || 0, v01 = grid[i01] || 0, v11 = grid[i11] || 0;
      const ok00 = validGrid ? (validGrid[i00] ? 1 : 0) : (v00 > 0 ? 1 : 0);
      const ok10 = validGrid ? (validGrid[i10] ? 1 : 0) : (v10 > 0 ? 1 : 0);
      const ok01 = validGrid ? (validGrid[i01] ? 1 : 0) : (v01 > 0 ? 1 : 0);
      const ok11 = validGrid ? (validGrid[i11] ? 1 : 0) : (v11 > 0 ? 1 : 0);

      const wTop = ok00 * (1 - fx) + ok10 * fx;
      const wBot = ok01 * (1 - fx) + ok11 * fx;
      const tissueW = wTop * (1 - fy) + wBot * fy;
      const edgeNoise = (hash(px >> 1, py >> 1) - 0.5) * 0.14;
      const inPuck = !isPuck || (nx * nx + ny * ny <= 0.90);
      const inTissue = inPuck && (tissueW + edgeNoise > 0.34);

      const idx = py * tw + px;
      const p4 = idx * 4;
      if (!inTissue) {
        mask[idx] = 0;
        vals[idx] = 0;
        if (isHE || isIHC) {
          mImg.data[p4] = 236; mImg.data[p4 + 1] = 234; mImg.data[p4 + 2] = 240; mImg.data[p4 + 3] = 255;
        } else {
          mImg.data[p4] = 8; mImg.data[p4 + 1] = 8; mImg.data[p4 + 2] = 12; mImg.data[p4 + 3] = 255;
        }
      } else {
        mask[idx] = 1;
        let interp;
        if (isDiscreteExclusion) {
          const nnIdx = Math.round(gy) * s + Math.round(gx);
          interp = grid[nnIdx] || 0;
        } else {
          const top = v00 * (1 - fx) + v10 * fx;
          const bot = v01 * (1 - fx) + v11 * fx;
          interp = top * (1 - fy) + bot * fy;
        }
        vals[idx] = interp;

        const norm = Math.sqrt(Math.max(0, Math.min(1, interp / gMax)));
        const nFine = hash(px, py);
        const nMid = hash(px >> 2, py >> 2);
        const ridge = 0.5 + 0.5 * Math.sin((px * 0.11 + py * 0.07) + nMid * 3.1);
        const nuclei = nFine > 0.72 ? (nFine - 0.72) * 3.2 : 0;

        if (isHE) {
          // Authentic pink-eosin stroma & violet-hematoxylin nuclei
          const isNuc = nFine > 0.70;
          mImg.data[p4]     = Math.round(isNuc ? 102 + ridge * 28 : 212 - norm * 32 + ridge * 16);
          mImg.data[p4 + 1] = Math.round(isNuc ? 64  + ridge * 20 : 154 - norm * 34 + ridge * 12);
          mImg.data[p4 + 2] = Math.round(isNuc ? 148 + ridge * 30 : 196 - norm * 16 + ridge * 14);
          mImg.data[p4 + 3] = 255;
        } else if (isIHC) {
          // Authentic light-blue hematoxylin counterstain brightfield tissue
          const isNuc = nFine > 0.68;
          mImg.data[p4]     = Math.round(isNuc ? 132 : 214 - ridge * 18);
          mImg.data[p4 + 1] = Math.round(isNuc ? 148 : 218 - ridge * 14);
          mImg.data[p4 + 2] = Math.round(isNuc ? 186 : 230 - ridge * 10);
          mImg.data[p4 + 3] = 255;
        } else if (isSSDNA) {
          // STOmics ssDNA cyan-silver fluorescent nuclear stain
          const lum = Math.min(245, Math.max(24, Math.round(32 + norm * 88 + ridge * 26 + nuclei * 104)));
          mImg.data[p4]     = Math.round(lum * 0.68);
          mImg.data[p4 + 1] = Math.min(255, Math.round(lum * 0.98));
          mImg.data[p4 + 2] = Math.min(255, Math.round(lum * 1.08));
          mImg.data[p4 + 3] = 255;
        } else {
          // Classic dark-field DAPI nuclear morphology
          const lum = Math.min(245, Math.max(22, Math.round(38 + norm * 96 + ridge * 32 + nuclei * 92)));
          mImg.data[p4] = lum; mImg.data[p4 + 1] = lum; mImg.data[p4 + 2] = Math.min(255, lum + 10); mImg.data[p4 + 3] = 255;
        }
      }
    }
  }
  mctx.putImageData(mImg, 0, 0);
  return {morph, vals, mask, tw, th, s};
}

function drawTissueQCOverlay(canvas, st) {
  if (!canvas || !st || !st.grid || !st.grid.length) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  const style = st.visualStyle || 'xenium_dapi';
  const cmap = st.cmap || 'viridis';
  const isBright = style === 'ihc_dab';

  const cacheKey = `${st.cacheId || ''}_${st.binKey}_${st.metricKey}_${st.side}_${style}`;
  if (!st._tex || st._texKey !== cacheKey) {
    st._tex = _buildOverlayTextures(st.grid, st.validGrid, st.side, st.metricKey === 'excl', style);
    st._texKey = cacheKey;
  }
  const {morph, vals, mask, tw, th} = st._tex;

  const hcan = st._hcan || (st._hcan = document.createElement('canvas'));
  hcan.width = tw; hcan.height = th;
  const hctx = hcan.getContext('2d');
  const hImg = hctx.createImageData(tw, th);
  const cMax = Math.max(1e-6, st.colorMax || 1);

  for (let i = 0; i < tw * th; i++) {
    const p4 = i * 4;
    if (!mask[i]) {
      if (isBright || style === 'visium_he') {
        hImg.data[p4] = 0; hImg.data[p4 + 1] = 0; hImg.data[p4 + 2] = 0; hImg.data[p4 + 3] = 0;
      } else if (style === 'xenium_dapi' || style === 'cosmx_fov') {
        hImg.data[p4] = 26; hImg.data[p4 + 1] = 4; hImg.data[p4 + 2] = 36; hImg.data[p4 + 3] = 210;
      } else {
        hImg.data[p4] = 6; hImg.data[p4 + 1] = 8; hImg.data[p4 + 2] = 14; hImg.data[p4 + 3] = 180;
      }
    } else {
      const t = Math.max(0, Math.min(1, vals[i] / cMax));
      const [r, g, b] = sampleCmapRGB(cmap, t);
      hImg.data[p4] = r; hImg.data[p4 + 1] = g; hImg.data[p4 + 2] = b; hImg.data[p4 + 3] = 255;
    }
  }
  hctx.putImageData(hImg, 0, 0);

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);

  const padL = 70, padR = 98, padT = 16, padB = 46;
  const pw = W - padL - padR, ph = H - padT - padB;
  const zoom = st.zoom || 1, panX = st.panX || 0, panY = st.panY || 0;

  ctx.save();
  ctx.beginPath();
  ctx.rect(padL, padT, pw, ph);
  ctx.clip();

  ctx.fillStyle = (style === 'visium_he' || isBright) ? '#18191e' : '#050507';
  ctx.fillRect(padL, padT, pw, ph);

  const dw = pw * zoom, dh = ph * zoom;
  const dx = padL + (pw - dw) / 2 + panX;
  const dy = padT + (ph - dh) / 2 + panY;

  if (st.morphOpacity > 0.005) {
    ctx.globalAlpha = Math.max(0, Math.min(1, st.morphOpacity));
    ctx.drawImage(morph, dx, dy, dw, dh);
  }
  if (st.showHeatmap && st.heatOpacity > 0.005) {
    ctx.globalAlpha = Math.max(0, Math.min(1, st.heatOpacity));
    ctx.drawImage(hcan, dx, dy, dw, dh);
  }
  ctx.globalAlpha = 1;

  // Platform-Authentic Spatial Instrument Overlays!
  if (style === 'visium_he') {
    // 10x Visium HD CytAssist Capture Area Fiducial Corner Marks
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.6;
    const m = 10, len = 18;
    [[dx+m,dy+m,1,1],[dx+dw-m,dy+m,-1,1],[dx+m,dy+dh-m,1,-1],[dx+dw-m,dy+dh-m,-1,-1]].forEach(([x,y,sx,sy]) => {
      ctx.beginPath(); ctx.moveTo(x, y + sy * len); ctx.lineTo(x, y); ctx.lineTo(x + sx * len, y); ctx.stroke();
    });
    drawScrimPill(ctx, 'CytAssist 6.5×6.5 mm Fiducial Frame', dx + 12, dy + 22);
  } else if (style === 'stereo_ssdna') {
    // STOmics SAW Tissue Cut Dashed Contour Boundary
    ctx.strokeStyle = 'rgba(56,189,248,0.85)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]);
    ctx.strokeRect(dx + dw * 0.06, dy + dh * 0.06, dw * 0.88, dh * 0.88);
    ctx.setLineDash([]);
    drawScrimPill(ctx, 'SAW Tissue Cut Mask · DNB Chip', dx + dw * 0.08, dy + dh * 0.11, {color:'#38bdf8'});
  } else if (style === 'cosmx_fov') {
    // NanoString AtoMx Numbered FOV Tile Grid (4x4 FOVs)
    ctx.strokeStyle = 'rgba(255,255,255,0.36)'; ctx.lineWidth = 1;
    const cols = 4, rows = 4;
    const fw = dw / cols, fh = dh / rows;
    ctx.font = '10px IBM Plex Mono, monospace';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const fx = dx + c * fw, fy = dy + r * fh;
        const flagged = (r === 0 && c === 3) || (r === 3 && c === 0);
        ctx.strokeStyle = flagged ? 'rgba(232,75,80,0.85)' : 'rgba(255,255,255,0.32)';
        ctx.strokeRect(fx + 1, fy + 1, fw - 2, fh - 2);
        ctx.fillStyle = flagged ? '#fca5a5' : 'rgba(255,255,255,0.68)';
        ctx.fillText(`FOV-${String(r * cols + c + 1).padStart(2, '0')}`, fx + 5, fy + 13);
      }
    }
  } else if (style === 'slideseq_puck') {
    // Slide-seq Circular 3mm Glass Puck Ring
    const cx = dx + dw / 2, cy = dy + dh / 2, rad = Math.min(dw, dh) * 0.46;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '10px IBM Plex Mono, monospace';
    ctx.fillText('Puck Ø 3.0 mm', cx - 36, cy - rad + 15);
  } else if (style === 'codex_mux' || style === 'comet_seqif') {
    // Akoya / Lunaphore Multi-Cycle Registration Crosshairs
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(dx + dw / 2, dy); ctx.lineTo(dx + dw / 2, dy + dh); ctx.moveTo(dx, dy + dh / 2); ctx.lineTo(dx + dw, dy + dh / 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.font = '10px IBM Plex Mono, monospace';
    ctx.fillText(style === 'codex_mux' ? 'ASHLAR Cycle Registration Grid' : 'seqIF Multi-Cycle Alignment (TRE < 0.5 µm)', dx + 12, dy + 18);
  } else if (style === 'atac_grid' || style === 'cite_dual') {
    // DBiT Orthogonal Microfluidic Channel Frame
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 0.8;
    for (let k = 1; k < 8; k++) {
      ctx.beginPath();
      ctx.moveTo(dx + (dw * k) / 8, dy); ctx.lineTo(dx + (dw * k) / 8, dy + dh);
      ctx.moveTo(dx, dy + (dh * k) / 8); ctx.lineTo(dx + dw, dy + (dh * k) / 8);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.font = '10px IBM Plex Mono, monospace';
    ctx.fillText(style === 'atac_grid' ? 'DBiT Microfluidic Channel Array' : 'Co-Registered RNA + ADT Barcodes', dx + 12, dy + 18);
  } else if (style === 'maldi_ion') {
    ctx.fillStyle = 'rgba(252,255,164,0.85)'; ctx.font = '10px IBM Plex Mono, monospace';
    ctx.fillText('MALDI-MSI Raster Ion Scan · TIC Normalized', dx + 12, dy + 18);
  }

  ctx.restore();
  ctx.globalAlpha = 1;

  // Axes borders (#666)
  ctx.strokeStyle = '#666666';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + ph);
  ctx.lineTo(padL + pw, padT + ph);
  ctx.stroke();

  const spanX = st.spanUmX || (st.side * (st.pitchUm || 20));
  const spanY = st.spanUmY || (st.side * (st.pitchUm || 20));
  ctx.fillStyle = '#cccccc';
  ctx.font = '11px Inconsolata, IBM Plex Mono, Consolas, monospace';
  const nTicks = 5;
  for (let i = 1; i <= nTicks; i++) {
    const frac = i / (nTicks + 0.4);
    const tx = padL + frac * pw;
    const xVal = Math.round(spanX * frac);
    ctx.strokeStyle = '#666666';
    ctx.beginPath(); ctx.moveTo(tx, padT + ph); ctx.lineTo(tx, padT + ph + 4); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillText(String(xVal), tx, padT + ph + 16);

    const ty = padT + frac * ph;
    const yVal = Math.round(spanY * frac);
    ctx.beginPath(); ctx.moveTo(padL - 4, ty); ctx.lineTo(padL, ty); ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(String(yVal), padL - 8, ty + 4);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '600 12px IBM Plex Sans, system-ui, sans-serif';
  ctx.fillText('x (µm)', padL + pw / 2, H - 8);
  ctx.textAlign = 'left';
  ctx.save();
  ctx.translate(15, padT + ph / 2 + 18);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('y (µm)', 0, 0);
  ctx.restore();

  // Right Vertical Platform-Matched Colorbar
  const cbX = padL + pw + 16, cbW = 14, cbY = padT + 2, cbH = ph - 4;
  for (let i = 0; i < cbH; i++) {
    const t = 1 - i / cbH;
    ctx.fillStyle = colorCmap(cmap, t);
    ctx.fillRect(cbX, cbY + i, cbW, 1.5);
  }
  ctx.strokeStyle = '#444444';
  ctx.strokeRect(cbX, cbY, cbW, cbH);

  ctx.fillStyle = '#cccccc';
  ctx.font = '11px Inconsolata, IBM Plex Mono, Consolas, monospace';
  const fmtBar = v => v >= 10000 ? (v / 1000).toFixed(0) + 'k' : (v >= 1000 ? (v / 1000).toFixed(1) + 'k' : (v < 10 ? v.toFixed(1) : Math.round(v)));
  for (let k = 0; k <= 5; k++) {
    const frac = k / 5;
    const ty = cbY + cbH * (1 - frac);
    ctx.fillText(String(fmtBar(cMax * frac)), cbX + cbW + 6, ty + 4);
  }
  ctx.save();
  ctx.translate(W - 12, cbY + cbH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#d1d5db';
  ctx.textAlign = 'center';
  ctx.font = '11.5px Overpass, IBM Plex Sans, sans-serif';
  ctx.fillText(st.unitLabel || 'Counts per bin', 0, 0);
  ctx.restore();

  // Interactive Pan / Zoom / Double-click Reset / Hover Tooltip
  if (!canvas._rdBound) {
    canvas._rdBound = true;
    let dragging = false, lx = 0, ly = 0;
    canvas.addEventListener('mousedown', e => { dragging = true; lx = e.clientX; ly = e.clientY; });
    window.addEventListener('mouseup', () => { dragging = false; });
    canvas.addEventListener('mousemove', e => {
      const curSt = canvas._rdState;
      if (!curSt) return;
      if (dragging) {
        curSt.panX = (curSt.panX || 0) + (e.clientX - lx);
        curSt.panY = (curSt.panY || 0) + (e.clientY - ly);
        lx = e.clientX; ly = e.clientY;
        drawTissueQCOverlay(canvas, curSt);
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * W;
      const my = ((e.clientY - rect.top) / rect.height) * H;
      if (mx >= padL && mx <= padL + pw && my >= padT && my <= padT + ph) {
        const z = curSt.zoom || 1, px0 = curSt.panX || 0, py0 = curSt.panY || 0;
        const dw0 = pw * z, dh0 = ph * z;
        const dx0 = padL + (pw - dw0) / 2 + px0, dy0 = padT + (ph - dh0) / 2 + py0;
        const u = (mx - dx0) / dw0, v = (my - dy0) / dh0;
        if (u >= 0 && u <= 1 && v >= 0 && v <= 1) {
          const s = curSt.side;
          const gc = Math.min(s - 1, Math.max(0, Math.floor(u * s)));
          const gr = Math.min(s - 1, Math.max(0, Math.floor(v * s)));
          const val = curSt.grid[gr * s + gc] || 0;
          const xUm = Math.round(u * (curSt.spanUmX || s * (curSt.pitchUm || 20)));
          const yUm = Math.round(v * (curSt.spanUmY || s * (curSt.pitchUm || 20)));
          const ok = curSt.validGrid ? Boolean(curSt.validGrid[gr * s + gc]) : val > 0;
          showCanvasTip(e, `<strong>${curSt.metricLabel} · ${curSt.binLabel}</strong><br>坐标：(${xUm.toLocaleString()} µm, ${yUm.toLocaleString()} µm)<br>网格：[col ${gc + 1}, row ${gr + 1}]<br>实测值：<strong>${ok ? fmtNum(val, 2) : 'NaN (组织外)'}</strong> ${ok ? (curSt.unitShort || '') : ''}`);
          return;
        }
      } else if (mx < padL && my >= padT && my <= padT + ph) {
        canvas.style.cursor = 'help';
        showCanvasTip(e, `<div class="ax-tip-head"><span class="ax-badge ax-y">Y 纵坐标</span><strong>组织物理纵坐标 y (µm)</strong></div><div class="ax-tip-body">组织切片视野垂直方向的微米级物理标尺（总跨度约 ${Math.round(curSt.spanUmY || 0).toLocaleString()} µm），用于对齐组织学底图与空间捕获网格。</div><div class="ax-tip-foot">悬停底部横轴可查看 X 坐标，悬停右侧色条可查看信号量纲</div>`);
        return;
      } else if (my > padT + ph && mx >= padL && mx <= padL + pw) {
        canvas.style.cursor = 'help';
        showCanvasTip(e, `<div class="ax-tip-head"><span class="ax-badge ax-x">X 横坐标</span><strong>组织物理横坐标 x (µm)</strong></div><div class="ax-tip-body">组织切片视野水平方向的微米级物理标尺（总跨度约 ${Math.round(curSt.spanUmX || 0).toLocaleString()} µm），支持滚轮缩放与拖拽平移。</div><div class="ax-tip-foot">悬停左侧纵轴可查看 Y 坐标，悬停右侧色条可查看信号量纲</div>`);
        return;
      } else if (mx > padL + pw && my >= padT && my <= padT + ph) {
        canvas.style.cursor = 'help';
        showCanvasTip(e, `<div class="ax-tip-head"><span class="ax-badge ax-c">色标量纲</span><strong>${esc(curSt.unitLabel || '信号强度')}</strong></div><div class="ax-tip-body">右侧色条映射当前所选指标「${esc(curSt.metricLabel || '空间密度')}」在 ${esc(curSt.binLabel || '')} 尺度下的定量范围（0 至上限 ${fmtNum(curSt.colorMax, 1)}）。</div>`);
        return;
      }
      canvas.style.cursor = 'default';
      hideCanvasTip();
    });
    canvas.addEventListener('mouseleave', () => { canvas.style.cursor = 'default'; hideCanvasTip(); });
    canvas.addEventListener('wheel', e => {
      const curSt = canvas._rdState; if (!curSt) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.15 : 0.87;
      curSt.zoom = Math.max(1, Math.min(6, (curSt.zoom || 1) * factor));
      if (curSt.zoom === 1) { curSt.panX = 0; curSt.panY = 0; }
      drawTissueQCOverlay(canvas, curSt);
    }, {passive: false});
    canvas.addEventListener('dblclick', () => {
      const curSt = canvas._rdState; if (!curSt) return;
      curSt.zoom = 1; curSt.panX = 0; curSt.panY = 0;
      drawTissueQCOverlay(canvas, curSt);
    });
  }
  canvas._rdState = st;
  bindCanvasAxisGuide(canvas, {
    skipMouseWrap: true,
    xLabel: '组织物理横坐标 x (µm)',
    xDesc: `组织切片水平方向物理标尺（跨度约 ${Math.round(st.spanUmX || 0).toLocaleString()} µm），与组织学底图严格配准。`,
    yLabel: '组织物理纵坐标 y (µm)',
    yDesc: `组织切片垂直方向物理标尺（跨度约 ${Math.round(st.spanUmY || 0).toLocaleString()} µm）；叠加色阶定量表示「${st.metricLabel || '空间密度'}」（${st.unitLabel || ''}）。`
  });
}
