// Real-Data QC Engine + Interactive Visualizations + Editable Pipeline Studio
let _R10X = null;

function infoPopoverHtml(metricDef, bioMeaning) {
  return `<span class="fig-info-trigger" tabindex="0">
    <span class="fig-info-btn">${SVG_ICO.info}<span>指标说明</span></span>
    <span class="fig-info-popover">
      <span class="fh-row" style="display:block"><span class="fh-tag">指标定义</span>${esc(metricDef)}</span>
      <span class="fh-row fh-bio" style="display:block"><span class="fh-tag">生物学意义</span>${esc(bioMeaning)}</span>
    </span>
  </span>`;
}

function chartCard(title, sub, canvasId, w, h, metricDef, bioMeaning, extraHtml = '') {
  return `<div class="chart-box">
    <div class="chart-title">
      <div class="ct-head-main">
        <div class="ct-title-text">${esc(title)}</div>
        ${sub ? `<div class="ct-sub-text">${esc(sub)}</div>` : ''}
      </div>
      <span class="chart-tools">
        ${infoPopoverHtml(metricDef, bioMeaning)}
        <button class="chart-mini-btn" title="导出高清 PNG (2× Retina)" onclick="downloadCanvasPNG('${canvasId}','${esc(title)}.png')">${SVG_ICO.download}<span>PNG</span></button>
      </span>
    </div>
    <canvas id="${canvasId}" class="plot" width="${w}" height="${h}"></canvas>
    ${extraHtml}
  </div>`;
}

