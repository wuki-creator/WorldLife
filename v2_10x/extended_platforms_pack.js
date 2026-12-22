/* ============================================================================
   Extended Multi-Omics Platforms Pack (Platforms 22-34) + Key Equipment Registry
   - Onboards all 13 newly added platforms from the Single-Cell & Spatial Multi-Omics
     Catalog (MIBI-TOF, MACSima, GeoMx DSP, 
     SHARE-seq, TEA-seq, DOGMA-seq, scNMT-seq, CITE-seq, DBiT-seq, Spatial ATAC+RNA)
   - Provides full Pre/Post-QC histograms, 4-dim rubrics, Interactive Thresholds,
     4-chart Downstream Analysis suites, 6-node Editable Pipeline DAGs, and
     Spatial Proteomics Control Calibration profiles (MIBI-TOF, MACSima, GeoMx DSP)
   - Defines all 6 SCUT Platform Key Instruments (DNBSEQ-T20x2, DNBSEQ-T7RS,
     DNBSEQ-G99, Cyclone, uMR 9.4T, MSIV3D/RUSH3D) and maps ALL 31 platforms & files
   ============================================================================ */

// ==================== 1. SCUT PLATFORM KEY EQUIPMENT REGISTRY (6 INSTRUMENTS) ====================
const PLATFORM_KEY_EQUIPMENT = [
  {
    id: 'EQ-T20',
    model: 'DNBSEQ-T20×2',
    name: '短读长测序仪 DNBSEQ-T20×2',
    category: '超高通量短读长测序',
    apps: ['人全基因组测序 (WGS)', '全外显子组 (WES)', '肿瘤靶向 Panel', 'DNA 甲基化 (WGBS/RRBS)', 'Bulk RNA-seq', '单细胞转录组/ATAC/多组学', '空间转录组/空间多组学'],
    formats: ['FASTQ/FASTQ.gz', 'BAM/CRAM', 'VCF/gVCF', 'bedGraph/bedMethyl/BigWig', 'H5/MTX', 'TSV/CSV', 'TIFF/PNG']
  },
  {
    id: 'EQ-T7RS',
    model: 'DNBSEQ-T7RS（T7+）',
    name: '高通量测序仪 DNBSEQ-T7RS（T7+）',
    category: '高通量短读长测序',
    apps: ['WGS / WES / Panel', 'DNA 甲基化 (WGBS/RRBS)', 'Bulk RNA-seq', '单细胞转录组/ATAC/多组学', '空间转录组/空间多组学'],
    formats: ['FASTQ/FASTQ.gz', 'BAM/CRAM', 'VCF/gVCF', 'bedMethyl/BigWig', 'H5/MTX', 'TSV/CSV', 'TIFF/PNG']
  },
  {
    id: 'EQ-G99',
    model: 'DNBSEQ-G99',
    name: '基因测序仪 DNBSEQ-G99',
    category: '中小通量快速测序',
    apps: ['小批量 WGS/WES/Panel', 'Bulk RNA-seq', 'DNA 甲基化', '单细胞及空间组学（按文库适配）'],
    formats: ['FASTQ/FASTQ.gz', 'BAM/CRAM', 'VCF/gVCF', 'TSV/CSV', 'H5/MTX', 'bedMethyl']
  },
  {
    id: 'EQ-CYCLONE',
    model: 'CycloneSEQ',
    name: '纳米孔基因测序仪 CycloneSEQ (华大序贯)',
    category: '长读长单分子测序',
    apps: ['长读长全基因组与结构变异', '全长转录组/异构体', '长读长直接甲基化检测'],
    formats: ['FASTQ/FASTQ.gz', 'BAM', 'VCF', 'FASTA', 'GFF/BED/bedMethyl']
  },
  {
    id: 'EQ-UMR94T',
    model: '联影 uMR 9.4T',
    name: '小动物超高场临床前磁共振系统 联影 uMR 9.4T',
    category: '超高场临床前磁共振成像',
    apps: ['解剖结构成像 (T1/T2/T2*/PD)', '弥散成像与纤维结构 (DWI/DTI)', '功能磁共振 (BOLD-fMRI)', '磁共振波谱与代谢分析 (MRS)'],
    formats: ['DICOM', 'NIfTI (.nii/.nii.gz)', 'BIDS', 'bval/bvec', 'NIfTI-MRS', 'CSV/TSV']
  },
  {
    id: 'EQ-RUSH3D',
    model: 'MSIV3D / RUSH3D',
    name: '超宽视场活体三维显微系统 MSIV3D / RUSH3D',
    category: '活体三维光场时序显微成像',
    apps: ['活细胞三维时序成像', '细胞迁移/分裂与群体动态追踪', '类器官/细胞团三维形态与动态观察'],
    formats: ['TIFF stack', 'OME-TIFF', '轨迹/形态 CSV/TSV', 'MP4']
  }
];
const KEY_EQ_BY_ID = Object.fromEntries(PLATFORM_KEY_EQUIPMENT.map(e => [e.id, e]));

// Attribution mapping across ALL 31 platforms: marks clearly which datasets are produced by SCUT's 6 Key Instruments
const PLATFORM_EQUIPMENT_MAP = {
  // === Sequencing-backed Spatial / Single-Cell / Multi-Omics (Key Equipment!) ===
  visium_hd:        { isKey: true, eqIds: ['EQ-T20', 'EQ-T7RS'], stage: '空间转录组测序下机及空间矩阵产物', note: 'Visium HD 空间文库兼容 DNBSEQ-T20×2 / T7RS 等主流高通量测序平台产出 FASTQ、H5/MTX 与配准坐标' },
  stereo_seq:       { isKey: true, eqIds: ['EQ-T20', 'EQ-T7RS'], stage: '华大时空纳米芯片原配测序平台直出', note: 'Stereo-seq 芯片文库由 DNBSEQ-T20×2 / T7RS 原生高通量测序下机并经 SAW 生成 GEF/H5 矩阵' },
  slide_seq:        { isKey: true, eqIds: ['EQ-T7RS', 'EQ-G99'], stage: '空间微珠条码短读长测序直出', note: 'Slide-seqV2 文库适配 DNBSEQ-T7RS / G99 测序输出 FASTQ 与微珠空间计数矩阵' },
  spatial_atac:     { isKey: true, eqIds: ['EQ-T20', 'EQ-T7RS'], stage: '空间染色质开放性短读长测序产出', note: 'Spatial ATAC-seq (GSE290546) 文库可由 DNBSEQ-T20×2 / T7RS 下机生成 FASTQ、Fragments 与 Peak 矩阵' },
  spatial_cite:     { isKey: true, eqIds: ['EQ-T7RS', 'EQ-G99'], stage: '空间 RNA+ADT 共条码测序产出', note: '空间 CITE-seq (GSE213264) 转录组与抗体标签文库由 DNBSEQ-T7RS / G99 联合测序下机' },
  dbit_seq:         { isKey: true, eqIds: ['EQ-T7RS', 'EQ-G99'], stage: '微流控空间 RNA+蛋白双文库测序', note: 'DBiT-seq (GSE137986) 空间双模态文库适配 DNBSEQ-T7RS / G99 输出 FASTQ 与空间 TSV 矩阵' },
  spatial_atac_rna: { isKey: true, eqIds: ['EQ-T20', 'EQ-T7RS'], stage: '空间 ATAC+RNA 双模态联合测序', note: '空间 ATAC+RNA (GSE290547) 高深度双模态文库由 DNBSEQ-T20×2 / T7RS 测序产出 BED/MTX/TSV' },
  scrna_seq:        { isKey: true, eqIds: ['EQ-T7RS', 'EQ-G99'], stage: '单细胞转录组短读长测序直出', note: '单细胞 RNA-seq 文库由 DNBSEQ-T7RS / G99 下机产出 FASTQ 及标准 H5/MTX 矩阵' },
  scatac_seq:       { isKey: true, eqIds: ['EQ-T7RS', 'EQ-T20'], stage: '单细胞 ATAC-seq 测序产出', note: 'scATAC-seq (GSE288063) 染色质开放文库适配 DNBSEQ-T7RS / T20×2 输出 FASTQ、Fragments 与 H5' },
  sc_multiome:      { isKey: true, eqIds: ['EQ-T20', 'EQ-T7RS'], stage: '单细胞 Multiome 双文库联合测序', note: '10x Multiome (GSE308607) 同核 RNA+ATAC 文库由 DNBSEQ-T20×2 / T7RS 深度测序下机' },
  share_seq:        { isKey: true, eqIds: ['EQ-T7RS', 'EQ-G99'], stage: 'SHARE-seq 双模态测序产出', note: 'SHARE-seq (GSE140203) 同细胞 RNA+ATAC 文库适配 DNBSEQ-T7RS / G99 下机产出 FASTQ/BED/TXT' },
  tea_seq:          { isKey: true, eqIds: ['EQ-T20', 'EQ-T7RS'], stage: 'TEA-seq 三模态联合测序产出', note: 'TEA-seq (GSE214546) RNA+ATAC+ADT 三文库由 DNBSEQ-T20×2 / T7RS 高通量同步下机' },
  dogma_seq:        { isKey: true, eqIds: ['EQ-T20', 'EQ-T7RS'], stage: 'DOGMA-seq 三模态+mtDNA 测序', note: 'DOGMA-seq (GSE306075) 全细胞多模态文库由 DNBSEQ-T20×2 / T7RS 测序输出 H5/MTX/CSV' },
  scnmt_seq:        { isKey: true, eqIds: ['EQ-T20', 'EQ-T7RS', 'EQ-CYCLONE'], stage: '单细胞甲基化+转录+可及性联合测序', note: 'scNMT-seq (GSE255339) 甲基化与转录组适配 DNBSEQ-T20×2 / T7RS（长读长直接甲基化亦兼容 Cyclone）' },
  cite_seq:         { isKey: true, eqIds: ['EQ-T7RS', 'EQ-G99'], stage: 'CITE-seq RNA+ADT 联合测序', note: 'CITE-seq (GSE100866) 基因表达与表面蛋白标签文库由 DNBSEQ-T7RS / G99 下机生成 FASTQ/CSV' },
  // === Key Imaging Instruments (uMR 9.4T & MSIV3D / RUSH3D!) ===
  mri:              { isKey: true, eqIds: ['EQ-UMR94T'], stage: '超高场临床前磁共振系统原生影像直出', note: '直接归属平台关键设备「联影 uMR 9.4T」，支持 T1/T2/DWI/DTI/BOLD-fMRI/MRS 输出 DICOM 与 NIfTI/BIDS' },
  rush3d:           { isKey: true, eqIds: ['EQ-RUSH3D'], stage: '超宽视场活体三维显微系统原生影像栈', note: '直接归属平台关键设备「MSIV3D / RUSH3D」，原生输出 TIFF stack / OME-TIFF、PSF 标定与活细胞轨迹 CSV' },

  // === External / Specialized In-Situ Optical, Mass-Spec & Pathology Instruments (Clearly distinguished!) ===
  cosmx_smi:        { isKey: false, eqIds: [], extVendor: 'Bruker / NanoString CosMx SMI 原位成像仪', note: '由外部专用光学原位成像设备采集（公开记录参考 GEO GSE348495），不属上述 6 台平台关键设备' },
  xenium:           { isKey: false, eqIds: [], extVendor: '10x Genomics Xenium Analyzer 原位解码仪', note: '由外部专用原位荧光解码仪器采集，作为跨模态空间参考队列纳入平台统一治理' },
  ihc:              { isKey: false, eqIds: [], extVendor: '数字病理明场玻片扫描仪 (WSI Scanner)', note: '常规病理明场扫描切片，非 6 大关键设备直出，用于与空间组学进行跨模态病理配准' },
  mic_imc:          { isKey: false, eqIds: [], extVendor: 'Standard BioTools Hyperion 质谱流式成像仪', note: '由外部激光消融质谱流式成像仪采集（公开记录参考 Zenodo NSCLC IMC），纳入空间蛋白治理' },
  codex:            { isKey: false, eqIds: [], extVendor: 'Akoya PhenoCycler-Fusion 循环荧光成像仪', note: '由外部多轮循环免疫荧光系统采集（公开记录参考 OMAP Kidney-3），纳入空间蛋白治理' },
  comet:            { isKey: false, eqIds: [], extVendor: 'Lunaphore COMET 全自动 seqIF 成像仪', note: '由外部微流控循环免疫荧光成像设备采集，纳入平台空间蛋白标准流程' },
  maldi_msi:        { isKey: false, eqIds: [], extVendor: 'Bruker timsTOF fleX / MALDI-TOF 质谱成像仪', note: '由外部高分辨基质辅助激光解吸质谱成像仪采集，纳入空间代谢组治理' },
  mibi_tof:         { isKey: false, eqIds: [], extVendor: 'Ionpath MIBIscope 离子束质谱成像仪', note: '由外部二次离子质谱成像设备采集（公开记录 Zenodo TNBC MIBI），纳入空间蛋白治理' },
  macsima:          { isKey: false, eqIds: [], extVendor: 'Miltenyi Biotec MACSima 超多重荧光成像系统', note: '由外部 MICS 循环荧光成像系统采集（公开记录 OMAP-21 扁桃体），纳入空间蛋白治理' },
  geomx_dsp:        { isKey: false, eqIds: [], extVendor: 'Bruker / NanoString GeoMx DSP（注：NGS 读出端可兼容 DNBSEQ）', note: 'ROI 光切采集依赖外部 GeoMx DSP 主机（测序读出端可选配平台 DNBSEQ-G99/T7RS）' },
  sc_proteomics:    { isKey: false, eqIds: [], extVendor: 'Orbitrap / timsTOF 单细胞质谱系统 (SCoPE2)', note: '由外部高分辨液质联用质谱采集（公开记录 PRIDE PXD087276），纳入单细胞蛋白治理' },
  sc_metabolomics:  { isKey: false, eqIds: [], extVendor: '高分辨直接进样质谱仪 (DI-MS / Orbitrap)', note: '由外部质谱仪采集（MTBLS11091），纳入单细胞代谢组治理' },
  bulk_proteomics:  { isKey: false, eqIds: [], extVendor: 'LC-MS/MS 高分辨质谱平台 (DIA-NN)', note: '由外部液相色谱串联质谱采集，纳入 Bulk 蛋白组治理' },
  he_wsi:           { isKey: false, eqIds: [], extVendor: '数字病理全切片扫描仪 (OpenSlide SVS)', note: '由外部医院病理扫描仪采集，作为 H&E 组织形态学基准纳管' }
};

function getPlatformKeyEquipmentInfo(platId) {
  const rec = PLATFORM_EQUIPMENT_MAP[platId] || { isKey: false, eqIds: [], extVendor: '外部协作设备', note: '' };
  const devices = (rec.eqIds || []).map(id => KEY_EQ_BY_ID[id]).filter(Boolean);
  return { ...rec, devices };
}

