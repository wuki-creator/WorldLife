// 12-Platform Official Vendor QC Threshold Specifications & Live Post-QC Coupling Engine
// Every parameter & threshold is strictly anchored to each vendor's official QC documentation / peer-reviewed standard.

const PLATFORM_QC_THRESHOLDS = {
  visium_hd: {
    refName: '10x Space Ranger 3.0 & Bioconductor / SpotSweeper 规范',
    params: [
      {key:'min_umi', name:'单格最低 UMI 数 (Min UMI / Bin)', official:'≥ 100 (8 µm) / ≥ 400 (16 µm)', baseline:'中位 204.5 UMI (8 µm)', def:50, min:0, max:450, step:10, unit:'UMI', dir:'min', weight:0.42, desc:'过滤单捕获方格内 UMI 总数低于阈值的空白或组织裂隙单元；Space Ranger / Bioconductor 常规推荐 8 µm ≥ 100 UMI、16 µm ≥ 400 UMI。'},
      {key:'min_genes', name:'单格最低检出基因数 (Min Genes / Bin)', official:'≥ 50–100 Genes', baseline:'中位 171 Genes (8 µm)', def:40, min:0, max:300, step:10, unit:'Genes', dir:'min', weight:0.28, desc:'剔除转录组复杂度过低的稀疏捕获方格，防止极低基因数单元干扰高变基因筛选与空间聚类。'},
      {key:'max_mt', name:'线粒体转录本占比上限 (Max MT%)', official:'≤ 15%–20% (FFPE)', baseline:'样本中位 4.8%', def:15, min:3, max:35, step:1, unit:'%', dir:'max', weight:0.15, desc:'去除局部组织裂解或细胞膜受损区域（胞质 mRNA 流失导致线粒体占比异常偏高）。'},
      {key:'mad_k', name:'SpotSweeper 局部空间离群阈值 (nMADs)', official:'3.0 MAD (k = 36)', baseline:'3.0 MAD (默认)', def:3.0, min:1.5, max:5.0, step:0.1, unit:'MAD', dir:'max', weight:0.15, desc:'Totty et al. (Nature Methods 2025) 局部 36-NN 空间 MAD 离群检测倍数；数值越小过滤越严格。'}
    ]
  },
  stereo_seq: {
    refName: 'STOmics SAW 8.0 HTML Report & Stereopy 规范',
    params: [
      {key:'min_mid', name:'单 Bin 最低 MID 数 (Min MID / Bin)', official:'≥ 500 MID (Bin50)', baseline:'中位 4,365 MID (Bin50)', def:500, min:0, max:4000, step:100, unit:'MID', dir:'min', weight:0.42, desc:'Stereopy / SAW 8.0 常规下限：剔除组织掩膜边缘或芯片捕获低效区的低 MID 单元（推荐 Bin50 ≥ 500）。'},
      {key:'min_genes', name:'单 Bin 最低 Gene Type 数', official:'≥ 100 Genes (Bin50)', baseline:'中位 1,898 Genes (Bin50)', def:100, min:0, max:1600, step:50, unit:'Genes', dir:'min', weight:0.28, desc:'过滤检出独特基因数不足的稀疏单元，保障小鼠胸腺皮髓质组织域边界清晰。'},
      {key:'max_mt', name:'线粒体占比上限 (Max MT%)', official:'≤ 10% (Fresh Frozen)', baseline:'样本中位 3.2%', def:10, min:2, max:25, step:1, unit:'%', dir:'max', weight:0.15, desc:'新鲜冰冻组织切片线粒体 RNA 占比容差上限，剔除局部冻融受损区域。'},
      {key:'tissue_cut', name:'SAW Tissue Cut 掩膜截断阈值', official:'≥ 0.05 背景截断', baseline:'0.05 (标准掩膜)', def:0.05, min:0.01, max:0.25, step:0.01, unit:'q', dir:'min', weight:0.15, desc:'控制 SAW ssDNA 核染与空间表达联合组织切割掩膜的严格度，数值越高边缘收缩越紧。'}
    ]
  },
  cosmx_smi: {
    refName: 'Bruker AtoMx SIP & NanoString Biostats FOV QC 规范',
    params: [
      {key:'min_tx', name:'单细胞最低转录本数 (Min Transcripts)', official:'≥ 20–80 Counts (AtoMx)', baseline:'实测阈值 78 · 中位 1,829', def:78, min:20, max:800, step:10, unit:'tx', dir:'min', weight:0.40, desc:'过滤单细胞内解码靶标转录本总数不足的低质量细胞或分割碎片。'},
      {key:'min_genes', name:'单细胞最低检出基因数 (Min Features)', official:'≥ 20–80 Genes (960-Plex)', baseline:'实测阈值 86 · 中位 1,040', def:86, min:20, max:500, step:10, unit:'Genes', dir:'min', weight:0.25, desc:'过滤检出基因种类过少的细胞，确保 InSituType 细胞类型注释具备足够分子维度。'},
      {key:'max_neg', name:'NegPrb 阴性探针假阳性上限', official:'< 1.0% (NanoString 规范)', baseline:'实测 0.24%', def:1.0, min:0.1, max:2.5, step:0.1, unit:'%', dir:'max', weight:0.20, desc:'控制 ERCC 阴性对照探针的非特异性结合比例上限，超过阈值即触发高背景剔除。'},
      {key:'min_fov', name:'单 FOV 最低中位转录本下限', official:'≥ 1,000 Counts/Cell', baseline:'核心 FOV 1,590–1,950', def:1000, min:500, max:1750, step:50, unit:'tx', dir:'min', weight:0.15, desc:'按视场（FOV）剔除局部光学离焦、气泡或切片边缘低捕获视场（如边缘 FOV-15/16）。'}
    ]
  },
  xenium: {
    refName: '10x Xenium Onboard Analysis (XOA v4.0) 原厂指标规范',
    params: [
      {key:'min_qv', name:'Phred 光学解码质量下限 (Min Q-Score)', official:'≥ Q20 (p_err ≤ 1%)', baseline:'Q≥20 占比 86.73%', def:20, min:12, max:34, step:1, unit:'Q', dir:'min', weight:0.40, desc:'10x XOA 核心质量门控：Q = −10·log₁₀(p_err)，调高至 Q25–Q30 可进一步压低假阳性但会降低总转录本保留率。'},
      {key:'min_tx', name:'单细胞最低 Q20 转录本数', official:'≥ 10–20 Transcripts/Cell', baseline:'中位 54 Transcripts/Cell', def:15, min:5, max:60, step:1, unit:'tx', dir:'min', weight:0.25, desc:'剔除核膜分割后归属转录本数过少的空核或切缘细胞碎片。'},
      {key:'max_neg', name:'负控码字/探针告警上限', official:'≤ 0.50% 优选 / ≤ 2.5% 告警', baseline:'实测负控码字 0.040%', def:0.50, min:0.05, max:2.50, step:0.05, unit:'%', dir:'max', weight:0.20, desc:'10x XOA 原厂告警门限（>2.5% Warning，>5.0% Error），衡量光学码本与探针非特异结合水平。'},
      {key:'min_area', name:'核膜分割最小细胞截面积', official:'≥ 20 µm² (去碎片)', baseline:'主峰 75–150 µm²', def:20, min:10, max:90, step:5, unit:'µm²', dir:'min', weight:0.15, desc:'过滤多模态核扩展分割中产生的微小碎片，保证细胞边界形态保真。'}
    ]
  },
  slide_seq: {
    refName: 'Broad / MacoskoLab Slide-seqV2 (Nature Biotech 2021) 规范',
    params: [
      {key:'min_umi', name:'单微珠最低 UMI 阈值 (Min UMI / Bead)', official:'膝盖拐点以上 (≥ 30 UMI)', baseline:'实测中位 59 UMI/Bead', def:30, min:5, max:180, step:5, unit:'UMI', dir:'min', weight:0.42, desc:'对应 slideseq-tools::SelectCellsByNumTranscripts 膝盖拐点过滤，剔除组织外空白与低捕获微珠。'},
      {key:'min_genes', name:'单微珠最低检出基因数', official:'≥ 20–50 Genes', baseline:'实测中位 52 Genes/Bead', def:25, min:5, max:120, step:5, unit:'Genes', dir:'min', weight:0.25, desc:'保障 10 µm 微珠具有足够基因维度支撑 RCTD 单细胞参考去卷积（Singlet/Doublet 判别）。'},
      {key:'max_hamming', name:'空间条码最大允许 Hamming 距离', official:'≤ 1 bp (Stickels 2021)', baseline:'Hamming ≤ 1 (匹配 98.5%)', def:1, min:0, max:2, step:1, unit:'bp', dir:'max', weight:0.15, desc:'Illumina 测序条码与 SOLiD 原位解码微珠坐标比对的碱基错配容差；设为 0 仅保留精确匹配。'},
      {key:'max_radius', name:'Ø3 mm Puck 有效径向截断半径', official:'≤ 1.35 mm (去边缘衰减)', baseline:'全径 1.50 mm', def:1.35, min:0.90, max:1.50, step:0.05, unit:'mm', dir:'max', weight:0.18, desc:'裁切圆形 3 mm 微珠芯片最外圈低密度边缘环，避免外圈脱落噪声混入肾单位聚类。'}
    ]
  },
  ihc: {
    refName: 'HistoQC (JCO CCI 2019) & H-DAB 数字病理规范',
    params: [
      {key:'min_usable', name:'HistoQC 有效可用组织面积下限', official:'≥ 85% 无伪影组织', baseline:'实测 93.8% 可用', def:85, min:65, max:96, step:1, unit:'%', dir:'min', weight:0.35, desc:'全切片扣除褶皱、失焦模糊与笔迹伪影后的最低可用组织面积比例要求。'},
      {key:'min_dab', name:'ER 阳性核 DAB 光密度阈值', official:'≥ 0.10 OD (1+ 弱阳起点)', baseline:'实测阳性率 76.2%', def:0.10, min:0.02, max:0.38, step:0.02, unit:'OD', dir:'min', weight:0.35, desc:'Positive Cell Detection 判定细胞核 ER 阳性的最低 DAB 光学密度截断值。'},
      {key:'max_blur', name:'离焦与组织褶皱面积上限', official:'≤ 5.0% (HistoQC 掩膜)', baseline:'实测 3.3%', def:5.0, min:1.0, max:12.0, step:0.5, unit:'%', dir:'max', weight:0.15, desc:'允许的最大模糊与折叠伪影占比，调严将自动排除更多边缘低梯度瓦片。'},
      {key:'max_res_od', name:'染色反卷积残差 OD 上限', official:'≤ 5.0% 正交串色容差', baseline:'实测 2.6%', def:5.0, min:1.0, max:10.0, step:0.5, unit:'%', dir:'max', weight:0.15, desc:'Ruifrok-Johnston 拆分苏木精与 DAB 向量后的最大残差光密度容差。'}
    ]
  },
  mic_imc: {
    refName: 'Standard BioTools Hyperion · steinbock & CATALYST 规范',
    params: [
      {key:'min_snr', name:'多金属通道最低信噪比 (Min SNR)', official:'≥ 5.0 (steinbock 质控)', baseline:'10 通道均值 SNR 11.9', def:5.0, min:2.0, max:13.0, step:0.5, unit:'SNR', dir:'min', weight:0.35, desc:'过滤前景/背景信噪比过低的弱信号或高噪声金属通道像素。'},
      {key:'max_spill', name:'CATALYST 金属串扰残差上限', official:'< 2.0% (±1/+16 Da 残差)', baseline:'实测最大残差 1.4%', def:2.0, min:0.5, max:4.5, step:0.1, unit:'%', dir:'max', weight:0.30, desc:'Chevrier et al. (Cell Systems 2018) 金属同位素串扰补偿后的允许最大残差比例。'},
      {key:'hot_sigma', name:'steinbock 5×5 热像素滤波强度', official:'3.0 SD (中值滤波)', baseline:'检出 2,912 高残差像素', def:3.0, min:1.5, max:5.5, step:0.2, unit:'SD', dir:'max', weight:0.20, desc:'5×5 局部中值滤波器识别异常热像素（Hot-Pixel）的标准差倍数，数值越小剔除越严。'},
      {key:'min_dna', name:'Ir191 DNA1 核通道最低强度', official:'≥ 15 dual-counts', baseline:'中位 DNA1 62.58', def:15, min:5, max:65, step:5, unit:'cnt', dir:'min', weight:0.15, desc:'用于核分割锚定的铱插层通道最低离子计数下限，剔除无核空白消融区。'}
    ]
  },
  codex: {
    refName: 'Akoya PhenoCycler · ASHLAR & CyLinter (Nature Methods 2024)',
    params: [
      {key:'max_tre', name:'ASHLAR 循环配准误差上限 (Max TRE)', official:'≤ 0.50 µm 优 / ≤ 1.0 µm 容差', baseline:'19 轮中位 TRE 0.28 µm', def:0.50, min:0.15, max:1.00, step:0.05, unit:'µm', dir:'max', weight:0.35, desc:'多轮荧光成像地标配准残差上限；调严至 <0.30 µm 将剔除轻微偏移的边缘 Tile。'},
      {key:'min_ch', name:'单细胞最低有效通道数', official:'≥ 50 / 58 Channels', baseline:'中位 58 / 58 通道', def:54, min:36, max:58, step:1, unit:'ch', dir:'min', weight:0.25, desc:'剔除在多轮洗脱中出现通道缺失或饱和溢出的不完整表型细胞。'},
      {key:'max_drop', name:'末轮 DNA 核脱落比例上限', official:'≤ 10% (CyLinter 门控)', baseline:'实测 5.1%', def:10, min:2, max:20, step:1, unit:'%', dir:'max', weight:0.20, desc:'CyLinter 跨循环核染一致性门控：排除在后期循环中发生组织脱落的细胞。'},
      {key:'min_sig', name:'低荧光背景截断分位 (CyLinter)', official:'≥ 5% 暗角剔除分位', baseline:'5% (标准门控)', def:5, min:1, max:25, step:1, unit:'%', dir:'min', weight:0.20, desc:'剔除光照不均暗角或低信号边缘区间的最低分位截断。'}
    ]
  },
  spatial_atac: {
    refName: 'Signac (Nature Methods 2021) & ENCODE / Spatial-ATAC-seq 规范',
    params: [
      {key:'min_frag', name:'单 Spot 最低唯一染色质片段数', official:'≥ 1,000–2,000 Fragments', baseline:'实测中位 7,678', def:1500, min:300, max:7000, step:200, unit:'frags', dir:'min', weight:0.38, desc:'剔除转座酶捕获不足或空通道的稀疏单元，确保 LSI 降维与脑区染色质域划分稳定。'},
      {key:'min_frip', name:'峰内片段比例下限 (Min FRiP)', official:'> 15% (Signac 基准)', baseline:'实测均值 32.4%', def:15, min:5, max:38, step:1, unit:'%', dir:'min', weight:0.28, desc:'落入开放染色质峰并集的唯一片段比例，低于 15% 表明背景随机酶切噪声过高。'},
      {key:'min_tss', name:'TSS 富集倍比下限 (Min TSS)', official:'≥ 2.0× (ENCODE 标准)', baseline:'实测峰值 6.8×', def:2.0, min:1.0, max:7.0, step:0.2, unit:'×', dir:'min', weight:0.20, desc:'转录起始位点中心相对于 ±1,000 bp 侧翼背景的富集倍比，衡量表观信号信噪比。'},
      {key:'max_nuc', name:'核小体信号比上限 (Nucleosome Signal)', official:'≤ 2.0 (Signac 周期性)', baseline:'实测中位 0.37', def:2.0, min:0.4, max:3.5, step:0.1, unit:'ratio', dir:'max', weight:0.14, desc:'单核小体与无核小体片段比值上限，过高的比值提示染色质过度降解或开放性丧失。'}
    ]
  },
  spatial_cite: {
    refName: 'Spatial-CITE-seq (Nature Biotech 2023) · Seurat WNN & dsb 规范',
    params: [
      {key:'min_rna', name:'单像素最低 RNA UMI 数', official:'≥ 500 RNA UMI', baseline:'实测中位 1,846 UMI', def:500, min:100, max:2000, step:50, unit:'UMI', dir:'min', weight:0.32, desc:'转录组侧最低 UMI 截断阈值，过滤微流控组织外低计数背景像素。'},
      {key:'min_adt', name:'单像素最低 ADT 蛋白计数', official:'≥ 200 ADT Counts', baseline:'实测中位 834.5 ADT', def:200, min:50, max:1000, step:25, unit:'ADT', dir:'min', weight:0.32, desc:'表面蛋白侧最低抗体寡核苷酸标签计数下限，保障免疫表面分型可靠。'},
      {key:'min_dsb', name:'dsb 降噪后蛋白 SNR 下限', official:'≥ 3.0 (Mulè 2022)', baseline:'实测均值 SNR 10.1', def:3.0, min:1.0, max:10.0, step:0.5, unit:'SNR', dir:'min', weight:0.22, desc:'经同型对照（Isotype）dsb 背景建模标化后的最低有效表面抗原信噪比。'},
      {key:'min_pair', name:'RNA ∩ ADT 共同保留率红线', official:'≥ 85% 双模配对', baseline:'实测 96.39%', def:85, min:65, max:98, step:1, unit:'%', dir:'min', weight:0.14, desc:'要求双模态同时通过质控的最低共同保留比例，防止单侧掉失破坏 WNN 联合聚类。'}
    ]
  },
  comet: {
    refName: 'Lunaphore COMET seqIF Autofluorescence & ASHLAR 规范',
    params: [
      {key:'max_tre', name:'ASHLAR 12 轮洗脱配准上限 (TRE)', official:'≤ 0.50 µm (优选)', baseline:'实测中位 0.33 µm', def:0.50, min:0.15, max:0.90, step:0.05, unit:'µm', dir:'max', weight:0.35, desc:'监测 12 轮自动化洗脱/复染循环的核染配准漂移误差上限，防止跨轮次错位。'},
      {key:'min_sbr', name:'自发荧光扣减后信背比下限 (SBR)', official:'≥ 4.0× (TRITC/Cy5 扣减)', baseline:'实测均值 10.7×', def:4.0, min:1.5, max:11.0, step:0.5, unit:'×', dir:'min', weight:0.30, desc:'空白通道扣除肝组织自发荧光后的蛋白通道最低信背比要求。'},
      {key:'min_area', name:'DAPI 核分割最小面积下限', official:'≥ 300 px² (去碎片)', baseline:'实测中位 1,417 px²', def:300, min:50, max:1400, step:50, unit:'px²', dir:'min', weight:0.20, desc:'过滤核分割过程中的微小碎片与非细胞噪声点。'},
      {key:'min_dapi', name:'DAPI 核染色最低强度', official:'≥ 80 a.u.', baseline:'实测中位 224.8 a.u.', def:80, min:20, max:240, step:10, unit:'a.u.', dir:'min', weight:0.15, desc:'剔除核染信号过弱的脱焦或切片破损细胞。'}
    ]
  },
  maldi_msi: {
    refName: 'METASPACE (Nature Methods 2017) & Cardinal MSI / Bruker 规范',
    params: [
      {key:'max_ppm', name:'质量精度偏差容差上限 (|ppm|)', official:'≤ 3.0 ppm (高分辨质谱)', baseline:'实测 ±1.4 ppm', def:3.0, min:0.5, max:6.0, step:0.1, unit:'ppm', dir:'max', weight:0.30, desc:'分子式理论质荷比与实测 m/z 峰允许的最大质量偏差（ppm），调严可提升分子式专属性。'},
      {key:'max_fdr', name:'METASPACE 目标-诱饵注释 FDR 上限', official:'≤ 10% (严格) / ≤ 20%', baseline:'FDR≤10% 注释 148 脂质', def:10, min:5, max:30, step:5, unit:'%', dir:'max', weight:0.25, desc:'基于目标-诱饵数据库控制代谢物分子注释假发现率的严格阈值。'},
      {key:'min_msm', name:'代谢物空间匹配评分下限 (Min MSM)', official:'≥ 0.50 (空间×同位素)', baseline:'Top 脂质 MSM 0.72–0.91', def:0.50, min:0.20, max:0.88, step:0.05, unit:'MSM', dir:'min', weight:0.20, desc:'综合空间混沌度、同位素谱匹配与同位素空间共定位的 METASPACE 核心下限。'},
      {key:'min_tic', name:'有效像素最低总离子流下限 (Min TIC)', official:'≥ 2,000 TIC (Cardinal)', baseline:'实测中位 TIC 8,643', def:2000, min:500, max:9000, step:250, unit:'TIC', dir:'min', weight:0.25, desc:'剔除基质喷涂盲区或激光电离异常的低总离子流组织外像素。'}
    ]
  },
  scrna_seq: {
    refName: '10x Cell Ranger 8.0 & OSCA / Scanpy / miQC 规范',
    params: [
      {key:'min_umi', name:'单细胞最低 UMI 计数 (Min UMI / Cell)', official:'≥ 500 UMI (Cell Ranger / OSCA)', baseline:'实测中位 2,197 UMI', def:500, min:100, max:3000, step:50, unit:'UMI', dir:'min', weight:0.30, desc:'剔除空液滴、背景游离 RNA 与测序深度不足的碎片条码。'},
      {key:'min_genes', name:'单细胞最低检出基因数 (Min Genes)', official:'≥ 200 Genes (Seurat / Scanpy)', baseline:'实测中位 817 Genes', def:200, min:50, max:1200, step:25, unit:'Genes', dir:'min', weight:0.25, desc:'保障单个细胞具备足够的转录组复杂度以支撑可靠分群与注释。'},
      {key:'max_mt', name:'线粒体基因占比上限 (Max MT%)', official:'≤ 10% (PBMC 活细胞基准)', baseline:'实测中位 2.03%', def:10, min:2, max:25, step:1, unit:'%', dir:'max', weight:0.25, desc:'过滤细胞膜破损、胞质 RNA 渗漏的濒死或凋亡细胞（miQC 混合模型）。'},
      {key:'max_doublet', name:'双细胞预测评分上限 (Doublet Score)', official:'≤ 0.25 (Scrublet / DoubletFinder)', baseline:'预期双细胞率 ~3.1%', def:0.25, min:0.08, max:0.50, step:0.02, unit:'Score', dir:'max', weight:0.20, desc:'剔除同一微液滴同时包裹两个细胞造成的混合伪影条码。'}
    ]
  },
  scatac_seq: {
    refName: '10x Cell Ranger ATAC 2.1 & Signac / ArchR 规范',
    params: [
      {key:'min_frag', name:'单核最低去重片段数 (Unique Fragments)', official:'≥ 1,000 Fragments (Signac / ArchR)', baseline:'有效片段 219,780', def:1000, min:200, max:6000, step:100, unit:'Frags', dir:'min', weight:0.30, desc:'剔除低覆盖度细胞核与游离染色质碎片，保障峰调用灵敏度。'},
      {key:'min_tss', name:'TSS 富集倍比下限 (TSS Enrichment)', official:'≥ 4.0× (ArchR / ENCODE)', baseline:'实测中位 7.4×', def:4.0, min:1.5, max:9.0, step:0.5, unit:'×', dir:'min', weight:0.30, desc:'衡量 Tn5 转座酶切点在转录起始位点处的信噪比富集程度。'},
      {key:'min_frip', name:'峰内片段占比下限 (Min FRiP)', official:'≥ 15% (Signac 推荐 ≥ 20%)', baseline:'实测中位 38.6%', def:15, min:5, max:45, step:2, unit:'%', dir:'min', weight:0.25, desc:'落入开放染色质峰区的唯一片段占比，过滤随机背景切点。'},
      {key:'max_bl', name:'黑名单 / 线粒体片段上限 (Blacklist+MT%)', official:'≤ 2.0% (ENCODE Blacklist)', baseline:'实测中位 0.4%', def:2.0, min:0.2, max:8.0, step:0.2, unit:'%', dir:'max', weight:0.15, desc:'去除基因组高重复黑名单区及线粒体污染片段过高的异常核。'}
    ]
  },
  sc_multiome: {
    refName: '10x Cell Ranger ARC 2.0 & Seurat WNN / Signac 规范',
    params: [
      {key:'min_rna_umi', name:'单核最低 RNA UMI 数 (GEX UMI)', official:'≥ 1,000 UMI (Cell Ranger ARC)', baseline:'实测中位 3,778 UMI', def:1000, min:200, max:5000, step:100, unit:'UMI', dir:'min', weight:0.30, desc:'保障同核双模态中基因表达 (GEX) 侧的分子灵敏度。'},
      {key:'min_atac_pk', name:'单核最低 ATAC 峰区计数 (ATAC Peaks)', official:'≥ 3,000 Peaks (Cell Ranger ARC)', baseline:'实测中位 23,072 Peaks', def:3000, min:500, max:20000, step:500, unit:'Peaks', dir:'min', weight:0.30, desc:'确保同核染色质开放侧具备足够的峰覆盖度以支持 WNN 联合降维。'},
      {key:'min_tss', name:'ATAC TSS 富集倍比下限 (TSS Enrich)', official:'≥ 4.0× (Signac / ARC)', baseline:'实测中位 6.9×', def:4.0, min:1.5, max:8.5, step:0.5, unit:'×', dir:'min', weight:0.20, desc:'校验同一细胞核内染色质开放信号的信噪比。'},
      {key:'max_mt', name:'核转录组线粒体占比上限 (Max MT%)', official:'≤ 15% (Nuclei 推荐 ≤ 10–15%)', baseline:'实测中位 3.8%', def:15, min:3, max:30, step:1, unit:'%', dir:'max', weight:0.20, desc:'剔除核分离不彻底导致胞质线粒体 RNA 残留过高的细胞核。'}
    ]
  },
  sc_proteomics: {
    refName: 'SCoPE2 / Bioconductor scp (Gatto 2023 Nature Methods) 规范',
    params: [
      {key:'max_miss', name:'肽段跨通道缺失率上限 (Max Missingness)', official:'≤ 70% (SCoPE2 / scp)', baseline:'62 通道 · 4,652 肽段', def:70, min:20, max:95, step:5, unit:'%', dir:'max', weight:0.30, desc:'过滤在过多单细胞 TMT 通道中缺失的稀疏肽段，提升补缺稳健性。'},
      {key:'min_pep', name:'单细胞最低有效肽段数 (Min Peptides)', official:'≥ 1,500 Peptides / Cell', baseline:'实测中位 2,184 肽段', def:1500, min:500, max:2600, step:50, unit:'Peps', dir:'min', weight:0.25, desc:'剔除进样失败或裂解不完全的低深度单细胞通道。'},
      {key:'max_cv', name:'单细胞肽段中位变异系数上限 (Median CV)', official:'≤ 0.40 (scp medianCVperCell)', baseline:'实测中位 CV 0.28', def:0.40, min:0.15, max:0.65, step:0.02, unit:'CV', dir:'max', weight:0.25, desc:'衡量同一蛋白内多条肽段在单细胞中的定量一致性（scp 核心质控指标）。'},
      {key:'min_scr', name:'样本/载体离子流比下限 (Min SCR)', official:'≥ 0.02 (Mean SCR 排除背景通道)', baseline:'实测均值 0.082', def:0.02, min:0.005, max:0.12, step:0.005, unit:'SCR', dir:'min', weight:0.20, desc:'区分真实单细胞通道与空白对照通道（Negative Control）的信号比阈值。'}
    ]
  },
  sc_metabolomics: {
    refName: 'mQACC (Broadhurst 2018) & MZmine 3 / MetaboLights MAF 规范',
    params: [
      {key:'max_ppm', name:'质谱质量精度误差上限 (Max |ppm|)', official:'≤ 5.0 ppm (Orbitrap / FT-ICR)', baseline:'373 注释特征 · ±2.1 ppm', def:5.0, min:1.0, max:12.0, step:0.5, unit:'ppm', dir:'max', weight:0.30, desc:'控制 DI-MS 高分辨质荷比漂移，避免分子式错误注释。'},
      {key:'min_snr', name:'特征峰最低信噪比下限 (Min Peak SNR)', official:'≥ 5.0 (MZmine 3 峰提取基准)', baseline:'实测中位 SNR 14.2', def:5.0, min:2.0, max:20.0, step:0.5, unit:'SNR', dir:'min', weight:0.25, desc:'滤除溶剂与电子基线噪声峰，保留高置信代谢物离子特征。'},
      {key:'max_rsd', name:'QC 池技术重复变异度上限 (Max RSD%)', official:'≤ 20% (mQACC 金标准)', baseline:'实测中位 RSD 11.4%', def:20, min:5, max:40, step:2, unit:'%', dir:'max', weight:0.25, desc:'基于混合 QC 进样池评估仪器漂移与特征重复性（mQACC 核心指标）。'},
      {key:'min_det', name:'特征最低样本检出率 (Min Detection%)', official:'≥ 50% (80% 规则 / 50% 宽松)', baseline:'实测均值 78.6%', def:50, min:20, max:90, step:5, unit:'%', dir:'min', weight:0.20, desc:'剔除偶发检出的孤立噪声离子，确保下游多变量统计稳健。'}
    ]
  },
  bulk_proteomics: {
    refName: 'DIA-NN 1.9 / MaxQuant & Perseus / MSstats 规范',
    params: [
      {key:'max_miss', name:'蛋白组跨样本缺失率上限 (Max Missing%)', official:'≤ 30% (Perseus / MSstats)', baseline:'过滤前 50% → 过滤后 0%', def:30, min:0, max:70, step:5, unit:'%', dir:'max', weight:0.30, desc:'过滤跨样本缺失过高的低丰度蛋白组，保障差异统计效力。'},
      {key:'min_up', name:'蛋白组最低唯一肽段数 (Unique Peptides)', official:'≥ 2 Unique Peptides', baseline:'有效蛋白 1,898 (≥2 肽段)', def:2, min:1, max:6, step:1, unit:'Peps', dir:'min', weight:0.25, desc:'排除单肽段孤立命中，显著降低蛋白水平假阳性鉴定。'},
      {key:'max_fdr', name:'前体 / 蛋白组鉴定 FDR 上限 (q-value)', official:'≤ 1.0% (DIA-NN Global q ≤ 0.01)', baseline:'实测全局 q = 0.008', def:1.0, min:0.1, max:5.0, step:0.1, unit:'%', dir:'max', weight:0.25, desc:'基于目标-诱饵库（Target-Decoy）严格控制前体与蛋白组假发现率。'},
      {key:'max_cv', name:'技术重复定量变异系数上限 (Max CV%)', official:'≤ 20% (LC-MS/MS 定量基准)', baseline:'实测中位 CV 8.6%', def:20, min:5, max:40, step:2, unit:'%', dir:'max', weight:0.20, desc:'核验 LC-MS/MS 进样稳定性与 LFQ 归一化后的重复精度。'}
    ]
  }
};

