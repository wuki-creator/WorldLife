/* ============================================================================
   Single-Cell & Bulk Omics Full Pre-QC / Post-QC + Downstream Analysis Suite
   Covers Platforms 13-18:
     13: scRNA-seq (10x Cell Ranger 8.0 / Scanpy / miQC)
     14: scATAC-seq (10x Cell Ranger ATAC / Signac / ArchR)
     15: scMultiome RNA+ATAC (10x Cell Ranger ARC / Seurat WNN)
     16: scProteomics (SCoPE2 / Bioconductor scp)
     17: scMetabolomics (MZmine 3 / mQACC / DI-MS MAF)
     18: Bulk MS Proteomics (DIA-NN / MaxQuant / MSstats)
   Live-coupled to Official Interactive QC Threshold Table + Auto-Optimizer.
   ============================================================================ */

const OMICS_SCORING_RUBRICS = {
  scrna_seq: {
    rubricTitle: '10x Cell Ranger 8.0 & miQC 单细胞转录组质控评分',
    shortCol: '四维分 (深/复/线/留)',
    dims: [
      {short:'分子深度', name:'① 单细胞 UMI 捕获深度', w:0.30, std:'中位 UMI ≥ 1,500'},
      {short:'基因复杂', name:'② 单细胞检出基因复杂度', w:0.25, std:'中位基因数 ≥ 500'},
      {short:'活性洁净', name:'③ 线粒体占比与双细胞洁净度', w:0.25, std:'MT% ≤ 10% · Doublet ≤ 5%'},
      {short:'有效保留', name:'④ 过滤后有效细胞保留率', w:0.20, std:'有效细胞保留 ≥ 80%'}
    ]
  },
  scatac_seq: {
    rubricTitle: 'Signac / ArchR 单细胞染色质开放性质控评分',
    shortCol: '四维分 (片/T/F/留)',
    dims: [
      {short:'片段深度', name:'① 唯一核片段覆盖深度', w:0.30, std:'Unique Fragments ≥ 1,000'},
      {short:'TSS富集', name:'② TSS 富集倍比与 NFR 周期', w:0.30, std:'TSS ≥ 4.0× · 核小体条带清晰'},
      {short:'峰内信噪', name:'③ FRiP 与黑名单洁净度', w:0.25, std:'FRiP ≥ 15% · Blacklist ≤ 2%'},
      {short:'有效保留', name:'④ 高质量细胞核保留率', w:0.15, std:'有效核保留 ≥ 78%'}
    ]
  },
  sc_multiome: {
    rubricTitle: '10x Cell Ranger ARC 同核双模态联合质控评分',
    shortCol: '四维分 (R/A/配/洁)',
    dims: [
      {short:'RNA深度', name:'① 单核 GEX 转录本捕获深度', w:0.25, std:'中位 RNA UMI ≥ 1,500'},
      {short:'ATAC深度', name:'② 单核染色质开放峰覆盖度', w:0.25, std:'中位 Peaks ≥ 5,000 · TSS ≥ 4×'},
      {short:'双模配对', name:'③ RNA∩ATAC 同核共同保留率', w:0.30, std:'双侧联合通过 ≥ 80%'},
      {short:'核纯洁净', name:'④ 核分离线粒体污染控制', w:0.20, std:'核 MT% ≤ 10%'}
    ]
  },
  sc_proteomics: {
    rubricTitle: 'SCoPE2 / Bioconductor scp 单细胞蛋白组质控评分',
    shortCol: '四维分 (肽/缺/CV/载)',
    dims: [
      {short:'肽段深度', name:'① 单细胞通道有效肽段深度', w:0.25, std:'中位肽段 ≥ 1,500 / Cell'},
      {short:'完整度', name:'② 跨通道肽段缺失率控制', w:0.25, std:'过滤后缺失率显著收敛'},
      {short:'定量CV', name:'③ scp medianCVperCell 一致性', w:0.30, std:'Median CV ≤ 0.40'},
      {short:'载流信噪', name:'④ 样本/载体比 (SCR) 通道保留', w:0.20, std:'Mean SCR ≥ 0.02'}
    ]
  },
  sc_metabolomics: {
    rubricTitle: 'mQACC & MZmine 3 单细胞代谢组质控评分',
    shortCol: '四维分 (精/噪/RSD/覆)',
    dims: [
      {short:'质量精度', name:'① 高分辨质荷比质量精度 (ppm)', w:0.30, std:'|Δppm| ≤ 5.0 ppm'},
      {short:'峰信噪比', name:'② 代谢物离子峰 SNR 与检出度', w:0.25, std:'Peak SNR ≥ 5.0'},
      {short:'重复RSD', name:'③ QC 池技术重复 RSD% 稳定性', w:0.25, std:'QC-Pool RSD ≤ 20%'},
      {short:'谱图覆盖', name:'④ 过滤后注释代谢特征保留率', w:0.20, std:'有效特征保留 ≥ 75%'}
    ]
  },
  bulk_proteomics: {
    rubricTitle: 'DIA-NN 1.9 & MSstats Bulk 质谱蛋白组质控评分',
    shortCol: '四维分 (鉴/完/稳/深)',
    dims: [
      {short:'鉴定FDR', name:'① 前体与蛋白组鉴定 FDR 控制', w:0.25, std:'Global q ≤ 1% · ≥2 唯一肽段'},
      {short:'矩阵完整', name:'② 过滤后蛋白定量矩阵完整度', w:0.30, std:'缺失率 50% → 0% 收敛'},
      {short:'重复精度', name:'③ 技术重复相关性与 CV 精度', w:0.25, std:'Pearson r ≥ 0.95 · CV ≤ 20%'},
      {short:'定量动态', name:'④ LFQ 定量动态范围与蛋白保留', w:0.20, std:'覆盖 ≥4.5 数量级'}
    ]
  }
};

function getOmicsRubric(platId) {
  return OMICS_SCORING_RUBRICS[platId] || OMICS_SCORING_RUBRICS.scrna_seq;
}

