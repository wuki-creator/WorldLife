/* ============================================================================
   STellaris-Style Dual-Species Spatial Multi-Omics Dataset Browser Home Portal
   - Top Hero: Editorial title + live multi-omics corpus narrative
   - Centerpiece: Side-by-Side Human Archive (Warm Amber) & Mouse Archive (Cool Blue)
     with interactive anatomical SVG figures + Dual-Axis Grouped Horizontal Bar Charts
   - Switcher: Centered [ All ] [ Human Archive ] [ Mouse Archive ] pill bar
   - Below the fold: Dark-themed 5-KPI Telemetry, 5-Level Faceted Filters & Live Catalog
   ============================================================================ */

const TCGA_FILTER = {
  speciesArchive: 'all', // 'all' | 'human' | 'mouse'
  disease: new Set(),
  attr: new Set(),
  organ: new Set(),
  platform: new Set(),
  datatype: new Set(),
  bodyMetric: 'files',   // 'files' | 'size'
  viewMode: 'samples',   // 'samples' | 'platforms'
  showFacets: false,
  showCatalog: null,
  collapsed: { disease: false, attr: false, organ: false, platform: true, datatype: false }
};

// Complete file manifest catalog for ALL 21 platforms (used by both Home stats & Sample Detail)
const SAMPLE_FILE_CATALOG = {
  visium_hd: [
    {name:'filtered_feature_bc_matrix.h5', path:'CRC_FFPE_VisiumHD/outs/binned_outputs/square_008um/filtered_feature_bc_matrix.h5', size:228410200, cat:'质控与分析产物', sha:'a8f29c1e', desc:'8 µm 空间捕获方格表达矩阵 (HDF5)'},
    {name:'tissue_positions.parquet', path:'CRC_FFPE_VisiumHD/outs/binned_outputs/square_008um/spatial/tissue_positions.parquet', size:3462800, cat:'原始输入数据', sha:'9c41d0b7', desc:'CytAssist 组织空间微米坐标索引'},
    {name:'tissue_hires_image.png', path:'CRC_FFPE_VisiumHD/outs/spatial/tissue_hires_image.png', size:18420600, cat:'原始输入数据', sha:'3e7f12a4', desc:'H&E 高分辨率配准形态底图'},
    {name:'metrics_summary.csv', path:'CRC_FFPE_VisiumHD/outs/metrics_summary.csv', size:4820, cat:'质控与分析产物', sha:'7b20e9f1', desc:'Space Ranger 3.0 37 项测序质控汇总'}
  ],
  stereo_seq: [
    {name:'MOSTA_Thymus_bin50.gef', path:'MOSTA_Thymus_StereoSeq/SAW_v8/MOSTA_Thymus_bin50.gef', size:312840000, cat:'原始输入数据', sha:'c1d84e22', desc:'STOmics SAW 纳米芯片多尺度基因表达文件'},
    {name:'tissue_cut_mask.tif', path:'MOSTA_Thymus_StereoSeq/SAW_v8/tissue_cut_mask.tif', size:24610000, cat:'原始输入数据', sha:'4a90b7c3', desc:'ssDNA 组织切割与细胞核分割掩膜'},
    {name:'saw_multibin_qc.json', path:'MOSTA_Thymus_StereoSeq/SAW_v8/saw_multibin_qc.json', size:184200, cat:'质控与分析产物', sha:'f512a09c', desc:'Bin10–Bin200 多尺度分箱质控基准报告'}
  ],
  cosmx_smi: [
    {name:'Lung12_tx_file.csv.gz', path:'Lung12_CosMx_960Gene/Lung12_tx_file.csv.gz', size:94820000, cat:'原始输入数据', sha:'e412c88b', desc:'960-Gene 原位单分子转录本空间坐标表'},
    {name:'Lung12_exprMat_file.csv.gz', path:'Lung12_CosMx_960Gene/Lung12_exprMat_file.csv.gz', size:28410000, cat:'质控与分析产物', sha:'1b76f3d0', desc:'16 FOV 细胞×基因原位定量矩阵'},
    {name:'Lung12_fov_positions.csv', path:'Lung12_CosMx_960Gene/Lung12_fov_positions.csv', size:18400, cat:'原始输入数据', sha:'8d2a91e5', desc:'视场 FOV 坐标与 NegPrb 阴性对照汇总'}
  ],
  xenium: [
    {name:'transcripts.parquet', path:'Breast_Xenium_313Gene_v4/transcripts.parquet', size:418200000, cat:'原始输入数据', sha:'5e90a1b4', desc:'XOA v4.0 单分子 Phred Q-Score 解码表'},
    {name:'cell_feature_matrix.h5', path:'Breast_Xenium_313Gene_v4/cell_feature_matrix.h5', size:86420000, cat:'质控与分析产物', sha:'2c84d7e1', desc:'690,322 细胞×313 基因核膜分割矩阵'},
    {name:'metrics_summary.csv', path:'Breast_Xenium_313Gene_v4/metrics_summary.csv', size:6140, cat:'质控与分析产物', sha:'9f31c6a8', desc:'XOA Q20 解码率与负控码字质控汇总'}
  ],
  slide_seq: [
    {name:'Puck_191109_MappedDGE.csv.gz', path:'Kidney_SlideSeqV2_Puck191109/Puck_191109_MappedDGE.csv.gz', size:64210000, cat:'原始输入数据', sha:'6b19f4e2', desc:'10 µm 空间微珠数字基因表达矩阵'},
    {name:'Puck_191109_BeadLocations.csv', path:'Kidney_SlideSeqV2_Puck191109/Puck_191109_BeadLocations.csv', size:4280000, cat:'原始输入数据', sha:'0d47e8c9', desc:'Ø3 mm 圆形 Puck 微珠空间坐标表'},
    {name:'rctd_deconv_weights.rds', path:'Kidney_SlideSeqV2_Puck191109/rctd_deconv_weights.rds', size:14280000, cat:'质控与分析产物', sha:'7a33b5f6', desc:'RCTD 肾脏单细胞空间去卷积权重'}
  ],
  ihc: [
    {name:'Breast_ER_IHC_WSI.svs', path:'Breast_IHC_ER_Zenodo/Breast_ER_IHC_WSI.svs', size:142600000, cat:'原始输入数据', sha:'8c2e19a7', desc:'明场 ER 免疫组化全切片病理扫描图'},
    {name:'histoqc_tile_metrics.tsv', path:'Breast_IHC_ER_Zenodo/histoqc_tile_metrics.tsv', size:924000, cat:'质控与分析产物', sha:'3f61d4b0', desc:'HistoQC 可用组织面积与 DAB 光密度表'}
  ],
  mic_imc: [
    {name:'Patient2_ROI01_stack.ome.tiff', path:'Breast_IMC_Hyperion/Patient2_ROI01_stack.ome.tiff', size:186400000, cat:'原始输入数据', sha:'4e82a7c1', desc:'38 金属同位素通道 1 µm 激光消融图像栈'},
    {name:'steinbock_intensities.csv', path:'Breast_IMC_Hyperion/steinbock_intensities.csv', size:12480000, cat:'质控与分析产物', sha:'9b10e3f4', desc:'CATALYST 串扰补偿后单细胞蛋白定量矩阵'}
  ],
  codex: [
    {name:'CRC_reg001A_58plex.ome.tif', path:'CRC_CODEX_Schurch_reg001A/CRC_reg001A_58plex.ome.tif', size:264800000, cat:'原始输入数据', sha:'29e4e142', desc:'58 通道 19 轮循环免疫荧光配准图像栈'},
    {name:'CRC_clusters_neighborhoods_markers.csv', path:'CRC_CODEX_Schurch_reg001A/CRC_clusters_neighborhoods_markers.csv', size:16420000, cat:'质控与分析产物', sha:'c7a38d19', desc:'Schürch 单细胞表型与细胞邻域 (CN) 定量表'}
  ],
  spatial_atac: [
    {name:'GSM6619659_fragments.tsv.gz', path:'MouseBrain_SpatialATAC/GSM6619659_fragments.tsv.gz', size:194200000, cat:'原始输入数据', sha:'5a74b2e8', desc:'DBiT 固相条码去重染色质开放片段文件'},
    {name:'signac_peak_matrix.h5', path:'MouseBrain_SpatialATAC/signac_peak_matrix.h5', size:42600000, cat:'质控与分析产物', sha:'1e93c4f7', desc:'Signac 开放峰×空间单元定量与 chromVAR 结果'}
  ],
  spatial_cite: [
    {name:'GSE213264_cite_rna.tsv.gz', path:'MouseSpleen_SpatialCITE/GSE213264_cite_rna.tsv.gz', size:48200000, cat:'原始输入数据', sha:'7d12f9a3', desc:'48×48 共条码空间转录组表达矩阵'},
    {name:'GSE213264_cite_adt.tsv.gz', path:'MouseSpleen_SpatialCITE/GSE213264_cite_adt.tsv.gz', size:14880000, cat:'原始输入数据', sha:'4b60c2d8', desc:'273 表面蛋白抗体标签 (ADT) 空间计数矩阵'},
    {name:'wnn_joint_clusters.csv', path:'MouseSpleen_SpatialCITE/wnn_joint_clusters.csv', size:624000, cat:'质控与分析产物', sha:'8e39a1c5', desc:'Seurat WNN + dsb 双模态空间域结果'}
  ],
  comet: [
    {name:'Liver_seqIF_12cycles.ome.tif', path:'Liver_COMET_seqIF/Liver_seqIF_12cycles.ome.tif', size:298400000, cat:'原始输入数据', sha:'3c85e1f2', desc:'Lunaphore COMET 12 轮全自动 seqIF 影像栈'},
    {name:'ashlar_tre_summary.json', path:'Liver_COMET_seqIF/ashlar_tre_summary.json', size:142800, cat:'质控与分析产物', sha:'6f14b9a0', desc:'ASHLAR 多轮配准误差与自发荧光扣减报告'}
  ],
  maldi_msi: [
    {name:'MouseKidney_1560646.imzML', path:'MouseKidney_MALDI_MSI/MouseKidney_1560646.imzML', size:14200000, cat:'原始输入数据', sha:'2a94c7e1', desc:'imzML 质谱成像空间坐标与光谱元数据'},
    {name:'MouseKidney_1560646.ibd', path:'MouseKidney_MALDI_MSI/MouseKidney_1560646.ibd', size:246800000, cat:'原始输入数据', sha:'9d51e8b3', desc:'全谱高分辨二进制离子强度数据流'},
    {name:'metaspace_fdr10_annotations.csv', path:'MouseKidney_MALDI_MSI/metaspace_fdr10_annotations.csv', size:384200, cat:'质控与分析产物', sha:'4c72a0f9', desc:'METASPACE FDR≤10% 148 脂质分子式注释表'}
  ],
  scrna_seq: [
    {name:'filtered_feature_bc_matrix.h5', path:'PBMC_3k_10x_scRNA/outs/filtered_feature_bc_matrix.h5', size:19284520, cat:'质控与分析产物', sha:'1f4a8c2e', desc:'2,700 细胞×基因过滤表达矩阵 (HDF5)'},
    {name:'matrix.mtx.gz', path:'PBMC_3k_10x_scRNA/outs/filtered_feature_bc_matrix/matrix.mtx.gz', size:5421800, cat:'原始输入数据', sha:'7b92d3a1', desc:'稀疏计数矩阵 (Matrix Market)'},
    {name:'barcodes.tsv.gz', path:'PBMC_3k_10x_scRNA/outs/filtered_feature_bc_matrix/barcodes.tsv.gz', size:24120, cat:'原始输入数据', sha:'4e18c9f0', desc:'细胞条码索引表'},
    {name:'web_summary_qc.json', path:'PBMC_3k_10x_scRNA/outs/web_summary_qc.json', size:128400, cat:'质控与分析产物', sha:'8a61b2d4', desc:'Cell Ranger 8.0 质控指标与 miQC 模型报告'}
  ],
  scatac_seq: [
    {name:'fragments.tsv.gz', path:'PBMC_500_NextGEM_scATAC/outs/fragments.tsv.gz', size:86420100, cat:'原始输入数据', sha:'3d91e5b2', desc:'去重染色质开放片段坐标文件'},
    {name:'filtered_peak_bc_matrix.h5', path:'PBMC_500_NextGEM_scATAC/outs/filtered_peak_bc_matrix.h5', size:24810200, cat:'质控与分析产物', sha:'9a24c8f1', desc:'细胞核×开放峰矩阵 (HDF5)'},
    {name:'peaks.bed', path:'PBMC_500_NextGEM_scATAC/outs/peaks.bed', size:2140800, cat:'质控与分析产物', sha:'5c70a1e8', desc:'MACS2 / Signac 开放峰注释区间'}
  ],
  sc_multiome: [
    {name:'filtered_feature_bc_matrix.h5', path:'PBMC_10k_Multiome_ARC/outs/filtered_feature_bc_matrix.h5', size:142810000, cat:'质控与分析产物', sha:'6e12b4d9', desc:'同核 RNA + ATAC 10k 联合特征矩阵'},
    {name:'atac_fragments.tsv.gz', path:'PBMC_10k_Multiome_ARC/outs/atac_fragments.tsv.gz', size:418200000, cat:'原始输入数据', sha:'0f83c7a2', desc:'单细胞核 ATAC 去重片段文件'},
    {name:'per_barcode_metrics.csv', path:'PBMC_10k_Multiome_ARC/outs/per_barcode_metrics.csv', size:1842000, cat:'质控与分析产物', sha:'4b29e6c1', desc:'Cell Ranger ARC 双模态条码质控明细'}
  ],
  sc_proteomics: [
    {name:'scope2_peptides_quant.csv', path:'SCoPE2_Macrophage/scope2_peptides_quant.csv', size:18450200, cat:'原始输入数据', sha:'2c74f1a9', desc:'62 TMT 通道单细胞肽段定量矩阵'},
    {name:'scope2_proteins_quant.csv', path:'SCoPE2_Macrophage/scope2_proteins_quant.csv', size:6124800, cat:'质控与分析产物', sha:'8d51b3e0', desc:'scp 归一化与 medianCVperCell 质控矩阵'},
    {name:'cell_batch_annotation.tsv', path:'SCoPE2_Macrophage/cell_batch_annotation.tsv', size:98400, cat:'原始输入数据', sha:'1a96e2c4', desc:'细胞分化表型与 TMT 通道设计表'}
  ],
  sc_metabolomics: [
    {name:'m_MTBLS11091_DI-MS_maf.tsv', path:'MTBLS11091_DIMS/m_MTBLS11091_DI-MS_maf.tsv', size:12480500, cat:'原始输入数据', sha:'7e38a9b5', desc:'DI-MS 373 代谢物注释特征表 (MAF)'},
    {name:'mz_peak_table.csv', path:'MTBLS11091_DIMS/mz_peak_table.csv', size:8940200, cat:'质控与分析产物', sha:'5b14c6d2', desc:'MZmine 3 峰提取与 mQACC QC-Pool RSD 表'}
  ],
  bulk_proteomics: [
    {name:'report.pg_matrix.tsv', path:'UbiLength_Bulk_MS/report.pg_matrix.tsv', size:4820400, cat:'质控与分析产物', sha:'9c42d1e7', desc:'DIA-NN 3,006 蛋白组 LFQ 定量矩阵'},
    {name:'report.pr_matrix.tsv', path:'UbiLength_Bulk_MS/report.pr_matrix.tsv', size:26410800, cat:'原始输入数据', sha:'3a85f0b6', desc:'前体离子定量与全局 q-value 质控表'},
    {name:'experimental_design.tsv', path:'UbiLength_Bulk_MS/experimental_design.tsv', size:3120, cat:'原始输入数据', sha:'6d19e4c3', desc:'对照组/处理组 LC-MS/MS 进样设计'}
  ],
  he_wsi: [
    {name:'CMU-1-Small-Region.svs', path:'CMU1_OpenSlide_HE_WSI/CMU-1-Small-Region.svs', size:18924000, cat:'原始输入数据', sha:'4a27c8f9', desc:'全切片数字病理图像 (2,220×2,967 px)'},
    {name:'openslide_properties.json', path:'CMU1_OpenSlide_HE_WSI/openslide_properties.json', size:6420, cat:'原始输入数据', sha:'8f10b5e2', desc:'物理标尺 (µm/px) 与金字塔层级元数据'}
  ],
  mri: [
    {name:'IXI_T1_3D_volume.nii.gz', path:'IXI_DICOM_Medical_MRI/IXI_T1_3D_volume.nii.gz', size:67108864, cat:'原始输入数据', sha:'2b64e9a1', desc:'三维解剖体积影像 (NIfTI T1-W)'},
    {name:'DICOM_series_001_128.zip', path:'IXI_DICOM_Medical_MRI/DICOM_series_001_128.zip', size:84210000, cat:'原始输入数据', sha:'5e31a7c8', desc:'去标识 DICOM 原始切片序列 (128 层)'},
    {name:'dicom_header_meta.json', path:'IXI_DICOM_Medical_MRI/dicom_header_meta.json', size:14200, cat:'原始输入数据', sha:'0c98d4f3', desc:'体素间距与空间方向矩阵'}
  ],
  rush3d: [
    {name:'RUSH3D_120frames_stack.ome.tif', path:'RUSH3D_LightField/RUSH3D_120frames_stack.ome.tif', size:432010000, cat:'原始输入数据', sha:'7f23a6b1', desc:'120 帧光场原始影像栈 (OME-TIFF)'},
    {name:'PSF_12depths_calib.tif', path:'RUSH3D_LightField/PSF_12depths_calib.tif', size:52480000, cat:'原始输入数据', sha:'1d48c9e5', desc:'12 层点扩散函数 (PSF) 标定文件'},
    {name:'acquisition_ome.xml', path:'RUSH3D_LightField/acquisition_ome.xml', size:28400, cat:'原始输入数据', sha:'9e70b2a4', desc:'XYZCT 五维轴序与采集标尺元数据'}
  ]
};