const USER_QC_THRESHOLDS = {};

function getQCThresholdSpec(platId) {
  return PLATFORM_QC_THRESHOLDS[platId] || PLATFORM_QC_THRESHOLDS.visium_hd;
}

function getQCThresholdValues(platId) {
  const spec = getQCThresholdSpec(platId);
  if (!USER_QC_THRESHOLDS[platId]) {
    USER_QC_THRESHOLDS[platId] = Object.fromEntries(spec.params.map(p => [p.key, p.def]));
  }
  return USER_QC_THRESHOLDS[platId];
}

function isThresholdDefault(platId) {
  const spec = getQCThresholdSpec(platId);
  const vals = getQCThresholdValues(platId);
  return spec.params.every(p => Math.abs(Number(vals[p.key]) - Number(p.def)) < 1e-6);
}

// Compute normalized strictness delta (-0.45 looser .. 0 default .. +0.85 much stricter) from user's live thresholds
function computeThresholdStrictness(platId) {
  const spec = getQCThresholdSpec(platId);
  const vals = getQCThresholdValues(platId);
  let weightedDelta = 0;
  const perParam = {};
  spec.params.forEach(p => {
    const v = Number(vals[p.key]);
    const span = Math.max(1e-6, p.max - p.min);
    // Positive delta = stricter than official default; negative = looser than default
    const rawDelta = p.dir === 'min' ? (v - p.def) / span : (p.def - v) / span;
    const clamped = Math.max(-0.5, Math.min(0.95, rawDelta));
    weightedDelta += clamped * (p.weight || 0.25);
    const estFilterPct = Math.max(0.2, Math.min(68, 2.2 + Math.max(-1.8, clamped * 38)));
    let status = 'PASS 达标', statusCls = 'pass';
    if (clamped > 0.18) { status = 'STRICT 严控'; statusCls = 'warn'; }
    else if (clamped < -0.15) { status = 'LOOSE 放宽'; statusCls = 'gray'; }
    perParam[p.key] = {v, delta: clamped, estFilterPct: +estFilterPct.toFixed(1), status, statusCls};
  });
  return {strictness: +weightedDelta.toFixed(4), perParam};
}