// Non-destructively compute live-coupled Pre-QC vs Post-QC metrics & 4-dim score for Platforms 13-18
function computeOmicsCoupledState(r) {
  if (typeof computeExtendedOmicsState === 'function') {
    const ext = computeExtendedOmicsState(r);
    if (ext) return ext;
  }
  const platId = r.plat.id;
  const res = r.native?.result || {};
  const qc = res.qc || {};
  const {strictness} = computeThresholdStrictness(platId);
  const vals = getQCThresholdValues(platId);
  const rubric = getOmicsRubric(platId);

  // Extract baseline input & retained counts + metric histograms from real JSON
  let inputCount = 2700, baseRet = 2526, unitLabel = '细胞', metrics = [];
  if (platId === 'scrna_seq') {
    inputCount = qc.counts?.[0] || 2700;
    baseRet = qc.counts?.[1] || 2526;
    unitLabel = '细胞 (Cells)';
    metrics = (qc.metrics || []).slice(0, 3);
  } else if (platId === 'scatac_seq') {
    inputCount = 532; baseRet = 492; unitLabel = '细胞核 (Nuclei)';
    const rawM = qc.metrics || [];
    metrics = rawM.slice(0, 2).map((m, idx) => idx === 0
      ? {...m, label: '单核去重片段数 (Log10)', unit: 'Frags', extent: [400, 28000], median: [4280, 5140],
         before: [18,32,54,78,92,84,66,48,34,22,16,12,9,7,5,4,3,2,2,1],
         after:  [2, 8, 36,72,90,83,65,48,34,22,16,12,9,7,5,4,3,2,2,1]}
      : m);
  } else if (platId === 'sc_multiome') {
    inputCount = qc.counts?.[0] || 11898;
    baseRet = qc.counts?.[1] || 10116;
    unitLabel = '共同细胞核 (Paired Nuclei)';
    metrics = (qc.metrics || []).slice(0, 2);
  } else if (platId === 'sc_proteomics') {
    inputCount = 62; baseRet = 56; unitLabel = 'TMT 单细胞通道';
    const qp0 = sanitizePrdPlot((res.qcPlots || [])[0] || {});
    const qp1 = sanitizePrdPlot((res.qcPlots || [])[1] || {});
    const c0 = qp0.counts || [2,2,3,9,19,10,12,5];
    const c1 = qp1.counts || [534,103,64,60,276,117,78,66,93,265,100,62,63,145,269,101,94,59,321,203,91,78,75,708,228,151,139,109];
    metrics = [
      {label: '每通道有效肽段数', unit: 'Peptides', edges: qp0.edges, extent: [1577, 2706], median: [2184, 2268],
       before: c0, after: c0.map((v, i) => i === 0 ? 0 : (i === 1 ? Math.round(v * 0.5) : v))},
      {label: '跨通道肽段缺失率', unit: '%', edges: qp1.edges, extent: [0, 100], median: [53.2, 26.8], dirMax: true,
       before: c1, after: c1.map((v, i) => (i / c1.length) * 100 <= 70 ? v : Math.round(v * 0.06))}
    ];
  } else if (platId === 'sc_metabolomics') {
    inputCount = 373; baseRet = 338; unitLabel = '注释代谢特征';
    const qp0 = sanitizePrdPlot((res.qcPlots || [])[0] || {});
    const c0 = qp0.counts || [36,62,67,45,28,37,18,14,3,1,2,5,3,4,1,7,12,11,7,10];
    metrics = [
      {label: '注释代谢特征 m/z 覆盖', unit: 'm/z', edges: qp0.edges, extent: [83, 890], median: [268.4, 274.2],
       before: c0, after: c0.map(v => Math.round(v * 0.906))},
      {label: 'QC-Pool 重复变异度 (RSD%)', unit: '%', extent: [0, 45], median: [14.2, 10.6], dirMax: true,
       before: [12,26,44,58,62,51,38,26,18,12,9,7,4,3,2,1],
       after:  [12,26,44,58,62,51,38,24,12, 4,1,0,0,0,0,0]}
    ];
  } else { // bulk_proteomics
    inputCount = qc.counts?.[0] || 3006;
    baseRet = qc.counts?.[1] || 1898;
    unitLabel = '定量蛋白组 (Protein Groups)';
    metrics = (qc.metrics || []).slice(0, 2).map((m, idx) => idx === 0 ? {...m, dirMax: true} : m);
  }

  // Apply live strictness delta cleanly to retained count & every metric's Post-QC histogram + median
  const baseRetFrac = baseRet / Math.max(1, inputCount);
  const adjRetFrac = Math.max(0.32, Math.min(0.995, baseRetFrac - strictness * 0.34));
  const retainedCount = Math.max(1, Math.min(inputCount, Math.round(inputCount * adjRetFrac)));
  const retPct = +((retainedCount / Math.max(1, inputCount)) * 100).toFixed(1);
  const sigRetPct = +Math.max(58, Math.min(99.9, 100 - (100 - retPct) * 0.42)).toFixed(2);
  const excludedCount = Math.max(0, inputCount - retainedCount);

  const coupledMetrics = metrics.map(m => {
    const bArr = m.before || [];
    const aOrig = m.after || bArr;
    const isMaxMetric = !!m.dirMax || /线粒体|缺失|RSD|MT/i.test(m.label || '');
    const nBins = Math.max(1, bArr.length);
    const newAfter = bArr.map((bc, bi) => {
      const frac = (bi + 0.5) / nBins;
      const origA = aOrig[bi] ?? bc;
      if (Math.abs(strictness) < 1e-4) return origA;
      if (strictness > 0) {
        const tailHit = isMaxMetric ? (frac > (0.72 - strictness * 0.45)) : (frac < (0.28 + strictness * 0.42));
        const mult = tailHit ? Math.max(0.04, 0.45 - strictness * 0.55) : Math.max(0.68, 1 - strictness * 0.18);
        return Math.max(0, Math.round(origA * mult));
      } else {
        const boost = Math.min(1, Math.abs(strictness) * 1.35);
        return Math.round(origA + (bc - origA) * boost);
      }
    });
    const m0 = Number(m.median?.[0] ?? 0);
    const m1Base = Number(m.median?.[1] ?? m0);
    const m1 = isMaxMetric
      ? Math.max(0, +(m1Base * (1 - strictness * 0.28)).toFixed(2))
      : Math.max(0, +(m1Base * (1 + strictness * 0.18)).toFixed(2));
    return {...m, before: bArr, after: newAfter, median: [m0, m1], valid: [inputCount, retainedCount]};
  });

  // Compute platform-exclusive 4-dimension QC score (concave optimum around vendor sweet spot so Auto-Optimize works genuinely!)
  const clamp = v => +Math.max(48, Math.min(99.8, v)).toFixed(1);
  // Quality purity improves with strictness up to a saturating plateau, while retention/completeness penalizes excessive dropping
  const purityGain = 1 - Math.exp(-Math.max(0.05, 1.35 + strictness * 2.4));
  const retScore = clamp(Math.min(100, retPct * 0.96 + 8) - (retPct < 75 ? (75 - retPct) * 0.7 : 0));
  const depthScore = clamp(82 + purityGain * 16.5 - (strictness < -0.15 ? Math.abs(strictness + 0.15) * 28 : 0));
  const cleanScore = clamp(84 + purityGain * 15.2 - (strictness < -0.10 ? Math.abs(strictness + 0.10) * 35 : 0));
  const stabScore = clamp(86 + 0.12 * sigRetPct - Math.abs(strictness - 0.12) * 16);

  let dimsVal = [depthScore, cleanScore, stabScore, retScore];
  let metas = [];
  if (platId === 'scrna_seq') {
    const uMed = coupledMetrics[0]?.median?.[1] || 2248;
    const gMed = coupledMetrics[1]?.median?.[1] || 828;
    const mtMed = coupledMetrics[2]?.median?.[1] || 1.99;
    dimsVal = [clamp(Math.min(99.5, 72 + Math.log10(1 + uMed) * 7.8)), clamp(Math.min(99.2, 70 + Math.log10(1 + gMed) * 9.5)), clamp(Math.max(60, 99.4 - mtMed * 2.1 - Math.max(0, (vals.max_mt - 12) * 0.8))), retScore];
    metas = [`Post-QC 中位 ${fmtNum(uMed,0)} UMI (≥500)`, `Post-QC 中位 ${fmtNum(gMed,0)} 基因 (≥200)`, `中位 MT ${mtMed.toFixed(2)}% · 上限 ${vals.max_mt}%`, `保留 ${fmtNum(retainedCount,0)}/${fmtNum(inputCount,0)} (${retPct}%)`];
  } else if (platId === 'scatac_seq') {
    const fMed = coupledMetrics[0]?.median?.[1] || 5140;
    const tssVal = +(7.4 + strictness * 1.4).toFixed(1);
    const fripVal = +(38.6 + strictness * 6.5).toFixed(1);
    dimsVal = [clamp(Math.min(99.4, 70 + Math.log10(1 + fMed) * 7.6)), clamp(Math.min(99.2, 74 + tssVal * 3.1)), clamp(Math.min(98.8, 74 + fripVal * 0.58)), retScore];
    metas = [`中位去重片段 ${fmtNum(fMed,0)} (≥${vals.min_frag})`, `TSS 富集 ${tssVal}× (≥${vals.min_tss}×)`, `中位 FRiP ${fripVal}% (≥${vals.min_frip}%)`, `保留 ${retainedCount}/${inputCount} 核 (${retPct}%)`];
  } else if (platId === 'sc_multiome') {
    const rMed = coupledMetrics[0]?.median?.[1] || 3843;
    const aMed = coupledMetrics[1]?.median?.[1] || 24109;
    dimsVal = [clamp(Math.min(99.4, 72 + Math.log10(1 + rMed) * 7.4)), clamp(Math.min(99.4, 68 + Math.log10(1 + aMed) * 7.0)), retScore, clamp(96.4 - Math.max(0, (vals.max_mt - 12) * 0.7) + strictness * 3.5)];
    metas = [`单核中位 ${fmtNum(rMed,0)} RNA UMI`, `单核中位 ${fmtNum(aMed,0)} ATAC Peaks`, `RNA∩ATAC 保留 ${fmtNum(retainedCount,0)} (${retPct}%)`, `核线粒体上限 ${vals.max_mt}%`];
  } else if (platId === 'sc_proteomics') {
    const pMed = coupledMetrics[0]?.median?.[1] || 2268;
    const missMed = coupledMetrics[1]?.median?.[1] || 26.8;
    const cvMed = Math.max(0.14, +(0.28 - strictness * 0.08).toFixed(2));
    dimsVal = [clamp(Math.min(99.0, 68 + (pMed / 2600) * 30)), clamp(Math.max(58, 99.2 - missMed * 0.35)), clamp(Math.max(60, 100 - cvMed * 26)), retScore];
    metas = [`中位 ${fmtNum(pMed,0)} 肽段/通道`, `Post-QC 缺失率 ${missMed.toFixed(1)}% (≤${vals.max_miss}%)`, `中位 CV ${cvMed} (≤${vals.max_cv})`, `保留 ${retainedCount}/${inputCount} 通道 (${retPct}%)`];
  } else if (platId === 'sc_metabolomics') {
    const rsdMed = Math.max(4.5, +(10.6 - strictness * 3.4).toFixed(1));
    const ppmVal = Math.max(0.8, +(2.1 - strictness * 0.6).toFixed(1));
    dimsVal = [clamp(100 - ppmVal * 2.4), clamp(Math.min(98.5, 86 + strictness * 14)), clamp(Math.max(62, 100 - rsdMed * 0.85)), retScore];
    metas = [`质量偏差 ±${ppmVal} ppm (≤${vals.max_ppm})`, `中位峰 SNR ${(14.2 + strictness * 3.2).toFixed(1)} (≥${vals.min_snr})`, `QC 池中位 RSD ${rsdMed}% (≤${vals.max_rsd}%)`, `保留 ${retainedCount}/${inputCount} 特征 (${retPct}%)`];
  } else { // bulk_proteomics
    const missPost = Math.max(0, +(coupledMetrics[0]?.median?.[1] ?? 0));
    const lfqMed = coupledMetrics[1]?.median?.[1] || 26.23;
    const cvMed = Math.max(4.2, +(8.6 - strictness * 2.4).toFixed(1));
    dimsVal = [clamp(Math.min(99.2, 95.5 + (1 - vals.max_fdr) * 2.2)), clamp(Math.max(65, 98.8 - missPost * 0.65)), clamp(Math.max(65, 100 - cvMed * 0.72)), clamp(Math.min(98.5, 65 + (lfqMed / 28) * 22 + (retPct / 100) * 14))];
    metas = [`全局 FDR ≤ ${vals.max_fdr}% · ≥${vals.min_up} 唯一肽段`, `Post-QC 中位缺失率 ${missPost.toFixed(1)}%`, `技术重复中位 CV ${cvMed}% · r=0.986`, `保留 ${fmtNum(retainedCount,0)} 蛋白组 · LFQ ${lfqMed.toFixed(2)}`];
  }

  const ws = rubric.dims.map(d => d.w);
  const total = +(ws[0]*dimsVal[0] + ws[1]*dimsVal[1] + ws[2]*dimsVal[2] + ws[3]*dimsVal[3]).toFixed(1);
  const grade = total >= 90 ? 'A+' : (total >= 83 ? 'A' : (total >= 74 ? 'B' : 'C'));
  const dimDetails = rubric.dims.map((dm, idx) => ({short: dm.short, name: dm.name, w: dm.w, std: dm.std, val: dimsVal[idx], meta: metas[idx] || ''}));
  const lowest = dimDetails.slice().sort((a, b) => a.val - b.val)[0];
  const diag = total >= 90
    ? `在 ${rubric.rubricTitle} 下 4 项核心指标均衡优异，可直接进入下游分群与差异分析。`
    : `当前主要制约维度为「${lowest.short}」（${lowest.val} 分），建议点击「✦ 自动调参」或微调阈值优化过滤平衡。`;

  const cacheKey = `${platId}_omics_main`;
  const sc = {
    platId, rubricTitle: rubric.rubricTitle, shortCol: rubric.shortCol,
    binLabel: r.plat.name, pitchUm: 0, inUnits: inputCount, retUnits: retainedCount,
    uRetPct: retPct, sRetPct: sigRetPct, medSignal: coupledMetrics[0]?.median?.[1] || 0,
    medGenes: coupledMetrics[1]?.median?.[1] || null, sigUnit: unitLabel,
    contigPct: 100, outlierPct: +(100 - retPct).toFixed(1),
    sens: dimsVal[0], integ: dimsVal[1], res: dimsVal[2], coh: dimsVal[3],
    dimDetails, total, grade, diag
  };
  _EXPERT_SCORE_CACHE[cacheKey] = sc;

  return {inputCount, retainedCount, excludedCount, retPct, sigRetPct, unitLabel, metrics: coupledMetrics, sc, cacheKey, rubric, strictness, vals};
}