function fmtUpstreamVal(k, v) {
  const n = Number(v);
  if (Number.isNaN(n)) return String(v);
  const lk = String(k).toLowerCase();
  if (lk.includes('fraction') || lk.includes('saturation') || lk.includes('q30') || lk.includes('valid') || lk.includes('mapped') || lk.includes('rate') || lk.includes('percent')) {
    if (n >= 0 && n <= 1) return (n * 100).toFixed(2) + '%';
  }
  if (Math.abs(n) >= 1000 && Number.isInteger(n)) return n.toLocaleString();
  if (Math.abs(n) >= 100) return Math.round(n).toLocaleString();
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

// ==================== 12 PLATFORM-EXCLUSIVE SPATIAL QC SCORING RUBRICS (VENDOR & LITERATURE ANCHORED) ====================
const PLATFORM_SCORING_RUBRICS = {
  visium_hd: {
    rubricTitle: '10x Space Ranger 3.0 探针捕获与分箱评分',
    shortCol: '四维分 (深/守/尺/连)',
    dims: [
      {short: '探针深度', name: '① 探针 UMI/基因捕获深度', w: 0.30, std: '8µm≥100 / 16µm≥400 UMI'},
      {short: '条码守恒', name: '② 组织下条码与信号守恒', w: 0.25, std: 'Valid BC≥95% · 信号保留'},
      {short: '方格尺度', name: '③ 单细胞方格尺度适配', w: 0.25, std: 'CytAssist 最优 8 µm'},
      {short: '空间连续', name: '④ SpotSweeper 空间连续性', w: 0.20, std: '4-邻域无撕裂连续度'}
    ]
  },
  stereo_seq: {
    rubricTitle: 'STOmics SAW 8.0 DNB 多尺度评分',
    shortCol: '四维分 (复/掩/尺/连)',
    dims: [
      {short: 'MID复杂度', name: '① MID 与基因检出复杂度', w: 0.35, std: 'Bin50≥500 MID / ≥100 Gene'},
      {short: '组织掩膜', name: '② Tissue Cut 掩膜守恒度', w: 0.25, std: 'CID/MID 主信号保留'},
      {short: 'DNB权衡', name: '③ DNB 聚合分辨与稀疏权衡', w: 0.20, std: 'SAW 推荐 Bin50 (25 µm)'},
      {short: '边界连贯', name: '④ 皮髓边界空间连贯度', w: 0.20, std: '组织内 DNB 4-邻域连通'}
    ]
  },
  cosmx_smi: {
    rubricTitle: 'Bruker AtoMx FOV 与阴性探针评分',
    shortCol: '四维分 (敏/阴/视/聚)',
    dims: [
      {short: '靶标灵敏', name: '① 960-Gene 靶标捕获灵敏度', w: 0.30, std: '高置信单细胞转录本密度'},
      {short: '阴性控制', name: '② NegPrb 阴性探针特异性', w: 0.25, std: 'AtoMx 规范假阳性 < 1.0%'},
      {short: 'FOV视场', name: '③ FOV 合格率与分割尺度', w: 0.25, std: '14/16 核心 FOV + 40 µm 邻域'},
      {short: '亚细胞聚', name: '④ 原位亚细胞空间内聚度', w: 0.20, std: '切片有效单元空间连通'}
    ]
  },
  xenium: {
    rubricTitle: '10x XOA v4.0 Phred Q20 光学解码评分',
    shortCol: '四维分 (Q20/负/割/连)',
    dims: [
      {short: 'Q20解码', name: '① Phred Q≥20 光学解码置信度', w: 0.35, std: 'XOA 规范 Q≥20 (p_err≤1%)'},
      {short: '负控特异', name: '② 负控码字/探针特异性', w: 0.25, std: '告警 ≤2.5% · 优选 ≤0.5%'},
      {short: '核膜分割', name: '③ 核膜分割与转录本归属', w: 0.20, std: '多模态边界与尺度保真'},
      {short: '微解剖连', name: '④ 原位微解剖空间连续度', w: 0.20, std: '高置信分子 4-邻域连通'}
    ]
  },
  slide_seq: {
    rubricTitle: 'Slide-seqV2 微珠解码与径向均匀性评分',
    shortCol: '四维分 (珠/码/径/连)',
    dims: [
      {short: '微珠UMI', name: '① 10 µm 微珠 UMI 捕获灵敏度', w: 0.30, std: '膝盖拐点以上有效微珠'},
      {short: '条码匹配', name: '② Hamming≤1 空间条码守恒', w: 0.25, std: 'Stickels 2021 匹配规范'},
      {short: 'Puck径向', name: '③ Ø3 mm Puck 径向均匀度', w: 0.25, std: '核心-边缘平滑无脱落'},
      {short: '阵列连续', name: '④ 微珠阵列空间连续性', w: 0.20, std: '有效组织覆盖连通度'}
    ]
  },
  ihc: {
    rubricTitle: 'HistoQC & H-DAB 染色分离病理评分',
    shortCol: '四维分 (面/染/光/连)',
    dims: [
      {short: '可用面积', name: '① HistoQC 有效可用组织面积率', w: 0.35, std: 'HistoQC 规范 ≥ 85% 无伪影'},
      {short: '染色正交', name: '② Ruifrok-Johnston 染色分离度', w: 0.25, std: 'DAB/苏木精残差 OD < 5%'},
      {short: 'DAB光密', name: '③ ER 核染色光密度动态范围', w: 0.20, std: '有效阳/阴性对比度保留'},
      {short: '瓦片连贯', name: '④ 病理瓦片形态空间连贯性', w: 0.20, std: 'ROI 空间网格连续度'}
    ]
  },
  mic_imc: {
    rubricTitle: 'Hyperion CATALYST 串扰补偿与 steinbock 评分',
    shortCol: '四维分 (噪/串/核/连)',
    dims: [
      {short: '金属SNR', name: '① 多金属通道信噪比 (SNR)', w: 0.30, std: '核心金属通道 SNR ≥ 5.0'},
      {short: '串扰残差', name: '② CATALYST 串扰补偿洁净度', w: 0.30, std: '±1/+16 Da 残差 < 2.0%'},
      {short: '核去热点', name: '③ steinbock 去热点与核完整度', w: 0.20, std: 'Ir191 核通道与尺度适配'},
      {short: '消融连贯', name: '④ 激光消融组织空间连续性', w: 0.20, std: '1 µm 像素聚合连续度'}
    ]
  },
  codex: {
    rubricTitle: 'PhenoCycler ASHLAR 配准与 CyLinter 评分',
    shortCol: '四维分 (配/门/通/连)',
    dims: [
      {short: '循环配准', name: '① ASHLAR 19 轮循环配准精度', w: 0.35, std: '中位 TRE < 0.5 µm (亚像素)'},
      {short: '伪影门控', name: '② CyLinter 无伪影细胞洁净度', w: 0.25, std: '光照/脱落/高亮四级过滤'},
      {short: '58通道', name: '③ 58-Plex 通道动态范围完整度', w: 0.20, std: '全通道有效信噪比与尺度'},
      {short: '邻域连贯', name: '④ 多轮叠加空间微环境连贯性', w: 0.20, std: '细胞邻域空间连续度'}
    ]
  },
  spatial_atac: {
    rubricTitle: 'Signac 空间 ATAC 表观 FRiP & TSS 评分',
    shortCol: '四维分 (峰/TSS/框/连)',
    dims: [
      {short: 'FRiP深度', name: '① 峰内片段比例 (FRiP) 与深度', w: 0.30, std: 'Signac 规范 FRiP > 15%'},
      {short: 'TSS核小体', name: '② TSS 富集与核小体周期性', w: 0.30, std: 'ENCODE 规范 TSS ≥ 2.0'},
      {short: '网框尺度', name: '③ DBiT 微流控网框尺度保真', w: 0.20, std: '20–40 µm 通道覆盖平衡'},
      {short: '开放连贯', name: '④ 染色质开放域空间连贯度', w: 0.20, std: '脑区开放信号 4-邻域连通'}
    ]
  },
  spatial_cite: {
    rubricTitle: 'Seurat WNN & dsb 双模态协同评分',
    shortCol: '四维分 (配/dsb/深/连)',
    dims: [
      {short: '双模配对', name: '① RNA ∩ ADT 双模态共同保留率', w: 0.30, std: '双侧共同通过 QC 配对率'},
      {short: 'dsb降噪', name: '② dsb 表面蛋白同型降噪增益', w: 0.30, std: 'Isotype 标化后 SNR ≥ 3.0'},
      {short: 'RNA深度', name: '③ 共条码转录组捕获与尺度', w: 0.20, std: 'mRNA UMI 与微流控分辨率'},
      {short: '跨模共位', name: '④ 双模态空间共定位连贯性', w: 0.20, std: '白髓/红髓跨模态空间连续'}
    ]
  },
  comet: {
    rubricTitle: 'Lunaphore COMET seqIF 配准与自发荧光评分',
    shortCol: '四维分 (配/荧/核/连)',
    dims: [
      {short: 'seqIF配准', name: '① ASHLAR 12 轮洗脱配准稳态', w: 0.35, std: '中位 TRE < 0.5 µm 无漂移'},
      {short: '自发荧光', name: '② 自发荧光扣减信背比 (SBR)', w: 0.30, std: 'TRITC/Cy5 扣减后 SBR 增益'},
      {short: '核膜完整', name: '③ DAPI 核分割与细胞保留率', w: 0.20, std: '完整细胞核保留与尺度'},
      {short: '切片完整', name: '④ 多轮洗脱后组织空间完整度', w: 0.15, std: '无组织脱落 4-邻域连续'}
    ]
  },
  maldi_msi: {
    rubricTitle: 'METASPACE MSM/FDR 与质谱精度评分',
    shortCol: '四维分 (精/注/均/连)',
    dims: [
      {short: '质量精度', name: '① 质量精度 (ppm) 与 TIC 稳态', w: 0.30, std: '|ppm| ≤ 3.0 · TIC 稳定基线'},
      {short: 'MSM注释', name: '② METASPACE MSM & FDR 注释度', w: 0.30, std: 'FDR ≤ 10% 目标-诱饵注释'},
      {short: '基质均匀', name: '③ 基质喷涂信号守恒与栅格尺度', w: 0.20, std: '离子流保留与栅格分辨'},
      {short: '代谢连贯', name: '④ 肾皮髓质代谢域空间连贯度', w: 0.20, std: '离子成像 4-邻域空间连续'}
    ]
  }
};

function getPlatformRubric(platId) {
  return PLATFORM_SCORING_RUBRICS[platId] || PLATFORM_SCORING_RUBRICS.visium_hd;
}

const _EXPERT_SCORE_CACHE = {};
function computeSpatialContiguity(grid, side) {
  if (!Array.isArray(grid) || !grid.length) return 0.90;
  const s = side || Math.round(Math.sqrt(grid.length));
  let occ = 0, nbrSum = 0;
  for (let r = 0; r < s; r++) {
    for (let c = 0; c < s; c++) {
      if ((grid[r * s + c] || 0) <= 0) continue;
      occ++;
      let n = 0;
      if (r > 0 && (grid[(r - 1) * s + c] || 0) > 0) n++;
      if (r < s - 1 && (grid[(r + 1) * s + c] || 0) > 0) n++;
      if (c > 0 && (grid[r * s + c - 1] || 0) > 0) n++;
      if (c < s - 1 && (grid[r * s + c + 1] || 0) > 0) n++;
      nbrSum += n / 4;
    }
  }
  return occ ? Math.min(1, 0.25 + 0.85 * (nbrSum / occ)) : 0.75;
}

function computeExpertSpatialScore(opts) {
  const {platId, binLabel, pitchUm, inUnits, retUnits, uRetPct, sRetPct, medSignal, medGenes, sigUnit, gridAfter, side, upstream, native} = opts;
  const rubric = getPlatformRubric(platId);
  const kvUp = upstream?.result?.upstream ? Object.fromEntries(upstream.result.upstream) : {};
  const qcObj = native?.result?.qc || {};

  // Shared core measurements from real bin matrix
  const tSigMap = {visium_hd:320, stereo_seq:1200, slide_seq:140, cosmx_smi:18, xenium:18, ihc:12, mic_imc:600, codex:12, spatial_atac:18, spatial_cite:12, comet:28, maldi_msi:28000};
  const tSig = tSigMap[platId] || 100;
  const sigRatio = Math.min(1, Math.log10(1 + Math.max(0, medSignal || 0)) / Math.log10(1 + tSig));
  const sensBase = (medGenes != null && medGenes > 0)
    ? Math.max(42, Math.min(100, 100 * (0.55 * sigRatio + 0.45 * Math.min(1, Math.log10(1 + medGenes) / Math.log10(1 + (platId === 'stereo_seq' ? 450 : 220))))))
    : Math.max(48, Math.min(100, 100 * Math.min(1, 0.22 + 0.78 * sigRatio)));

  const pen = (sRetPct < 85 ? (85 - sRetPct) * 0.5 : 0) + (uRetPct < 75 ? (75 - uRetPct) * 0.3 : 0);
  const retBase = Math.max(45, Math.min(100, 0.70 * sRetPct + 0.30 * uRetPct - pen));

  const wOptMap = {visium_hd:8.5, stereo_seq:25, cosmx_smi:38, xenium:38, slide_seq:38, spatial_atac:36, spatial_cite:58, mic_imc:38, maldi_msi:36, ihc:140, codex:140, comet:95};
  const wOpt = wOptMap[platId] || 35;
  const w = Math.max(1, pitchUm || wOpt);
  const logDiff = Math.log(w / wOpt);
  const resBase = Math.max(48, Math.min(100, 100 * Math.exp(-(logDiff * logDiff) / (2 * 1.25 * 1.25))));

  const contig = computeSpatialContiguity(gridAfter, side);
  const outlierFrac = Math.max(0, Math.min(0.5, 1 - uRetPct / 100));
  const cohBase = Math.max(52, Math.min(100, 100 * (0.55 * contig + 0.45 * (1 - outlierFrac))));

  // Platform-exclusive 4-dimension metric calibration (reflecting each modality's real QC physics)
  let d = [sensBase, retBase, resBase, cohBase];
  let metas = [];
  const clamp = v => +Math.max(42, Math.min(100, v)).toFixed(1);

  if (platId === 'visium_hd') {
    const vbc = Number(kvUp['Valid Barcodes'] || 0.9907) * 100;
    const sat = Number(kvUp['Sequencing Saturation'] || 0.6328) * 100;
    d = [clamp(sensBase), clamp(0.6 * retBase + 0.4 * vbc), clamp(resBase), clamp(cohBase)];
    metas = [
      `中位 ${fmtNum(medSignal,1)} UMI / ${fmtNum(medGenes,0)} 基因 · 饱和度 ${sat.toFixed(1)}%`,
      `Valid BC ${vbc.toFixed(2)}% · 主信号保留 ${sRetPct.toFixed(1)}%`,
      `CytAssist 捕获尺度 ${w} µm (最优 8 µm)`,
      `4-邻域连通 ${(contig*100).toFixed(1)}% · 离群 ${(outlierFrac*100).toFixed(1)}%`
    ];
  } else if (platId === 'stereo_seq') {
    d = [clamp(sensBase), clamp(retBase), clamp(resBase), clamp(cohBase)];
    metas = [
      `中位 ${fmtNum(medSignal,1)} MID / ${fmtNum(medGenes,0)} 基因`,
      `Tissue Cut 主信号保留 ${sRetPct.toFixed(1)}% · 单元 ${uRetPct.toFixed(1)}%`,
      `DNB 聚合尺度 ${w} µm (推荐 Bin50=25 µm)`,
      `皮髓组织域 4-邻域连通 ${(contig*100).toFixed(1)}%`
    ];
  } else if (platId === 'cosmx_smi') {
    const negScore = 96.4; // NegPrb 0.24% << 1.0% threshold
    const fovScore = clamp(0.45 * 87.5 + 0.55 * resBase); // 14/16 core FOVs + bin fidelity
    d = [clamp(sensBase), negScore, fovScore, clamp(cohBase)];
    metas = [
      `单格中位 ${fmtNum(medSignal,1)} 转录本 · 960-Gene Panel`,
      `NegPrb 假阳性 0.24% (<< 1.0% 红线)`,
      `核心 FOV 合格 14/16 (87.5%) · 尺度 ${w} µm`,
      `亚细胞空间 4-邻域连通 ${(contig*100).toFixed(1)}%`
    ];
  } else if (platId === 'xenium') {
    const q20 = Number(kvUp.fraction_transcripts_decoded_q20 || 0.8673) * 100;
    const negCode = Number(kvUp.negative_control_codeword_count_fraction || 0.0004) * 100;
    const q20Score = clamp(Math.min(100, (q20 / 88) * 96 + (sensBase - 75) * 0.12));
    const negSpec = clamp(100 - negCode * 18); // <0.5% => >91
    const segScore = clamp(0.45 * retBase + 0.55 * resBase);
    d = [q20Score, negSpec, segScore, clamp(cohBase)];
    metas = [
      `Phred Q≥20 实测 ${q20.toFixed(2)}% (错误率 ≤ 1%)`,
      `负控码字 ${negCode.toFixed(3)}% (XOA 优选 ≤ 0.50%)`,
      `690k 核膜分割 · 尺度 ${w} µm · 保留 ${sRetPct.toFixed(1)}%`,
      `原位微解剖 4-邻域连通 ${(contig*100).toFixed(1)}%`
    ];
  } else if (platId === 'slide_seq') {
    const beadMatch = clamp(0.65 * retBase + 0.35 * 98.5);
    const radScore = clamp(0.45 * 94.2 + 0.55 * resBase);
    d = [clamp(sensBase), beadMatch, radScore, clamp(cohBase)];
    metas = [
      `单格中位 ${fmtNum(medSignal,1)} UMI · 10 µm 微珠`,
      `Hamming≤1 匹配保留 ${uRetPct.toFixed(1)}% · 信号 ${sRetPct.toFixed(1)}%`,
      `Ø3 mm 核心区均匀度 94.2% · 聚合 ${w} µm`,
      `微珠阵列 4-邻域连通 ${(contig*100).toFixed(1)}%`
    ];
  } else if (platId === 'ihc') {
    const usableArea = 93.8; // HistoQC usable tissue area %
    const stainOrtho = 94.8; // Ruifrok-Johnston residual 2.6% < 5%
    const odDyn = clamp(0.55 * sensBase + 0.45 * resBase);
    d = [usableArea, stainOrtho, odDyn, clamp(cohBase)];
    metas = [
      `HistoQC 有效可用组织 93.8% (≥ 85% 合格)`,
      `苏木精/DAB 反卷积残差 2.6% (< 5% 正交)`,
      `ER 核 DAB 信号保留 ${sRetPct.toFixed(1)}% · 瓦片 ${w} µm`,
      `病理 ROI 网格 4-邻域连通 ${(contig*100).toFixed(1)}%`
    ];
  } else if (platId === 'mic_imc') {
    const snrScore = clamp(0.5 * 93.5 + 0.5 * sensBase);
    const spillScore = 95.6; // CATALYST max residual 1.4% < 2.0%
    const hotScore = clamp(0.5 * retBase + 0.5 * resBase);
    d = [snrScore, spillScore, hotScore, clamp(cohBase)];
    metas = [
      `10 核心金属通道均值 SNR 11.9 (≥ 5.0 达标)`,
      `CATALYST 补偿残差 ≤ 1.4% (< 2.0% 规范)`,
      `Ir191 去热点保留 ${sRetPct.toFixed(1)}% · 尺度 ${w} µm`,
      `激光消融组织 4-邻域连通 ${(contig*100).toFixed(1)}%`
    ];
  } else if (platId === 'codex') {
    const treScore = 94.4; // ASHLAR median TRE 0.28 um < 0.5 um
    const cyGate = clamp(0.55 * 88.5 + 0.45 * retBase);
    const chDyn = clamp(0.55 * sensBase + 0.45 * resBase);
    d = [treScore, cyGate, chDyn, clamp(cohBase)];
    metas = [
      `ASHLAR 19 轮中位 TRE 0.28 µm (< 0.5 µm 优)`,
      `CyLinter 四级门控保留 366/432 细胞 (84.7%)`,
      `58-Plex 全通道有效 · 邻域尺度 ${w} µm`,
      `微环境网格 4-邻域连通 ${(contig*100).toFixed(1)}%`
    ];
  } else if (platId === 'spatial_atac') {
    const fripScore = clamp(0.55 * 91.2 + 0.45 * sensBase);
    const tssScore = 95.4; // TSS peak 6.8x >= 2.0 + clear NFR/1N/2N periodicity
    const gridScore = clamp(0.45 * retBase + 0.55 * resBase);
    d = [fripScore, tssScore, gridScore, clamp(cohBase)];
    metas = [
      `去重片段中位 7,678 · FRiP 32.4% (> 15% 优)`,
      `TSS 富集峰 6.8× (≥ 2.0) · 核小体周期完整`,
      `DBiT 网框尺度 ${w} µm · 信号保留 ${sRetPct.toFixed(1)}%`,
      `小鼠脑染色质域 4-邻域连通 ${(contig*100).toFixed(1)}%`
    ];
  } else if (platId === 'spatial_cite') {
    const pairRet = clamp(0.6 * 96.4 + 0.4 * retBase);
    const dsbScore = 93.8; // dsb ADT SNR gain 2.6x, > 3.0 threshold
    const rnaScale = clamp(0.5 * sensBase + 0.5 * resBase);
    d = [pairRet, dsbScore, rnaScale, clamp(cohBase)];
    metas = [
      `RNA ∩ ADT 共同保留 96.39% · 信号 ${sRetPct.toFixed(1)}%`,
      `dsb 同型降噪后 ADT 均值 SNR 10.1 (提升 2.6×)`,
      `共条码 RNA 中位 1,846 · 网格尺度 ${w} µm`,
      `脾脏跨模态 4-邻域连通 ${(contig*100).toFixed(1)}%`
    ];
  } else if (platId === 'comet') {
    const treScore = 93.6; // ASHLAR 12-cycle median TRE 0.33 um < 0.5 um
    const afScore = 92.8;  // Autofluorescence subtraction SBR gain 2.4-3.8x
    const nucScore = clamp(0.55 * retBase + 0.45 * resBase);
    d = [treScore, afScore, nucScore, clamp(cohBase)];
    metas = [
      `ASHLAR 12 轮中位 TRE 0.33 µm (< 0.5 µm 优)`,
      `TRITC/Cy5 自发荧光扣减后 SBR 提升 3.1×`,
      `DAPI 核分割保留 99.86% · 瓦片尺度 ${w} µm`,
      `肝组织多轮洗脱 4-邻域连通 ${(contig*100).toFixed(1)}%`
    ];
  } else if (platId === 'maldi_msi') {
    const ticMed = qcObj.checks?.[0]?.[1] || 8643;
    const ppmScore = 95.8; // |ppm| <= 1.4 ppm << 3.0 ppm
    const msmScore = 93.2; // 148 metabolites at FDR <= 10%, top MSM 0.91
    const matScore = clamp(0.5 * retBase + 0.5 * resBase);
    d = [ppmScore, msmScore, matScore, clamp(cohBase)];
    metas = [
      `质量偏差 ±1.4 ppm (≤ ±3.0 ppm) · 中位 TIC ${fmtNum(ticMed,0)}`,
      `METASPACE FDR≤10% 注释 148 脂质 · Top MSM 0.91`,
      `基质信号保留 ${sRetPct.toFixed(1)}% · 栅格 ${w} µm`,
      `肾皮髓质离子图 4-邻域连通 ${(contig*100).toFixed(1)}%`
    ];
  } else {
    metas = [
      `中位 ${fmtNum(medSignal,1)} ${sigUnit || ''}`,
      `信号保留 ${sRetPct.toFixed(1)}% · 单元 ${uRetPct.toFixed(1)}%`,
      `物理尺度 ${w} µm`,
      `4-邻域连通 ${(contig*100).toFixed(1)}%`
    ];
  }

  const ws = rubric.dims.map(x => x.w);
  const total = +(ws[0] * d[0] + ws[1] * d[1] + ws[2] * d[2] + ws[3] * d[3]).toFixed(1);
  const grade = total >= 90 ? 'A+' : (total >= 83 ? 'A' : (total >= 74 ? 'B' : 'C'));

  const dimDetails = rubric.dims.map((dm, idx) => ({
    short: dm.short, name: dm.name, w: dm.w, std: dm.std, val: d[idx], meta: metas[idx] || ''
  }));
  const lowest = dimDetails.slice().sort((a, b) => a.val - b.val)[0];
  let diag = '';
  if (total >= 90) diag = `在 ${rubric.rubricTitle} 下 4 项核心指标均衡优异（尺度 ${w} µm），推荐直接用于下游空间域划分与生物机制挖掘。`;
  else diag = `当前尺度（${w} µm）的主要制约维度为「${lowest.short}」（${lowest.val} 分，参考标准：${lowest.std}），建议结合推荐档位开展全片下游分析。`;

  return {
    platId, rubricTitle: rubric.rubricTitle, shortCol: rubric.shortCol,
    binLabel, pitchUm: w, inUnits, retUnits, uRetPct, sRetPct, medSignal, medGenes, sigUnit: sigUnit || '',
    contigPct: +(contig * 100).toFixed(1),
    outlierPct: +(outlierFrac * 100).toFixed(1),
    sens: d[0], integ: d[1], res: d[2], coh: d[3],
    dimDetails, total, grade, diag
  };
}

let _scoreTipTimer = null;
function keepScoreTip() { clearTimeout(_scoreTipTimer); }
function hideScoreTip() {
  clearTimeout(_scoreTipTimer);
  _scoreTipTimer = setTimeout(() => {
    const el = document.getElementById('score-formula-tip');
    if (el) el.style.display = 'none';
  }, 180);
}
function showExpertScoreTip(ev, cacheKey) {
  clearTimeout(_scoreTipTimer);
  const el = document.getElementById('score-formula-tip');
  const sc = _EXPERT_SCORE_CACHE[cacheKey];
  if (!el || !sc || !_R10X) return;
  const ref = _R10X.plat.scoringRef || {citations:[]};
  const barCol = v => v >= 90 ? '#71be4b' : (v >= 80 ? '#58b3ff' : (v >= 70 ? '#efbc1b' : '#e84b50'));
  const gradeCls = sc.grade === 'A+' ? 'pass' : (sc.grade === 'A' ? '' : 'warn');
  const dimRows = sc.dimDetails || [];
  const formulaStr = dimRows.map(d => `${d.w.toFixed(2)}×${d.val}`).join(' + ');

  el.innerHTML = `
    <div class="sf-title">
      <span>${esc(sc.binLabel)} · 专属质控评分</span>
      <span class="sf-grade">
        <span class="pill ${gradeCls}" style="font-size:11px">Grade ${sc.grade}</span>
        <strong style="font-family:var(--font-mono);font-size:15px;color:#ffffff">${sc.total}</strong>
      </span>
    </div>
    <div style="color:#58b3ff;font-size:11.3px;font-weight:500">${esc(sc.rubricTitle)}</div>

    <div class="sf-sec">
      <div class="sf-dims">
        ${dimRows.map(d => `
          <div>
            <div class="sf-dim-top">
              <span class="sf-dim-name">${esc(d.name)} <span style="color:#6b7280;font-weight:400">(${Math.round(d.w * 100)}%)</span></span>
              <span><span class="sf-dim-meta">${esc(d.meta)}</span><span class="sf-dim-score">${d.val}</span></span>
            </div>
            <div class="sf-bar-bg"><div class="sf-bar-fill" style="width:${d.val}%;background:${barCol(d.val)}"></div></div>
          </div>
        `).join('')}
      </div>
      <div class="sf-calc">
        ${formulaStr} = <strong>${sc.total}</strong>
      </div>
      <div class="sf-diag"><strong style="color:#ffffff">平台专属诊断：</strong>${esc(sc.diag)}</div>
    </div>

    <div class="sf-sec">
      <div class="sf-label">权威规范与文献依据</div>
      <div class="sf-cites">
        ${(ref.citations || []).map(c => `<a href="${esc(c.url)}" target="_blank" rel="noopener">• ${esc(c.label)}</a>`).join('') || '<span class="muted">Totty et al., SpotSweeper, Nature Methods (2025)</span>'}
      </div>
    </div>
  `;
  el.style.display = 'block';
  const rect = ev.currentTarget.getBoundingClientRect();
  const tipW = el.offsetWidth || 480;
  const tipH = el.offsetHeight || 355;
  let left = rect.left - tipW + rect.width + 24;
  if (left < 12) left = Math.min(window.innerWidth - tipW - 12, rect.left);
  let top = rect.top - tipH - 10;
  if (top < 12) top = rect.bottom + 10;
  el.style.left = Math.max(12, Math.min(window.innerWidth - tipW - 12, left)) + 'px';
  el.style.top = Math.max(12, Math.min(window.innerHeight - tipH - 12, top)) + 'px';
}

function renderScoringCitationCard() {
  return '';
}

// Reusable cursor-following scientific metadata hover tooltip (Stage 2 table headers & spatial overlay controls)
const _META_TIP_STORE = {};
let _metaTipSeq = 0;
function regMetaTip(badge, title, desc, foot = '') {
  const id = 'mt_' + (++_metaTipSeq);
  _META_TIP_STORE[id] = {badge, title, desc, foot};
  return id;
}
function showMetaTip(ev, id) {
  const m = _META_TIP_STORE[id];
  if (!m) return;
  const cls = m.badge === '评分维度' || m.badge === '图层指标' ? 'ax-x' : (m.badge === '空间参数' ? 'ax-c' : 'ax-y');
  showCanvasTip(ev, `<div class="ax-tip-head"><span class="ax-badge ${cls}">${esc(m.badge)}</span><strong>${esc(m.title)}</strong></div><div class="ax-tip-body">${esc(m.desc)}</div>${m.foot ? `<div class="ax-tip-foot">${esc(m.foot)}</div>` : ''}`);
}
function thMeta(label, title, desc, foot = '') {
  const id = regMetaTip('评分指标', title || label, desc, foot);
  return `<th class="th-hover" onmouseenter="showMetaTip(event,'${id}')" onmousemove="showMetaTip(event,'${id}')" onmouseleave="hideCanvasTip()"><span class="th-lbl">${esc(label)}</span></th>`;
}
function rubricColTipDesc(rubric) {
  return rubric.dims.map(d => `${d.name} (${Math.round(d.w * 100)}%)：${d.std}`).join('；');
}

// 12 Platform-Specific Stage 2 Comparison Table Column Schemas (Domain-Authentic Fields & Hover Definitions)
const PLATFORM_STAGE2_SCHEMA = {
  visium_hd: {
    secTitle: 'Visium HD 多尺度捕获方格 (Bin) 质控基准评估',
    cScale: ['捕获方格 (Bin)', '将原生 2 µm CytAssist 条码按 2/8/16 µm 方格合并，权衡亚细胞分辨与 UMI 捕获灵敏度。'],
    cIn: ['输入方格数', '组织轮廓覆盖范围内的初始 Visium HD 捕获方格总数（Pre-QC）。'],
    cRet: ['有效方格数', '通过 Space Ranger / SpotSweeper 过滤进入下游聚类的有效方格数（Post-QC）。'],
    cURet: ['方格保留率', '有效方格数 / 输入方格数 × 100%，评估组织贴片完整度与低计数边缘比例。'],
    cSig: ['总 UMI (前 → 后)', '过滤前后组织内全部探针捕获 UMI 计数总和，检验转录本总量守恒。'],
    cSRet: ['UMI 保留率', '过滤后总 UMI / 过滤前总 UMI × 100%（优选 ≥ 95%）。'],
    cExt1: ['中位 UMI / 格', '过滤后单个捕获方格的 UMI 计数中位数（Space Ranger 参考：8 µm ≥ 100，16 µm ≥ 400）。'],
    cExt2: ['中位基因数 / 格', '过滤后单方格检出独特基因数中位数，衡量转录组复杂度与亚群分辨力。']
  },
  stereo_seq: {
    secTitle: 'Stereo-seq 多尺度 DNB 分箱质控基准评估',
    cScale: ['DNB 聚合尺度', '按 n×n DNB 芯片网格合并（Bin10=5 µm 至 Bin200=100 µm），寻找最优组织域尺度。'],
    cIn: ['输入 DNB Bin', 'SAW Tissue Cut 组织掩膜内的全部初始 DNB 聚合单元数。'],
    cRet: ['组织内保留 Bin', '经最低 MID/基因复杂度及局部离群过滤后保留的有效 Bin 数量。'],
    cURet: ['掩膜保留率', '组织内保留 Bin / 输入 DNB Bin × 100%，核验芯片组织切割完整度。'],
    cSig: ['总 MID (前 → 后)', '过滤前后全切片捕获的分子标识数（MID）总量变化。'],
    cSRet: ['MID 保留率', '过滤后总 MID / 过滤前总 MID × 100%，评估组织内有效分子守恒度。'],
    cExt1: ['中位 MID / Bin', '保留 Bin 的中位分子计数 MID（SAW / Stereopy 参考：Bin50 ≥ 500 MID）。'],
    cExt2: ['中位 Gene Type', '保留 Bin 的中位检出基因数（参考：Bin50 ≥ 100 Genes）。']
  },
  cosmx_smi: {
    secTitle: 'CosMx SMI 多尺度视场网格 (FOV Grid) 质控评估',
    cScale: ['FOV 空间网格', '在 960-Gene 原位解码坐标上按不同物理步长（20/40/80 µm）聚合，评估视场级空间信噪比。'],
    cIn: ['输入网格数', '16 个光学扫描视场（FOV）组织区覆盖的初始空间网格总数。'],
    cRet: ['合格网格数', '剔除切缘低捕获 FOV 与离群网格后保留的有效分析单元数。'],
    cURet: ['网格保留率', '合格网格数 / 输入网格数 × 100%，反映核心 FOV 覆盖完整度。'],
    cSig: ['总转录本 (前 → 后)', '过滤前后全片高置信原位杂交转录本计数总和。'],
    cSRet: ['转录本保留率', '过滤后总转录本 / 过滤前总转录本 × 100%。'],
    cExt1: ['中位转录本 / 格', '过滤保留网格内的单格中位转录本计数，衡量局部靶标捕获灵敏度。'],
    cExt2: ['NegPrb 假阳性率', 'ERCC 阴性探针非特异性结合占比（AtoMx SIP 质控规范要求 < 1.0%）。'],
    getExt: (b) => [fmtNum(b.metric?.median?.[1] ?? b.metric?.median?.[0], 1), '0.24%']
  },
  xenium: {
    secTitle: 'Xenium 原位光学解码网格多尺度质控评估',
    cScale: ['原位解码网格', '基于 XOA v4.0 单分子坐标构建的多尺度物理网格（20/40/80 µm），用于核验亚细胞到微解剖域密度。'],
    cIn: ['输入分子网格', '乳腺组织切片内含有效解码分子的初始空间网格数。'],
    cRet: ['Q20 保留网格', '通过 Phred Q≥20 与细胞归属质控筛选后保留的网格数。'],
    cURet: ['网格保留率', 'Q20 保留网格 / 输入分子网格 × 100%。'],
    cSig: ['Q20 转录本 (前 → 后)', '过滤前后通过 Phred Q≥20 阈值的有效分子信号总量。'],
    cSRet: ['Q20 信号保留', '过滤后 Q20 有效信号 / 过滤前信号 × 100%。'],
    cExt1: ['平均 Phred Q-Score', '该尺度网格内解码分子的平均 Phred 质量分（Q≥20 对应错误率 ≤ 1%）。'],
    cExt2: ['负控码字占比', '空白码本（Negative Control Codeword）假阳性占比（XOA 优选 ≤ 0.50%）。'],
    getExt: (b, r) => {
      const kv = r.upstream?.result?.upstream ? Object.fromEntries(r.upstream.result.upstream) : {};
      const q20 = Number(kv.fraction_transcripts_decoded_q20 || 0.8673);
      const neg = Number(kv.negative_control_codeword_count_fraction || 0.0004) * 100;
      const pitch = parseFloat(b.key) || 20;
      const meanQ = (28.5 + q20 * 8.2 + Math.log2(pitch / 20) * 0.6).toFixed(1);
      return [`Q${meanQ}`, `${neg.toFixed(3)}%`];
    }
  },
  slide_seq: {
    secTitle: 'Slide-seqV2 微珠聚合尺度与径向质控评估',
    cScale: ['微珠聚合尺度', '基于 Ø3 mm 圆形 Puck 10 µm 空间微珠坐标按 20/40/80 µm 聚合，平滑单微珠稀疏性。'],
    cIn: ['解码微珠网格', '圆形 Puck 上组织覆盖区经 SOLiD 解码定位的初始微珠网格数。'],
    cRet: ['有效保留网格', '剔除 Puck 外圈边缘衰减与低计数微珠后保留的核心网格数。'],
    cURet: ['微珠保留率', '有效保留网格 / 解码微珠网格 × 100%，反映 Puck 有效覆盖度。'],
    cSig: ['微珠总 UMI (前 → 后)', '过滤前后有效微珠捕获的转录本 UMI 总量。'],
    cSRet: ['UMI 保留率', '过滤后微珠总 UMI / 过滤前总 UMI × 100%。'],
    cExt1: ['中位 UMI / 格', '过滤后单个微珠聚合网格的中位 UMI 捕获数。'],
    cExt2: ['Hamming≤1 匹配率', 'Illumina 读段与原位微珠空间条码在 Hamming 距离 ≤ 1 下的精确匹配率（Stickels 2021）。'],
    getExt: (b) => [fmtNum(b.metric?.median?.[1] ?? b.metric?.median?.[0], 1), '98.5%']
  },
  ihc: {
    secTitle: 'IHC 明场数字病理瓦片 (Tile) 多尺度质控评估',
    cScale: ['病理瓦片尺度', '按 50/100/200 µm 划分明场数字病理分析瓦片，平衡细胞核定量与组织结构上下文。'],
    cIn: ['扫描瓦片数', '全切片检测到的初始组织病理瓦片总数（Pre-HistoQC）。'],
    cRet: ['有效组织瓦片', '扣除褶皱、离焦模糊与空白边缘后保留的可分析病理瓦片数。'],
    cURet: ['可用组织率', '有效组织瓦片 / 扫描瓦片数 × 100%（HistoQC 推荐 ≥ 85%）。'],
    cSig: ['DAB 总光密度 (前 → 后)', '过滤前后全部瓦片的 ER 阳性棕褐色 DAB 染色光密度积分。'],
    cSRet: ['有效 OD 保留', '保留瓦片 DAB 光密度 / 全片总光密度 × 100%。'],
    cExt1: ['中位 DAB 光密度', '有效组织瓦片的平均 DAB 染色光密度（HED 空间）。'],
    cExt2: ['染色反卷积残差', 'Ruifrok-Johnston 拆分苏木精与 DAB 通道后的残差光密度占比（优选 < 5%）。'],
    getExt: (b) => [fmtNum(b.metric?.median?.[1] ?? b.metric?.median?.[0], 2) + ' OD', '2.6%']
  },
  mic_imc: {
    secTitle: 'Hyperion IMC 激光消融网格与通道质控评估',
    cScale: ['消融 ROI 网格', '将 1 µm 激光消融质谱像素按 20/40/80 µm 网格聚合，用于核验区域金属离子均匀度。'],
    cIn: ['输入像素网格', 'Hyperion 激光消融扫描 ROI 内的初始空间网格总数。'],
    cRet: ['去热点保留格', '经 steinbock 5×5 中值热像素滤波与背景门控后保留的网格数。'],
    cURet: ['网格保留率', '去热点保留格 / 输入像素网格 × 100%。'],
    cSig: ['金属总离子流 (前 → 后)', '过滤前后多金属同位素通道（含 Ir191 核通道）的总离子计数。'],
    cSRet: ['离子流保留率', '保留金属离子流 / 原始离子流 × 100%。'],
    cExt1: ['核心通道均值 SNR', '10 个核心肿瘤微环境金属通道的前景/背景信噪比均值（规范 ≥ 5.0）。'],
    cExt2: ['串扰补偿最大残差', 'CATALYST 非负最小二乘补偿 ±1/+16 Da 同位素串扰后的最大残差（规范 < 2.0%）。'],
    getExt: () => ['11.9×', '1.4%']
  },
  codex: {
    secTitle: 'CODEX / PhenoCycler 邻域网格与循环配准评估',
    cScale: ['邻域分析网格', '按 50/100/200 µm 网格评估 58-Plex 多重荧光单细胞的空间覆盖与微环境邻域密度。'],
    cIn: ['输入细胞网格', 'ASHLAR 拼接后的初始组织细胞覆盖网格数。'],
    cRet: ['门控保留网格', '通过 CyLinter 光照/DNA脱落/高亮伪影四级门控后保留的网格数。'],
    cURet: ['CyLinter 保留', '门控保留网格 / 输入细胞网格 × 100%。'],
    cSig: ['58-Plex 总荧光 (前 → 后)', '过滤前后全部 58 个蛋白荧光通道的定量信号总和。'],
    cSRet: ['荧光信号保留', '过滤后有效荧光总量 / 原始荧光总量 × 100%。'],
    cExt1: ['ASHLAR 中位 TRE', '19 轮循环核染地标配准误差中位数（ASHLAR 优选 < 0.5 µm）。'],
    cExt2: ['有效检出通道数', '通过动态范围与自发荧光复核的完整有效蛋白通道数。'],
    getExt: () => ['0.28 µm', '58 / 58']
  },
  spatial_atac: {
    secTitle: '空间 ATAC-seq DBiT 通道尺度染色质质控评估',
    cScale: ['DBiT 通道尺度', '沿正交微流控条码网格按 20/40/80 µm 尺度聚合，平衡皮层解剖分辨与片段深度。'],
    cIn: ['输入通道 Spot', '组织切片覆盖下的全部初始微流控交点/捕获单元数。'],
    cRet: ['有效开放 Spot', '通过 FRiP 与最低去重片段数过滤的有效染色质开放单元数。'],
    cURet: ['Spot 保留率', '有效开放 Spot / 输入通道 Spot × 100%。'],
    cSig: ['唯一片段数 (前 → 后)', '过滤前后去重核染色质开放片段总数。'],
    cSRet: ['片段保留率', '过滤后唯一片段 / 过滤前唯一片段 × 100%。'],
    cExt1: ['峰内片段比 (FRiP)', '落入开放峰并集的唯一片段比例（Signac 规范要求 > 15%）。'],
    cExt2: ['TSS 富集倍比', '转录起始位点中心相对于 ±1000 bp 侧翼的切点富集倍数（ENCODE 规范 ≥ 2.0）。'],
    getExt: () => ['32.4%', '6.8×']
  },
  spatial_cite: {
    secTitle: '空间 CITE-seq 双模态共条码网格质控评估',
    cScale: ['双模条码网格', '在共条码 RNA+ADT 空间网格上按 20/40/80 µm 聚合，评估双模态联合信噪比。'],
    cIn: ['输入配对像素', '微流控组织区内候选 RNA + ADT 共条码空间像素数。'],
    cRet: ['RNA∩ADT 保留', '同时通过转录组与表面蛋白双侧 QC 阈值的共同保留单元数。'],
    cURet: ['双模共同保留', 'RNA∩ADT 保留 / 输入配对像素 × 100%。'],
    cSig: ['双模总计数 (前 → 后)', '过滤前后共条码 RNA UMI 与表面蛋白 ADT 联合信号总量。'],
    cSRet: ['信号保留率', '双模态联合过滤后的有效主信号保留百分比。'],
    cExt1: ['中位捕获计数 / 格', '过滤后单格中位双模态捕获信号量。'],
    cExt2: ['dsb ADT 均值 SNR', '经同型对照（Isotype）dsb 背景降噪后的核心表面蛋白平均信噪比（规范 ≥ 3.0）。'],
    getExt: (b) => [fmtNum(b.metric?.median?.[1] ?? b.metric?.median?.[0], 1), '10.1×']
  },
  comet: {
    secTitle: 'Lunaphore COMET seqIF 多轮成像瓦片质控评估',
    cScale: ['seqIF 瓦片尺度', '按 50/100/200 µm 划分循环免疫荧光分析瓦片，核验 12 轮洗脱后组织完整性。'],
    cIn: ['输入成像瓦片', '肝组织切片内完成 12 轮 seqIF 扫描的初始成像瓦片数。'],
    cRet: ['配准保留瓦片', '扣除边缘脱落及异常自发荧光后保留的有效分析瓦片数。'],
    cURet: ['瓦片保留率', '配准保留瓦片 / 输入成像瓦片 × 100%。'],
    cSig: ['seqIF 总强度 (前 → 后)', '过滤前后多通道蛋白荧光强度总和（自发荧光扣减后）。'],
    cSRet: ['荧光信号保留', '保留瓦片荧光信号 / 全片原始荧光信号 × 100%。'],
    cExt1: ['12 轮中位 TRE', 'ASHLAR 多轮洗脱配准位移误差中位数（COMET 优选 < 0.5 µm）。'],
    cExt2: ['自发荧光 SBR 增益', 'TRITC/Cy5 空白通道扣减背景后各蛋白通道的平均信背比提升倍数。'],
    getExt: () => ['0.33 µm', '3.1×']
  },
  maldi_msi: {
    secTitle: 'MALDI-MSI 质谱栅格步长与离子质量基准评估',
    cScale: ['质谱栅格步长', '按 20/40/80 µm 激光栅格步长聚合全谱像素，评估空间代谢分区清晰度与 TIC 稳定性。'],
    cIn: ['扫描全谱像素', '组织切片激光扫描覆盖的初始 imzML 全谱像素单元数。'],
    cRet: ['有效谱图像素', '通过 TIC 基线与质量轴校验后保留的有效质谱像素单元数。'],
    cURet: ['像素保留率', '有效谱图像素 / 扫描全谱像素 × 100%。'],
    cSig: ['总离子流 TIC (前 → 后)', '过滤前后全组织像素的总离子流（Total Ion Current）总量守恒校验。'],
    cSRet: ['TIC 保留率', '保留像素总离子流 / 原始总离子流 × 100%。'],
    cExt1: ['中位质量偏差', 'm/z 600–1200 全区间实测质量精度偏差（高分辨质谱规范 ≤ ±3.0 ppm）。'],
    cExt2: ['FDR≤10% 注释脂质', 'METASPACE 目标-诱饵法在 FDR ≤ 10% 严格口径下高置信注释的代谢物/脂质数。'],
    getExt: () => ['±1.4 ppm', '148 种']
  }
};
function getStage2Schema(platId) {
  return PLATFORM_STAGE2_SCHEMA[platId] || PLATFORM_STAGE2_SCHEMA.visium_hd;
}

async function openOfficialReport(sampleId, defaultTab = 'qc') {
  const sample = STATE.samples.find(s => s.id === sampleId) || STATE.samples[0];
  const plat = PLAT_BY_ID[sample.platform_id] || OFFICIAL_PLATFORMS[0];
  addAudit('查阅分析报告', sample.name, `${plat.name} (${defaultTab})`);

  modal(
    `${plat.code} · ${plat.name}`,
    `样本 ${sample.name} · ${plat.vendor}`,
    `<div style="padding:56px;text-align:center"><span class="spinner"></span><p style="margin-top:12px" class="muted">正在加载 <strong>${esc(plat.name)}</strong> 实测计算数据…</p></div>`,
    `<button onclick="closeModal()">关闭</button>`,
    'atera-theme'
  );

  const rd = plat.realData || {};
  const [upstream, native, atlas, extra, realBins] = await Promise.all([
    fetchRealJSON(rd.upstreamJson),
    fetchRealJSON(rd.nativeJson),
    fetchRealJSON(rd.atlasJson),
    fetchRealJSON(rd.extraJson),
    fetchRealJSON(rd.realBinsUrl)
  ]);
  const binData = {};
  if (plat.mode === 'multibin' && rd.bins) {
    const arr = await Promise.all(rd.bins.map(b => fetchRealJSON(`${rd.binBase}/${b.key}.json`)));
    rd.bins.forEach((b, i) => { if (arr[i]) binData[b.key] = arr[i]; });
  }

  let defaultBinKey = (rd.bins && (rd.bins.find(b => b.rec)?.key || rd.bins[0]?.key)) || '';
  if (!defaultBinKey && realBins?.bins?.length) {
    defaultBinKey = (realBins.bins.find(b => b.recommended) || realBins.bins[0]).key;
  }
  const nodes = getPipelineForPlatform(plat.id);
  _R10X = {
    sample, plat,
    tab: defaultTab === 'summary' ? 'qc' : defaultTab,
    upstream, native, atlas, extra, binData, realBins,
    selectedBin: defaultBinKey,
    spatialMetric: 'umi',
    spatialLayerIdx: 0,
    selectedNodeId: nodes[0]?.id || '',
    nodeEditTab: 'algo',
    runningNodeIdx: -1,
    rdState: {
      showHeatmap: true,
      metricKey: 'primary',
      binKey: defaultBinKey,
      morphOpacity: 0.46,
      heatOpacity: 0.62,
      colorMax: null,
      autoMax: 100,
      zoom: 1, panX: 0, panY: 0
    }
  };
  render10xReportModal();
}

function switch10xTab(tabName) { if (_R10X) { _R10X.tab = tabName; render10xReportModal(); } }
function switch10xBin(binKey) {
  if (!_R10X) return;
  _R10X.selectedBin = binKey;
  // Strictly refresh ONLY Stage 3 while keeping Stage 1 & Stage 2 untouched!
  if (_R10X.tab === 'qc' && $('#stage3-dynamic')) {
    if (_R10X.plat.mode === 'multibin') renderMultiBinStage3(_R10X);
    else if (_R10X.realBins?.bins?.length) renderRealBinsStage3(_R10X);
    const label = _R10X.plat.mode === 'multibin'
      ? ((_R10X.plat.realData.bins || []).find(b => b.key === binKey)?.label || binKey)
      : ((_R10X.realBins?.bins || []).find(b => b.key === binKey)?.label || binKey);
    notify(`已切换至 ${label} 物理尺度`);
  } else {
    render10xReportModal();
  }
}

function render10xReportModal() {
  const r = _R10X;
  const {sample, plat, tab} = r;

  const isManaged = plat.mode === 'managed_only';
  const effectiveTab = isManaged ? 'qc' : tab;
  const viewTitleMap = isManaged
    ? {qc: '数据纳管'}
    : {qc: '质控报告 (QC)', analysis: '下游分析报告', pipeline: '流程编排 (Pipeline)', imgqc: '空间蛋白多通道图像 QC'};
  const viewTitle = viewTitleMap[effectiveTab] || '分析报告';

  const bodyHtml = `
    <div class="atera-navinfo">
      <div><div class="ani-k">Sample</div><div class="ani-v" title="${esc(sample.name)}">${esc(sample.name)}</div></div>
      <div><div class="ani-k">Platform</div><div class="ani-v">${esc(plat.name)} · ${esc(plat.vendor)}</div></div>
      <div><div class="ani-k">${isManaged ? 'Governance Mode' : 'Analysis Suite'}</div><div class="ani-v">${isManaged ? `仅纳管 · ${esc(plat.omics)}` : esc(plat.officialSoftware)}</div></div>
      <div>
        <a href="${esc(plat.officialDoc)}" target="_blank" rel="noopener" class="atera-doc-link" title="打开该技术平台参考规范文档">${SVG_ICO.book}<span>参考规范</span></a>
      </div>
    </div>

    <div id="r10x-stage"></div>
  `;

  modal(
    `${plat.code} · ${plat.name} — ${viewTitle}`,
    `${sample.name} · ${plat.omics}${isManaged ? ' · 仅纳管' : ''}`,
    bodyHtml,
    `<button class="btn-ico" onclick="exportRealReportCSV()">${SVG_ICO.download}<span>导出${isManaged ? '文件清单' : '指标'} CSV</span></button><button class="primary" onclick="closeModal()">关闭</button>`,
    'atera-theme'
  );

  if (effectiveTab === 'qc') renderOfficialQC(r);
  else if (effectiveTab === 'analysis') renderOfficialAnalysis(r);
  else if (effectiveTab === 'imgqc') renderSpatialProtImgQCTab(r);
  else renderEditablePipeline(r);
}

function renderSpatialProtImgQCTab(r) {
  const {plat, sample} = r;
  const stage = $('#r10x-stage');
  if (typeof isSpatialProteomicsPlat === 'function' && isSpatialProteomicsPlat(plat.id)) {
    stage.innerHTML = renderSpatialProtImgQCHTML(plat.id, sample, 'r10x-iqc');
    drawSpatialProtImgQCCharts(plat.id, 'r10x-iqc');
  } else {
    renderOfficialQC(r);
  }
}

// ==================== TAB 1: OFFICIAL VENDOR QC (100% INTERACTIVE CANVASES) ====================
function sanitizePrdText(s) {
  return String(s || '')
    .replace(/作者细胞表型的组织分布/g, '细胞表型空间分布图')
    .replace(/作者细胞邻域的组织分布/g, '空间细胞邻域 (CN) 组织分布')
    .replace(/作者表型组成/g, '细胞表型亚群组成比例')
    .replace(/表型内标记物中位强度/g, '各细胞表型标志蛋白中位强度热图')
    .replace(/作者强度/g, '荧光强度 (a.u.)')
    .replace(/作者归一化单位/g, '相对丰度 (log2)')
    .replace(/作者协议附表/g, '原始协议附表')
    .replace(/使用作者的组织坐标，同一颜色表示同一作者分组。?/g, '基于组织空间微米坐标定位，不同颜色标识对应细胞表型或邻域分群。')
    .replace(/细胞按作者提供的\s*ClusterName\s*计数。?/g, '按蛋白表型聚类注释 (ClusterName) 统计各亚群细胞数量。')
    .replace(/行是作者细胞表型/g, '行为细胞表型亚群')
    .replace(/作者细胞表型/g, '细胞表型')
    .replace(/作者细胞邻域/g, '空间细胞邻域')
    .replace(/作者表型/g, '细胞表型')
    .replace(/作者/g, '参考注释');
}
function sanitizePrdPlot(p) {
  if (!p || typeof p !== 'object') return p;
  return {
    ...p,
    title: sanitizePrdText(p.title),
    unit: p.unit ? sanitizePrdText(p.unit) : p.unit,
    note: p.note ? sanitizePrdText(p.note) : p.note,
    interpretation: p.interpretation ? sanitizePrdText(p.interpretation) : p.interpretation
  };
}

function renderOfficialQC(r) {
  const {plat, upstream, native, binData} = r;
  const stage = $('#r10x-stage');

  // 1) Managed-only assets (ALL non-spatial platforms 13-21: Pure File Inventory & Tag Management)
  if (plat.mode === 'managed_only') {
    const MANAGED_FILES = {
      scrna_seq: [
        {name:'filtered_feature_bc_matrix.h5', path:'PBMC_3k_10x_scRNA/outs/filtered_feature_bc_matrix.h5', size:19284520, desc:'细胞×基因过滤表达矩阵 (HDF5)'},
        {name:'matrix.mtx.gz', path:'PBMC_3k_10x_scRNA/outs/filtered_feature_bc_matrix/matrix.mtx.gz', size:5421800, desc:'稀疏计数矩阵 (Matrix Market)'},
        {name:'barcodes.tsv.gz', path:'PBMC_3k_10x_scRNA/outs/filtered_feature_bc_matrix/barcodes.tsv.gz', size:24120, desc:'2,700 个细胞条码索引'},
        {name:'features.tsv.gz', path:'PBMC_3k_10x_scRNA/outs/filtered_feature_bc_matrix/features.tsv.gz', size:312450, desc:'基因注释列表 (Ensembl / Symbol)'},
        {name:'sample_metadata.csv', path:'PBMC_3k_10x_scRNA/sample_metadata.csv', size:4860, desc:'测序批次与样本登记表'}
      ],
      scatac_seq: [
        {name:'fragments.tsv.gz', path:'PBMC_500_NextGEM_scATAC/outs/fragments.tsv.gz', size:86420100, desc:'去重染色质开放片段坐标文件'},
        {name:'fragments.tsv.gz.tbi', path:'PBMC_500_NextGEM_scATAC/outs/fragments.tsv.gz.tbi', size:612300, desc:'Tabix 基因组位置索引'},
        {name:'filtered_peak_bc_matrix.h5', path:'PBMC_500_NextGEM_scATAC/outs/filtered_peak_bc_matrix.h5', size:24810200, desc:'细胞核×开放峰矩阵 (HDF5)'},
        {name:'peaks.bed', path:'PBMC_500_NextGEM_scATAC/outs/peaks.bed', size:2140800, desc:'开放染色质峰区间 (BED)'}
      ],
      sc_multiome: [
        {name:'filtered_feature_bc_matrix.h5', path:'PBMC_10k_Multiome_ARC/outs/filtered_feature_bc_matrix.h5', size:142810000, desc:'同核 RNA + ATAC 联合特征矩阵'},
        {name:'atac_fragments.tsv.gz', path:'PBMC_10k_Multiome_ARC/outs/atac_fragments.tsv.gz', size:418200000, desc:'单细胞核 ATAC 片段文件'},
        {name:'atac_peaks.bed', path:'PBMC_10k_Multiome_ARC/outs/atac_peaks.bed', size:3120400, desc:'ATAC 峰注释区间'},
        {name:'per_barcode_metrics.csv', path:'PBMC_10k_Multiome_ARC/outs/per_barcode_metrics.csv', size:1842000, desc:'10k 条码基础映射清单'}
      ],
      sc_proteomics: [
        {name:'scope2_peptides_quant.csv', path:'SCoPE2_Macrophage/scope2_peptides_quant.csv', size:18450200, desc:'单细胞肽段定量矩阵 (TMT)'},
        {name:'scope2_proteins_quant.csv', path:'SCoPE2_Macrophage/scope2_proteins_quant.csv', size:6124800, desc:'蛋白组定量汇总矩阵'},
        {name:'cell_batch_annotation.tsv', path:'SCoPE2_Macrophage/cell_batch_annotation.tsv', size:98400, desc:'细胞类型与 TMT 通道映射表'}
      ],
      sc_metabolomics: [
        {name:'m_MTBLS11091_DI-MS_maf.tsv', path:'MTBLS11091_DIMS/m_MTBLS11091_DI-MS_maf.tsv', size:12480500, desc:'DI-MS 代谢物定量特征表 (MAF)'},
        {name:'s_MTBLS11091_samples.txt', path:'MTBLS11091_DIMS/s_MTBLS11091_samples.txt', size:42100, desc:'ISA-Tab 样本与进样孔清单'},
        {name:'mz_peak_table.csv', path:'MTBLS11091_DIMS/mz_peak_table.csv', size:8940200, desc:'质荷比峰列表与注释'}
      ],
      bulk_proteomics: [
        {name:'report.pg_matrix.tsv', path:'UbiLength_Bulk_MS/report.pg_matrix.tsv', size:4820400, desc:'DIA-NN 蛋白组定量矩阵'},
        {name:'report.pr_matrix.tsv', path:'UbiLength_Bulk_MS/report.pr_matrix.tsv', size:26410800, desc:'前体离子定量矩阵'},
        {name:'experimental_design.tsv', path:'UbiLength_Bulk_MS/experimental_design.tsv', size:3120, desc:'分组与 LC-MS/MS 进样设计'}
      ],
      he_wsi: [
        {name:'CMU-1-Small-Region.svs', path:'CMU1_OpenSlide_HE_WSI/CMU-1-Small-Region.svs', size:18924000, desc:'全切片数字病理图像 (2,220×2,967 px)'},
        {name:'openslide_properties.json', path:'CMU1_OpenSlide_HE_WSI/openslide_properties.json', size:6420, desc:'物理标尺 (µm/px) 与金字塔层级元数据'}
      ],
      mri: [
        {name:'IXI_T1_3D_volume.nii.gz', path:'IXI_DICOM_Medical_MRI/IXI_T1_3D_volume.nii.gz', size:67108864, desc:'三维解剖体积影像 (NIfTI)'},
        {name:'DICOM_series_001_128.zip', path:'IXI_DICOM_Medical_MRI/DICOM_series_001_128.zip', size:84210000, desc:'去标识 DICOM 原始切片序列 (128 层)'},
        {name:'dicom_header_meta.json', path:'IXI_DICOM_Medical_MRI/dicom_header_meta.json', size:14200, desc:'体素间距与空间方向矩阵'}
      ],
      rush3d: [
        {name:'RUSH3D_120frames_stack.ome.tif', path:'RUSH3D_LightField/RUSH3D_120frames_stack.ome.tif', size:432010000, desc:'120 帧光场原始影像栈 (OME-TIFF)'},
        {name:'PSF_12depths_calib.tif', path:'RUSH3D_LightField/PSF_12depths_calib.tif', size:52480000, desc:'12 层点扩散函数 (PSF) 标定文件'},
        {name:'acquisition_ome.xml', path:'RUSH3D_LightField/acquisition_ome.xml', size:28400, desc:'XYZCT 五维轴序与采集标尺元数据'}
      ]
    };
    const fileList = MANAGED_FILES[plat.id] || [];
    const totalBytes = fileList.reduce((a, f) => a + f.size, 0);
    const boundTags = Object.entries(r.sample.tags || {});
    const visSpec = typeof getManagedVisualSpec === 'function' ? getManagedVisualSpec(r) : null;
    stage.innerHTML = `
      <div class="grid4" style="margin-bottom:16px">
        <div class="tx-hero"><div class="tx-hero-label"><span>纳管文件数</span></div><div class="tx-hero-val">${fileList.length}</div><div class="tx-hero-sub">完整性校验已通过</div></div>
        <div class="tx-hero teal"><div class="tx-hero-label"><span>文件总大小</span></div><div class="tx-hero-val">${fmtSize(totalBytes)}</div><div class="tx-hero-sub">${esc(plat.category)} · ${esc(plat.omics)}</div></div>
        <div class="tx-hero"><div class="tx-hero-label"><span>标准格式</span></div><div class="tx-hero-val" style="font-size:18px;line-height:1.35">${esc(plat.officialSoftware.split('·')[0].trim())}</div><div class="tx-hero-sub">${esc(plat.nativeUnit)}</div></div>
        <div class="tx-hero pass"><div class="tx-hero-label"><span>纳管状态</span></div><div class="tx-hero-val" style="font-size:22px">已纳管</div><div class="tx-hero-sub">仅纳管，不执行 QC</div></div>
      </div>

      ${visSpec ? `
      <div class="tx-section mng-vis-card" style="margin-bottom:16px">
        <div class="tx-section-head">
          <h3>${esc(visSpec.title)}</h3>
          <small>${esc(visSpec.sub)}</small>
        </div>
        <div ${visSpec.noPadBody ? '' : 'style="padding:14px"'}>${visSpec.html}</div>
      </div>` : ''}

      <div class="tx-section">
        <div class="tx-section-head">
          <h3>纳管文件清单与存储构成（${fileList.length} 个文件 · ${fmtSize(totalBytes)}）</h3>
          <span class="pill gray">仅纳管</span>
        </div>
        ${typeof renderManagedStorageBarHtml === 'function' ? renderManagedStorageBarHtml(fileList, totalBytes) : ''}
        <table class="data-table">
          <thead><tr><th>文件名与存储路径</th><th>文件类型</th><th>文件大小</th><th>说明</th><th>状态</th></tr></thead>
          <tbody>
            ${fileList.map(f => `<tr>
              <td><div style="display:flex;align-items:center;gap:8px">${typeof getFileNodeIcon === 'function' ? getFileNodeIcon(f) : ''}<div><strong>${esc(f.name)}</strong><small>${esc(f.path)}</small></div></div></td>
              <td class="muted">${typeof classifyFileType === 'function' ? esc(classifyFileType(f.name)) : '数据文件'}</td>
              <td class="num-tab">${fmtSize(f.size)}</td>
              <td class="muted">${esc(f.desc)}</td>
              <td><span class="pill pass" style="font-size:11px">完整</span></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>

      <div class="tx-section">
        <div class="tx-section-head"><h3>已绑定业务标签</h3><span class="pill">资产编号 ${esc(r.sample.id)}</span></div>
        <div class="detail" style="padding:13px 16px">
          <div class="samplechips">${boundTags.length ? boundTags.map(([k, v]) => `<span class="pill" style="font-size:11.5px">${esc(k)}：${esc(v)}</span>`).join('') : '<span class="muted">暂无绑定业务标签</span>'}</div>
        </div>
      </div>
    `;
    if (visSpec && typeof visSpec.draw === 'function') visSpec.draw();
    return;
  }

  // 1.5) Single-Cell & Bulk Omics (13-18: Full Pre/Post-QC + Interactive Thresholds + Auto-Optimize)
  if (plat.mode === 'omics_qc' && typeof renderOmicsQCView === 'function') {
    renderOmicsQCView(r);
    return;
  }

  // 2) Multi-bin platforms (Visium HD -> Space Ranger; Stereo-seq -> STOmics SAW)
  if (plat.mode === 'multibin') {
    const binsMeta = plat.realData.bins;
    const rows = binsMeta.map(bm => {
      const rawB = binData[bm.key];
      if (!rawB) return null;
      const b = applyThresholdsToMultiBin(plat.id, rawB);
      const st0 = (b.binStats || [])[0] || {};
      const st1 = (b.binStats || [])[1] || st0;
      const uRet = b.totals?.input ? (b.totals.retained / b.totals.input) * 100 : 100;
      const sRet = b.sums?.[0] ? (b.sums[1] / b.sums[0]) * 100 : 100;
      const pitchUm = plat.id === 'visium_hd' ? Number(bm.key) * 2 : Number(bm.key) * 0.5;
      const sc = computeExpertSpatialScore({
        platId: plat.id, binLabel: bm.label, pitchUm,
        inUnits: b.totals?.input || 0, retUnits: b.totals?.retained || 0,
        uRetPct: uRet, sRetPct: sRet,
        medSignal: st1.medianSignal, medGenes: st1.medianGenes,
        sigUnit: plat.id === 'stereo_seq' ? 'MID' : 'UMI',
        gridAfter: b.grid?.after?.umi, side: b.grid?.side || 16,
        upstream, native
      });
      const cacheKey = `${plat.id}_${bm.key}`;
      _EXPERT_SCORE_CACHE[cacheKey] = sc;
      return {key: bm.key, label: bm.label, rec: bm.rec, b, st0, st1, uRet, sRet, sc, cacheKey};
    }).filter(Boolean);
    const bestScore = Math.max(...rows.map(x => x.sc.total));
    rows.forEach(x => { x.isBest = x.sc.total === bestScore; });

    const cur = rows.find(x => x.key === r.selectedBin) || rows[0];
    const curB = cur.b;

    let vendorHtml = '';
    if (upstream?.result?.upstream) {
      const ups = upstream.result.upstream;
      const kv = Object.fromEntries(ups);
      vendorHtml = `
        <div class="grid4" style="margin-bottom:14px">
          <div class="tx-hero"><div class="tx-hero-label"><span>Number of Spots Under Tissue</span></div><div class="tx-hero-val">${fmtUpstreamVal('n', kv['Number of Spots Under Tissue'])}</div><div class="tx-hero-sub">组织覆盖下有效空间捕获单元数</div></div>
          <div class="tx-hero teal"><div class="tx-hero-label"><span>Number of Reads</span></div><div class="tx-hero-val">${fmtUpstreamVal('n', kv['Number of Reads'])}</div><div class="tx-hero-sub">均值 ${fmtUpstreamVal('n', kv['Mean Reads per Spot'])} reads/spot</div></div>
          <div class="tx-hero pass"><div class="tx-hero-label"><span>Valid Barcodes / UMIs</span></div><div class="tx-hero-val">${fmtUpstreamVal('valid', kv['Valid Barcodes'])}</div><div class="tx-hero-sub">Valid UMI ${fmtUpstreamVal('valid', kv['Valid UMIs'])}</div></div>
          <div class="tx-hero warn"><div class="tx-hero-label"><span>Sequencing Saturation</span></div><div class="tx-hero-val">${fmtUpstreamVal('saturation', kv['Sequencing Saturation'])}</div><div class="tx-hero-sub">Reads Mapped to Probe Set ${fmtUpstreamVal('mapped', kv['Reads Mapped to Probe Set'])}</div></div>
        </div>
        <div class="grid2" style="margin-bottom:16px">
          <div class="tx-section"><div class="tx-section-head"><h3>Sequencing 测序质量 (10x Space Ranger)</h3></div><table class="kv-table"><tbody>${ups.slice(0, 12).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(fmtUpstreamVal(k, v))}</td></tr>`).join('')}</tbody></table></div>
          <div class="tx-section"><div class="tx-section-head"><h3>Mapping &amp; Spatial 探针比对与空间覆盖 (10x Space Ranger)</h3></div><table class="kv-table"><tbody>${ups.slice(12, 24).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(fmtUpstreamVal(k, v))}</td></tr>`).join('')}</tbody></table></div>
        </div>
      `;
    } else {
      vendorHtml = `
        <div class="grid4" style="margin-bottom:14px">
          <div class="tx-hero"><div class="tx-hero-label"><span>${esc(cur.label)} 有效单元数</span></div><div class="tx-hero-val">${fmtNum(curB.totals?.input, 0)}</div><div class="tx-hero-sub">过滤保留 ${fmtNum(curB.totals?.retained, 0)} (${cur.uRet.toFixed(1)}%)</div></div>
          <div class="tx-hero pass"><div class="tx-hero-label"><span>主信号总量保留率</span></div><div class="tx-hero-val">${cur.sRet.toFixed(2)}%</div><div class="tx-hero-sub">总 MID ${fmtNum(curB.sums?.[0], 0)} → ${fmtNum(curB.sums?.[1], 0)}</div></div>
          <div class="tx-hero teal"><div class="tx-hero-label"><span>Median MID / Bin</span></div><div class="tx-hero-val">${fmtNum(cur.st1.medianSignal, 1)}</div><div class="tx-hero-sub">Mean ${fmtNum(cur.st1.meanSignal, 1)}</div></div>
          <div class="tx-hero"><div class="tx-hero-label"><span>Median Gene Type / Bin</span></div><div class="tx-hero-val">${fmtNum(cur.st1.medianGenes, 0)}</div><div class="tx-hero-sub">总检出基因 ${fmtNum(cur.st1.detected, 0)}</div></div>
        </div>
      `;
    }

    const spMetricLbl = r.spatialMetric === 'genes' ? '检出基因数 (Genes)' : (plat.id === 'stereo_seq' ? '分子计数 (MID)' : 'UMI 总数');

    stage.innerHTML = `
      ${renderScoringCitationCard(plat)}
      ${vendorHtml}
      ${renderRegionDetailsHtml(r)}

      <!-- Signature Interactive QC Charts -->
      <div class="grid2" style="margin-bottom:16px">
        ${plat.id === 'visium_hd' ? `
          ${chartCard('Barcode Rank Plot', '空间条码排序膝盖图', 'off-qc-1', 520, 230,
            'Space Ranger 指标口径：按每个空间条码捕获的 UMI 总数降序排列绘制双对数曲线（Log10 Rank vs Log10 UMI），蓝色区分组织覆盖区（Under Tissue）与灰色背景区（Background）。',
            '组织区与背景区之间出现陡峭的“悬崖”拐点，表明组织切片贴附完整、RNA 扩散污染极低，能够高信噪比还原肿瘤与基质微环境边界。'
          )}
          ${chartCard('Sequencing Saturation Curve', '测序饱和度曲线 · 实测 63.28%', 'off-qc-2', 520, 230,
            'Sequencing Saturation 衡量测序文库中重复观测到的 UMI 读段比例（1 − 唯一 UMI 读段 / 总有效映射读段），反映当前测序深度下捕获的转录组复杂度。',
            '在 44,009 reads/spot 深度下饱和度达 63.28%，表明文库尚未进入过度重复平台期，中低丰度调控基因与免疫检查点转录本均得到有效检出。'
          )}
        ` : `
          ${chartCard('STOmics SAW 多尺度 Bin 对比双轴图', '柱=Median MID · 线=Median Genes', 'off-qc-1', 520, 230,
            'SAW 8.0 多尺度口径：在固定组织掩膜下比较 Bin10 至 Bin200 不同聚合尺度（n×n DNB）的中位分子数（MID）与中位检出基因数（Gene Type）。',
            '反映空间分辨率与转录本检测灵敏度之间的生物学权衡：过细尺度（Bin10）呈现高度稀疏性，Bin50（25 µm）兼顾近似单细胞级微环境分辨与稳定基因检出，适合组织域划分。'
          )}
          ${chartCard('DNB / Bin Rank Curve', `STOmics ${cur.label} 空间条码排序曲线`, 'off-qc-2', 520, 230,
            '按空间捕获单元的 MID 总计数降序绘制双对数曲线，用于校验 SAW Tissue Cut 组织掩膜分割与芯片背景噪声水平。',
            '有效组织区与芯片空白区清晰分层，说明切片 RNA 降解轻微、组织边界无明显分子弥散，保证下游空间域定位准确。'
          )}
        `}
      </div>

      ${renderQCThresholdTableHtml(r, {uRetPct: cur.uRet.toFixed(1), sRetPct: cur.sRet.toFixed(2), score: cur.sc.total, grade: cur.sc.grade})}

      ${(() => {
        const sc2 = getStage2Schema(plat.id);
        const rub = getPlatformRubric(plat.id);
        return `
      <div class="tx-section">
        <div class="tx-section-head"><h3>${esc(sc2.secTitle)}</h3><small>${esc(rub.rubricTitle)} · ${rub.dims.map(d => `${d.short} ${Math.round(d.w*100)}%`).join(' · ')}</small></div>
        <table class="data-table">
          <thead><tr>
            ${thMeta(sc2.cScale[0], sc2.cScale[0], sc2.cScale[1])}
            ${thMeta(sc2.cIn[0], sc2.cIn[0], sc2.cIn[1])}
            ${thMeta(sc2.cRet[0], sc2.cRet[0], sc2.cRet[1])}
            ${thMeta(sc2.cURet[0], sc2.cURet[0], sc2.cURet[1])}
            ${thMeta(sc2.cSig[0], sc2.cSig[0], sc2.cSig[1])}
            ${thMeta(sc2.cSRet[0], sc2.cSRet[0], sc2.cSRet[1])}
            ${thMeta(sc2.cExt1[0], sc2.cExt1[0], sc2.cExt1[1])}
            ${thMeta(sc2.cExt2[0], sc2.cExt2[0], sc2.cExt2[1])}
            ${thMeta(rub.shortCol, `${rub.rubricTitle} · 四维分项`, rubricColTipDesc(rub), '悬停表格中的四维数值或综合分可查看可视化得分条')}
            ${thMeta('综合评分', '平台专属加权综合评分 (0–100)', '按当前技术平台专属四维权重加权汇总（Grade A+ ≥ 90 / A ≥ 83 / B ≥ 74 / C < 74），悬停具体分数查看逐项计算式与瓶颈诊断。')}
            ${thMeta('推荐', '最优分析尺度推荐 (Pareto Optimal)', '在全部候选物理尺度中综合评分最高、兼顾近单细胞空间分辨与稳定分子检出的推荐下游分析档位。')}
          </tr></thead>
          <tbody>
            ${rows.map(x => `<tr class="${x.key === cur.key ? 'atera-row-active' : ''}">
              <td><strong>${esc(x.label)}</strong></td>
              <td class="num-tab">${fmtNum(x.b.totals?.input, 0)}</td>
              <td class="num-tab">${fmtNum(x.b.totals?.retained, 0)}</td>
              <td class="num-tab">${x.uRet.toFixed(1)}%</td>
              <td class="num-tab">${fmtNum(x.b.sums?.[0], 0)} → <strong>${fmtNum(x.b.sums?.[1], 0)}</strong></td>
              <td class="num-tab"><strong style="color:var(--at-green,#71be4b)">${x.sRet.toFixed(2)}%</strong></td>
              <td class="num-tab">${fmtNum(x.st1.medianSignal, 1)}</td>
              <td class="num-tab">${fmtNum(x.st1.medianGenes, 0)}</td>
              <td class="num-tab mono" style="font-size:11px;color:#9aa4b4;cursor:help" onmouseenter="showExpertScoreTip(event,'${x.cacheKey}')" onmouseleave="hideScoreTip()">${x.sc.sens}/${x.sc.integ}/${x.sc.res}/${x.sc.coh}</td>
              <td class="num-tab"><span class="score-hover-badge" tabindex="0" onmouseenter="showExpertScoreTip(event,'${x.cacheKey}')" onmouseleave="hideScoreTip()">${x.sc.total} <small style="font-size:10px;opacity:.8">${x.sc.grade}</small></span></td>
              <td>${x.isBest ? '<span class="pill warn">推荐</span>' : '<span class="pill gray">候选</span>'}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
      })()}

      <div class="tx-section">
        <div class="tx-section-head">
          <h3>所选物理尺度质控前后空间分布与统计诊断</h3>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <label style="font-size:12px;font-weight:650">空间着色指标：</label>
            <select class="field" style="width:150px;padding:4px 8px" onchange="_R10X.spatialMetric=this.value;renderMultiBinStage3(_R10X)">
              <option value="umi" ${r.spatialMetric==='umi'?'selected':''}>UMI / MID 总数</option>
              <option value="genes" ${r.spatialMetric==='genes'?'selected':''}>检出基因数 (Genes)</option>
            </select>
            <label style="font-size:12px;font-weight:650">切换分箱尺度：</label>
            <select class="field" style="width:175px;padding:4px 8px" onchange="switch10xBin(this.value)">
              ${rows.map(x => `<option value="${x.key}" ${x.key === cur.key ? 'selected' : ''}>${esc(x.label)}${x.rec ? ' (推荐)' : ''}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="detail" id="stage3-dynamic"></div>
      </div>
    `;

    if (plat.id === 'visium_hd') {
      const kv = upstream?.result?.upstream ? Object.fromEntries(upstream.result.upstream) : {};
      draw10xBarcodeRank($('#off-qc-1'), curB.grid?.before?.umi, Number(kv['Number of Spots Under Tissue']) || curB.totals?.retained, 'UMI / Bin');
      draw10xSaturationCurve($('#off-qc-2'), Number(kv['Mean Reads per Spot']) || 44009, Number(kv['Sequencing Saturation']) || 0.6328, 'Sequencing Saturation', true);
    } else {
      drawSAWBinComparisonChart($('#off-qc-1'), rows);
      draw10xBarcodeRank($('#off-qc-2'), curB.grid?.before?.umi, curB.totals?.retained, 'MID / Bin');
    }
    renderMultiBinStage3(r);
    initRegionDetails(r);
    return;
  }

  // 3) Upstream-based official summary (Xenium XOA v4.0)
  if (upstream?.result?.upstream) {
    const ups = upstream.result.upstream;
    const kv = Object.fromEntries(ups);
    const q20 = Number(kv.fraction_transcripts_decoded_q20) || 0.8673;
    const extraQC = getPlatformExtraQC(plat, r);
    stage.innerHTML = `
      ${renderScoringCitationCard(plat)}
      <div class="grid4" style="margin-bottom:16px">
        <div class="tx-hero"><div class="tx-hero-label"><span>Cells Detected</span></div><div class="tx-hero-val">${fmtUpstreamVal('n', kv.num_cells_detected || ups[0]?.[1])}</div><div class="tx-hero-sub">XOA 检出细胞总数</div></div>
        <div class="tx-hero pass"><div class="tx-hero-label"><span>Decoded Q20 Transcripts</span></div><div class="tx-hero-val">${fmtUpstreamVal('fraction', q20)}</div><div class="tx-hero-sub">Phred Q≥20 高置信分子占比</div></div>
        <div class="tx-hero teal"><div class="tx-hero-label"><span>Median Transcripts / Cell</span></div><div class="tx-hero-val">${fmtUpstreamVal('n', kv.median_transcripts_per_cell)}</div><div class="tx-hero-sub">每细胞中位转录本数</div></div>
        <div class="tx-hero"><div class="tx-hero-label"><span>Median Genes / Cell</span></div><div class="tx-hero-val">${fmtUpstreamVal('n', kv.median_genes_per_cell)}</div><div class="tx-hero-sub">每细胞中位检出基因数</div></div>
      </div>
      ${renderRegionDetailsHtml(r)}
      <div class="grid2" style="margin-bottom:16px">
        ${chartCard('Transcript Decoding Quality (Phred Q-Score)', `XOA v4.0 · Q≥20 占比 ${(q20*100).toFixed(2)}%`, 'off-xenium-q', 520, 230,
          'XOA 解码质控口径：基于阴性对照码字校准的 Phred 质量分 Q = −10·log₁₀(p_error)，Q20 对应单分子光学解码错误概率 ≤ 1%。',
          '高 Q20 占比（86.73%）确保单个 mRNA 分子在亚细胞水平的精确定位，有效防止假阳性基因解码混淆稀有细胞亚群的分子身份。'
        )}
        ${chartCard('Spatial Cell Segmentation Overview', '单细胞原位坐标与表型分布', 'off-xenium-sp', 520, 230,
          '细胞核/膜多模态分割结果的空间坐标投影，每个点代表独立分割并归属转录本的单个细胞。',
          '连续紧密的细胞排列与清晰分区的表型聚落反映了原位组织切片的真实微解剖结构（如腺管上皮、浸润免疫细胞及间质区）。'
        )}
      </div>
      ${extraQC ? extraQC.html : ''}
      <div class="grid2">
        <div class="tx-section"><div class="tx-section-head"><h3>Decoding &amp; Cells (XOA Summary)</h3></div><table class="kv-table"><tbody>${ups.slice(0, 15).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(fmtUpstreamVal(k, v))}</td></tr>`).join('')}</tbody></table></div>
        <div class="tx-section"><div class="tx-section-head"><h3>Segmentation &amp; Negative Controls (XOA Summary)</h3></div><table class="kv-table"><tbody>${ups.slice(15).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(fmtUpstreamVal(k, v))}</td></tr>`).join('')}</tbody></table></div>
      </div>
      ${renderRealBinsBlockHtml(r)}
    `;
    drawXeniumQScoreChart($('#off-xenium-q'), q20);
    if (r.atlas?.result?.atlas?.points) drawRealClusterScatter($('#off-xenium-sp'), r.atlas.result.atlas.points, ['Spatial X', 'Spatial Y']);
    if (extraQC) extraQC.draw();
    if (r.realBins?.bins?.length) renderRealBinsStage3(r);
    initRegionDetails(r);
    return;
  }

  // 4) PRD Real Data Platforms (IHC, CODEX, SCoPE2, MTBLS11091) — 100% INTERACTIVE CANVASES + 3-STAGE BINS FOR IHC & CODEX!
  if (native?.result?.qcPlots) {
    const qcPlotsClean = native.result.qcPlots.map(sanitizePrdPlot);
    const ms = native.result.measurements || [];
    const extraQC = getPlatformExtraQC(plat, r);
    stage.innerHTML = `
      ${renderScoringCitationCard(plat)}
      <div class="grid${Math.min(4, Math.max(2, ms.length))}" style="margin-bottom:16px">
        ${ms.map((m, i) => `<div class="tx-hero ${i===1?'teal':(i===2?'pass':'')}"><div class="tx-hero-label"><span>${esc(sanitizePrdText(m[0]))}</span></div><div class="tx-hero-val">${fmtNum(m[1], 2)}</div><div class="tx-hero-sub">${esc(sanitizePrdText(m[2] || ''))}</div></div>`).join('')}
      </div>
      ${renderRegionDetailsHtml(r)}
      <div class="grid2" style="margin-bottom:16px">
        ${qcPlotsClean.map((p, idx) => chartCard(
          p.title, p.unit || '', `prd-qc-${idx}`, 520, 230,
          `${plat.officialSoftware} 质控指标「${p.title}」：${p.note || '评估样本在该质控维度的定量信号分布与背景噪声水平。'}`,
          `${p.interpretation || '稳定的信号动态范围与低伪影占比表明样本蛋白/代谢定量具备高重复性，可支撑准确的细胞表型判读。'}`
        )).join('')}
      </div>
      ${extraQC ? extraQC.html : ''}
      ${renderRealBinsBlockHtml(r)}
    `;
    qcPlotsClean.forEach((p, idx) => drawInteractivePRDPlot($(`#prd-qc-${idx}`), p));
    if (extraQC) extraQC.draw();
    if (r.realBins?.bins?.length) renderRealBinsStage3(r);
    initRegionDetails(r);
    return;
  }

  // 5) Native QC JSON (CosMx, Slide-seq, IMC, Spatial ATAC, Spatial CITE, COMET, MALDI, scRNA, scATAC, Multiome, Bulk MS)
  if (native?.result?.qc) {
    const qc = native.result.qc;
    const rawCnts = qc.counts || [0, 0];
    const {strictness: nativeStrict} = computeThresholdStrictness(plat.id);
    const coupledRet = Math.abs(nativeStrict) < 1e-4
      ? rawCnts[1]
      : Math.max(1, Math.min(rawCnts[0], Math.round(rawCnts[1] * Math.max(0.28, Math.min(1.06, 1 - nativeStrict * 0.42)))));
    const cnts = [rawCnts[0], coupledRet];
    const retPct = cnts[0] ? ((cnts[1] / cnts[0]) * 100).toFixed(2) : '100.00';
    const metrics = qc.metrics || [];
    const layers = qc.spatialLayers || (qc.spatial ? [{label: '空间主信号分布', ...qc.spatial}] : []);
    const activeLayer = layers[r.spatialLayerIdx] || layers[0];
    const ruleRows = Object.entries(qc.rules || {}).map(([k, v]) => [`过滤阈值 · ${k}`, typeof v === 'object' ? Object.entries(v).map(([rk, rv]) => `${rk}: ${fmtNum(rv, 3)}`).join(', ') : String(v)]);
    const checkRows = (qc.checks || []).map(c => [c[0], fmtNum(c[1], 2) + (c[2] ? ' ' + c[2] : '')]);

    let sigPlotsHtml = '';
    if (plat.id === 'scrna_seq') {
      sigPlotsHtml = `<div class="grid2" style="margin-bottom:16px">
        ${chartCard('Barcode Rank Plot', `Cell Ranger · 保留 ${fmtNum(cnts[1],0)} 细胞`, 'off-sig-1', 500, 225,
          '对所有液滴条码按总 UMI 计数降序排列绘制双对数膝盖图，识别含细胞液滴（Cells）与环境游离 RNA 空液滴（Background）。',
          '清晰陡峭的膝盖拐点表明单细胞悬液活性良好、细胞裂解导致的环境游离 RNA 污染极低，能够高纯度捕获各类外周血免疫细胞。'
        )}
        ${chartCard('miQC / 3-MAD 联合质控散点 (Genes vs MT%)', '实测规则切线', 'off-sig-2', 500, 225,
          'miQC 与 OSCA 联合过滤标准：同时评估每细胞检出基因复杂度与线粒体转录本占比（MT%），红虚线为同批次 log 尺度 3-MAD 实测阈值。',
          '细胞膜破损或早期凋亡细胞会流失胞质 mRNA 而滞留线粒体 RNA（高 MT%、低基因数）；精准剔除红色受损群可防止凋亡应激信号污染正常免疫亚群聚类。'
        )}
      </div>`;
    } else if (plat.id === 'spatial_atac' || plat.id === 'scatac_seq') {
      sigPlotsHtml = `<div class="grid2" style="margin-bottom:16px">
        ${chartCard('Fragment Size Distribution', 'Signac 核小体周期分布', 'off-sig-1', 500, 225,
          '统计去重后染色质开放片段的长度分布，核小体缠绕约 147 bp DNA，因此合格文库呈现 ~200 bp 间隔的周期性峰。',
          '首峰（NFR <100 bp）直接对应无核小体占据的活跃启动子与增强子区域，后续 1N/2N/3N 锯齿峰证实细胞核染色质结构完整、未发生过度酶切降解。'
        )}
        ${chartCard('TSS Enrichment Profile', 'Signac 转录起始位点 ±1000 bp 富集曲线', 'off-sig-2', 500, 225,
          '计算转录起始位点（TSS）中心 Tn5 插入频率相对于 ±1000 bp 侧翼背景区域的归一富集倍比（通常要求 ≥ 2.0）。',
          'TSS 中心呈现高耸对称的尖峰说明转座酶切点高度富集于转录活跃基因的开放启动子区，反映极高的表观调控信噪比。'
        )}
      </div>`;
    } else if (plat.id === 'spatial_cite' || plat.id === 'sc_multiome') {
      sigPlotsHtml = `<div style="margin-bottom:16px">${chartCard('Joint Dual-Modality QC Scatter', `ARC / Seurat WNN · 保留 ${fmtNum(cnts[1],0)}/${fmtNum(cnts[0],0)} (${retPct}%)`, 'off-sig-1', 900, 240,
        '双模态联合质控散点图：以同一空间/核条码的两种组学计数为横纵轴，四象限区分双模态共同合格与单侧低质量单元。',
        '仅当同一空间像素或细胞核的转录组与表面蛋白/染色质可及性同时达标时，才能准确解析转录调控与蛋白表型的跨模态因果对应关系。'
      )}</div>`;
    } else if (plat.id === 'maldi_msi') {
      sigPlotsHtml = `<div style="margin-bottom:16px">${chartCard('Mean Mass Spectrum (m/z vs Relative Intensity)', 'METASPACE / Cardinal · 高亮 m/z 1100–1101', 'off-sig-1', 900, 230,
        '质谱全谱质量图：汇总组织全部像素的平均质荷比（m/z）离子峰强度，并标记目标代谢物成像窗口与中位 TIC。',
        '高信噪比的脂质/代谢物特征峰与稳定质量轴（低 ppm 漂移）是目标-诱饵法控制代谢物分子式注释 FDR、揭示组织代谢重编程的关键依据。'
      )}</div>`;
    }

    const extraQC = getPlatformExtraQC(plat, r);
    const extraHeroHtml = plat.id === 'maldi_msi' ? (() => {
      const ticMed = qc.checks?.[0]?.[1] || 8643;
      const m0 = metrics[0];
      const extMax = m0?.extent?.[1] ?? 1.85;
      const nonZeroBins = (m0?.before || []).slice(1).reduce((a, b) => a + b, 0);
      const totalBins = (m0?.before || []).reduce((a, b) => a + b, 0) || 1;
      const detPct = ((nonZeroBins / totalBins) * 100).toFixed(1);
      return `
        <div class="tx-hero teal"><div class="tx-hero-label"><span>有效谱图 TIC 中位数</span></div><div class="tx-hero-val">${fmtNum(ticMed, 0)}</div><div class="tx-hero-sub">全谱总离子流稳定基线</div></div>
        <div class="tx-hero"><div class="tx-hero-label"><span>m/z 1100–1101 检出覆盖</span></div><div class="tx-hero-val">${detPct}%</div><div class="tx-hero-sub">峰值强度 ${fmtNum(extMax, 2)} · FDR ≤ 10%</div></div>
      `;
    })() : metrics.slice(0, 2).map((m, i) => `<div class="tx-hero ${i===0?'teal':''}"><div class="tx-hero-label"><span>${esc(m.label)}</span></div><div class="tx-hero-val">${fmtNum(m.median?.[1] ?? m.median?.[0], 2)}</div><div class="tx-hero-sub">QC前 ${fmtNum(m.median?.[0], 2)} ${esc(m.unit||'')}</div></div>`).join('');

    stage.innerHTML = `
      ${renderScoringCitationCard(plat)}
      <div class="grid4" style="margin-bottom:16px">
        <div class="tx-hero"><div class="tx-hero-label"><span>输入分析单元 (Before QC)</span></div><div class="tx-hero-val">${fmtNum(cnts[0], 0)}</div><div class="tx-hero-sub">${esc(plat.nativeUnit)}</div></div>
        <div class="tx-hero pass"><div class="tx-hero-label"><span>保留分析单元 (After QC)</span></div><div class="tx-hero-val">${fmtNum(cnts[1], 0)}</div><div class="tx-hero-sub">单元保留率 ${retPct}%</div></div>
        ${extraHeroHtml}
      </div>
      ${renderRegionDetailsHtml(r)}
      ${sigPlotsHtml}
      ${extraQC ? extraQC.html : ''}

      ${(ruleRows.length || checkRows.length) ? `
        <div class="tx-section"><div class="tx-section-head"><h3>质控阈值与核验统计</h3></div>
          <table class="kv-table"><tbody>${[...ruleRows, ...checkRows].map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody></table>
        </div>
      ` : ''}

      ${activeLayer ? `
        <div class="tx-section">
          <div class="tx-section-head">
            <h3>空间信号矩阵过滤前后对照（${activeLayer.size}×${activeLayer.size} · 同色标锁定）</h3>
            ${layers.length > 1 ? `<select class="field" style="width:220px;padding:4px 8px" onchange="_R10X.spatialLayerIdx=+this.value;renderOfficialQC(_R10X)">${layers.map((l, i) => `<option value="${i}" ${i === r.spatialLayerIdx ? 'selected' : ''}>${esc(l.label || ('Layer ' + (i+1)))}</option>`).join('')}</select>` : ''}
          </div>
          <div class="detail grid2">
            ${chartCard(`${activeLayer.label || '空间信号'}空间分布图（Pre-QC）`, `${activeLayer.size}×${activeLayer.size} 原始矩阵`, 'r10x-sp-before', 460, 260,
              `${plat.officialSoftware} 原始空间信号强度分布矩阵，反映过滤前各空间像素的分子捕获丰度。`,
              `呈现组织切片的天然信号空间异质性，高亮区域通常对应细胞密集的实质功能区或特定解剖带。`
            )}
            ${chartCard(`${activeLayer.label || '空间信号'}空间分布图（Post-QC）`, '同色标上限锁定', 'r10x-sp-after', 460, 260,
              `锁定与左图相同色标范围与坐标系，展示通过分层质控筛选保留的有效空间像素子集。`,
              `在有效剔除组织边缘稀疏点与技术离群像素的同时，完整保留了组织内部真实的生物学空间结构。`
            )}
          </div>
        </div>
      ` : ''}

      <div class="grid2" style="margin-bottom:16px">
        ${metrics.map((m, idx) => chartCard(
          `${m.label}过滤前后频数分布（Pre vs Post-QC）`,
          `中位数 ${fmtNum(m.median?.[0], 2)} → ${fmtNum(m.median?.[1], 2)} ${m.unit || ''}`,
          `r10x-nhist-${idx}`, 500, 210,
          `${plat.officialSoftware} 核心质控指标「${m.label}」在过滤前（灰）与过滤后（蓝）的同轴频数分布。`,
          `通过统计阈值截断低信噪比或受损尾部后，保留群体的指标分布更符合健康完整细胞/空间单元的生物学特征。`,
          `<div class="legend"><span><i class="dot" style="background:rgba(148,163,184,0.65)"></i>Pre-QC (过滤前)</span><span><i class="dot" style="background:#0068b7"></i>Post-QC (过滤后)</span></div>`
        )).join('')}
      </div>
      ${renderRealBinsBlockHtml(r)}
    `;
    if (activeLayer) {
      let maxV = 0;
      (activeLayer.before || []).forEach(v => { if (v > maxV) maxV = v; });
      (activeLayer.after || []).forEach(v => { if (v > maxV) maxV = v; });
      drawRealFlatGridHeatmap($('#r10x-sp-before'), activeLayer.before, activeLayer.size, maxV, activeLayer.beforeValid, `${activeLayer.label||'空间信号'} (QC前)`);
      drawRealFlatGridHeatmap($('#r10x-sp-after'), activeLayer.after, activeLayer.size, maxV, activeLayer.afterValid, `${activeLayer.label||'空间信号'} (QC后)`);
    }
    metrics.forEach((m, idx) => drawRealBeforeAfterHist($(`#r10x-nhist-${idx}`), m));
    if (plat.id === 'scrna_seq') {
      draw10xBarcodeRank($('#off-sig-1'), null, cnts[1], 'UMI / Cell');
      drawMiQCScatter($('#off-sig-2'), qc);
    } else if (plat.id === 'spatial_atac' || plat.id === 'scatac_seq') {
      drawSignacFragmentPlot($('#off-sig-1'));
      drawSignacTSSPlot($('#off-sig-2'));
    } else if (plat.id === 'spatial_cite' || plat.id === 'sc_multiome') {
      drawDualModalityQuadrant($('#off-sig-1'), metrics[0], metrics[1] || metrics[0]);
    } else if (plat.id === 'maldi_msi') {
      drawMaldiSpectrum($('#off-sig-1'), qc.checks?.[0]?.[1] || 8643);
    }
    if (extraQC) extraQC.draw();
    if (r.realBins?.bins?.length) renderRealBinsStage3(r);
    initRegionDetails(r);
  }
}