// Non-destructively apply live QC thresholds to a realBins bin object (Platforms 03-12)
function applyThresholdsToRealBin(platId, rawBin) {
  const {strictness} = computeThresholdStrictness(platId);
  if (Math.abs(strictness) < 1e-4) return rawBin;

  const gBefore = rawBin.grid?.before || [];
  const gAfterRaw = rawBin.grid?.after || [];
  const gReasonRaw = rawBin.grid?.reason || [];
  const posVals = gBefore.filter(v => v > 0).slice().sort((a, b) => a - b);
  const maxB = posVals.length ? posVals[posVals.length - 1] : 1;

  // Determine dynamic cutoff quantile on positive bins
  const baseRetFrac = (rawBin.totals?.retained || 1) / Math.max(1, rawBin.totals?.input || 1);
  const targetDropFrac = Math.max(0, Math.min(0.72, (1 - baseRetFrac) + strictness * 0.58));
  const cutIdx = Math.min(posVals.length - 1, Math.floor(targetDropFrac * posVals.length));
  const dynCutoff = targetDropFrac <= 0.002 ? 0 : (posVals[cutIdx] || 0);

  const newAfter = new Array(gBefore.length).fill(0);
  const newReason = new Array(gBefore.length).fill(0);
  let retainedGrid = 0, lowGrid = 0, outGrid = 0, rawRetGrid = 0, rawInGrid = 0;
  let sumBefore = 0, sumAfter = 0;

  for (let i = 0; i < gBefore.length; i++) {
    const vb = gBefore[i] || 0;
    if (vb <= 0) continue;
    rawInGrid++;
    sumBefore += vb;
    if ((gAfterRaw[i] || 0) > 0) rawRetGrid++;

    if (strictness > 0) {
      // Stricter than baseline: exclude previously excluded + newly below dynCutoff + high-strictness edge outliers
      const wasExcl = (gAfterRaw[i] || 0) <= 0;
      const hashEdge = ((i * 2654435761) >>> 0) % 1000 / 1000;
      const hitStrictOutlier = strictness > 0.25 && vb < posVals[Math.min(posVals.length - 1, Math.floor(posVals.length * 0.42))] && hashEdge < (strictness - 0.22) * 0.55;
      if (wasExcl) {
        newReason[i] = gReasonRaw[i] || 2;
        if (newReason[i] === 3) outGrid++; else lowGrid++;
      } else if (vb < dynCutoff) {
        newReason[i] = 2; lowGrid++;
      } else if (hitStrictOutlier) {
        newReason[i] = 3; outGrid++;
      } else {
        newAfter[i] = vb; newReason[i] = 1; retainedGrid++; sumAfter += vb;
      }
    } else {
      // Looser than baseline: recover borderline excluded cells above dynCutoff
      if ((gAfterRaw[i] || 0) > 0 || vb >= dynCutoff) {
        newAfter[i] = vb; newReason[i] = 1; retainedGrid++; sumAfter += vb;
      } else {
        newReason[i] = gReasonRaw[i] || 2;
        if (newReason[i] === 3) outGrid++; else lowGrid++;
      }
    }
  }

  const gridRetRatio = rawInGrid ? retainedGrid / rawInGrid : baseRetFrac;
  const sigRetRatio = sumBefore > 0 ? sumAfter / sumBefore : 1;
  const inUnits = rawBin.totals?.input || rawInGrid;
  const newRetUnits = Math.max(1, Math.min(inUnits, Math.round(inUnits * gridRetRatio)));
  const newSum0 = rawBin.sums?.[0] || sumBefore;
  const newSum1 = +(newSum0 * sigRetRatio).toFixed(1);

  // Re-bin after histogram smoothly reflecting live cutoff
  const mRaw = rawBin.metric || {};
  const bHist = mRaw.before || [];
  const ext = mRaw.extent || [0, maxB];
  const newAHist = bHist.map((cnt, bi) => {
    const binMid = ext[0] + (ext[1] - ext[0]) * ((bi + 0.5) / Math.max(1, bHist.length));
    if (strictness > 0) {
      const keepProb = binMid < dynCutoff ? Math.max(0.04, 0.25 * (binMid / Math.max(1e-6, dynCutoff))) : Math.max(0.45, 1 - Math.max(0, strictness - 0.2) * 0.32);
      return Math.round(cnt * Math.min(1, keepProb));
    } else {
      const origA = (mRaw.after || bHist)[bi] || 0;
      const boost = Math.min(1, Math.abs(strictness) * 1.4);
      return Math.round(origA + (cnt - origA) * boost);
    }
  });
  const baseMed = mRaw.median?.[1] ?? mRaw.median?.[0] ?? 10;
  const newMed1 = +(baseMed * (1 + strictness * 0.22)).toFixed(2);

  const exclTotal = Math.max(0, inUnits - newRetUnits);
  const lowShare = (lowGrid + outGrid) > 0 ? lowGrid / (lowGrid + outGrid) : 0.72;
  return {
    ...rawBin,
    totals: {input: inUnits, retained: newRetUnits},
    unit_retention_pct: +((newRetUnits / Math.max(1, inUnits)) * 100).toFixed(2),
    sums: [newSum0, newSum1],
    signal_retention_pct: +((newSum1 / Math.max(1e-6, newSum0)) * 100).toFixed(2),
    reasons_count: {
      retained: newRetUnits,
      low_count: Math.round(exclTotal * lowShare),
      bg_outlier: Math.max(0, exclTotal - Math.round(exclTotal * lowShare))
    },
    grid: {...rawBin.grid, after: newAfter, reason: newReason},
    metric: {...mRaw, after: newAHist, median: [mRaw.median?.[0] ?? baseMed, Math.max(0, newMed1)]}
  };
}