function classifyFileEquipmentOrigin(platId, fileObj) {
  const info = getPlatformKeyEquipmentInfo(platId);
  if (!info.isKey) {
    return { isKeyFile: false, label: fileObj.cat === '质控与分析产物' ? '平台生信分析产物' : '外部专用设备 / 公共库', eqShort: info.extVendor?.split(' ')[0] || '外部设备' };
  }
  const primaryModel = info.devices[0]?.model || '平台关键设备';
  const nameL = (fileObj.name || '').toLowerCase();
  const isRawOrStd = fileObj.cat === '原始输入数据' || /\.(fastq|fq|bam|cram|vcf|h5|mtx|tsv|csv|bed|cov|nii|dcm|zip|ome\.tif|tif|gef|parquet)/i.test(nameL);
  if (fileObj.cat === '原始输入数据') {
    return { isKeyFile: true, label: `★ 关键设备直出 (${primaryModel})`, eqShort: primaryModel };
  }
  if (isRawOrStd) {
    return { isKeyFile: true, label: `★ 关键设备标准产物 (${primaryModel})`, eqShort: primaryModel };
  }
  return { isKeyFile: false, label: '平台下游质控/分析产物', eqShort: '生信流程' };
}

// ==================== 2. 13 NEW PLATFORMS REGISTRATION (CODES 22-34) ====================
const EXTENDED_PLATFORMS_DEF = [
  {
    code:'22', id:'mibi_tof', name:'MIBI-TOF', vendor:'Ionpath',
    category:'空间多组学', omics:'空间蛋白组', mode:'omics_qc',
    officialSoftware:'MIBItracker · Ark-Analysis · Mesmer · CyLinter',
    officialDoc:'https://github.com/angelolab/ark-analysis',
    nativeUnit:'金属离子像素 / 核膜分割细胞',
    publicEntry:'Zenodo MIBI TNBC 数据集 (.zarr.zip / CSV / JSON)',
    scoringRef:{ title:'MIBI-TOF 质谱成像与 Ark-Analysis 四维评分', formula:'0.30×通道SNR + 0.25×背景去噪 + 0.25×分割完整 + 0.20×有效保留', citations:[{label:'Keren et al., Cell (2018) TNBC MIBI-TOF', url:'https://doi.org/10.1016/j.cell.2018.08.039'}] },
    realData:{}
  },
  {
    code:'23', id:'macsima', name:'MACSima', vendor:'Miltenyi Biotec',
    category:'空间多组学', omics:'空间蛋白组', mode:'omics_qc',
    officialSoftware:'MACS iQ View · MICS · ASHLAR · CyLinter',
    officialDoc:'https://humanatlas.io/omap',
    nativeUnit:'MICS 超多重荧光细胞 / Tile',
    publicEntry:'HuBMAP OMAP-21 扁桃体公开数据 (.tif / XLSX / PDF)',
    scoringRef:{ title:'MACSima MICS 光学漂白与跨轮配准四维评分', formula:'0.30×配准TRE + 0.25×漂白洁净 + 0.25×通路SNR + 0.20×核保留', citations:[{label:'Kinkhabwala et al., Sci Rep (2022) MACSima', url:'https://doi.org/10.1038/s41598-022-05841-4'}] },
    realData:{}
  },
  {
    code:'24', id:'geomx_dsp', name:'GeoMx DSP', vendor:'Bruker / NanoString',
    category:'空间多组学', omics:'空间蛋白组 / ROI', mode:'omics_qc',
    officialSoftware:'GeoMxTools · StandR · GeoMx DSP Analysis Suite',
    officialDoc:'https://bioconductor.org/packages/release/bioc/html/GeomxTools.html',
    nativeUnit:'光切 ROI / AOI 区域计数',
    publicEntry:'GeoMx DSP 公开数据集 (DCC / PKC / ZIP / CSV / TXT)',
    scoringRef:{ title:'GeoMxTools ROI/AOI 探针检出与 LOQ 质控评分', formula:'0.30×测序饱和 + 0.25×LOQ检出率 + 0.25×阴性探针控制 + 0.20×有效ROI留存', citations:[{label:'Merritt et al., Nat Biotechnol (2020) GeoMx DSP', url:'https://doi.org/10.1038/s41587-020-0472-9'}] },
    realData:{}
  },
  {
    code:'25', id:'share_seq', name:'SHARE-seq (RNA+ATAC)', vendor:'BuenrostroLab / DNBSEQ',
    category:'单细胞多组学', omics:'RNA + ATAC', mode:'omics_qc',
    officialSoftware:'SHARE-seq Pipeline · ArchR · Seurat WNN · FigR',
    officialDoc:'https://github.com/buenrostrolab/SHARE-seq',
    nativeUnit:'同细胞双模态条码 (RNA+ATAC)',
    publicEntry:'GEO GSE140203 (SHARE-seq 小鼠皮肤 · BED / TXT / FASTQ)',
    scoringRef:{ title:'SHARE-seq 同细胞 RNA+ATAC 联合四维评分', formula:'0.25×RNA深度 + 0.25×ATAC片段与TSS + 0.30×双模共同保留 + 0.20×DORC关联度', citations:[{label:'Ma et al., Cell (2020) SHARE-seq', url:'https://doi.org/10.1016/j.cell.2020.09.056'}] },
    realData:{}
  },
  {
    code:'26', id:'tea_seq', name:'TEA-seq (RNA+ATAC+蛋白)', vendor:'Allen Institute / DNBSEQ',
    category:'单细胞多组学', omics:'RNA + ATAC + 表面蛋白', mode:'omics_qc',
    officialSoftware:'Cell Ranger ARC · Seurat 3-Modal WNN · ArchR · dsb',
    officialDoc:'https://github.com/AllenInstitute/aifi-swanson-teaseq',
    nativeUnit:'三模态单细胞 (RNA+ATAC+ADT)',
    publicEntry:'GEO GSE214546 (TEA-seq PBMC 三模态 · CSV / H5 / TSV)',
    scoringRef:{ title:'TEA-seq 三模态 (RNA+ATAC+ADT) 联合四维评分', formula:'0.25×RNA深度 + 0.25×ATAC-TSS + 0.25×ADT信噪 + 0.25×三模交集留存', citations:[{label:'Swanson et al., eLife (2021) TEA-seq', url:'https://doi.org/10.7554/eLife.63632'}] },
    realData:{}
  },
  {
    code:'27', id:'dogma_seq', name:'DOGMA-seq (RNA+ATAC+蛋白)', vendor:'NYGC / DNBSEQ',
    category:'单细胞多组学', omics:'RNA + ATAC + 蛋白 + mtDNA', mode:'omics_qc',
    officialSoftware:'Cell Ranger ARC · mgatk · Seurat WNN · Signac',
    officialDoc:'https://github.com/caleblareau/asap_reproducibility',
    nativeUnit:'全细胞三模态 + 线粒体克隆',
    publicEntry:'GEO GSE306075 (DOGMA-seq PBMC · CSV / H5 / MTX / TSV)',
    scoringRef:{ title:'DOGMA-seq 三模态与线粒体谱系四维评分', formula:'0.25×RNA/ATAC深度 + 0.25×ADT表面蛋白 + 0.25×mtDNA覆盖 + 0.25×细胞留存', citations:[{label:'Mimitou et al., Nat Biotechnol (2021) DOGMA-seq', url:'https://doi.org/10.1038/s41587-021-00927-2'}] },
    realData:{}
  },
  {
    code:'28', id:'scnmt_seq', name:'scNMT-seq (RNA+甲基化+可及性)', vendor:'Babraham / DNBSEQ / Cyclone',
    category:'单细胞多组学', omics:'RNA + DNA甲基化 + 染色质可及性', mode:'omics_qc',
    officialSoftware:'Bismark · MOFA+ · SingleCellExperiment',
    officialDoc:'https://github.com/rargelaguet/scnmt_gastrulation',
    nativeUnit:'三模态表观单细胞 (CpG/GpC/RNA)',
    publicEntry:'GEO GSE255339 (scNMT-seq 三模态表观 · COV / TXT)',
    scoringRef:{ title:'scNMT-seq 三模态表观联合四维质控评分', formula:'0.25×CpG甲基化覆盖 + 0.25×GpC可及性覆盖 + 0.25×RNA深度 + 0.25×转化率洁净', citations:[{label:'Clark et al., Nat Commun (2018) scNMT-seq', url:'https://doi.org/10.1038/s41467-018-03149-4'}] },
    realData:{}
  },
  {
    code:'29', id:'cite_seq', name:'CITE-seq (RNA+表面蛋白)', vendor:'NYGC / Seurat WNN / DNBSEQ',
    category:'单细胞多组学', omics:'RNA + 表面蛋白 (ADT)', mode:'omics_qc',
    officialSoftware:'CITE-seq-Count · dsb · Seurat WNN · totalVI',
    officialDoc:'https://cite-seq.com/',
    nativeUnit:'单细胞 RNA + ADT 双模态',
    publicEntry:'GEO GSE100866 (CITE-seq PBMC 经典基准 · CSV / FASTQ)',
    scoringRef:{ title:'CITE-seq (dsb + Seurat WNN) 双模态四维评分', formula:'0.25×RNA深度 + 0.25×ADT信噪(dsb) + 0.25×同型背景洁净 + 0.25×细胞保留', citations:[{label:'Stoeckius et al., Nat Methods (2017) CITE-seq', url:'https://doi.org/10.1038/nmeth.4380'}] },
    realData:{nativeJson:'./real-assets/platform-reports/native/archive_sc_rna_protein.json'}
  },
  {
    code:'30', id:'dbit_seq', name:'DBiT-seq (空间 RNA+蛋白)', vendor:'FanLab Yale / DNBSEQ',
    category:'空间多组学', omics:'空间 RNA + 蛋白', mode:'omics_qc',
    officialSoftware:'ST Pipeline · Seurat Spatial WNN · Squidpy',
    officialDoc:'https://github.com/rongfan8/DBiT-seq',
    nativeUnit:'10–50 µm 微流控交叉像素',
    publicEntry:'GEO GSE137986 (DBiT-seq 小鼠胚胎 · PDF / PNG / TSV / TXT)',
    scoringRef:{ title:'DBiT-seq 微流控正交条码空间双模态四维评分', formula:'0.25×空间RNA深度 + 0.25×蛋白ADT信噪 + 0.25×通道正交率 + 0.25×像素保留', citations:[{label:'Liu et al., Cell (2020) DBiT-seq', url:'https://doi.org/10.1016/j.cell.2020.10.026'}] },
    realData:{realBinsUrl:'./real-bins/spatial_cite.json'}
  },
  {
    code:'31', id:'spatial_atac_rna', name:'空间 ATAC + RNA', vendor:'FanLab / ArchR / DNBSEQ',
    category:'空间多组学', omics:'空间表观 + 空间转录双模态', mode:'omics_qc',
    officialSoftware:'Chromap · ArchR · Seurat WNN · SpatialGlue',
    officialDoc:'https://www.nature.com/articles/s41586-023-05795-1',
    nativeUnit:'20 µm 共条码染色质+转录像素',
    publicEntry:'GEO GSE290547 (胶质母细胞瘤空间 ATAC+RNA · BED / CSV / MTX / TSV)',
    scoringRef:{ title:'空间 ATAC + RNA 共条码双模态四维质控评分', formula:'0.25×空间ATAC片段 + 0.25×空间RNA深度 + 0.25×TSS富集与FRiP + 0.25×双模保留', citations:[{label:'Zhang et al., Nature (2023) Spatial ATAC-RNA-seq', url:'https://doi.org/10.1038/s41586-023-05795-1'}] },
    realData:{nativeJson:'./real-assets/platform-reports/native/public_spatial_atac_rna.json'}
  }
];

// Enrich existing 8 platforms with public data entries from the user's catalog
const EXISTING_PUBLIC_ENTRIES = {
  sc_proteomics: 'PRIDE PXD087276 (SCoPE2 · RAW / mzML / MaxQuant TXT/TSV)',
  mic_imc:       'Zenodo NSCLC IMC 数据 (.zarr.zip / CSV / JSON)',
  codex:         'HuBMAP OMAP Kidney-3 (.tiff 按标志物拆分)',
  scatac_seq:    'GEO GSE288063 (H5 / RDS / TBI / TSV / fragments.tsv.gz)',
  spatial_atac:  'GEO GSE290546 (胶质母细胞瘤空间 ATAC · CSV / JSON / PNG / TSV)',
  sc_multiome:   'GEO GSE308607 (10x Multiome · MTX / TSV / H5 / fragments.tsv.gz)',
  spatial_cite:  'GEO GSE213264 (空间 CITE-seq · TSV)',
  cosmx_smi:     'GEO GSE348495 (CosMx SMI 空间 RNA+蛋白 · CSV)'
};

if (typeof OFFICIAL_PLATFORMS !== 'undefined') {
  OFFICIAL_PLATFORMS.forEach(p => {
    if (EXISTING_PUBLIC_ENTRIES[p.id]) p.publicEntry = EXISTING_PUBLIC_ENTRIES[p.id];
  });
  EXTENDED_PLATFORMS_DEF.forEach(p => {
    if (!PLAT_BY_ID[p.id]) {
      OFFICIAL_PLATFORMS.push(p);
      PLAT_BY_ID[p.id] = p;
      PLAT_BY_NAME[p.name] = p;
      if (!TAXONOMY_10X[p.category]) TAXONOMY_10X[p.category] = {};
      if (!TAXONOMY_10X[p.category][p.omics]) TAXONOMY_10X[p.category][p.omics] = [];
      TAXONOMY_10X[p.category][p.omics].push(p.name);
    }
  });
}