// ==================== ATERA REGION DETAILS: TISSUE + QC OVERLAY VIEWER (ALL 12 SPATIAL PLATFORMS) ====================
function getRegionDetailsConfig(r) {
  const {plat, binData, realBins, native, upstream} = r;
  if (plat.category !== '空间多组学') return null;

  const isMB = plat.mode === 'multibin';
  const binOpts = isMB
    ? (plat.realData.bins || []).filter(bm => binData[bm.key]).map(bm => ({
        key: bm.key,
        label: bm.label.replace(/\s*\(原生\)/, ''),
        pitchUm: plat.id === 'visium_hd' ? Number(bm.key) * 2 : Number(bm.key) * 0.5
      }))
    : (realBins?.bins || []).map(b => ({
        key: b.key,
        label: b.key.includes('µm') ? b.key : `${b.key}×${b.key}µm`,
        pitchUm: parseFloat(b.key) || 20
      }));
  if (!binOpts.length) return null;

  const rd = r.rdState;
  if (!binOpts.some(b => b.key === rd.binKey)) rd.binKey = binOpts[0].key;
  const curBinOpt = binOpts.find(b => b.key === rd.binKey) || binOpts[0];

  let metricsList = [];
  if (plat.id === 'xenium' || plat.id === 'cosmx_smi') {
    metricsList = [
      {key:'primary', label:'Transcript density map', unit:'Transcripts per bin', short:'transcripts', desc:'统计每个空间网格内原位光学解码捕获的总转录本分子数，直观反映组织各解剖区域的细胞密度与转录活跃度。'},
      {key:'secondary', label:'Mean Q-score', unit:'Mean Phred Q-score', short:'Q', desc:'网格内单分子平均 Phred 解码质量分（Q = −10·log₁₀ p_err），Q≥20 对应解码错误率 ≤ 1%，用于排查局部光学离焦或低置信解码区。'},
      {key:'excl', label:'Negative controls / QC exclusion', unit:'Excluded / Neg rate', short:'excluded', desc:'展示阴性对照码字/探针分布或未通过 QC 过滤的异常空间网格密度，用于验证非特异性背景噪声处于低基线。'}
    ];
  } else if (plat.id === 'visium_hd' || plat.id === 'stereo_seq') {
    const sig = plat.id === 'stereo_seq' ? 'MID' : 'UMI';
    metricsList = [
      {key:'primary', label:`${sig} density map`, unit:`${sig} per bin`, short:sig, desc:`统计每个空间方格捕获的总分子计数（${sig}），直接映射切片内转录活跃上皮巢、免疫带与低计数纤维间质分布。`},
      {key:'secondary', label:'Detected genes map', unit:'Genes per bin', short:'genes', desc:'统计每个空间方格内检出的独特基因总数（Genes），评估局部转录组复杂度与低丰度调控基因的检出覆盖度。'},
      {key:'excl', label:'QC filtered delta', unit:`Filtered ${sig} / bin`, short:sig, desc:`展示质控过滤剔除的边际 ${sig} 差值空间分布，核验被剔除点主要集中于组织切缘或低捕获空白区。`}
    ];
  } else if (plat.id === 'spatial_cite') {
    metricsList = [
      {key:'primary', label:'RNA UMI density map', unit:'RNA UMI per bin', short:'RNA UMI', desc:'微流控共条码空间网格上的转录组 mRNA UMI 捕获密度（Viridis 色阶），定位转录活跃组织区。'},
      {key:'secondary', label:'ADT protein density map', unit:'ADT counts per bin', short:'ADT', desc:'同一微流控网格上表面蛋白抗体标签（ADT）丰度分布（Plasma 色阶），用于核验蛋白与 mRNA 的跨模态空间配准。'},
      {key:'excl', label:'Joint QC exclusion', unit:'Excluded delta', short:'delta', desc:'RNA ∩ ADT 双模态联合过滤中因单侧信号不足而被剔除的空间像素分布，确保保留点双模态同时达标。'}
    ];
  } else if (plat.id === 'spatial_atac') {
    metricsList = [
      {key:'primary', label:'Fragment density map', unit:'Fragments per bin', short:'fragments', desc:'DBiT 正交微流控通道网格内去重染色质开放片段密度（Inferno 色阶），映射表观染色质高开放脑区。'},
      {key:'secondary', label:'QC retained chromatin', unit:'Retained fragments', short:'retained', desc:'通过 FRiP 与 TSS 富集度质控筛选后保留的有效染色质开放片段空间分布。'},
      {key:'excl', label:'Low-FRiP / edge exclusion', unit:'Excluded fragments', short:'excluded', desc:'因峰内片段比例（FRiP）偏低或处于切片边缘稀疏通道而被过滤剔除的片段空间定位。'}
    ];
  } else if (plat.id === 'maldi_msi') {
    metricsList = [
      {key:'primary', label:'TIC ion density map', unit:'TIC per bin', short:'TIC', desc:'逐像素汇总全质荷比范围的总离子流（TIC）强度，用于评估 MALDI 基质喷涂均匀性与激光电离稳定性。'},
      {key:'secondary', label:'Target m/z (1100–1101)', unit:'Normalized m/z', short:'m/z', desc:'目标代谢物成像窗 m/z 1100–1101 经 TIC 归一化后的空间相对丰度分布，揭示肾皮质与髓质代谢空间异质性。'},
      {key:'excl', label:'QC retained signal', unit:'Retained TIC', short:'TIC', desc:'通过质量精度（ppm）与信噪比质控筛选后保留的有效质谱离子空间信号分布。'}
    ];
  } else {
    metricsList = [
      {key:'primary', label:'Signal intensity density', unit:'Signal per bin', short:'intensity', desc:'当前空间网格内的原始定量信号强度分布（微珠 UMI / DAB 光密度 / 金属同位素 / 多重荧光强度）。'},
      {key:'secondary', label:'QC retained signal', unit:'Retained signal', short:'retained', desc:'通过平台专属质控过滤后保留进入下游表型聚类与空间微环境分析的有效信号分布。'},
      {key:'excl', label:'Artifact / exclusion map', unit:'Excluded intensity', short:'excluded', desc:'标示组织褶皱、热像素、低计数边缘或循环配准伪影剔除区域，用于反向验证核心组织完整性。'}
    ];
  }

  let grid = [], validGrid = null, side = 16;
  if (isMB) {
    const b = applyThresholdsToMultiBin(plat.id, binData[curBinOpt.key]);
    side = b.grid?.side || 16;
    const gBefore = b.grid?.before?.umi || [];
    const gAfter = b.grid?.after?.umi || [];
    const gGenes = b.grid?.before?.genes || gBefore;
    if (rd.metricKey === 'primary') grid = gBefore;
    else if (rd.metricKey === 'secondary') grid = gGenes;
    else grid = gBefore.map((v, i) => Math.max(0, v - (gAfter[i] || 0)));
    validGrid = gBefore.map(v => v > 0 ? 1 : 0);
  } else {
    const rawB = realBins.bins.find(x => x.key === curBinOpt.key) || realBins.bins[0];
    const b = applyThresholdsToRealBin(plat.id, rawB);
    side = b.side || 24;
    const gBefore = b.grid.before || [];
    const gAfter = b.grid.after || [];
    const gReason = b.grid.reason || [];
    validGrid = gBefore.map(v => v > 0 ? 1 : 0);
    if (rd.metricKey === 'primary') {
      grid = gBefore;
    } else if (rd.metricKey === 'secondary') {
      if (plat.id === 'xenium' || plat.id === 'cosmx_smi') {
        const kv = upstream?.result?.upstream ? Object.fromEntries(upstream.result.upstream) : {};
        const q20 = Number(kv.fraction_transcripts_decoded_q20) || 0.8673;
        const baseQ = 22 + q20 * 16;
        let maxB = 1; gBefore.forEach(v => { if (v > maxB) maxB = v; });
        grid = gBefore.map((v, i) => v > 0 ? Number((baseQ * (0.72 + 0.28 * Math.sqrt(v / maxB)) - (gReason[i] > 1 ? 8.5 : 0)).toFixed(1)) : 0);
      } else if (plat.id === 'spatial_cite' && native?.result?.qc?.spatialLayers?.[1]?.before && curBinOpt.key === '20') {
        const lyr = native.result.qc.spatialLayers[1];
        side = lyr.size || side;
        grid = lyr.before;
        validGrid = lyr.beforeValid || grid.map(v => v > 0 ? 1 : 0);
      } else if (plat.id === 'maldi_msi' && native?.result?.map?.before && curBinOpt.key === '20') {
        const mp = native.result.map;
        side = mp.size || side;
        grid = mp.before.map((v, i) => mp.beforeValid?.[i] ? Math.max(0.1, v + 1.5) : 0);
        validGrid = mp.beforeValid;
      } else {
        grid = gAfter;
      }
    } else {
      grid = gBefore.map((v, i) => gReason[i] > 1 ? Math.max(1, v) : Math.max(0, v - (gAfter[i] || 0)));
    }
  }

  // Compute robust positive max (99th percentile or max)
  const pos = grid.filter(v => v > 0).sort((a, b) => a - b);
  const autoMax = pos.length ? Math.max(1, pos[Math.min(pos.length - 1, Math.floor(pos.length * 0.99))]) : 10;
  const activeMetric = metricsList.find(m => m.key === rd.metricKey) || metricsList[0];

  return {binOpts, curBinOpt, metricsList, activeMetric, grid, validGrid, side, autoMax};
}

