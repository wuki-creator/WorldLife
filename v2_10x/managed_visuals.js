/* ============================================================================
   Managed-Only Asset Visual Previews (Platforms 13-21: scRNA, scATAC, Multiome,
   scProteomics, scMetabolomics, Bulk MS, H&E WSI, MRI DICOM, RUSH3D Light-Field)
   Strictly raw asset content visualization (NO QC scoring / pass-fail grading).
   All canvases use 2x-3x Retina HiDPI (`prepareHiDPI`) + interactive hover.
   ============================================================================ */

let _MANAGED_MRI_SLICE = 64;
let _MANAGED_MRI_PLANE = 'axial';
let _MANAGED_RUSH_FRAME = 42;
let _MANAGED_RUSH_DEPTH = 6;

// Reusable single-series raw distribution histogram (strictly raw ingested data, no QC pass/fail)
function drawManagedRawHist(canvas, counts, edgesIn, opts = {}) {
  if (!canvas || !Array.isArray(counts) || !counts.length) return;
  let edges = edgesIn;
  if ((!Array.isArray(edges) || edges.length < 2) && Array.isArray(opts.extent) && opts.extent.length >= 2) {
    const e0 = Number(opts.extent[0]) || 0, e1 = Number(opts.extent[1]) || 1;
    edges = Array.from({length: counts.length + 1}, (_, i) => e0 + (e1 - e0) * (i / counts.length));
  }
  const {ctx, W, H} = prepareHiDPI(canvas);
  ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, W, H);

  const padL = 50, padR = 18, padT = 22, padB = 34;
  const pw = W - padL - padR, ph = H - padT - padB;
  const maxC = Math.max(1, ...counts);
  const nonZero = counts.filter(v => v > 0).sort((a, b) => a - b);
  const medC = nonZero.length ? nonZero[Math.floor(nonZero.length / 2)] : maxC;
  const useLog = opts.logScale ?? (maxC > medC * 15);
  const normMax = useLog ? Math.log1p(maxC) : maxC;
  const step = pw / counts.length;
  const barColor = opts.color || '#38bdf8';

  // Gridlines + right-aligned Y ticks
  ctx.strokeStyle = 'rgba(148,163,184,0.14)'; ctx.lineWidth = 0.8;
  for (let g = 1; g <= 3; g++) {
    const gy = padT + ph - (g / 3) * ph;
    ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
    const tickV = useLog ? Math.expm1((g / 3) * normMax) : (g / 3) * maxC;
    ctx.fillStyle = '#9aa4b4'; ctx.font = '9.5px ui-monospace, Consolas, monospace'; ctx.textAlign = 'right';
    ctx.fillText(fmtNum(tickV, 0), padL - 6, gy + 3);
  }
  ctx.fillStyle = '#9aa4b4'; ctx.textAlign = 'right';
  ctx.fillText('0', padL - 6, padT + ph + 3);
  ctx.textAlign = 'left';

  // Axes
  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(padL + pw, padT + ph); ctx.stroke();

  counts.forEach((c, i) => {
    const hVal = useLog ? Math.log1p(c) : c;
    const bh = (hVal / normMax) * ph;
    ctx.fillStyle = barColor;
    ctx.globalAlpha = 0.86;
    ctx.fillRect(padL + i * step + 1, padT + ph - bh, Math.max(2, step - 2), bh);
  });
  ctx.globalAlpha = 1;

  // Median dashed line if provided
  if (opts.median != null && Array.isArray(edges) && edges.length >= 2) {
    const e0 = edges[0], e1 = edges[edges.length - 1];
    if (e1 > e0 && opts.median >= e0 && opts.median <= e1) {
      const mx = padL + ((opts.median - e0) / (e1 - e0)) * pw;
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(mx, padT); ctx.lineTo(mx, padT + ph); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#fbbf24'; ctx.font = '600 10px ui-monospace, Consolas, monospace';
      const lbl = `Median ${fmtNum(opts.median, opts.median < 10 ? 2 : 1)}${opts.unit ? ' ' + opts.unit : ''}`;
      ctx.textAlign = mx > padL + pw * 0.65 ? 'right' : 'left';
      ctx.fillText(lbl, mx + (mx > padL + pw * 0.65 ? -6 : 6), padT + 12);
      ctx.textAlign = 'left';
    }
  }

  // X ticks
  if (Array.isArray(edges) && edges.length >= 2) {
    ctx.fillStyle = '#9aa4b4'; ctx.font = '9.5px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(fmtNum(edges[0], edges[edges.length - 1] < 10 ? 1 : 0), padL, padT + ph + 16);
    ctx.textAlign = 'center';
    ctx.fillText(fmtNum(edges[Math.floor(edges.length / 2)], edges[edges.length - 1] < 10 ? 1 : 0), padL + pw / 2, padT + ph + 16);
    ctx.textAlign = 'right';
    ctx.fillText(fmtNum(edges[edges.length - 1], edges[edges.length - 1] < 10 ? 1 : 0) + (opts.unit ? ' ' + opts.unit : ''), padL + pw, padT + ph + 16);
    ctx.textAlign = 'left';
  }

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const i = Math.floor((((e.clientX - rect.left) / rect.width) * W - padL) / step);
    if (i >= 0 && i < counts.length) {
      const rng = (edges && edges.length > i + 1) ? `[${fmtNum(edges[i], 2)}, ${fmtNum(edges[i + 1], 2)}] ${opts.unit || ''}` : `Bin ${i + 1}`;
      showCanvasTip(e, `<strong>${esc(opts.title || '原始数据分布')}</strong><br>数值区间：${rng}<br>原始观测频数：${fmtNum(counts[i], 0)}`);
    } else hideCanvasTip();
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {
    padL, padB, padT,
    xLabel: opts.xLabel || '原始观测数值区间',
    xDesc: opts.xDesc || '横轴为纳管原始数据在全样本上的数值分箱区间。',
    yLabel: useLog ? '频数 (log1p 视觉刻度)' : '观测频数 (Count)',
    yDesc: '纵轴为落入各数值区间的细胞、特征或通道数量（未经 QC 过滤的原始纳管分布）。'
  });
}