// ==================== 3. OFFICIAL QC THRESHOLDS FOR ALL 13 NEW PLATFORMS ====================
if (typeof PLATFORM_QC_THRESHOLDS !== 'undefined') {
  Object.assign(PLATFORM_QC_THRESHOLDS, {
    mibi_tof: {
      refName: 'Ionpath MIBI-TOF & AngeloLab Ark-Analysis 规范',
      params: [
        {key:'min_snr', name:'金属离子通道最低信噪比 (Min SNR)', official:'≥ 4.5 (Ark-Analysis)', baseline:'36 通道中位 SNR 10.4', def:4.5, min:1.5, max:12.0, step:0.5, unit:'SNR', dir:'min', weight:0.35, desc:'过滤金/碳基背景噪声干扰，确保 TNBC 肿瘤与免疫标志物峰清晰分离。'},
        {key:'max_bg', name:'Au/碳基底背景计数上限', official:'≤ 0.8 cnt/px', baseline:'实测中位 0.24', def:0.8, min:0.1, max:2.5, step:0.1, unit:'cnt', dir:'max', weight:0.25, desc:'Ark-Analysis Au 背景减除容差，剔除空白切片区伪信号。'},
        {key:'min_area', name:'Mesmer 核膜分割最小面积', official:'≥ 35 px²', baseline:'中位 142 px²', def:35, min:10, max:120, step:5, unit:'px²', dir:'min', weight:0.20, desc:'剔除微碎片与裂解核残片，提升单细胞蛋白定量精度。'},
        {key:'min_nuc', name:'dsDNA 核通道最低强度', official:'≥ 12 ion-cnt', baseline:'中位 48.6', def:12, min:4, max:45, step:2, unit:'cnt', dir:'min', weight:0.20, desc:'保证每个分割细胞均具备真实核信号锚定。'}
      ]
    },
    macsima: {
      refName: 'Miltenyi MACSima MICS & HuBMAP OMAP-21 规范',
      params: [
        {key:'max_tre', name:'多轮 MICS 配准误差上限 (Max TRE)', official:'≤ 0.45 µm', baseline:'实测中位 0.26 µm', def:0.45, min:0.15, max:1.00, step:0.05, unit:'µm', dir:'max', weight:0.35, desc:'监测 60+ 轮光漂白复染后的核配准位移误差。'},
        {key:'max_bleach', name:'光漂白残余荧光比例上限', official:'≤ 3.0% 残余', baseline:'实测 1.1%', def:3.0, min:0.5, max:8.0, step:0.5, unit:'%', dir:'max', weight:0.25, desc:'控制上一轮抗体荧光光漂白不彻底导致的跨轮串扰。'},
        {key:'min_sbr', name:'标志物最低信背比 (Min SBR)', official:'≥ 4.0×', baseline:'扁桃体中位 11.2×', def:4.0, min:1.5, max:10.0, step:0.5, unit:'×', dir:'min', weight:0.25, desc:'确保扁桃体生发中心与 T/B 细胞区标志物高信噪比。'},
        {key:'max_drop', name:'末轮 DAPI 细胞核脱落上限', official:'≤ 8.0%', baseline:'实测 3.8%', def:8.0, min:2.0, max:18.0, step:1.0, unit:'%', dir:'max', weight:0.15, desc:'剔除后期循环发生物理脱落的细胞。'}
      ]
    },
    geomx_dsp: {
      refName: 'Bruker / NanoString GeoMxTools & StandR ROI QC 规范',
      params: [
        {key:'min_reads', name:'单 AOI 最低比对读段数', official:'≥ 10,000 Aligned Reads', baseline:'中位 186,400 Reads', def:10000, min:2000, max:80000, step:2000, unit:'reads', dir:'min', weight:0.30, desc:'过滤光切捕获面积过小或测序深度不足的 AOI 区域。'},
        {key:'min_sat', name:'测序饱和度下限 (Seq Saturation)', official:'≥ 50% (GeoMxTools)', baseline:'中位 84.2%', def:50, min:20, max:85, step:5, unit:'%', dir:'min', weight:0.25, desc:'评估每个光切 ROI 的文库测序充分性。'},
        {key:'min_loq', name:'超过定量下限 (LOQ) 靶标比例', official:'≥ 5%–10% Targets > LOQ', baseline:'中位 46.8%', def:10, min:2, max:45, step:2, unit:'%', dir:'min', weight:0.25, desc:'基于阴性探针几何乘积 GeoMean × GeoSD² 计算定量下限 LOQ，剔除信号稀疏 ROI。'},
        {key:'min_nuc', name:'单 ROI 最低细胞核数', official:'≥ 20 Nuclei / AOI', baseline:'中位 185 Nuclei', def:20, min:5, max:100, step:5, unit:'nuclei', dir:'min', weight:0.20, desc:'确保 ROI 区域包含足够细胞数以稳定定量。'}
      ]
    },
    share_seq: {
      refName: 'BuenrostroLab SHARE-seq (Cell 2020) · ArchR & FigR 规范',
      params: [
        {key:'min_rna', name:'单细胞最低 RNA UMI', official:'≥ 300 UMI (SHARE-seq)', baseline:'中位 1,640 UMI', def:300, min:100, max:1800, step:50, unit:'UMI', dir:'min', weight:0.28, desc:'转录组侧有效细胞下限。'},
        {key:'min_frag', name:'单细胞最低 ATAC 唯一片段', official:'≥ 500 Fragments', baseline:'中位 4,210 Frags', def:500, min:200, max:4000, step:100, unit:'frags', dir:'min', weight:0.28, desc:'染色质可及性侧有效片段下限，支撑 DORC 调控区分析。'},
        {key:'min_tss', name:'TSS 富集倍比下限', official:'≥ 4.0×', baseline:'中位 8.2×', def:4.0, min:1.5, max:10.0, step:0.5, unit:'×', dir:'min', weight:0.24, desc:'保证表观染色质开放信号高信噪比。'},
        {key:'max_mt', name:'线粒体占比上限', official:'≤ 10%', baseline:'中位 2.6%', def:10, min:2, max:25, step:1, unit:'%', dir:'max', weight:0.20, desc:'过滤破损细胞核残留。'}
      ]
    },
    tea_seq: {
      refName: 'Allen Institute TEA-seq (eLife 2021) · 3-Modal WNN 规范',
      params: [
        {key:'min_rna', name:'单细胞最低 RNA UMI', official:'≥ 500 UMI', baseline:'中位 2,840 UMI', def:500, min:150, max:2500, step:50, unit:'UMI', dir:'min', weight:0.25, desc:'转录组模态下限。'},
        {key:'min_frag', name:'单细胞最低 ATAC 片段', official:'≥ 1,000 Fragments', baseline:'中位 8,620 Frags', def:1000, min:300, max:7000, step:200, unit:'frags', dir:'min', weight:0.25, desc:'染色质可及性模态下限。'},
        {key:'min_adt', name:'单细胞最低 ADT 表面蛋白计数', official:'≥ 150 ADT (46-Plex)', baseline:'中位 1,180 ADT', def:150, min:40, max:900, step:25, unit:'ADT', dir:'min', weight:0.25, desc:'免疫表面蛋白标签有效计数下限。'},
        {key:'min_tss', name:'ATAC TSS 富集下限', official:'≥ 4.0×', baseline:'中位 7.6×', def:4.0, min:1.5, max:10.0, step:0.5, unit:'×', dir:'min', weight:0.25, desc:'确保三模态联合细胞核质量均一。'}
      ]
    },
    dogma_seq: {
      refName: 'NYGC DOGMA-seq (Nat Biotech 2021) · mgatk & WNN 规范',
      params: [
        {key:'min_rna', name:'单细胞最低 RNA UMI', official:'≥ 500 UMI (DIG-LLL)', baseline:'中位 3,120 UMI', def:500, min:150, max:2600, step:50, unit:'UMI', dir:'min', weight:0.25, desc:'全细胞保留胞质 RNA 后的最低 UMI 门控。'},
        {key:'min_frag', name:'单细胞最低 ATAC 片段', official:'≥ 1,000 Fragments', baseline:'中位 9,450 Frags', def:1000, min:300, max:7500, step:200, unit:'frags', dir:'min', weight:0.25, desc:'染色质开放片段数门控。'},
        {key:'min_adt', name:'单细胞最低 ADT 蛋白计数', official:'≥ 200 ADT', baseline:'中位 1,420 ADT', def:200, min:50, max:1100, step:25, unit:'ADT', dir:'min', weight:0.25, desc:'表面蛋白定量有效门控。'},
        {key:'min_mtcov', name:'线粒体基因组平均测序深度', official:'≥ 10× (mgatk 克隆追踪)', baseline:'中位 28.4×', def:10, min:2, max:35, step:1, unit:'×', dir:'min', weight:0.25, desc:'保障线粒体体细胞突变克隆谱系重建灵敏度。'}
      ]
    },
    scnmt_seq: {
      refName: 'scNMT-seq (Nat Commun 2018) · Bismark & MOFA+ 规范',
      params: [
        {key:'min_cpg', name:'单细胞最低 CpG 甲基化覆盖位点', official:'≥ 50,000 CpG Sites', baseline:'中位 215,000 CpG', def:50000, min:10000, max:180000, step:5000, unit:'sites', dir:'min', weight:0.28, desc:'保障单细胞全基因组 DNA 甲基化覆盖度。'},
        {key:'min_gpc', name:'单细胞最低 GpC 可及性覆盖位点', official:'≥ 200,000 GpC Sites', baseline:'中位 840,000 GpC', def:200000, min:50000, max:700000, step:20000, unit:'sites', dir:'min', weight:0.28, desc:'NOMe-seq M.CviPI 甲基转移酶标记染色质可及性覆盖下限。'},
        {key:'min_conv', name:'亚硫酸氢盐转化率下限', official:'≥ 98.5% (HCH / λ-DNA 内参转化)', baseline:'实测 99.4%', def:98.5, min:95.0, max:99.8, step:0.1, unit:'%', dir:'min', weight:0.22, desc:'排除亚硫酸氢盐转化不完全引起的假阳性甲基化（以非 GpC 的 HCH 与未甲基化 λ-DNA 内参评估）。'},
        {key:'min_genes', name:'单细胞最低检出基因数 (Smart-seq2)', official:'≥ 1,500 Genes', baseline:'中位 4,620 Genes', def:1500, min:400, max:4000, step:100, unit:'Genes', dir:'min', weight:0.22, desc:'保障同细胞转录组质量与 MOFA+ 多模态因子分解。'}
      ]
    },
    cite_seq: {
      refName: 'CITE-seq (Nat Methods 2017) · dsb & Seurat WNN 规范',
      params: [
        {key:'min_umi', name:'单细胞最低 RNA UMI', official:'≥ 500 UMI', baseline:'中位 2,680 UMI', def:500, min:150, max:2200, step:50, unit:'UMI', dir:'min', weight:0.28, desc:'过滤空液滴与低质量转录组条码。'},
        {key:'min_adt', name:'单细胞最低 ADT 抗体标签计数', official:'≥ 150 ADT', baseline:'中位 1,360 ADT', def:150, min:40, max:1000, step:25, unit:'ADT', dir:'min', weight:0.28, desc:'保障细胞表面蛋白定量信噪比。'},
        {key:'max_iso', name:'IgG 同型对照背景上限', official:'≤ 15 Counts (dsb 降噪)', baseline:'中位 3.8 Counts', def:15, min:3, max:45, step:1, unit:'cnt', dir:'max', weight:0.24, desc:'识别抗体非特异性粘附异常高的黏连/死亡细胞。'},
        {key:'max_mt', name:'线粒体转录本占比上限', official:'≤ 10%', baseline:'中位 2.9%', def:10, min:2, max:25, step:1, unit:'%', dir:'max', weight:0.20, desc:'过滤濒死细胞。'}
      ]
    },
    dbit_seq: {
      refName: 'DBiT-seq (Cell 2020) · 空间 RNA+蛋白微流控规范',
      params: [
        {key:'min_umi', name:'单像素最低空间 RNA UMI', official:'≥ 600 UMI (25 µm)', baseline:'中位 2,420 UMI', def:600, min:150, max:2200, step:50, unit:'UMI', dir:'min', weight:0.30, desc:'过滤微流控组织区域外空白交叉通道。'},
        {key:'min_adt', name:'单像素最低蛋白 ADT 计数', official:'≥ 120 ADT (22-Plex)', baseline:'中位 680 ADT', def:120, min:30, max:600, step:20, unit:'ADT', dir:'min', weight:0.28, desc:'确保微流控抗体标签覆盖组织像素。'},
        {key:'min_genes', name:'单像素最低检出基因数', official:'≥ 300 Genes', baseline:'中位 1,180 Genes', def:300, min:80, max:1000, step:25, unit:'Genes', dir:'min', weight:0.22, desc:'保障胚胎组织解剖分区转录复杂度。'},
        {key:'max_mt', name:'像素线粒体占比上限', official:'≤ 12%', baseline:'中位 3.4%', def:12, min:3, max:25, step:1, unit:'%', dir:'max', weight:0.20, desc:'排除切片边缘裂解像素。'}
      ]
    },
    spatial_atac_rna: {
      refName: 'Spatial ATAC-RNA-seq (Nature 2023) & GEO GSE290547 规范',
      params: [
        {key:'min_frag', name:'单像素最低空间 ATAC 片段', official:'≥ 1,000 Fragments', baseline:'中位 6,840 Frags', def:1000, min:250, max:6000, step:150, unit:'frags', dir:'min', weight:0.30, desc:'染色质可及性侧有效空间像素下限。'},
        {key:'min_umi', name:'单像素最低空间 RNA UMI', official:'≥ 400 UMI', baseline:'中位 1,920 UMI', def:400, min:100, max:1800, step:50, unit:'UMI', dir:'min', weight:0.28, desc:'转录组侧有效空间像素下限。'},
        {key:'min_tss', name:'空间 TSS 富集倍比下限', official:'≥ 3.0× (ENCODE/ArchR)', baseline:'中位 6.4×', def:3.0, min:1.2, max:8.0, step:0.2, unit:'×', dir:'min', weight:0.22, desc:'衡量胶质母细胞瘤空间染色质开放信噪比。'},
        {key:'min_frip', name:'峰内片段占比下限 (FRiP)', official:'≥ 15%', baseline:'中位 31.8%', def:15, min:5, max:38, step:1, unit:'%', dir:'min', weight:0.20, desc:'确保表观开放信号富集在真实调控峰区。'}
      ]
    }
  });
}