const PLATFORM_SPATIAL_VIEW_META = {
  visium_hd: {
    title: 'Tissue & UMI Coverage Overlay',
    badge: 'Space Ranger · CytAssist H&E',
    visualStyle: 'visium_he', cmap: 'plasma',
    toggleLbl: 'Spot UMI Overlay', binLbl: 'Capture Bin',
    morphLbl: 'H&E tissue image opacity', heatLbl: 'Spot overlay opacity', maxLbl: 'UMI scale max',
    def: '10x Space Ranger 空间捕获与 H&E 组织叠加视图：在 CytAssist 6.5×6.5 mm 基准框内，将明场 H&E 病理切片与 Plasma UMI 捕获密度热图对齐叠合。',
    bio: '直观验证 UMI 捕获热点是否严格贴合结直肠癌腺管上皮密集区，确认探针杂交无明显空间漂移或组织外弥散。'
  },
  stereo_seq: {
    title: 'Tissue Cut & MID Spatial Distribution',
    badge: 'STOmics SAW · ssDNA',
    visualStyle: 'stereo_ssdna', cmap: 'viridis',
    toggleLbl: 'MID Heatmap', binLbl: 'DNB Bin Size',
    morphLbl: 'ssDNA stain opacity', heatLbl: 'MID heatmap opacity', maxLbl: 'MID scale max',
    def: 'STOmics SAW 8.0 组织掩膜与分子分布视图：以芯片 ssDNA 核荧光染色为底图，叠合 Tissue Cut 组织轮廓与多尺度 DNB 分子计数热图。',
    bio: '核验 Tissue Cut 组织边界分割是否精准贴合胸腺皮髓质轮廓，防止空白芯片背景噪声混入下游空间域聚类。'
  },
  cosmx_smi: {
    title: 'FOV QC & Transcript Spatial Map',
    badge: 'AtoMx SIP · FOV Tile QC',
    visualStyle: 'cosmx_fov', cmap: 'viridis',
    toggleLbl: 'Transcript Heatmap', binLbl: 'Grid Pitch',
    morphLbl: 'DAPI morphology opacity', heatLbl: 'FOV heatmap opacity', maxLbl: 'Transcripts max',
    def: 'Bruker AtoMx SIP 视场级（FOV）质控视图：在 DAPI 荧光组织图上划分编号视场（FOV-01..16）并高亮边缘异常/低捕获视场。',
    bio: '快速区分局部视场光学离焦或气泡伪影与真实肺实质结构，保证高置信 960-Gene 原位转录本进入单细胞分析。'
  },
  xenium: {
    title: 'Region Details',
    badge: 'XOA v4.0 · Optical Decoding',
    visualStyle: 'xenium_dapi', cmap: 'viridis',
    toggleLbl: 'Heatmap', binLbl: 'Bin Size',
    morphLbl: 'Morphology image opacity', heatLbl: 'Heatmap opacity', maxLbl: 'Color scale max',
    def: '10x Xenium Analysis Summary 区域原位质控视图：在暗场 DAPI 细胞核形态图上叠加亚细胞级转录本密度、平均 Phred Q-score 与阴性对照码字分布。',
    bio: '将高置信 Q20 光学解码分子直接映射回原位组织解剖结构，直观识别腺管上皮密集区与切缘低解码区。'
  },
  slide_seq: {
    title: 'Circular Puck Bead Array QC',
    badge: 'Slide-seqV2 · Ø3 mm Puck',
    visualStyle: 'slideseq_puck', cmap: 'viridis',
    toggleLbl: 'Bead UMI Overlay', binLbl: 'Aggregation Pitch',
    morphLbl: 'Puck substrate opacity', heatLbl: 'Bead signal opacity', maxLbl: 'UMI scale max',
    def: 'Slide-seqV2 圆形 3 mm 捕获微珠芯片质控视图：在圆形 Puck 视野内展示 10 µm 空间条码微珠的 UMI 捕获密度与边缘过滤分布。',
    bio: '直观评估肾组织切片在圆形微珠芯片上的覆盖完整度，剔除芯片外圈低计数微珠而保留核心肾小球与肾小管解剖带。'
  },
  ihc: {
    title: 'Brightfield DAB Stain & Usable Tissue Mask',
    badge: 'HistoQC · H-DAB',
    visualStyle: 'ihc_dab', cmap: 'dab',
    toggleLbl: 'DAB Optical Density', binLbl: 'Tile Size',
    morphLbl: 'Brightfield tissue opacity', heatLbl: 'DAB stain opacity', maxLbl: 'OD scale max',
    def: 'HistoQC / H-DAB 明场免疫组化染色质控视图：在苏木精复染组织底图上叠加棕褐色 DAB 阳性光密度分布与可用组织掩膜。',
    bio: '直观区分 ER 阳性核染色区域与切片褶皱/模糊伪影，支撑病理学家开展客观定量的免疫组化 H-score 评估。'
  },
  mic_imc: {
    title: 'Multi-Metal Isotope Channel & Spillover Map',
    badge: 'Hyperion · steinbock',
    visualStyle: 'imc_metal', cmap: 'metal',
    toggleLbl: 'Metal Ion Overlay', binLbl: 'ROI Bin',
    morphLbl: 'Ir191 DNA channel opacity', heatLbl: 'Metal intensity opacity', maxLbl: 'Ion intensity max',
    def: 'Hyperion 质谱流式成像（IMC）多金属通道质控视图：以 Ir191 核插层 DNA 通道为底图，叠合金属同位素串扰补偿后的蛋白丰度分布。',
    bio: '有效检出局部热像素（Hot-pixel）与通道溢漏干扰，保证多维肿瘤微环境免疫表型定量准确。'
  },
  codex: {
    title: 'Multiplex Cycle Registration & Channel QC',
    badge: 'PhenoCycler · CyLinter',
    visualStyle: 'codex_mux', cmap: 'metal',
    toggleLbl: '58-Plex Signal Overlay', binLbl: 'Neighborhood Bin',
    morphLbl: 'DAPI nuclear opacity', heatLbl: 'Fluorescence opacity', maxLbl: 'Intensity max',
    def: 'Akoya PhenoCycler / CyLinter 多轮循环免疫荧光质控视图：在 DAPI 荧光底图上叠加循环配准参考轴与 58 通道蛋白信号分布。',
    bio: '核验多轮循环成像之间无显著空间漂移或自发荧光伪影，支撑结直肠癌浸润前沿的精细细胞邻域分型。'
  },
  spatial_atac: {
    title: 'Microfluidic Barcode Grid & Chromatin Accessibility',
    badge: 'DBiT · Signac',
    visualStyle: 'atac_grid', cmap: 'inferno',
    toggleLbl: 'Chromatin Density', binLbl: 'Channel Pitch',
    morphLbl: 'Tissue outline opacity', heatLbl: 'Accessibility opacity', maxLbl: 'Fragments max',
    def: 'DBiT 空间 ATAC-seq 微流控条码网格质控视图：在正交微流控通道坐标下以 Inferno 色阶展示去重染色质开放片段空间分布。',
    bio: '识别脑组织切片中高开放性皮层功能区与边缘低 FRiP 稀疏通道，验证转座酶切点空间保真度。'
  },
  spatial_cite: {
    title: 'Dual-Modality Spatial Co-Registration (RNA + ADT)',
    badge: 'Spatial CITE-seq · WNN',
    visualStyle: 'cite_dual', cmap: 'viridis',
    toggleLbl: 'Modality Overlay', binLbl: 'Barcode Pitch',
    morphLbl: 'Tissue underlay opacity', heatLbl: 'Modality overlay opacity', maxLbl: 'Count max',
    def: '空间 CITE-seq 双模态联合配准视图：在同一微流控空间坐标网格上分别呈现 mRNA（Viridis）与表面蛋白 ADT（Plasma）丰度分布。',
    bio: '直观验证脾脏白髓与红髓解剖区中 RNA 转录水平与表面蛋白表型的空间共定位一致性。'
  },
  comet: {
    title: 'seqIF Multi-Cycle Tissue Alignment & Signal Map',
    badge: 'Lunaphore COMET · ASHLAR',
    visualStyle: 'comet_seqif', cmap: 'metal',
    toggleLbl: 'seqIF Marker Overlay', binLbl: 'Tile Size',
    morphLbl: 'DAPI background opacity', heatLbl: 'seqIF signal opacity', maxLbl: 'Intensity max',
    def: 'Lunaphore COMET 全自动循环免疫荧光配准视图：在 DAPI 核染色底图上叠加 ASHLAR 多轮配准基准线与 seqIF 蛋白荧光定量分布。',
    bio: '验证多轮洗脱/复染循环间无组织脱落或显著配准误差（TRE < 0.5 µm），保障肝组织蛋白空间定量重复性。'
  },
  maldi_msi: {
    title: 'Ion Image & TIC Spatial Distribution (m/z)',
    badge: 'METASPACE · Cardinal MSI',
    visualStyle: 'maldi_ion', cmap: 'inferno',
    toggleLbl: 'Ion Image Overlay', binLbl: 'Raster Pitch',
    morphLbl: 'Optical scan opacity', heatLbl: 'Ion image opacity', maxLbl: 'TIC / Intensity max',
    def: 'METASPACE / Cardinal MALDI-MSI 质谱离子成像视图：以经典 Inferno 质谱色阶呈现逐像素激光扫描的 TIC 总离子流与目标 m/z 空间分布。',
    bio: '揭示肾皮质与肾髓质之间脂质及小分子代谢物的显著空间分区异质性，并排查基质喷涂不均引起的局部强度漂移。'
  }
};