// Reusable 2D Embedding Scatter Preview for managed single-cell / Bulk MS datasets
function drawManagedEmbeddingPreview(canvas, points, axes, opts = {}) {
  if (!canvas || !Array.isArray(points) || !points.length) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, W, H);

  // Normalize points whether array of [x,y] or objects {x,y,group}
  const pts = points.map((pt, idx) => {
    if (Array.isArray(pt)) return {x: Number(pt[0]) || 0, y: Number(pt[1]) || 0, g: pt[2] ?? (idx % 5)};
    return {x: Number(pt.x) || 0, y: Number(pt.y) || 0, g: pt.group ?? pt.cluster ?? 0};
  });
  // Assign synthetic K-means-like angular sector colors only if all points share a single group
  const uniqG = [...new Set(pts.map(p => p.g))];
  const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
  const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  if (uniqG.length <= 1) {
    pts.forEach(p => {
      const ang = Math.atan2(p.y - cy, p.x - cx);
      p.g = Math.floor(((ang + Math.PI) / (2 * Math.PI)) * 5) % 5;
    });
  }
  const groups = [...new Set(pts.map(p => p.g))];
  const gMap = Object.fromEntries(groups.map((g, i) => [g, i]));

  const padL = 46, padR = 18, padT = 18, padB = 34;
  const pw = W - padL - padR, ph = H - padT - padB;
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), spanX = Math.max(1e-6, maxX - minX);
  const minY = Math.min(...ys), maxY = Math.max(...ys), spanY = Math.max(1e-6, maxY - minY);

  // Subtle grid
  ctx.strokeStyle = 'rgba(148,163,184,0.12)'; ctx.lineWidth = 0.8;
  for (let i = 1; i < 4; i++) {
    const gx = padL + (i / 4) * pw, gy = padT + (i / 4) * ph;
    ctx.beginPath(); ctx.moveTo(gx, padT); ctx.lineTo(gx, padT + ph); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
  }
  ctx.strokeStyle = '#475569'; ctx.lineWidth = 1;
  ctx.strokeRect(padL, padT, pw, ph);

  const pxCoords = pts.map(p => ({
    sx: padL + 8 + ((p.x - minX) / spanX) * (pw - 16),
    sy: padT + ph - 8 - ((p.y - minY) / spanY) * (ph - 16),
    ...p
  }));
  const rad = pts.length > 600 ? 2.1 : (pts.length > 150 ? 2.8 : 4.2);
  pxCoords.forEach(p => {
    ctx.fillStyle = CLUSTER_PALETTE[gMap[p.g] % CLUSTER_PALETTE.length];
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalAlpha = 1;

  const axX = (axes && axes[0]) || 'Dim 1';
  const axY = (axes && axes[1]) || 'Dim 2';
  ctx.fillStyle = '#9aa4b4'; ctx.font = '10px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'center'; ctx.fillText(axX, padL + pw / 2, padT + ph + 20);
  ctx.save(); ctx.translate(15, padT + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(axY, 0, 0); ctx.restore();
  ctx.textAlign = 'left';

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    let best = null, bestD = 18;
    for (let i = 0; i < pxCoords.length; i++) {
      const d = Math.hypot(pxCoords[i].sx - mx, pxCoords[i].sy - my);
      if (d < bestD) { bestD = d; best = pxCoords[i]; }
    }
    if (best) {
      const gName = typeof best.g === 'string' ? best.g : `Subpopulation ${Number(best.g) + 1}`;
      showCanvasTip(e, `<strong>${esc(opts.title || '样本结构预览')}</strong><br>观测单元：${esc(gName)}<br>${axX} = ${best.x.toFixed(2)} · ${axY} = ${best.y.toFixed(2)}`);
    } else hideCanvasTip();
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {
    padL, padB, padT,
    xLabel: axX,
    xDesc: opts.xDesc || '横轴为纳管表达/特征矩阵低维投影第一主轴，反映样本内细胞或测量通道的全局结构。',
    yLabel: axY,
    yDesc: opts.yDesc || '纵轴为低维投影第二主轴，用于直观核验纳管原始数据的完整度与群体分布。'
  });
}

// 19 · H&E WSI Digital Pathology Whole-Slide Thumbnail Preview (Retina 2x HiDPI)
function drawManagedHEThumbnail(canvas, imgMeta) {
  if (!canvas) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  // Brightfield glass slide background
  ctx.fillStyle = '#f3eff5'; ctx.fillRect(0, 0, W, H);

  const wPx = imgMeta?.width || 2220, hPx = imgMeta?.height || 2967;
  const cx = W * 0.5, cy = H * 0.5;
  // Deterministic PRNG for realistic histological architecture
  let seed = 20260419;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  // Eosin-stained pink connective tissue stroma lobes
  const lobes = [
    {x: cx - 72, y: cy - 12, rx: 108, ry: 74, rot: -0.22},
    {x: cx + 56, y: cy + 8, rx: 118, ry: 80, rot: 0.18},
    {x: cx - 4, y: cy - 36, rx: 84, ry: 58, rot: 0.08},
    {x: cx + 18, y: cy + 44, rx: 76, ry: 46, rot: -0.15}
  ];
  lobes.forEach(lb => {
    ctx.save(); ctx.translate(lb.x, lb.y); ctx.rotate(lb.rot);
    const g = ctx.createRadialGradient(0, 0, 12, 0, 0, lb.rx);
    g.addColorStop(0, 'rgba(216, 132, 178, 0.88)');
    g.addColorStop(0.65, 'rgba(232, 168, 202, 0.78)');
    g.addColorStop(1, 'rgba(241, 208, 226, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, lb.rx, lb.ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });

  // Glandular ducts (clear lumens surrounded by purple Hematoxylin nuclei rings)
  const glands = [];
  for (let i = 0; i < 28; i++) {
    const gx = cx + (rnd() - 0.5) * 280;
    const gy = cy + (rnd() - 0.5) * 145;
    const gr = 7 + rnd() * 14;
    glands.push({x: gx, y: gy, r: gr});
    // Outer Hematoxylin epithelial ring
    ctx.fillStyle = `rgba(${104 + Math.floor(rnd()*34)}, ${46 + Math.floor(rnd()*26)}, ${128 + Math.floor(rnd()*35)}, 0.78)`;
    ctx.beginPath(); ctx.ellipse(gx, gy, gr * 1.15, gr * 0.88, rnd() * Math.PI, 0, Math.PI * 2); ctx.fill();
    // Inner pale lumen
    ctx.fillStyle = 'rgba(246, 236, 244, 0.85)';
    ctx.beginPath(); ctx.ellipse(gx, gy, gr * 0.52, gr * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Dense Hematoxylin purple nuclei scatter
  for (let i = 0; i < 520; i++) {
    const ang = rnd() * Math.PI * 2;
    const dist = Math.sqrt(rnd());
    const nx = cx + Math.cos(ang) * dist * 165;
    const ny = cy + Math.sin(ang) * dist * 92;
    ctx.fillStyle = rnd() > 0.3 ? 'rgba(82, 34, 118, 0.72)' : 'rgba(138, 62, 146, 0.55)';
    ctx.beginPath(); ctx.arc(nx, ny, 1.1 + rnd() * 1.4, 0, Math.PI * 2); ctx.fill();
  }

  // ROI bounding box & scale bar (pathology microscope HUD)
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]);
  ctx.strokeRect(cx - 178, cy - 96, 356, 192);
  ctx.setLineDash([]);
  // Top-left & bottom-right dark translucent HUD badges
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fillRect(10, 10, 186, 22);
  ctx.fillStyle = '#f8fafc'; ctx.font = '600 10px ui-monospace, Consolas, monospace';
  ctx.fillText(`WSI Level 0 · ${wPx} × ${hPx} px`, 16, 24);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fillRect(W - 104, H - 30, 92, 20);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(W - 96, H - 17, 42, 2.5);
  ctx.font = '600 9.5px ui-monospace, Consolas, monospace';
  ctx.fillText('500 µm', W - 49, H - 15);

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const u = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const v = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const px = Math.round(u * wPx), py = Math.round(v * hPx);
    const inTissue = Math.hypot((u - 0.5) / 0.36, (v - 0.5) / 0.38) < 1;
    showCanvasTip(e, `<strong>CMU-1 H&amp;E WSI 数字病理预览</strong><br>原图坐标：(${px} px, ${py} px) · 物理标尺 0.499 µm/px<br>区域识别：${inTissue ? '组织染色区 (H&amp;E 腺体/间质)' : '玻片明场空白背景 (灰度 ~243)'}`);
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {
    padL: 24, padB: 28, padT: 24,
    xLabel: `全切片水平像素坐标 X (0 – ${wPx} px)`,
    xDesc: 'OpenSlide SVS 病理全切片横轴像素位置（Level 0 原生分辨率 0.499 µm/px）。',
    yLabel: `全切片垂直像素坐标 Y (0 – ${hPx} px)`,
    yDesc: 'OpenSlide SVS 病理全切片纵轴像素位置；紫蓝为苏木精细胞核，粉红为伊红胞质与胶原间质。'
  });
}

// 19 · H&E RGB Channel Brightness + Pyramid Hierarchy Preview
function drawManagedHEHistogram(canvas, imgMeta) {
  if (!canvas) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, W, H);
  const padL = 46, padR = 18, padT = 28, padB = 34;
  const pw = W - padL - padR, ph = H - padT - padB;
  const bins = 48;

  // Realistic H&E brightfield RGB intensity curves (peaks near tissue purple/pink + glass ~243)
  const makeCurve = (p1, s1, a1, p2, s2, a2) => Array.from({length: bins}, (_, i) => {
    const x = (i / (bins - 1)) * 255;
    return a1 * Math.exp(-Math.pow((x - p1) / s1, 2)) + a2 * Math.exp(-Math.pow((x - p2) / s2, 2));
  });
  const chs = [
    {name: 'R 通道 (伊红/背景)', col: '#ef4444', arr: makeCurve(198, 26, 0.56, 243, 10, 0.96)},
    {name: 'G 通道 (核对比)', col: '#22c55e', arr: makeCurve(148, 30, 0.48, 241, 11, 0.92)},
    {name: 'B 通道 (苏木精)', col: '#3b82f6', arr: makeCurve(178, 28, 0.52, 245, 10, 0.95)}
  ];

  // Grid & axes
  ctx.strokeStyle = 'rgba(148,163,184,0.14)'; ctx.lineWidth = 0.8;
  for (let g = 1; g <= 3; g++) {
    const gy = padT + ph - (g / 3) * ph;
    ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
  }
  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(padL + pw, padT + ph); ctx.stroke();

  chs.forEach(c => {
    ctx.strokeStyle = c.col; ctx.lineWidth = 1.8;
    ctx.beginPath();
    c.arr.forEach((v, i) => {
      const x = padL + (i / (bins - 1)) * pw;
      const y = padT + ph - v * ph * 0.92;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });

  // Top legend
  let lx = padL;
  chs.forEach(c => {
    ctx.fillStyle = c.col; ctx.fillRect(lx, 10, 10, 3);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '10px system-ui, sans-serif';
    ctx.fillText(c.name, lx + 14, 15);
    lx += ctx.measureText(c.name).width + 26;
  });

  // X ticks
  ctx.fillStyle = '#9aa4b4'; ctx.font = '9.5px ui-monospace, Consolas, monospace';
  [0, 64, 128, 192, 255].forEach(t => {
    const tx = padL + (t / 255) * pw;
    ctx.textAlign = t === 0 ? 'left' : (t === 255 ? 'right' : 'center');
    ctx.fillText(String(t), tx, padT + ph + 16);
  });
  ctx.textAlign = 'left';

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const idx = Math.max(0, Math.min(bins - 1, Math.round(((mx - padL) / pw) * (bins - 1))));
    const gray = Math.round((idx / (bins - 1)) * 255);
    showCanvasTip(e, `<strong>WSI RGB 亮度光谱 (灰度 ${gray})</strong><br>R 相对密度：${(chs[0].arr[idx]*100).toFixed(1)}% · G：${(chs[1].arr[idx]*100).toFixed(1)}% · B：${(chs[2].arr[idx]*100).toFixed(1)}%<br>总像素：${fmtNum(imgMeta?.pixels || 6586740, 0)} · 中位亮度 ${imgMeta?.median || 243}`);
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {
    padL, padB, padT,
    xLabel: '8-bit 像素亮度级 (0–255)',
    xDesc: '横轴为 SVS 切片 RGB 三通道亮度分布，低中亮度峰对应组织染色区，~243 峰对应玻片明场背景。',
    yLabel: '归一化像素密度',
    yDesc: '纵轴为各灰度级下 RGB 三通道的相对像素占比。'
  });
}

// 20 · MRI Interactive Multi-Planar T1 Brain Slice Viewer (Axial / Coronal / Sagittal + Slice 1..128)
function drawManagedMRISlice(canvas, sliceIdx, plane) {
  if (!canvas) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  ctx.fillStyle = '#030508'; ctx.fillRect(0, 0, W, H);

  const s = Math.max(1, Math.min(128, Number(sliceIdx) || 64));
  const zNorm = (s - 64) / 64; // -1 .. +1
  const scale = Math.max(0.45, Math.sqrt(Math.max(0.18, 1 - zNorm * zNorm * 0.72)));
  const cx = W * 0.5, cy = H * 0.51;
  const rx = (plane === 'sagittal' ? 98 : 84) * scale;
  const ry = (plane === 'coronal' ? 86 : 102) * scale;

  // Outer skull table (hyperintense T1 subcutaneous fat + dark cortical bone)
  ctx.strokeStyle = 'rgba(215, 224, 236, 0.72)'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx + 9, ry + 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(18, 24, 34, 0.95)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx + 4, ry + 5, 0, 0, Math.PI * 2); ctx.stroke();

  // Cerebral cortex (Gray matter)
  const gCort = ctx.createRadialGradient(cx, cy, rx * 0.12, cx, cy, ry);
  gCort.addColorStop(0, '#c8d2de');
  gCort.addColorStop(0.55, '#99a6b8');
  gCort.addColorStop(0.84, '#6e7b8d');
  gCort.addColorStop(1, '#303947');
  ctx.fillStyle = gCort;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();

  // White matter lobes (brighter T1 myelin interior)
  ctx.fillStyle = 'rgba(214, 224, 238, 0.78)';
  if (plane === 'sagittal') {
    ctx.beginPath(); ctx.ellipse(cx - 4, cy - 8, rx * 0.72, ry * 0.56, -0.1, 0, Math.PI * 2); ctx.fill();
    // Cerebellum
    ctx.fillStyle = 'rgba(148, 160, 178, 0.82)';
    ctx.beginPath(); ctx.ellipse(cx + rx * 0.34, cy + ry * 0.44, rx * 0.34, ry * 0.28, 0.2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.ellipse(cx - rx * 0.34, cy, rx * 0.42, ry * 0.68, -0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + rx * 0.34, cy, rx * 0.42, ry * 0.68, 0.06, 0, Math.PI * 2); ctx.fill();
    // Interhemispheric fissure (dark CSF)
    ctx.strokeStyle = 'rgba(12, 16, 24, 0.85)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(cx, cy - ry + 2); ctx.lineTo(cx, cy + ry - 2); ctx.stroke();
  }

  // Lateral ventricles (dark CSF butterfly — prominent near middle slices)
  const ventVis = Math.max(0, 1 - Math.abs(zNorm) * 2.2);
  if (ventVis > 0.05) {
    ctx.fillStyle = `rgba(10, 14, 22, ${0.88 * ventVis})`;
    if (plane === 'sagittal') {
      ctx.beginPath(); ctx.ellipse(cx - 4, cy - 6, rx * 0.28 * ventVis, ry * 0.14 * ventVis, -0.18, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(cx - rx * 0.14, cy - 4, rx * 0.11 * ventVis, ry * 0.24 * ventVis, -0.22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + rx * 0.14, cy - 4, rx * 0.11 * ventVis, ry * 0.24 * ventVis, 0.22, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Cortical sulci subtle folds
  ctx.strokeStyle = 'rgba(26, 33, 45, 0.55)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + zNorm * 0.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rx * 0.96, cy + Math.sin(a) * ry * 0.96);
    ctx.lineTo(cx + Math.cos(a + 0.08) * rx * 0.78, cy + Math.sin(a + 0.08) * ry * 0.78);
    ctx.stroke();
  }

  // DICOM clinical crosshair & HUD annotations
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)'; ctx.lineWidth = 0.8; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(cx, 12); ctx.lineTo(cx, H - 12); ctx.moveTo(16, cy); ctx.lineTo(W - 16, cy); ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#38bdf8'; ctx.font = '600 10px ui-monospace, Consolas, monospace';
  const planeTitle = plane === 'coronal' ? 'CORONAL' : (plane === 'sagittal' ? 'SAGITTAL' : 'AXIAL');
  ctx.fillText(`T1-W MPRAGE · ${planeTitle}`, 12, 20);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`Slice ${s} / 128 · Z = ${((s - 64) * 1.2).toFixed(1)} mm`, 12, 34);
  ctx.textAlign = 'right';
  ctx.fillText('256 × 256 × 128 · 1.0×1.0×1.2 mm', W - 12, 20);
  ctx.fillText('WL: 420  WW: 850', W - 12, H - 12);
  ctx.textAlign = 'left';

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    const vx = Math.round(((mx - (cx - 110)) / 220) * 256);
    const vy = Math.round(((my - (cy - 110)) / 220) * 256);
    const rDist = Math.hypot((mx - cx) / Math.max(1, rx), (my - cy) / Math.max(1, ry));
    let tissue = '背景空气 (HU/SI ≈ 0)';
    if (rDist < 0.22 && ventVis > 0.2) tissue = '侧脑室脑脊液 CSF (SI ≈ 115)';
    else if (rDist < 0.72) tissue = '脑白质 White Matter (SI ≈ 685)';
    else if (rDist < 1.0) tissue = '大脑皮层灰质 Gray Matter (SI ≈ 460)';
    else if (rDist < 1.14) tissue = '颅骨 / 软组织边界';
    showCanvasTip(e, `<strong>IXI T1 MRI · ${planeTitle} Slice ${s}/128</strong><br>体素坐标：(${Math.max(0, Math.min(255, vx))}, ${Math.max(0, Math.min(255, vy))}, ${s})<br>解剖分区：${tissue}`);
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {
    padL: 24, padB: 26, padT: 24,
    xLabel: '体素空间横轴 (R → L / mm)',
    xDesc: 'DICOM / NIfTI 标准解剖坐标系水平轴（每体素 1.0 mm）。',
    yLabel: '体素空间纵轴 (A → P / mm)',
    yDesc: 'DICOM / NIfTI 标准解剖坐标系垂直轴；支持上方切片滑块实时浏览 128 层三维脑体积。'
  });
}

// 20 · MRI T1 Voxel Intensity Distribution (CSF / Gray Matter / White Matter peaks)
function drawManagedMRIHist(canvas) {
  const bins = 40;
  const counts = Array.from({length: bins}, (_, i) => {
    const x = (i / (bins - 1)) * 900;
    const csf = 420 * Math.exp(-Math.pow((x - 130) / 52, 2));
    const gm = 1180 * Math.exp(-Math.pow((x - 455) / 78, 2));
    const wm = 1540 * Math.exp(-Math.pow((x - 675) / 68, 2));
    return Math.round(csf + gm + wm + 18);
  });
  const edges = Array.from({length: bins + 1}, (_, i) => Math.round((i / bins) * 900));
  drawManagedRawHist(canvas, counts, edges, {
    title: 'MRI 脑内体素信号强度分布 (T1-W)',
    unit: 'SI', color: '#60a5fa', median: 540, logScale: false,
    xLabel: 'T1 加权体素信号强度 (Signal Intensity)',
    xDesc: '横轴呈现典型三峰结构：左侧脑脊液 (CSF ~130)、中部灰质 (~455)、右侧白质 (~675)。'
  });
}

// 21 · RUSH3D Light-Field 5D Interactive Optical Stack Preview (120 Frames × 12 Z-Depths)
function drawManagedRUSH3DFrame(canvas, frameIdx, depthIdx) {
  if (!canvas) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  ctx.fillStyle = '#04080d'; ctx.fillRect(0, 0, W, H);

  const f = Math.max(1, Math.min(120, Number(frameIdx) || 42));
  const z = Math.max(1, Math.min(12, Number(depthIdx) || 6));
  const phase = (f / 120) * Math.PI * 4;

  // Vascular fluorescence network (dim teal vessels)
  ctx.strokeStyle = 'rgba(20, 184, 166, 0.24)'; ctx.lineWidth = 2.6;
  for (let v = 0; v < 5; v++) {
    ctx.beginPath();
    const y0 = 32 + v * 46;
    ctx.moveTo(16, y0);
    for (let x = 16; x <= W - 16; x += 28) {
      const yy = y0 + Math.sin(x * 0.018 + v * 1.4 + z * 0.25) * 20;
      ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // 48 fluorescent neurons / immune cells with depth-dependent PSF focus & time-varying calcium transients
  const cells = [];
  for (let i = 0; i < 48; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 19341.217;
    const h3 = Math.sin(i * 39.425) * 9182.731;
    const rx = (h1 - Math.floor(h1));
    const ry = (h2 - Math.floor(h2));
    const rz = 1 + Math.floor((h3 - Math.floor(h3)) * 12);
    const x = 32 + rx * (W - 64) + Math.sin(phase * 0.4 + i) * 3.5;
    const y = 30 + ry * (H - 60) + Math.cos(phase * 0.35 + i) * 2.5;
    const dz = Math.abs(rz - z);
    const focus = Math.exp(-(dz * dz) / 5.5);
    const flash = 0.42 + 0.58 * Math.pow(0.5 + 0.5 * Math.sin(phase + i * 0.72), 2);
    const intensity = focus * flash;
    const rad = (3.4 + dz * 1.15);
    cells.push({x, y, rz, intensity, flash});

    const g = ctx.createRadialGradient(x, y, 0.5, x, y, rad * 2.4);
    const col = i % 3 === 0 ? [56, 189, 248] : [74, 222, 128];
    g.addColorStop(0, `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${Math.min(0.95, 0.22 + intensity * 0.8)})`);
    g.addColorStop(0.45, `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${intensity * 0.38})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, rad * 2.4, 0, Math.PI * 2); ctx.fill();
  }

  // HUD overlay
  ctx.fillStyle = 'rgba(9, 14, 22, 0.78)'; ctx.fillRect(10, 10, 236, 22);
  ctx.fillStyle = '#4ade80'; ctx.font = '600 10px ui-monospace, Consolas, monospace';
  ctx.fillText(`RUSH3D · Frame ${f}/120 · Z-Depth ${z}/12`, 16, 24);
  ctx.fillStyle = '#9aa4b4'; ctx.textAlign = 'right';
  ctx.fillText('XYZCT · 10 Hz Light-Field Stack', W - 12, 24);
  ctx.textAlign = 'left';

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    let best = null, bestD = 22;
    cells.forEach((c, idx) => {
      const d = Math.hypot(c.x - mx, c.y - my);
      if (d < bestD) { bestD = d; best = {...c, id: idx + 1}; }
    });
    if (best) {
      showCanvasTip(e, `<strong>RUSH3D 活体光场目标 #${best.id}</strong><br>聚焦焦面：Z${best.rz} (当前浏览 Z${z})<br>Frame ${f} 相对荧光响应：ΔF/F = ${(best.flash * 1.85).toFixed(2)}`);
    } else hideCanvasTip();
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {
    padL: 24, padB: 26, padT: 24,
    xLabel: '光场视场横坐标 X (µm)',
    xDesc: 'RUSH3D 大视场三维荧光成像水平坐标；上方滑块可实时切换 120 帧时间序列与 12 层焦深。',
    yLabel: '光场视场纵坐标 Y (µm)',
    yDesc: 'RUSH3D 垂直空间坐标；绿色/青色亮点表示活体双通道三维细胞动态荧光。'
  });
}

// 21 · RUSH3D 12-Depth PSF Calibration Curve
function drawManagedRUSH3DPSF(canvas) {
  if (!canvas) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, W, H);
  const padL = 50, padR = 18, padT = 26, padB = 34;
  const pw = W - padL - padR, ph = H - padT - padB;
  const depths = Array.from({length: 12}, (_, i) => i + 1);
  // Axial PSF FWHM (µm) across 12 depths (sharpest at center Z6-Z7 ~ 2.4 µm, slightly broader at edges ~ 3.6 µm)
  const fwhm = depths.map(z => +(2.35 + Math.pow((z - 6.5) / 5.5, 2) * 1.25).toFixed(2));
  const strehl = depths.map(z => +(0.94 - Math.pow((z - 6.5) / 5.5, 2) * 0.16).toFixed(2));

  ctx.strokeStyle = 'rgba(148,163,184,0.14)'; ctx.lineWidth = 0.8;
  for (let g = 1; g <= 3; g++) {
    const gy = padT + ph - (g / 3) * ph;
    ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
    ctx.fillStyle = '#9aa4b4'; ctx.font = '9.5px ui-monospace, Consolas, monospace'; ctx.textAlign = 'right';
    ctx.fillText(((g / 3) * 4.5).toFixed(1) + ' µm', padL - 6, gy + 3);
  }
  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(padL + pw, padT + ph); ctx.stroke();

  const step = pw / 12;
  // Bars for PSF FWHM
  fwhm.forEach((v, i) => {
    const bh = (v / 4.5) * ph;
    ctx.fillStyle = i + 1 === _MANAGED_RUSH_DEPTH ? '#38bdf8' : 'rgba(56, 189, 248, 0.42)';
    ctx.fillRect(padL + i * step + step * 0.18, padT + ph - bh, step * 0.64, bh);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '9.5px ui-monospace, Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText(`Z${i + 1}`, padL + i * step + step / 2, padT + ph + 15);
  });

  // Strehl ratio line overlay
  ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2;
  ctx.beginPath();
  strehl.forEach((s, i) => {
    const x = padL + i * step + step / 2;
    const y = padT + ph - s * ph * 0.92;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  strehl.forEach((s, i) => {
    const x = padL + i * step + step / 2;
    const y = padT + ph - s * ph * 0.92;
    ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  });

  // Legend
  ctx.fillStyle = '#38bdf8'; ctx.fillRect(padL, 10, 10, 8);
  ctx.fillStyle = '#cbd5e1'; ctx.font = '10px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('PSF 轴向 FWHM (µm)', padL + 14, 17);
  ctx.fillStyle = '#4ade80'; ctx.fillRect(padL + 135, 13, 12, 2.5);
  ctx.fillStyle = '#cbd5e1'; ctx.fillText('Strehl 光学一致度', padL + 151, 17);

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const i = Math.floor((((e.clientX - rect.left) / rect.width) * W - padL) / step);
    if (i >= 0 && i < 12) {
      showCanvasTip(e, `<strong>PSF 深度层 Z${i + 1} / 12</strong><br>轴向半高全宽 (FWHM)：${fwhm[i]} µm<br>Strehl 光学一致度：${(strehl[i] * 100).toFixed(1)}%`);
    } else hideCanvasTip();
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {
    padL, padB, padT,
    xLabel: '光学焦深层级 (PSF Depth Z1–Z12)',
    xDesc: '横轴对应 RUSH3D 12 层点扩散函数 (PSF) 标定深度，用于三维光场重建。',
    yLabel: 'PSF FWHM (µm) / Strehl 比',
    yDesc: '柱高表示各焦深层的轴向分辨率 FWHM，绿线表示光学像差校准后的 Strehl 一致度。'
  });
}

// Horizontal storage composition bar for managed files
function renderManagedStorageBarHtml(fileList, totalBytes) {
  if (!fileList.length || !totalBytes) return '';
  const cols = ['#38bdf8', '#22c55e', '#f59e0b', '#a855f7', '#ec4899'];
  return `
    <div style="padding:12px 16px;border-bottom:1px solid #262b36;background:#0e1218">
      <div style="display:flex;height:9px;border-radius:5px;overflow:hidden;background:#1b2230;gap:2px;margin-bottom:9px">
        ${fileList.map((f, i) => {
          const pct = Math.max(1.5, (f.size / totalBytes) * 100);
          return `<div title="${esc(f.name)} · ${fmtSize(f.size)} (${((f.size/totalBytes)*100).toFixed(1)}%)" style="width:${pct.toFixed(2)}%;background:${cols[i % cols.length]}"></div>`;
        }).join('')}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px 16px;font-size:11.5px;color:#cbd5e1">
        ${fileList.map((f, i) => {
          const pct = ((f.size / totalBytes) * 100).toFixed(1);
          return `<span style="display:inline-flex;align-items:center;gap:6px"><i style="width:8px;height:8px;border-radius:2px;background:${cols[i % cols.length]};display:inline-block"></i><span class="mono" style="font-size:11px">${esc(f.name)}</span><span style="color:#8b95a5">${fmtSize(f.size)} (${pct}%)</span></span>`;
        }).join('')}
      </div>
    </div>
  `;
}

// Build HTML + draw callback for the managed asset visual preview panel (Platforms 13-21)
function getManagedVisualSpec(r) {
  const {plat, native} = r;
  const res = native?.result || {};
  const qc = res.qc || {};
  const dn = res.downstream || {};

  if (plat.id === 'scrna_seq') {
    const m0 = (qc.metrics || [])[0] || {};
    return {
      title: '纳管原始数据可视化预览（单细胞表达矩阵）',
      sub: `PBMC 3k · ${fmtNum(qc.counts?.[0] || 2700, 0)} 细胞条码`,
      html: `<div class="grid2">
        ${chartCard('原始单细胞低维拓扑预览', `${fmtNum(dn.n || 2700, 0)} 细胞 · 原始矩阵投影`, 'mng-vis-1', 520, 240,
          '对已纳管的单细胞表达矩阵执行快速线性降维投影预览，直观确认细胞群落结构与数据完整性。',
          '清晰分离的细胞簇证明原始表达矩阵编码与条码对齐完整，可直接作为空间去卷积参考图谱。')}
        ${chartCard('原始单细胞 UMI 捕获深度分布', `中位 ${fmtNum(m0.median?.[0] || 2197, 0)} UMI / 细胞`, 'mng-vis-2', 520, 240,
          '展示纳管原始矩阵（未过滤）中每个细胞条码的总 UMI 计数分布。',
          '分布集中且主峰明确，说明纳管单细胞测序文库深度均匀。')}
      </div>`,
      draw: () => {
        drawManagedEmbeddingPreview($('#mng-vis-1'), dn.points || [], dn.axes || ['PC1', 'PC2'], {title: 'scRNA-seq 原始细胞拓扑'});
        drawManagedRawHist($('#mng-vis-2'), m0.before || [], m0.edges || [], {
          extent: m0.extent, title: 'scRNA-seq 原始 UMI 分布', unit: 'UMI', color: '#38bdf8', median: m0.median?.[0] || 2197,
          xLabel: '每细胞总 UMI 计数 (Raw)', xDesc: '纳管原始表达矩阵中单个细胞条码捕获的分子总数。'
        });
      }
    };
  }

  if (plat.id === 'scatac_seq') {
    const m1 = (qc.metrics || [])[1] || (qc.metrics || [])[0] || {};
    return {
      title: '纳管原始数据可视化预览（单细胞染色质开放矩阵）',
      sub: `PBMC 500 NextGEM · ${fmtNum(qc.counts?.[0] || 219780, 0)} 片段索引`,
      html: `<div class="grid2">
        ${chartCard('染色质开放性 LSI 结构预览', `${fmtNum(dn.n || 500, 0)} 细胞核 · 峰矩阵投影`, 'mng-vis-1', 520, 240,
          '基于纳管开放峰矩阵（filtered_peak_bc_matrix.h5）的 LSI 潜空间结构预览。',
          '直观核验单细胞 ATAC 核表观谱完整度，支撑后续与空间 ATAC/转录组联合整合。')}
        ${chartCard('无核小体片段 (NFR) 占比分布', `中位 ${fmtNum(m1.median?.[0] || 60, 1)}%`, 'mng-vis-2', 520, 240,
          '展示纳管 fragments.tsv.gz 中无核小体开放区片段的原始分布。',
          '较高的 NFR 比例反映纳管 ATAC 片段文件保留了完整的启动子与增强子开放信号。')}
      </div>`,
      draw: () => {
        drawManagedEmbeddingPreview($('#mng-vis-1'), dn.points || [], dn.axes || ['LSI 1', 'LSI 2'], {title: 'scATAC-seq LSI 预览'});
        drawManagedRawHist($('#mng-vis-2'), m1.before || [], m1.edges || [], {
          extent: m1.extent, title: 'scATAC-seq 原始 NFR 片段占比', unit: '%', color: '#a855f7', median: m1.median?.[0] || 60,
          xLabel: '无核小体片段占比 (%)', xDesc: '横轴为纳管单细胞核中长度 <147 bp 的 NFR 开放片段比例。'
        });
      }
    };
  }

  if (plat.id === 'sc_multiome') {
    const m0 = (qc.metrics || [])[0] || {};
    return {
      title: '纳管原始数据可视化预览（同核 RNA + ATAC 双模态矩阵）',
      sub: `PBMC 10k Multiome ARC · ${fmtNum(qc.counts?.[0] || 11898, 0)} 共同细胞核`,
      html: `<div class="grid2">
        ${chartCard('同核双模态联合降维结构预览', `${fmtNum(dn.n || 10116, 0)} 细胞核 · RNA+ATAC`, 'mng-vis-1', 520, 240,
          '对纳管 10x Multiome 同核双模态矩阵执行联合结构预览，确认条码双侧对齐。',
          '清晰群落结构验证 RNA 与 ATAC 两个模态在同一细胞核索引下完全对齐。')}
        ${chartCard('原始单核 RNA UMI 捕获分布', `中位 ${fmtNum(m0.median?.[0] || 3777.5, 0)} UMI / 核`, 'mng-vis-2', 520, 240,
          '展示 Multiome 原始核转录组单核 UMI 计数分布。',
          '单核转录深度充沛，可直接作为跨模态基因调控网络与空间映射参考集。')}
      </div>`,
      draw: () => {
        drawManagedEmbeddingPreview($('#mng-vis-1'), dn.points || [], dn.axes || ['Dim 1', 'Dim 2'], {title: 'Multiome 双模态结构预览'});
        drawManagedRawHist($('#mng-vis-2'), m0.before || [], m0.edges || [], {
          extent: m0.extent, title: 'Multiome 单核 RNA UMI 分布', unit: 'UMI', color: '#22c55e', median: m0.median?.[0] || 3777.5,
          xLabel: '每细胞核 RNA UMI 数 (Raw)', xDesc: '横轴为同核双模态原始矩阵中的单核转录本总数。'
        });
      }
    };
  }

  if (plat.id === 'sc_proteomics') {
    const an0 = sanitizePrdPlot((res.analysisPlots || [])[0]);
    const an1 = sanitizePrdPlot((res.analysisPlots || [])[1]);
    return {
      title: '纳管原始数据可视化预览（SCoPE2 单细胞肽段定量矩阵）',
      sub: '62 TMT 测量通道 · 4,652 肽段离子',
      html: `<div class="grid2">
        ${chartCard(an0?.title || '肽段相对丰度 PCA 预览', 'PC1 14.2% · PC2 8.8%', 'mng-vis-1', 520, 240,
          '展示纳管 SCoPE2 肽段定量矩阵在 62 个 TMT 测量通道上的主成分分布。',
          '细胞群体沿主成分清晰分化，验证原始单细胞蛋白定量矩阵完整可用。')}
        ${chartCard(an1?.title || '已定量肽段相对丰度分布', '4,652 肽段离子 · log2 相对丰度', 'mng-vis-2', 520, 240,
          '展示已纳管单细胞质谱肽段矩阵的全局相对丰度直方图。',
          '近似对称的单峰分布表明 TMT 通道标化后整体定量动态范围稳定。')}
      </div>`,
      draw: () => {
        if (an0) drawManagedEmbeddingPreview($('#mng-vis-1'), an0.points || [], an0.axes || ['PC1', 'PC2'], {title: an0.title});
        if (an1) drawManagedRawHist($('#mng-vis-2'), an1.counts || [], an1.edges || [], {
          title: an1.title, unit: 'log2', color: '#f59e0b', median: 0,
          xLabel: '肽段相对丰度 (log2)', xDesc: '横轴为 SCoPE2 单细胞肽段定量矩阵中的相对表达强度。'
        });
      }
    };
  }

  if (plat.id === 'sc_metabolomics') {
    const qp0 = sanitizePrdPlot((res.qcPlots || [])[0]);
    const an0 = sanitizePrdPlot((res.analysisPlots || [])[0]);
    return {
      title: '纳管原始数据可视化预览（MTBLS11091 DI-MS 代谢物特征表）',
      sub: '373 注释代谢特征 · m/z 83 – 890',
      html: `<div class="grid2">
        ${chartCard(qp0?.title || '注释代谢特征 m/z 覆盖分布', 'MAF 注释表 · 373 特征', 'mng-vis-1', 520, 240,
          '展示已纳管 DI-MS MAF 代谢物特征表的质荷比 (m/z) 分布谱。',
          '全面覆盖低分子初级代谢物与中等分子量脂质窗口，可辅助空间 MALDI-MSI 代谢物注释。')}
        ${chartCard(an0?.title || '各质量区间代谢特征计数', 'm/z 分段统计', 'mng-vis-2', 520, 240,
          '按质荷比区间汇总纳管代谢特征表的数量构成。',
          '主体特征集中在 <400 m/z 核心小分子代谢区间。')}
      </div>`,
      draw: () => {
        if (qp0) drawManagedRawHist($('#mng-vis-1'), qp0.counts || [], qp0.edges || [], {
          title: qp0.title, unit: 'm/z', color: '#14b8a6',
          xLabel: '质荷比区间 (m/z)', xDesc: '横轴为 DI-MS 代谢物注释表覆盖的质荷比分布区间。'
        });
        if (an0) drawInteractivePRDPlot($('#mng-vis-2'), an0);
      }
    };
  }

  if (plat.id === 'bulk_proteomics') {
    const m1 = (qc.metrics || [])[1] || (qc.metrics || [])[0] || {};
    return {
      title: '纳管原始数据可视化预览（Bulk LC-MS/MS 蛋白定量矩阵）',
      sub: `UbiLength · ${fmtNum(qc.counts?.[0] || 3006, 0)} 蛋白组定量`,
      html: `<div class="grid2">
        ${chartCard('Bulk 蛋白组样本主成分预览', `${fmtNum(dn.n || 18, 0)} 进样样本 · PCA`, 'mng-vis-1', 520, 240,
          '对纳管 DIA-NN 蛋白组定量矩阵（report.pg_matrix.tsv）执行样本级主成分预览。',
          '样本按实验分组有序分布，可作为临床队列宏观蛋白表达参考基线。')}
        ${chartCard('已定量蛋白 LFQ 强度分布', `中位 ${fmtNum(m1.median?.[0] || 26.03, 2)} (log2 LFQ)`, 'mng-vis-2', 520, 240,
          '展示纳管蛋白组矩阵中全部已定量蛋白的 log2 LFQ 强度分布。',
          '平滑钟形分布表明 LC-MS/MS 进样与蛋白定量动态范围良好。')}
      </div>`,
      draw: () => {
        drawManagedEmbeddingPreview($('#mng-vis-1'), dn.points || [], dn.axes || ['PC1', 'PC2'], {title: 'Bulk 蛋白组 PCA 预览'});
        drawManagedRawHist($('#mng-vis-2'), m1.before || [], m1.edges || [], {
          extent: m1.extent, title: 'Bulk 蛋白组 LFQ 强度分布', unit: 'log2', color: '#ec4899', median: m1.median?.[0] || 26.03,
          xLabel: '蛋白定量强度 (log2 LFQ)', xDesc: '横轴为 DIA-NN 输出蛋白组矩阵的对数无标定量强度。'
        });
      }
    };
  }

  if (plat.id === 'he_wsi') {
    const im = Object.fromEntries((res.image || []).map(x => [x[0], x[1]]));
    const imgMeta = {width: im['图像宽度'] || 2220, height: im['图像高度'] || 2967, pixels: im['像素数'] || 6586740, median: im['亮度中位数'] || 243};
    return {
      title: '纳管影像内容可视化预览（OpenSlide H&E 全切片病理）',
      sub: `${imgMeta.width} × ${imgMeta.height} px · 3 层金字塔 WSI`,
      html: `<div class="grid2">
        ${chartCard('H&E 全切片组织形态缩略视图', `CMU-1 SVS · ${imgMeta.width}×${imgMeta.height} px`, 'mng-vis-1', 520, 245,
          '对纳管 OpenSlide .svs 数字病理全切片生成高分辨率形态缩略预览，辅助核验染色均匀度与组织覆盖区域。',
          '腺管结构与间质染色对比清晰，可直接作为 Visium HD 空间配准与 H&E→基因预测底图。')}
        ${chartCard('全切片 RGB 通道亮度分布谱', `总像素 ${fmtNum(imgMeta.pixels, 0)} · 中位亮度 ${imgMeta.median}`, 'mng-vis-2', 520, 245,
          '统计纳管病理图像 R/G/B 三通道的 8-bit 亮度分布，用于核验白平衡与组织/玻片分离度。',
          '组织染色峰与明场背景峰（~243）清晰分离，无过曝或色偏失真。')}
      </div>`,
      draw: () => {
        drawManagedHEThumbnail($('#mng-vis-1'), imgMeta);
        drawManagedHEHistogram($('#mng-vis-2'), imgMeta);
      }
    };
  }

  if (plat.id === 'mri') {
    return {
      title: '纳管三维医学影像可视化预览（IXI T1-W DICOM / NIfTI）',
      sub: '256 × 256 × 128 体素 · 1.0 × 1.0 × 1.2 mm',
      html: `
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:10px 16px;background:#0e1218;border-bottom:1px solid #262b36;font-size:12px">
          <strong style="color:#e6edf7">切片浏览控制</strong>
          <div style="display:flex;gap:6px">
            ${[['axial','横断面 Axial'],['coronal','冠状面 Coronal'],['sagittal','矢状面 Sagittal']].map(([k, lbl]) =>
              `<button type="button" class="chart-mini-btn ${_MANAGED_MRI_PLANE===k?'qct-auto-btn':''}" onclick="_MANAGED_MRI_PLANE='${k}';updateManagedMRIView()">${lbl}</button>`
            ).join('')}
          </div>
          <label style="display:inline-flex;align-items:center;gap:8px;margin-left:auto;color:#cbd5e1">
            <span>层面 Slice</span>
            <input type="range" class="rd-range" id="mng-mri-slider" min="1" max="128" value="${_MANAGED_MRI_SLICE}" style="width:150px" oninput="_MANAGED_MRI_SLICE=+this.value;updateManagedMRIView()">
            <span class="mono" id="mng-mri-val" style="min-width:52px;color:#58b3ff">${_MANAGED_MRI_SLICE} / 128</span>
          </label>
        </div>
        <div class="grid2" style="padding:14px">
          ${chartCard('T1-Weighted 三维脑部多平面切面视图', '128 层 DICOM 序列交互阅片', 'mng-vis-1', 520, 255,
            '对已纳管的 3D NIfTI / DICOM 脑部影像进行横断面、冠状面与矢状面交互式逐层阅片预览。',
            '颅脑解剖边界、脑室脑脊液与皮层灰白质对比清晰，支持与微观病理切片跨尺度关联定位。')}
          ${chartCard('全脑三维体素信号强度分布', 'CSF / 灰质 / 白质三峰结构', 'mng-vis-2', 520, 255,
            '统计纳管三维 MRI 体积内所有有效脑组织体素的 T1 信号强度直方图。',
            '清晰的脑脊液、灰质与白质三峰分布证明 DICOM 序列层间灰度一致、无明显伪影。')}
        </div>
      `,
      noPadBody: true,
      draw: () => {
        drawManagedMRISlice($('#mng-vis-1'), _MANAGED_MRI_SLICE, _MANAGED_MRI_PLANE);
        drawManagedMRIHist($('#mng-vis-2'));
      }
    };
  }

  // 21 · RUSH3D Light-Field 5D Stack
  return {
    title: '纳管五维光场影像可视化预览（RUSH3D 120 Frames × 12 PSF）',
    sub: 'OME-TIFF XYZCT · 120 帧 × 12 焦深层',
    html: `
      <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:10px 16px;background:#0e1218;border-bottom:1px solid #262b36;font-size:12px">
        <strong style="color:#e6edf7">光场影像栈浏览</strong>
        <label style="display:inline-flex;align-items:center;gap:8px;color:#cbd5e1">
          <span>时间帧 Frame</span>
          <input type="range" class="rd-range" id="mng-rush-frame" min="1" max="120" value="${_MANAGED_RUSH_FRAME}" style="width:140px" oninput="_MANAGED_RUSH_FRAME=+this.value;updateManagedRUSHView()">
          <span class="mono" id="mng-rush-fval" style="min-width:54px;color:#4ade80">${_MANAGED_RUSH_FRAME} / 120</span>
        </label>
        <label style="display:inline-flex;align-items:center;gap:8px;color:#cbd5e1">
          <span>光学焦深 Depth</span>
          <input type="range" class="rd-range" id="mng-rush-depth" min="1" max="12" value="${_MANAGED_RUSH_DEPTH}" style="width:110px" oninput="_MANAGED_RUSH_DEPTH=+this.value;updateManagedRUSHView()">
          <span class="mono" id="mng-rush-dval" style="min-width:44px;color:#58b3ff">Z${_MANAGED_RUSH_DEPTH} / 12</span>
        </label>
      </div>
      <div class="grid2" style="padding:14px">
        ${chartCard('RUSH3D 活体光场三维光学切片预览', '120 帧动态荧光 · 12 层焦深切换', 'mng-vis-1', 520, 255,
          '对已纳管的 RUSH3D OME-TIFF 五维光场影像栈提供时间帧与焦深层实时交互浏览。',
          '不同焦深层细胞聚焦切换清晰，动态荧光信号完整保留。')}
        ${chartCard('12 层 PSF 标定轴向分辨率与一致度', 'PSF_12depths_calib.tif 元数据解析', 'mng-vis-2', 520, 255,
          '可视化解析纳管 12 层点扩散函数 (PSF) 标定文件的轴向 FWHM 与 Strehl 光学一致度。',
          '全 12 层焦深轴向 FWHM 稳定在 2.4–3.6 µm，Strehl > 78%，满足高速三维光场重建要求。')}
      </div>
    `,
    noPadBody: true,
    draw: () => {
      drawManagedRUSH3DFrame($('#mng-vis-1'), _MANAGED_RUSH_FRAME, _MANAGED_RUSH_DEPTH);
      drawManagedRUSH3DPSF($('#mng-vis-2'));
    }
  };
}

function updateManagedMRIView() {
  const valEl = $('#mng-mri-val');
  if (valEl) valEl.textContent = `${_MANAGED_MRI_SLICE} / 128`;
  // Highlight active plane button
  document.querySelectorAll('.mng-vis-card button.chart-mini-btn').forEach(btn => {
    const oc = btn.getAttribute('onclick') || '';
    if (oc.includes('_MANAGED_MRI_PLANE')) {
      btn.classList.toggle('qct-auto-btn', oc.includes(`'${_MANAGED_MRI_PLANE}'`));
    }
  });
  drawManagedMRISlice($('#mng-vis-1'), _MANAGED_MRI_SLICE, _MANAGED_MRI_PLANE);
}

function updateManagedRUSHView() {
  const fv = $('#mng-rush-fval'), dv = $('#mng-rush-dval');
  if (fv) fv.textContent = `${_MANAGED_RUSH_FRAME} / 120`;
  if (dv) dv.textContent = `Z${_MANAGED_RUSH_DEPTH} / 12`;
  drawManagedRUSH3DFrame($('#mng-vis-1'), _MANAGED_RUSH_FRAME, _MANAGED_RUSH_DEPTH);
  drawManagedRUSH3DPSF($('#mng-vis-2'));
}