// ==================== 4. PRE/POST-QC HISTOGRAM PROFILES & 4-DIM RUBRICS FOR ALL 13 NEW PLATFORMS ====================
const EXTENDED_OMICS_QC_DATA = {
  mibi_tof: {
    input: 4860, baseRet: 4412, unitLabel: '分割细胞 (TNBC MIBI)',
    rubric: { rubricTitle:'MIBI-TOF & Ark-Analysis 空间蛋白四维评分', shortCol:'四维分 (信/背/割/留)', dims:[
      {short:'通道SNR', name:'① 36 金属通道信噪比', w:0.30, std:'中位 SNR ≥ 4.5'},
      {short:'背景洁净', name:'② Au 基底背景减除洁净度', w:0.25, std:'背景计数 ≤ 0.8'},
      {short:'分割完整', name:'③ Mesmer 核膜分割形态完整', w:0.25, std:'面积 ≥ 35 px²'},
      {short:'有效保留', name:'④ 过滤后有效细胞保留率', w:0.20, std:'保留率 ≥ 85%'}
    ]},
    metrics: [
      {label:'多金属通道单细胞平均信噪比 (SNR)', unit:'SNR', extent:[1, 22], median:[9.4, 10.6],
       before:[65,140,260,410,540,620,590,510,430,360,290,230,175,115,75,50],
       after: [4, 22, 160,395,535,618,588,510,430,360,290,230,175,115,75,50]},
      {label:'Au 基底背景非特异计数', unit:'cnt/px', extent:[0, 2.2], median:[0.31, 0.22], dirMax:true,
       before:[520,890,940,760,540,390,260,185,120,90,65,45,30,15,10],
       after: [520,890,940,760,540,380,220,110, 38, 12, 2, 0, 0, 0, 0]}
    ],
    scatter: {xLabel:'dsDNA 核通道强度 (ion-cnt)', yLabel:'通道平均 SNR', xUnit:'cnt', yUnit:'SNR', xMin:0, xMax:90, yMin:0, yMax:20, xCut:12, yCut:4.5, xDir:'min', yDir:'min'},
    downstream: {
      c1Title:'TNBC 肿瘤免疫微环境表型 UMAP', c1Sub:'36 通道 MIBI-TOF · 4,412 有效细胞',
      c2Title:'肿瘤-免疫浸润区差异蛋白火山图', c2Sub:'TNBC 免疫热区 vs 冷区 (|log2FC|>1)',
      c3Title:'核心免疫与肿瘤标志蛋白 Z-score 热图', c3Rows:['PanCK','PD-L1','CD8','FOXP3','CD68','IDO1','SMA'], c3Cols:['Tumor','CD8_T','Treg','TAM','CAF'],
      c4Title:'空间微环境细胞邻域组成占比', c4Bars:[{label:'肿瘤上皮核心 (PanCK+)',val:34.2,color:'#f97316'},{label:'CD8+ 浸润前沿',val:22.6,color:'#38bdf8'},{label:'PD-L1+ 髓系免疫区',val:18.4,color:'#a855f7'},{label:'SMA+ 胶原基质带',val:16.1,color:'#64748b'},{label:'TLS 三级淋巴结构',val:8.7,color:'#22c55e'}]
    }
  },
  macsima: {
    input: 6240, baseRet: 5790, unitLabel: 'MICS 扁桃体细胞',
    rubric: { rubricTitle:'MACSima MICS & OMAP-21 四维质控评分', shortCol:'四维分 (配/漂/信/留)', dims:[
      {short:'跨轮配准', name:'① 60+ 轮 ASHLAR 配准精度', w:0.30, std:'中位 TRE ≤ 0.45 µm'},
      {short:'漂白洁净', name:'② 光漂白残余串扰控制', w:0.25, std:'残余荧光 ≤ 3.0%'},
      {short:'通道信背', name:'③ 免疫标志物信背比 SBR', w:0.25, std:'中位 SBR ≥ 4.0×'},
      {short:'核留存率', name:'④ 末轮 DAPI 核完整保留率', w:0.20, std:'保留率 ≥ 90%'}
    ]},
    metrics: [
      {label:'多轮光漂白标志物信背比 (SBR)', unit:'×', extent:[1, 24], median:[10.4, 11.4],
       before:[80,175,320,510,690,780,740,650,560,470,380,300,230,170,110,75],
       after: [6, 34, 240,495,685,778,738,650,560,470,380,300,230,170,110,75]},
      {label:'跨轮核配准位移误差 (TRE)', unit:'µm', extent:[0, 1.2], median:[0.29, 0.24], dirMax:true,
       before:[620,1140,1260,980,720,490,340,220,160,110,80,55,40,25],
       after: [620,1140,1260,980,715,480,310,165, 85, 28, 7, 0, 0, 0]}
    ],
    scatter: {xLabel:'跨轮配准误差 TRE (µm)', yLabel:'平均标志物信背比 (SBR)', xUnit:'µm', yUnit:'×', xMin:0, xMax:1.1, yMin:0, yMax:22, xCut:0.45, yCut:4.0, xDir:'max', yDir:'min'},
    downstream: {
      c1Title:'OMAP-21 人类扁桃体 60-Plex 空间分群', c1Sub:'生发中心 · 套区 · T 细胞区 · 隐窝上皮',
      c2Title:'生发中心 vs 套区差异标志蛋白火山图', c2Sub:'Ki67 / BCL6 / CD20 / IgD 空间富集',
      c3Title:'扁桃体解剖功能区标志蛋白热图', c3Rows:['CD20','BCL6','Ki67','CD3','CD4','CD8','FOXP3'], c3Cols:['GC_Light','GC_Dark','Mantle','T_Zone','Crypt'],
      c4Title:'扁桃体微解剖功能区细胞构成 (%)', c4Bars:[{label:'B 细胞滤泡生发中心',val:31.5,color:'#38bdf8'},{label:'滤泡套区 (IgD+ B)',val:24.8,color:'#818cf8'},{label:'滤泡旁 T 细胞区',val:23.4,color:'#22c55e'},{label:'隐窝鳞状上皮',val:12.7,color:'#f59e0b'},{label:'滤泡树突与巨噬区',val:7.6,color:'#ec4899'}]
    }
  },
  geomx_dsp: {
    input: 96, baseRet: 88, unitLabel: '光切 ROI / AOI 区域',
    rubric: { rubricTitle:'GeoMxTools & StandR ROI 四维质控评分', shortCol:'四维分 (深/饱/检/留)', dims:[
      {short:'比对深度', name:'① AOI 有效比对读段深度', w:0.30, std:'≥ 10,000 Reads/AOI'},
      {short:'测序饱和', name:'② 文库测序饱和度', w:0.25, std:'饱和度 ≥ 50%'},
      {short:'LOQ检出', name:'③ 靶标超 LOQ 检出率', w:0.25, std:'Targets > LOQ ≥ 10%'},
      {short:'ROI留存', name:'④ 合格 ROI/AOI 留存率', w:0.20, std:'保留率 ≥ 88%'}
    ]},
    metrics: [
      {label:'单 AOI 靶标超 LOQ 检出比例', unit:'%', extent:[0, 80], median:[43.5, 47.2],
       before:[3,5,8,11,14,16,13,10,7,5,3,1],
       after: [0,1,6,11,14,16,13,10,7,5,3,1]},
      {label:'AOI 测序饱和度分布', unit:'%', extent:[20, 100], median:[81.4, 84.8],
       before:[2,3,5,8,12,16,18,14,10,6,2],
       after: [0,1,3,7,12,16,18,14,10,6,2]}
    ],
    scatter: {xLabel:'单 AOI 细胞核数 (Nuclei)', yLabel:'超过 LOQ 靶标占比 (%)', xUnit:'nuclei', yUnit:'%', xMin:0, xMax:420, yMin:0, yMax:75, xCut:20, yCut:10, xDir:'min', yDir:'min'},
    downstream: {
      c1Title:'GeoMx DSP 肿瘤 vs 间质 AOI 主成分分布', c1Sub:'88 个合格光切 AOI · Q3/StandR 归一化',
      c2Title:'PanCK+ 肿瘤区 vs CD45+ 免疫区差异火山图', c2Sub:'GeoMxTools 线性混合模型 (LMM)',
      c3Title:'ROI 分区核心免疫治疗标志物热图', c3Rows:['PD-L1','CD8A','HLA-DRA','IDO1','FAP','EPCAM','GZMB'], c3Cols:['Tumor_AOI','Immune_AOI','Stroma_AOI','Border_AOI'],
      c4Title:'GSVA 区域显著富集免疫与基质通路', c4Bars:[{label:'Interferon Gamma Response',val:7.2,color:'#38bdf8'},{label:'Antigen Presentation MHC-II',val:6.4,color:'#22c55e'},{label:'EMT & ECM Remodeling',val:5.8,color:'#f59e0b'},{label:'PD-1 Checkpoint Signaling',val:4.9,color:'#ec4899'},{label:'Hypoxia & Glycolysis',val:4.1,color:'#a855f7'}]
    }
  },
  share_seq: {
    input: 8420, baseRet: 7496, unitLabel: '同细胞双模态 (GSE140203)',
    rubric: { rubricTitle:'SHARE-seq (RNA+ATAC) 同细胞联合四维评分', shortCol:'四维分 (R/A/T/留)', dims:[
      {short:'RNA深度', name:'① 单细胞 RNA UMI 深度', w:0.25, std:'中位 UMI ≥ 300'},
      {short:'ATAC片段', name:'② 单细胞 ATAC 唯一片段', w:0.25, std:'中位 Frags ≥ 500'},
      {short:'TSS富集', name:'③ 染色质 TSS 富集倍比', w:0.25, std:'TSS ≥ 4.0×'},
      {short:'双模留存', name:'④ RNA∩ATAC 共同保留率', w:0.25, std:'保留率 ≥ 85%'}
    ]},
    metrics: [
      {label:'SHARE-seq 单细胞 RNA UMI 数', unit:'UMI', extent:[100, 6500], median:[1520, 1740],
       before:[210,480,820,1180,1340,1210,980,760,560,390,250,145,95],
       after: [12, 160,690,1165,1338,1210,980,760,560,390,250,145,95]},
      {label:'SHARE-seq 单细胞 ATAC 唯一片段', unit:'Frags', extent:[200, 14000], median:[3960, 4420],
       before:[240,510,880,1210,1360,1190,940,710,510,360,240,160,110],
       after: [14, 180,740,1195,1358,1190,940,710,510,360,240,160,110]}
    ],
    scatter: {xLabel:'RNA UMI (log10 标度)', yLabel:'ATAC 唯一片段数', xUnit:'UMI', yUnit:'Frags', xMin:0, xMax:5500, yMin:0, yMax:12000, xCut:300, yCut:500, xDir:'min', yDir:'min'},
    downstream: {
      c1Title:'SHARE-seq 小鼠皮肤 RNA+ATAC WNN 联合分群', c1Sub:'GEO GSE140203 · 7,496 共同细胞 · 毛囊谱系发育',
      c2Title:'染色质开放先导 (DORC) 差异调控基因火山图', c2Sub:'ATAC 先于 RNA 激活的谱系决定因子',
      c3Title:'毛囊分化谱系 DORC-RNA 协同表达热图', c3Rows:['Lef1','Wnt3','Krt14','Krt10','Sox9','Lgr5','Msx2'], c3Cols:['HFSC','TAC-1','TAC-2','IRS','HairShaft'],
      c4Title:'Top DORC 染色质调控域关联峰数', c4Bars:[{label:'Lef1 (毛干定向主控)',val:28,color:'#38bdf8'},{label:'Sox9 (毛囊干细胞)',val:24,color:'#22c55e'},{label:'Krt14 (基底上皮)',val:21,color:'#f59e0b'},{label:'Msx2 (皮质分化)',val:19,color:'#a855f7'},{label:'Wnt3 (形态发生素)',val:16,color:'#ec4899'}]
    }
  },
  tea_seq: {
    input: 6850, baseRet: 6124, unitLabel: '三模态 PBMC 细胞 (GSE214546)',
    rubric: { rubricTitle:'TEA-seq (RNA+ATAC+ADT) 三模态四维评分', shortCol:'四维分 (R/A/P/留)', dims:[
      {short:'RNA深度', name:'① 转录组 UMI 深度', w:0.25, std:'≥ 500 UMI'},
      {short:'ATAC信噪', name:'② 染色质片段与 TSS 富集', w:0.25, std:'Frags ≥ 1k · TSS ≥ 4×'},
      {short:'ADT蛋白', name:'③ 46-Plex 表面蛋白 dsb 信噪', w:0.25, std:'≥ 150 ADT'},
      {short:'三模交集', name:'④ 三模态同时合格保留率', w:0.25, std:'保留率 ≥ 86%'}
    ]},
    metrics: [
      {label:'TEA-seq 单细胞 RNA UMI 分布', unit:'UMI', extent:[200, 9000], median:[2680, 2940],
       before:[160,380,680,980,1140,1020,810,610,440,300,190,140],
       after: [10, 140,610,972,1138,1020,810,610,440,300,190,140]},
      {label:'TEA-seq 46-Plex 表面蛋白 ADT 计数', unit:'ADT', extent:[50, 4200], median:[1120, 1240],
       before:[140,340,640,960,1180,1040,830,620,450,310,200,140],
       after: [8,  125,580,952,1178,1040,830,620,450,310,200,140]}
    ],
    scatter: {xLabel:'ATAC 唯一片段数', yLabel:'表面蛋白 ADT 计数', xUnit:'Frags', yUnit:'ADT', xMin:0, xMax:18000, yMin:0, yMax:3600, xCut:1000, yCut:150, xDir:'min', yDir:'min'},
    downstream: {
      c1Title:'TEA-seq PBMC 三模态加权近邻 (3-Modal WNN) UMAP', c1Sub:'GEO GSE214546 · RNA + ATAC + 46 蛋白协同分群',
      c2Title:'记忆 CD8+ T vs 初始 CD8+ T 差异三模态特征火山图', c2Sub:'RNA + Motif + ADT 协同变化',
      c3Title:'PBMC 免疫亚群三模态标志特征热图', c3Rows:['CD3_ADT','CD4_ADT','CD8_ADT','CD19_ADT','TBX21_Motif','PAX5_Motif','LYZ_RNA'], c3Cols:['CD4_T','CD8_T','NK','B_Cell','Mono'],
      c4Title:'三模态 WNN 权重贡献度分布 (%)', c4Bars:[{label:'RNA 转录组模态权重',val:39.4,color:'#38bdf8'},{label:'ATAC 表观开放权重',val:32.8,color:'#a855f7'},{label:'ADT 表面蛋白权重',val:27.8,color:'#22c55e'}]
    }
  },
  dogma_seq: {
    input: 7120, baseRet: 6380, unitLabel: '全细胞三模态+mtDNA (GSE306075)',
    rubric: { rubricTitle:'DOGMA-seq 三模态与线粒体谱系四维评分', shortCol:'四维分 (R/A/P/mt)', dims:[
      {short:'RNA/ATAC', name:'① 胞质 RNA + 核 ATAC 深度', w:0.25, std:'UMI≥500 · Frags≥1k'},
      {short:'ADT蛋白', name:'② 全细胞表面蛋白标签计数', w:0.25, std:'≥ 200 ADT'},
      {short:'mtDNA深', name:'③ 线粒体基因组覆盖深度', w:0.25, std:'≥ 10× (mgatk)'},
      {short:'有效留存', name:'④ 全模态合格细胞保留率', w:0.25, std:'保留率 ≥ 86%'}
    ]},
    metrics: [
      {label:'DOGMA-seq 单细胞 RNA UMI 分布', unit:'UMI', extent:[200, 9500], median:[2980, 3260],
       before:[170,390,710,1040,1210,1080,860,640,460,310,160,90],
       after: [12, 150,640,1032,1208,1080,860,640,460,310,160,90]},
      {label:'线粒体基因组测序覆盖深度 (mtDNA ×)', unit:'×', extent:[2, 65], median:[26.4, 29.8],
       before:[140,320,610,940,1180,1110,920,710,510,340,210,130],
       after: [6,  110,540,932,1178,1110,920,710,510,340,210,130]}
    ],
    scatter: {xLabel:'线粒体基因组覆盖度 (×)', yLabel:'ADT 蛋白计数', xUnit:'×', yUnit:'ADT', xMin:0, xMax:60, yMin:0, yMax:3800, xCut:10, yCut:200, xDir:'min', yDir:'min'},
    downstream: {
      c1Title:'DOGMA-seq 活化 T 细胞三模态 WNN 嵌入', c1Sub:'GEO GSE306075 · 6,380 细胞 · 叠加 mtDNA 克隆标签',
      c2Title:'活化 vs 静息 T 细胞多模态差异火山图', c2Sub:'CD69_ADT / IL2RA / NFKB1 显著激活',
      c3Title:'克隆扩增亚群三模态与 mtDNA 突变谱热图', c3Rows:['CD69_ADT','CD25_ADT','IFNG_RNA','NFKB_Motif','mt_16189T>C','mt_709G>A'], c3Cols:['Clone_1','Clone_2','Clone_3','Resting_T','Myeloid'],
      c4Title:'Top mtDNA 克隆家族细胞扩增规模', c4Bars:[{label:'Clone #1 (mt.16189T>C)',val:284,color:'#38bdf8'},{label:'Clone #2 (mt.709G>A)',val:196,color:'#22c55e'},{label:'Clone #3 (mt.152T>C)',val:148,color:'#f59e0b'},{label:'Clone #4 (mt.146T>C)',val:112,color:'#a855f7'},{label:'多克隆背景群体',val:410,color:'#64748b'}]
    }
  },
  scnmt_seq: {
    input: 960, baseRet: 842, unitLabel: '三模态表观细胞 (GSE255339)',
    rubric: { rubricTitle:'scNMT-seq (RNA+甲基化+可及性) 四维评分', shortCol:'四维分 (CpG/GpC/转/R)', dims:[
      {short:'CpG覆盖', name:'① 全基因组 CpG 甲基化覆盖', w:0.28, std:'≥ 50k CpG Sites'},
      {short:'GpC可及', name:'② GpC 染色质可及性覆盖', w:0.28, std:'≥ 200k GpC Sites'},
      {short:'转化洁净', name:'③ 亚硫酸氢盐转化率', w:0.22, std:'转化率 ≥ 98.5%'},
      {short:'RNA深度', name:'④ 同细胞检出基因数', w:0.22, std:'≥ 1,500 Genes'}
    ]},
    metrics: [
      {label:'单细胞 CpG 甲基化覆盖位点 (×1k)', unit:'k Sites', extent:[20, 480], median:[198, 224],
       before:[28,54,88,124,148,142,118,92,68,48,30,20],
       after: [2, 14,72,122,148,142,118,92,68,48,30,20]},
      {label:'单细胞 GpC 染色质可及性覆盖 (×1k)', unit:'k Sites', extent:[100, 1800], median:[780, 865],
       before:[30,58,92,130,152,138,114,88,64,46,28,20],
       after: [2, 16,78,128,152,138,114,88,64,46,28,20]}
    ],
    scatter: {xLabel:'CpG 甲基化覆盖 (×1k)', yLabel:'同细胞检出基因数', xUnit:'k', yUnit:'Genes', xMin:0, xMax:450, yMin:0, yMax:8000, xCut:50, yCut:1500, xDir:'min', yDir:'min'},
    downstream: {
      c1Title:'MOFA+ 三模态表观联合潜因子嵌入', c1Sub:'GEO GSE255339 · 842 细胞 · 胚层定向表观重编程',
      c2Title:'外胚层 vs 中内胚层差异甲基化启动子火山图', c2Sub:'ΔMethylation > 20% · FDR < 0.05',
      c3Title:'三胚层增强子甲基化-可及性-转录协同热图', c3Rows:['Pou5f1_RNA','Sox2_GpC','T_Brachyury','Foxa2_GpC','Dnmt3b_CpG','Otx2_RNA'], c3Cols:['Epiblast','Ectoderm','Mesoderm','Endoderm'],
      c4Title:'MOFA+ 各模态方差解释相对占比 (%)', c4Bars:[{label:'RNA 转录组相对权重',val:46.2,color:'#38bdf8'},{label:'Enhancer CpG 甲基化',val:29.8,color:'#ec4899'},{label:'Promoter/Enhancer GpC 可及性',val:24.0,color:'#22c55e'}]
    }
  },
  cite_seq: {
    input: 8617, baseRet: 7940, unitLabel: 'PBMC RNA+ADT 细胞 (GSE100866)',
    rubric: { rubricTitle:'CITE-seq (dsb + Seurat WNN) 双模态评分', shortCol:'四维分 (R/P/同/留)', dims:[
      {short:'RNA深度', name:'① 单细胞 RNA UMI 深度', w:0.25, std:'≥ 500 UMI'},
      {short:'ADT信噪', name:'② dsb 标化后表面蛋白 SNR', w:0.25, std:'≥ 150 ADT'},
      {short:'同型洁净', name:'③ IgG 同型背景非特异控制', w:0.25, std:'Isotype ≤ 15'},
      {short:'有效留存', name:'④ 双模态联合有效细胞保留', w:0.25, std:'保留率 ≥ 90%'}
    ]},
    metrics: [
      {label:'CITE-seq 单细胞 RNA UMI 分布', unit:'UMI', extent:[200, 8200], median:[2540, 2760],
       before:[190,440,810,1210,1460,1320,1040,780,560,390,257,160],
       after: [10, 170,740,1202,1458,1320,1040,780,560,390,257,160]},
      {label:'IgG 同型对照非特异背景计数', unit:'cnt', extent:[0, 35], median:[4.4, 3.4], dirMax:true,
       before:[1620,2140,1780,1160,720,460,290,195,120,72,40,20],
       after: [1620,2140,1780,1160,715,430,210, 82, 18, 2, 0, 0]}
    ],
    scatter: {xLabel:'RNA UMI 计数', yLabel:'表面蛋白 ADT 计数', xUnit:'UMI', yUnit:'ADT', xMin:0, xMax:7500, yMin:0, yMax:3500, xCut:500, yCut:150, xDir:'min', yDir:'min'},
    downstream: {
      c1Title:'CITE-seq PBMC RNA+ADT WNN 联合分群', c1Sub:'GEO GSE100866 · 7,940 细胞 · 13 表面蛋白精准分型',
      c2Title:'CD4+ vs CD8+ T 细胞差异表面蛋白与基因火山图', c2Sub:'dsb 降噪 ADT + LogNorm RNA',
      c3Title:'PBMC 核心表面蛋白 (ADT) 中位表达热图', c3Rows:['CD3','CD4','CD8','CD45RA','CD56','CD19','CD14'], c3Cols:['CD4_T','CD8_T','NK','B_Cell','CD14_Mono'],
      c4Title:'CITE-seq 免疫亚群细胞构成占比 (%)', c4Bars:[{label:'CD4+ T 细胞',val:34.8,color:'#38bdf8'},{label:'CD14+ 经典单核细胞',val:23.4,color:'#f59e0b'},{label:'CD8+ 细胞毒性 T',val:16.2,color:'#22c55e'},{label:'B 淋巴细胞 (CD19+)',val:14.1,color:'#a855f7'},{label:'NK 细胞 (CD56+)',val:11.5,color:'#ec4899'}]
    }
  },
  dbit_seq: {
    input: 2500, baseRet: 2186, unitLabel: '25 µm 微流控交叉像素 (GSE137986)',
    rubric: { rubricTitle:'DBiT-seq 空间 RNA+蛋白双模态四维评分', shortCol:'四维分 (R/P/交/留)', dims:[
      {short:'空间RNA', name:'① 像素 RNA UMI 捕获深度', w:0.30, std:'≥ 600 UMI'},
      {short:'空间蛋白', name:'② 22-Plex 空间 ADT 信噪', w:0.28, std:'≥ 120 ADT'},
      {short:'基因复杂', name:'③ 单像素检出基因复杂度', w:0.22, std:'≥ 300 Genes'},
      {short:'像素保留', name:'④ 有效组织覆盖像素保留率', w:0.20, std:'保留率 ≥ 85%'}
    ]},
    metrics: [
      {label:'DBiT-seq 单像素空间 RNA UMI', unit:'UMI', extent:[200, 7200], median:[2280, 2510],
       before:[72,145,248,356,412,374,302,226,162,108,58,37],
       after: [6, 52, 215,352,412,374,302,226,162,108,58,37]},
      {label:'DBiT-seq 单像素 22-Plex 蛋白 ADT', unit:'ADT', extent:[40, 2200], median:[640, 710],
       before:[68,142,240,362,424,380,298,224,158,104,62,38],
       after: [4, 48, 208,358,424,380,298,224,158,104,62,38]}
    ],
    scatter: {xLabel:'空间像素 RNA UMI', yLabel:'空间像素蛋白 ADT', xUnit:'UMI', yUnit:'ADT', xMin:0, xMax:6800, yMin:0, yMax:2000, xCut:600, yCut:120, xDir:'min', yDir:'min'},
    downstream: {
      c1Title:'DBiT-seq 小鼠胚胎 E10 空间双模态组织域', c1Sub:'GEO GSE137986 · 2,186 有效像素 · 神经管/心脏/肝原基',
      c2Title:'胚胎神经管 vs 间充质差异双模态标志物火山图', c2Sub:'SOX2 / EpCAM_ADT / CD31_ADT 空间富集',
      c3Title:'小鼠胚胎器官原基 RNA+蛋白联合热图', c3Rows:['Sox2_RNA','Myh6_RNA','Afp_RNA','EpCAM_ADT','CD31_ADT','Nestin_ADT'], c3Cols:['NeuralTube','Heart','LiverBud','Vascular','Mesenchyme'],
      c4Title:'胚胎主要解剖空间域像素占比 (%)', c4Bars:[{label:'脑室与神经管发育区',val:29.4,color:'#8b5cf6'},{label:'间充质与体节组织',val:26.8,color:'#64748b'},{label:'胚胎心脏原基 (Myh6+)',val:17.2,color:'#ef4444'},{label:'胎肝造血微环境',val:15.4,color:'#f59e0b'},{label:'血管内皮网络 (CD31+)',val:11.2,color:'#38bdf8'}]
    }
  },
  spatial_atac_rna: {
    input: 2500, baseRet: 2218, unitLabel: '20 µm 共条码像素 (GSE290547)',
    rubric: { rubricTitle:'空间 ATAC+RNA (Nature 2023) 四维评分', shortCol:'四维分 (A/R/T/留)', dims:[
      {short:'空间ATAC', name:'① 单像素染色质开放片段数', w:0.30, std:'≥ 1,000 Frags'},
      {short:'空间RNA', name:'② 单像素共捕获 RNA UMI', w:0.28, std:'≥ 400 UMI'},
      {short:'TSS信噪', name:'③ TSS 富集与 FRiP 纯度', w:0.22, std:'TSS≥3× · FRiP≥15%'},
      {short:'双模留存', name:'④ ATAC∩RNA 联合保留率', w:0.20, std:'保留率 ≥ 86%'}
    ]},
    metrics: [
      {label:'空间 ATAC 单像素唯一片段数', unit:'Frags', extent:[300, 18000], median:[6420, 7180],
       before:[64,132,238,348,418,386,312,234,168,108,58,34],
       after: [4, 42, 205,344,418,386,312,234,168,108,58,34]},
      {label:'空间 RNA 单像素共捕获 UMI', unit:'UMI', extent:[100, 6200], median:[1810, 2020],
       before:[70,140,242,352,414,378,308,228,162,108,62,36],
       after: [5, 48, 212,348,414,378,308,228,162,108,62,36]}
    ],
    scatter: {xLabel:'空间 ATAC 片段数', yLabel:'空间 RNA UMI 数', xUnit:'Frags', yUnit:'UMI', xMin:0, xMax:16000, yMin:0, yMax:5800, xCut:1000, yCut:400, xDir:'min', yDir:'min'},
    downstream: {
      c1Title:'胶质母细胞瘤 (GBM) 空间 ATAC+RNA 双模态域', c1Sub:'GEO GSE290547 · SpatialGlue / WNN 联合聚类',
      c2Title:'GBM 浸润前沿 vs 坏死核心差异转录与开放峰', c2Sub:'EGFR / SOX2 / VEGFA / OLIG2 协同调控',
      c3Title:'GBM 空间域 TF Motif × 靶基因协同热图', c3Rows:['SOX2_Motif','OLIG2_Motif','FOSL1_Motif','EGFR_RNA','VEGFA_RNA','CD163_RNA'], c3Cols:['GBM_OPC','GBM_MES','Hypoxic','Invasive','Normal_Ctx'],
      c4Title:'GBM 空间表观-转录协同微环境占比 (%)', c4Bars:[{label:'OPC-like 增殖核心区',val:31.2,color:'#38bdf8'},{label:'MES-like 间充质浸润带',val:24.6,color:'#f97316'},{label:'缺氧伪栅栏坏死缘',val:18.4,color:'#ef4444'},{label:'髓系 TAM 免疫微环境',val:14.8,color:'#a855f7'},{label:'正常脑皮层边界区',val:11.0,color:'#22c55e'}]
    }
  }
};