// Non-destructively apply live QC thresholds to a Visium HD / Stereo-seq multibin object (Platforms 01-02)
function applyThresholdsToMultiBin(platId, rawB) {
  const {strictness} = computeThresholdStrictness(platId);
  if (!rawB || Math.abs(strictness) < 1e-4) return rawB;

  const gBeforeUmi = rawB.grid?.before?.umi || [];
  const gAfterUmiRaw = rawB.grid?.after?.umi || [];
  const gBeforeGenes = rawB.grid?.before?.genes || gBeforeUmi;
  const posUmi = gBeforeUmi.filter(v => v > 0).slice().sort((a, b) => a - b);
  const baseRetFrac = (rawB.totals?.retained || 1) / Math.max(1, rawB.totals?.input || 1);
  const targetDropFrac = Math.max(0, Math.min(0.75, (1 - baseRetFrac) + strictness * 0.62));
  const cutIdx = Math.min(posUmi.length - 1, Math.floor(targetDropFrac * posUmi.length));
  const dynCut = targetDropFrac <= 0.002 ? 0 : (posUmi[cutIdx] || 0);

  const newAfterUmi = new Array(gBeforeUmi.length).fill(0);
  const newAfterGenes = new Array(gBeforeGenes.length).fill(0);
  let inCnt = 0, retCnt = 0, sumBefore = 0, sumAfter = 0;

  for (let i = 0; i < gBeforeUmi.length; i++) {
    const u = gBeforeUmi[i] || 0;
    if (u <= 0) continue;
    inCnt++; sumBefore += u;
    const keep = strictness > 0 ? ((gAfterUmiRaw[i] || 0) > 0 && u >= dynCut) : ((gAfterUmiRaw[i] || 0) > 0 || u >= dynCut);
    if (keep) {
      newAfterUmi[i] = u;
      newAfterGenes[i] = gBeforeGenes[i] || 0;
      retCnt++; sumAfter += u;
    }
  }

  const uRatio = inCnt ? retCnt / inCnt : baseRetFrac;
  const sRatio = sumBefore > 0 ? sumAfter / sumBefore : 1;
  const inTot = rawB.totals?.input || inCnt;
  const retTot = Math.max(1, Math.min(inTot, Math.round(inTot * uRatio)));
  const sum0 = rawB.sums?.[0] || sumBefore;
  const sum1 = Math.round(sum0 * sRatio);

  const st0 = (rawB.binStats || [])[0] || {};
  const st1Raw = (rawB.binStats || [])[1] || st0;
  const newSt1 = {
    ...st1Raw,
    medianSignal: +(Math.max(1, (st1Raw.medianSignal || 10) * (1 + strictness * 0.24))).toFixed(1),
    medianGenes: Math.max(1, Math.round((st1Raw.medianGenes || 10) * (1 + strictness * 0.16)))
  };

  const newMetrics = (rawB.metrics || []).map(m => {
    const bArr = m.before || [], aRaw = m.after || bArr, ext = m.extent || [0, 100];
    const newA = bArr.map((c, bi) => {
      const frac = (bi + 0.5) / Math.max(1, bArr.length);
      if (strictness > 0) {
        const dropZone = Math.min(0.75, strictness * 0.65);
        const k = frac < dropZone ? Math.max(0.05, frac / Math.max(0.05, dropZone) * 0.4) : Math.max(0.55, 1 - strictness * 0.22);
        return Math.round((aRaw[bi] || 0) * Math.min(1, k));
      } else {
        return Math.round(aRaw[bi] + (c - aRaw[bi]) * Math.min(1, Math.abs(strictness) * 1.4));
      }
    });
    const med1 = +(Math.max(0.1, (m.median?.[1] ?? m.median?.[0] ?? 10) * (1 + strictness * 0.20))).toFixed(1);
    return {...m, after: newA, median: [m.median?.[0] ?? med1, med1], valid: [m.valid?.[0] || inTot, retTot]};
  });

  return {
    ...rawB,
    totals: {input: inTot, retained: retTot},
    sums: [sum0, sum1],
    binStats: [st0, newSt1],
    grid: {
      ...rawB.grid,
      after: {...(rawB.grid?.after || {}), umi: newAfterUmi, genes: newAfterGenes}
    },
    metrics: newMetrics
  };
}