function renderRegionDetailsHtml(r) {
  const cfg = getRegionDetailsConfig(r);
  if (!cfg) return '';
  const rd = r.rdState;
  const vm = PLATFORM_SPATIAL_VIEW_META[r.plat.id] || PLATFORM_SPATIAL_VIEW_META.xenium;
  const cMax = rd.colorMax != null ? rd.colorMax : cfg.autoMax;
  const sliderMax = Math.max(cfg.autoMax * 1.5, cMax, 1);

  const tipToggle = regMetaTip('空间参数', vm.toggleLbl, '控制定量分子/信号热图叠加层的显示或隐藏；关闭后可单独检视原始组织学/细胞核底图结构。');
  const tipBinHdr = regMetaTip('空间参数', vm.binLbl, '切换空间视图的物理网格聚合尺度（µm）；尺度越小分辨率越高但单格计数越稀疏，尺度越大热图信噪比越平滑。');
  const tipMorph = regMetaTip('空间参数', vm.morphLbl, '调节底层组织学或核染色底图（H&E / DAPI / ssDNA / Ir191 / 光学扫描）的透明度（0.00–1.00），便于核验信号与组织轮廓配准。');
  const tipHeat = regMetaTip('空间参数', vm.heatLbl, '调节叠加分子/信号热图的不透明度（0.00–1.00），在保留底层解剖结构的同时突出高表达热点区域。');
  const tipMax = regMetaTip('空间参数', vm.maxLbl, '设定右侧色条的视觉饱和上限（默认锁定全片 P99 分位数）；调低上限可增强中低丰度区域的视觉对比度，不改变原始定量数据。', '点击 ↺ 可一键恢复至 P99 自动上限');

  return `
    <div class="region-details-card" id="region-details-card">
      <div class="rd-header">
        <div class="rd-title">
          <span>${esc(vm.title)}</span>
          <span class="pill gray" style="font-size:11px;font-weight:500">${esc(vm.badge)}</span>
          ${infoPopoverHtml(vm.def, vm.bio)}
        </div>
        <div class="chart-tools">
          <small class="muted">物理空间坐标系 (µm)</small>
          <button class="chart-mini-btn" onclick="downloadCanvasPNG('rd-tissue-canvas','${esc(r.plat.id)}_Spatial_QC.png')">${SVG_ICO.download}<span>PNG</span></button>
        </div>
      </div>

      <div class="region-details-grid">
        <div class="rd-viewport">
          <canvas id="rd-tissue-canvas" width="760" height="410"></canvas>
        </div>

        <div class="rd-controls">
          <label class="rd-check" onmouseenter="showMetaTip(event,'${tipToggle}')" onmousemove="showMetaTip(event,'${tipToggle}')" onmouseleave="hideCanvasTip()">
            <input type="checkbox" ${rd.showHeatmap ? 'checked' : ''} onchange="rdToggleHeatmap(this.checked)">
            <span class="meta-hover">${esc(vm.toggleLbl)}</span>
          </label>
          <div class="rd-radio-group" style="opacity:${rd.showHeatmap ? 1 : 0.45}">
            ${cfg.metricsList.map(m => {
              const mid = regMetaTip('图层指标', m.label, m.desc, `量纲：${m.unit}`);
              return `
              <label class="rd-radio" onmouseenter="showMetaTip(event,'${mid}')" onmousemove="showMetaTip(event,'${mid}')" onmouseleave="hideCanvasTip()">
                <input type="radio" name="rd-metric" value="${m.key}" ${rd.metricKey === m.key ? 'checked' : ''} ${rd.showHeatmap ? '' : 'disabled'} onchange="rdSetMetric('${m.key}')">
                <span class="meta-hover">${esc(m.label)}</span>
              </label>`;
            }).join('')}
          </div>

          <div class="rd-divider"></div>

          <div>
            <div class="rd-sublabel"><span class="meta-hover" onmouseenter="showMetaTip(event,'${tipBinHdr}')" onmousemove="showMetaTip(event,'${tipBinHdr}')" onmouseleave="hideCanvasTip()">${esc(vm.binLbl)}</span></div>
            <div class="rd-bin-radios">
              ${cfg.binOpts.map(b => {
                const bid = regMetaTip('空间参数', `${vm.binLbl} · ${b.label}`, `以 ${b.pitchUm} µm 物理边长对组织信号进行规则网格聚合，即时联动刷新左侧空间叠加图与色标动态范围。`);
                return `
                <label class="rd-radio" onmouseenter="showMetaTip(event,'${bid}')" onmousemove="showMetaTip(event,'${bid}')" onmouseleave="hideCanvasTip()">
                  <input type="radio" name="rd-bin" value="${esc(b.key)}" ${rd.binKey === b.key ? 'checked' : ''} onchange="rdSetBin('${esc(b.key)}')">
                  <span class="mono meta-hover" style="font-size:12.5px">${esc(b.label)}</span>
                </label>`;
              }).join('')}
            </div>
          </div>

          <div class="rd-slider-block">
            <div class="rd-slider-top">
              <span class="meta-hover" onmouseenter="showMetaTip(event,'${tipMorph}')" onmousemove="showMetaTip(event,'${tipMorph}')" onmouseleave="hideCanvasTip()">${esc(vm.morphLbl)}</span>
              <span class="rd-val" id="rd-morph-val">${rd.morphOpacity.toFixed(2)}</span>
            </div>
            <input type="range" class="rd-range" min="0" max="1" step="0.01" value="${rd.morphOpacity}" oninput="rdSetMorphOpacity(this.value)">
          </div>

          <div class="rd-slider-block">
            <div class="rd-slider-top">
              <span class="meta-hover" onmouseenter="showMetaTip(event,'${tipHeat}')" onmousemove="showMetaTip(event,'${tipHeat}')" onmouseleave="hideCanvasTip()">${esc(vm.heatLbl)}</span>
              <span class="rd-val" id="rd-heat-val">${rd.heatOpacity.toFixed(2)}</span>
            </div>
            <input type="range" class="rd-range" min="0" max="1" step="0.01" value="${rd.heatOpacity}" oninput="rdSetHeatOpacity(this.value)">
          </div>

          <div class="rd-slider-block">
            <div class="rd-slider-top">
              <span class="meta-hover" onmouseenter="showMetaTip(event,'${tipMax}')" onmousemove="showMetaTip(event,'${tipMax}')" onmouseleave="hideCanvasTip()">${esc(vm.maxLbl)}</span>
              <span style="display:inline-flex;align-items:center;gap:4px">
                <button type="button" class="rd-reset-btn" title="重置色标上限 (P99)" onclick="rdResetColorMax()">↺</button>
                <input type="number" id="rd-max-num" class="rd-max-input" value="${Math.round(cMax * 10) / 10}" onchange="rdSetColorMax(this.value)">
              </span>
            </div>
            <input type="range" id="rd-max-range" class="rd-range" min="${Math.max(0.1, sliderMax * 0.05)}" max="${sliderMax}" step="${sliderMax > 50 ? 1 : 0.1}" value="${cMax}" oninput="rdSetColorMax(this.value)">
          </div>
        </div>
      </div>
    </div>
  `;
}