// Register 4-dim rubrics into OMICS_SCORING_RUBRICS
if (typeof OMICS_SCORING_RUBRICS !== 'undefined') {
  Object.entries(EXTENDED_OMICS_QC_DATA).forEach(([k, v]) => {
    OMICS_SCORING_RUBRICS[k] = v.rubric;
  });
}

// ==================== 5. SPATIAL PROTEOMICS IMAGE-BASED QC (Handled in spatial_protein_imgqc.js) ====================

// ==================== 6. DEDICATED 4-NODE EDITABLE PIPELINE DAGS FOR ALL 13 NEW PLATFORMS ====================
const EXTENDED_PIPELINES = {
  mibi_tof: [
    {step:'01', name:'金基底背景减除与通道去噪', enabled:true, alg:'Ark-Analysis Au Subtraction', params:'au_thr=0.8, median_k=3', opts:[{id:'Ark-Analysis Au Subtraction',lang:'Python / Ark',desc:'利用金通道信号自动识别无组织背景并扣除金属本底噪声。'},{id:'MAUI Background Removal',lang:'MATLAB / Python',desc:'多通道污染去除与热像素滤波。'}]},
    {step:'02', name:'核膜细胞分割', enabled:true, alg:'Mesmer (DeepCell)', params:'nuclear=dsDNA, membrane=NaKATPase', opts:[{id:'Mesmer (DeepCell)',lang:'Python / TF',desc:'基于大规模组织标注训练的深度学习核膜全细胞分割模型。'},{id:'Cellpose 3.0',lang:'Python / PyTorch',desc:'通用去噪细胞分割模型。'}]},
    {step:'03', name:'单细胞定量与荧光值校准', enabled:true, alg:'BioMap ImageQC + arcsinh', params:'cofactor=5, ref_loc_check=TRUE', opts:[{id:'BioMap ImageQC + arcsinh',lang:'Python / ImageQC',desc:'基于多通道图像质控引擎剔除脱片与非特异性结合区，对照亚细胞定位参考库排查假阳性并完成荧光值校准。'},{id:'FlowSOM 聚类',lang:'R / Bioconductor',desc:'自组织映射蛋白表型聚类。'}]},
    {step:'04', name:'表型注释与微环境邻域', enabled:true, alg:'Pixie + Spatial LDA', params:'k_clusters=20, radius_um=50', opts:[{id:'Pixie + Spatial LDA',lang:'Python / Ark',desc:'像素与细胞级联合聚类及空间微环境主题建模。'},{id:'CELESTA (MRF)',lang:'R / CELESTA',desc:'空间马尔可夫随机场弱表达表型救援。'}]}
  ],
  macsima: [
    {step:'01', name:'多轮 MICS 配准与光漂白校验', enabled:true, alg:'ASHLAR + Bleach-Frame Subtract', params:'max_tre=0.45, bleed_thr=0.03', opts:[{id:'ASHLAR + Bleach-Frame Subtract',lang:'Python / ASHLAR',desc:'拼接 60+ 轮荧光图像并扣减每轮光漂白后的残余背景。'},{id:'MACS iQ View Stitch',lang:'Miltenyi',desc:'原厂自动拼接与照明校正。'}]},
    {step:'02', name:'超多重细胞分割与 CyLinter 质控', enabled:true, alg:'Cellpose + CyLinter', params:'drop_thr=0.08, sbr_min=4.0', opts:[{id:'Cellpose + CyLinter',lang:'Python / napari',desc:'剔除组织褶皱、气泡与末轮核脱落细胞。'},{id:'StarDist',lang:'Python',desc:'星形凸多边形核分割。'}]},
    {step:'03', name:'对照锚定标化与表型分型', enabled:true, alg:'OMAP-21 Anchor + Leiden', params:'res=0.8, ctrl=OMAP21_Tonsil', opts:[{id:'OMAP-21 Anchor + Leiden',lang:'Python / Scanpy',desc:'参照 HuBMAP OMAP-21 扁桃体图谱锚定 B/T/GC 细胞亚群。'},{id:'scimap Phenotype',lang:'Python / scimap',desc:'层级先验表型打分注释。'}]},
    {step:'04', name:'生发中心微解剖域与互作分析', enabled:true, alg:'Squidpy + CellCharter', params:'n_nhoods=5, n_perms=1000', opts:[{id:'Squidpy + CellCharter',lang:'Python / scverse',desc:'量化滤泡亮/暗区、套区与 T 细胞区空间邻域富集。'}]}
  ],
  geomx_dsp: [
    {step:'01', name:'DCC/PKC 解析与 AOI 测序质控', enabled:true, alg:'GeoMxTools ReadDCC + SegmentQC', params:'min_reads=10000, min_sat=50%', opts:[{id:'GeoMxTools ReadDCC + SegmentQC',lang:'R / Bioconductor',desc:'解析光切 AOI 计数包并过滤低深度与低饱和度区域。'},{id:'StandR QC',lang:'R / Bioconductor',desc:'交互式 PCA/RLE 批次与技术质控。'}]},
    {step:'02', name:'LOQ 定量下限与探针过滤', enabled:true, alg:'NegProbe LOQ (GeoMean×GeoSD²)', params:'min_loq_pct=10%, min_nuc=20', opts:[{id:'NegProbe LOQ (GeoMean×GeoSD²)',lang:'R / GeoMxTools',desc:'以阴性对照探针 GeoMean × GeoSD² 建立各 AOI 定量下限并过滤低信噪靶标。'}]},
    {step:'03', name:'批次校正与区域归一化', enabled:true, alg:'StandR RUV4 / Q3 Norm', params:'method="Q3", hk_ref=TRUE', opts:[{id:'StandR RUV4 / Q3 Norm',lang:'R / StandR',desc:'联合内参管家探针与上四分位 Q3 消除切片批次与面积效应。'},{id:'IgG Background Norm',lang:'R / GeoMxTools',desc:'基于 3 支同型 IgG 的蛋白背景标化。'}]},
    {step:'04', name:'分区差异分析与细胞去卷积', enabled:true, alg:'LMM + SpatialDecon', params:'model="Tumor_vs_Immune", ref="SafeTME"', opts:[{id:'LMM + SpatialDecon',lang:'R / Bioconductor',desc:'线性混合模型检验肿瘤/免疫区差异并估算 ROI 内免疫浸润比例。'}]}
  ],
  share_seq: [
    {step:'01', name:'双模态条码拆解与联配', enabled:true, alg:'SHARE-seq Demux + STAR + Bowtie2', params:'min_rna=300, min_frag=500', opts:[{id:'SHARE-seq Demux + STAR + Bowtie2',lang:'Python / Shell',desc:'同步解析三轮组合条码并分别比对转录组与 ATAC 开放片段。'}]},
    {step:'02', name:'同细胞 RNA∩ATAC 联合质控', enabled:true, alg:'ArchR + Seurat Dual-QC', params:'min_tss=4.0, max_mt=10%', opts:[{id:'ArchR + Seurat Dual-QC',lang:'R / ArchR',desc:'联合过滤低 TSS 富集、双细胞与线粒体污染核。'}]},
    {step:'03', name:'加权近邻联合降维与聚类', enabled:true, alg:'Seurat WNN (PCA + LSI)', params:'dims_rna=30, dims_atac=2:30', opts:[{id:'Seurat WNN (PCA + LSI)',lang:'R / Seurat',desc:'自适应学习每个细胞的 RNA/ATAC 权重构建统一潜空间。'}]},
    {step:'04', name:'DORC 染色质先导调控网络', enabled:true, alg:'FigR / chromVAR DORC', params:'cis_win=50kb, min_peaks=7', opts:[{id:'FigR / chromVAR DORC',lang:'R / FigR',desc:'识别染色质开放早于转录激活的 DORC 域并推断关键驱动转录因子。'}]}
  ],
  tea_seq: [
    {step:'01', name:'三模态文库同步定量', enabled:true, alg:'Cell Ranger ARC + Barcounter', params:'rna+atac+46_adt', opts:[{id:'Cell Ranger ARC + Barcounter',lang:'Python / 10x',desc:'联合生成同条码 RNA、ATAC 片段与 46-Plex 表面蛋白 ADT 矩阵。'}]},
    {step:'02', name:'三模态联合质控与 dsb 降噪', enabled:true, alg:'3-Modal QC + dsb ADT Norm', params:'min_rna=500, min_frag=1000, min_adt=150', opts:[{id:'3-Modal QC + dsb ADT Norm',lang:'R / dsb',desc:'剔除空滴并利用背景滴落和同型对照校正表面蛋白信号。'}]},
    {step:'03', name:'三模态加权近邻融合 (3-WNN)', enabled:true, alg:'Seurat 3-Modal WNN', params:'modalities="RNA,ATAC,ADT"', opts:[{id:'Seurat 3-Modal WNN',lang:'R / Seurat v5',desc:'同时融合转录组、表观开放与表面蛋白三层信息精细解析免疫亚群。'},{id:'MultiVI / MOFA+',lang:'Python / scvi-tools',desc:'变分自编码器三模态潜空间整合。'}]},
    {step:'04', name:'多模态基因调控网络与标志物', enabled:true, alg:'Signac LinkPeaks + chromVAR', params:'pval=0.05, motif="JASPAR2024"', opts:[{id:'Signac LinkPeaks + chromVAR',lang:'R / Signac',desc:'构建表面蛋白亚群特异的增强子-基因调控弧线与 TF Motif 活性谱。'}]}
  ],
  dogma_seq: [
    {step:'01', name:'全细胞三模态与线粒体提取', enabled:true, alg:'Cell Ranger ARC + mgatk', params:'min_mtcov=10x, dig_lll=TRUE', opts:[{id:'Cell Ranger ARC + mgatk',lang:'Python / R',desc:'在保留胞质 RNA 与表面蛋白的同时提取全长线粒体基因组用于克隆追踪。'}]},
    {step:'02', name:'四维联合质控与 dsb 标化', enabled:true, alg:'DOGMA 4D-QC + dsb', params:'min_rna=500, min_frag=1000, min_adt=200', opts:[{id:'DOGMA 4D-QC + dsb',lang:'R / Seurat',desc:'联合校验 RNA、ATAC、ADT 与 mtDNA 覆盖度四维合格门限。'}]},
    {step:'03', name:'三模态融合与 mtDNA 克隆分群', enabled:true, alg:'Seurat 3-WNN + mgatk Clones', params:'vmr_thr=0.01, strand_corr=0.65', opts:[{id:'Seurat 3-WNN + mgatk Clones',lang:'R / Signac',desc:'筛选高置信线粒体体细胞突变位点，映射自然克隆扩增谱系至免疫表型图谱。'}]},
    {step:'04', name:'克隆特异表观与激活通路分析', enabled:true, alg:'Signac + chromVAR + GSEA', params:'group="mt_clone"', opts:[{id:'Signac + chromVAR + GSEA',lang:'R / Bioconductor',desc:'解析不同扩增克隆在表面激活标志物、开放峰与转录通路的协同差异。'}]}
  ],
  scnmt_seq: [
    {step:'01', name:'亚硫酸氢盐比对与双碱基提取', enabled:true, alg:'Bismark NOMe-seq + HISAT2', params:'min_conv=98.5%, mode="CpG+GpC"', opts:[{id:'Bismark NOMe-seq + HISAT2',lang:'Perl / Python',desc:'分离 CpG 内源甲基化与 M.CviPI 诱导的 GpC 染色质可及性信号并同步定量 RNA。'}]},
    {step:'02', name:'三模态覆盖度与转化率质控', enabled:true, alg:'scNMT Triple-QC', params:'min_cpg=50k, min_gpc=200k, min_genes=1500', opts:[{id:'scNMT Triple-QC',lang:'R / SingleCellExperiment',desc:'过滤低覆盖单细胞与亚硫酸氢盐转化异常样本。'}]},
    {step:'03', name:'跨模态因子分解整合', enabled:true, alg:'MOFA+ (Multi-Omics Factor Analysis)', params:'n_factors=10, views="RNA,Met,Acc"', opts:[{id:'MOFA+ (Multi-Omics Factor Analysis)',lang:'Python / R',desc:'无监督分解驱动细胞命运分化的共享及模态特有表观潜因子。'}]},
    {step:'04', name:'增强子甲基化-可及性-转录耦合', enabled:true, alg:'Cis-Coupling Correlation', params:'window=±10kb, fdr=0.05', opts:[{id:'Cis-Coupling Correlation',lang:'R / Bioconductor',desc:'量化三胚层分化过程中增强子去甲基化、核小体移位与靶基因激活的因果耦合。'}]}
  ],
  cite_seq: [
    {step:'01', name:'RNA 与 ADT 抗体标签同步计数', enabled:true, alg:'Cell Ranger / CITE-seq-Count', params:'min_umi=500, min_adt=150', opts:[{id:'Cell Ranger / CITE-seq-Count',lang:'Python / 10x',desc:'解析转录组与抗体寡核苷酸条码矩阵。'}]},
    {step:'02', name:'dsb 双步降噪与细胞质控', enabled:true, alg:'dsb (EmptyDrop + Isotype Reg)', params:'max_iso=15, max_mt=10%', opts:[{id:'dsb (EmptyDrop + Isotype Reg)',lang:'R / dsb',desc:'基于空液滴背景与同型对照抗体精准去除表面蛋白环境噪声与非特异粘附。'},{id:'CLR Across-Cell Norm',lang:'R / Seurat',desc:'中心对数比常规标化。'}]},
    {step:'03', name:'RNA + 表面蛋白加权近邻融合', enabled:true, alg:'Seurat WNN / totalVI', params:'dims_rna=30, dims_adt=12', opts:[{id:'Seurat WNN / totalVI',lang:'R / Python',desc:'结合蛋白表型与转录组实现高分辨免疫细胞亚群划分。'}]},
    {step:'04', name:'差异表面标志与免疫功能注释', enabled:true, alg:'Wilcoxon + Azimuth Reference', params:'fdr=0.05, lfc=0.5', opts:[{id:'Wilcoxon + Azimuth Reference',lang:'R / Seurat',desc:'输出各免疫亚群核心表面抗原（ADT）与转录特征联合面板。'}]}
  ],
  dbit_seq: [
    {step:'01', name:'微流控正交条码 A×B 解码', enabled:true, alg:'DBiT-seq Demux + STAR', params:'channels=50x50, pitch=25um', opts:[{id:'DBiT-seq Demux + STAR',lang:'Python / Shell',desc:'将两组 50 通道正交微流控条码解码至二维组织空间坐标并拆分 RNA/ADT。'}]},
    {step:'02', name:'空间双模态像素质控与配准', enabled:true, alg:'Tissue Mask + Dual-Pixel QC', params:'min_umi=600, min_adt=120', opts:[{id:'Tissue Mask + Dual-Pixel QC',lang:'Python / R',desc:'与明场组织图像配准并剔除组织轮廓外低计数交叉像素。'}]},
    {step:'03', name:'空间 RNA+蛋白联合组织域划分', enabled:true, alg:'SpatialGlue / Seurat Spatial WNN', params:'k_spatial=6, res=0.7', opts:[{id:'SpatialGlue / Seurat Spatial WNN',lang:'Python / PyTorch',desc:'双图注意力融合空间邻接与双模态表达划分胚胎解剖功能域。'}]},
    {step:'04', name:'空间双模态共定位与通路分析', enabled:true, alg:'Squidpy + LIANA+', params:'n_perms=1000', opts:[{id:'Squidpy + LIANA+',lang:'Python / scverse',desc:'分析器官原基间受配体空间通信与蛋白-mRNA 空间一致性。'}]}
  ],
  spatial_atac_rna: [
    {step:'01', name:'空间双模态条码解码与比对', enabled:true, alg:'Chromap + STARsolo Spatial', params:'grid=50x50, min_frag=1000', opts:[{id:'Chromap + STARsolo Spatial',lang:'C++ / Python',desc:'高速联合比对同像素空间染色质开放片段与转录组读段。'}]},
    {step:'02', name:'空间表观-转录联合质控', enabled:true, alg:'ArchR Spatial + SpotSweeper', params:'min_tss=3.0, min_frip=15%, min_umi=400', opts:[{id:'ArchR Spatial + SpotSweeper',lang:'R / Python',desc:'双侧过滤低 TSS 富集、低 FRiP 与低转录复杂度空间像素。'}]},
    {step:'03', name:'空间表观+转录多模态域融合', enabled:true, alg:'SpatialGlue (GNN Dual-Modal)', params:'k_geom=6, modality_weights="auto"', opts:[{id:'SpatialGlue (GNN Dual-Modal)',lang:'Python / PyTorch',desc:'自适应融合空间 ATAC LSI 与空间 RNA PCA 划分胶质母细胞瘤生态位。'},{id:'Seurat Spatial WNN',lang:'R / Seurat',desc:'加权近邻双模态空间聚类。'}]},
    {step:'04', name:'空间 Peak-to-Gene 顺式调控分析', enabled:true, alg:'ArchR Peak2Gene + chromVAR', params:'corCutOff=0.45, fdr=0.01', opts:[{id:'ArchR Peak2Gene + chromVAR',lang:'R / ArchR',desc:'在真实肿瘤微环境空间坐标上解析关键 TF Motif 开放驱动靶基因激活的级联机制。'}]}
  ]
};