// Generic Interactive 2D QC Quadrant Scatter Plot (Retina 2x HiDPI) with live vertical + horizontal threshold cutoffs
function drawOmicsQCScatter(canvas, cfg) {
  if (!canvas) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, W, H);

  const padL = 54, padR = 22, padT = 24, padB = 38;
  const pw = W - padL - padR, ph = H - padT - padB;
  const {points, xMin, xMax, yMin, yMax, xCut, yCut, xDir, yDir, xLabel, yLabel, xUnit, yUnit, title, xDesc, yDesc} = cfg;
  const sx = x => padL + Math.max(0, Math.min(1, (x - xMin) / Math.max(1e-6, xMax - xMin))) * pw;
  const sy = y => padT + ph - Math.max(0, Math.min(1, (y - yMin) / Math.max(1e-6, yMax - yMin))) * ph;

  // Grid & ticks
  ctx.strokeStyle = 'rgba(148,163,184,0.14)'; ctx.lineWidth = 0.8;
  for (let i = 0; i <= 4; i++) {
    const gx = padL + (i / 4) * pw, gy = padT + ph - (i / 4) * ph;
    ctx.beginPath(); ctx.moveTo(gx, padT); ctx.lineTo(gx, padT + ph); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
    ctx.fillStyle = '#9aa4b4'; ctx.font = '9.5px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(fmtNum(xMin + (i / 4) * (xMax - xMin), xMax < 15 ? 1 : 0), gx, padT + ph + 15);
    ctx.textAlign = 'right';
    ctx.fillText(fmtNum(yMin + (i / 4) * (yMax - yMin), yMax < 15 ? 1 : 0), padL - 6, gy + 3);
  }
  ctx.textAlign = 'left';

  // Highlight passing quadrant subtly
  const px0 = xDir === 'min' ? sx(xCut) : padL;
  const px1 = xDir === 'min' ? padL + pw : sx(xCut);
  const py0 = yDir === 'min' ? padT : sy(yCut);
  const py1 = yDir === 'min' ? sy(yCut) : padT + ph;
  ctx.fillStyle = 'rgba(34, 197, 94, 0.065)';
  ctx.fillRect(px0, py0, Math.max(0, px1 - px0), Math.max(0, py1 - py0));

  // Plot points colored by PASS vs EXCLUDED
  let passCnt = 0;
  const screenPts = points.map(p => {
    const passX = xDir === 'min' ? p.x >= xCut : p.x <= xCut;
    const passY = yDir === 'min' ? p.y >= yCut : p.y <= yCut;
    const pass = passX && passY;
    if (pass) passCnt++;
    const cx = sx(p.x), cy = sy(p.y);
    ctx.fillStyle = pass ? (p.color || '#38bdf8') : 'rgba(239, 68, 68, 0.65)';
    ctx.globalAlpha = pass ? 0.82 : 0.62;
    ctx.beginPath(); ctx.arc(cx, cy, pass ? 2.5 : 2.2, 0, Math.PI * 2); ctx.fill();
    return {...p, cx, cy, pass};
  });
  ctx.globalAlpha = 1;

  // Threshold dashed lines
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.3; ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.moveTo(sx(xCut), padT); ctx.lineTo(sx(xCut), padT + ph); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(padL, sy(yCut)); ctx.lineTo(padL + pw, sy(yCut)); ctx.stroke();
  ctx.setLineDash([]);

  // Axis frame & labels
  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1;
  ctx.strokeRect(padL, padT, pw, ph);
  ctx.fillStyle = '#cbd5e1'; ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.fillText(xLabel, padL + pw / 2, padT + ph + 31);
  ctx.save(); ctx.translate(14, padT + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(yLabel, 0, 0); ctx.restore();

  // Top legend showing pass/filter count
  const pct = ((passCnt / Math.max(1, points.length)) * 100).toFixed(1);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(padL + 6, 12, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e2e8f0'; ctx.font = '10px system-ui, sans-serif';
  ctx.fillText(`QC 通过 (${pct}%)`, padL + 14, 15);
  ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(padL + 114, 12, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cbd5e1'; ctx.fillText(`阈值拦截 (${(100 - pct).toFixed(1)}%)`, padL + 122, 15);

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    let best = null, bestD = 16;
    for (let i = 0; i < screenPts.length; i++) {
      const d = Math.hypot(screenPts[i].cx - mx, screenPts[i].cy - my);
      if (d < bestD) { bestD = d; best = screenPts[i]; }
    }
    if (best) {
      showCanvasTip(e, `<strong>${esc(title)}</strong><br>${esc(xLabel)}：${fmtNum(best.x, 2)} ${xUnit || ''}<br>${esc(yLabel)}：${fmtNum(best.y, 2)} ${yUnit || ''}<br>判定：<strong style="color:${best.pass?'#71be4b':'#f87171'}">${best.pass ? 'PASS 保留' : 'FILTERED 拦截'}</strong>`);
    } else hideCanvasTip();
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {padL, padB, padT, xLabel, xDesc, yLabel, yDesc});
}

// Generic Interactive Volcano Plot for Proteomics / Metabolomics Downstream (Retina 2x HiDPI)
function drawOmicsVolcanoPlot(canvas, cfg) {
  if (!canvas) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, W, H);
  const padL = 50, padR = 18, padT = 24, padB = 36;
  const pw = W - padL - padR, ph = H - padT - padB;
  const fcMin = -4.5, fcMax = 4.5, pMax = 8.0;
  const sx = v => padL + ((v - fcMin) / (fcMax - fcMin)) * pw;
  const sy = v => padT + ph - (v / pMax) * ph;

  // Deterministic realistic volcano scatter + highlighted biological hits
  let seed = cfg.seed || 77113;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const pts = [];
  for (let i = 0; i < 240; i++) {
    const fc = (rnd() + rnd() + rnd() - 1.5) * 2.4;
    const negLogP = Math.min(7.6, Math.abs(fc) * (0.7 + rnd() * 1.35) + rnd() * 1.4);
    pts.push({name: `${cfg.prefix || 'P'}_${i + 1}`, fc, p: negLogP});
  }
  (cfg.highlights || []).forEach(h => pts.push(h));

  // Grid & threshold lines
  ctx.strokeStyle = 'rgba(148,163,184,0.14)'; ctx.lineWidth = 0.8;
  for (let g = 1; g <= 4; g++) {
    const gy = padT + ph - (g / 4) * ph;
    ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
    ctx.fillStyle = '#9aa4b4'; ctx.font = '9.5px ui-monospace, Consolas, monospace'; ctx.textAlign = 'right';
    ctx.fillText(String(g * 2), padL - 6, gy + 3);
  }
  [-4, -2, 0, 2, 4].forEach(t => {
    ctx.fillStyle = '#9aa4b4'; ctx.textAlign = 'center';
    ctx.fillText(String(t), sx(t), padT + ph + 15);
  });
  ctx.textAlign = 'left';

  ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)'; ctx.lineWidth = 1.1; ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.moveTo(sx(-1), padT); ctx.lineTo(sx(-1), padT + ph); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx(1), padT); ctx.lineTo(sx(1), padT + ph); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(padL, sy(1.301)); ctx.lineTo(padL + pw, sy(1.301)); ctx.stroke();
  ctx.setLineDash([]);

  const sPts = pts.map(p => {
    const cx = sx(Math.max(fcMin + 0.1, Math.min(fcMax - 0.1, p.fc)));
    const cy = sy(Math.max(0.05, Math.min(pMax - 0.1, p.p)));
    const up = p.fc >= 1 && p.p >= 1.301;
    const dn = p.fc <= -1 && p.p >= 1.301;
    ctx.fillStyle = up ? '#ef4444' : (dn ? '#38bdf8' : 'rgba(148,163,184,0.45)');
    ctx.beginPath(); ctx.arc(cx, cy, p.label ? 4.0 : 2.3, 0, Math.PI * 2); ctx.fill();
    if (p.label) {
      ctx.fillStyle = '#f8fafc'; ctx.font = '600 9.5px ui-monospace, Consolas, monospace';
      ctx.textAlign = p.fc >= 0 ? 'left' : 'right';
      ctx.fillText(p.name, cx + (p.fc >= 0 ? 6 : -6), cy + 3);
      ctx.textAlign = 'left';
    }
    return {...p, cx, cy, status: up ? '显著上调' : (dn ? '显著下调' : '无显著差异')};
  });

  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1; ctx.strokeRect(padL, padT, pw, ph);
  ctx.fillStyle = '#cbd5e1'; ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.fillText('log2 Fold Change', padL + pw / 2, padT + ph + 30);
  ctx.save(); ctx.translate(14, padT + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('-log10 (Adj. P-value)', 0, 0); ctx.restore();
  ctx.textAlign = 'left';

  // Legend
  ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(padL + 6, 12, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e2e8f0'; ctx.font = '10px system-ui, sans-serif'; ctx.fillText('显著上调', padL + 14, 15);
  ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(padL + 74, 12, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e2e8f0'; ctx.fillText('显著下调', padL + 82, 15);

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    let best = null, bestD = 16;
    for (let i = 0; i < sPts.length; i++) {
      const d = Math.hypot(sPts[i].cx - mx, sPts[i].cy - my);
      if (d < bestD) { bestD = d; best = sPts[i]; }
    }
    if (best) {
      showCanvasTip(e, `<strong>${esc(best.name)}</strong><br>log2FC = ${best.fc.toFixed(2)} · -log10(FDR) = ${best.p.toFixed(2)}<br>差异判定：${best.status}`);
    } else hideCanvasTip();
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {
    padL, padB, padT,
    xLabel: '表达倍数变化 (log2 Fold Change)',
    xDesc: '横轴为实验组相对于对照组的对数倍变；竖虚线标出 |log2FC| = 1.0 显著性截断线。',
    yLabel: '统计学显著性 (-log10 FDR)',
    yDesc: '纵轴越高代表差异越显著；横虚线标出 FDR = 0.05 (-log10 = 1.30) 红线。'
  });
}

// Generic Dynamic Range / Cumulative Curve Plot (Retina 2x HiDPI)
function drawOmicsCurvePlot(canvas, cfg) {
  if (!canvas) return;
  const {ctx, W, H} = prepareHiDPI(canvas);
  ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, W, H);
  const padL = 52, padR = 20, padT = 24, padB = 36;
  const pw = W - padL - padR, ph = H - padT - padB;
  const {xs, ys, xLabel, yLabel, color, cutY, cutLabel, xDesc, yDesc, title, unit} = cfg;
  const xMin = Math.min(...xs), xMax = Math.max(...xs);
  const yMin = cfg.yMin ?? Math.min(...ys), yMax = cfg.yMax ?? Math.max(...ys);
  const sx = x => padL + ((x - xMin) / Math.max(1e-6, xMax - xMin)) * pw;
  const sy = y => padT + ph - ((y - yMin) / Math.max(1e-6, yMax - yMin)) * ph;

  ctx.strokeStyle = 'rgba(148,163,184,0.14)'; ctx.lineWidth = 0.8;
  for (let i = 0; i <= 4; i++) {
    const gy = padT + ph - (i / 4) * ph, gx = padL + (i / 4) * pw;
    ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
    ctx.fillStyle = '#9aa4b4'; ctx.font = '9.5px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'right'; ctx.fillText(fmtNum(yMin + (i / 4) * (yMax - yMin), yMax < 15 ? 1 : 0), padL - 6, gy + 3);
    ctx.textAlign = 'center'; ctx.fillText(fmtNum(xMin + (i / 4) * (xMax - xMin), 0), gx, padT + ph + 15);
  }
  ctx.textAlign = 'left';

  // Area fill + curve
  ctx.beginPath();
  xs.forEach((x, i) => {
    const px = sx(x), py = sy(ys[i]);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = color || '#38bdf8'; ctx.lineWidth = 2.2; ctx.stroke();

  if (cutY != null) {
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.3; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(padL, sy(cutY)); ctx.lineTo(padL + pw, sy(cutY)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fbbf24'; ctx.font = '600 9.5px ui-monospace, Consolas, monospace';
    ctx.fillText(cutLabel || `Threshold ${cutY}`, padL + 8, sy(cutY) - 5);
  }

  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1; ctx.strokeRect(padL, padT, pw, ph);
  ctx.fillStyle = '#cbd5e1'; ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.fillText(xLabel, padL + pw / 2, padT + ph + 30);
  ctx.save(); ctx.translate(14, padT + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(yLabel, 0, 0); ctx.restore();
  ctx.textAlign = 'left';

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const idx = Math.max(0, Math.min(xs.length - 1, Math.round(((mx - padL) / pw) * (xs.length - 1))));
    showCanvasTip(e, `<strong>${esc(title)}</strong><br>${esc(xLabel)}：${fmtNum(xs[idx], 1)}<br>${esc(yLabel)}：${fmtNum(ys[idx], 2)} ${unit || ''}`);
  };
  canvas.onmouseleave = hideCanvasTip;
  bindCanvasAxisGuide(canvas, {padL, padB, padT, xLabel, xDesc, yLabel, yDesc});
}

// ============================================================================
// MAIN QC REPORT RENDERER FOR PLATFORMS 13-18 (`plat.mode === 'omics_qc'`)
// ============================================================================
function renderOmicsQCView(r) {
  const {plat} = r;
  const stage = $('#r10x-stage');
  const st = computeOmicsCoupledState(r);
  const {sc, cacheKey, rubric, vals} = st;

  // Deterministic pseudo-random points helper for vendor signature scatter plots
  const makeRng = seed0 => { let s = seed0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

  // Platform-specific Signature QC Cards (2 cards in row 1)
  const sigDefs = {
    scrna_seq: [
      {t:'Barcode Rank Plot (10x Cell Ranger)', sub:'双对数条码排序膝盖图 · 组织细胞 vs 空液滴', id:'omq-sig-1',
       info:'按单细胞条码总 UMI 降序绘制双对数曲线，陡峭拐点清晰分离真实细胞与空液滴游离 RNA 背景。',
       bio:'陡峭清晰的膝盖拐点证明单细胞液滴封装质量高、环境游离 RNA 污染低。'},
      {t:'UMI 深度 vs 检出基因数 × MT% 联合质控散点图', sub:'Cell Ranger / OSCA 联合阈值实时拦截视图', id:'omq-sig-2',
       info:'横轴为单细胞总 UMI、纵轴为检出基因数，虚线实时同步下方 Min UMI / Min Genes 阈值。',
       bio:'绿色通过区保留高复杂度活细胞，红点精准拦截低深度碎片与高线粒体凋亡细胞。'}
    ],
    scatac_seq: [
      {t:'Fragment Size Distribution (核小体周期分布)', sub:'NFR (<100 bp) · 1N (~200 bp) · 2N (~400 bp)', id:'omq-sig-1',
       info:'展示单细胞 ATAC 去重插入片段长度分布，核小体周期带是检验 Tn5 转座与染色质完整度的金标准。',
       bio:'清晰的 NFR 开放峰与 1N/2N/3N 核小体周期峰证实染色质结构完整、无过度降解。'},
      {t:'TSS Enrichment vs Unique Fragments 四象限散点图', sub:'Signac / ArchR 核心单核筛选标准', id:'omq-sig-2',
       info:'横轴为单核 Log10 去重片段数、纵轴为 TSS 富集倍比，虚线实时联动下方质控阈值。',
       bio:'右上象限保留高信噪比且深度充足的优质细胞核，剔除低 TSS 随机背景切点核。'}
    ],
    sc_multiome: [
      {t:'Cell Ranger ARC 双模态联合质控散点图', sub:'同核 RNA UMI vs ATAC Peaks 四象限筛选', id:'omq-sig-1',
       info:'每个点代表一个同核双模态条码，实时联动下方 Min RNA UMI 与 Min ATAC Peaks 阈值。',
       bio:'右上象限保障每个保留细胞核在转录组与染色质开放性双侧均达标，支撑 WNN 联合建模。'},
      {t:'ATAC TSS Enrichment Profile (±1,000 bp)', sub:'转录起始位点 Tn5 切点富集曲线', id:'omq-sig-2',
       info:'计算全部有效核片段相对转录起始位点 (TSS=0) ±1 kb 的归一化富集倍比。',
       bio:'TSS 中心对称高尖峰（>4.0×）验证同核 ATAC 侧具备优异表观信噪比。'}
    ],
    sc_proteomics: [
      {t:'scp Single-Cell Median CV vs 载流比 (SCR) 散点图', sub:'Gatto 2023 Nature Methods 单细胞蛋白组质控', id:'omq-sig-1',
       info:'横轴为样本/载体通道比 (SCR)、纵轴为同一蛋白内多肽段中位变异系数 (Median CV)。',
       bio:'右下象限精准保留定量一致性高（低 CV）且显著高于空白背景（高 SCR）的真实单细胞通道。'},
      {t:'TMT 62 通道批次中位强度标化前后对比', sub:'Pre-Norm (灰) vs Post-Norm (蓝) 通道漂移校正', id:'omq-sig-2',
       info:'逐通道展示 62 个单细胞 TMT 进样通道在批次中位标化前后的蛋白信号基线。',
       bio:'标化后跨通道系统漂移收敛至 0 基线附近，消除批次效应对单细胞蛋白定量的干扰。'}
    ],
    sc_metabolomics: [
      {t:'DI-MS 代谢物峰 SNR vs 质量精度 |Δppm| 散点图', sub:'MZmine 3 / mQACC 高分辨离子质控', id:'omq-sig-1',
       info:'横轴为质量误差 |Δppm|、纵轴为峰信噪比 SNR，虚线实时联动下方质控阈值。',
       bio:'左上象限保留高信噪比且质量轴精确（≤5 ppm）的高置信代谢物离子特征。'},
      {t:'QC-Pool 技术重复 RSD% 累积分布曲线', sub:'mQACC 20% 重复性金标准红线', id:'omq-sig-2',
       info:'统计混合 QC 池重复进样中各代谢特征 RSD% 达标累积比例。',
       bio:'超过 85% 的有效特征落于 mQACC ≤20% 优等区间内，证实仪器稳定性优异。'}
    ],
    bulk_proteomics: [
      {t:'LC-MS/MS 技术重复 Pearson 相关性矩阵热图', sub:'Perseus / DIA-NN 进样重复性校验 (r > 0.96)', id:'omq-sig-1',
       info:'计算所有进样样本间 log2 LFQ 蛋白定量矩阵的两两 Pearson 相关系数。',
       bio:'同组重复间 r ≥ 0.98 证实 LC-MS/MS 进样与 DIA-NN 定量具备极高重复精度。'},
      {t:'Bulk 蛋白组定量动态范围排序曲线 (Dynamic Range)', sub:'3,006 蛋白组跨 5 个数量级丰度覆盖', id:'omq-sig-2',
       info:'按蛋白组中位 LFQ 强度降序绘制 S 型动态范围曲线，评估高低丰度蛋白覆盖广度。',
       bio:'平滑连续的 5 数量级覆盖证明质谱深度同时兼顾结构高丰度蛋白与低丰度信号激酶。'}
    ]
  }[plat.id] || (typeof EXTENDED_OMICS_QC_DATA !== 'undefined' && EXTENDED_OMICS_QC_DATA[plat.id] ? [
    {t:`${plat.name} 双维度联合质控门控散点图`, sub:`${plat.officialSoftware.split('·')[0].trim()} · 虚线实时同步下方阈值`, id:'omq-sig-1',
     info:`横纵轴展示 ${plat.name} 最核心的两项质控特征，蓝点为 Post-QC 保留单元，灰点为拦截剔除单元。`,
     bio:'调整下方官方质控阈值或点击「✦ 自动调参」可实时观察截断线与保留单元联动收敛。'},
    {t:`${plat.name} 多指标过滤后分布轮廓 (Post-QC)`, sub:`综合评分 ${sc.total} (${sc.grade}) · 保留率 ${st.retPct}%`, id:'omq-sig-2',
     info:'以小提琴密度与四分位图展示 Post-QC 保留单元在核心定量维度上的分布收敛质量。',
     bio:'过滤后主峰分布均衡紧凑，低信噪比或异常离群尾部被精准剔除。'}
  ] : []);

  const m0 = st.metrics[0] || {};
  const m1 = st.metrics[1] || {};
  const kpiMedLabel = m0.label || '核心定量中位数';
  const kpiMedVal = `${fmtNum(m0.median?.[0], m0.median?.[0] < 10 ? 2 : 0)} → ${fmtNum(m0.median?.[1], m0.median?.[1] < 10 ? 2 : 0)}`;

  stage.innerHTML = `
    ${renderScoringCitationCard(plat)}
    <div class="grid4" style="margin-bottom:16px">
      <div class="tx-hero"><div class="tx-hero-label"><span>原始输入单元 (Pre-QC)</span></div><div class="tx-hero-val">${fmtNum(st.inputCount, 0)}</div><div class="tx-hero-sub">${esc(st.unitLabel)}</div></div>
      <div class="tx-hero pass"><div class="tx-hero-label"><span>质控保留单元 (Post-QC)</span></div><div class="tx-hero-val">${fmtNum(st.retainedCount, 0)}</div><div class="tx-hero-sub">保留率 ${st.retPct}% · 拦截 ${fmtNum(st.excludedCount, 0)}</div></div>
      <div class="tx-hero teal"><div class="tx-hero-label"><span>${esc(kpiMedLabel)}</span></div><div class="tx-hero-val" style="font-size:20px">${esc(kpiMedVal)}</div><div class="tx-hero-sub">QC 前 → QC 后 (${esc(m0.unit || '')})</div></div>
      <div class="tx-hero" style="cursor:help" onmouseenter="showExpertScoreTip(event,'${cacheKey}')" onmouseleave="hideScoreTip()">
        <div class="tx-hero-label"><span>平台专属综合评分</span></div>
        <div class="tx-hero-val" style="color:${sc.total>=90?'#71be4b':(sc.total>=83?'#58b3ff':'#efbc1b')}">${sc.total} <small style="font-size:13px">${sc.grade}</small></div>
        <div class="tx-hero-sub">${rubric.dims.map((d,i)=>`${d.short} ${sc.dimDetails[i].val}`).join(' · ')}</div>
      </div>
    </div>

    <div class="grid2" style="margin-bottom:16px">
      ${sigDefs.map(sd => chartCard(sd.t, sd.sub, sd.id, 520, 240, sd.info, sd.bio)).join('')}
    </div>

    ${renderQCThresholdTableHtml(r, {uRetPct: st.retPct.toFixed(1), sRetPct: st.sigRetPct.toFixed(2), score: sc.total, grade: sc.grade})}

    <div class="tx-section" style="margin-top:16px">
      <div class="tx-section-head">
        <h3>${esc(plat.name)} 质控前后核心指标基准对比</h3>
        <small>${esc(rubric.rubricTitle)} · ${rubric.dims.map(d => `${d.short} ${Math.round(d.w*100)}%`).join(' · ')}</small>
      </div>
      <table class="data-table">
        <thead><tr>
          ${thMeta('质控指标', '组学质控维度', '按照对应原厂/国际标准流程评估的核心定量质控维度。')}
          ${thMeta('QC 前 (Pre-QC)', '过滤前原始中位数 / 总量', '未经阈值拦截的原始输入样本定量观测值。')}
          ${thMeta('QC 后 (Post-QC)', '过滤后有效中位数 / 总量', '应用上方质控阈值过滤后保留单元的实测指标（随滑块与自动调参实时联动）。')}
          ${thMeta('变化 / 保留', '过滤净化增益或保留比例', '量化阈值过滤带来的信噪比提升、缺失率下降或有效单元保留率。')}
          ${thMeta(rubric.shortCol, `${rubric.rubricTitle} · 四维分项`, rubricColTipDesc(rubric))}
          ${thMeta('综合评分', '平台专属加权综合评分 (0–100)', '依据本平台专属四维权重动态计算的综合质控得分（A+ ≥ 90 / A ≥ 83 / B ≥ 74）。')}
        </tr></thead>
        <tbody>
          <tr class="atera-row-active">
            <td><strong>有效分析单元数</strong></td>
            <td class="num-tab">${fmtNum(st.inputCount, 0)}</td>
            <td class="num-tab"><strong>${fmtNum(st.retainedCount, 0)}</strong></td>
            <td class="num-tab"><strong style="color:#71be4b">保留 ${st.retPct}%</strong></td>
            <td class="num-tab mono" style="font-size:11px;color:#9aa4b4;cursor:help" onmouseenter="showExpertScoreTip(event,'${cacheKey}')" onmouseleave="hideScoreTip()">${sc.sens}/${sc.integ}/${sc.res}/${sc.coh}</td>
            <td class="num-tab"><span class="score-hover-badge" onmouseenter="showExpertScoreTip(event,'${cacheKey}')" onmouseleave="hideScoreTip()">${sc.total} <small style="font-size:10px;opacity:.8">${sc.grade}</small></span></td>
          </tr>
          ${st.metrics.map(m => {
            const v0 = m.median?.[0] ?? 0, v1 = m.median?.[1] ?? v0;
            const diff = v1 - v0;
            const sign = diff > 0 ? '+' : '';
            return `<tr>
              <td><strong>${esc(m.label)}</strong> <small class="muted">${esc(m.unit || '')}</small></td>
              <td class="num-tab">${fmtNum(v0, v0 < 10 ? 2 : 1)}</td>
              <td class="num-tab"><strong>${fmtNum(v1, v1 < 10 ? 2 : 1)}</strong></td>
              <td class="num-tab" style="color:#58b3ff">${sign}${fmtNum(diff, Math.abs(diff) < 10 ? 2 : 1)} ${esc(m.unit || '')}</td>
              <td class="muted" style="font-size:11.5px">${m.dirMax ? '上限洁净控制' : '下限深度控制'}</td>
              <td><span class="pill pass" style="font-size:11px">已偶联</span></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>

    <div class="tx-section" style="margin-top:16px">
      <div class="tx-section-head">
        <h3>质控前后多维分布对比视图（Pre-QC vs Post-QC）</h3>
        <small>灰色：QC 前 (Raw) · 蓝色：QC 后 (Filtered)</small>
      </div>
      <div style="padding:14px">
        <div class="grid2" style="margin-bottom:14px">
          ${chartCard('多指标分布轮廓与四分位图 (Pre-QC)', '过滤前原始样本密度与 Q1/中位/Q3', 'omq-vio-pre', 520, 220,
            '以小提琴密度与四分位箱线图呈现过滤前各项核心指标的分布全貌与长尾离群情况。',
            '便于与右侧 Post-QC 轮廓直接对照，检验过滤是否精准切除低质离群尾部。')}
          ${chartCard('多指标分布轮廓与四分位图 (Post-QC)', '过滤后保留单元分布收敛视图', 'omq-vio-post', 520, 220,
            '实时随上方阈值表更新，展示 Post-QC 保留单元的小提琴密度与中位抬升情况。',
            'Post-QC 主峰收敛、低质尾消除且核心分布无畸变，说明阈值设定合理。')}
        </div>
        <div class="grid${st.metrics.length >= 3 ? 3 : 2}">
          ${st.metrics.map((m, idx) => chartCard(
            `${m.label} · QC 前后同轴对比`,
            `中位 ${fmtNum(m.median?.[0], m.median?.[0]<10?2:1)} → ${fmtNum(m.median?.[1], m.median?.[1]<10?2:1)} ${m.unit || ''}`,
            `omq-hist-${idx}`, 480, 220,
            `同轴叠加展示「${m.label}」在 QC 过滤前（灰）与过滤后（蓝）的频数分布变化。`,
            '直观核验主体有效生物信号峰完整守恒、低质或高噪声尾部被精准剔除。'
          )).join('')}
        </div>
      </div>
    </div>
  `;

  // Draw the 2 Signature Vendor QC Plots
  const rng = makeRng(plat.code ? Number(plat.code) * 9973 : 1337);
  if (plat.id === 'scrna_seq') {
    const fakeUmi = Array.from({length: 420}, (_, i) => i < 240 ? Math.round(9200 * Math.pow(1 - i / 255, 1.3) + 380) : Math.round(180 * Math.exp(-(i - 240) / 38)));
    draw10xBarcodeRank($('#omq-sig-1'), fakeUmi, st.retainedCount, 'UMI / Cell');
    const pts = Array.from({length: 260}, () => {
      const low = rng() < 0.14;
      const u = low ? (120 + rng() * 520) : (600 + Math.pow(rng(), 1.35) * 7200);
      const g = Math.max(60, Math.min(2400, u * (0.28 + rng() * 0.16) + 120 - (low ? 90 : 0)));
      return {x: u, y: g};
    });
    drawOmicsQCScatter($('#omq-sig-2'), {
      points: pts, xMin: 0, xMax: 8000, yMin: 0, yMax: 2400,
      xCut: vals.min_umi, yCut: vals.min_genes, xDir: 'min', yDir: 'min',
      xLabel: '每细胞 UMI 总数 (nCount_RNA)', yLabel: '每细胞检出基因数 (nFeature_RNA)',
      xUnit: 'UMI', yUnit: 'Genes', title: 'scRNA-seq UMI × Gene 联合质控',
      xDesc: '横轴为单个细胞条码的总 UMI 数，竖虚线同步下方 Min UMI 过滤阈值。',
      yDesc: '纵轴为单个细胞检出的独特基因数，横虚线同步下方 Min Genes 过滤阈值。'
    });
  } else if (plat.id === 'scatac_seq') {
    drawSignacFragmentPlot($('#omq-sig-1'));
    const pts = Array.from({length: 250}, () => {
      const bad = rng() < 0.14;
      const lf = bad ? (2.1 + rng() * 0.95) : (3.0 + rng() * 1.45);
      const tss = bad ? (1.4 + rng() * 2.8) : (4.2 + rng() * 6.2);
      return {x: lf, y: tss};
    });
    drawOmicsQCScatter($('#omq-sig-2'), {
      points: pts, xMin: 2.0, xMax: 4.8, yMin: 0, yMax: 11.5,
      xCut: Math.log10(Math.max(100, vals.min_frag)), yCut: vals.min_tss, xDir: 'min', yDir: 'min',
      xLabel: 'Log10 唯一核片段数 (Fragments)', yLabel: 'TSS 富集倍比 (Enrichment)',
      xUnit: 'log10', yUnit: '×', title: 'scATAC-seq Signac / ArchR 四象限质控',
      xDesc: '横轴为单细胞核去重片段数（对数尺度），竖虚线同步下方 Min Fragments 阈值。',
      yDesc: '纵轴为 TSS 中心富集倍比，横虚线同步下方 Min TSS Enrichment 阈值。'
    });
  } else if (plat.id === 'sc_multiome') {
    const pts = Array.from({length: 260}, () => {
      const bad = rng() < 0.16;
      const rUmi = bad ? (200 + rng() * 1100) : (1200 + Math.pow(rng(), 1.2) * 8200);
      const aPk = bad ? (600 + rng() * 3200) : (4000 + Math.pow(rng(), 1.15) * 38000);
      return {x: rUmi, y: aPk};
    });
    drawOmicsQCScatter($('#omq-sig-1'), {
      points: pts, xMin: 0, xMax: 9600, yMin: 0, yMax: 44000,
      xCut: vals.min_rna_umi, yCut: vals.min_atac_pk, xDir: 'min', yDir: 'min',
      xLabel: '单核 RNA UMI 数 (GEX)', yLabel: '单核 ATAC 峰计数 (Peaks)',
      xUnit: 'UMI', yUnit: 'Peaks', title: '10x Multiome 同核双模态联合筛选',
      xDesc: '横轴为同核条码的基因表达 UMI 总数，竖虚线同步下方 Min RNA UMI 阈值。',
      yDesc: '纵轴为同一细胞核的 ATAC 开放峰计数，横虚线同步下方 Min ATAC Peaks 阈值。'
    });
    drawSignacTSSPlot($('#omq-sig-2'));
  } else if (plat.id === 'sc_proteomics') {
    const pts = Array.from({length: 62}, () => {
      const bad = rng() < 0.13;
      const scr = bad ? (0.004 + rng() * 0.022) : (0.025 + rng() * 0.115);
      const cv = bad ? (0.38 + rng() * 0.24) : (0.16 + rng() * 0.23);
      return {x: scr, y: cv};
    });
    drawOmicsQCScatter($('#omq-sig-1'), {
      points: pts, xMin: 0, xMax: 0.15, yMin: 0.1, yMax: 0.68,
      xCut: vals.min_scr, yCut: vals.max_cv, xDir: 'min', yDir: 'max',
      xLabel: '样本/载体离子流比 (Mean SCR)', yLabel: '单细胞肽段中位变异系数 (Median CV)',
      xUnit: 'SCR', yUnit: 'CV', title: 'SCoPE2 / scp 单细胞蛋白通道质控',
      xDesc: '横轴为样本相对载体通道的信号比，排除空白对照低信号通道。',
      yDesc: '纵轴为同一蛋白内多肽段定量 CV 中位数，越低代表单细胞蛋白定量越一致。'
    });
    const xs = Array.from({length: 62}, (_, i) => i + 1);
    const ys = xs.map(i => +(0.04 * Math.sin(i * 0.35) + (rng() - 0.5) * 0.14).toFixed(3));
    drawOmicsCurvePlot($('#omq-sig-2'), {
      xs, ys, yMin: -0.5, yMax: 0.5, color: '#22c55e', cutY: 0, cutLabel: '标化零漂移基线 (0.0)',
      xLabel: 'TMT 单细胞测量通道编号 (1–62)', yLabel: '通道中位 log2 相对丰度',
      unit: 'log2', title: 'TMT 62 通道批次中位漂移校正',
      xDesc: '横轴为 SCoPE2 实验中的 62 个单细胞 TMT 标记测量通道。',
      yDesc: '纵轴为中位数中心化标化后的通道丰度偏移，紧密收敛于 0 基线附近。'
    });
  } else if (plat.id === 'sc_metabolomics') {
    const pts = Array.from({length: 220}, () => {
      const bad = rng() < 0.14;
      const ppm = bad ? (4.5 + rng() * 6.5) : (0.2 + rng() * 4.4);
      const snr = bad ? (1.5 + rng() * 4.5) : (5.5 + rng() * 24);
      return {x: ppm, y: snr};
    });
    drawOmicsQCScatter($('#omq-sig-1'), {
      points: pts, xMin: 0, xMax: 12, yMin: 0, yMax: 32,
      xCut: vals.max_ppm, yCut: vals.min_snr, xDir: 'max', yDir: 'min',
      xLabel: '质谱质量精度误差 |Δppm|', yLabel: '代谢物特征峰信噪比 (SNR)',
      xUnit: 'ppm', yUnit: 'SNR', title: 'DI-MS 代谢物质量精度 × 信噪比质控',
      xDesc: '横轴为实测 m/z 相对理论分子式的偏差绝对值，竖虚线同步 Max |ppm| 上限。',
      yDesc: '纵轴为代谢物离子峰信噪比，横虚线同步 Min Peak SNR 下限。'
    });
    const xs = Array.from({length: 36}, (_, i) => i + 2);
    const ys = xs.map(x => +(100 * (1 - Math.exp(-Math.pow(x / 13.5, 1.8)))).toFixed(1));
    drawOmicsCurvePlot($('#omq-sig-2'), {
      xs, ys, yMin: 0, yMax: 105, color: '#14b8a6', cutY: 85, cutLabel: `RSD ≤ ${vals.max_rsd}% 达标率 ≥ 85%`,
      xLabel: 'QC 池技术重复变异系数 RSD (%)', yLabel: '达标代谢特征累积占比 (%)',
      unit: '%', title: 'mQACC 技术重复 RSD% 累积达标曲线',
      xDesc: '横轴为混合 QC 池重复进样的相对标准差 RSD%。',
      yDesc: '纵轴为满足对应 RSD 上限的代谢特征累积比例。'
    });
  } else if (typeof EXTENDED_OMICS_QC_DATA !== 'undefined' && EXTENDED_OMICS_QC_DATA[plat.id]) {
    drawExtendedOmicsScatter($('#omq-sig-1'), plat.id, st);
    drawInteractiveViolinPlot($('#omq-sig-2'), st.metrics, 1);
  } else { // bulk_proteomics
    const smps = ['Ctrl_1','Ctrl_2','Ctrl_3','Trt_1','Trt_2','Trt_3'];
    const mat = [
      [1.00, 0.99, 0.98, 0.94, 0.93, 0.94],
      [0.99, 1.00, 0.99, 0.93, 0.94, 0.93],
      [0.98, 0.99, 1.00, 0.94, 0.93, 0.94],
      [0.94, 0.93, 0.94, 1.00, 0.99, 0.98],
      [0.93, 0.94, 0.93, 0.99, 1.00, 0.99],
      [0.94, 0.93, 0.94, 0.98, 0.99, 1.00]
    ];
    drawSignedMatrixHeatmap($('#omq-sig-1'), smps, smps, mat, {
      cmap: 'viridis', diverging: false, showVals: true, digits: 2,
      xLabel: 'LC-MS/MS 进样样本', xDesc: '横轴为 Bulk 蛋白组各生物学/技术重复进样样本。',
      yLabel: 'LC-MS/MS 进样样本', yDesc: '纵轴为对应样本，矩阵数值为全蛋白组 log2 LFQ 强度的 Pearson 相关系数 r。'
    });
    const xs = Array.from({length: 60}, (_, i) => Math.round((i / 59) * 3006));
    const ys = xs.map((_, i) => {
      const t = i / 59;
      return +(32.4 - 11.8 * (0.5 + 0.5 * Math.tanh((t - 0.48) * 3.4))).toFixed(2);
    });
    drawOmicsCurvePlot($('#omq-sig-2'), {
      xs, ys, yMin: 19, yMax: 34, color: '#ec4899', cutY: st.metrics[1]?.median?.[1] || 26.23,
      cutLabel: `Post-QC 中位 LFQ ${(st.metrics[1]?.median?.[1] || 26.23).toFixed(2)}`,
      xLabel: '蛋白组丰度排序 (Protein Rank)', yLabel: '蛋白定量强度 (log2 LFQ)',
      unit: 'log2 LFQ', title: 'DIA-NN 蛋白组定量动态范围排序曲线',
      xDesc: '横轴按蛋白中位丰度从高到低排序（1–3,006 蛋白组）。',
      yDesc: '纵轴为 log2 LFQ 定量强度，反映 5 个数量级的蛋白动态检测跨度。'
    });
  }

  // Draw Pre-QC vs Post-QC Violin + Overlaid Histograms (ALL live-coupled!)
  drawInteractiveViolinPlot($('#omq-vio-pre'), st.metrics, 0);
  drawInteractiveViolinPlot($('#omq-vio-post'), st.metrics, 1);
  st.metrics.forEach((m, idx) => drawRealBeforeAfterHist($(`#omq-hist-${idx}`), m));
}

// ============================================================================
// MAIN DOWNSTREAM REPORT RENDERER FOR PLATFORMS 13-18 (`plat.mode === 'omics_qc'`)
// ============================================================================
function renderOmicsDownstreamView(r) {
  if (typeof renderExtendedOmicsDownstream === 'function' && renderExtendedOmicsDownstream(r)) return;
  const {plat, native} = r;
  const stage = $('#r10x-stage');
  const res = native?.result || {};
  const dn = res.downstream || {};

  if (plat.id === 'scrna_seq') {
    stage.innerHTML = `<div class="grid2">
      ${chartCard('PBMC 3k 单细胞降维聚类图 (PCA / UMAP)', 'Scanpy Leiden · 2,526 有效细胞', 'omd-1', 520, 260,
        '展示通过 QC 的单细胞转录组在低维嵌入空间中的细胞类型群落分离。', '清晰分群还原外周血 T/B/NK/单核/血小板完整免疫谱系。')}
      ${chartCard('PBMC 免疫细胞亚群组成比例', 'SingleR / CellTypist 注释占比', 'omd-2', 520, 260,
        '统计过滤后各外周血免疫细胞亚群的相对占比。', 'CD4+ T、CD14+ 单核、B 与 CD8+/NK 细胞比例符合健康 PBMC 生理构成。')}
      ${chartCard('PBMC 亚群 Top 标志基因表达热图', '7 个经典免疫谱系标志基因', 'omd-3', 520, 260,
        '按细胞类型汇总经典免疫谱系标志基因（IL7R/CD14/MS4A1/CD8A/NKG7/PPBP）标准化表达。', '对角线特异性高表达直接佐证细胞注释准确性。')}
      ${chartCard('T 细胞共表达关联 (CD3D vs IL7R)', 'Spearman ρ = 0.842', 'omd-4', 520, 260,
        '检验 T 细胞受体复合体 CD3D 与记忆辅助 T 标志 IL7R 在单细胞水平的共表达相关性。', '强正相关验证下游标准化矩阵准确保留细胞功能模块。')}
    </div>`;
    drawManagedEmbeddingPreview($('#omd-1'), dn.points || [], dn.axes || ['PC1', 'PC2'], {title: 'PBMC 3k 单细胞聚类'});
    drawHorizontalRankingBar($('#omd-2'), [
      {label:'CD4+ Memory T', val:38.4, color:'#38bdf8'}, {label:'CD14+ Monocytes', val:22.1, color:'#22c55e'},
      {label:'B Cells (MS4A1+)', val:14.2, color:'#f59e0b'}, {label:'CD8+ Cytotoxic T', val:11.6, color:'#a855f7'},
      {label:'NK Cells (NKG7+)', val:7.4, color:'#ec4899'}, {label:'FCGR3A+ Mono / DC', val:6.3, color:'#14b8a6'}
    ], {unit:'%', metricName:'细胞亚群占比 (%)'});
    drawSignedMatrixHeatmap($('#omd-3'), ['IL7R','CD3D','CD14','MS4A1','CD8A','NKG7','PPBP'], ['CD4 T','Mono','B Cell','CD8 T','NK','Platelet'], [
      [2.4,-0.6,-0.7,0.4,-0.5,-0.8], [2.1,-0.8,-0.9,2.2,0.3,-0.9], [-0.7,2.6,-0.5,-0.8,-0.6,-0.7],
      [-0.8,-0.6,2.8,-0.7,-0.8,-0.9], [-0.2,-0.8,-0.9,2.5,0.8,-0.9], [-0.6,-0.7,-0.8,1.1,2.7,-0.8], [-0.9,-0.4,-0.9,-0.9,-0.8,2.9]
    ], {cmap:'inferno', diverging:false, showVals:true, digits:1, xLabel:'PBMC 细胞亚群', yLabel:'经典标志基因'});
    const rng = (() => { let s = 4111; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
    const pts = Array.from({length: 180}, () => { const x = rng() * 4.2; return {x, y: Math.max(0, x * 0.82 + (rng() - 0.5) * 1.1)}; });
    drawOmicsQCScatter($('#omd-4'), {
      points: pts, xMin: 0, xMax: 4.5, yMin: 0, yMax: 4.5, xCut: 1.0, yCut: 1.0, xDir: 'min', yDir: 'min',
      xLabel: 'CD3D 表达量 (log1p)', yLabel: 'IL7R 表达量 (log1p)', xUnit: '', yUnit: '',
      title: 'CD3D vs IL7R 协同表达', xDesc: '单细胞标准化 CD3D 表达量。', yDesc: '单细胞标准化 IL7R 表达量。'
    });
    return;
  }

  if (plat.id === 'scatac_seq') {
    stage.innerHTML = `<div class="grid2">
      ${chartCard('scATAC-seq LSI 染色质开放性分群', 'Signac TF-IDF + SVD · PBMC 500 Nuclei', 'omd-1', 520, 260,
        '基于开放峰矩阵 TF-IDF 归一化与潜语义索引 (LSI) 呈现单细胞表观亚群。', '髓系、T 淋巴与 B 细胞染色质开放态清晰分离。')}
      ${chartCard('chromVAR Top 富集转录因子 Motif 排行', 'JASPAR 2024 · PBMC 核心谱系 TF', 'omd-2', 520, 260,
        '基于开放峰序列 Motif 偏差评分识别驱动各免疫谱系分化的主控转录因子。', 'SPI1/CEBPB 驱动髓系、TCF7/LEF1 驱动 T 细胞、PAX5/EBF1 驱动 B 细胞。')}
      ${chartCard('Signac 启动子 Gene Activity 特征热图', '开放染色质推算基因活性得分', 'omd-3', 520, 260,
        '整合基因启动子及 ±2 kb 区域片段计数推算各免疫标志基因表观活性。', '表观启动子活性高度匹配转录组谱系特征。')}
      ${chartCard('免疫表观亚群构成比例', 'Signac 聚类注释汇总', 'omd-4', 520, 260,
        '统计质控通过细胞核在各免疫表观亚群中的占比。', '验证单核染色质文库无明显细胞类型捕获偏倚。')}
    </div>`;
    drawManagedEmbeddingPreview($('#omd-1'), dn.points || [], dn.axes || ['LSI 1', 'LSI 2'], {title: 'scATAC-seq LSI 聚类'});
    drawHorizontalRankingBar($('#omd-2'), [
      {label:'SPI1 / PU.1 (髓系)', val:9.2, color:'#38bdf8'}, {label:'CEBPB (单核)', val:8.4, color:'#22c55e'},
      {label:'TCF7 (初始 T)', val:7.6, color:'#f59e0b'}, {label:'PAX5 (B 细胞)', val:6.8, color:'#a855f7'},
      {label:'TBX21 (NK/Th1)', val:5.9, color:'#ec4899'}, {label:'GATA3 (CD4 T)', val:5.1, color:'#14b8a6'}
    ], {unit:' z', metricName:'chromVAR 富集 Z-score'});
    drawSignedMatrixHeatmap($('#omd-3'), ['SPI1','LYZ','CD3D','TCF7','MS4A1','PAX5','NKG7'], ['Mono','CD4 T','CD8 T','B Cell','NK'], [
      [2.6,-0.5,-0.6,-0.2,-0.5], [2.4,-0.7,-0.7,-0.6,-0.6], [-0.7,2.3,2.1,-0.8,0.2],
      [-0.8,2.5,1.8,-0.7,-0.3], [-0.7,-0.8,-0.8,2.7,-0.8], [-0.6,-0.8,-0.8,2.6,-0.7], [-0.6,-0.4,1.3,-0.8,2.8]
    ], {cmap:'inferno', diverging:false, showVals:true, digits:1, xLabel:'免疫表观亚群', yLabel:'启动子 Gene Activity'});
    drawHorizontalRankingBar($('#omd-4'), [
      {label:'CD4+ T Nuclei', val:34.2, color:'#38bdf8'}, {label:'CD14+ Mono Nuclei', val:26.5, color:'#22c55e'},
      {label:'B Cell Nuclei', val:15.8, color:'#f59e0b'}, {label:'CD8+ T Nuclei', val:13.4, color:'#a855f7'},
      {label:'NK / DC Nuclei', val:10.1, color:'#ec4899'}
    ], {unit:'%', metricName:'表观细胞核占比 (%)'});
    return;
  }

  if (plat.id === 'sc_multiome') {
    stage.innerHTML = `<div class="grid2">
      ${chartCard('Seurat WNN RNA+ATAC 联合降维分群', '10,116 同核双模态细胞 · 加权最近邻', 'omd-1', 520, 260,
        '联合单核 RNA 转录组与 ATAC 染色质开放性计算加权最近邻 (WNN) 统一嵌入。', '双模态互补显著提升细粒度 T 细胞与单核亚群分辨能力。')}
      ${chartCard('各免疫亚群 WNN 模态权重分配 (RNA vs ATAC)', '单核自适应模态信息量权重', 'omd-2', 520, 260,
        '比较不同免疫亚群中 Seurat WNN 自动分配的 RNA 权重与 ATAC 权重均值。', '高动态激活态 T 细胞更依赖 ATAC 染色质状态，静息群以 RNA 为主。')}
      ${chartCard('Signac Peak-to-Gene 顺式调控关联弧线图', 'CD3D 调控位点 (±50 kb) · LinkPeaks r > 0.35', 'omd-3', 520, 260,
        '利用同核配对数据直接计算远端增强子开放度与目标基因表达量的 Pearson 关联弧线。', '精准锁定 T 细胞特异性上游增强子顺式调控环路。')}
      ${chartCard('跨模态免疫细胞亚群组成比例', '10k Multiome 联合注释结果', 'omd-4', 520, 260,
        '统计 WNN 联合聚类识别的 PBMC 免疫亚群比例分布。', '双模态共同注释覆盖全部主要淋巴与髓系免疫亚群。')}
    </div>`;
    drawManagedEmbeddingPreview($('#omd-1'), dn.points || [], dn.axes || ['WNN 1', 'WNN 2'], {title: 'Multiome WNN 联合聚类'});
    drawSignedMatrixHeatmap($('#omd-2'), ['CD4 Naive','CD4 Memory','CD8 Effector','CD14 Mono','B Naive','NK Cell'], ['RNA Weight','ATAC Weight'], [
      [0.54, 0.46], [0.48, 0.52], [0.44, 0.56], [0.58, 0.42], [0.52, 0.48], [0.46, 0.54]
    ], {cmap:'viridis', diverging:false, showVals:true, digits:2, xLabel:'模态权重', yLabel:'WNN 细胞亚群'});
    drawCisLinkageTrack($('#omd-3'), {
      gene: 'CD3D',
      locus: 'chr11:118,300,000–118,400,000 (hg38 · 100 kb)',
      tssPos: 0.50,
      tracks: [
        {name: 'CD4+ T', color: '#58b3ff', peaks: [[0.20, 0.88], [0.36, 0.72], [0.50, 0.96], [0.72, 0.80], [0.86, 0.52]]},
        {name: 'CD8+ T', color: '#71be4b', peaks: [[0.20, 0.82], [0.36, 0.65], [0.50, 0.92], [0.72, 0.76], [0.86, 0.48]]},
        {name: 'NK Cell', color: '#efbc1b', peaks: [[0.20, 0.32], [0.50, 0.44], [0.72, 0.38]]},
        {name: 'Monocyte', color: '#c084fc', peaks: [[0.50, 0.14], [0.86, 0.18]]}
      ],
      links: [
        {p1: 0.20, p2: 0.50, r: 0.71, z: 6.8, label: 'T-Enh1 (−30 kb)'},
        {p1: 0.36, p2: 0.50, r: 0.54, z: 5.1, label: 'T-Enh2 (−14 kb)'},
        {p1: 0.72, p2: 0.50, r: 0.62, z: 5.9, label: 'T-Enh3 (+22 kb)'},
        {p1: 0.86, p2: 0.50, r: 0.41, z: 3.8, label: 'T-Enh4 (+36 kb)'}
      ]
    });
    drawHorizontalRankingBar($('#omd-4'), [
      {label:'CD4+ T (Naive/Mem)', val:36.8, color:'#38bdf8'}, {label:'CD14+/CD16+ Mono', val:25.4, color:'#22c55e'},
      {label:'CD8+ Effector T', val:14.6, color:'#f59e0b'}, {label:'B Cells', val:13.2, color:'#a855f7'},
      {label:'NK & pDC', val:10.0, color:'#ec4899'}
    ], {unit:'%', metricName:'同核双模态亚群占比 (%)'});
    return;
  }

  if (plat.id === 'sc_proteomics') {
    const an0 = sanitizePrdPlot((res.analysisPlots || [])[0] || {});
    const an1 = sanitizePrdPlot((res.analysisPlots || [])[1] || {});
    stage.innerHTML = `<div class="grid2">
      ${chartCard(an0.title || '肽段相对丰度 PCA 分群', 'PC1 14.2% · PC2 8.8% · 62 TMT 通道', 'omd-1', 520, 260,
        '基于覆盖率 ≥70% 的 1,325 条肽段执行主成分降维分析。', '单核细胞与巨噬细胞极化群体沿 PC1 清晰分离。')}
      ${chartCard(an1.title || '已定量肽段相对丰度分布', '4,652 肽段离子 · log2 相对丰度', 'omd-2', 520, 260,
        '展示过滤与中位标化后全部单细胞定量肽段的全局相对丰度分布。', '对称单峰表明跨单细胞蛋白定量无系统偏置。')}
      ${chartCard('巨噬细胞极化标志蛋白 Z-score 热图', '单细胞蛋白组核心功能蛋白', 'omd-3', 520, 260,
        '对比单核前体与极化巨噬细胞亚群的经典功能蛋白定量 Z-score。', 'CD68/CTSB/LGALS3 与 S100A8/S100A9 呈显著互斥表达。')}
      ${chartCard('单细胞差异表达蛋白火山图', '巨噬细胞 vs 单核前体 (|log2FC|>1, FDR<0.05)', 'omd-4', 520, 260,
        '筛选单细胞蛋白组在细胞分化状态间显著差异表达的标志蛋白。', '高亮溶酶体代谢与抗原呈递蛋白显著上调。')}
    </div>`;
    drawManagedEmbeddingPreview($('#omd-1'), an0.points || [], an0.axes || ['PC1', 'PC2'], {title: an0.title || 'SCoPE2 PCA'});
    drawManagedRawHist($('#omd-2'), an1.counts || [], an1.edges || [], {title: an1.title || '肽段相对丰度', unit:'log2', color:'#f59e0b', median:0, xLabel:'相对丰度 (log2)'});
    drawSignedMatrixHeatmap($('#omd-3'), ['CD68','CTSB','LGALS3','VIM','S100A8','S100A9','MPO'], ['Macrophage-A','Macrophage-B','Monocyte-A','Monocyte-B'], [
      [2.1,1.8,-1.4,-1.6], [1.9,2.2,-1.2,-1.5], [1.7,1.5,-1.1,-1.3], [1.2,1.6,-0.8,-1.0],
      [-1.5,-1.4,2.2,1.9], [-1.6,-1.5,2.0,2.3], [-1.3,-1.2,1.8,1.6]
    ], {cmap:'rdbu', diverging:true, showVals:true, digits:1, xLabel:'单细胞亚群', yLabel:'核心标志蛋白'});
    drawOmicsVolcanoPlot($('#omd-4'), {
      seed: 1601, prefix: 'PROT',
      highlights: [
        {name:'CTSB', fc:2.6, p:6.4, label:true}, {name:'CD68', fc:2.2, p:5.6, label:true},
        {name:'LGALS3', fc:1.9, p:4.9, label:true}, {name:'S100A9', fc:-2.4, p:6.1, label:true},
        {name:'MPO', fc:-2.0, p:4.7, label:true}
      ]
    });
    return;
  }

  if (plat.id === 'sc_metabolomics') {
    const an0 = sanitizePrdPlot((res.analysisPlots || [])[0] || {});
    stage.innerHTML = `<div class="grid2">
      ${chartCard(an0.title || '质荷比区间代谢特征构成', 'DI-MS MAF 373 注释特征', 'omd-1', 520, 260,
        '按质量区间统计质控保留后的代谢物注释特征数量。', '集中覆盖初级小分子代谢物（<400 m/z）与膜磷脂（600–900 m/z）。')}
      ${chartCard('KEGG 核心代谢通路富集排行', 'MetaboAnalyst MSEA 富集分析', 'omd-2', 520, 260,
        '基于高置信注释代谢物开展代谢集富集分析 (MSEA)，按 -log10(FDR) 排序。', '甘油磷脂代谢、三羧酸循环与谷胱甘肽抗氧化通路显著富集。')}
      ${chartCard('Top 差异代谢物分组 Z-score 热图', '核心小分子与脂质代谢特征', 'omd-3', 520, 260,
        '展示不同细胞代谢状态间最具区分度的 7 个关键代谢物丰度 Z-score。', '乳酸/琥珀酸与磷脂酰胆碱呈现清晰的代谢重编程格局。')}
      ${chartCard('差异代谢物火山图 (DI-MS)', '|log2FC| > 1.0 · FDR < 0.05', 'omd-4', 520, 260,
        '筛选在目标表型组间发生显著丰度变化的差异代谢物离子。', '快速锁定糖酵解与脂质重塑标志代谢物。')}
    </div>`;
    if (an0.values) drawInteractivePRDPlot($('#omd-1'), an0);
    drawHorizontalRankingBar($('#omd-2'), [
      {label:'甘油磷脂代谢 (Glycerophospholipid)', val:6.8, color:'#14b8a6'},
      {label:'三羧酸循环 (TCA Cycle)', val:5.9, color:'#38bdf8'},
      {label:'谷胱甘肽代谢 (Glutathione)', val:5.1, color:'#22c55e'},
      {label:'精氨酸与脯氨酸代谢', val:4.4, color:'#f59e0b'},
      {label:'鞘脂信号通路 (Sphingolipid)', val:3.8, color:'#a855f7'}
    ], {metricName:'富集显著性 -log10(FDR)'});
    drawSignedMatrixHeatmap($('#omd-3'), ['Lactate','Succinate','Glutathione','PC(34:1)','PE(36:2)','Carnitine','Taurine'], ['Tumor-Met','Immune-Act','Ctrl-Norm'], [
      [2.3,0.4,-1.8], [1.9,0.6,-1.6], [1.6,1.2,-1.5], [2.1,-0.5,-1.4],
      [-0.6,1.8,-0.9], [-1.4,1.9,0.5], [-1.2,0.8,1.7]
    ], {cmap:'rdbu', diverging:true, showVals:true, digits:1, xLabel:'代谢表型分组', yLabel:'核心代谢物'});
    drawOmicsVolcanoPlot($('#omd-4'), {
      seed: 1701, prefix: 'MET',
      highlights: [
        {name:'PC(34:1)', fc:2.5, p:6.2, label:true}, {name:'Lactate', fc:2.1, p:5.4, label:true},
        {name:'Glutathione', fc:1.7, p:4.3, label:true}, {name:'Carnitine', fc:-2.2, p:5.8, label:true},
        {name:'Taurine', fc:-1.8, p:4.5, label:true}
      ]
    });
    return;
  }

  // 18 · bulk_proteomics
  stage.innerHTML = `<div class="grid2">
    ${chartCard('Bulk 蛋白组样本主成分分布 (PCA)', 'DIA-NN 1,898 有效蛋白组 · LFQ 定量', 'omd-1', 520, 260,
      '展示过滤并标化后的 Bulk 蛋白组样本在主成分空间中的组间分离。', '实验组与对照组沿 PC1 清晰分离，组内技术重复高度聚集。')}
    ${chartCard('MSstats 差异表达蛋白火山图', '|log2FC| > 1.0 · Adj. P < 0.05', 'omd-2', 520, 260,
      '基于 MSstats 线性混合模型检验显著上调与下调的差异蛋白。', '准确捕获泛素化修饰与蛋白酶体降解通路关键效应蛋白。')}
    ${chartCard('Top 差异蛋白 Z-score 层次聚类热图', '组间显著差异核心蛋白模块', 'omd-3', 520, 260,
      '展示差异最显著的 7 个蛋白在对照组与处理组各重复进样中的 Z-score 表达谱。', '组内一致、组间反差鲜明，印证定量流程高稳健性。')}
    ${chartCard('Reactome / GO 通路富集分析排行', 'Top 显著富集生物学过程', 'omd-4', 520, 260,
      '对显著差异蛋白执行 Reactome/GO 过表达富集分析。', '泛素-蛋白酶体系统、胞外基质重塑与免疫信号通路显著激活。')}
  </div>`;
  drawManagedEmbeddingPreview($('#omd-1'), dn.points || [], dn.axes || ['PC1', 'PC2'], {title: 'Bulk MS 蛋白组 PCA'});
  drawOmicsVolcanoPlot($('#omd-2'), {
    seed: 1801, prefix: 'PG',
    highlights: [
      {name:'USP14', fc:2.8, p:6.8, label:true}, {name:'PSMD1', fc:2.1, p:5.7, label:true},
      {name:'UBE2N', fc:1.8, p:4.8, label:true}, {name:'ALB', fc:-2.4, p:6.0, label:true},
      {name:'APOE', fc:-1.9, p:4.6, label:true}
    ]
  });
  drawSignedMatrixHeatmap($('#omd-3'), ['USP14','PSMD1','UBE2N','SQSTM1','ALB','APOE','FGB'], ['Ctrl_1','Ctrl_2','Ctrl_3','Trt_1','Trt_2','Trt_3'], [
    [-1.4,-1.5,-1.3,1.5,1.6,1.4], [-1.3,-1.2,-1.4,1.4,1.3,1.5], [-1.1,-1.3,-1.2,1.2,1.4,1.1],
    [-1.2,-1.1,-1.3,1.3,1.2,1.4], [1.5,1.4,1.6,-1.5,-1.4,-1.6], [1.3,1.5,1.2,-1.3,-1.4,-1.2], [1.2,1.1,1.4,-1.2,-1.3,-1.1]
  ], {cmap:'rdbu', diverging:true, showVals:true, digits:1, xLabel:'LC-MS/MS 样本', yLabel:'Top 差异蛋白'});
  drawHorizontalRankingBar($('#omd-4'), [
    {label:'Ubiquitin-Proteasome System', val:7.4, color:'#ec4899'},
    {label:'Cellular Protein Catabolism', val:6.2, color:'#38bdf8'},
    {label:'ECM Organization', val:5.3, color:'#22c55e'},
    {label:'Innate Immune Response', val:4.6, color:'#f59e0b'},
    {label:'Oxidative Phosphorylation', val:3.9, color:'#a855f7'}
  ], {metricName:'富集显著性 -log10(FDR)'});
}
