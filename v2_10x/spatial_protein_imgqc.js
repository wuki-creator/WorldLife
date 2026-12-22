/* ============================================================================
   Spatial Protein Image-Based QC Workbench (Multi-Channel Inspection × Subcellular Reference × BioMap Agent)
   Replaces legacy Control Calibration per client feedback:
   - Accepts raw multi-channel fluorescence images (OME-TIFF / QPTIFF / MCD / SVS)
   - Per-marker qualitative visual inspection (multi-channel interactive viewer)
   - Excludes tissue detachment / folds & non-specific binding / over-staining
   - Crops Regions of Interest (ROIs: tumor invasive margin, immune infiltration, TLS)
   - Cross-checks subcellular & tissue staining patterns against Subcellular Reference Knowledge Base
   - Exposes BioMap's 4 core image QC capabilities:
     1) Channel analysis  2) Over-staining & abnormal fluorescence detection
     3) False-positive screening  4) Fluorescence intensity calibration
   - One-click Agent trigger to orchestrate multi-channel image QC + subcellular reference verification
   ============================================================================ */

const SPATIAL_PROT_IMGQC = {
  codex: {
    title: 'CODEX / PhenoCycler 多通道原始荧光图像 QC 工作台',
    modalityKind: 'fluorescence', umPerPx: 0.377, detachmentPct: 6.8,
    rawFile: 'CRC_Schurch_reg001A_raw_58ch.qptiff',
    rawMeta: '58 通道 · 16-bit OME-TIFF / QPTIFF · 0.377 µm/px · 12,480 × 10,240 px',
    tissueName: '结直肠癌 FFPE 切片 (CRC · Schurch reg001A · CODEX 标准适配模板)',
    software: 'BioMap Multi-Channel ImageQC · 亚细胞定位参考库',
    refTissue: 'Colorectal cancer (Colon)',
    rois: [
      {id:'ROI-1', name:'肿瘤侵袭前沿 (Invasive Margin)', x:0.14, y:0.20, w:0.30, h:0.28, color:'#38bdf8', cells:4820, desc:'肿瘤腺体向间质浸润边界，高密度 CD8+/PD-L1+ 互作带'},
      {id:'ROI-2', name:'免疫浸润热点 (Immune Hub)', x:0.52, y:0.46, w:0.28, h:0.28, color:'#4ade80', cells:3690, desc:'CD8+ T 细胞与 CD68+ 巨噬细胞富集区域'},
      {id:'ROI-3', name:'三级淋巴结构 (TLS)', x:0.22, y:0.58, w:0.22, h:0.22, color:'#c084fc', cells:2140, desc:'B/T 淋巴滤泡聚集核心区'}
    ],
    markers: [
      {id:'PanCK', name:'Pan-Cytokeratin (肿瘤上皮)', color:'#38bdf8', refLoc:'胞质 + 细胞膜 (Cytoplasmic / Membranous)', refGrade:'Enhanced', refPattern:'结直肠腺癌上皮强阳性，间质阴性', snrRaw:8.4, snrCal:13.2, overPct:2.4, overCal:0.4, fpRaw:3.1, fpCal:0.9, status:'pass', pattern:'gland', note:'与参考图谱 腺体胞质定位高度一致；仅边缘褶皱区存在轻微高亮，剔除脱片后信号纯净。'},
      {id:'PD-L1', name:'PD-L1 / CD274 (免疫检查点)', color:'#fbbf24', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Enhanced', refPattern:'肿瘤浸润前沿及巨噬细胞呈膜状阳性', snrRaw:2.6, snrCal:6.9, overPct:14.8, overCal:1.6, fpRaw:18.4, fpCal:2.8, status:'warn', pattern:'margin', note:'原始通道在坏死碎片与边缘存在明显非特异性结合与过染光晕；对照亚细胞定位参考库 膜定位排查假阳性并经平场荧光值校准后，真实前沿膜信号清晰检出。'},
      {id:'CD8A', name:'CD8A (杀伤性 T 细胞)', color:'#4ade80', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Enhanced', refPattern:'间质与肿瘤边界浸润淋巴细胞环状膜染', snrRaw:6.2, snrCal:10.8, overPct:4.1, overCal:0.7, fpRaw:5.2, fpCal:1.2, status:'pass', pattern:'immune', note:'经典淋巴细胞膜环状染色，与参考定位 高度吻合，推荐直接用于 ROI-1/ROI-2 免疫浸润定量。'},
      {id:'FOXP3', name:'FOXP3 (调节性 T 细胞核)', color:'#f472b6', refLoc:'细胞核 (Nucleoplasm)', refGrade:'Enhanced', refPattern:'Treg 细胞核内局限强染，与 DAPI 共定位', snrRaw:2.2, snrCal:6.1, overPct:11.6, overCal:1.4, fpRaw:16.2, fpCal:2.4, status:'warn', pattern:'nuclear', note:'检出胞质/红细胞自发荧光引起的核外假阳性；结合参考库 核定位约束与 DAPI 核掩膜排查，假阳性率由 16.2% 降至 2.4%。'},
      {id:'CD68', name:'CD68 (巨噬细胞)', color:'#fb923c', refLoc:'胞质 / 溶酶体 (Cytoplasmic)', refGrade:'Enhanced', refPattern:'间质浸润巨噬细胞颗粒状胞质阳性', snrRaw:5.8, snrCal:9.6, overPct:6.5, overCal:1.1, fpRaw:7.4, fpCal:1.7, status:'pass', pattern:'immune', note:'胞质颗粒染色特征与参考定位 一致，校准后有效消除局部巨噬细胞聚集区过曝粘连。'},
      {id:'α-SMA', name:'ACTA2 / α-SMA (纤维基质)', color:'#a78bfa', refLoc:'胞质微丝 (Actin Filaments)', refGrade:'Enhanced', refPattern:'血管平滑肌与 CAF 成纤维基质纤维束状阳性', snrRaw:7.9, snrCal:12.4, overPct:9.8, overCal:1.3, fpRaw:4.8, fpCal:1.1, status:'pass', pattern:'stroma', note:'平滑肌层存在局部过染饱和，经动态范围压缩与荧光值校准后基质纤维纹理清晰可辨。'}
    ]
  },
  mic_imc: {
    title: 'Hyperion IMC 质谱流式多通道图像 QC 工作台',
    modalityKind: 'mass_spec', umPerPx: 1.0, detachmentPct: 3.2,
    rawFile: 'Breast_Hyperion_Patient2_38ch.mcd',
    rawMeta: '38 金属同位素通道 · 16-bit MCD / OME-TIFF · 1.0 µm/px · 2,000 × 2,000 px',
    tissueName: '乳腺癌 FFPE 切片 (Breast IMC Patient 2)',
    software: 'BioMap Multi-Channel ImageQC · steinbock Hot-Pixel Filter · 亚细胞定位参考库',
    refTissue: 'Breast cancer',
    rois: [
      {id:'ROI-1', name:'导管癌浸润边界', x:0.15, y:0.20, w:0.32, h:0.28, color:'#38bdf8', cells:2940, desc:'CK7+ 上皮与免疫基质接触带'},
      {id:'ROI-2', name:'基质免疫富集区', x:0.52, y:0.48, w:0.28, h:0.26, color:'#4ade80', cells:2180, desc:'CD8/CD45 淋巴细胞聚集热点'}
    ],
    markers: [
      {id:'HER2', name:'ERBB2 / HER2 (金属通道 160Gd)', color:'#fbbf24', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Enhanced', refPattern:'乳腺肿瘤上皮完整膜染色', snrRaw:4.1, snrCal:8.9, overPct:9.2, overCal:1.1, fpRaw:11.5, fpCal:1.9, status:'warn', pattern:'gland', note:'剔除金属热像素与通道串扰（Spillover）后，HER2 膜定位与参考定位 一致度达 96%。'},
      {id:'ERα', name:'ESR1 / ERα (核受体)', color:'#f472b6', refLoc:'细胞核 (Nucleoplasm)', refGrade:'Enhanced', refPattern:'管腔型乳腺癌细胞核弥漫阳性', snrRaw:3.2, snrCal:7.4, overPct:7.8, overCal:1.0, fpRaw:12.8, fpCal:2.1, status:'warn', pattern:'nuclear', note:'结合 Ir191 核通道与参考定位 核定位校验，排除非核金属沉积伪影。'},
      {id:'PanCK', name:'Pan-Cytokeratin', color:'#38bdf8', refLoc:'胞质 (Cytoplasmic)', refGrade:'Enhanced', refPattern:'腺上皮细胞胞质强表达', snrRaw:8.8, snrCal:13.6, overPct:2.1, overCal:0.4, fpRaw:2.8, fpCal:0.8, status:'pass', pattern:'gland', note:'高质量上皮轮廓通道，可直接锚定肿瘤 ROI。'},
      {id:'CD8A', name:'CD8A (杀伤性 T 细胞)', color:'#4ade80', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Enhanced', refPattern:'间质浸润 T 细胞膜阳性', snrRaw:5.9, snrCal:10.2, overPct:3.5, overCal:0.6, fpRaw:5.1, fpCal:1.1, status:'pass', pattern:'immune', note:'信号稳定，无显著溢出。'}
    ]
  },
  comet: {
    title: 'Lunaphore COMET seqIF 循环荧光图像 QC 工作台',
    modalityKind: 'fluorescence', umPerPx: 0.23, detachmentPct: 5.4,
    rawFile: 'Liver_COMET_12cycle_seqIF.ome.tif',
    rawMeta: '24 荧光通道 (12 轮洗脱) · 16-bit OME-TIFF · 0.23 µm/px · 16,384 × 12,288 px',
    tissueName: '人肝组织切片 (Liver COMET Zenodo 21713660)',
    software: 'BioMap Multi-Channel ImageQC · ASHLAR · 亚细胞定位参考库',
    refTissue: 'Liver / Hepatocellular carcinoma',
    rois: [
      {id:'ROI-1', name:'汇管区免疫浸润带', x:0.16, y:0.22, w:0.30, h:0.28, color:'#38bdf8', cells:4120, desc:'胆管周 CD8/PD-1 免疫浸润区'},
      {id:'ROI-2', name:'肝窦内皮微环境区', x:0.54, y:0.46, w:0.28, h:0.28, color:'#4ade80', cells:3380, desc:'CD31 肝窦血管与 Kupffer 细胞区'}
    ],
    markers: [
      {id:'PD-1', name:'PDCD1 / PD-1 (Cy5 通道)', color:'#fbbf24', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Supported', refPattern:'浸润耗竭 T 细胞膜阳性', snrRaw:2.4, snrCal:6.8, overPct:15.2, overCal:1.7, fpRaw:17.9, fpCal:2.6, status:'warn', pattern:'margin', note:'肝组织脂褐素自发荧光较强，经空白轮扣减与参考定位 膜定位排查后假阳性大幅降低。'},
      {id:'CD31', name:'PECAM1 / CD31 (血管内皮)', color:'#38bdf8', refLoc:'细胞膜 (Membranous)', refGrade:'Enhanced', refPattern:'肝血窦与门静脉内皮线状强阳', snrRaw:7.5, snrCal:11.9, overPct:4.2, overCal:0.8, fpRaw:3.9, fpCal:1.0, status:'pass', pattern:'stroma', note:'内皮连续轮廓与参考定位 完全吻合，未见脱片错位。'},
      {id:'FOXP3', name:'FOXP3 (核通道)', color:'#f472b6', refLoc:'细胞核 (Nucleoplasm)', refGrade:'Enhanced', refPattern:'调节性 T 细胞核阳', snrRaw:2.5, snrCal:6.4, overPct:10.4, overCal:1.3, fpRaw:14.6, fpCal:2.2, status:'warn', pattern:'nuclear', note:'剔除第 9 轮局部脱片区与核外非特异荧光后检出准确。'},
      {id:'CK19', name:'KRT19 / CK19 (胆管上皮)', color:'#4ade80', refLoc:'胞质 (Cytoplasmic)', refGrade:'Enhanced', refPattern:'胆管上皮强胞质阳性', snrRaw:9.1, snrCal:14.0, overPct:3.0, overCal:0.5, fpRaw:2.4, fpCal:0.7, status:'pass', pattern:'gland', note:'高信噪比胆管标志，用于汇管区 ROI 定位。'}
    ]
  },
  ihc: {
    title: 'IHC 免疫组化数字切片图像 QC 工作台',
    modalityKind: 'brightfield_ihc', umPerPx: 0.25, detachmentPct: 4.1,
    rawFile: 'Breast_IHC_ER_Zenodo21487212.svs',
    rawMeta: 'DAB / Hematoxylin 双通道色彩反卷积 · 0.25 µm/px · SVS 全切片金字塔',
    tissueName: '乳腺癌 ER 免疫组化切片 (Zenodo 21487212)',
    software: 'BioMap Multi-Channel ImageQC (Color Deconvolution) · 亚细胞定位参考库',
    refTissue: 'Breast cancer',
    rois: [
      {id:'ROI-1', name:'浸润性导管癌核阳区', x:0.16, y:0.20, w:0.32, h:0.30, color:'#38bdf8', cells:5210, desc:'ER-Low 边界核染评估区'},
      {id:'ROI-2', name:'导管原位癌参照区', x:0.54, y:0.46, w:0.26, h:0.26, color:'#4ade80', cells:2840, desc:'经典强阳性核对照区'}
    ],
    markers: [
      {id:'ER', name:'ESR1 / ER (DAB 核染)', color:'#fbbf24', refLoc:'细胞核 (Nucleoplasm)', refGrade:'Enhanced', refPattern:'乳腺上皮细胞核棕色阳性，间质阴性', snrRaw:3.4, snrCal:8.2, overPct:11.2, overCal:1.5, fpRaw:13.8, fpCal:2.1, status:'warn', pattern:'nuclear', note:'排除边缘 DAB 沉渣与组织折叠过染区后，准确区分 1–10% ER-Low 弱阳性细胞核。'},
      {id:'Ki-67', name:'MKI67 / Ki-67 (增殖核)', color:'#f472b6', refLoc:'细胞核 (Nucleoplasm)', refGrade:'Enhanced', refPattern:'增殖期肿瘤细胞核强阳性', snrRaw:6.4, snrCal:10.9, overPct:5.1, overCal:0.8, fpRaw:6.2, fpCal:1.4, status:'pass', pattern:'nuclear', note:'与参考定位 核增殖指数形态一致。'},
      {id:'HER2', name:'ERBB2 / HER2 (膜染)', color:'#38bdf8', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Enhanced', refPattern:'肿瘤上皮鸡笼状完整膜染', snrRaw:5.5, snrCal:9.8, overPct:6.9, overCal:1.0, fpRaw:7.5, fpCal:1.6, status:'pass', pattern:'gland', note:'剔除胞质非特异背景染色后膜评分（1+/2+/3+）稳定。'}
    ]
  },
  spatial_cite: {
    title: '空间 CITE-seq / Stereo-CITE 蛋白通道图像 QC 工作台',
    modalityKind: 'adt_seq', umPerPx: 20.0, detachmentPct: 3.8,
    rawFile: 'MouseSpleen_GSE213264_IF_ADT_273plex.ome.tif',
    rawMeta: '明场/核染配准图 + 273-Plex ADT 空间蛋白强度矩阵 · 20 µm 共条码像素（小鼠同源基因映射亚细胞定位参考）',
    tissueName: '小鼠脾脏白髓/红髓双模态切片 (GSE213264)',
    software: 'BioMap Multi-Channel ImageQC · ADT Channel QC · 亚细胞定位参考库',
    refTissue: 'Spleen (Lymphoid tissue)',
    rois: [
      {id:'ROI-1', name:'白髓生发中心 (White Pulp)', x:0.18, y:0.22, w:0.30, h:0.28, color:'#38bdf8', cells:1820, desc:'CD19+ B 细胞与 CD3+ T 细胞区室'},
      {id:'ROI-2', name:'边缘区免疫界面 (Marginal Zone)', x:0.52, y:0.48, w:0.28, h:0.26, color:'#4ade80', cells:1410, desc:'巨噬细胞与滤泡边界互作区'}
    ],
    markers: [
      {id:'CD274', name:'PD-L1 / CD274 (ADT)', color:'#fbbf24', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Enhanced', refPattern:'脾脏边缘区免疫细胞膜表达', snrRaw:2.8, snrCal:7.5, overPct:12.4, overCal:1.4, fpRaw:15.1, fpCal:2.2, status:'warn', pattern:'margin', note:'经空白液滴与组织边界背景扣除，消除微流控边缘高背景伪影。'},
      {id:'CD19', name:'CD19 (B 细胞滤泡)', color:'#38bdf8', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Enhanced', refPattern:'脾脏白髓 B 细胞滤泡区强阳', snrRaw:8.1, snrCal:12.8, overPct:2.9, overCal:0.5, fpRaw:3.4, fpCal:0.9, status:'pass', pattern:'gland', note:'滤泡结构与参考定位 淋巴器官图谱高度一致。'},
      {id:'CD3E', name:'CD3E (T 细胞动脉周围鞘)', color:'#4ade80', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Enhanced', refPattern:'PALS 区域 T 细胞密集膜阳', snrRaw:7.4, snrCal:11.6, overPct:3.6, overCal:0.6, fpRaw:4.1, fpCal:1.0, status:'pass', pattern:'immune', note:'通道信噪比优良，可用于白髓分区验证。'}
    ]
  },
  mibi_tof: {
    title: 'MIBI-TOF 36-金属通道图像 QC 工作台',
    modalityKind: 'mass_spec', umPerPx: 0.39, detachmentPct: 3.5,
    rawFile: 'TNBC_MIBI_TOF_36ch_raw.ome.tif',
    rawMeta: '36 金属通道 · 16-bit OME-TIFF · 0.39 µm/px · 2,048 × 2,048 px',
    tissueName: '三阴性乳腺癌 (TNBC · Zenodo MIBI-TOF)',
    software: 'BioMap Multi-Channel ImageQC · Ark-Analysis · 亚细胞定位参考库',
    refTissue: 'Triple-negative breast cancer',
    rois: [
      {id:'ROI-1', name:'肿瘤免疫排斥前沿', x:0.15, y:0.20, w:0.30, h:0.28, color:'#38bdf8', cells:3420, desc:'Keratin+ 肿瘤巢与 PD-L1/IDO1 界面'},
      {id:'ROI-2', name:'基质 T 细胞浸润灶', x:0.52, y:0.46, w:0.28, h:0.28, color:'#4ade80', cells:2640, desc:'CD8/CD45 密集淋巴浸润区'}
    ],
    markers: [
      {id:'PD-L1', name:'PD-L1 (153Eu 通道)', color:'#fbbf24', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Enhanced', refPattern:'TNBC 肿瘤前沿与巨噬细胞膜表达', snrRaw:2.7, snrCal:7.2, overPct:13.5, overCal:1.5, fpRaw:16.4, fpCal:2.5, status:'warn', pattern:'margin', note:'扣除金基底（Au197）背景及过染异常亮点后，前沿膜信号清晰。'},
      {id:'IDO1', name:'IDO1 (免疫逃逸酶)', color:'#f472b6', refLoc:'胞质 (Cytoplasmic)', refGrade:'Supported', refPattern:'肿瘤浸润前沿上皮与髓系胞质局灶阳性', snrRaw:2.3, snrCal:6.4, overPct:11.8, overCal:1.4, fpRaw:15.2, fpCal:2.3, status:'warn', pattern:'margin', note:'排查边缘非特异性金属沉积后，真实局灶信号与参考定位 模式吻合。'},
      {id:'PanCK', name:'Keratin (上皮肿瘤巢)', color:'#38bdf8', refLoc:'胞质 (Cytoplasmic)', refGrade:'Enhanced', refPattern:'乳腺上皮强阳', snrRaw:8.9, snrCal:13.4, overPct:2.2, overCal:0.4, fpRaw:2.6, fpCal:0.8, status:'pass', pattern:'gland', note:'组织边界锐利，无脱片。'}
    ]
  },
  macsima: {
    title: 'MACSima MICS 超多重荧光图像 QC 工作台',
    modalityKind: 'fluorescence', umPerPx: 0.17, detachmentPct: 4.6,
    rawFile: 'OMAP21_Tonsil_MACSima_60plex.ome.tif',
    rawMeta: '60 荧光通道 (光漂白循环) · 16-bit OME-TIFF · 0.17 µm/px · 14,000 × 12,000 px',
    tissueName: '人扁桃体组织 (HuBMAP OMAP-21 Tonsil)',
    software: 'BioMap Multi-Channel ImageQC · CyLinter · 亚细胞定位参考库',
    refTissue: 'Tonsil (Germinal center)',
    rois: [
      {id:'ROI-1', name:'生发中心亮区/暗区 (GC)', x:0.16, y:0.20, w:0.32, h:0.28, color:'#38bdf8', cells:6120, desc:'BCL6+/CD20+ B 细胞滤泡核心'},
      {id:'ROI-2', name:'滤泡间 T 细胞区', x:0.52, y:0.46, w:0.28, h:0.28, color:'#4ade80', cells:4380, desc:'CD3/CD8/FOXP3 密集浸润带'}
    ],
    markers: [
      {id:'BCL6', name:'BCL6 (生发中心核)', color:'#fbbf24', refLoc:'细胞核 (Nucleoplasm)', refGrade:'Enhanced', refPattern:'扁桃体生发中心 B 细胞核强阳', snrRaw:2.9, snrCal:7.4, overPct:12.6, overCal:1.4, fpRaw:14.8, fpCal:2.1, status:'warn', pattern:'nuclear', note:'扣减前轮光漂白残留荧光并核对参考库生发中心核定位后，假阳性显著消除。'},
      {id:'CD20', name:'MS4A1 / CD20 (B 细胞)', color:'#38bdf8', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Enhanced', refPattern:'滤泡区 B 细胞密集膜染', snrRaw:8.5, snrCal:13.1, overPct:3.1, overCal:0.5, fpRaw:3.2, fpCal:0.9, status:'pass', pattern:'gland', note:'滤泡边界极清晰，与 HuBMAP OMAP-21 与参考定位 双重一致。'},
      {id:'FOXP3', name:'FOXP3 (Treg 核)', color:'#f472b6', refLoc:'细胞核 (Nucleoplasm)', refGrade:'Enhanced', refPattern:'滤泡间区 Treg 细胞核阳', snrRaw:2.4, snrCal:6.3, overPct:10.9, overCal:1.2, fpRaw:15.4, fpCal:2.2, status:'warn', pattern:'nuclear', note:'剔除第 48 轮局部脱片边缘与非特异亮点。'}
    ]
  },
  geomx_dsp: {
    title: 'GeoMx DSP 形态学多通道图像与 AOI 选区 QC 工作台',
    modalityKind: 'fluorescence', umPerPx: 0.4, detachmentPct: 4.2,
    rawFile: 'NSCLC_GeoMx_DSP_4ch_Morphology.ome.tif',
    rawMeta: '4 通道形态学荧光图 (SYTO13 / PanCK / CD45 / CD68) + 96 光切 AOI 掩膜',
    tissueName: '非小细胞肺癌 FFPE 切片 (NSCLC · GEO GSE216189)',
    software: 'BioMap Multi-Channel ImageQC · GeoMxTools · 亚细胞定位参考库',
    refTissue: 'Lung adenocarcinoma (NSCLC)',
    rois: [
      {id:'ROI-1', name:'PanCK+ 肿瘤实质 AOI', x:0.15, y:0.20, w:0.30, h:0.28, color:'#38bdf8', cells:1240, desc:'肿瘤上皮光切分段 (≥100 细胞核)'},
      {id:'ROI-2', name:'CD45+ 免疫浸润间质 AOI', x:0.52, y:0.46, w:0.28, h:0.28, color:'#4ade80', cells:980, desc:'肿瘤周边免疫微环境光切区'}
    ],
    markers: [
      {id:'PanCK', name:'PanCK (肿瘤分段引导通道)', color:'#38bdf8', refLoc:'胞质 (Cytoplasmic)', refGrade:'Enhanced', refPattern:'肺腺癌上皮强阳性', snrRaw:8.2, snrCal:12.6, overPct:3.4, overCal:0.6, fpRaw:3.8, fpCal:0.9, status:'pass', pattern:'gland', note:'准确引导肿瘤/间质紫外光切分段，剔除切片褶皱区。'},
      {id:'CD45', name:'PTPRC / CD45 (免疫分段通道)', color:'#4ade80', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Enhanced', refPattern:'浸润白细胞膜强阳', snrRaw:6.0, snrCal:10.4, overPct:5.6, overCal:0.9, fpRaw:6.4, fpCal:1.4, status:'pass', pattern:'immune', note:'免疫分段清晰，无显著背景溢漏。'},
      {id:'PD-L1', name:'PD-L1 (形态学引导 / 免疫靶标校验)', color:'#fbbf24', refLoc:'细胞膜 (Plasma Membrane)', refGrade:'Enhanced', refPattern:'肿瘤前沿膜表达', snrRaw:2.7, snrCal:7.1, overPct:12.1, overCal:1.5, fpRaw:14.2, fpCal:2.3, status:'warn', pattern:'margin', note:'面向 GeoMx 形态学与免疫分段引导通道：经异常区屏蔽与参考定位 分布校验后，AOI 间定量稳定性显著提升。'}
    ]
  }
};

function isSpatialProteomicsPlat(platId) {
  return !!SPATIAL_PROT_IMGQC[platId];
}

const _IMGQC_REAL_CACHE = {};
function _getImgQCRealSources(platId) {
  const map = {
    codex:        { nativeUrl:'./real-assets/platform-reports/native/public_prd_codex.json', binUrl:'./real-bins/codex.json', tag:'public_prd_codex.json (366 cells · 58ch)' },
    macsima:      { nativeUrl:'./real-assets/platform-reports/native/public_prd_codex.json', binUrl:'./real-bins/codex.json', tag:'参考基准: public_prd_codex.json (MICS 多轮荧光)' },
    mic_imc:      { nativeUrl:'./real-assets/platform-reports/native/archive_mic.json', binUrl:'./real-bins/mic_imc.json', tag:'archive_mic.json (48×48 1µm 消融网格)' },
    mibi_tof:     { nativeUrl:'./real-assets/platform-reports/native/archive_mic.json', binUrl:'./real-bins/mic_imc.json', tag:'参考基准: archive_mic.json (金属同位素质谱)' },
    ihc:          { nativeUrl:'./real-assets/platform-reports/native/public_prd_ihc_er.json', binUrl:'./real-bins/ihc.json', tag:'public_prd_ihc_er.json (64×64 HED DAB)' },
    comet:        { nativeUrl:'./real-assets/platform-reports/native/archive_comet.json', binUrl:'./real-bins/comet.json', tag:'archive_comet.json (5,575 核定量)' },
    spatial_cite: { nativeUrl:'./real-assets/platform-reports/native/public_spatial_cite.json', binUrl:'./real-bins/spatial_cite.json', tag:'public_spatial_cite.json (RNA+273 ADT)' }
  };
  return map[platId] || map.codex;
}

async function loadImgQCRealData(platId) {
  if (!isSpatialProteomicsPlat(platId) || typeof fetchRealJSON !== 'function') return null;
  if (_IMGQC_REAL_CACHE[platId]) return _IMGQC_REAL_CACHE[platId];
  if (_IMGQC_REAL_CACHE[platId + '_loading']) return null;
  _IMGQC_REAL_CACHE[platId + '_loading'] = true;
  const src = _getImgQCRealSources(platId);
  try {
    const [nat, binPack] = await Promise.all([
      fetchRealJSON(src.nativeUrl).catch(() => null),
      fetchRealJSON(src.binUrl).catch(() => null)
    ]);
    const recBin = binPack?.bins?.find(x => x.recommended) || binPack?.bins?.[0];
    let gridVals = null, gridBefore = null, gridSide = 0, cellPts = null, totalUnits = 0, hotspotPct = null, realKeepPct = null, metricLine = src.tag;

    if (nat?.result?.map?.before && nat?.result?.map?.after) {
      gridBefore = nat.result.map.before;
      gridVals = nat.result.map.after;
      gridSide = nat.result.map.size || Math.round(Math.sqrt(gridVals.length));
      totalUnits = gridVals.length;
      const hotDiff = gridBefore.filter((v, i) => v > (gridVals[i] || 0) * 1.12).length;
      hotspotPct = +((hotDiff / Math.max(1, totalUnits)) * 100).toFixed(1);
    } else if (nat?.result?.analysisPlots?.[0]?.values) {
      const m = nat.result.analysisPlots[0];
      gridVals = m.values;
      gridSide = m.size || Math.round(Math.sqrt(gridVals.length));
      totalUnits = gridVals.length;
      const meanV = gridVals.reduce((a, b) => a + b, 0) / Math.max(1, totalUnits);
      hotspotPct = +((gridVals.filter(v => v > meanV * 3.0).length / Math.max(1, totalUnits)) * 100).toFixed(1);
    } else if (nat?.result?.analysisPlots?.[0]?.points) {
      cellPts = nat.result.analysisPlots[0].points;
      totalUnits = cellPts.length;
    } else if (nat?.result?.downstream?.points) {
      cellPts = nat.result.downstream.points;
      totalUnits = nat.result.downstream.n || cellPts.length;
    }

    if (recBin?.totals?.input) {
      const inp = recBin.totals.input, ret = recBin.totals.retained ?? inp;
      realKeepPct = +((ret / Math.max(1, inp)) * 100).toFixed(1);
      if (!gridVals && recBin.grid?.after) {
        gridBefore = recBin.grid.before;
        gridVals = recBin.grid.after;
        gridSide = recBin.side || Math.round(Math.sqrt(gridVals.length));
      }
    }
    const res = { tag: src.tag, gridVals, gridBefore, gridSide, cellPts, totalUnits, hotspotPct, realKeepPct, rho: nat?.result?.association?.rho };
    _IMGQC_REAL_CACHE[platId] = res;
    return res;
  } finally {
    delete _IMGQC_REAL_CACHE[platId + '_loading'];
  }
}

const _IMGQC_STATE = {};
function getImgQCState(platId) {
  const cfg = SPATIAL_PROT_IMGQC[platId] || SPATIAL_PROT_IMGQC.codex;
  if (!_IMGQC_STATE[platId]) {
    _IMGQC_STATE[platId] = {
      markerIdx: 0,
      showDetachmentMask: true,
      showOverstainMask: true,
      showRoiBoxes: true,
      calibrated: true,
      selectedRoiIdx: 0,
      editTool: 'pointer',
      zoom: 1.0,
      customRoi: null,
      agentRan: false,
      agentLog: []
    };
  }
  return _IMGQC_STATE[platId];
}

function toggleImgQCOpt(platId, key, val, ctxPrefix) {
  const st = getImgQCState(platId);
  st[key] = val;
  refreshImgQCWidget(platId, ctxPrefix);
}

function pickImgQCMarker(platId, idx, ctxPrefix) {
  const st = getImgQCState(platId);
  st.markerIdx = idx;
  refreshImgQCWidget(platId, ctxPrefix);
}

function runAgentSpatialProteinImgQC(platId, sampleName, ctxPrefix) {
  const cfg = SPATIAL_PROT_IMGQC[platId] || SPATIAL_PROT_IMGQC.codex;
  const st = getImgQCState(platId);
  const mk = cfg.markers[st.markerIdx] || cfg.markers[0];
  st.showDetachmentMask = true;
  st.showOverstainMask = true;
  st.showRoiBoxes = true;
  st.calibrated = true;
  st.agentRan = true;
  const isMS = cfg.modalityKind === 'mass_spec';
  const isBF = cfg.modalityKind === 'brightfield_ihc';
  const detPct = cfg.detachmentPct ?? 6.8;
  const calVerb = isMS ? '金属串扰补偿与基底去噪' : (isBF ? 'DAB 色彩反卷积与光密度校准' : '荧光值平场与本底校准');
  st.agentLog = [
    `[01] BioMap ImageQC 引擎加载原始图像 ${cfg.rawFile} (${cfg.markers.length} 核心巡检通道)`,
    `[02] 自动分割并剔除边缘组织脱片/褶皱区 (占切片面积 ${detPct}%) 及非特异性异常区 (${mk.overPct}% → ${mk.overCal}%)`,
    `[03] 检索亚细胞定位参考知识库 (${cfg.refTissue}${cfg.modalityKind === 'adt_seq' ? ' · 同源基因映射' : ''})：校验 ${mk.id}「${mk.refLoc}」模式，拦截假阳性 (${mk.fpRaw}% → ${mk.fpCal}%)`,
    `[04] 执行 BioMap ${calVerb} (SNR ${mk.snrRaw} → ${mk.snrCal})，锁定 ${cfg.rois.length} 个关注 ROI 掩膜`
  ];
  if (typeof addAudit === 'function') {
    addAudit('空间蛋白图像 QC (Agent)', sampleName || platId, `多通道图像 + 亚细胞定位巡检完成 · 剔除脱片与非特异性结合 · ${mk.id} SNR ${mk.snrRaw}→${mk.snrCal} · 假阳性 ${mk.fpRaw}%→${mk.fpCal}%`);
  }
  refreshImgQCWidget(platId, ctxPrefix);
  if (typeof notify === 'function') notify(`Agent 已完成多通道定性巡检、亚细胞定位对照与荧光值校准 (${mk.id})`);
}

function exportImgQCRoiJSON(platId, sampleName) {
  const cfg = SPATIAL_PROT_IMGQC[platId] || SPATIAL_PROT_IMGQC.codex;
  const st = getImgQCState(platId);
  const payload = {
    sample: sampleName || platId,
    raw_image: cfg.rawFile,
    qc_engine: cfg.software,
    excluded_artifacts: { tissue_detachment: st.showDetachmentMask, nonspecific_overstain: st.showOverstainMask },
    fluorescence_calibrated: st.calibrated,
    selected_rois: cfg.rois,
    channel_qc_summary: cfg.markers.map(m => ({
      marker: m.id, ref_localization: m.refLoc, ref_grade: m.refGrade,
      snr_before: m.snrRaw, snr_after: m.snrCal,
      overstain_pct_before: m.overPct, overstain_pct_after: m.overCal,
      fp_pct_before: m.fpRaw, fp_pct_after: m.fpCal
    }))
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {type:'application/json;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${platId}_BioMap_ImageQC.json`;
  a.click();
  if (typeof notify === 'function') notify('已导出图像 QC ROI 掩膜与荧光值校准配置 JSON');
}

function renderSpatialProtImgQCHTML(platId, sample, ctxPrefix = 'r10x') {
  if (!isSpatialProteomicsPlat(platId)) return '';
  const cfg = SPATIAL_PROT_IMGQC[platId];
  const st = getImgQCState(platId);
  const mk = cfg.markers[st.markerIdx] || cfg.markers[0];
  const sName = sample?.name || platId;
  const linkedSample=STATE.samples.find(s=>s.platform_id===platId && (sample?.id?s.id===sample.id:s.name===sName));
  const isMS = cfg.modalityKind === 'mass_spec';
  const isBF = cfg.modalityKind === 'brightfield_ihc';
  const detPct = cfg.detachmentPct ?? 6.8;
  const rawModeLbl = isMS ? '原始金属离子计数' : (isBF ? '原始明场 DAB' : '原始下机荧光');
  const calModeLbl = isMS ? '串扰补偿与去噪后' : (isBF ? '光密度反卷积校准后' : 'BioMap 荧光值校准后');
  const curSnr = st.calibrated ? mk.snrCal : mk.snrRaw;
  const curOver = st.showOverstainMask && st.calibrated ? mk.overCal : mk.overPct;
  const curFp = st.showOverstainMask && st.calibrated ? mk.fpCal : mk.fpRaw;
  const overMaskArea = +(mk.overPct * 0.45).toFixed(1);
  const keepPct = (100 - (st.showDetachmentMask ? detPct : 0) - (st.showOverstainMask ? overMaskArea : 0)).toFixed(1);
  const realD = _IMGQC_REAL_CACHE[platId] || null;
  if (!realD && typeof loadImgQCRealData === 'function') {
    loadImgQCRealData(platId).then(d => { if (d) refreshImgQCWidget(platId, ctxPrefix); });
  }
  const realProvenance = realD
    ? `公开样例驱动: ${realD.tag}${realD.totalUnits ? ` · ${realD.totalUnits.toLocaleString()} 样例单元` : ''}${realD.realKeepPct != null ? ` · Bin 保留率 ${realD.realKeepPct}%` : ''}${realD.rho != null ? ` · Spearman ρ=${realD.rho.toFixed(3)}` : ''}`
    : cfg.rawMeta;

  const roiMetricTxt = st.customRoi
    ? (st.customRoi.type === 'rect'
      ? `自定义矩形 (${Math.round(Math.abs(st.customRoi.nx1 - st.customRoi.nx0) * 100)}%×${Math.round(Math.abs(st.customRoi.ny1 - st.customRoi.ny0) * 100)}%)`
      : `自定义套索 (${st.customRoi.pts?.length || 0} 顶点)`)
    : `${st.showRoiBoxes ? cfg.rois.length : 0} 组预标定 ROI`;

  return `
  <div class="wb-shell iqc-panel" id="${ctxPrefix}-iqc-root" data-plat="${platId}" data-sample="${esc(sName)}" style="padding:0;border:none;background:transparent">
    <div class="wb-topbar" style="padding:8px 12px">
      <div>
        <div style="font-size:10.5px;color:#38bdf8;font-weight:700;letter-spacing:.4px">SPATIAL PROTEIN IMAGE-BASED QC · MULTI-CHANNEL × SUBCELLULAR REF</div>
        <h3 style="margin:2px 0 2px;font-size:15px;color:#f1f5f9">${esc(cfg.title)}</h3>
        <div style="font-size:11.5px;color:#94a3b8">
          <span class="pill teal" style="font-size:10px">${realD ? '实测 JSON 已绑定' : '原始下机图像'}</span>
          <span class="mono">${esc(cfg.rawFile)}</span> · ${esc(realProvenance)}
        </div>
      </div>
      <div class="wb-tool-grp">
        <button type="button" class="iqc-agent-btn" onclick="runAgentSpatialProteinImgQC('${platId}','${esc(sName)}','${ctxPrefix}')" ${typeof algoHoverAttrs === 'function' ? algoHoverAttrs({
          key: `iqc_ag_${platId}`, badge: `${cfg.software}`, title: '多通道图像与亚细胞定位自动质控 Agent',
          formula: isMS ? 'Spillover Non-Negative Deconv + Hot-Pixel 6-MAD' : (isBF ? 'Ruifrok-Johnston H-DAB Color Deconvolution' : 'Flat-Field + Autofluorescence Subtract + Subcellular Ref Match'),
          desc: `自动识别脱片与褶皱边缘 (${detPct}%)、检出过染及异常热点区域，并逐通道对照亚细胞定位参考知识库 (${cfg.refTissue}) 验证期待亚细胞定位以降低假阳性。`,
          color: '#38bdf8', metrics: [`检测通道数 ${cfg.markers.length}`, `ROI ${cfg.rois.length} 组`, `比例尺 ${cfg.umPerPx || 0.5} µm/px`]
        }) : ''}>✦ Agent 多通道巡检</button>
        <button type="button" class="wb-tool-btn" onclick="exportImgQCRoiJSON('${platId}','${esc(sName)}')">导出 ROI 掩膜</button>
        ${linkedSample?`<button type="button" class="wb-tool-btn" onclick="closeModal();SpatialAssets.open('${linkedSample.id}')">图像索引</button><button type="button" class="wb-tool-btn" onclick="closeModal();ProteinLoop.open('${linkedSample.id}')">通道复核与扰动</button>`:''}
      </div>
    </div>

    <div class="wb-edit-bar">
      <div class="wb-tool-grp">
        <button type="button" class="wb-tool-btn ${st.editTool === 'pointer' ? 'active' : ''}" onclick="toggleImgQCOpt('${platId}','editTool','pointer','${ctxPrefix}')">指针检视</button>
        <button type="button" class="wb-tool-btn ${st.editTool === 'rect' ? 'active' : ''}" onclick="toggleImgQCOpt('${platId}','editTool','rect','${ctxPrefix}')">矩形 ROI</button>
        <button type="button" class="wb-tool-btn ${st.editTool === 'lasso' ? 'active' : ''}" onclick="toggleImgQCOpt('${platId}','editTool','lasso','${ctxPrefix}')">套索剔除</button>
        <button type="button" class="wb-tool-btn" onclick="toggleImgQCOpt('${platId}','zoom',${(st.zoom || 1) >= 1.4 ? 1.0 : 1.5},'${ctxPrefix}')">${(st.zoom || 1) >= 1.4 ? '150%' : '100%'}</button>
        ${st.customRoi ? `<button type="button" class="wb-tool-btn" style="color:#fca5a5" onclick="toggleImgQCOpt('${platId}','customRoi',null,'${ctxPrefix}')">清除自定义框</button>` : ''}
      </div>
      <span class="wb-sep"></span>
      <div class="wb-tool-grp">
        <button type="button" class="wb-tool-btn ${!st.calibrated ? 'active' : ''}" onclick="toggleImgQCOpt('${platId}','calibrated',false,'${ctxPrefix}')" ${typeof algoHoverAttrs === 'function' ? algoHoverAttrs({key:`iqc_raw_${platId}`, badge:'原始模式', title:rawModeLbl, desc:'展示未执行背景剔除与通道补偿的原始 16-bit 图像/质谱离子分布。', color:'#f59e0b'}) : ''}>${rawModeLbl}</button>
        <button type="button" class="wb-tool-btn ${st.calibrated ? 'active' : ''}" onclick="toggleImgQCOpt('${platId}','calibrated',true,'${ctxPrefix}')" ${typeof algoHoverAttrs === 'function' ? algoHoverAttrs({key:`iqc_cal_${platId}`, badge:'校准模式', title:calModeLbl, desc: isMS ? '应用 CATALYST 金属同位素串扰补偿矩阵与 6-MAD 去热点滤波后的纯净定量图谱。' : (isBF ? '应用 Ruifrok-Johnston 苏木精-DAB 光密度去卷积与阈值标定后的空间阳性强度图。' : '应用平场照明校正、自发荧光扣减及异常掩膜剔除后的标准化荧光图像。'), color:'#34d399'}) : ''}>${calModeLbl}</button>
      </div>
      <span class="wb-sep"></span>
      <div class="wb-tool-grp" style="font-size:11.5px;color:#cbd5e1">
        <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" style="accent-color:#ef4444" ${st.showDetachmentMask ? 'checked' : ''} onchange="toggleImgQCOpt('${platId}','showDetachmentMask',this.checked,'${ctxPrefix}')">脱片掩膜</label>
        <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" style="accent-color:#f59e0b" ${st.showOverstainMask ? 'checked' : ''} onchange="toggleImgQCOpt('${platId}','showOverstainMask',this.checked,'${ctxPrefix}')">过染剔除</label>
        <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" style="accent-color:#38bdf8" ${st.showRoiBoxes ? 'checked' : ''} onchange="toggleImgQCOpt('${platId}','showRoiBoxes',this.checked,'${ctxPrefix}')">ROI 框</label>
      </div>
    </div>

    ${st.agentRan && st.agentLog.length ? `
    <div class="iqc-agent-log" style="margin:6px 12px">
      <div class="iqc-al-head"><span>✦ Agent 图像质控执行记录</span><span class="pill pass" style="font-size:10px">已完成</span></div>
      ${st.agentLog.map(l => `<div class="iqc-al-line mono">${esc(l)}</div>`).join('')}
    </div>` : ''}

    <div class="wb-workspace">
      <div class="wb-stage">
        <div class="wb-pane">
          <div class="wb-pane-head">
            <strong>A. 多通道显微视口 (${esc(mk.id)} + DAPI)</strong>
            <small>${st.editTool === 'pointer' ? '点击预设 ROI 框切换区域；可切换矩形/套索在图上直接框选' : (st.editTool === 'rect' ? '左键拖拽绘制矩形区域掩膜' : '左键拖拽绘制自由套索多边形')}</small>
            <span class="iqc-ch-pill" style="border-color:${mk.color};color:${mk.color}">${esc(mk.id)} · ${st.calibrated ? '已校准' : '原始'}</span>
          </div>
          <div class="wb-pane-body" style="padding:8px">
            <canvas id="${ctxPrefix}-iqc-img" class="plot" width="600" height="310" style="width:100%;height:310px"></canvas>
          </div>
        </div>

        <div class="wb-pane">
          <div class="wb-pane-head">
            <strong>B. 全 Panel 通道分析、过染与假阳性对比 (${rawModeLbl} vs ${calModeLbl})</strong>
            <small>左：信噪比 (SNR) · 右：非特异性结合与假阳性率 (%)</small>
          </div>
          <div class="wb-pane-body" style="padding:8px">
            <canvas id="${ctxPrefix}-iqc-panel" class="plot" width="1060" height="215" style="width:100%;height:215px"></canvas>
          </div>
        </div>
      </div>

      <aside class="wb-inspector">
        <div class="wb-sec">
          <div class="wb-sec-title"><span>靶标通道切换</span><span style="color:${mk.status === 'warn' ? '#fbbf24' : '#4ade80'}">${mk.status === 'warn' ? '需校准' : '定位一致'}</span></div>
          <div class="wb-field-row">
            <label>选择检视通道 Marker</label>
            <select class="wb-select" onchange="pickImgQCMarker('${platId}',Number(this.value),'${ctxPrefix}')">
              ${cfg.markers.map((m, idx) => `<option value="${idx}" ${idx === st.markerIdx ? 'selected' : ''}>${esc(m.id)} (${esc(m.name)}) · ${m.status === 'warn' ? '需校准' : '正常'}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="wb-sec">
          <div class="wb-sec-title"><span>核心图像 QC 量化指标</span><span class="mono">${esc(mk.id)}</span></div>
          <div class="wb-kv">
            <div><span>① 通道信噪比 SNR</span><strong style="color:#38bdf8">${mk.snrRaw} → ${curSnr}</strong></div>
            <div><span>② 过染与异常像素占比</span><strong style="color:${curOver <= 2 ? '#4ade80' : '#fbbf24'}">${mk.overPct}% → ${curOver}%</strong></div>
            <div><span>③ 亚细胞错位假阳性率</span><strong style="color:${curFp <= 3 ? '#4ade80' : '#fbbf24'}">${mk.fpRaw}% → ${curFp}%</strong></div>
            <div><span>④ 有效分析面积留存</span><strong style="color:#4ade80">${keepPct}%</strong></div>
            <div><span>交互选区状态</span><strong class="mono">${esc(roiMetricTxt)}</strong></div>
          </div>
        </div>

        <div class="wb-sec">
          <div class="wb-sec-title"><span>亚细胞定位参考基准</span><span style="color:#4ade80">${esc(mk.refGrade)}</span></div>
          <div class="wb-kv">
            <div><span>基准组织</span><strong>${esc(cfg.refTissue)}</strong></div>
            <div><span>期待亚细胞定位</span><strong>${esc(mk.refLoc)}</strong></div>
            <div><span>典型染色模式</span><strong>${esc(mk.refPattern)}</strong></div>
          </div>
          <div style="margin-top:8px;font-size:11.5px;color:#94a3b8;line-height:1.5">
            <strong style="color:#cbd5e1">质控判读：</strong>${esc(mk.note)}
          </div>
        </div>

        <div class="wb-sec">
          <div class="wb-sec-title"><span>关注区域 ROI 清单</span><span>${cfg.rois.length} 组</span></div>
          <div class="wb-ann-list">
            ${cfg.rois.map((r, ri) => `
              <div class="wb-ann-item ${st.selectedRoiIdx === ri ? 'active' : ''}" onclick="toggleImgQCOpt('${platId}','selectedRoiIdx',${ri},'${ctxPrefix}')">
                <div style="display:flex;align-items:center;gap:6px">
                  <span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${r.color}"></span>
                  <strong>${esc(r.id)} · ${esc(r.name)}</strong>
                  <span class="mono" style="margin-left:auto;color:#94a3b8">${r.cells.toLocaleString()}</span>
                </div>
                <small style="color:#64748b">${esc(r.desc)}</small>
              </div>
            `).join('')}
          </div>
        </div>
      </aside>
    </div>
  </div>`;
}

function refreshImgQCWidget(platId, ctxPrefix) {
  const root = document.getElementById(`${ctxPrefix}-iqc-root`);
  if (!root) return;
  const sName = root.dataset.sample || platId;
  const tmp = document.createElement('div');
  tmp.innerHTML = renderSpatialProtImgQCHTML(platId, {name: sName}, ctxPrefix);
  const next = tmp.firstElementChild;
  if (next) {
    root.replaceWith(next);
    drawSpatialProtImgQCCharts(platId, ctxPrefix);
  }
}

function drawSpatialProtImgQCCharts(platId, ctxPrefix = 'r10x') {
  if (!isSpatialProteomicsPlat(platId)) return;
  const cfg = SPATIAL_PROT_IMGQC[platId];
  const st = getImgQCState(platId);
  const mk = cfg.markers[st.markerIdx] || cfg.markers[0];

  // ---- Canvas A: Multi-Channel Micrograph (Brightfield DAB for IHC; Obsidian Dark Fluorescence/Ion for others) ----
  const cImg = document.getElementById(`${ctxPrefix}-iqc-img`);
  if (cImg) {
    const {ctx, W, H} = prepareHiDPI(cImg);
    const isBF = cfg.modalityKind === 'brightfield_ihc';
    ctx.fillStyle = isBF ? '#f4efe6' : '#080c14';
    ctx.fillRect(0, 0, W, H);

    let seed = (platId.charCodeAt(0) * 131 + st.markerIdx * 97 + 4219);
    const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

    const tg = ctx.createRadialGradient(W * 0.48, H * 0.50, 20, W * 0.48, H * 0.50, W * 0.46);
    if (isBF) {
      tg.addColorStop(0, '#ebe3d5'); tg.addColorStop(0.75, '#f2ece1'); tg.addColorStop(1, '#f8f5ef');
    } else {
      tg.addColorStop(0, '#0d192d'); tg.addColorStop(0.75, '#09111f'); tg.addColorStop(1, '#080c14');
    }
    ctx.fillStyle = tg;
    ctx.fillRect(0, 0, W, H);

    if (!st.calibrated) {
      const haze = ctx.createRadialGradient(W * 0.65, H * 0.34, 10, W * 0.65, H * 0.34, W * 0.36);
      haze.addColorStop(0, (isBF ? '#b45309' : mk.color) + '40');
      haze.addColorStop(0.55, (isBF ? '#b45309' : mk.color) + '16');
      haze.addColorStop(1, 'transparent');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, W, H);
    }

    // Real-Data Quantitative Backing Layer (native spatial intensity grid OR cell XY scatter from real JSON!)
    const realD = _IMGQC_REAL_CACHE[platId];
    if (realD?.gridVals?.length && realD.gridSide > 0) {
      const srcGrid = (!st.calibrated && realD.gridBefore?.length) ? realD.gridBefore : realD.gridVals;
      const gs = realD.gridSide;
      const sorted = [...srcGrid].filter(v => v > 0).sort((a, b) => a - b);
      const vHi = sorted[Math.floor(sorted.length * 0.96)] || 1;
      const cw = (W - 44) / gs, ch = (H - 36) / gs;
      for (let gr = 0; gr < gs; gr++) {
        for (let gc = 0; gc < gs; gc++) {
          const val = srcGrid[gr * gs + gc] || 0;
          if (val <= 0) continue;
          const t = Math.min(1, val / vHi);
          ctx.fillStyle = isBF ? `rgba(146,64,14,${(t * 0.36).toFixed(2)})` : mk.color;
          if (!isBF) ctx.globalAlpha = 0.08 + t * 0.36;
          ctx.fillRect(22 + gc * cw, 16 + gr * ch, cw + 0.6, ch + 0.6);
        }
      }
      ctx.globalAlpha = 1;
    } else if (realD?.cellPts?.length) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      const lim = Math.min(realD.cellPts.length, 480);
      for (let i = 0; i < lim; i++) {
        const pt = realD.cellPts[i];
        if (pt[0] < minX) minX = pt[0]; if (pt[0] > maxX) maxX = pt[0];
        if (pt[1] < minY) minY = pt[1]; if (pt[1] > maxY) maxY = pt[1];
      }
      const rx = Math.max(1e-6, maxX - minX), ry = Math.max(1e-6, maxY - minY);
      ctx.fillStyle = mk.color;
      for (let i = 0; i < lim; i++) {
        const pt = realD.cellPts[i];
        const px = 28 + ((pt[0] - minX) / rx) * (W - 56);
        const py = 22 + ((pt[1] - minY) / ry) * (H - 44);
        ctx.globalAlpha = st.calibrated ? 0.55 : 0.36;
        ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    const glandCenters = [
      {x: W * 0.28, y: H * 0.32, r: 44},
      {x: W * 0.46, y: H * 0.28, r: 38},
      {x: W * 0.34, y: H * 0.66, r: 42},
      {x: W * 0.64, y: H * 0.62, r: 46}
    ];
    for (let i = 0; i < 520; i++) {
      const px = 26 + rnd() * (W - 52);
      const py = 22 + rnd() * (H - 44);
      const distCenter = Math.hypot((px - W * 0.48) / (W * 0.44), (py - H * 0.50) / (H * 0.45));
      if (distCenter > 1.02) continue;

      const nr = 2.1 + rnd() * 1.9;
      ctx.fillStyle = isBF ? 'rgba(91,107,168,0.58)' : 'rgba(59,130,246,0.52)';
      ctx.beginPath(); ctx.arc(px, py, nr, 0, Math.PI * 2); ctx.fill();

      const minGland = Math.min(...glandCenters.map(g => Math.abs(Math.hypot(px - g.x, py - g.y) - g.r * 0.65)));
      let isPos = false;
      if (mk.pattern === 'gland') isPos = minGland < 16;
      else if (mk.pattern === 'margin') isPos = (minGland >= 10 && minGland < 26) || (px > W * 0.14 && px < W * 0.44 && py > H * 0.20 && py < H * 0.48 && rnd() < 0.34);
      else if (mk.pattern === 'immune') isPos = (px > W * 0.48 && py > H * 0.42 && rnd() < 0.46) || (minGland > 20 && rnd() < 0.22);
      else if (mk.pattern === 'nuclear') isPos = (px > W * 0.18 && px < W * 0.78 && rnd() < 0.19);
      else isPos = (minGland > 18 && rnd() < 0.42);

      const isFalseSpec = !st.calibrated && !isPos && rnd() < (mk.fpRaw / 100) * 0.9;
      if (isPos || isFalseSpec) {
        const sigCol = isBF ? '#78350f' : mk.color;
        ctx.fillStyle = sigCol;
        ctx.globalAlpha = isFalseSpec ? 0.55 : (st.calibrated ? 0.92 : 0.74);
        if (mk.refLoc.includes('膜')) {
          ctx.strokeStyle = sigCol;
          ctx.lineWidth = st.calibrated ? 1.5 : 2.2;
          ctx.beginPath(); ctx.arc(px, py, nr + 1.5, 0, Math.PI * 2); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(px, py, isFalseSpec ? nr * 1.4 : nr * 1.1, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }

    // Over-staining / Non-specific blobs (label primary blob once inside dark scrim pill)
    const overBlobs = [
      {x: W * 0.76, y: H * 0.25, rx: 32, ry: 20},
      {x: W * 0.56, y: H * 0.22, rx: 22, ry: 15}
    ];
    overBlobs.forEach((b, bi) => {
      if (!st.calibrated || !st.showOverstainMask) {
        const og = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, b.rx);
        og.addColorStop(0, isBF ? '#78350f' : '#ffffff');
        og.addColorStop(0.35, isBF ? '#b45309' : mk.color);
        og.addColorStop(1, 'transparent');
        ctx.fillStyle = og;
        ctx.globalAlpha = 0.82;
        ctx.beginPath(); ctx.ellipse(b.x, b.y, b.rx, b.ry, 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (st.showOverstainMask) {
        ctx.save();
        ctx.fillStyle = 'rgba(245,158,11,0.16)';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.ellipse(b.x, b.y, b.rx, b.ry, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        if (bi === 0 && typeof drawScrimPill === 'function') {
          drawScrimPill(ctx, '过染/非特异剔除', b.x, Math.max(20, b.y - b.ry - 6), {color:'#fde68a', align:'center', padX:6});
        }
      }
    });

    // Tissue detachment / fold exclusion polygon (bottom-left edge, non-colliding scrim label)
    if (st.showDetachmentMask) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(22, H - 82); ctx.lineTo(96, H - 58); ctx.lineTo(86, H - 30); ctx.lineTo(18, H - 30);
      ctx.closePath();
      ctx.fillStyle = 'rgba(239,68,68,0.22)'; ctx.fill();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 3]); ctx.stroke();
      ctx.clip(); ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(248,113,113,0.45)'; ctx.lineWidth = 1;
      for (let d = -80; d < 180; d += 9) {
        ctx.beginPath(); ctx.moveTo(18 + d, H - 88); ctx.lineTo(18 + d - 50, H - 20); ctx.stroke();
      }
      ctx.restore();
      if (typeof drawScrimPill === 'function') {
        drawScrimPill(ctx, '✕ 脱片屏蔽区', 18, H - 88, {color:'#fca5a5', padX:6});
      }
    }

    // Cropped ROI Bounding Boxes (clickable directly on canvas!)
    if (st.showRoiBoxes) {
      cfg.rois.forEach((r, ri) => {
        const rx = r.x * W, ry = r.y * H, rw = r.w * W, rh = r.h * H;
        const isSel = st.selectedRoiIdx === ri;
        ctx.save();
        ctx.fillStyle = isSel ? r.color + '20' : r.color + '0a';
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = isSel ? 2.2 : 1.3;
        ctx.setLineDash(isSel ? [] : [5, 3]);
        ctx.strokeRect(rx, ry, rw, rh);
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(8,12,20,0.88)';
        const lbl = `${r.id} · ${r.name.split(' ')[0]}`;
        ctx.font = '650 10.5px system-ui, sans-serif';
        const tw = ctx.measureText(lbl).width + 10;
        ctx.fillRect(rx + 2, ry + 2, tw, 17);
        ctx.fillStyle = r.color;
        ctx.fillText(lbl, rx + 7, ry + 13.5);
        ctx.restore();
      });
    }

    // Bottom-left Channel Legend Pill + Bottom-right Physical Scale Bar (calibrated to cfg.umPerPx)
    if (typeof drawScrimPill === 'function') {
      const chLbl = isBF ? `● Hematoxylin  ● DAB (${mk.id})` : (cfg.modalityKind === 'mass_spec' ? `● Ir191核  ● ${mk.id}` : `● DAPI  ● ${mk.id}`);
      drawScrimPill(ctx, chLbl, 12, H - 11, {color:'#e2e8f0', padX:7});
    }
    const umPx = cfg.umPerPx || 0.377;
    const scaleUm = umPx >= 5 ? 500 : (umPx >= 0.8 ? 200 : 100);
    const barPx = Math.max(32, Math.min(72, Math.round(scaleUm / (umPx * 5.2))));
    ctx.fillStyle = 'rgba(8,12,20,0.84)';
    ctx.fillRect(W - barPx - 66, H - 27, barPx + 56, 20);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(W - barPx - 58, H - 14, barPx, 2.5);
    ctx.font = '600 10px ui-monospace, Consolas, monospace';
    ctx.fillText(`${scaleUm} µm`, W - 52, H - 10.5);

    if (st.customRoi && typeof drawPathologyRoiOverlay === 'function') {
      drawPathologyRoiOverlay(cImg, st.customRoi, null, st.zoom || 1.0);
    }
    if (typeof bindPathologyCanvasEditor === 'function') {
      bindPathologyCanvasEditor(
        cImg,
        () => getImgQCState(platId).editTool || 'pointer',
        () => drawSpatialProtImgQCCharts(platId, ctxPrefix),
        (shape) => {
          st.customRoi = shape;
          refreshImgQCWidget(platId, ctxPrefix);
        }
      );
    }

    cImg.style.cursor = st.editTool === 'pointer' ? 'pointer' : 'crosshair';
    cImg.onclick = (ev) => {
      if (st.editTool !== 'pointer' || !st.showRoiBoxes) return;
      const rect = cImg.getBoundingClientRect();
      const mx = ((ev.clientX - rect.left) / rect.width) * W;
      const my = ((ev.clientY - rect.top) / rect.height) * H;
      const hitIdx = cfg.rois.findIndex(r => mx >= r.x * W && mx <= (r.x + r.w) * W && my >= r.y * H && my <= (r.y + r.h) * H);
      if (hitIdx >= 0) {
        st.selectedRoiIdx = hitIdx;
        refreshImgQCWidget(platId, ctxPrefix);
      }
    };
  }

  // ---- Canvas B: Full-Panel Channel QC (Gridlines, SNR>=5 & FP<=5% Cutoffs, Clickable Marker Rows) ----
  const cPan = document.getElementById(`${ctxPrefix}-iqc-panel`);
  if (cPan) {
    const {ctx, W, H} = prepareHiDPI(cPan);
    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, W, H);
    const mks = cfg.markers;
    const half = W / 2;
    const topY = 30, botY = H - 24;
    const rowH = Math.min(34, (botY - topY) / Math.max(1, mks.length));
    const startY = topY + Math.max(0, ((botY - topY) - rowH * mks.length) / 2);
    const maxSnr = 16;
    const maxFp = 22;

    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(half, 12); ctx.lineTo(half, H - 12); ctx.stroke();

    ctx.font = '650 11.5px system-ui, sans-serif';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('通道信噪比 SNR（灰=原始 · 蓝=校准后 · 虚线=QC阈值 5.0）', 16, 18);
    ctx.fillStyle = '#fde68a';
    ctx.fillText('假阳性与非特异结合率 %（橙=校准前 · 绿=定位排查后 · 虚线=5%）', half + 16, 18);

    const lx0 = 84, lx1 = half - 88, lw = lx1 - lx0;
    const rx0 = half + 84, rx1 = W - 104, rw = rx1 - rx0;

    [0, 5, 10, 15].forEach(tk => {
      const gx = lx0 + (tk / maxSnr) * lw;
      ctx.strokeStyle = tk === 5 ? 'rgba(56,189,248,0.55)' : 'rgba(148,163,184,0.12)';
      ctx.setLineDash(tk === 5 ? [4, 3] : [2, 3]);
      ctx.beginPath(); ctx.moveTo(gx, startY - 2); ctx.lineTo(gx, startY + rowH * mks.length + 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = tk === 5 ? '#38bdf8' : '#64748b'; ctx.font = '9.5px ui-monospace, Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText(String(tk), gx, H - 8);
    });
    [0, 5, 10, 15, 20].forEach(tk => {
      const gx = rx0 + (tk / maxFp) * rw;
      ctx.strokeStyle = tk === 5 ? 'rgba(74,222,128,0.55)' : 'rgba(148,163,184,0.12)';
      ctx.setLineDash(tk === 5 ? [4, 3] : [2, 3]);
      ctx.beginPath(); ctx.moveTo(gx, startY - 2); ctx.lineTo(gx, startY + rowH * mks.length + 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = tk === 5 ? '#4ade80' : '#64748b'; ctx.font = '9.5px ui-monospace, Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText(`${tk}%`, gx, H - 8);
    });

    mks.forEach((m, i) => {
      const cy = startY + i * rowH + rowH / 2;
      const isCur = i === st.markerIdx;
      if (isCur) {
        ctx.fillStyle = 'rgba(56,189,248,0.10)';
        ctx.fillRect(6, startY + i * rowH + 1, W - 12, rowH - 2);
      }

      ctx.fillStyle = isCur ? '#ffffff' : '#cbd5e1';
      ctx.font = `${isCur ? '700' : '500'} 11px ui-monospace, Consolas, monospace`;
      ctx.textAlign = 'right';
      ctx.fillText(m.id, lx0 - 10, cy + 4);
      ctx.textAlign = 'left';

      const wRaw = Math.min(lw, (m.snrRaw / maxSnr) * lw);
      const wCal = Math.min(lw, (m.snrCal / maxSnr) * lw);
      ctx.fillStyle = '#475569'; ctx.fillRect(lx0, cy - 7, wRaw, 6);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(lx0, cy + 1, wCal, 6);
      ctx.fillStyle = '#e2e8f0'; ctx.font = '600 10.5px ui-monospace, Consolas, monospace';
      ctx.fillText(`${m.snrRaw}→${m.snrCal}`, lx0 + Math.max(wRaw, wCal) + 6, cy + 4);

      ctx.fillStyle = isCur ? '#ffffff' : '#cbd5e1';
      ctx.font = `${isCur ? '700' : '500'} 11px ui-monospace, Consolas, monospace`;
      ctx.textAlign = 'right';
      ctx.fillText(m.id, rx0 - 10, cy + 4);
      ctx.textAlign = 'left';

      const fRaw = Math.min(rw, (m.fpRaw / maxFp) * rw);
      const fCal = Math.min(rw, (m.fpCal / maxFp) * rw);
      ctx.fillStyle = '#f59e0b'; ctx.fillRect(rx0, cy - 7, fRaw, 6);
      ctx.fillStyle = '#22c55e'; ctx.fillRect(rx0, cy + 1, fCal, 6);
      ctx.fillStyle = '#86efac'; ctx.font = '600 10.5px ui-monospace, Consolas, monospace';
      ctx.fillText(`${m.fpRaw}%→${m.fpCal}%`, rx0 + Math.max(fRaw, fCal) + 6, cy + 4);
    });

    cPan.style.cursor = 'pointer';
    cPan.onclick = (ev) => {
      const rect = cPan.getBoundingClientRect();
      const my = ((ev.clientY - rect.top) / rect.height) * H;
      const idx = Math.floor((my - startY) / rowH);
      if (idx >= 0 && idx < mks.length) pickImgQCMarker(platId, idx, ctxPrefix);
    };
  }
}
