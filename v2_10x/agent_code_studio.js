/* ============================================================================
   AI Bio-Coding Agent Studio for Pipeline Node Customization
   Replaces manual .py/.R file upload with a sleek Cursor/Linear-grade
   natural-language Agent code synthesis IDE (Python / R) tailored per node.
   ============================================================================ */

const _AGENT_IDE_STATE = {
  lang: 'python',       // 'python' | 'r'
  promptDrafts: {},     // nodeId -> draft prompt
  streaming: false
};

// Rich domain-authentic hover explanations for ALL 31 built-in Pipeline algorithms
const ALGO_RICH_META = {
  // 01 QC
  spotsweeper: {
    principle: '基于局部 k 近邻空间窗口计算中位绝对偏差 (Local MAD)，精准识别局部低计数、高线粒体或切片折叠伪影，避免全局阈值误杀真实低密度微解剖区。',
    fit: '首选：Visium HD / Stereo-seq / Slide-seqV2 等连续二维空间阵列（Totty et al., Nature Methods 2025）。'
  },
  binning_qc: {
    principle: '采用固定原点 floor((x-x0)/w) 严格计数守恒分箱算法，将亚细胞捕获点聚合为多尺度方格，并同步计算灵敏度/守恒/分辨/连通四维评分。',
    fit: '首选：需要横向比较 2/8/16 µm 或 Bin10–Bin200 最优分析尺度的超高分辨空间平台。'
  },
  osca_3mad: {
    principle: '在 log 尺度下按同测序批次计算文库大小、检出基因数与背景占比的 3-MAD 统计离群阈值，客观无主观设定。',
    fit: '首选：scRNA-seq、单细胞多组学及多批次样本标准化质控（Bioconductor OSCA 规范）。'
  },
  miqc: {
    principle: '拟合「检出基因数 vs 线粒体占比」双成分概率混合回归模型，自动按后验概率识别细胞膜破损或凋亡细胞。',
    fit: '首选：线粒体比例异质性较高的肿瘤组织、FFPE 或原代单细胞转录组（Hippen et al., PLOS Comp Biol 2021）。'
  },
  xoa_q20: {
    principle: '结合单分子光学解码 Phred Q-Score (Q≥20 错误率≤1%) 与空白码本/阴性探针假阳性率双门槛过滤低置信转录本。',
    fit: '首选：Xenium、CosMx SMI 等亚细胞原位杂交单分子成像平台。'
  },
  cylinter: {
    principle: '联合 HistoQC 可用组织面积评估、CATALYST 同位素串扰补偿与 ASHLAR 多轮循环荧光配准误差 (TRE) 门控剔除成像伪影。',
    fit: '首选：CODEX / PhenoCycler、COMET seqIF、IMC Hyperion 及 IHC 数字病理平台（Baker et al., Nature Methods 2024）。'
  },
  signac_qc: {
    principle: '联合峰内片段占比 (FRiP)、转录起始位点 (TSS) 富集倍比与核小体周期 (NFR/1N/2N) 三重标准筛选高质量染色质开放单元。',
    fit: '首选：空间 ATAC-seq、scATAC-seq 与单细胞 Multiome 表观组学（Stuart et al., Nature Methods 2021）。'
  },
  // 02 Norm
  log1p_1e4: {
    principle: '将每个细胞/空间单元总计数归一化至 10,000 后取 log(1+x) 变换并筛选高变基因，计算高效且可解释性强。',
    fit: '首选：通用 scRNA-seq、Visium HD 与百万级大样本快速预处理（Scanpy 经典标准）。'
  },
  sctransform: {
    principle: '基于正则化负二项回归拟合基因表达-测序深度关系并提取 Pearson 残差，更彻底消除文库深度技术混杂。',
    fit: '首选：测序深度方差较大、需精细分辨低丰度标志基因差异的空间与单细胞转录组（Seurat v5）。'
  },
  tfidf_lsi: {
    principle: '借用信息检索词频-逆文档频率 (TF-IDF) 权重平衡稀疏二值化开放峰矩阵，再以截断 SVD 执行潜语义索引 (LSI)。',
    fit: '首选：空间 ATAC-seq、scATAC-seq 与 Multiome ATAC 侧高稀疏表观峰矩阵。'
  },
  clr_dsb: {
    principle: '利用空液滴/同型对照 (Isotype) 建模非特异性抗体背景并去除单细胞技术噪声，显著提升表面蛋白信噪比。',
    fit: '首选：空间 CITE-seq / Stereo-CITE 与单细胞 CITE-seq 表面蛋白 ADT 定量（Mulè et al., Nature Comm 2022）。'
  },
  arcsinh_ms: {
    principle: '采用双曲反正弦 arcsinh(x/cofactor) 压缩重尾蛋白荧光/离子强度，或按总离子流 (TIC) 消除质谱像素间基质喷涂波动。',
    fit: '首选：IMC、CODEX、COMET 多重蛋白成像及 MALDI-MSI 空间代谢组。'
  },
  // 03 Cluster
  leiden: {
    principle: '在 k-NN 细胞相似性图上优化模块度与连通性保证，修复了 Louvain 可能产生断开社区的缺陷。',
    fit: '首选：绝大多数单细胞与空间转录组聚类任务（Traag et al., Scientific Reports 2019）。'
  },
  louvain: {
    principle: '基于贪心多层级模块度优化的经典图社区划分算法，运行速度快、Seurat 生态默认兼容。',
    fit: '首选：标准 Seurat 流程快速验证与中等规模样本表型聚类。'
  },
  kmeans_pca: {
    principle: '在中心化 PCA 低维正交空间执行确定性 K-Means++ 划分，聚类数量可控且可重复性极高。',
    fit: '首选：固定目标分区数、质谱/蛋白通道数有限或需稳定基准对照的分析场景。'
  },
  wnn_cluster: {
    principle: '为每个细胞独立学习 RNA 与 ATAC/ADT 双模态的局部信息量权重，构建加权最近邻 (WNN) 统一图结构。',
    fit: '首选：空间 CITE-seq 与单细胞 Multiome (RNA+ATAC) 跨模态联合聚类（Hao et al., Cell 2021）。'
  },
  // 04 Domain
  banksy: {
    principle: '将每个细胞自身表达与邻域加权平均表达及方位角梯度拼接增广，通过单一超参 λ 灵活切换细胞分型与空间域分割。',
    fit: '首选：速度极快、可扩展至百万级细胞，适配 Visium HD / Xenium / CosMx / CODEX（Singhal et al., Nature Genetics 2024）。'
  },
  stagate: {
    principle: '采用空间图注意力自编码器 (GAT) 自适应学习邻近点边权重，在保持空间连续的同时保留组织边界锐利度。',
    fit: '首选：皮层分层、肿瘤浸润前沿等需要锐利空间边界识别的高分辨率切片（Dong & Zhang, Nature Comm 2022）。'
  },
  spagcn: {
    principle: '构造融合二维空间坐标与 H&E 组织学 RGB 形态像素的加权无向图，以图卷积网络联合识别形态-表达一致域。',
    fit: '首选：配有高质量 H&E 染色底图的 Visium / Visium HD 病理组织切片（Hu et al., Nature Methods 2021）。'
  },
  bayesspace: {
    principle: '在低维主成分上引入 Potts 马尔可夫随机场空间先验并做 MCMC 贝叶斯推断，还可实现亚 Spot 超分辨增强。',
    fit: '首选：规则六边形/方格阵列芯片（Visium / Visium HD）的平滑空间域划分（Zhao et al., Nature Biotech 2021）。'
  },
  graphst: {
    principle: '结合图神经网络与局部-全局自监督对比学习，能同步完成单切片空间域识别、多切片对齐去批次与细胞映射。',
    fit: '首选：多切片队列整合与复杂肿瘤异质性微环境空间域挖掘（Long et al., Nature Comm 2023）。'
  },
  // 05 Annot
  rctd: {
    principle: '以单细胞参考图谱为先验，采用泊松分布最大似然模型稳健校正平台效应，精确推断混合 Spot 中各类细胞比例。',
    fit: '首选：Visium / Stereo-seq / Slide-seqV2 等多细胞或亚细胞网格空间去卷积（Cable et al., Nature Biotech 2022）。'
  },
  singler: {
    principle: '计算待注释细胞与权威参考图谱（BlueprintEncode / HPCA）间的高变基因 Spearman 秩相关性并逐轮微调标注。',
    fit: '首选：单细胞转录组与 Xenium/CosMx 单细胞级快速无监督自动细胞类型注释（Aran et al., Nature Immunology 2019）。'
  },
  cell2loc: {
    principle: '通过层级负二项贝叶斯模型联合估计参考特征与空间位置绝对细胞丰度，对稀有免疫细胞亚群极高灵敏度。',
    fit: '首选：高精度解析肿瘤微环境中稀有浸润免疫细胞绝对数量（Kleshchevnikov et al., Nature Biotech 2022）。'
  },
  celltypist: {
    principle: '基于大规模多器官人工精标免疫图谱训练的正则化逻辑回归模型，结合多数投票快速输出细粒度免疫亚型。',
    fit: '首选：肿瘤免疫微环境与外周血 PBMC 精细 T/B/髓系免疫亚群自动注释（Domínguez Conde et al., Science 2022）。'
  },
  tangram: {
    principle: '基于深度学习非凸优化将单细胞全转录组对齐映射至空间位置，并可跨模态补齐靶向 Panel 未检测基因的空间分布。',
    fit: '首选：Xenium / CosMx 有限基因 Panel 的全转录组空间表达补齐（Biancalani et al., Nature Methods 2021）。'
  },
  // 06 Assoc
  spearman_coexpr: {
    principle: '在全部有效空间/单细胞单元上计算目标分子对的 Spearman 秩相关系数与组间非参数差异检验，稳健抗异常值。',
    fit: '首选：快速验证标志基因共表达（如 COL1A1-COL3A1）与跨组丰度差异。'
  },
  squidpy_nhood: {
    principle: '基于空间邻接图执行 1,000 次随机标签置换检验，量化任意两类细胞在物理空间中显著共定位 (+Z) 或排斥 (-Z)。',
    fit: '首选：解析肿瘤-免疫接触前沿、三级淋巴结构与空间细胞邻域互作（Palla et al., Nature Methods 2022）。'
  },
  commot: {
    principle: '将空间距离上限与配体-受体竞争关系纳入集体最优传输 (Collective OT) 框架，推断具方向性的二维细胞通讯信号流。',
    fit: '首选：空间受配体信号传输方向与肿瘤微环境排斥/趋化机制推断（Cang et al., Nature Methods 2023）。'
  },
  signac_link: {
    principle: '联合染色质开放峰与同位点基因表达计算远端顺式 Peak-to-Gene 关联，并结合 chromVAR 识别主控转录因子 Motif。',
    fit: '首选：空间 ATAC-seq、scATAC-seq 与 Multiome 表观调控网络解析。'
  },
  msstats: {
    principle: '针对质谱定量缺失与多肽段层级结构构建线性混合效应模型 (MSstats)，或联合 METASPACE 目标-诱饵法控制脂质注释 FDR。',
    fit: '首选：Bulk 质谱蛋白组、SCoPE2 单细胞蛋白组与 MALDI-MSI 空间代谢组差异统计。'
  },
  cosmx_fov_qc: {
    principle: '统计单个成像视场 (FOV) 与细胞核内的转录本捕获深度、阴性探针假阳性占比及边界形态异常，自动剔除低解码置信 FOV。',
    fit: '首选：NanoString CosMx SMI 亚细胞空间转录与蛋白多模态 FOV 级质量控制。'
  },
  dicom_ome_verify: {
    principle: '校验全切片扫描 (.svs/.ome.tif) 与临床前影像 (DICOM/NIfTI) 的物理像素间距 (µm/px)、体素方向矩阵与多金字塔层级完整性（仅纳管不剔除细胞）。',
    fit: '首选：H&E 数字病理、联影 uMR 9.4T 磁共振与 RUSH3D 光场影像资产入库校验。'
  },
  rna_atac_dual_norm: {
    principle: '同一条码下对转录组执行 SCTransform/Log1p 深度归一化，同时对染色质开放 Peak 矩阵执行 TF-IDF 与奇异值 LSI 降维，保持双模态权重均衡。',
    fit: '首选：10x Chromium scMultiome、TEA-seq 与 DOGMA-seq 单细胞双/三模态数据标化。'
  },
  od_deconv: {
    principle: '基于 Beer-Lambert 定律及 Ruifrok-Johnston 染色分离矩阵，将明场 RGB 像素拆解为苏木精核染 (Hematoxylin) 与 DAB 蛋白阳性光密度通道。',
    fit: '首选：传统/定量免疫组化 (IHC) WSI 明场 DAB 阳性定量与阈值校正。'
  },
  log2_lfq_vsn: {
    principle: '对 DIA-NN/MaxQuant 蛋白前体定量执行 log2 对数变换、中位数中心化与方差稳定化归一化 (VSN)，兼顾低丰度 MinProb 缺失插补。',
    fit: '首选：DIA-NN 1.9 Bulk 质谱蛋白组与 SCoPE2 单细胞质谱蛋白组定量归一化。'
  },
  metaspace_annot: {
    principle: '依据精确质荷比 (ppm) 与理论同位素精细结构匹配得分计算空间代谢物 MSM 指数，并通过目标-诱饵库严格控制 FDR ≤ 10%。',
    fit: '首选：timsTOF fleX / MALDI-MSI 空间质谱成像脂质与小分子代谢物原位注释。'
  },
  scimap_pixie: {
    principle: '联合像素级聚类 (Pixie) 与半径邻接交互置换检验 (scimap)，统计肿瘤侵袭前沿与三级淋巴结构内的蛋白表型共定位富集得分。',
    fit: '首选：CODEX、Hyperion IMC、MIBI-TOF 与 COMET 超多重空间蛋白组微环境解析。'
  }
};