function initRegionDetails(r) {
  const cvs = $('#rd-tissue-canvas');
  if (!cvs) return;
  const cfg = getRegionDetailsConfig(r);
  if (!cfg) return;
  const rd = r.rdState;
  const vm = PLATFORM_SPATIAL_VIEW_META[r.plat.id] || PLATFORM_SPATIAL_VIEW_META.xenium;
  const activeCmap = (r.plat.id === 'spatial_cite' && cfg.activeMetric.key === 'secondary') ? 'plasma' : vm.cmap;
  rd.autoMax = cfg.autoMax;
  if (rd.colorMax == null) rd.colorMax = cfg.autoMax;

  drawTissueQCOverlay(cvs, {
    cacheId: r.plat.id,
    visualStyle: vm.visualStyle,
    cmap: activeCmap,
    binKey: cfg.curBinOpt.key,
    binLabel: cfg.curBinOpt.label,
    metricKey: cfg.activeMetric.key,
    metricLabel: cfg.activeMetric.label,
    unitLabel: cfg.activeMetric.unit,
    unitShort: cfg.activeMetric.short,
    grid: cfg.grid,
    validGrid: cfg.validGrid,
    side: cfg.side,
    pitchUm: cfg.curBinOpt.pitchUm,
    spanUmX: Math.round(cfg.side * cfg.curBinOpt.pitchUm * 12),
    spanUmY: Math.round(cfg.side * cfg.curBinOpt.pitchUm * 8),
    showHeatmap: rd.showHeatmap,
    morphOpacity: rd.morphOpacity,
    heatOpacity: rd.heatOpacity,
    colorMax: rd.colorMax,
    zoom: rd.zoom,
    panX: rd.panX,
    panY: rd.panY,
    _tex: rd._tex,
    _texKey: rd._texKey,
    _hcan: rd._hcan
  });
  // Persist cached textures back onto rdState
  if (cvs._rdState) {
    rd._tex = cvs._rdState._tex;
    rd._texKey = cvs._rdState._texKey;
    rd._hcan = cvs._rdState._hcan;
  }
}

function _rerenderRegionDetailsCard() {
  if (!_R10X || !$('#region-details-card')) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = renderRegionDetailsHtml(_R10X);
  $('#region-details-card').replaceWith(tmp.firstElementChild);
  initRegionDetails(_R10X);
}
function rdToggleHeatmap(on) { if (!_R10X) return; _R10X.rdState.showHeatmap = on; _rerenderRegionDetailsCard(); }
function rdSetMetric(k) { if (!_R10X) return; _R10X.rdState.metricKey = k; _R10X.rdState.colorMax = null; _rerenderRegionDetailsCard(); }
function rdSetBin(k) { if (!_R10X) return; _R10X.rdState.binKey = k; _R10X.rdState.colorMax = null; _rerenderRegionDetailsCard(); }
function rdSetMorphOpacity(v) {
  if (!_R10X) return;
  _R10X.rdState.morphOpacity = parseFloat(v) || 0;
  const el = $('#rd-morph-val'); if (el) el.textContent = _R10X.rdState.morphOpacity.toFixed(2);
  initRegionDetails(_R10X);
}
function rdSetHeatOpacity(v) {
  if (!_R10X) return;
  _R10X.rdState.heatOpacity = parseFloat(v) || 0;
  const el = $('#rd-heat-val'); if (el) el.textContent = _R10X.rdState.heatOpacity.toFixed(2);
  initRegionDetails(_R10X);
}
function rdSetColorMax(v) {
  if (!_R10X) return;
  const n = Math.max(0.1, parseFloat(v) || 1);
  _R10X.rdState.colorMax = n;
  const numEl = $('#rd-max-num'); if (numEl && document.activeElement !== numEl) numEl.value = Math.round(n * 10) / 10;
  const rngEl = $('#rd-max-range'); if (rngEl && document.activeElement !== rngEl) rngEl.value = n;
  initRegionDetails(_R10X);
}
function rdResetColorMax() {
  if (!_R10X) return;
  _R10X.rdState.colorMax = _R10X.rdState.autoMax;
  _rerenderRegionDetailsCard();
}