function getSampleFileManifest(sample) {
  if (typeof EXTENDED_FILE_CATALOG !== 'undefined' && EXTENDED_FILE_CATALOG[sample.platform_id]) {
    return EXTENDED_FILE_CATALOG[sample.platform_id];
  }
  return SAMPLE_FILE_CATALOG[sample.platform_id] || [
    {name:`${sample.name}.h5ad`, path:`${sample.name}/${sample.name}.h5ad`, size:42000000, cat:'原始输入数据', sha:'a1b2c3d4', desc:'标准化组学数据矩阵'}
  ];
}

// Anatomical organ catalog (ordered for balanced STellaris dual-species rendering)
const ANATOMICAL_ORGANS = [
  {id:'脑', en:'Brain'},
  {id:'胸腺与淋巴', en:'Thymus & LN'},
  {id:'肺', en:'Lung'},
  {id:'乳腺', en:'Breast'},
  {id:'肝', en:'Liver'},
  {id:'脾脏', en:'Spleen'},
  {id:'肾脏', en:'Kidney'},
  {id:'结肠', en:'Colon'},
  {id:'外周血', en:'Blood / PBMC'}
];

function getSampleRichMeta(sample) {
  const p = PLAT_BY_ID[sample.platform_id] || OFFICIAL_PLATFORMS[0];
  const tags = sample.tags || {};
  const cohort = tags['队列'] || '';
  const rawOrgan = tags['组织器官'] || '';
  const isMouse = (tags['物种'] || '').includes('小鼠');
  const speciesKey = isMouse ? 'mouse' : 'human';
  const species = isMouse ? '小鼠 (Mus musculus)' : '人 (Homo sapiens)';

  let disease = '正常对照与发育研究';
  if (cohort.includes('结直肠')) disease = '结直肠癌 (CRC)';
  else if (cohort.includes('乳腺')) disease = '乳腺癌 (BRCA)';
  else if (cohort.includes('肺')) disease = '肺癌 (LUAD)';
  else if (cohort.includes('肝')) disease = '肝癌 (LIHC)';
  else if (cohort.includes('肾')) disease = '肾脏疾病 (KIRC)';
  else if (cohort.includes('治疗反应')) disease = '免疫治疗队列 (Immuno)';

  let organ = '外周血';
  if (['spatial_atac','mri','rush3d','scnmt_seq','spatial_atac_rna'].includes(sample.platform_id)) organ = '脑';
  else if (['stereo_seq','macsima','dbit_seq'].includes(sample.platform_id) || rawOrgan.includes('淋巴')) organ = '胸腺与淋巴';
  else if (sample.platform_id === 'geomx_dsp' || rawOrgan.includes('肺')) organ = '肺';
  else if (sample.platform_id === 'mibi_tof' || rawOrgan.includes('乳腺')) organ = '乳腺';
  else if (rawOrgan.includes('肝')) organ = '肝';
  else if (rawOrgan.includes('脾')) organ = '脾脏';
  else if (rawOrgan.includes('肾')) organ = '肾脏';
  else if (rawOrgan.includes('结肠')) organ = '结肠';
  else if (['share_seq','tea_seq','dogma_seq','cite_seq'].includes(sample.platform_id) || rawOrgan.includes('外周血') || rawOrgan.includes('PBMC')) organ = '外周血';

  let prep = '新鲜冷冻切片';
  if (['visium_hd','xenium','ihc','codex','he_wsi','mibi_tof','macsima','geomx_dsp'].includes(sample.platform_id)) prep = 'FFPE 石蜡切片';
  else if (['scrna_seq','scatac_seq','sc_multiome','sc_proteomics','share_seq','tea_seq','dogma_seq','scnmt_seq','cite_seq'].includes(sample.platform_id)) prep = '单细胞悬液 / 细胞核';
  else if (['mri','rush3d'].includes(sample.platform_id)) prep = '三维医学 / 光场影像';
  else if (['bulk_proteomics','sc_metabolomics'].includes(sample.platform_id)) prep = '质谱蛋白 / 代谢提取';

  const govAttr = p.mode === 'managed_only' ? '影像仅纳管' : '全流程质控 (QC)';
  const eqInfo = typeof getPlatformKeyEquipmentInfo === 'function' ? getPlatformKeyEquipmentInfo(sample.platform_id) : {isKey:false, devices:[]};
  const eqAttr = eqInfo.isKey ? '★ 平台关键设备产出' : '外部专用设备 / 公共库';
  const files = getSampleFileManifest(sample);
  const totalBytes = files.reduce((a, f) => a + f.size, 0);

  return {
    disease, organ, species, speciesKey, prep, govAttr, eqInfo, eqAttr,
    attrs: [species, eqAttr, prep, govAttr],
    platform: p.name,
    datatype: p.category,
    omics: p.omics,
    files,
    fileCount: files.length,
    totalBytes
  };
}