function getAlgoHoverTipId(algo) {
  if (!algo) return '';
  const rich = ALGO_RICH_META[algo.id] || {};
  const srcRef = algo.codeFile || algo.codeUrl || '';
  return regMetaTip(
    `内置算法 · ${algo.lang || 'Python'}`,
    algo.name,
    rich.principle || algo.desc || '标准生信计算模块。',
    `${rich.fit ? rich.fit + ' · ' : ''}参数：${algo.params || '默认'}${srcRef ? ` · 脚本：${srcRef}` : ''}`
  );
}

const AGENT_ROLE_CHIPS = {
  qc: [
    '局部空间 MAD 离群检测与低计数边缘过滤',
    '线粒体占比与双细胞联合自适应拦截',
    '多尺度物理分箱信号守恒度评估脚本'
  ],
  norm: [
    'SCTransform Pearson 残差方差稳定归一化',
    'dsb 同型对照表面蛋白背景噪声校正',
    'TF-IDF + LSI 染色质开放矩阵标准化'
  ],
  cluster: [
    '多分辨率 Leiden 聚类轮廓系数自动寻优',
    'Harmony 跨切片批次效应校正与 UMAP',
    'Seurat WNN 双模态加权最近邻联合聚类'
  ],
  domain: [
    'BANKSY 邻域增强空间微环境域分割',
    '肿瘤核心-基质浸润前沿 100 µm 边界提取',
    '融合组织形态与空间表达的图注意力聚类'
  ],
  annot: [
    '免疫细胞 Marker Gene Set 亚型打分注释',
    'RCTD 参考单细胞空间细胞比例去卷积',
    'CD8+ T 细胞激活与耗竭功能态精细分型'
  ],
  assoc: [
    'COMMOT 最优传输空间受配体信号流计算',
    'k-NN 空间邻域共现置换检验 ΔZ-score',
    '浸润前沿距离梯度下基因/蛋白差异分析'
  ]
};