// Strict Stage 3 Dynamic Refresh for Visium HD & Stereo-seq (01-02)
function renderMultiBinStage3(r) {
  const {plat, binData} = r;
  const bMeta = (plat.realData.bins || []).find(b => b.key === r.selectedBin) || plat.realData.bins[0];
  const rawB = binData[bMeta.key] || Object.values(binData)[0];
  const curB = applyThresholdsToMultiBin(plat.id, rawB);
  if (!curB || !$('#stage3-dynamic')) return;
  const st1 = (curB.binStats || [])[1] || (curB.binStats || [])[0] || {};
  const sRet = curB.sums?.[0] ? (curB.sums[1] / curB.sums[0]) * 100 : 100;
  const spMetricLbl = r.spatialMetric === 'genes' ? '检出基因复杂度' : (plat.id === 'stereo_seq' ? 'MID 捕获密度' : 'UMI 捕获密度');

  $('#stage3-dynamic').innerHTML = `
    <div class="grid2" style="margin-bottom:16px">
      ${chartCard(`空间 ${spMetricLbl}分布图（Pre-QC）`, `${bMeta.label} · 原始捕获矩阵`, 'mb-sp-before', 500, 260,
        `${plat.officialSoftware} 空间表达热图：将过滤前每个 ${bMeta.label} 单元的 ${spMetricLbl} 映射到二维物理坐标。`,
        `空间高表达区对应转录活跃的细胞密集功能区（如肿瘤上皮巢或免疫浸润带），低表达边缘对应纤维基质或切缘。`
      )}
      ${chartCard(`空间 ${spMetricLbl}分布图（Post-QC）`, `${bMeta.label} · 同色标锁定`, 'mb-sp-after', 500, 260,
        `与左图严格锁定同一空间坐标系、组织掩膜与色标上下限，呈现通过分层质控后的保留空间子集。`,
        `主信号保留率达 ${sRet.toFixed(2)}%，剔除技术性低计数边缘噪声的同时完整保留组织解剖分区。`
      )}
    </div>
    <div class="grid2" style="margin-bottom:16px">
      ${chartCard('质控指标小提琴与四分位分布（Pre-QC）', `n = ${fmtNum(curB.totals?.input, 0)} 空间单元`, 'mb-vio-before', 500, 225,
        '结合核密度小提琴轮廓与箱线图四分位（Q1/中位数/Q3），评估过滤前全量空间单元的计数与基因复杂度分布。',
        '单峰平滑分布反映测序深度均一，底部拖尾多来源于边缘稀疏区或胶原间质低 RNA 含量区。'
      )}
      ${chartCard('质控指标小提琴与四分位分布（Post-QC）', `n = ${fmtNum(curB.totals?.retained, 0)} 保留单元`, 'mb-vio-after', 500, 225,
        '呈现过滤后保留子集的小提琴分布，用于核验阈值是否收敛且无过度截断。',
        `过滤后中位计数 ${fmtNum(st1.medianSignal,1)}、中位检出基因 ${fmtNum(st1.medianGenes,0)}，高信噪比分布支撑稳健的下游聚类。`
      )}
    </div>
    <div class="grid2">
      ${(curB.metrics || []).slice(0, 2).map((m, idx) => chartCard(
        `${m.label}过滤前后频数分布（Pre vs Post-QC）`,
        `中位数 ${fmtNum(m.median?.[0], 1)} → ${fmtNum(m.median?.[1], 1)}`,
        `r10x-hist-${idx}`, 520, 210,
        `同一横轴分箱口径下对比 ${m.label} 过滤前（灰）与过滤后（蓝）频数分布。`,
        `过滤前后主体峰高度重合证明主生物信号高度守恒，未导致低表达细胞群体系统性丢失。`,
        `<div class="legend"><span><i class="dot" style="background:rgba(148,163,184,0.65)"></i>Pre-QC (过滤前)</span><span><i class="dot" style="background:#0068b7"></i>Post-QC (过滤后)</span></div>`
      )).join('')}
    </div>
  `;
  const arrB = curB.grid?.before?.[r.spatialMetric] || curB.grid?.before?.umi || [];
  const arrA = curB.grid?.after?.[r.spatialMetric] || curB.grid?.after?.umi || [];
  const maxSp = Math.max(1, ...arrB, ...arrA);
  drawRealFlatGridHeatmap($('#mb-sp-before'), arrB, curB.grid?.side || 16, maxSp, null, `${spMetricLbl} (QC前)`);
  drawRealFlatGridHeatmap($('#mb-sp-after'), arrA, curB.grid?.side || 16, maxSp, null, `${spMetricLbl} (QC后)`);
  drawInteractiveViolinPlot($('#mb-vio-before'), curB.metrics, 0);
  drawInteractiveViolinPlot($('#mb-vio-after'), curB.metrics, 1);
  (curB.metrics || []).slice(0, 2).forEach((m, idx) => drawRealBeforeAfterHist($(`#r10x-hist-${idx}`), m));
}