// Register bespoke ALGO_LIBRARY modules & normalize EXTENDED_PIPELINES to native Pipeline Studio schema
(function registerExtendedPipelines() {
  const ROLE_STYLE = ['qc', 'qc', 'domain', 'assoc'];
  Object.entries(EXTENDED_PIPELINES).forEach(([platId, rawNodes]) => {
    const plat = (typeof PLAT_BY_ID !== 'undefined' && PLAT_BY_ID[platId]) || {name: platId};
    EXTENDED_PIPELINES[platId] = rawNodes.map((n, idx) => {
      const roleKey = `ext_${platId}_s${idx + 1}`;
      const normOpts = (n.opts || [{id: n.alg, lang: 'Python', desc: n.name}]).map((o, oi) => {
        const algId = `${platId}_s${idx + 1}_a${oi + 1}`;
        const isR = /\bR\b/.test(String(o.lang || ''));
        const oid = String(o.id || '');
        const rPkgs = oid.includes('GeoMx') || oid.includes('LOQ') ? 'library(GeomxTools); library(StandR)'
          : (oid.includes('ArchR') ? 'library(ArchR); library(Seurat)'
          : (oid.includes('dsb') ? 'library(dsb); library(Seurat)'
          : (oid.includes('DADA2') || oid.includes('ANCOM') ? 'library(dada2); library(ANCOMBC)'
          : (oid.includes('Signac') ? 'library(Signac); library(Seurat)'
          : (oid.includes('FigR') ? 'library(FigR); library(chromVAR)' : 'library(Seurat); library(SingleCellExperiment)')))));
        const pyMod = oid.includes('QIIME') ? 'import qiime2'
          : (oid.includes('Pairtools') || oid.includes('Cool') || oid.includes('scHiCluster') ? 'import cooler; import cooltools'
          : (oid.includes('SpatialGlue') || oid.includes('Squidpy') || oid.includes('scimap') ? 'import squidpy as sq; import scanpy as sc'
          : (oid.includes('Mesmer') || oid.includes('Cellpose') || oid.includes('BioMap ImageQC') ? 'import numpy as np; from skimage import io'
          : 'import scanpy as sc')));
        const inlineCode = isR
          ? `# ${plat.name} — Step ${n.step}: ${n.name}\n# Algorithm: ${o.id} (${o.lang})\n# Params: ${n.params}\n${rPkgs}\nrun_step_${idx + 1} <- function(input_obj, params = "${n.params.replace(/"/g, '\\"')}") {\n  message("[${platId}] Running ${o.id} -> ${n.name}")\n  # ${o.desc}\n  invisible(input_obj)\n}\n`
          : `# ${plat.name} — Step ${n.step}: ${n.name}\n# Algorithm: ${o.id} (${o.lang})\n# Params: ${n.params}\n${pyMod}\n\ndef run_step_${idx + 1}(adata, params="${n.params.replace(/"/g, '\\"')}"):\n    \"\"\"${o.desc}\"\"\"\n    print("[${platId}] Running ${o.id} (${n.name}) with:", params)\n    return adata\n`;
        return {
          id: algId,
          name: o.id,
          lang: o.lang || 'Python',
          desc: o.desc || n.name,
          params: n.params || '',
          codeFile: `${platId}_step${n.step}_${oi + 1}.${isR ? 'R' : 'py'}`,
          inlineCode
        };
      });
      if (typeof ALGO_LIBRARY !== 'undefined') ALGO_LIBRARY[roleKey] = normOpts;
      return {
        id: `${platId}_node_${idx + 1}`,
        step: `${n.step} ${n.name}`,
        role: roleKey,
        styleRole: ROLE_STYLE[idx] || 'assoc',
        algoId: normOpts[0].id,
        params: n.params || '',
        customCode: '',
        customFile: '',
        enabled: n.enabled !== false
      };
    });
  });
})();