function getFilteredTCGASamples(ignoreFacet) {
  return STATE.samples.filter(s => {
    const m = getSampleRichMeta(s);
    if (ignoreFacet !== 'speciesArchive' && TCGA_FILTER.speciesArchive !== 'all' && m.speciesKey !== TCGA_FILTER.speciesArchive) return false;
    if (ignoreFacet !== 'disease' && TCGA_FILTER.disease.size && !TCGA_FILTER.disease.has(m.disease)) return false;
    if (ignoreFacet !== 'attr' && TCGA_FILTER.attr.size && ![...TCGA_FILTER.attr].every(a => m.attrs.includes(a))) return false;
    if (ignoreFacet !== 'organ' && TCGA_FILTER.organ.size && !TCGA_FILTER.organ.has(m.organ)) return false;
    if (ignoreFacet !== 'platform' && TCGA_FILTER.platform.size && !TCGA_FILTER.platform.has(m.platform)) return false;
    if (ignoreFacet !== 'datatype' && TCGA_FILTER.datatype.size && !TCGA_FILTER.datatype.has(m.datatype)) return false;
    return true;
  });
}

function setSpeciesArchive(arch) {
  if (typeof hideCanvasTip === 'function') hideCanvasTip();
  TCGA_FILTER.speciesArchive = arch;
  TCGA_FILTER.showCatalog = null;
  renderHome();
}

function selectSpeciesOrgan(speciesKey, organId) {
  if (typeof hideCanvasTip === 'function') hideCanvasTip();
  const alreadyExact = (TCGA_FILTER.speciesArchive === speciesKey && TCGA_FILTER.organ.size === 1 && TCGA_FILTER.organ.has(organId));
  if (alreadyExact) {
    TCGA_FILTER.organ.clear();
  } else {
    TCGA_FILTER.speciesArchive = speciesKey;
    TCGA_FILTER.organ.clear();
    TCGA_FILTER.organ.add(organId);
  }
  TCGA_FILTER.showCatalog = null;
  renderHome();
}

function toggleTCGAFacet(facetKey, val) {
  if (typeof hideCanvasTip === 'function') hideCanvasTip();
  const set = TCGA_FILTER[facetKey];
  if (!set) return;
  if (set.has(val)) set.delete(val); else set.add(val);
  TCGA_FILTER.showCatalog = null;
  renderHome();
}

function clearTCGAFilters() {
  if (typeof hideCanvasTip === 'function') hideCanvasTip();
  TCGA_FILTER.speciesArchive = 'all';
  TCGA_FILTER.showCatalog = null;
  ['disease','attr','organ','platform','datatype'].forEach(k => TCGA_FILTER[k].clear());
  renderHome();
}

function toggleTCGASection(k) {
  TCGA_FILTER.collapsed[k] = !TCGA_FILTER.collapsed[k];
  renderHome();
}