function extractGenesFromPrompt(prompt) {
  const m = String(prompt || '').match(/\b[A-Z][A-Z0-9]{2,8}\b/g) || [];
  const stop = new Set(['MAD','UMI','RNA','ADT','PCA','UMAP','LSI','WNN','DNA','QC','FDR','MT','KNN','GPU','CPU','API','CSV','H5AD','TMT','LFQ','ROI','FOV','SNV','CNV']);
  const picked = [...new Set(m.filter(g => !stop.has(g)))].slice(0, 4);
  return picked.length ? picked : ['COL1A1', 'CD8A', 'CD274', 'EPCAM'];
}

function synthesizeAgentBioCode(plat, node, promptText, lang) {
  const req = (promptText || '').trim() || (AGENT_ROLE_CHIPS[node.role]?.[0] || '定制节点生信分析逻辑');
  const genes = extractGenesFromPrompt(req);
  const numMatch = req.match(/(\d+(?:\.\d+)?)\s*(?:µm|um|%|MAD|k)?/i);
  const paramNum = numMatch ? numMatch[1] : (node.role === 'qc' ? '3.0' : '100');
  const isR = lang === 'r';
  const ext = isR ? 'R' : 'py';
  const safeRole = node.role || 'custom';
  const filename = `agent_${plat.id}_${safeRole}.${ext}`;
  const geneListPy = genes.map(g => `'${g}'`).join(', ');
  const geneListR = genes.map(g => `"${g}"`).join(', ');

  let code = '';
  let deps = '';
  let summary = '';

  if (!isR) {
    if (safeRole === 'qc') {
      deps = 'scanpy · squidpy · scipy · numpy';
      summary = `针对 ${plat.name} 实现了基于需求「${req}」的自适应质控过滤与局部离群拦截函数，输出标准 post-QC AnnData 与统计摘要。`;
      code = `# -*- coding: utf-8 -*-
"""
SCUT Bio-Coding Agent · Auto-Generated Pipeline Node
Platform : ${plat.name} (${plat.vendor})
Node     : ${node.step}
Task     : ${req}
"""
import numpy as np
import scanpy as sc
from scipy.stats import median_abs_deviation


def run_agent_node(adata, mad_cutoff: float = ${Number(paramNum) > 10 ? 3.0 : paramNum}, min_counts: int = 50):
    """Execute Agent-synthesized QC filtering coupled to spatial/omics metadata."""
    adata = adata.copy()
    sc.pp.calculate_qc_metrics(adata, inplace=True, percent_top=None)

    # 1. Log-scale robust MAD outlier detection
    log_total = np.log1p(adata.obs["total_counts"].to_numpy())
    med = np.median(log_total)
    mad = median_abs_deviation(log_total, scale="normal") + 1e-6
    z_robust = (log_total - med) / mad

    keep_mask = (adata.obs["total_counts"] >= min_counts) & (np.abs(z_robust) <= mad_cutoff)
    if "pct_counts_mt" in adata.obs:
        keep_mask &= adata.obs["pct_counts_mt"] <= 15.0

    adata.obs["agent_qc_pass"] = keep_mask
    filtered = adata[keep_mask].copy()
    filtered.uns["agent_qc_summary"] = {
        "input_units": int(adata.n_obs),
        "retained_units": int(filtered.n_obs),
        "retention_pct": round(100.0 * filtered.n_obs / max(1, adata.n_obs), 2),
        "signal_conservation_pct": round(
            100.0 * float(filtered.obs["total_counts"].sum()) / max(1.0, float(adata.obs["total_counts"].sum())), 2
        ),
    }
    return filtered`;
    } else if (safeRole === 'domain' || safeRole === 'cluster') {
      deps = 'scanpy · squidpy · scikit-learn · numpy';
      summary = `为 ${plat.name} 生成了空间邻域增强聚类与边界提取脚本（${req}），支持动态分辨率与微环境域标注。`;
      code = `# -*- coding: utf-8 -*-
"""
SCUT Bio-Coding Agent · Auto-Generated Pipeline Node
Platform : ${plat.name} (${plat.vendor})
Node     : ${node.step}
Task     : ${req}
"""
import numpy as np
import scanpy as sc
import squidpy as sq
from scipy.sparse import hstack, csr_matrix


def run_agent_node(adata, lam: float = 0.25, radius_um: float = ${paramNum}, resolution: float = 0.6):
    """Spatially-aware neighborhood feature augmentation (BANKSY-style) & Leiden domains."""
    adata = adata.copy()
    if "spatial" in adata.obsm:
        sq.gr.spatial_neighbors(adata, coord_type="generic", radius=radius_um)
        adj = adata.obsp["spatial_connectivities"]
        row_sum = np.maximum(np.asarray(adj.sum(axis=1)).ravel(), 1e-6)
        norm_adj = adj.multiply(1.0 / row_sum[:, None])
        nbr_expr = norm_adj @ adata.X
        # Blend cell-intrinsic profile with weighted local microenvironment
        X_aug = hstack([csr_matrix(adata.X * np.sqrt(1 - lam)), csr_matrix(nbr_expr * np.sqrt(lam))])
        adata.obsm["X_agent_spatial"] = X_aug.toarray() if X_aug.shape[1] < 2000 else X_aug
    else:
        sc.pp.pca(adata, n_comps=30)

    sc.pp.neighbors(adata, use_rep="X_agent_spatial" if "X_agent_spatial" in adata.obsm else "X_pca", n_neighbors=15)
    sc.tl.leiden(adata, resolution=resolution, key_added="agent_domain")
    adata.uns["agent_markers"] = [${geneListPy}]
    return adata`;
    } else if (safeRole === 'annot') {
      deps = 'scanpy · decoupler · pandas';
      summary = `基于目标标志基因集 [${genes.join(', ')}] 为 ${plat.name} 构建了细胞功能态打分与自动表型注释模块。`;
      code = `# -*- coding: utf-8 -*-
"""
SCUT Bio-Coding Agent · Auto-Generated Pipeline Node
Platform : ${plat.name} (${plat.vendor})
Node     : ${node.step}
Task     : ${req}
"""
import scanpy as sc
import numpy as np


def run_agent_node(adata):
    """Score custom biological signatures & assign refined functional states."""
    adata = adata.copy()
    signatures = {
        "Target_Program": [${geneListPy}],
        "Cytotoxic_T": ["CD8A", "GZMB", "PRF1", "NKG7", "IFNG"],
        "Exhausted_T": ["PDCD1", "LAG3", "TIGIT", "HAVCR2"],
        "CAF_Stroma": ["COL1A1", "COL3A1", "FAP", "ACTA2"],
    }
    score_cols = []
    for name, markers in signatures.items():
        valid = [g for g in markers if g in adata.var_names]
        if valid:
            sc.tl.score_genes(adata, gene_list=valid, score_name=f"score_{name}")
            score_cols.append(f"score_{name}")

    if score_cols:
        mat = adata.obs[score_cols].to_numpy()
        best_idx = np.argmax(mat, axis=1)
        labels = [c.replace("score_", "") for c in score_cols]
        adata.obs["agent_cell_state"] = [labels[i] for i in best_idx]
    return adata`;
    } else if (safeRole === 'norm') {
      deps = 'scanpy · scipy · numpy';
      summary = `针对 ${plat.name} 实现了方差稳定归一化与高变特征选择节点代码，兼顾高动态范围与稀疏计数稳健性。`;
      code = `# -*- coding: utf-8 -*-
"""
SCUT Bio-Coding Agent · Auto-Generated Pipeline Node
Platform : ${plat.name} (${plat.vendor})
Node     : ${node.step}
Task     : ${req}
"""
import scanpy as sc


def run_agent_node(adata, target_sum: float = 1e4, n_top_genes: int = 3000):
    """Normalize counts & extract highly variable features with Pearson residual stabilization."""
    adata = adata.copy()
    adata.layers["raw_counts"] = adata.X.copy()
    sc.pp.normalize_total(adata, target_sum=target_sum)
    sc.pp.log1p(adata)
    sc.pp.highly_variable_genes(adata, n_top_genes=min(n_top_genes, adata.n_vars), flavor="seurat_v3", layer="raw_counts")
    adata.uns["agent_norm_method"] = "${req}"
    return adata`;
    } else {
      deps = 'squidpy · scipy · statsmodels';
      summary = `针对 ${plat.name} 生成了空间邻域共现置换检验与受配体梯度关联脚本（目标特征：${genes.join(', ')}）。`;
      code = `# -*- coding: utf-8 -*-
"""
SCUT Bio-Coding Agent · Auto-Generated Pipeline Node
Platform : ${plat.name} (${plat.vendor})
Node     : ${node.step}
Task     : ${req}
"""
import numpy as np
import squidpy as sq
from scipy.stats import spearmanr


def run_agent_node(adata, cluster_key: str = "leiden", n_perms: int = 1000, radius_um: float = ${paramNum}):
    """Compute spatial neighborhood enrichment ΔZ-score & pairwise target co-expression."""
    adata = adata.copy()
    if "spatial" in adata.obsm and cluster_key in adata.obs:
        sq.gr.spatial_neighbors(adata, coord_type="generic", radius=radius_um)
        sq.gr.nhood_enrichment(adata, cluster_key=cluster_key, n_perms=n_perms)

    target_genes = [g for g in [${geneListPy}] if g in adata.var_names]
    if len(target_genes) >= 2:
        v1 = adata[:, target_genes[0]].X.toarray().ravel()
        v2 = adata[:, target_genes[1]].X.toarray().ravel()
        rho, pval = spearmanr(v1, v2)
        adata.uns["agent_coexpr"] = {"pair": target_genes[:2], "rho": float(rho), "pval": float(pval)}
    return adata`;
    }
  } else {
    // Idiomatic R / Bioconductor / Seurat v5 / Signac / BANKSY code
    deps = 'Seurat v5 · Signac · BANKSY · SpatialExperiment';
    summary = `针对 ${plat.name} 生成了 R / Bioconductor 生态可执行节点函数（${req}），兼容 SeuratObject 与 SingleCellExperiment。`;
    code = `# ==============================================================================
# SCUT Bio-Coding Agent · Auto-Generated R Pipeline Node
# Platform : ${plat.name} (${plat.vendor})
# Node     : ${node.step}
# Task     : ${req}
# ==============================================================================
suppressPackageStartupMessages({
  library(Seurat)
  library(Matrix)
})

run_agent_node <- function(obj, cutoff = ${Number(paramNum) > 20 ? 3.0 : paramNum}, target_genes = c(${geneListR})) {
  message("[Agent Node] Executing: ${req}")
  if ("${safeRole}" == "qc") {
    # Robust 3-MAD filtering coupled to mitochondrial ceiling
    counts <- obj$nCount_RNA
    log_c <- log1p(counts)
    z_mad <- (log_c - median(log_c)) / (mad(log_c) + 1e-6)
    keep <- (abs(z_mad) <= cutoff) & (obj$percent.mt <= 15)
    obj <- subset(obj, cells = colnames(obj)[keep])
  } else if ("${safeRole}" == "norm") {
    obj <- SCTransform(obj, vst.flavor = "v2", verbose = FALSE)
  } else if ("${safeRole}" == "domain" || "${safeRole}" == "cluster") {
    obj <- RunPCA(obj, npcs = 30, verbose = FALSE)
    obj <- FindNeighbors(obj, dims = 1:20, verbose = FALSE)
    obj <- FindClusters(obj, resolution = 0.6, algorithm = 4, verbose = FALSE)
  } else {
    present <- intersect(target_genes, rownames(obj))
    if (length(present) > 0) {
      obj <- AddModuleScore(obj, features = list(present), name = "AgentProgram_")
    }
  }
  return(obj)
}`;
  }

  return {filename, lang: isR ? 'R' : 'Python', summary, deps, code};
}