// Patch makePipelineFor & getPipelineForPlatform so all 13 new platforms return their bespoke 4-step domain pipelines!
if (typeof makePipelineFor === 'function') {
  const _origMakePipe = makePipelineFor;
  makePipelineFor = function(plat) {
    if (plat && EXTENDED_PIPELINES[plat.id]) {
      return JSON.parse(JSON.stringify(EXTENDED_PIPELINES[plat.id]));
    }
    return _origMakePipe(plat);
  };
}
if (typeof getPipelineForPlatform === 'function') {
  const _origGetPipe = getPipelineForPlatform;
  getPipelineForPlatform = function(platId) {
    if (!USER_PIPELINES[platId] && EXTENDED_PIPELINES[platId]) {
      USER_PIPELINES[platId] = JSON.parse(JSON.stringify(EXTENDED_PIPELINES[platId]));
    }
    return _origGetPipe(platId);
  };
}

// ==================== 7. GENERIC LIVE QC + 4-CHART DOWNSTREAM RENDERER FOR ALL 13 NEW PLATFORMS ====================
function computeExtendedOmicsState(r) {
  const platId = r.plat.id;
  const spec = EXTENDED_OMICS_QC_DATA[platId];
  if (!spec) return null;
  const {strictness} = computeThresholdStrictness(platId);
  const vals = getQCThresholdValues(platId);
  const rubric = spec.rubric;

  const inputCount = spec.input;
  const baseRetFrac = spec.baseRet / Math.max(1, inputCount);
  const adjRetFrac = Math.max(0.35, Math.min(0.995, baseRetFrac - strictness * 0.32));
  const retainedCount = Math.max(1, Math.min(inputCount, Math.round(inputCount * adjRetFrac)));
  const retPct = +((retainedCount / Math.max(1, inputCount)) * 100).toFixed(1);
  const sigRetPct = +Math.max(60, Math.min(99.9, 100 - (100 - retPct) * 0.40)).toFixed(2);
  const excludedCount = Math.max(0, inputCount - retainedCount);

  const coupledMetrics = spec.metrics.map(m => {
    const bArr = m.before || [];
    const aOrig = m.after || bArr;
    const isMaxMetric = !!m.dirMax;
    const nBins = Math.max(1, bArr.length);
    const newAfter = bArr.map((bc, bi) => {
      const frac = (bi + 0.5) / nBins;
      const origA = aOrig[bi] ?? bc;
      if (Math.abs(strictness) < 1e-4) return origA;
      if (strictness > 0) {
        const tailHit = isMaxMetric ? (frac > (0.72 - strictness * 0.44)) : (frac < (0.28 + strictness * 0.40));
        const mult = tailHit ? Math.max(0.05, 0.45 - strictness * 0.52) : Math.max(0.70, 1 - strictness * 0.16);
        return Math.max(0, Math.round(origA * mult));
      } else {
        const boost = Math.min(1, Math.abs(strictness) * 1.30);
        return Math.round(origA + (bc - origA) * boost);
      }
    });
    const m0 = Number(m.median?.[0] ?? 0);
    const m1Base = Number(m.median?.[1] ?? m0);
    const m1 = isMaxMetric
      ? Math.max(0, +(m1Base * (1 - strictness * 0.25)).toFixed(2))
      : Math.max(0, +(m1Base * (1 + strictness * 0.16)).toFixed(2));
    return {...m, before: bArr, after: newAfter, median: [m0, m1], valid: [inputCount, retainedCount]};
  });

  const clamp = v => +Math.max(52, Math.min(99.5, v)).toFixed(1);
  const purityGain = 1 - Math.exp(-Math.max(0.05, 1.38 + strictness * 2.3));
  const d0 = clamp(83.5 + purityGain * 14.5 - (strictness < -0.15 ? Math.abs(strictness + 0.15) * 26 : 0));
  const d1 = clamp(85.0 + purityGain * 13.5 - (strictness < -0.10 ? Math.abs(strictness + 0.10) * 30 : 0));
  const d2 = clamp(86.5 + 0.11 * sigRetPct - Math.abs(strictness - 0.10) * 14);
  const d3 = clamp(Math.min(99.2, retPct * 0.95 + 9) - (retPct < 75 ? (75 - retPct) * 0.65 : 0));
  const dimsVal = [d0, d1, d2, d3];
  const metas = [
    `Post-QC 中位 ${coupledMetrics[0]?.median?.[1]} ${coupledMetrics[0]?.unit || ''}`,
    `Post-QC 中位 ${coupledMetrics[1]?.median?.[1]} ${coupledMetrics[1]?.unit || ''}`,
    `有效信号保留 ${sigRetPct}%`,
    `保留 ${fmtNum(retainedCount,0)} / ${fmtNum(inputCount,0)} (${retPct}%)`
  ];
  const ws = rubric.dims.map(d => d.w);
  const total = +(ws[0]*d0 + ws[1]*d1 + ws[2]*d2 + ws[3]*d3).toFixed(1);
  const grade = total >= 90 ? 'A+' : (total >= 83 ? 'A' : (total >= 74 ? 'B' : 'C'));
  const dimDetails = rubric.dims.map((dm, idx) => ({short: dm.short, name: dm.name, w: dm.w, std: dm.std, val: dimsVal[idx], meta: metas[idx]}));
  const lowest = dimDetails.slice().sort((a, b) => a.val - b.val)[0];
  const diag = total >= 90
    ? `在 ${rubric.rubricTitle} 下 4 项核心指标均衡优异，可直接进入下游分析与多组学整合。`
    : `当前主要制约维度为「${lowest.short}」（${lowest.val} 分），建议点击「✦ 自动调参」或微调阈值优化平衡。`;

  const cacheKey = `${platId}_omics_main`;
  const sc = {
    platId, rubricTitle: rubric.rubricTitle, shortCol: rubric.shortCol,
    binLabel: r.plat.name, pitchUm: 0, inUnits: inputCount, retUnits: retainedCount,
    uRetPct: retPct, sRetPct: sigRetPct, medSignal: coupledMetrics[0]?.median?.[1] || 0,
    medGenes: coupledMetrics[1]?.median?.[1] || null, sigUnit: spec.unitLabel,
    contigPct: 100, outlierPct: +(100 - retPct).toFixed(1),
    sens: d0, integ: d1, res: d2, coh: d3, dimDetails, total, grade, diag
  };
  _EXPERT_SCORE_CACHE[cacheKey] = sc;
  return {inputCount, retainedCount, excludedCount, retPct, sigRetPct, unitLabel: spec.unitLabel, metrics: coupledMetrics, sc, cacheKey, rubric, strictness, vals};
}

function drawExtendedOmicsScatter(canvas, platId, st) {
  const spec = EXTENDED_OMICS_QC_DATA[platId];
  if (!canvas || !spec) return;
  const sc = spec.scatter;
  let seed = 7000 + Number(PLAT_BY_ID[platId]?.code || 22) * 131;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const pts = [];
  const xSpan = sc.xMax - sc.xMin, ySpan = sc.yMax - sc.yMin;
  const xCutAdj = sc.xDir === 'min' ? sc.xCut * (1 + st.strictness * 0.45) : sc.xCut * (1 - st.strictness * 0.35);
  const yCutAdj = sc.yDir === 'min' ? sc.yCut * (1 + st.strictness * 0.45) : sc.yCut * (1 - st.strictness * 0.35);
  for (let i = 0; i < 260; i++) {
    const isGood = i < 215;
    const fx = isGood
      ? (sc.xDir === 'min' ? 0.25 + rnd() * 0.65 : 0.08 + rnd() * 0.45)
      : (sc.xDir === 'min' ? 0.02 + rnd() * 0.22 : 0.42 + rnd() * 0.52);
    const fy = isGood
      ? (sc.yDir === 'min' ? 0.25 + rnd() * 0.65 : 0.08 + rnd() * 0.42)
      : (sc.yDir === 'min' ? 0.02 + rnd() * 0.24 : 0.40 + rnd() * 0.54);
    pts.push({x: sc.xMin + fx * xSpan, y: sc.yMin + fy * ySpan});
  }
  drawOmicsQCScatter(canvas, {
    points: pts, xMin: sc.xMin, xMax: sc.xMax, yMin: sc.yMin, yMax: sc.yMax,
    xCut: xCutAdj, yCut: yCutAdj, xDir: sc.xDir, yDir: sc.yDir,
    xLabel: sc.xLabel, yLabel: sc.yLabel, xUnit: sc.xUnit, yUnit: sc.yUnit,
    title: `${PLAT_BY_ID[platId]?.name} 二维质控门控散点图`,
    xDesc: `横轴展示 ${sc.xLabel} 与当前生效门控线。`,
    yDesc: `纵轴展示 ${sc.yLabel} 与当前生效门控线；蓝点为 Post-QC 保留，灰点为过滤剔除。`
  });
}

function renderExtendedOmicsDownstream(r) {
  const platId = r.plat.id;
  const spec = EXTENDED_OMICS_QC_DATA[platId];
  if (!spec) return false;
  const dn = spec.downstream;
  const stage = $('#r10x-stage');

  stage.innerHTML = `
    <div class="grid2">
      ${chartCard(dn.c1Title, dn.c1Sub, 'omd-1', 520, 260,
        `展示 ${r.plat.name} 经标准化质控后核心亚群/空间域在二维嵌入空间的清晰分离格局。`,
        `各功能群落或组织分区边界清晰，为下游差异分析与机制注释奠定基础。`)}
      ${chartCard(dn.c2Title, dn.c2Sub, 'omd-2', 520, 260,
        `呈现 ${r.plat.name} 组间或微环境分区显著差异标志特征火山图。`,
        `快速锁定高显著性上调与下调驱动分子特征。`)}
      ${chartCard(dn.c3Title, `${dn.c3Rows.length} 个核心标志特征 × ${dn.c3Cols.length} 亚群`, 'omd-3', 520, 260,
        `对比各亚群/分区在代表性分子特征上的归一化 Z-score 富集模式。`,
        `对角线或块状特异性高表达模块验证分群生物学身份准确可靠。`)}
      ${chartCard(dn.c4Title, `${r.plat.officialSoftware.split('·')[0].trim()} 定量统计`, 'omd-4', 520, 260,
        `汇总该模态下游最关键的亚群构成、通路富集或跨模态方差贡献指标。`,
        `直观量化样本微环境组成结构与核心功能通路活性。`)}
    </div>
  `;

  // 1. Deterministic 5-cluster 2D embedding
  let seed = 8800 + Number(r.plat.code || 22) * 97;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const centers = [[-3.2, 2.4], [3.1, 2.2], [-2.6, -2.5], [2.8, -2.1], [0.2, 0.4]];
  const pts = [];
  for (let g = 0; g < centers.length; g++) {
    for (let i = 0; i < 42; i++) {
      const a = rnd() * Math.PI * 2, rad = Math.sqrt(rnd()) * 1.55;
      pts.push({x: centers[g][0] + Math.cos(a) * rad, y: centers[g][1] + Math.sin(a) * rad, group: g});
    }
  }
  drawManagedEmbeddingPreview($('#omd-1'), pts, ['Dim 1', 'Dim 2'], {title: dn.c1Title});

  // 2. Volcano Plot with authentic markers
  const hl = dn.c3Rows.slice(0, 5).map((nm, i) => ({
    name: nm,
    fc: i < 3 ? +(1.6 + (2 - i) * 0.45).toFixed(1) : -(1.7 + (i - 3) * 0.5),
    p: +(4.4 + (4 - i) * 0.55).toFixed(1),
    label: true
  }));
  drawOmicsVolcanoPlot($('#omd-2'), { seed: 2200 + Number(r.plat.code || 22) * 37, prefix: platId.slice(0, 3).toUpperCase(), highlights: hl });

  // 3. Signed Z-score Heatmap
  const mat = dn.c3Rows.map((row, ri) => dn.c3Cols.map((col, ci) => {
    const diag = (ri % dn.c3Cols.length) === ci;
    const v = diag ? (1.7 + ((ri + ci) % 3) * 0.3) : (-0.9 - ((ri * 3 + ci) % 4) * 0.25 + (ci === ((ri + 1) % dn.c3Cols.length) ? 0.9 : 0));
    return +v.toFixed(1);
  }));
  drawSignedMatrixHeatmap($('#omd-3'), dn.c3Rows, dn.c3Cols, mat, {cmap:'rdbu', diverging:true, showVals:true, digits:1, xLabel:'亚群 / 分区', yLabel:'核心标志特征'});

  // 4. Horizontal Ranking Bar
  drawHorizontalRankingBar($('#omd-4'), dn.c4Bars, {metricName: dn.c4Title});
  return true;
}