// Bidirectional hover sync between anatomical organs and dual-axis bar rows
function stHighlightOrgan(speciesKey, organId, on) {
  const escOrg = organId.replace(/"/g, '\\"');
  document.querySelectorAll(`[data-st-sp="${speciesKey}"][data-st-org="${escOrg}"]`).forEach(el => {
    el.classList.toggle('st-hover', !!on);
  });
}

// Compute per-organ stats for a given species pool
function computeSpeciesOrganStats(speciesKey, samples) {
  const stats = {};
  ANATOMICAL_ORGANS.forEach(o => {
    stats[o.id] = { id: o.id, en: o.en, samples: 0, files: 0, bytes: 0, plats: new Set(), diseases: new Set() };
  });
  samples.forEach(s => {
    const m = getSampleRichMeta(s);
    if (m.speciesKey !== speciesKey) return;
    const st = stats[m.organ];
    if (!st) return;
    st.samples++;
    st.files += m.fileCount;
    st.bytes += m.totalBytes;
    st.plats.add(m.platform);
    st.diseases.add(m.disease);
  });
  return stats;
}

function buildOrganTips(speciesKey, stats) {
  const spLabel = speciesKey === 'human' ? 'Human Archive · 人类队列' : 'Mouse Archive · 小鼠队列';
  const tips = {};
  ANATOMICAL_ORGANS.forEach(o => {
    const st = stats[o.id];
    const plats = [...st.plats].join('、') || '暂无归档样本';
    const dis = [...st.diseases].join('、') || '—';
    tips[o.id] = regMetaTip(
      `${o.id} (${o.en}) · ${spLabel}`,
      `${st.samples} 个基准样例 · ${st.files} 份分析文件 (${fmtSize(st.bytes)})`,
      `覆盖平台：${plats}`,
      `关联队列：${dis} · 点击筛选该物种与器官`
    );
  });
  return tips;
}

// Holographic Biophotonic 3D-Style Anatomical Human Atlas (HuBMAP CCF × STOmics × BioMap Aesthetic)
function renderStellarisHumanSVG(stats, tips) {
  const activeSp = TCGA_FILTER.speciesArchive === 'all' || TCGA_FILTER.speciesArchive === 'human';
  const cls = (org) => {
    const sel = TCGA_FILTER.organ.has(org) && activeSp;
    const has = stats[org] && stats[org].samples > 0;
    return `st-organ ${sel ? 'selected' : ''} ${has ? 'populated' : 'empty'}`;
  };
  const ev = (org) => `data-st-sp="human" data-st-org="${org}" data-tip-id="${tips[org]}" onclick="selectSpeciesOrgan('human','${org}')" onmouseenter="stHighlightOrgan('human','${org}',true)" onmouseleave="stHighlightOrgan('human','${org}',false)"`;
  const beacon = (org, cx, cy) => {
    const cnt = stats[org]?.samples || 0;
    if (!cnt) return '';
    return `
      <g class="st-beacon human" pointer-events="none">
        <circle cx="${cx}" cy="${cy}" r="7.5" fill="none" stroke="#FBBF24" stroke-width="1" opacity="0.65" class="st-pulse-ring"/>
        <circle cx="${cx}" cy="${cy}" r="2.8" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1"/>
      </g>`;
  };

  return `
  <svg viewBox="0 0 220 432" class="st-body-svg" role="img" aria-label="人类队列全息解剖器官图谱">
    <defs>
      <filter id="st-glow-human" x="-35%" y="-35%" width="170%" height="170%">
        <feGaussianBlur stdDeviation="3.4" result="blur"/>
        <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0.25  0 0.65 0 0 0.08  0 0 0.1 0 0  0 0 0 1 0" result="colored"/>
        <feMerge><feMergeNode in="colored"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="st-holo-rim-h" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="0" stdDeviation="4.5" flood-color="#F59E0B" flood-opacity="0.34"/>
      </filter>
      <linearGradient id="st-h-shell" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#451A03" stop-opacity="0.58"/>
        <stop offset="45%" stop-color="#1A1210" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#78350F" stop-opacity="0.42"/>
      </linearGradient>
      <linearGradient id="st-h-rim" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FDE68A" stop-opacity="0.92"/>
        <stop offset="50%" stop-color="#F59E0B" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#FB7185" stop-opacity="0.55"/>
      </linearGradient>
      <radialGradient id="st-h-aura" cx="50%" cy="46%" r="52%">
        <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.22"/>
        <stop offset="55%" stop-color="#EA580C" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#060913" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="st-h-pedestal" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.48"/>
        <stop offset="60%" stop-color="#D97706" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#D97706" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="st-org-h-hot" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#FEF3C7"/>
        <stop offset="42%" stop-color="#F59E0B"/>
        <stop offset="100%" stop-color="#9A3412"/>
      </radialGradient>
      <radialGradient id="st-org-h-coral" cx="36%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#FED7AA"/>
        <stop offset="48%" stop-color="#FB923C"/>
        <stop offset="100%" stop-color="#C2410C"/>
      </radialGradient>
      <radialGradient id="st-org-h-rose" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#FDE68A"/>
        <stop offset="50%" stop-color="#F97316"/>
        <stop offset="100%" stop-color="#9F1239"/>
      </radialGradient>
      <linearGradient id="st-scan-h" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FBBF24" stop-opacity="0"/>
        <stop offset="50%" stop-color="#FDE68A" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#FBBF24" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="st-h-body-clip">
        <path d="M101 63 C97 56 94 48 94 37 C94 20 104 10 118 10 C130 10 137 18 138 27 L139 31 L144 39 L139 42 L140 46 L138 48 L139 52 C138 56 133 58 127 57 L125 69 L101 69 Z"/>
        <path d="M101 68 C91 73 75 76 65 83 C57 89 54 102 51 122 L40 192 L29 235 L21 244 L24 247 L31 242 L25 260 L28 262 L34 248 L32 268 L36 269 L40 251 L40 268 L44 268 L46 250 L48 261 L51 259 L50 239 L61 196 L69 146 L73 122 L76 178 C73 202 68 224 68 248 L70 322 L75 404 L98 404 L101 318 L109 264 L113 264 L121 318 L124 404 L147 404 L152 322 L154 248 C154 224 149 202 146 178 L149 122 L153 146 L161 196 L172 239 L171 259 L174 261 L176 250 L178 268 L182 268 L182 251 L186 269 L190 268 L188 248 L194 262 L197 260 L191 242 L198 247 L201 244 L193 235 L182 192 L171 122 C168 102 165 89 157 83 C147 76 131 73 125 68 Z"/>
      </clipPath>
    </defs>

    <!-- Ambient Volumetric Backlight & Precision HUD Reticles -->
    <ellipse cx="111" cy="205" rx="96" ry="185" fill="url(#st-h-aura)"/>
    <g stroke="#F59E0B" stroke-opacity="0.16" stroke-width="0.7" fill="none">
      <line x1="16" y1="36" x2="204" y2="36" stroke-dasharray="2 4"/>
      <line x1="16" y1="138" x2="204" y2="138" stroke-dasharray="2 4"/>
      <line x1="16" y1="238" x2="204" y2="238" stroke-dasharray="2 4"/>
      <line x1="16" y1="336" x2="204" y2="336" stroke-dasharray="2 4"/>
      <path d="M14 20 L14 8 L28 8 M206 20 L206 8 L192 8 M14 398 L14 410 L28 410 M206 398 L206 410 L192 410" stroke-opacity="0.42" stroke-width="1.1"/>
    </g>
    <text x="18" y="24" fill="#FBBF24" fill-opacity="0.58" font-size="8" font-family="ui-monospace,Consolas,monospace">CCF-3D · HS-ATLAS</text>
    <text x="202" y="24" text-anchor="end" fill="#FBBF24" fill-opacity="0.52" font-size="8" font-family="ui-monospace,Consolas,monospace">Z: 0–180cm</text>

    <!-- 3D Isometric Holographic Projection Pedestal -->
    <g class="st-pedestal">
      <ellipse cx="111" cy="408" rx="76" ry="16" fill="url(#st-h-pedestal)"/>
      <ellipse cx="111" cy="408" rx="68" ry="13" fill="none" stroke="#F59E0B" stroke-opacity="0.48" stroke-width="1"/>
      <ellipse cx="111" cy="408" rx="50" ry="9" fill="none" stroke="#FDE68A" stroke-opacity="0.55" stroke-width="0.9" stroke-dasharray="4 3"/>
      <ellipse cx="111" cy="408" rx="28" ry="5" fill="none" stroke="#F59E0B" stroke-opacity="0.35" stroke-width="0.8"/>
    </g>

    <!-- Holographic Translucent Human Body Shell -->
    <g fill="url(#st-h-shell)" stroke="url(#st-h-rim)" stroke-width="1.35" stroke-linejoin="round" filter="url(#st-holo-rim-h)">
      <path d="M101 63 C97 56 94 48 94 37 C94 20 104 10 118 10 C130 10 137 18 138 27 L139 31 L144 39 L139 42 L140 46 L138 48 L139 52 C138 56 133 58 127 57 L125 69 L101 69 Z"/>
      <path d="M101 68 C91 73 75 76 65 83 C57 89 54 102 51 122 L40 192 L29 235 L21 244 L24 247 L31 242 L25 260 L28 262 L34 248 L32 268 L36 269 L40 251 L40 268 L44 268 L46 250 L48 261 L51 259 L50 239 L61 196 L69 146 L73 122 L76 178 C73 202 68 224 68 248 L70 322 L75 404 L98 404 L101 318 L109 264 L113 264 L121 318 L124 404 L147 404 L152 322 L154 248 C154 224 149 202 146 178 L149 122 L153 146 L161 196 L172 239 L171 259 L174 261 L176 250 L178 268 L182 268 L182 251 L186 269 L190 268 L188 248 L194 262 L197 260 L191 242 L198 247 L201 244 L193 235 L182 192 L171 122 C168 102 165 89 157 83 C147 76 131 73 125 68 Z"/>
    </g>

    <!-- Subtle Biophotonic Internal Wireframe (Spine, Vascular Axis, Rib Arcs & Sweeping Scanline) -->
    <g clip-path="url(#st-h-body-clip)" pointer-events="none">
      <g stroke="#FBBF24" stroke-opacity="0.18" stroke-width="0.8" fill="none">
        <line x1="111" y1="68" x2="111" y2="262" stroke-dasharray="3 3"/>
        <path d="M111 86 L62 114 L46 196 M111 86 L160 114 L176 196 M111 236 L88 308 L86 392 M111 236 L134 308 L136 392" stroke-opacity="0.22"/>
        <path d="M80 105 Q111 98 142 105 M76 122 Q111 115 146 122 M76 140 Q111 134 146 140 M79 158 Q111 152 143 158"/>
      </g>
      <rect x="20" y="0" width="184" height="30" fill="url(#st-scan-h)" class="st-scan-beam"/>
    </g>

    <!-- 1. 脑 (Brain - radiant cortical glow) -->
    <g class="${cls('脑')}" ${ev('脑')}>
      <path d="M98 36 C97 23 106 14 119 14 C129 14 135 21 135 30 C135 35 131 39 126 40 C123 44 117 45 112 43 C106 44 99 42 98 36 Z" fill="url(#st-org-h-hot)" stroke="#FDE68A" stroke-width="1.2"/>
      <path d="M105 26 C110 22 119 23 123 28 M109 34 C115 31 122 32 127 36 M102 32 C107 36 113 38 118 36" fill="none" stroke="#FEF9C3" stroke-width="0.9" stroke-opacity="0.82" stroke-linecap="round"/>
      ${beacon('脑', 117, 29)}
    </g>

    <!-- 2. 胸腺与淋巴 (Thymus & Lymph Nodes) -->
    <g class="${cls('胸腺与淋巴')}" ${ev('胸腺与淋巴')}>
      <circle cx="111" cy="83" r="14" fill="transparent"/>
      <path d="M106 76 C108 72 114 72 116 76 L117 91 C114 94 108 94 105 91 Z" fill="url(#st-org-h-coral)" stroke="#FDE68A" stroke-width="1"/>
      <circle cx="99" cy="82" r="2.8" fill="#FBBF24" stroke="#FEF3C7" stroke-width="0.7"/>
      <circle cx="123" cy="82" r="2.8" fill="#FBBF24" stroke="#FEF3C7" stroke-width="0.7"/>
      ${beacon('胸腺与淋巴', 111, 83)}
    </g>

    <!-- 3. 肺 (Lungs - luminous bilateral lobes) -->
    <g class="${cls('肺')}" ${ev('肺')}>
      <path d="M106 95 C95 94 81 105 79 128 C77 146 82 156 93 156 C101 156 107 151 107 142 L107 100 Z" fill="url(#st-org-h-coral)" fill-opacity="0.88" stroke="#FDE68A" stroke-width="1.1"/>
      <path d="M116 95 C127 94 141 105 143 128 C145 146 140 156 129 156 C121 156 115 151 115 142 L115 100 Z" fill="url(#st-org-h-coral)" fill-opacity="0.88" stroke="#FDE68A" stroke-width="1.1"/>
      <path d="M111 86 L111 108 M111 104 L97 116 M111 104 L125 116" fill="none" stroke="#FEF3C7" stroke-width="1" stroke-opacity="0.8" stroke-linecap="round"/>
      ${beacon('肺', 93, 127)}
    </g>

    <!-- 4. 乳腺 (Breast / Mammary contour - shifted slightly lateral/inferior from right lung) -->
    <g class="${cls('乳腺')}" ${ev('乳腺')}>
      <circle cx="139" cy="144" r="15" fill="transparent"/>
      <path d="M128 124 C140 123 151 132 151 145 C151 156 142 162 132 160 C125 158 122 150 123 140 C124 132 125 126 128 124 Z" fill="url(#st-org-h-rose)" fill-opacity="0.92" stroke="#FDE68A" stroke-width="1.2"/>
      <circle cx="140" cy="144" r="3" fill="#FEF3C7" fill-opacity="0.9"/>
      ${beacon('乳腺', 140, 144)}
    </g>

    <!-- 5. 肝 (Liver - luminous amber-crimson focal lobe) -->
    <g class="${cls('肝')}" ${ev('肝')}>
      <path d="M79 166 C79 157 95 156 113 160 C121 162 124 167 120 172 C110 177 100 184 87 192 C80 195 77 183 79 166 Z" fill="url(#st-org-h-rose)" stroke="#FDE68A" stroke-width="1.2"/>
      ${beacon('肝', 98, 173)}
    </g>

    <!-- 6. 脾脏 (Spleen) -->
    <g class="${cls('脾脏')}" ${ev('脾脏')}>
      <circle cx="135" cy="176" r="14" fill="transparent"/>
      <ellipse cx="135" cy="176" rx="8.5" ry="12" transform="rotate(14 135 176)" fill="url(#st-org-h-coral)" stroke="#FDE68A" stroke-width="1.05"/>
      ${beacon('脾脏', 135, 176)}
    </g>

    <!-- 7. 肾脏 (Kidneys) -->
    <g class="${cls('肾脏')}" ${ev('肾脏')}>
      <path d="M93 189 C86 189 83 197 85 205 C87 212 94 213 98 207 C100 203 98 199 96 198 C98 195 98 189 93 189 Z" fill="url(#st-org-h-hot)" stroke="#FDE68A" stroke-width="1.05"/>
      <path d="M129 189 C136 189 139 197 137 205 C135 212 128 213 124 207 C122 203 124 199 126 198 C124 195 124 189 129 189 Z" fill="url(#st-org-h-hot)" stroke="#FDE68A" stroke-width="1.05"/>
      ${beacon('肾脏', 129, 200)}
    </g>

    <!-- 8. 结肠 (Colon) -->
    <g class="${cls('结肠')}" ${ev('结肠')}>
      <path d="M87 246 C82 244 81 232 83 220 C84 212 90 210 99 212 C109 214 119 214 129 211 C137 209 142 215 141 226 C140 238 139 248 129 251 C121 253 117 254 116 264 L108 264 C108 251 115 245 126 242 C130 241 131 234 131 225 C131 221 127 220 119 222 C110 224 101 223 94 221 C92 221 91 227 91 236 C91 242 92 246 87 246 Z" fill="url(#st-org-h-hot)" stroke="#FDE68A" stroke-width="1.15"/>
      <path d="M94 228 C101 226 121 227 126 232 C128 237 99 238 97 242 C95 245 117 246 120 248" fill="none" stroke="#FEF3C7" stroke-opacity="0.72" stroke-width="1.15" stroke-linecap="round"/>
      ${beacon('结肠', 111, 232)}
    </g>

    <!-- 9. 外周血 / 骨髓循环 (Blood / PBMC - glowing vascular & marrow beacons) -->
    <g class="${cls('外周血')}" ${ev('外周血')}>
      <path d="M82 281 C78 277 81 271 87 272 C91 273 93 277 91 283 L97 356 C100 361 98 367 93 367 C89 367 87 364 86 366 C81 367 79 361 82 355 L80 289 C78 286 79 283 82 281 Z" fill="url(#st-org-h-rose)" stroke="#FDE68A" stroke-width="1.1"/>
      <ellipse cx="136" cy="316" rx="9.5" ry="34" transform="rotate(-4 136 316)" fill="url(#st-org-h-coral)" fill-opacity="0.72" stroke="#FDE68A" stroke-width="1"/>
      <ellipse cx="49" cy="196" rx="4.5" ry="11" transform="rotate(10 49 196)" fill="#FBBF24" stroke="#FEF3C7" stroke-width="0.9"/>
      ${beacon('外周血', 88, 318)}
    </g>
  </svg>`;
}

// Holographic Biophotonic 3D-Style Dorsal Mouse Atlas (MOSTA × STOmicsDB Electric Cyan Aesthetic)
function renderStellarisMouseSVG(stats, tips) {
  const activeSp = TCGA_FILTER.speciesArchive === 'all' || TCGA_FILTER.speciesArchive === 'mouse';
  const cls = (org) => {
    const sel = TCGA_FILTER.organ.has(org) && activeSp;
    const has = stats[org] && stats[org].samples > 0;
    return `st-organ ${sel ? 'selected' : ''} ${has ? 'populated' : 'empty'}`;
  };
  const ev = (org) => `data-st-sp="mouse" data-st-org="${org}" data-tip-id="${tips[org]}" onclick="selectSpeciesOrgan('mouse','${org}')" onmouseenter="stHighlightOrgan('mouse','${org}',true)" onmouseleave="stHighlightOrgan('mouse','${org}',false)"`;
  const beacon = (org, cx, cy) => {
    const cnt = stats[org]?.samples || 0;
    if (!cnt) return '';
    return `
      <g class="st-beacon mouse" pointer-events="none">
        <circle cx="${cx}" cy="${cy}" r="7.5" fill="none" stroke="#38BDF8" stroke-width="1" opacity="0.72" class="st-pulse-ring"/>
        <circle cx="${cx}" cy="${cy}" r="2.8" fill="#E0F2FE" stroke="#38BDF8" stroke-width="1"/>
      </g>`;
  };

  return `
  <svg viewBox="0 0 230 432" class="st-body-svg" role="img" aria-label="小鼠队列全息解剖器官图谱">
    <defs>
      <filter id="st-glow-mouse" x="-35%" y="-35%" width="170%" height="170%">
        <feGaussianBlur stdDeviation="3.6" result="blur"/>
        <feColorMatrix in="blur" type="matrix" values="0.08 0 0 0 0  0 0.72 0 0 0.14  0 0 1 0 0.25  0 0 0 1 0" result="colored"/>
        <feMerge><feMergeNode in="colored"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="st-holo-rim-m" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="0" stdDeviation="4.8" flood-color="#38BDF8" flood-opacity="0.36"/>
      </filter>
      <linearGradient id="st-m-shell" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0C2444" stop-opacity="0.62"/>
        <stop offset="48%" stop-color="#0A1324" stop-opacity="0.76"/>
        <stop offset="100%" stop-color="#164E63" stop-opacity="0.45"/>
      </linearGradient>
      <linearGradient id="st-m-rim" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#BAE6FD" stop-opacity="0.94"/>
        <stop offset="50%" stop-color="#38BDF8" stop-opacity="0.78"/>
        <stop offset="100%" stop-color="#2DD4BF" stop-opacity="0.62"/>
      </linearGradient>
      <radialGradient id="st-m-aura" cx="50%" cy="46%" r="52%">
        <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.22"/>
        <stop offset="55%" stop-color="#2563EB" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#060913" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="st-m-pedestal" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.48"/>
        <stop offset="60%" stop-color="#0284C7" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#0284C7" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="st-org-m-cyan" cx="38%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#E0F2FE"/>
        <stop offset="42%" stop-color="#38BDF8"/>
        <stop offset="100%" stop-color="#1D4ED8"/>
      </radialGradient>
      <radialGradient id="st-org-m-teal" cx="38%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#CCFBF1"/>
        <stop offset="45%" stop-color="#2DD4BF"/>
        <stop offset="100%" stop-color="#0F766E"/>
      </radialGradient>
      <radialGradient id="st-org-m-indigo" cx="38%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#BAE6FD"/>
        <stop offset="48%" stop-color="#3B82F6"/>
        <stop offset="100%" stop-color="#312E81"/>
      </radialGradient>
      <linearGradient id="st-scan-m" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0"/>
        <stop offset="50%" stop-color="#BAE6FD" stop-opacity="0.58"/>
        <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="st-m-body-clip">
        <path d="M112 16 C105 21 97 34 92 48 C87 56 84 66 85 78 L77 92 L62 76 L58 63 L55 64 L57 74 L51 64 L49 66 L54 78 L47 71 L46 74 L53 84 L55 96 L68 112 C64 134 62 166 57 202 C51 242 46 274 53 305 C56 318 62 329 53 340 L37 352 L28 354 L29 357 L39 357 L32 362 L35 365 L45 360 L43 367 L47 367 L55 357 C69 348 79 339 94 338 L112 340 L130 338 C145 339 155 348 169 357 L177 367 L181 367 L179 360 L189 365 L192 362 L185 357 L195 357 L196 354 L187 352 L171 340 C162 329 168 318 171 305 C178 274 173 242 167 202 C162 166 160 134 156 112 L169 96 L171 84 L178 74 L177 71 L170 78 L175 66 L173 64 L167 74 L169 64 L166 63 L162 76 L147 92 L139 78 C140 66 137 56 132 48 C127 34 119 21 112 16 Z"/>
      </clipPath>
    </defs>

    <!-- Ambient Volumetric Backlight & Precision HUD Reticles -->
    <ellipse cx="114" cy="205" rx="98" ry="185" fill="url(#st-m-aura)"/>
    <g stroke="#38BDF8" stroke-opacity="0.16" stroke-width="0.7" fill="none">
      <line x1="16" y1="36" x2="214" y2="36" stroke-dasharray="2 4"/>
      <line x1="16" y1="138" x2="214" y2="138" stroke-dasharray="2 4"/>
      <line x1="16" y1="238" x2="214" y2="238" stroke-dasharray="2 4"/>
      <line x1="16" y1="336" x2="214" y2="336" stroke-dasharray="2 4"/>
      <path d="M14 20 L14 8 L28 8 M216 20 L216 8 L202 8 M14 398 L14 410 L28 410 M216 398 L216 410 L202 410" stroke-opacity="0.44" stroke-width="1.1"/>
    </g>
    <text x="18" y="24" fill="#38BDF8" fill-opacity="0.62" font-size="8" font-family="ui-monospace,Consolas,monospace">MOSTA-3D · MM-ATLAS</text>
    <text x="212" y="24" text-anchor="end" fill="#2DD4BF" fill-opacity="0.58" font-size="8" font-family="ui-monospace,Consolas,monospace">E16.5–ADULT</text>

    <!-- 3D Isometric Holographic Projection Pedestal -->
    <g class="st-pedestal">
      <ellipse cx="114" cy="408" rx="80" ry="16" fill="url(#st-m-pedestal)"/>
      <ellipse cx="114" cy="408" rx="70" ry="13" fill="none" stroke="#38BDF8" stroke-opacity="0.5" stroke-width="1"/>
      <ellipse cx="114" cy="408" rx="52" ry="9" fill="none" stroke="#2DD4BF" stroke-opacity="0.55" stroke-width="0.9" stroke-dasharray="4 3"/>
      <ellipse cx="114" cy="408" rx="30" ry="5" fill="none" stroke="#38BDF8" stroke-opacity="0.35" stroke-width="0.8"/>
    </g>

    <!-- Biophotonic Neon Mouse Whiskers -->
    <g stroke="#7DD3FC" stroke-width="1" stroke-linecap="round" opacity="0.7">
      <line x1="99" y1="24" x2="62" y2="11"/><line x1="97" y1="28" x2="56" y2="21"/>
      <line x1="96" y1="32" x2="58" y2="33"/><line x1="97" y1="36" x2="66" y2="44"/>
      <line x1="125" y1="24" x2="162" y2="11"/><line x1="127" y1="28" x2="168" y2="21"/>
      <line x1="128" y1="32" x2="166" y2="33"/><line x1="127" y1="36" x2="158" y2="44"/>
    </g>

    <!-- Sweeping Holographic Mouse Tail -->
    <path d="M111 334 C112 365 130 390 158 390 C180 390 198 377 218 361 C200 379 182 396 156 396 C124 396 103 372 103 334 Z" fill="url(#st-m-shell)" stroke="url(#st-m-rim)" stroke-width="1.15" filter="url(#st-holo-rim-m)"/>

    <!-- Dorsal-View Holographic Laboratory Mouse Body Shell -->
    <path d="M112 16 C105 21 97 34 92 48 C87 56 84 66 85 78 L77 92 L62 76 L58 63 L55 64 L57 74 L51 64 L49 66 L54 78 L47 71 L46 74 L53 84 L55 96 L68 112 C64 134 62 166 57 202 C51 242 46 274 53 305 C56 318 62 329 53 340 L37 352 L28 354 L29 357 L39 357 L32 362 L35 365 L45 360 L43 367 L47 367 L55 357 C69 348 79 339 94 338 L112 340 L130 338 C145 339 155 348 169 357 L177 367 L181 367 L179 360 L189 365 L192 362 L185 357 L195 357 L196 354 L187 352 L171 340 C162 329 168 318 171 305 C178 274 173 242 167 202 C162 166 160 134 156 112 L169 96 L171 84 L178 74 L177 71 L170 78 L175 66 L173 64 L167 74 L169 64 L166 63 L162 76 L147 92 L139 78 C140 66 137 56 132 48 C127 34 119 21 112 16 Z"
      fill="url(#st-m-shell)" stroke="url(#st-m-rim)" stroke-width="1.35" stroke-linejoin="round" filter="url(#st-holo-rim-m)"/>

    <!-- Internal Biophotonic Dorsal Neural & Vascular Mesh + Sweeping Scan Beam -->
    <g clip-path="url(#st-m-body-clip)" pointer-events="none">
      <g stroke="#38BDF8" stroke-opacity="0.2" stroke-width="0.8" fill="none">
        <line x1="112" y1="40" x2="112" y2="338" stroke-dasharray="3 3"/>
        <path d="M72 135 Q112 126 152 135 M66 175 Q112 166 158 175 M62 215 Q112 206 162 215 M62 255 Q112 246 162 255"/>
        <path d="M112 104 L68 124 M112 104 L156 124 M112 280 L76 320 M112 280 L148 320" stroke-opacity="0.24"/>
      </g>
      <rect x="24" y="0" width="180" height="30" fill="url(#st-scan-m)" class="st-scan-beam delay"/>
    </g>

    <!-- Glowing Nose Sensor Dot -->
    <ellipse cx="112" cy="18" rx="3" ry="2.2" fill="#7DD3FC"/>

    <!-- 1. 脑 (Mouse Brain) -->
    <g class="${cls('脑')}" ${ev('脑')}>
      <ellipse cx="109" cy="34" rx="3.2" ry="6" fill="url(#st-org-m-cyan)" stroke="#BAE6FD" stroke-width="0.9"/>
      <ellipse cx="115" cy="34" rx="3.2" ry="6" fill="url(#st-org-m-cyan)" stroke="#BAE6FD" stroke-width="0.9"/>
      <path d="M112 40 C102 40 94 49 95 61 C96 71 103 77 112 75 C121 77 128 71 129 61 C130 49 122 40 112 40 Z" fill="url(#st-org-m-cyan)" stroke="#BAE6FD" stroke-width="1.2"/>
      <line x1="112" y1="41" x2="112" y2="74" stroke="#E0F2FE" stroke-width="0.95" opacity="0.8"/>
      <path d="M101 74 C105 83 119 83 123 74 C118 76 106 76 101 74 Z" fill="url(#st-org-m-teal)" stroke="#BAE6FD" stroke-width="1"/>
      ${beacon('脑', 112, 57)}
    </g>

    <!-- 2. 胸腺与淋巴 (Mouse Thymus & Cervical Lymph) -->
    <g class="${cls('胸腺与淋巴')}" ${ev('胸腺与淋巴')}>
      <path d="M104 94 C106 88 118 88 120 94 C121 101 117 107 112 106 C107 107 103 101 104 94 Z" fill="url(#st-org-m-teal)" stroke="#CCFBF1" stroke-width="1.1"/>
      <circle cx="96" cy="96" r="2.8" fill="#38BDF8" stroke="#E0F2FE" stroke-width="0.75"/>
      <circle cx="128" cy="96" r="2.8" fill="#38BDF8" stroke="#E0F2FE" stroke-width="0.75"/>
      ${beacon('胸腺与淋巴', 112, 97)}
    </g>

    <!-- 3. 肺 (Mouse Lungs) -->
    <g class="${cls('肺')}" ${ev('肺')}>
      <path d="M109 112 C96 112 87 125 87 143 C87 154 94 159 104 156 L109 148 Z" fill="url(#st-org-m-indigo)" fill-opacity="0.78" stroke="#7DD3FC" stroke-width="1"/>
      <path d="M115 112 C128 112 137 125 137 143 C137 154 130 159 120 156 L115 148 Z" fill="url(#st-org-m-indigo)" fill-opacity="0.78" stroke="#7DD3FC" stroke-width="1"/>
      <path d="M112 136 C106 138 105 149 109 157 C112 162 117 161 119 155 C121 148 118 138 112 136 Z" fill="#38BDF8" stroke="#E0F2FE" stroke-width="0.9"/>
      ${beacon('肺', 98, 136)}
    </g>

    <!-- 4. 乳腺 (Mammary fat pad nodes) -->
    <g class="${cls('乳腺')}" ${ev('乳腺')}>
      <ellipse cx="77" cy="144" rx="5.5" ry="9" fill="#38BDF8" fill-opacity="0.52" stroke="#7DD3FC" stroke-width="0.9"/>
      <ellipse cx="147" cy="144" rx="5.5" ry="9" fill="#38BDF8" fill-opacity="0.52" stroke="#7DD3FC" stroke-width="0.9"/>
      ${beacon('乳腺', 147, 144)}
    </g>

    <!-- 5. 肝 (Mouse Liver) -->
    <g class="${cls('肝')}" ${ev('肝')}>
      <path d="M74 176 C74 166 95 164 114 168 C122 170 124 177 117 183 C106 189 96 198 81 203 C72 205 71 190 74 176 Z" fill="url(#st-org-m-indigo)" stroke="#7DD3FC" stroke-width="1.1"/>
      ${beacon('肝', 96, 182)}
    </g>

    <!-- 6. 脾脏 (Mouse Spleen) -->
    <g class="${cls('脾脏')}" ${ev('脾脏')}>
      <path d="M134 178 C142 176 149 188 147 205 C146 214 139 216 135 208 C132 199 129 183 134 178 Z" fill="url(#st-org-m-teal)" stroke="#CCFBF1" stroke-width="1.2"/>
      ${beacon('脾脏', 140, 196)}
    </g>

    <!-- 7. 肾脏 (Mouse Kidneys) -->
    <g class="${cls('肾脏')}" ${ev('肾脏')}>
      <path d="M84 214 C75 214 71 224 74 235 C77 244 86 245 91 237 C93 231 90 227 88 226 C91 222 90 214 84 214 Z" fill="url(#st-org-m-cyan)" stroke="#BAE6FD" stroke-width="1.2"/>
      <path d="M140 214 C149 214 153 224 150 235 C147 244 138 245 133 237 C131 231 134 227 136 226 C133 222 134 214 140 214 Z" fill="url(#st-org-m-cyan)" stroke="#BAE6FD" stroke-width="1.2"/>
      ${beacon('肾脏', 82, 228)}
    </g>

    <!-- 8. 结肠 (Mouse Intestine / Colon) -->
    <g class="${cls('结肠')}" ${ev('结肠')}>
      <path d="M85 256 C85 248 96 248 98 256 C100 264 108 264 110 256 C112 248 122 248 124 256 C126 264 136 264 138 256 L138 274 C138 282 128 284 122 276 C118 270 108 270 104 277 C98 284 85 282 85 273 Z" fill="url(#st-org-m-indigo)" fill-opacity="0.82" stroke="#7DD3FC" stroke-width="1.1"/>
      <path d="M92 260 C96 268 104 268 109 260 C114 268 124 268 130 260" fill="none" stroke="#E0F2FE" stroke-width="1" stroke-opacity="0.72" stroke-linecap="round"/>
      <path d="M98 282 C104 294 112 304 112 320" fill="none" stroke="#38BDF8" stroke-width="4" stroke-opacity="0.7" stroke-linecap="round"/>
      ${beacon('结肠', 112, 266)}
    </g>

    <!-- 9. 外周血 / 后肢骨髓 -->
    <g class="${cls('外周血')}" ${ev('外周血')}>
      <ellipse cx="151" cy="312" rx="11" ry="22" transform="rotate(18 151 312)" fill="url(#st-org-m-teal)" fill-opacity="0.82" stroke="#CCFBF1" stroke-width="1.1"/>
      <ellipse cx="73" cy="312" rx="9" ry="19" transform="rotate(-18 73 312)" fill="url(#st-org-m-cyan)" fill-opacity="0.72" stroke="#BAE6FD" stroke-width="1"/>
      ${beacon('外周血', 151, 312)}
    </g>
  </svg>`;
}

// Luminous Biophotonic Dual-Axis Grouped Horizontal Bar Chart (Top Axis: Samples, Bottom Axis: Files or MB)
function renderStellarisDualBarSVG(speciesKey, stats, tips) {
  const isHuman = speciesKey === 'human';
  const metric = TCGA_FILTER.bodyMetric; // 'files' | 'size'
  const gidTop = `st-grad-top-${speciesKey}`;
  const gidBot = `st-grad-bot-${speciesKey}`;
  const cGlow = isHuman ? '#FDE68A' : '#7DD3FC';
  const cAccent = isHuman ? '#F59E0B' : '#38BDF8';

  const rows = ANATOMICAL_ORGANS
    .map(o => stats[o.id])
    .sort((a, b) => {
      if (b.samples !== a.samples) return b.samples - a.samples;
      if (b.files !== a.files) return b.files - a.files;
      return b.bytes - a.bytes;
    });

  const maxSamplesRaw = Math.max(1, ...rows.map(r => r.samples));
  const maxSamples = Math.max(isHuman ? 4 : 4, maxSamplesRaw);
  const topSteps = 4;
  const topMax = Math.ceil(maxSamples / 4) * 4;

  const botVals = rows.map(r => metric === 'size' ? +(r.bytes / 1048576).toFixed(1) : r.files);
  const maxBotRaw = Math.max(1, ...botVals);
  const botSteps = 4;
  const botMax = metric === 'size'
    ? Math.max(400, Math.ceil(maxBotRaw / 400) * 400)
    : Math.max(8, Math.ceil(maxBotRaw / 8) * 8);

  const W = 364, H = 432;
  const x0 = 86, x1 = 284, plotW = x1 - x0;
  const yTop = 46, yBot = 382, plotH = yBot - yTop;
  const rowH = plotH / rows.length;

  const activeSp = TCGA_FILTER.speciesArchive === 'all' || TCGA_FILTER.speciesArchive === speciesKey;

  let gridHtml = '';
  for (let i = 0; i <= topSteps; i++) {
    const val = Math.round((topMax / topSteps) * i);
    const gx = x0 + (val / topMax) * plotW;
    gridHtml += `<line x1="${gx.toFixed(1)}" y1="${yTop}" x2="${gx.toFixed(1)}" y2="${yBot}" stroke="${i===0?'#475569':'rgba(148,163,184,0.16)'}" stroke-width="${i===0?1.2:0.9}" ${i>0?'stroke-dasharray="2 3"':''}/>`;
    gridHtml += `<line x1="${gx.toFixed(1)}" y1="${yTop - 4}" x2="${gx.toFixed(1)}" y2="${yTop}" stroke="#64748B" stroke-width="1"/>`;
    gridHtml += `<text x="${gx.toFixed(1)}" y="${yTop - 8}" text-anchor="middle" fill="#94A3B8" font-size="10" font-family="ui-monospace,Consolas,monospace">${val}</text>`;
  }

  let botAxisHtml = '';
  for (let i = 0; i <= botSteps; i++) {
    const val = Math.round((botMax / botSteps) * i);
    const gx = x0 + (val / botMax) * plotW;
    botAxisHtml += `<line x1="${gx.toFixed(1)}" y1="${yBot}" x2="${gx.toFixed(1)}" y2="${yBot + 4}" stroke="#64748B" stroke-width="1"/>`;
    botAxisHtml += `<text x="${gx.toFixed(1)}" y="${yBot + 16}" text-anchor="middle" fill="#94A3B8" font-size="10" font-family="ui-monospace,Consolas,monospace">${val}</text>`;
  }

  const rowsHtml = rows.map((r, idx) => {
    const cy = yTop + idx * rowH + rowH / 2;
    const bVal = botVals[idx];
    const wTop = r.samples > 0 ? Math.max(6, (r.samples / topMax) * plotW) : 0;
    const wBot = bVal > 0 ? Math.max(6, (bVal / botMax) * plotW) : 0;
    const isSel = TCGA_FILTER.organ.has(r.id) && activeSp;
    const zeroCls = r.samples === 0 ? 'empty' : '';
    return `
      <g class="st-bar-row ${isSel ? 'selected' : ''} ${zeroCls}"
         data-st-sp="${speciesKey}" data-st-org="${r.id}" data-tip-id="${tips[r.id]}"
         onclick="selectSpeciesOrgan('${speciesKey}','${r.id}')"
         onmouseenter="stHighlightOrgan('${speciesKey}','${r.id}',true)"
         onmouseleave="stHighlightOrgan('${speciesKey}','${r.id}',false)">
        <rect x="0" y="${(yTop + idx * rowH + 2).toFixed(1)}" width="${W}" height="${(rowH - 4).toFixed(1)}" rx="6" class="st-row-bg" fill="transparent"/>
        <!-- Subtle Track Backgrounds -->
        <rect x="${x0}" y="${(cy - 9.5).toFixed(1)}" width="${plotW}" height="8" rx="4" fill="rgba(255,255,255,0.035)"/>
        <rect x="${x0}" y="${(cy + 1.5).toFixed(1)}" width="${plotW}" height="8" rx="4" fill="rgba(255,255,255,0.035)"/>
        <text x="${x0 - 9}" y="${(cy + 3.5).toFixed(1)}" text-anchor="end" class="st-row-lbl" fill="${r.samples > 0 ? '#E2E8F0' : '#73859E'}" font-size="11.5" font-weight="${isSel ? '700' : '500'}">${r.id}</text>
        ${wTop > 0 ? `<rect x="${x0}" y="${(cy - 9.5).toFixed(1)}" width="${wTop.toFixed(1)}" height="8" rx="4" fill="url(#${gidTop})" class="st-b-top"/><circle cx="${(x0 + wTop - 2.5).toFixed(1)}" cy="${(cy - 5.5).toFixed(1)}" r="2" fill="#FFFBEB" opacity="0.85"/>` : ''}
        ${wBot > 0 ? `<rect x="${x0}" y="${(cy + 1.5).toFixed(1)}" width="${wBot.toFixed(1)}" height="8" rx="4" fill="url(#${gidBot})" class="st-b-bot"/><circle cx="${(x0 + wBot - 2.5).toFixed(1)}" cy="${(cy + 5.5).toFixed(1)}" r="2" fill="#FFFFFF" opacity="0.9"/>` : ''}
        ${r.samples > 0 ? `<text x="${(x0 + Math.max(wTop, wBot) + 7).toFixed(1)}" y="${(cy + 3.5).toFixed(1)}" fill="${isSel ? cGlow : '#CBD5E1'}" font-size="10" font-family="ui-monospace,Consolas,monospace" font-weight="600" class="st-row-val">${r.samples}/${metric === 'size' ? Math.round(bVal) + 'M' : r.files}</text>` : ''}
      </g>
    `;
  }).join('');

  return `
  <svg viewBox="0 0 ${W} ${H}" class="st-bar-svg" role="img" aria-label="${isHuman ? '人类队列' : '小鼠队列'}各器官双轴统计图">
    <defs>
      <linearGradient id="${gidTop}" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${isHuman ? '#9A3412' : '#1E3A8A'}"/>
        <stop offset="100%" stop-color="${isHuman ? '#EA580C' : '#2563EB'}"/>
      </linearGradient>
      <linearGradient id="${gidBot}" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${isHuman ? '#D97706' : '#0284C7'}"/>
        <stop offset="65%" stop-color="${isHuman ? '#F59E0B' : '#38BDF8'}"/>
        <stop offset="100%" stop-color="${isHuman ? '#FDE047' : '#2DD4BF'}"/>
      </linearGradient>
    </defs>
    <text x="${((x0 + x1) / 2).toFixed(1)}" y="16" text-anchor="middle" fill="${cAccent}" font-size="11" font-weight="650" letter-spacing="0.03em">SAMPLES · 样本数</text>
    ${gridHtml}
    <line x1="${x0}" y1="${yTop}" x2="${x1}" y2="${yTop}" stroke="rgba(148,163,184,0.28)" stroke-width="0.9"/>
    <line x1="${x0}" y1="${yBot}" x2="${x1}" y2="${yBot}" stroke="rgba(148,163,184,0.28)" stroke-width="0.9"/>
    ${rowsHtml}
    ${botAxisHtml}
    <text x="${((x0 + x1) / 2).toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="${cGlow}" font-size="11" font-weight="650" letter-spacing="0.03em">${metric === 'size' ? 'STORAGE · 数据容量 (MB)' : 'FILES · 标准化文件数'}</text>
  </svg>`;
}

// Ambient HiDPI Spatial-Omics Tissue Constellation Canvas behind the Dual-Species Holographic Stage
function initStellarisBackdropCanvas() {
  const cv = document.getElementById('st-bg-canvas');
  if (!cv) return;
  const parent = cv.parentElement;
  if (!parent) return;
  const W = Math.max(600, parent.clientWidth || 1200);
  const H = Math.max(420, parent.clientHeight || 520);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  cv.style.width = '100%';
  cv.style.height = '100%';
  if (!window._stBgResizeBound) {
    window._stBgResizeBound = true;
    let tmr = null;
    window.addEventListener('resize', () => {
      clearTimeout(tmr);
      tmr = setTimeout(() => { if (STATE.page === 'home') initStellarisBackdropCanvas(); }, 180);
    });
  }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Deterministic seeded spatial-spot constellation (warm amber left, electric cyan/teal right)
  let seed = 20261208;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const pts = [];
  for (let i = 0; i < 68; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    const isLeft = x < W * 0.5;
    pts.push({
      x, y,
      r: 1.1 + rnd() * 2.1,
      col: isLeft ? (rnd() > 0.35 ? '245,158,11' : '251,146,60') : (rnd() > 0.35 ? '56,189,248' : '45,212,191'),
      a: 0.16 + rnd() * 0.38
    });
  }
  ctx.clearRect(0, 0, W, H);
  // Subtle spatial-graph k-NN edges
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
      const d = Math.hypot(dx, dy);
      if (d < 108) {
        const op = (1 - d / 108) * 0.14;
        ctx.strokeStyle = `rgba(${pts[i].col},${op.toFixed(3)})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[j].x, pts[j].y);
        ctx.stroke();
      }
    }
  }
  // Glowing tissue spot nodes
  pts.forEach(p => {
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.2);
    g.addColorStop(0, `rgba(${p.col},${(p.a * 0.95).toFixed(3)})`);
    g.addColorStop(1, `rgba(${p.col},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(${p.col},${Math.min(0.95, p.a + 0.35).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
}

// Main STellaris-Style Multi-Omics Dataset Browser Home Portal Renderer
function renderHome() {
  const filtered = getFilteredTCGASamples(null);
  // For the dual-species anatomical archives, apply all non-species/non-organ filters so the user always sees cross-organ context cleanly
  const archivePool = STATE.samples.filter(s => {
    const m = getSampleRichMeta(s);
    if (TCGA_FILTER.disease.size && !TCGA_FILTER.disease.has(m.disease)) return false;
    if (TCGA_FILTER.attr.size && ![...TCGA_FILTER.attr].every(a => m.attrs.includes(a))) return false;
    if (TCGA_FILTER.platform.size && !TCGA_FILTER.platform.has(m.platform)) return false;
    if (TCGA_FILTER.datatype.size && !TCGA_FILTER.datatype.has(m.datatype)) return false;
    return true;
  });

  const humanSamplesAll = archivePool.filter(s => getSampleRichMeta(s).speciesKey === 'human');
  const mouseSamplesAll = archivePool.filter(s => getSampleRichMeta(s).speciesKey === 'mouse');

  const humanStats = computeSpeciesOrganStats('human', archivePool);
  const mouseStats = computeSpeciesOrganStats('mouse', archivePool);
  const humanTips = buildOrganTips('human', humanStats);
  const mouseTips = buildOrganTips('mouse', mouseStats);

  const allTotalFiles = filtered.reduce((a, s) => a + getSampleRichMeta(s).fileCount, 0);
  const allTotalBytes = filtered.reduce((a, s) => a + getSampleRichMeta(s).totalBytes, 0);
  const grandTotalFiles = STATE.samples.reduce((a, s) => a + getSampleRichMeta(s).fileCount, 0);
  const grandTotalBytes = STATE.samples.reduce((a, s) => a + getSampleRichMeta(s).totalBytes, 0);
  const uniqDiseases = new Set(filtered.map(s => getSampleRichMeta(s).disease)).size;
  const uniqOrgans = new Set(filtered.map(s => getSampleRichMeta(s).organ)).size;
  const uniqPlats = new Set(filtered.map(s => s.platform_id)).size;

  // Build 5-level facet counts for the integrated below-the-fold TCGA filter strip
  const buildCounts = (facetKey, extractFn) => {
    const pool = getFilteredTCGASamples(facetKey);
    const map = new Map();
    STATE.samples.forEach(s => {
      extractFn(getSampleRichMeta(s)).forEach(v => { if (!map.has(v)) map.set(v, 0); });
    });
    pool.forEach(s => {
      extractFn(getSampleRichMeta(s)).forEach(v => map.set(v, (map.get(v) || 0) + 1));
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  };

  const facetDefs = [
    {key:'disease', title:'疾病 / 队列', items: buildCounts('disease', m => [m.disease])},
    {key:'attr', title:'样本属性', items: buildCounts('attr', m => m.attrs)},
    {key:'organ', title:'组织器官', items: buildCounts('organ', m => [m.organ])},
    {key:'platform', title:'技术平台', items: buildCounts('platform', m => [m.platform])},
    {key:'datatype', title:'数据类型', items: buildCounts('datatype', m => [m.datatype])}
  ];

  const activeChips = [];
  if (TCGA_FILTER.speciesArchive !== 'all') {
    activeChips.push({
      key: 'speciesArchive',
      title: '物种归档',
      val: TCGA_FILTER.speciesArchive === 'human' ? 'Human Archive (人类)' : 'Mouse Archive (小鼠)'
    });
  }
  facetDefs.forEach(fd => {
    TCGA_FILTER[fd.key].forEach(v => activeChips.push({key: fd.key, title: fd.title, val: v}));
  });

  const metricLabel = TCGA_FILTER.bodyMetric === 'size' ? '数据量 (MB)' : '文件数 (File)';

  const keyEqCount = STATE.samples.filter(s => getSampleRichMeta(s).eqInfo?.isKey).length;
  const keyEqActive = TCGA_FILTER.attr.has('★ 平台关键设备产出');
  const hasAnyFilter = activeChips.length > 0;
  const showCatalog = TCGA_FILTER.showCatalog === null ? hasAnyFilter : !!TCGA_FILTER.showCatalog;

  // Executive Category Breakdown (Unified 4 Categories: 空间多组学 / 单细胞多组学 / Bulk组学 / 影像数据)
  const catOrder = [
    {cat:'空间多组学', col:'#38bdf8', sub:'空转 · 空蛋 · 空表观 · 空代谢'},
    {cat:'单细胞多组学', col:'#2dd4bf', sub:'scRNA · ATAC · Multiome · CITE'},
    {cat:'影像数据', col:'#fbbf24', sub:'H&E WSI · uMR 9.4T · RUSH3D'},
    {cat:'Bulk组学', col:'#fb923c', sub:'DIA-NN / LC-MS 质谱蛋白'}
  ];
  const catCards = catOrder.map(co => {
    const sCnt = STATE.samples.filter(s => getSampleRichMeta(s).datatype === co.cat).length;
    const pCnt = OFFICIAL_PLATFORMS.filter(p => p.category === co.cat).length;
    return {...co, sCnt, pCnt, pct: Math.round((sCnt / Math.max(1, STATE.samples.length)) * 100)};
  });

  $('#page-root').innerHTML = `
    <div class="st-home-wrap">
      <!-- 1. Concise Executive Hero Header -->
      <header class="st-hero" style="margin-bottom:14px">
        <div class="st-hero-top">
          <div>
            <div class="st-eyebrow"><span class="st-live-dot"></span>SPATIAL MULTI-OMICS PLATFORM · MULTI-MODAL BENCHMARK ARCHIVE</div>
            <h1 class="st-hero-title">时空多组学数据门户总览 <span class="st-hero-en">Executive &amp; Platform Overview</span></h1>
          </div>
          <div class="st-hero-actions">
            <button type="button" class="st-btn-ghost btn-ico" onclick="STATE.govTab='samples';goPage('governance')"><span>数据治理工作台</span></button>
            <button type="button" class="st-btn-primary btn-ico" onclick="openImport()">${SVG_ICO.upload}<span>导入数据</span></button>
          </div>
        </div>
        <p class="st-hero-desc" style="margin-bottom:10px">
          汇聚人类（<em>Homo sapiens</em>）与小鼠（<em>Mus musculus</em>）多器官时空多组学公开基准样例、主流测序与成像设备格式适配及全流程质控分析资产。点击解剖器官或条形图即可实时交叉筛选队列。
        </p>
      </header>

      <!-- 2. Leadership Executive KPI Strip (Above-the-Fold: What Leaders & Platform Experts Care Most About) -->
      <div class="st-kpi-strip" style="margin-bottom:12px">
        <div class="st-kpi accent-amber"><span class="sk-lbl">公开基准样例数</span><strong class="sk-val">${filtered.length} <small>/ ${STATE.samples.length} 套</small></strong><small>人 ${humanSamplesAll.length} 套 · 小鼠 ${mouseSamplesAll.length} 套</small></div>
        <div class="st-kpi accent-blue"><span class="sk-lbl">覆盖技术平台种类</span><strong class="sk-val">${uniqPlats} <small>/ ${OFFICIAL_PLATFORMS.length} 项</small></strong><small>${OFFICIAL_PLATFORMS.filter(x=>x.mode!=='managed_only').length} 全流程 QC · ${OFFICIAL_PLATFORMS.filter(x=>x.mode==='managed_only').length} 影像纳管</small></div>
        <div class="st-kpi accent-teal is-clickable ${keyEqActive ? 'active' : ''}" onclick="toggleTCGAFacet('attr','★ 平台关键设备产出')" title="点击一键筛选主流设备格式兼容样例"><span class="sk-lbl">★ 主流设备格式兼容样例 ${keyEqActive ? '✓' : '▾'}</span><strong class="sk-val">${keyEqCount} <small>套 (${Math.round(keyEqCount/Math.max(1,STATE.samples.length)*100)}%)</small></strong><small>DNBSEQ · Cyclone · 9.4T · RUSH3D</small></div>
        <div class="st-kpi"><span class="sk-lbl">覆盖器官与队列</span><strong class="sk-val">${uniqOrgans} <small>器官</small> · ${uniqDiseases} <small>队列</small></strong><small>肿瘤病理与正常发育全覆盖</small></div>
        <div class="st-kpi"><span class="sk-lbl">标准化文件与容量</span><strong class="sk-val">${allTotalFiles} <small>份</small></strong><small>总数据量 ${fmtSize(allTotalBytes)}</small></div>
      </div>

      <!-- 3. Holographic Dual-Species Biophotonic Archive Stage -->
      <section class="st-archives-stage">
        <canvas id="st-bg-canvas" class="st-bg-canvas" aria-hidden="true"></canvas>

        <!-- LEFT: Human Archive (Solar Amber / Biophotonic Gold) -->
        <div class="st-archive-col human-card ${TCGA_FILTER.speciesArchive === 'mouse' ? 'dimmed' : ''}">
          <div class="st-arch-head">
            <div class="st-arch-title">
              <span class="st-species-dot human"></span>
              Human Archive
              <span class="st-arch-sub">Homo sapiens</span>
              <span class="st-arch-badge human">${humanSamplesAll.length} 样本</span>
            </div>
            <div class="st-arch-legend">
              <span><i style="background:linear-gradient(90deg,#9A3412,#EA580C)"></i>样本数 (Sample)</span>
              <span><i style="background:linear-gradient(90deg,#D97706,#FDE047)"></i>${metricLabel}</span>
            </div>
          </div>
          <div class="st-arch-grid">
            <div class="st-anatomy-box">${renderStellarisHumanSVG(humanStats, humanTips)}</div>
            <div class="st-chart-box">${renderStellarisDualBarSVG('human', humanStats, humanTips)}</div>
          </div>
        </div>

        <!-- RIGHT: Mouse Archive (Electric Cyan / MOSTA Bioluminescent Blue) -->
        <div class="st-archive-col mouse-card ${TCGA_FILTER.speciesArchive === 'human' ? 'dimmed' : ''}">
          <div class="st-arch-head">
            <div class="st-arch-title">
              <span class="st-species-dot mouse"></span>
              Mouse Archive
              <span class="st-arch-sub">Mus musculus</span>
              <span class="st-arch-badge mouse">${mouseSamplesAll.length} 样本</span>
            </div>
            <div class="st-arch-legend">
              <span><i style="background:linear-gradient(90deg,#1E3A8A,#2563EB)"></i>样本数 (Sample)</span>
              <span><i style="background:linear-gradient(90deg,#0284C7,#2DD4BF)"></i>${metricLabel}</span>
            </div>
          </div>
          <div class="st-arch-grid">
            <div class="st-anatomy-box">${renderStellarisMouseSVG(mouseStats, mouseTips)}</div>
            <div class="st-chart-box">${renderStellarisDualBarSVG('mouse', mouseStats, mouseTips)}</div>
          </div>
        </div>
      </section>

      <!-- 4. Centered Archive Switcher & Metric Toggle -->
      <div class="st-switcher-row" style="margin:16px 0 14px">
        <div class="st-switcher-pills" role="group" aria-label="物种归档切换">
          <button type="button" class="st-arch-btn ${TCGA_FILTER.speciesArchive === 'all' ? 'active' : ''}" onclick="setSpeciesArchive('all')">All <small>(${archivePool.length})</small></button>
          <button type="button" class="st-arch-btn ${TCGA_FILTER.speciesArchive === 'human' ? 'active' : ''}" onclick="setSpeciesArchive('human')">Human Archive <small>(${humanSamplesAll.length})</small></button>
          <button type="button" class="st-arch-btn ${TCGA_FILTER.speciesArchive === 'mouse' ? 'active' : ''}" onclick="setSpeciesArchive('mouse')">Mouse Archive <small>(${mouseSamplesAll.length})</small></button>
        </div>
        <div class="st-metric-toggle" title="切换底部 X 轴统计口径">
          <button type="button" class="${TCGA_FILTER.bodyMetric === 'files' ? 'active' : ''}" onclick="TCGA_FILTER.bodyMetric='files';renderHome()">按文件数</button>
          <button type="button" class="${TCGA_FILTER.bodyMetric === 'size' ? 'active' : ''}" onclick="TCGA_FILTER.bodyMetric='size';renderHome()">按数据量 (MB)</button>
        </div>
      </div>

      <!-- 5. Unified 6-Category Sample Composition Breakdown (Leadership View: 各类别收了多少数量与平台) -->
      <div class="st-exec-breakdown">
        ${catCards.map(cc => {
          const isOn = TCGA_FILTER.datatype.has(cc.cat);
          return `<div class="st-eb-card ${isOn ? 'active' : ''}" onclick="toggleTCGAFacet('datatype','${cc.cat}')">
            <div class="st-eb-top"><span>${cc.cat}</span><span class="mono" style="font-size:10.5px;color:${cc.col}">${cc.pCnt} 平台</span></div>
            <div class="st-eb-cnt">${cc.sCnt} <small style="font-size:11px;font-weight:500;color:#94a3b8">套样本 (${cc.pct}%)</small></div>
            <div class="st-eb-sub">${cc.sub}</div>
            <div class="st-eb-bar"><i style="width:${Math.max(8, cc.pct)}%;background:${cc.col}"></i></div>
          </div>`;
        }).join('')}
      </div>

      <!-- 6. Active Filter Chips (shown whenever any filter is active) -->
      ${hasAnyFilter ? `
      <div class="st-active-bar">
        <span class="st-ab-lbl">当前筛选条件：</span>
        ${activeChips.map(c => `<span class="st-chip">${esc(c.title)}：<strong>${esc(c.val)}</strong> <button type="button" onclick="${c.key === 'speciesArchive' ? "setSpeciesArchive('all')" : `toggleTCGAFacet('${c.key}','${esc(c.val)}')`}">×</button></span>`).join('')}
        <button type="button" class="st-reset-btn" onclick="clearTCGAFilters()">↺ 重置全部筛选</button>
      </div>` : ''}

      <!-- 7. Clean Executive Action Bar to Expand Full Sample Catalog / 5-Dim Facet Drawer on Demand -->
      <div class="st-facet-drawer">
        <div class="st-facet-bar-head">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <strong>样本目录与多维筛选</strong>
            <span class="st-dim-hint">当前命中 ${filtered.length} / ${STATE.samples.length} 套样本</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <button type="button" class="st-btn-ghost sm" onclick="TCGA_FILTER.showFacets=!TCGA_FILTER.showFacets;renderHome()">${TCGA_FILTER.showFacets ? '收起 5 维筛选 ▴' : '展开 5 维筛选 ▾'}</button>
            <button type="button" class="st-btn-ghost sm" onclick="TCGA_FILTER.showCatalog=${!showCatalog};renderHome()">${showCatalog ? '收起样本明细 ▴' : `展开样本明细 (${filtered.length}) ▾`}</button>
          </div>
        </div>
        ${TCGA_FILTER.showFacets ? `
        <div class="st-facet-cols">
          ${facetDefs.map(fd => {
            const maxC = Math.max(1, ...fd.items.map(x => x[1]));
            return `
            <div class="st-facet-col">
              <div class="st-fc-title">${fd.title}</div>
              <div class="st-fc-list">
                ${fd.items.map(([val, cnt]) => {
                  const checked = TCGA_FILTER[fd.key].has(val);
                  const pct = Math.round((cnt / maxC) * 100);
                  return `<label class="st-fc-item ${checked ? 'checked' : ''} ${cnt === 0 ? 'zero' : ''}">
                    <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleTCGAFacet('${fd.key}','${esc(val)}')">
                    <span class="st-fc-name" title="${esc(val)}">${esc(val)}</span>
                    <span class="st-fc-cnt">${cnt}</span>
                    <span class="st-fc-bar"><i style="width:${pct}%"></i></span>
                  </label>`;
                }).join('')}
              </div>
            </div>`;
          }).join('')}
        </div>` : ''}
      </div>

      <!-- 8. On-Demand Filtered Sample & Platform Catalog -->
      ${showCatalog ? `
      <div class="st-catalog-card">
        <div class="st-cat-head">
          <h3>匹配基准样例与技术平台目录 <span class="st-cat-cnt">(${filtered.length} / ${STATE.samples.length})</span></h3>
          <div class="st-metric-toggle">
            <button type="button" class="${TCGA_FILTER.viewMode === 'samples' ? 'active' : ''}" onclick="TCGA_FILTER.viewMode='samples';renderHome()">样本列表视图</button>
            <button type="button" class="${TCGA_FILTER.viewMode === 'platforms' ? 'active' : ''}" onclick="TCGA_FILTER.viewMode='platforms';renderHome()">平台卡片视图</button>
          </div>
        </div>
        ${filtered.length === 0 ? `<div class="st-empty">当前筛选组合暂无匹配样本 · <button type="button" class="st-mini-link" onclick="clearTCGAFilters()">重置全部筛选</button></div>` : (
          TCGA_FILTER.viewMode === 'samples' ? `
          <div class="st-table-wrap">
            <table class="st-table">
              <thead><tr><th>样本名称</th><th>物种 / 器官 / 疾病</th><th>技术平台 / 数据类型</th><th>文件与容量</th><th>业务标签</th><th>操作</th></tr></thead>
              <tbody>
                ${filtered.map(s => {
                  const p = PLAT_BY_ID[s.platform_id];
                  const m = getSampleRichMeta(s);
                  const spBadge = m.speciesKey === 'human'
                    ? `<span class="st-sp-tag human">Human</span>`
                    : `<span class="st-sp-tag mouse">Mouse</span>`;
                  return `<tr>
                    <td>
                      <a href="javascript:void(0)" class="st-sample-link" title="点击查看样本详情档案" onclick="openSampleDetail('${s.id}')">${esc(s.name)} <span class="snl-arr">↗</span></a>
                      <div class="st-sub-cell">${s.id} · ${p.code} ${m.eqInfo?.isKey ? `<span class="eq-key-badge dark">★ ${esc(m.eqInfo.devices[0]?.model.split('（')[0] || '关键设备')}</span>` : ''}</div>
                    </td>
                    <td>
                      <div style="display:flex;align-items:center;gap:6px">${spBadge}<strong>${esc(m.organ)}</strong></div>
                      <div class="st-sub-cell">${esc(m.disease)}</div>
                    </td>
                    <td>
                      <strong>${esc(p.name)}</strong>
                      <div class="st-sub-cell">${esc(p.category)} · ${esc(p.vendor)}</div>
                    </td>
                    <td class="num-tab">
                      <strong>${m.fileCount} 文件</strong>
                      <div class="st-sub-cell">${fmtSize(m.totalBytes)}</div>
                    </td>
                    <td class="st-chips-cell">${tagChips(s.tags)}</td>
                    <td style="white-space:nowrap">
                      ${typeof isSpatialProteomicsPlat === 'function' && isSpatialProteomicsPlat(p.id)
                        ? `<button type="button" class="st-act-btn ctrl" onclick="openOfficialReport('${s.id}','imgqc')">图像 QC</button>` : ''}
                      ${typeof getPairedCounterpartForSample === 'function' && getPairedCounterpartForSample(s.id)
                        ? `<button type="button" class="st-act-btn pair" onclick="openHESTPairingModal('${s.id}')">HE配对</button>` : ''}
                      ${typeof isGovernedSTSample === 'function' && isGovernedSTSample(s.id)
                        ? `<button type="button" class="st-act-btn sim" onclick="launchVirtualCellForSample('${s.id}')">虚拟扰动</button>` : ''}
                      ${p.mode === 'managed_only'
                        ? `<button type="button" class="st-act-btn" onclick="openOfficialReport('${s.id}','qc')">纳管</button>`
                        : `<button type="button" class="st-act-btn" onclick="openOfficialReport('${s.id}','qc')">质控</button><button type="button" class="st-act-btn" onclick="openOfficialReport('${s.id}','analysis')">下游</button>`}
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>` : `
          <div class="st-plat-grid">
            ${filtered.map(s => {
              const p = PLAT_BY_ID[s.platform_id];
              const m = getSampleRichMeta(s);
              return `<div class="st-plat-card" onclick="openSampleDetail('${s.id}')">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                  <span class="st-sp-tag ${m.speciesKey}">${m.speciesKey === 'human' ? 'Human' : 'Mouse'} · ${esc(m.organ)}</span>
                  <span class="st-mode-tag ${p.mode === 'managed_only' ? 'muted' : ''}">${p.mode === 'managed_only' ? '仅纳管' : esc(p.category)}</span>
                </div>
                <div class="st-pc-name">${esc(p.name)}</div>
                <div class="st-pc-sub">${esc(m.disease)} · ${m.fileCount} 文件 (${fmtSize(m.totalBytes)})</div>
                <div class="st-pc-metric">${esc(s.dataTag)}</div>
                <div class="st-pc-actions">
                  ${typeof isSpatialProteomicsPlat === 'function' && isSpatialProteomicsPlat(p.id)
                    ? `<button type="button" class="st-act-btn ctrl" onclick="event.stopPropagation();openOfficialReport('${s.id}','imgqc')">图像 QC</button>` : ''}
                  ${typeof getPairedCounterpartForSample === 'function' && getPairedCounterpartForSample(s.id)
                    ? `<button type="button" class="st-act-btn pair" onclick="event.stopPropagation();openHESTPairingModal('${s.id}')">HE配对</button>` : ''}
                  ${p.mode === 'managed_only'
                    ? `<button type="button" class="st-act-btn" onclick="event.stopPropagation();openOfficialReport('${s.id}','qc')">纳管</button>`
                    : `<button type="button" class="st-act-btn" onclick="event.stopPropagation();openOfficialReport('${s.id}','qc')">质控</button><button type="button" class="st-act-btn" onclick="event.stopPropagation();openOfficialReport('${s.id}','analysis')">下游</button>`}
                </div>
              </div>`;
            }).join('')}
          </div>`
        )}
      </div>` : ''}
    </div>
  `;
  requestAnimationFrame(initStellarisBackdropCanvas);
}