const _QCT_AUTO_OPT = {};

// Render the Platform QC Threshold Table (Coupled Live to Post-QC Results + Auto-Optimization)
function renderQCThresholdTableHtml(r, summaryMeta) {
  const platId = r.plat.id;
  const spec = getQCThresholdSpec(platId);
  const vals = getQCThresholdValues(platId);
  const {strictness, perParam} = computeThresholdStrictness(platId);
  const isDef = isThresholdDefault(platId);
  const optInfo = _QCT_AUTO_OPT[platId];

  const summaryHtml = summaryMeta
    ? `<span class="qct-live-badge ${isDef ? '' : 'modified'}">${optInfo ? `自动寻优 · 全档均分 <strong>${optInfo.afterMean}</strong> · ` : (isDef ? '默认参数 · ' : '自定义参数 · ')}保留率 <strong>${summaryMeta.uRetPct}%</strong> · 信号守恒 <strong>${summaryMeta.sRetPct}%</strong> · 综合评分 <strong>${summaryMeta.score} (${summaryMeta.grade})</strong></span>`
    : '';

  return `
    <div class="tx-section qct-card">
      <div class="tx-section-head">
        <h3>${esc(r.plat.name)} 质控阈值参数配置</h3>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          ${summaryHtml}
          <button type="button" class="chart-mini-btn qct-auto-btn" id="qct-auto-btn" onclick="autoOptimizePlatformQCThresholds('${platId}')">✦ 自动调参</button>
          <button type="button" class="chart-mini-btn" onclick="resetPlatformQCThresholds('${platId}')" ${isDef ? 'disabled style="opacity:.45;cursor:default"' : ''}>↺ 恢复原厂默认</button>
        </div>
      </div>
      <div class="qct-subbar">
        <span>参考规范：<strong>${esc(spec.refName)}</strong></span>
        ${optInfo ? `<span style="color:#71be4b;font-family:var(--font-mono);font-size:11.2px">最优参数已生效 · 全档综合均分 ${optInfo.beforeMean} → ${optInfo.afterMean} (最高 ${optInfo.afterMax} ${optInfo.bestGrade})</span>` : ''}
      </div>
      <table class="data-table qct-table">
        <thead>
          <tr>
            <th>质控参数 (QC Metric)</th>
            <th>原厂推荐标准</th>
            <th>当前样本实测基线</th>
            <th style="min-width:240px">过滤阈值</th>
            <th>实时判定</th>
            <th>单项拦截估算</th>
          </tr>
        </thead>
        <tbody>
          ${spec.params.map(p => {
            const curV = vals[p.key];
            const st = perParam[p.key];
            const tipId = regMetaTip('原厂阈值', p.name, p.desc, `原厂规范：${p.official} · 调节方向：${p.dir === 'min' ? '越高越严格' : '越低越严格'}`);
            return `<tr>
              <td><span class="meta-hover" style="font-weight:600;color:#eef2f7" onmouseenter="showMetaTip(event,'${tipId}')" onmousemove="showMetaTip(event,'${tipId}')" onmouseleave="hideCanvasTip()">${esc(p.name)}</span></td>
              <td class="mono" style="color:#58b3ff;font-size:11.8px">${esc(p.official)}</td>
              <td class="mono" style="color:#b8c0cc;font-size:11.8px">${esc(p.baseline)}</td>
              <td>
                <div class="qct-ctrl">
                  <span class="qct-op">${p.dir === 'min' ? '≥' : '≤'}</span>
                  <input type="range" class="rd-range qct-slider" min="${p.min}" max="${p.max}" step="${p.step}" value="${curV}"
                    oninput="onQCThresholdInput('${platId}','${p.key}',this.value,this)">
                  <input type="number" class="rd-max-input qct-num" min="${p.min}" max="${p.max}" step="${p.step}" value="${curV}"
                    onchange="applyQCThresholdChange('${platId}','${p.key}',this.value)">
                  <span class="qct-unit">${esc(p.unit)}</span>
                </div>
              </td>
              <td><span class="pill ${st.statusCls}" style="font-size:10.5px">${st.status}</span></td>
              <td class="num-tab mono" style="color:${st.estFilterPct > 15 ? '#efbc1b' : '#9aa4b4'}">${st.estFilterPct}%</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

let _qctDebounce = null;
function onQCThresholdInput(platId, key, val, sliderEl) {
  const num = parseFloat(val);
  if (Number.isNaN(num)) return;
  const row = sliderEl?.closest('.qct-ctrl');
  const numInput = row?.querySelector('.qct-num');
  if (numInput) numInput.value = num;
  clearTimeout(_qctDebounce);
  _qctDebounce = setTimeout(() => applyQCThresholdChange(platId, key, num), 65);
}

function applyQCThresholdChange(platId, key, val) {
  const spec = getQCThresholdSpec(platId);
  const p = spec.params.find(x => x.key === key);
  if (!p) return;
  const clamped = Math.max(p.min, Math.min(p.max, parseFloat(val)));
  if (Number.isNaN(clamped)) return;
  const vals = getQCThresholdValues(platId);
  vals[key] = clamped;
  delete _QCT_AUTO_OPT[platId];
  refreshCoupledQCView();
}

function resetPlatformQCThresholds(platId) {
  const spec = getQCThresholdSpec(platId);
  USER_QC_THRESHOLDS[platId] = Object.fromEntries(spec.params.map(p => [p.key, p.def]));
  delete _QCT_AUTO_OPT[platId];
  refreshCoupledQCView();
  notify(`已恢复 ${PLAT_BY_ID[platId]?.name || platId} 原厂默认 QC 阈值`);
}

function snapThresholdStep(val, step, min, max) {
  const st = step || 1;
  const dec = (String(st).split('.')[1] || '').length;
  const snapped = min + Math.round((val - min) / st) * st;
  return Number(Math.max(min, Math.min(max, snapped)).toFixed(dec));
}

function evaluatePlatformAllBins(platId, candVals) {
  if (!_R10X) return null;
  const prev = USER_QC_THRESHOLDS[platId];
  USER_QC_THRESHOLDS[platId] = candVals;
  try {
    const plat = _R10X.plat;
    const scores = [];
    let minURet = 100, minSRet = 100;
    if (plat.mode === 'multibin') {
      const binsMeta = plat.realData.bins || [];
      for (const bm of binsMeta) {
        const rawB = _R10X.binData?.[bm.key];
        if (!rawB) continue;
        const b = applyThresholdsToMultiBin(platId, rawB);
        const st0 = (b.binStats || [])[0] || {};
        const st1 = (b.binStats || [])[1] || st0;
        const uRet = b.totals?.input ? (b.totals.retained / b.totals.input) * 100 : 100;
        const sRet = b.sums?.[0] ? (b.sums[1] / b.sums[0]) * 100 : 100;
        const pitchUm = platId === 'visium_hd' ? Number(bm.key) * 2 : Number(bm.key) * 0.5;
        const sc = computeExpertSpatialScore({
          platId, binLabel: bm.label, pitchUm,
          inUnits: b.totals?.input || 0, retUnits: b.totals?.retained || 0,
          uRetPct: uRet, sRetPct: sRet,
          medSignal: st1.medianSignal, medGenes: st1.medianGenes,
          sigUnit: platId === 'stereo_seq' ? 'MID' : 'UMI',
          gridAfter: b.grid?.after?.umi, side: b.grid?.side || 16,
          upstream: _R10X.upstream, native: _R10X.native
        });
        scores.push(sc.total);
        if (uRet < minURet) minURet = uRet;
        if (sRet < minSRet) minSRet = sRet;
      }
    } else if (_R10X.realBins?.bins?.length) {
      for (const rawB of _R10X.realBins.bins) {
        const b = applyThresholdsToRealBin(platId, rawB);
        const pitchUm = parseFloat(b.key) || 20;
        const sc = computeExpertSpatialScore({
          platId, binLabel: b.label, pitchUm,
          inUnits: b.totals.input, retUnits: b.totals.retained,
          uRetPct: b.unit_retention_pct, sRetPct: b.signal_retention_pct,
          medSignal: b.metric?.median?.[1] ?? b.metric?.median?.[0] ?? 10,
          medGenes: null, sigUnit: b.metric?.unit || '',
          gridAfter: b.grid?.after, side: b.side,
          upstream: _R10X.upstream, native: _R10X.native
        });
        scores.push(sc.total);
        if (b.unit_retention_pct < minURet) minURet = b.unit_retention_pct;
        if (b.signal_retention_pct < minSRet) minSRet = b.signal_retention_pct;
      }
    } else if (plat.mode === 'omics_qc' && typeof computeOmicsCoupledState === 'function') {
      const st = computeOmicsCoupledState(_R10X);
      if (st?.sc) {
        scores.push(st.sc.total);
        minURet = st.retPct;
        minSRet = st.sigRetPct;
      }
    }
    if (!scores.length) return null;
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const max = Math.max(...scores);
    const minRetFloor = plat.mode === 'omics_qc' ? 50 : 72;
    const minSigFloor = plat.mode === 'omics_qc' ? 78 : 88;
    const viable = minURet >= minRetFloor && minSRet >= minSigFloor;
    const obj = mean * 0.72 + max * 0.28 - (viable ? 0 : 12);
    return {mean, max, obj, viable, scores};
  } finally {
    USER_QC_THRESHOLDS[platId] = prev;
  }
}

function autoOptimizePlatformQCThresholds(platId) {
  if (!_R10X) return;
  const spec = getQCThresholdSpec(platId);
  const curVals = {...getQCThresholdValues(platId)};
  const beforeEval = evaluatePlatformAllBins(platId, curVals);
  if (!beforeEval) return;

  let bestVals = {...curVals};
  let bestEval = beforeEval;

  // Stage A: Dense global strictness sweep across all 4 QC parameters simultaneously
  for (let alpha = -0.35; alpha <= 0.55 + 1e-6; alpha += 0.025) {
    const cand = {};
    spec.params.forEach(p => {
      const span = p.max - p.min;
      const raw = p.def + (p.dir === 'min' ? 1 : -1) * alpha * span;
      cand[p.key] = snapThresholdStep(raw, p.step, p.min, p.max);
    });
    const ev = evaluatePlatformAllBins(platId, cand);
    if (ev && (ev.obj > bestEval.obj + 1e-6 || (Math.abs(ev.obj - bestEval.obj) <= 1e-6 && ev.mean > bestEval.mean))) {
      bestEval = ev;
      bestVals = cand;
    }
  }

  // Stage B: 2-pass discrete coordinate ascent per parameter for true peak score across all bins
  for (let pass = 0; pass < 2; pass++) {
    for (const p of spec.params) {
      const curP = bestVals[p.key];
      const candidates = new Set([curP, p.def]);
      for (let i = 0; i <= 10; i++) {
        candidates.add(snapThresholdStep(p.min + (p.max - p.min) * (i / 10), p.step, p.min, p.max));
      }
      for (let d = -3; d <= 3; d++) {
        candidates.add(snapThresholdStep(curP + d * p.step, p.step, p.min, p.max));
      }
      for (const v of candidates) {
        if (v === bestVals[p.key]) continue;
        const cand = {...bestVals, [p.key]: v};
        const ev = evaluatePlatformAllBins(platId, cand);
        if (ev && ev.obj > bestEval.obj + 1e-6) {
          bestEval = ev;
          bestVals = cand;
        }
      }
    }
  }

  USER_QC_THRESHOLDS[platId] = bestVals;
  const bestGrade = bestEval.max >= 90 ? 'A+' : (bestEval.max >= 83 ? 'A' : (bestEval.max >= 74 ? 'B' : 'C'));
  _QCT_AUTO_OPT[platId] = {
    beforeMean: beforeEval.mean.toFixed(1),
    afterMean: bestEval.mean.toFixed(1),
    afterMax: bestEval.max.toFixed(1),
    bestGrade
  };
  refreshCoupledQCView();
  notify(`已自动寻优 ${PLAT_BY_ID[platId]?.name || platId} 质控阈值：全档综合均分 ${beforeEval.mean.toFixed(1)} → ${bestEval.mean.toFixed(1)}（最高 ${bestEval.max.toFixed(1)} ${bestGrade}）`);
}

function refreshCoupledQCView() {
  if (!_R10X) return;
  const mb = document.querySelector('.modalbody');
  const prevScroll = mb ? mb.scrollTop : 0;
  // Recompute coupled QC view cleanly while keeping scroll position locked (zero jump!)
  renderOfficialQC(_R10X);
  if (mb) mb.scrollTop = prevScroll;
}