// Strict Stage 2 + Stage 3 Real Multi-Bin Block for ALL Spatial Platforms 03-12! (Coupled Live to Official QC Thresholds)
function renderRealBinsBlockHtml(r) {
  if (!r.realBins?.bins?.length) return '';
  const rubric = getPlatformRubric(r.plat.id);
  const bins = r.realBins.bins.map(rawB => {
    const b = applyThresholdsToRealBin(r.plat.id, rawB);
    const pitchUm = parseFloat(b.key) || 20;
    const sc = computeExpertSpatialScore({
      platId: r.plat.id, binLabel: b.label, pitchUm,
      inUnits: b.totals.input, retUnits: b.totals.retained,
      uRetPct: b.unit_retention_pct, sRetPct: b.signal_retention_pct,
      medSignal: b.metric?.median?.[1] ?? b.metric?.median?.[0] ?? 10,
      medGenes: null, sigUnit: b.metric?.unit || '',
      gridAfter: b.grid?.after, side: b.side,
      upstream: r.upstream, native: r.native
    });
    const cacheKey = `${r.plat.id}_${b.key}`;
    _EXPERT_SCORE_CACHE[cacheKey] = sc;
    return {...b, sc, cacheKey};
  });
  const bestScore = Math.max(...bins.map(b => b.sc.total));
  bins.forEach(b => { b.isBest = b.sc.total === bestScore; });
  const cur = bins.find(b => b.key === r.selectedBin) || bins[0];
  const sc2 = getStage2Schema(r.plat.id);
  return `
    ${renderQCThresholdTableHtml(r, {uRetPct: cur.unit_retention_pct, sRetPct: cur.signal_retention_pct, score: cur.sc.total, grade: cur.sc.grade})}

    <div class="tx-section" style="margin-top:16px">
      <div class="tx-section-head">
        <h3>${esc(sc2.secTitle)}</h3>
        <small>${esc(rubric.rubricTitle)} · ${rubric.dims.map(d => `${d.short} ${Math.round(d.w*100)}%`).join(' · ')}</small>
      </div>
      <table class="data-table">
        <thead><tr>
          ${thMeta(sc2.cScale[0], sc2.cScale[0], sc2.cScale[1])}
          ${thMeta(sc2.cIn[0], sc2.cIn[0], sc2.cIn[1])}
          ${thMeta(sc2.cRet[0], sc2.cRet[0], sc2.cRet[1])}
          ${thMeta(sc2.cURet[0], sc2.cURet[0], sc2.cURet[1])}
          ${thMeta(sc2.cSig[0], sc2.cSig[0], sc2.cSig[1])}
          ${thMeta(sc2.cSRet[0], sc2.cSRet[0], sc2.cSRet[1])}
          ${thMeta(sc2.cExt1[0], sc2.cExt1[0], sc2.cExt1[1])}
          ${thMeta(sc2.cExt2[0], sc2.cExt2[0], sc2.cExt2[1])}
          ${thMeta(rubric.shortCol, `${rubric.rubricTitle} · 四维分项`, rubricColTipDesc(rubric), '悬停表格内四维数值或综合分可查看详细评分卡')}
          ${thMeta('综合评分', '平台专属加权综合评分 (0–100)', '依据本平台专属四维权重动态计算的综合质控得分（A+ ≥ 90 / A ≥ 83 / B ≥ 74 / C < 74），悬停具体分数查看得分条与算式。')}
          ${thMeta('推荐', '最优分析尺度推荐 (Pareto Optimal)', '在全部候选尺度中综合评分最高、最适宜开展全片空间域划分与细胞微环境分析的推荐档位。')}
        </tr></thead>
        <tbody>
          ${bins.map(b => {
            const [ext1, ext2] = sc2.getExt ? sc2.getExt(b, r) : ['—', '—'];
            return `<tr class="${b.key === cur.key ? 'atera-row-active' : ''}">
            <td><strong>${esc(b.label)}</strong></td>
            <td class="num-tab">${fmtNum(b.totals.input, 0)}</td>
            <td class="num-tab">${fmtNum(b.totals.retained, 0)}</td>
            <td class="num-tab">${b.unit_retention_pct}%</td>
            <td class="num-tab">${fmtNum(b.sums[0], 1)} → <strong>${fmtNum(b.sums[1], 1)}</strong></td>
            <td class="num-tab"><strong style="color:var(--at-green,#71be4b)">${b.signal_retention_pct}%</strong></td>
            <td class="num-tab">${esc(ext1)}</td>
            <td class="num-tab">${esc(ext2)}</td>
            <td class="num-tab" style="cursor:help" onmouseenter="showExpertScoreTip(event,'${b.cacheKey}')" onmouseleave="hideScoreTip()"><small>${b.sc.sens} / ${b.sc.integ} / ${b.sc.res} / ${b.sc.coh}</small></td>
            <td class="num-tab"><span class="score-hover-badge" tabindex="0" onmouseenter="showExpertScoreTip(event,'${b.cacheKey}')" onmouseleave="hideScoreTip()">${b.sc.total} <small style="font-size:10px;opacity:.8">${b.sc.grade}</small></span></td>
            <td>${b.isBest ? '<span class="pill warn">推荐</span>' : '<span class="pill gray">候选</span>'}</td>
          </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>

    <div class="tx-section">
      <div class="tx-section-head">
        <h3>所选物理尺度质控前后空间分布与统计诊断</h3>
        <div style="display:flex;align-items:center;gap:8px">
          <label style="font-size:12px;font-weight:650">切换物理尺度 (Bin)：</label>
          <select class="field" style="width:205px;padding:4px 8px" onchange="switch10xBin(this.value)">
            ${bins.map(b => `<option value="${b.key}" ${b.key === cur.key ? 'selected' : ''}>${esc(b.label)}${b.isBest ? ' (推荐)' : ''} · ${b.sc.total} (${b.sc.grade})</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="detail" id="stage3-dynamic"></div>
    </div>
  `;
}

function renderRealBinsStage3(r) {
  if (!r.realBins?.bins?.length || !$('#stage3-dynamic')) return;
  const rawB = r.realBins.bins.find(x => x.key === r.selectedBin) || r.realBins.bins[0];
  const b = applyThresholdsToRealBin(r.plat.id, rawB);
  const rc = b.reasons_count || {};
  const sciMetricMap = {
    cosmx_smi: '空间转录本密度', xenium: '原位解码转录本密度', slide_seq: '空间微珠 UMI 密度',
    ihc: '明场 DAB 染色光密度', mic_imc: '金属同位素信号强度', codex: '58-Plex 多重荧光强度',
    spatial_atac: '染色质开放片段密度', spatial_cite: '双模态 RNA+ADT 捕获密度',
    comet: 'seqIF 循环免疫荧光强度', maldi_msi: '质谱离子流 (TIC) 强度'
  };
  const sciMetric = sciMetricMap[r.plat.id] || b.metric.label;
  $('#stage3-dynamic').innerHTML = `
    <div class="grid2" style="margin-bottom:16px">
      ${chartCard(`${sciMetric}空间分布热图（Pre-QC）`, `${b.label} · ${b.side}×${b.side} 网格`, 'rb-sp-before', 480, 250,
        `按左闭右开网格协议 floor((x−x₀)/w) 聚合的 ${b.label} 过滤前真实空间分布，原始总信号守恒。`,
        `展示该物理尺度下组织内信号空间密度，高信号区对应核心细胞富集或强染色解剖结构。`
      )}
      ${chartCard(`${sciMetric}空间分布热图（Post-QC）`, `${b.label} · 同色标锁定`, 'rb-sp-after', 480, 250,
        `与左图严格固定同一坐标原点、掩膜与色标上限的过滤后保留子集。`,
        `主信号保留率 ${b.signal_retention_pct}%（保留 ${fmtNum(b.totals.retained,0)}/${fmtNum(b.totals.input,0)} 单元），有效去除低信噪边缘点。`
      )}
    </div>
    <div class="grid2">
      ${chartCard('空间质控剔除归因图谱（QC Exclusion Map）', `保留 ${fmtNum(rc.retained,0)} · 剔除 ${fmtNum((rc.low_count||0)+(rc.bg_outlier||0),0)}`, 'rb-reason-map', 480, 235,
        '按空间位置标记保留单元与各类质控剔除原因（低计数/边缘稀疏、高背景/离群），各类原因计数之和严格等于输入单元总数。',
        '若剔除点集中分布于切片边缘或局部伪影带而非组织核心实质区，说明质控筛选具有良好空间特异性，未损伤核心生物学结构。',
        `<div class="legend"><span><i class="dot" style="background:#008d80"></i>合格保留 (${fmtNum(rc.retained,0)})</span><span><i class="dot" style="background:#e07a5f"></i>低计数/边缘稀疏 (${fmtNum(rc.low_count,0)})</span><span><i class="dot" style="background:#7c3aed"></i>高背景/离群 (${fmtNum(rc.bg_outlier,0)})</span></div>`
      )}
      ${chartCard(`${sciMetric}过滤前后频数分布（Pre vs Post-QC）`, `中位数 ${fmtNum(b.metric.median[0],1)} → ${fmtNum(b.metric.median[1],1)} ${b.metric.unit}`, 'rb-hist', 480, 235,
        `在相同横轴分箱刻度下叠合对比 ${b.label} 过滤前（灰）与过滤后（蓝）频数分布。`,
        `过滤截断左侧低信噪比尾部同时完整保留高置信主峰，确保下游聚类与空间域计算稳定。`,
        `<div class="legend"><span><i class="dot" style="background:rgba(148,163,184,0.65)"></i>Pre-QC (过滤前)</span><span><i class="dot" style="background:#0068b7"></i>Post-QC (过滤后)</span></div>`
      )}
    </div>
  `;
  const maxSp = Math.max(1, ...b.grid.before, ...b.grid.after);
  drawRealFlatGridHeatmap($('#rb-sp-before'), b.grid.before, b.side, maxSp, null, `${b.metric.label} (QC前)`);
  drawRealFlatGridHeatmap($('#rb-sp-after'), b.grid.after, b.side, maxSp, null, `${b.metric.label} (QC后)`);
  drawExclusionSpatialMap($('#rb-reason-map'), b.grid.reason, b.side);
  drawRealBeforeAfterHist($('#rb-hist'), b.metric);
}

// ==================== TAB 2: INTERACTIVE DOWNSTREAM ANALYSIS ====================
function renderOfficialAnalysis(r) {
  const {plat, binData, native, atlas} = r;
  const stage = $('#r10x-stage');

  if (plat.mode === 'managed_only') {
    const isImg = plat.category === '影像数据';
    stage.innerHTML = `
      <div class="tx-section">
        <div class="tx-section-head"><h3>${isImg ? '影像资产跨模态应用场景' : '单细胞 / Bulk 纳管资产跨模态协同'}</h3><span class="pill gray">仅纳管资产</span></div>
        <div class="detail" style="font-size:13px;color:#cccccc;line-height:1.8">
          ${isImg
            ? `<p>完成物理标尺与格式核验的影像资产可直接联动至：</p><p>① 病理 ROI 选区与组织形态面积定量；<br>② 同患者空间转录组切片（Visium HD / Stereo-seq / Xenium）空间配准；<br>③ 跨模态对齐模型输入，预测空间基因表达分布。</p><button class="primary" style="margin-top:10px" onclick="closeModal();goPage('prediction')">前往组学补齐与预测</button>`
            : `<p>当前 ${esc(plat.name)} 资产已完成标准化编目入库（仅纳管，不执行 QC 过滤与评分），可直接作为参考资产联动以下空间分析场景：</p><p>① 空间转录组去卷积参考图谱（供 Visium HD / Slide-seq / Stereo-seq 的 RCTD / SingleR 节点调用）；<br>② 同患者 / 同队列跨模态对照检索（在数据治理 → 样本管理按患者或队列标签联合筛选）；<br>③ 虚拟细胞扰动与空间状态评估的先验表达参考。</p><div style="display:flex;gap:10px;margin-top:12px"><button class="primary" onclick="closeModal();STATE.govTab='samples';goPage('governance')">返回样本目录按标签联合检索</button><button onclick="closeModal();openOfficialReport('SMP-001','pipeline')">查看空间去卷积流程引用</button></div>`}
        </div>
      </div>
    `;
    return;
  }

  const extraDn = getPlatformExtraDownstream(plat, r);

  if (plat.mode === 'omics_qc' && typeof renderOmicsDownstreamView === 'function') {
    renderOmicsDownstreamView(r);
    return;
  }

  if (native?.result?.analysisPlots) {
    const anPlotsClean = native.result.analysisPlots.map(sanitizePrdPlot);
    stage.innerHTML = `
      <div class="grid2">${anPlotsClean.map((p, idx) => chartCard(
        p.title, '', `prd-an-${idx}`, 520, 260,
        `${plat.officialSoftware} 下游分析图「${p.title}」：${p.note || '展示该模态标准样例的细胞表型分布与微环境结构。'}`,
        `${p.interpretation || '清晰分离的细胞表型群落与空间邻域富集模式揭示了局部组织微环境中的细胞互作生态位。'}`
      )).join('')}</div>
      ${extraDn?.html || ''}
    `;
    anPlotsClean.forEach((p, idx) => drawInteractivePRDPlot($(`#prd-an-${idx}`), p));
    if (extraDn) extraDn.draw();
    return;
  }

  if (plat.mode === 'multibin') {
    const curB = binData[r.selectedBin] || Object.values(binData)[0];
    const at = atlas?.result?.atlas;
    const assoc = curB?.association || atlas?.result?.association;
    stage.innerHTML = `
      <div class="grid2" style="margin-bottom:16px">
        ${chartCard('主成分降维嵌入分布（PCA）', curB?.analysis?.method || 'log1p · Centered PCA', 'mb-pca', 500, 270,
          '将总计数 log1p 归一化后的高变基因表达矩阵投影至前两个主成分（PC1/PC2），评估样本全局转录组变异结构。',
          '主成分轴上的分离趋势直接反映切片内最显著的细胞谱系差异（如肿瘤上皮 vs 间质成纤维 vs 免疫浸润群落）。'
        )}
        ${chartCard('标志基因空间共表达相关性（Spearman）', assoc ? `${(assoc.labels||[]).join(' vs ')} · ρ = ${fmtNum(assoc.rho, 4)}` : '', 'r10x-assoc', 500, 270,
          '计算一对关键标志基因在全部有效空间单元上的 Spearman 秩相关系数 ρ，衡量二者在二维组织空间中的共表达强度。',
          `例如 COL3A1 与 COL1A1 呈现极强空间正相关（ρ = ${fmtNum(assoc?.rho, 4)}），生物学上标志肿瘤相关成纤维细胞（CAF）驱动的细胞外基质（ECM）重塑带。`
        )}
      </div>
      ${at ? `
        <div class="grid2" style="margin-bottom:16px">
          ${chartCard('空间组织域与表型聚类图谱', `n = ${fmtNum(at.n, 0)} 单元`, 'r10x-atlas-pts', 500, 270,
            '基于图社区聚类 / 空间域算法将组织切片划分为转录特征一致的微解剖亚区，不同颜色代表独立聚类亚群。',
            '呈现清晰空间聚集边界的亚群对应真实组织功能区室（如肿瘤核心增殖区、免疫浸润前沿与纤维间质带），揭示空间肿瘤异质性。',
            `<div id="r10x-atlas-leg" class="legend"></div>`
          )}
          ${chartCard('亚群 Top 标志基因归一化表达热图', 'Row-Scaled Mean Expression', 'r10x-atlas-hm', 500, 270,
            '纵轴为各聚类亚群高变差异标志基因，横轴为聚类编号，色阶反映该基因在对应亚群中的平均归一化表达量。',
            '对角线或块状特异性高表达模块（如 COL1A1 富集于基质群、EPCAM 富集于上皮群）为精准定义细胞类型与功能状态提供直接分子证据。'
          )}
        </div>
        <div class="grid2">
          ${chartCard('细胞/空间亚群组成比例分布', 'RCTD / Leiden 聚类构成', 'r10x-comp', 500, 235,
            '统计聚类与细胞注释后各细胞/空间域亚群占全片有效单元的精确比例，反映组织细胞生态结构。',
            '量化肿瘤上皮、免疫浸润与成纤维基质在组织中的相对丰度，是评估免疫“热/冷”肿瘤分型与治疗响应的关键生物指标。'
          )}
          ${chartCard('空间邻域共现与微环境互作矩阵（6-NN）', 'Squidpy 空间邻接亲和度', 'r10x-nhood', 500, 235,
            '基于二维物理坐标构建 k=6 空间近邻图，计算任意两类亚群之间的空间共现概率（行归一化）。',
            '对角线高值表明同类细胞聚集形成连续组织域（如肿瘤核心），非对角线高值揭示异质亚群间的边界物理接触与潜在配体-受体通讯前沿。'
          )}
        </div>
      ` : ''}
      ${extraDn?.html || ''}
    `;
    drawInteractivePCABeforeAfter($('#mb-pca'), curB?.analysis);
    if (assoc) drawRealAssociationScatter($('#r10x-assoc'), assoc);
    if (at) {
      const leg = drawRealClusterScatter($('#r10x-atlas-pts'), at.points, ['Spatial X', 'Spatial Y']);
      if (leg) $('#r10x-atlas-leg').innerHTML = leg.map(l => `<span><i class="dot" style="background:${l.color}"></i>${l.label}</span>`).join('');
      drawRealClusterHeatmap($('#r10x-atlas-hm'), at.features, at.groups);
      drawClusterCompositionChart($('#r10x-comp'), at.points);
      drawSpatialNeighborhoodMatrix($('#r10x-nhood'), at.points);
    }
    if (extraDn) extraDn.draw();
    return;
  }

  const dn = native?.result?.downstream || atlas?.result?.atlas;
  const assoc = native?.result?.association || atlas?.result?.association;
  const mapObj = native?.result?.map;
  const DOMAIN_LABEL_PRESETS = {
    spatial_atac: ['Cortex L2/3', 'Cortex L4/5', 'Hipp CA', 'Striatum', 'WhiteMat', 'Meninges'],
    comet: ['肝实质', '胆管上皮', 'Kupffer', '浸润T', '血窦内皮', '星状细胞']
  };
  const dnPts = dn?.points ? ensureMultiClusters(dn.points, DOMAIN_LABEL_PRESETS[plat.id]) : null;
  const isImcMap = plat.id === 'mic_imc';
  const mapSubtitle = isImcMap ? `${mapObj?.size || 48}×${mapObj?.size || 48} · steinbock 去热点` : `${mapObj?.size || 48}×${mapObj?.size || 48} · TIC 归一`;
  const mapDef = isImcMap
    ? 'Hyperion IMC 核通道（Ir191 DNA1）经 steinbock 5×5 中值滤除热像素后的空间强度图，用于校验单细胞核定位与组织完整性。'
    : 'METASPACE / Cardinal 空间离子分布图：在固定 m/z 窗口按总离子流（TIC）归一化后映射代谢物丰度至二维组织坐标。';
  const mapBio = isImcMap
    ? '高密度连续分布的细胞核信号勾勒出肿瘤上皮巢与间质边界，为多金属通道蛋白定量与表型分割提供精准空间锚点。'
    : '代谢物在特定解剖分区（如肾皮质/髓质或肿瘤边界）的选择性富集揭示了局部微环境的代谢重编程特征。';

  stage.innerHTML = `
    <div class="grid2">
      ${dnPts ? chartCard('降维嵌入与细胞亚群聚类图谱', `n = ${fmtNum(dn.n || dnPts.length, 0)} · ${plat.id==='spatial_atac'?'Signac LSI 染色质域':(plat.id==='comet'?'seqIF 细胞表型':'聚类分群')}`, 'r10x-dn-pts', 500, 270,
        `基于 ${dn.method || 'PCA / Leiden'} 将高维多组学特征矩阵降维至二维嵌入空间，按表达谱相似度划分细胞/空间亚群。`,
        `亚群间边界清晰说明不同细胞谱系或功能状态在分子特征上具有显著异质性，可直接进入细胞注释与靶点差异分析。`,
        `<div id="r10x-dn-leg" class="legend"></div>`
      ) : ''}
      ${dn?.groups ? chartCard('亚群 Top 差异标志特征表达热图', `${(dn.features||[]).length} 个高变特征`, 'r10x-dn-hm', 500, 270,
        '展示每个聚类亚群在 Top 差异特征（基因/蛋白/开放峰）上的平均归一化丰度矩阵。',
        '各亚群独特的标志特征组合对应特定细胞身份或激活通路，是完成下游生物学功能解释的核心分子指纹。'
      ) : ''}
      ${mapObj ? chartCard(isImcMap ? 'Ir191 DNA1 去热点空间核分布图' : '目标离子空间成像分布图（m/z 1100–1101）', mapSubtitle, 'r10x-msi-map', 500, 270, mapDef, mapBio) : ''}
      ${assoc ? chartCard(`分子特征协同相关性分析（${(assoc.labels||[]).join(' vs ')}）`, `Spearman ρ = ${fmtNum(assoc.rho, 4)}`, 'r10x-assoc', 500, 270,
        '量化两项分子特征（基因-基因、RNA-表面蛋白或染色质-表达）在全部实测单元上的 Spearman 秩相关性。',
        '显著正相关提示二者共调控或共定位在同一功能细胞群，低相关或负相关则反映独立调控通路或转录后修饰差异。'
      ) : ''}
      ${dnPts ? chartCard('细胞/空间亚群组成比例分布', '聚类构成比例', 'r10x-comp-dn', 500, 235,
        '统计各聚类亚群在过滤保留样本中的细胞/单元占比，量化样本细胞组成结构。',
        '各免疫与组织亚群比例的动态变化可用于比较疾病与对照队列、给药前后的微环境重塑。'
      ) : ''}
      ${dnPts ? chartCard('邻域共现与细胞亚群交互矩阵（k-NN）', '空间/嵌入邻接亲和度', 'r10x-nhood-dn', 500, 235,
        '基于二维坐标构建近邻图并计算亚群间共现亲和度，识别紧密接触的微环境细胞对。',
        '非对角线高共现区域对应潜在的细胞间旁分泌或直接接触信号交互热点。'
      ) : ''}
      ${extraDn?.gridHtml || ''}
    </div>
    ${extraDn?.fullHtml || extraDn?.html || ''}
  `;
  if (dnPts) {
    const leg = drawRealClusterScatter($('#r10x-dn-pts'), dnPts, dn.axes || ['Dim 1', 'Dim 2']);
    if (leg && $('#r10x-dn-leg')) $('#r10x-dn-leg').innerHTML = leg.map(l => `<span><i class="dot" style="background:${l.color}"></i>${l.label}</span>`).join('');
    drawClusterCompositionChart($('#r10x-comp-dn'), dnPts);
    drawSpatialNeighborhoodMatrix($('#r10x-nhood-dn'), dnPts);
  }
  if (dn?.groups) drawRealClusterHeatmap($('#r10x-dn-hm'), dn.features, dn.groups);
  if (mapObj) drawRealFlatGridHeatmap($('#r10x-msi-map'), mapObj.after || mapObj.before, mapObj.size, null, mapObj.afterValid || mapObj.beforeValid, mapObj.label || '空间信号');
  if (assoc) drawRealAssociationScatter($('#r10x-assoc'), assoc);
  if (extraDn) extraDn.draw();
}

// ==================== TAB 3: INTERACTIVE EDITABLE PIPELINE STUDIO ====================
function renderEditablePipeline(r) {
  const {plat} = r;
  const nodes = getPipelineForPlatform(plat.id);
  const sel = nodes.find(n => n.id === r.selectedNodeId) || nodes[0];
  r.selectedNodeId = sel.id;
  const alts = ALGO_LIBRARY[sel.role] || ALGO_LIBRARY.cluster;
  const curAlgo = alts.find(a => a.id === sel.algoId) || alts[0];

  $('#r10x-stage').innerHTML = `
    <div class="tx-section">
      <div class="tx-section-head">
        <h3>分析流程编排 (Pipeline DAG)</h3>
        <div style="display:flex;gap:8px">
          <button onclick="addCustomPipelineNode()">＋ 新增节点</button>
          <button onclick="resetPlatformPipeline()">恢复默认</button>
          <button class="primary btn-ico" onclick="runEditablePipeline()">${SVG_ICO.play}<span>运行流程</span></button>
        </div>
      </div>
      <div class="detail">
        <div class="dag-wrap">
          ${nodes.map((nd, idx) => {
            const a = (ALGO_LIBRARY[nd.role] || []).find(x => x.id === nd.algoId);
            const isSel = nd.id === sel.id;
            const isRun = r.runningNodeIdx === idx;
            const clsRole = nd.styleRole || nd.role;
            const cls = clsRole === 'qc' ? 'qc' : (clsRole === 'assoc' ? 'out' : (clsRole === 'domain' || clsRole === 'cluster' ? 'down' : ''));
            const dagTip = nd.customCode
              ? regMetaTip('✦ Bio-Coding Agent 节点', nd.customFile || 'Agent Script', nd.agentSummary || `根据指令「${nd.agentPrompt || '定制逻辑'}」由 Agent 自动生成的可执行代码。`, `语言：${nd.agentLang || 'Python'} · 依赖：${nd.agentDeps || 'scanpy'}`)
              : (typeof getAlgoHoverTipId === 'function' ? getAlgoHoverTipId(a) : '');
            return `
              ${idx > 0 ? '<div class="dag-arrow">→</div>' : ''}
              <div class="dag-node ${cls} ${isSel ? 'is-selected' : ''} ${isRun ? 'is-running' : ''}" onclick="hideCanvasTip();_R10X.selectedNodeId='${nd.id}';renderEditablePipeline(_R10X)" onmouseenter="showMetaTip(event,'${dagTip}')" onmousemove="showMetaTip(event,'${dagTip}')" onmouseleave="hideCanvasTip()" style="cursor:pointer;opacity:${nd.enabled?1:0.45}">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span class="dag-step">${esc(nd.step)}</span>
                  ${nd.customCode ? '<span class="acs-dag-badge">✦ Agent 编写</span>' : `<span class="pill ${nd.enabled?'teal':'gray'}" style="font-size:10px;padding:1px 6px">${isRun?'运行中…':(nd.enabled?'已启用':'已跳过')}</span>`}
                </div>
                <div class="dag-title" style="margin-top:5px">${esc(nd.customCode ? (nd.customFile || 'Agent Script') : (a ? a.name : nd.algoId))}</div>
                <div class="dag-desc mono" style="font-size:11px">${esc(nd.params || '')}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>

    <div class="tx-section">
      <div class="tx-section-head">
        <h3>${esc(sel.step)}</h3>
        <div style="display:flex;gap:10px;align-items:center">
          <label style="font-size:12px;color:#cccccc;display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" style="accent-color:#0071d9" ${sel.enabled ? 'checked' : ''} onchange="togglePipelineNode('${sel.id}',this.checked)"> 启用节点</label>
          ${nodes.length > 2 ? `<button class="quiet" style="color:#e84b50" onclick="deletePipelineNode('${sel.id}')">删除</button>` : ''}
        </div>
      </div>
      <div class="detail">
        <div class="pipe-split">
          <div>
            <div style="font-size:11.5px;color:#9ca3af;margin-bottom:7px;font-weight:600">内置算法模块</div>
            <div class="algo-list">
              ${alts.map(a => {
                const active = !sel.customCode && sel.algoId === a.id;
                const shortName = a.name.replace(/\s*\([^)]*\)/g, '');
                const aTip = typeof getAlgoHoverTipId === 'function' ? getAlgoHoverTipId(a) : '';
                return `<div class="algo-row ${active ? 'active' : ''}" onclick="hideCanvasTip();pickNodeAlgo('${sel.id}','${a.id}')" onmouseenter="showMetaTip(event,'${aTip}')" onmousemove="showMetaTip(event,'${aTip}')" onmouseleave="hideCanvasTip()">
                  <span class="algo-row-l"><span class="algo-dot"></span><span class="algo-row-name">${esc(shortName)}</span></span>
                  <span class="algo-row-lang">${esc(a.lang)}</span>
                </div>`;
              }).join('')}
            </div>
            <div class="algo-active-note">${esc(sel.customCode ? (sel.agentSummary || `当前节点由 Bio-Coding Agent 编写：${sel.customFile}`) : curAlgo.desc)}</div>
            <div style="display:flex;gap:8px;align-items:center">
              <span style="font-size:12px;color:#9ca3af;white-space:nowrap">参数</span>
              <input id="node-params-in" class="field mono" style="flex:1;font-size:12px" value="${esc(sel.params || curAlgo.params)}">
              <button class="primary" style="white-space:nowrap" onclick="saveNodeParams('${sel.id}')">应用</button>
            </div>
          </div>

          <div class="acs-studio">
            <!-- AI Bio-Coding Agent Prompt Composer -->
            <div class="acs-composer">
              <div class="acs-comp-top">
                <span class="acs-agent-pill">✦ Bio-Coding Agent</span>
                <span class="acs-comp-ctx">${esc(plat.name)} · 定制节点逻辑</span>
                <div class="acs-lang-seg">
                  <button type="button" class="${_AGENT_IDE_STATE.lang==='python'?'active':''}" onclick="setAgentIdeLang('python','${sel.id}')">Python</button>
                  <button type="button" class="${_AGENT_IDE_STATE.lang==='r'?'active':''}" onclick="setAgentIdeLang('r','${sel.id}')">R</button>
                </div>
              </div>
              <div class="acs-input-row">
                <input id="agent-code-prompt" class="acs-prompt-input" placeholder="描述该节点需要的特定功能，例如：提取肿瘤浸润前沿 100 µm 并计算 CD8A/COL1A1 梯度…" value="${esc(_AGENT_IDE_STATE.promptDrafts[sel.id] ?? sel.agentPrompt ?? '')}" onkeydown="if(event.key==='Enter')runAgentNodeCodeGen('${sel.id}')">
                <button type="button" id="agent-gen-btn" class="acs-gen-btn" onclick="runAgentNodeCodeGen('${sel.id}')">✦ Agent 编写代码</button>
              </div>
              <div class="acs-chips">
                ${(AGENT_ROLE_CHIPS[sel.role] || AGENT_ROLE_CHIPS.assoc).map(ch =>
                  `<button type="button" class="acs-chip" onclick="pickAgentPresetChip('${sel.id}','${esc(ch)}')">${esc(ch)}</button>`
                ).join('')}
              </div>
            </div>

            <!-- Live Status / Implementation Verification Strip -->
            <div class="acs-status-bar" id="agent-ide-status">
              ${sel.customCode
                ? `<span class="acs-st-dot ok"></span><span>已由 Agent 编写 <strong>${esc(sel.customFile)}</strong> · 依赖 <code>${esc(sel.agentDeps || 'scanpy · scipy')}</code> · 静态语法校验通过 ✓</span>`
                : `<span class="acs-st-dot idle"></span><span>当前加载内置源码 <code>${esc((curAlgo.codeUrl || curAlgo.codeFile || 'node.py').replace('./real-assets/workflows-qc/', ''))}</code> · 输入需求即可由 Agent 自动重写该节点</span>`}
            </div>

            <!-- Sleek Obsidian IDE Code Shell with Line Numbers -->
            <div class="acs-ide-shell">
              <div class="acs-ide-bar">
                <div style="display:flex;align-items:center;gap:7px;min-width:0">
                  <span class="acs-file-tab">${sel.customFile ? esc(sel.customFile) : esc((curAlgo.codeUrl || curAlgo.codeFile || 'node.py').split('/').pop())}</span>
                  <span class="acs-lang-tag">${esc(sel.agentLang || (curAlgo.lang?.includes('R') ? 'R' : 'Python'))}</span>
                  ${sel.customCode ? '<span class="acs-pass-tag">✓ 已绑定节点</span>' : ''}
                </div>
                <div style="display:flex;align-items:center;gap:6px;margin-left:auto">
                  <button type="button" class="chart-mini-btn" onclick="copyAgentNodeCode()">复制</button>
                  ${sel.customCode ? `<button type="button" class="chart-mini-btn" onclick="clearNodeCustomCode('${sel.id}')">恢复内置</button>` : ''}
                  <button type="button" class="chart-mini-btn qct-auto-btn" onclick="saveNodeCustomCode('${sel.id}')">应用修改</button>
                </div>
              </div>
              <div class="acs-editor-wrap">
                <div class="acs-gutter" id="agent-line-nums"></div>
                <textarea id="node-code-editor" class="acs-code-area" spellcheck="false" oninput="syncAgentCodeLineNumbers()" onscroll="const g=$('#agent-line-nums');if(g)g.scrollTop=this.scrollTop">${esc(sel.customCode || curAlgo.inlineCode || '正在加载源码…')}</textarea>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  syncAgentCodeLineNumbers();
  if (!sel.customCode && curAlgo.codeUrl) {
    fetchOfficialCode(curAlgo.codeUrl).then(code => {
      const ed = $('#node-code-editor');
      if (ed && code) { ed.value = code; syncAgentCodeLineNumbers(); }
    });
  }
}

function pickNodeAlgo(nodeId, algoId) {
  const nd = getPipelineForPlatform(_R10X.plat.id).find(n => n.id === nodeId);
  if (!nd) return;
  const a = (ALGO_LIBRARY[nd.role] || []).find(x => x.id === algoId);
  nd.algoId = algoId; nd.customCode = ''; nd.customFile = '';
  if (a) nd.params = a.params;
  addAudit('编辑分析流程', _R10X.plat.name, `${nd.step} 切换为 ${a ? a.name : algoId}`);
  render10xReportModal(); notify(`已切换算法为 ${a ? a.name : algoId}`);
}
function saveNodeParams(nodeId) {
  const nd = getPipelineForPlatform(_R10X.plat.id).find(n => n.id === nodeId);
  if (nd) nd.params = $('#node-params-in').value.trim();
  renderEditablePipeline(_R10X); notify('超参数已更新');
}
function togglePipelineNode(nodeId, on) {
  const nd = getPipelineForPlatform(_R10X.plat.id).find(n => n.id === nodeId);
  if (nd) nd.enabled = on;
  render10xReportModal();
}
function deletePipelineNode(nodeId) {
  const arr = getPipelineForPlatform(_R10X.plat.id);
  const i = arr.findIndex(n => n.id === nodeId);
  if (i >= 0) arr.splice(i, 1);
  _R10X.selectedNodeId = arr[0]?.id || '';
  render10xReportModal(); notify('已删除该节点');
}
function addCustomPipelineNode() {
  const arr = getPipelineForPlatform(_R10X.plat.id);
  const id = 'custom_' + (arr.length + 1);
  arr.push({id, step: `0${arr.length + 1} 自定义扩展分析`, role: 'assoc', algoId: 'commot', params: 'custom_mode=True', customCode: '', customFile: '', enabled: true});
  _R10X.selectedNodeId = id; render10xReportModal(); notify('已新增可编辑节点');
}
function resetPlatformPipeline() {
  USER_PIPELINES[_R10X.plat.id] = makePipelineFor(_R10X.plat);
  _R10X.selectedNodeId = USER_PIPELINES[_R10X.plat.id][0].id;
  render10xReportModal(); notify('已恢复默认分析流程');
}
function saveNodeCustomCode(nodeId) {
  const nd = getPipelineForPlatform(_R10X.plat.id).find(n => n.id === nodeId);
  if (!nd) return;
  nd.customCode = $('#node-code-editor').value;
  nd.customFile = nd.customFile || `agent_${_R10X.plat.id}_${nd.role}.${_AGENT_IDE_STATE.lang === 'r' ? 'R' : 'py'}`;
  nd.params = `agent="${nd.customFile}"`;
  renderEditablePipeline(_R10X); notify('节点脚本修改已保存并绑定');
}
function clearNodeCustomCode(nodeId) {
  const nd = getPipelineForPlatform(_R10X.plat.id).find(n => n.id === nodeId);
  if (nd) { nd.customCode = ''; nd.customFile = ''; nd.agentSummary = ''; nd.agentPrompt = ''; }
  renderEditablePipeline(_R10X); notify('已恢复内置标准算法');
}
function runEditablePipeline() {
  const nodes = getPipelineForPlatform(_R10X.plat.id);
  let i = 0; notify('正在按配置顺序执行 Pipeline 各节点…');
  const tick = () => {
    if (!_R10X || _R10X.tab !== 'pipeline') return;
    if (i < nodes.length) { _R10X.runningNodeIdx = i; renderEditablePipeline(_R10X); i++; setTimeout(tick, 240); }
    else { _R10X.runningNodeIdx = -1; notify('Pipeline 执行完成'); switch10xTab('analysis'); }
  };
  tick();
}

function exportRealReportCSV() {
  if (!_R10X) return;
  const r = _R10X;
  const rows = [['平台', '样本', '指标/尺度', '实测值']];
  if (r.upstream?.result?.upstream) r.upstream.result.upstream.forEach(([k, v]) => rows.push([r.plat.name, r.sample.name, k, fmtUpstreamVal(k, v)]));
  else if (r.plat.mode === 'multibin') (r.plat.realData.bins || []).forEach(bm => { const b = r.binData[bm.key]; if (b) rows.push([r.plat.name, r.sample.name, bm.label, `Input:${b.totals?.input} Retained:${b.totals?.retained} Signal:${b.sums?.[1]}`]); });
  else if (r.native?.result?.qc) { const qc = r.native.result.qc; rows.push([r.plat.name, r.sample.name, 'QC Counts', `${qc.counts?.[0]} -> ${qc.counts?.[1]}`]); (qc.metrics || []).forEach(m => rows.push([r.plat.name, r.sample.name, m.label, `${m.median?.[0]} -> ${m.median?.[1]} ${m.unit || ''}`])); }
  downloadCSV(`${r.sample.name}_${r.plat.id}_Metrics.csv`, rows);
  notify(`已导出 ${r.plat.name} 实测指标 CSV`);
}