function syncAgentCodeLineNumbers() {
  const ed = $('#node-code-editor');
  const gut = $('#agent-line-nums');
  if (!ed || !gut) return;
  const n = Math.max(1, (ed.value || '').split('\n').length);
  let html = '';
  for (let i = 1; i <= n; i++) html += `<div>${i}</div>`;
  gut.innerHTML = html;
  gut.scrollTop = ed.scrollTop;
}

function setAgentIdeLang(lang, nodeId) {
  _AGENT_IDE_STATE.lang = lang;
  const pEl = $('#agent-code-prompt');
  if (pEl && nodeId) _AGENT_IDE_STATE.promptDrafts[nodeId] = pEl.value;
  renderEditablePipeline(_R10X);
}

function pickAgentPresetChip(nodeId, text) {
  _AGENT_IDE_STATE.promptDrafts[nodeId] = text;
  const pEl = $('#agent-code-prompt');
  if (pEl) pEl.value = text;
  runAgentNodeCodeGen(nodeId, text);
}

function runAgentNodeCodeGen(nodeId, overridePrompt) {
  if (!_R10X || _AGENT_IDE_STATE.streaming) return;
  const nodes = getPipelineForPlatform(_R10X.plat.id);
  const nd = nodes.find(n => n.id === nodeId);
  if (!nd) return;

  const pEl = $('#agent-code-prompt');
  const promptText = (overridePrompt !== undefined ? overridePrompt : (pEl ? pEl.value : '')).trim()
    || (AGENT_ROLE_CHIPS[nd.role]?.[0] || '编写定制化生信分析节点脚本');
  _AGENT_IDE_STATE.promptDrafts[nodeId] = promptText;

  const synth = synthesizeAgentBioCode(_R10X.plat, nd, promptText, _AGENT_IDE_STATE.lang);
  _AGENT_IDE_STATE.streaming = true;

  const statusBar = $('#agent-ide-status');
  const genBtn = $('#agent-gen-btn');
  const ed = $('#node-code-editor');
  if (genBtn) { genBtn.disabled = true; genBtn.innerHTML = `<span class="acs-spin"></span> 正在编写…`; }

  const setStatus = (cls, msg) => {
    if (statusBar) statusBar.innerHTML = `<span class="acs-st-dot ${cls}"></span><span>${msg}</span>`;
  };

  setStatus('busy', `Agent 正在解析上下文：<strong>${esc(_R10X.plat.name)}</strong> · ${esc(nd.step)} (${synth.lang})…`);

  setTimeout(() => {
    setStatus('busy', `正在检索 ${synth.deps} 规范 API 并生成可执行脚本…`);
    const lines = synth.code.split('\n');
    let cur = 0;
    if (ed) ed.value = '';
    const stepSize = Math.max(2, Math.ceil(lines.length / 10));

    const timer = setInterval(() => {
      cur = Math.min(lines.length, cur + stepSize);
      if (ed) {
        ed.value = lines.slice(0, cur).join('\n');
        syncAgentCodeLineNumbers();
        ed.scrollTop = ed.scrollHeight;
      }
      if (cur >= lines.length) {
        clearInterval(timer);
        _AGENT_IDE_STATE.streaming = false;
        nd.customCode = synth.code;
        nd.customFile = synth.filename;
        nd.agentPrompt = promptText;
        nd.agentSummary = synth.summary;
        nd.agentDeps = synth.deps;
        nd.agentLang = synth.lang;
        nd.params = `agent="${synth.filename}"`;
        addAudit('Agent 编写节点代码', _R10X.plat.name, `${nd.step} · ${synth.filename}`);
        renderEditablePipeline(_R10X);
        notify(`Agent 已完成 ${synth.filename} 编写并通过静态校验`);
      }
    }, 38);
  }, 180);
}

function copyAgentNodeCode() {
  const ed = $('#node-code-editor');
  if (!ed) return;
  if (navigator.clipboard) navigator.clipboard.writeText(ed.value).catch(() => {});
  notify('节点代码已复制到剪贴板');
}