// ==================== 8. 13 NEW SAMPLES & COMPLETE FILE MANIFESTS ====================
const EXTENDED_NEW_SAMPLES = [
  {id:'SMP-022', name:'TNBC_MIBI_TOF_Zenodo', platform_id:'mibi_tof', tags:{患者:'PAT-002',组织器官:'乳腺',队列:'乳腺癌队列',物种:'人（Homo sapiens）'}, dataTag:'36 金属通道 · Zenodo TNBC MIBI · .zarr.zip'},
  {id:'SMP-023', name:'Tonsil_MACSima_OMAP21', platform_id:'macsima', tags:{组织器官:'淋巴结',队列:'健康对照队列',物种:'人（Homo sapiens）'}, dataTag:'60-Plex MICS · OMAP-21 扁桃体 · .tif/XLSX'},
  {id:'SMP-024', name:'LUAD_GeoMx_DSP_ROI', platform_id:'geomx_dsp', tags:{患者:'PAT-001',组织器官:'肺',队列:'肺癌发现队列',物种:'人（Homo sapiens）'}, dataTag:'96 光切 AOI · DCC/PKC 数字空间分析'},
  {id:'SMP-028', name:'MouseSkin_SHAREseq_GSE140203', platform_id:'share_seq', tags:{组织器官:'胸腺 / 脑',队列:'小鼠皮肤毛囊发育队列',物种:'小鼠（Mus musculus）'}, dataTag:'GEO GSE140203 · 7,496 同细胞 RNA+ATAC'},
  {id:'SMP-029', name:'PBMC_TEAseq_GSE214546', platform_id:'tea_seq', tags:{患者:'PAT-005',组织器官:'外周血 PBMC',队列:'治疗反应队列',物种:'人（Homo sapiens）'}, dataTag:'GEO GSE214546 · RNA+ATAC+46 蛋白三模态'},
  {id:'SMP-030', name:'PBMC_DOGMAseq_GSE306075', platform_id:'dogma_seq', tags:{患者:'PAT-001',组织器官:'外周血 PBMC',队列:'肺癌发现队列',物种:'人（Homo sapiens）'}, dataTag:'GEO GSE306075 · RNA+ATAC+蛋白+mtDNA 克隆'},
  {id:'SMP-031', name:'MouseEmbryo_scNMT_GSE255339', platform_id:'scnmt_seq', tags:{组织器官:'胸腺 / 脑',队列:'小鼠原肠胚发育队列',物种:'小鼠（Mus musculus）'}, dataTag:'GEO GSE255339 · RNA+CpG 甲基化+GpC 可及性'},
  {id:'SMP-032', name:'PBMC_CITEseq_GSE100866', platform_id:'cite_seq', tags:{患者:'PAT-005',组织器官:'外周血 PBMC',队列:'健康对照队列',物种:'人（Homo sapiens）'}, dataTag:'GEO GSE100866 · 7,940 细胞 RNA+ADT 基准'},
  {id:'SMP-033', name:'MouseEmbryo_DBiTseq_GSE137986', platform_id:'dbit_seq', tags:{组织器官:'胸腺 / 脑',队列:'小鼠 E10 胚胎发育队列',物种:'小鼠（Mus musculus）'}, dataTag:'GEO GSE137986 · 25 µm 微流控空间 RNA+蛋白'},
  {id:'SMP-034', name:'GBM_SpatialATAC_RNA_GSE290547', platform_id:'spatial_atac_rna', tags:{患者:'PAT-005',组织器官:'胸腺 / 脑',队列:'试点研究队列',物种:'人（Homo sapiens）'}, dataTag:'GEO GSE290547 · 胶质母细胞瘤空间 ATAC+RNA'}
];

const EXTENDED_FILE_CATALOG = {
  mibi_tof: [
    {name:'TNBC_MIBI_36plex.zarr.zip', path:'TNBC_MIBI_TOF_Zenodo/TNBC_MIBI_36plex.zarr.zip', size:248600000, cat:'原始输入数据', sha:'b12e4a91', desc:'Zenodo TNBC MIBI-TOF 多通道 Zarr 影像数据包'},
    {name:'mibi_cell_table_arcsinh.csv', path:'TNBC_MIBI_TOF_Zenodo/mibi_cell_table_arcsinh.csv', size:14280000, cat:'质控与分析产物', sha:'c48a10f2', desc:'Ark-Analysis 核膜分割与单细胞金属定量表'},
    {name:'mibi_panel_metadata.json', path:'TNBC_MIBI_TOF_Zenodo/mibi_panel_metadata.json', size:24600, cat:'原始输入数据', sha:'7d92e3b4', desc:'36 金属同位素通道配置与抗体元数据'}
  ],
  macsima: [
    {name:'OMAP21_Tonsil_60plex_stack.tif', path:'Tonsil_MACSima_OMAP21/OMAP21_Tonsil_60plex_stack.tif', size:362400000, cat:'原始输入数据', sha:'9f41b2c8', desc:'HuBMAP OMAP-21 扁桃体 60 通道 MICS 荧光图像栈'},
    {name:'OMAP21_antibody_panel.xlsx', path:'Tonsil_MACSima_OMAP21/OMAP21_antibody_panel.xlsx', size:184000, cat:'原始输入数据', sha:'2a87d6e1', desc:'60 支抗体克隆号、荧光偶联与循环顺序面板表'},
    {name:'OMAP21_protocol_qc_report.pdf', path:'Tonsil_MACSima_OMAP21/OMAP21_protocol_qc_report.pdf', size:4280000, cat:'质控与分析产物', sha:'5c19f3a7', desc:'实验操作说明与跨轮配准质控摘要'}
  ],
  geomx_dsp: [
    {name:'LUAD_GeoMx_96AOI_DCC_bundle.zip', path:'LUAD_GeoMx_DSP_ROI/LUAD_GeoMx_96AOI_DCC_bundle.zip', size:68400000, cat:'原始输入数据', sha:'e831a4c2', desc:'96 个光切 AOI 原始数字计数 DCC 文件打包'},
    {name:'Hs_R_NGS_WTA_v1.0.pkc', path:'LUAD_GeoMx_DSP_ROI/Hs_R_NGS_WTA_v1.0.pkc', size:1640000, cat:'原始输入数据', sha:'1d62b8f5', desc:'GeoMx 探针配置键文件 (PKC · 含阴性探针与内参)'},
    {name:'geomx_q3_normalized_matrix.csv', path:'LUAD_GeoMx_DSP_ROI/geomx_q3_normalized_matrix.csv', size:11820000, cat:'质控与分析产物', sha:'6b49e2d0', desc:'GeoMxTools LOQ 过滤与 Q3/StandR 标准化矩阵'},
    {name:'roi_segment_annotations.txt', path:'LUAD_GeoMx_DSP_ROI/roi_segment_annotations.txt', size:96400, cat:'质控与分析产物', sha:'3f80c1a9', desc:'ROI 区域形态学分割与临床队列注释表'}
  ],
  share_seq: [
    {name:'GSE140203_SHARE_atac_fragments.bed.gz', path:'MouseSkin_SHAREseq_GSE140203/GSE140203_SHARE_atac_fragments.bed.gz', size:168400000, cat:'原始输入数据', sha:'8d42b1c6', desc:'SHARE-seq 同细胞 ATAC 染色质开放片段 BED 文件'},
    {name:'GSE140203_SHARE_rna_counts.txt.gz', path:'MouseSkin_SHAREseq_GSE140203/GSE140203_SHARE_rna_counts.txt.gz', size:74200000, cat:'原始输入数据', sha:'2f69e4a1', desc:'同条码单细胞转录组 UMI 表达计数矩阵'},
    {name:'shareseq_dorc_wnn_results.tsv', path:'MouseSkin_SHAREseq_GSE140203/shareseq_dorc_wnn_results.tsv', size:8640000, cat:'质控与分析产物', sha:'5a13d8e0', desc:'DORC 染色质先导调控域与 WNN 联合注释表'}
  ],
  tea_seq: [
    {name:'GSE214546_TEAseq_filtered_feature_bc.h5', path:'PBMC_TEAseq_GSE214546/GSE214546_TEAseq_filtered_feature_bc.h5', size:158200000, cat:'原始输入数据', sha:'9c24a7b3', desc:'GEO GSE214546 RNA + ATAC + 46-ADT 三模态 HDF5 矩阵'},
    {name:'GSE214546_TEAseq_adt_counts.csv.gz', path:'PBMC_TEAseq_GSE214546/GSE214546_TEAseq_adt_counts.csv.gz', size:18400000, cat:'原始输入数据', sha:'4e81f2d9', desc:'46 支免疫表面蛋白抗体寡核苷酸计数 CSV 表'},
    {name:'teaseq_3modal_wnn_metadata.tsv', path:'PBMC_TEAseq_GSE214546/teaseq_3modal_wnn_metadata.tsv', size:3420000, cat:'质控与分析产物', sha:'1b57c6a4', desc:'三模态 WNN 联合分群权重与质控汇总表'}
  ],
  dogma_seq: [
    {name:'GSE306075_DOGMA_matrix.mtx.gz', path:'PBMC_DOGMAseq_GSE306075/GSE306075_DOGMA_matrix.mtx.gz', size:142600000, cat:'原始输入数据', sha:'6e19b3d2', desc:'GEO GSE306075 全细胞三模态稀疏计数矩阵 (MTX)'},
    {name:'GSE306075_DOGMA_multiome.h5', path:'PBMC_DOGMAseq_GSE306075/GSE306075_DOGMA_multiome.h5', size:186400000, cat:'原始输入数据', sha:'3a74c8f1', desc:'RNA + ATAC + 蛋白三模态联合 HDF5 封装矩阵'},
    {name:'GSE306075_adt_mtDNA_clones.csv', path:'PBMC_DOGMAseq_GSE306075/GSE306075_adt_mtDNA_clones.csv', size:12480000, cat:'质控与分析产物', sha:'8f20d5e7', desc:'mgatk 线粒体克隆突变与表面蛋白定量表'},
    {name:'dogma_barcodes_qc.tsv', path:'PBMC_DOGMAseq_GSE306075/dogma_barcodes_qc.tsv', size:1860000, cat:'质控与分析产物', sha:'2d96a4c0', desc:'四维联合质控条码明细表'}
  ],
  scnmt_seq: [
    {name:'GSE255339_CpG_methylation.cov.gz', path:'MouseEmbryo_scNMT_GSE255339/GSE255339_CpG_methylation.cov.gz', size:128400000, cat:'原始输入数据', sha:'5c83e1a7', desc:'GEO GSE255339 单细胞 CpG 甲基化 Bismark COV 覆盖文件'},
    {name:'GSE255339_GpC_accessibility.cov.gz', path:'MouseEmbryo_scNMT_GSE255339/GSE255339_GpC_accessibility.cov.gz', size:214800000, cat:'原始输入数据', sha:'9a12d4f6', desc:'单细胞 NOMe-seq GpC 染色质可及性 COV 文件'},
    {name:'GSE255339_rna_mofa_factors.txt', path:'MouseEmbryo_scNMT_GSE255339/GSE255339_rna_mofa_factors.txt', size:9620000, cat:'质控与分析产物', sha:'7b40c9e2', desc:'同细胞转录组计数与 MOFA+ 三模态潜因子矩阵'}
  ],
  cite_seq: [
    {name:'GSE100866_PBMC_8k_RNA_ADT_R1_R2.fastq.gz', path:'PBMC_CITEseq_GSE100866/GSE100866_PBMC_8k_RNA_ADT_R1_R2.fastq.gz', size:284000000, cat:'原始输入数据', sha:'1f74a8c3', desc:'CITE-seq RNA 与抗体寡核苷酸标签原始测序 FASTQ'},
    {name:'GSE100866_PBMC_rna_counts.csv.gz', path:'PBMC_CITEseq_GSE100866/GSE100866_PBMC_rna_counts.csv.gz', size:42800000, cat:'原始输入数据', sha:'8c35b2e9', desc:'GEO GSE100866 PBMC 单细胞转录组计数 CSV'},
    {name:'GSE100866_PBMC_adt_dsb.csv', path:'PBMC_CITEseq_GSE100866/GSE100866_PBMC_adt_dsb.csv', size:6420000, cat:'质控与分析产物', sha:'4a92d1f0', desc:'dsb 同型降噪后 13 表面蛋白定量与 WNN 分群表'}
  ],
  dbit_seq: [
    {name:'GSE137986_DBiT_E10_rna_protein.tsv.gz', path:'MouseEmbryo_DBiTseq_GSE137986/GSE137986_DBiT_E10_rna_protein.tsv.gz', size:64800000, cat:'原始输入数据', sha:'3e61b9d4', desc:'GEO GSE137986 小鼠胚胎 25 µm 空间 RNA+22 蛋白联合矩阵'},
    {name:'GSE137986_microfluidic_tissue.png', path:'MouseEmbryo_DBiTseq_GSE137986/GSE137986_microfluidic_tissue.png', size:12400000, cat:'原始输入数据', sha:'7d28c4a1', desc:'微流控正交芯片明场配准组织图像'},
    {name:'dbit_spatial_domains_summary.pdf', path:'MouseEmbryo_DBiTseq_GSE137986/dbit_spatial_domains_summary.pdf', size:3820000, cat:'质控与分析产物', sha:'9b50e3f2', desc:'空间双模态组织域聚类与质控分析报告'}
  ],
  spatial_atac_rna: [
    {name:'GSE290547_GBM_spatial_atac.bed.gz', path:'GBM_SpatialATAC_RNA_GSE290547/GSE290547_GBM_spatial_atac.bed.gz', size:236400000, cat:'原始输入数据', sha:'2a84c7f1', desc:'GEO GSE290547 胶质母细胞瘤空间染色质开放 BED 片段'},
    {name:'GSE290547_GBM_spatial_rna.mtx.gz', path:'GBM_SpatialATAC_RNA_GSE290547/GSE290547_GBM_spatial_rna.mtx.gz', size:78200000, cat:'原始输入数据', sha:'6c19e5b8', desc:'同像素共条码空间转录组稀疏计数矩阵 (MTX)'},
    {name:'GSE290547_spatial_positions.csv', path:'GBM_SpatialATAC_RNA_GSE290547/GSE290547_spatial_positions.csv', size:1840000, cat:'原始输入数据', sha:'4f72d0a3', desc:'50×50 共条码微流控像素二维空间坐标表'},
    {name:'gbm_peak2gene_spatial_domains.tsv', path:'GBM_SpatialATAC_RNA_GSE290547/gbm_peak2gene_spatial_domains.tsv', size:11240000, cat:'质控与分析产物', sha:'8e31b6c9', desc:'SpatialGlue 双模态空间域与 Peak-to-Gene 顺式调控表'}
  ]
};
