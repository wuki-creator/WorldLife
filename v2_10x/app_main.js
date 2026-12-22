// Main Application Shell — Clinical Bioinformatics UI + BioMap 3-Step Data Import + 21-Platform Real-Data Workbench
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const SVG_ICO = {
  upload: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  download: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  sliders: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
  play: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
  folder: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
  file: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>',
  tag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
  plus: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  info: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  chevron: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
  book: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  repo: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>'
};

function notify(msg) {
  const el = $('#toast');
  el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(window._tt);
  window._tt = setTimeout(() => el.classList.add('hidden'), 2800);
}
function modal(title, sub, body, foot, sizeCls = '') {
  $('#overlay').innerHTML = `<div class="modalcover" onclick="if(event.target===this)closeModal()"><div class="modal ${sizeCls}" role="dialog" aria-modal="true"><div class="modalhead"><div><h2>${title}</h2>${sub ? `<p style="margin:3px 0 0;font-size:12px" class="muted">${sub}</p>` : ''}</div><button class="close" onclick="closeModal()" aria-label="关闭">×</button></div><div class="modalbody">${body}</div><div class="modalfoot">${foot}</div></div></div>`;
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  const reviewingChannel=!!$('#sx-review');
  if (typeof closeTagCombo === 'function') closeTagCombo();
  const sft = document.getElementById('score-formula-tip'); if (sft) sft.style.display = 'none';
  $('#overlay').innerHTML = '';
  document.body.style.overflow = '';
  if (!reviewingChannel && STATE.page === 'simulation' && typeof renderSimulation === 'function') renderSimulation();
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('#storagecover')) { $('#storagecover').remove(); return; }
    closeModal();
  }
});
function fmtSize(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n > 1024 ? (n / 1024).toFixed(1) + ' KB' : n + ' B'; }
function downloadCSV(filename, rows) {
  const csv = '\uFEFF' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8;'}));
  a.download = filename; a.click(); URL.revokeObjectURL(a.href);
}

const STATE = {
  page: 'home',
  homeCatFilter: '全部',
  govTab: 'samples',
  predTab: 'cross',
  simTab: 'perturb',
  selectedTagType: 1,
  tagPage: 1, tagFilter: '全部', tagQuery: '', valQuery: '', valState: '全部',
  sampleQuery: '', sampleFilters: {}, sampleCatFilter: '全部',
  seq: 300,
  simCoords: {x: 7, y: 7, x2: 12, y2: 5},
  simGene: 'COL1A1', simPerturbCell: '肿瘤上皮细胞', simTargetCell: 'CD8+ 细胞毒性 T 细胞', simExprLevel: 0.0,
  organGene: 'COL1A1', organAngle: 0.45,
  realTissueGrid: null,
  types: [
    ['物种','species',false,['人（Homo sapiens）','小鼠（Mus musculus）','猪','玉米']],
    ['队列','cohort',false,[]],
    ['患者','patient',false,['PAT-001','PAT-002','PAT-003','PAT-004','PAT-005']],
    ['组织器官','tissue',false,['结肠','胸腺 / 脑','肺','乳腺','肾脏','脾脏','肝','膀胱','外周血 PBMC','淋巴结']],
    ['性别','sex',false,['男性','女性','未知','不适用']],
    ['人群／品系','strain',true,['C57BL/6J','BALB/c','临床队列']],
    ['处理分组','treatment',true,['对照组','PD-1 免疫治疗组','化疗联合组']],
    ['取样时间点','timepoint',true,['基线','24 h','48 h','治疗后 4 周']]
  ].map(a => ({name:a[0],id:a[1],custom:a[2],enabled:true,description:'',values:a[3].map((n,j)=>({name:n,id:a[1].toUpperCase()+'-'+String(j+1).padStart(3,'0'),desc:'',on:true}))})),
  samples: [
    {id:'SMP-001',name:'CRC_FFPE_VisiumHD_CytAssist',platform_id:'visium_hd',tags:{患者:'PAT-001',组织器官:'结肠',队列:'结直肠癌队列',物种:'人（Homo sapiens）'},dataTag:'2/8/16 µm 分箱 · 37 项空间测序指标'},
    {id:'SMP-002',name:'MOSTA_Thymus_StereoSeq',platform_id:'stereo_seq',tags:{组织器官:'胸腺 / 脑',队列:'小鼠肺发育队列',物种:'小鼠（Mus musculus）'},dataTag:'Bin10–200 多尺度矩阵 · 空间域聚类'},
    {id:'SMP-003',name:'Lung12_CosMx_960Gene_GSM9301207',platform_id:'cosmx_smi',tags:{患者:'PAT-001',组织器官:'肺',队列:'肺癌发现队列',物种:'人（Homo sapiens）'},dataTag:'960-Gene 肺原型 · 20/40/80 µm 分箱'},
    {id:'SMP-004',name:'Breast_Xenium_313Gene_v4',platform_id:'xenium',tags:{患者:'PAT-002',组织器官:'乳腺',队列:'乳腺癌队列',物种:'人（Homo sapiens）'},dataTag:'690,322 细胞 · Phred Q20 原位解码'},
    {id:'SMP-005',name:'Kidney_SlideSeqV2_Puck191109',platform_id:'slide_seq',tags:{患者:'PAT-003',组织器官:'肾脏',队列:'肾脏疾病队列',物种:'人（Homo sapiens）'},dataTag:'Puck_191109 微珠阵列 · 20/40/80 µm'},
    {id:'SMP-006',name:'Breast_IHC_ER_Zenodo21487212',platform_id:'ihc',tags:{患者:'PAT-002',组织器官:'乳腺',队列:'乳腺癌队列',物种:'人（Homo sapiens）'},dataTag:'ER 明场免疫组化 · 50/100/200 µm'},
    {id:'SMP-007',name:'Breast_IMC_Hyperion_Patient2',platform_id:'mic_imc',tags:{患者:'PAT-002',组织器官:'乳腺',队列:'乳腺癌队列',物种:'人（Homo sapiens）'},dataTag:'多通道质谱成像 · 20/40/80 µm'},
    {id:'SMP-008',name:'CRC_CODEX_Schurch_reg001A',platform_id:'codex',tags:{患者:'PAT-003',组织器官:'结肠',队列:'结直肠癌队列',物种:'人（Homo sapiens）'},dataTag:'58 通道蛋白微环境 · 50/100/200 µm'},
    {id:'SMP-009',name:'MouseBrain_SpatialATAC_GSM6619659',platform_id:'spatial_atac',tags:{组织器官:'胸腺 / 脑',队列:'试点研究队列',物种:'小鼠（Mus musculus）'},dataTag:'固相染色质片段 · TSS 富集与分箱'},
    {id:'SMP-010',name:'MouseSpleen_SpatialCITE_GSE213264',platform_id:'spatial_cite',tags:{组织器官:'脾脏',队列:'健康对照队列',物种:'小鼠（Mus musculus）'},dataTag:'1,303 共同像素 · RNA+ADT 48×48'},
    {id:'SMP-011',name:'Liver_COMET_seqIF_Zenodo21713660',platform_id:'comet',tags:{患者:'PAT-004',组织器官:'肝',队列:'肝癌队列',物种:'人（Homo sapiens）'},dataTag:'seqIF 多轮荧光定量 · 50/100/200 µm'},
    {id:'SMP-012',name:'MouseKidney_MALDI_MSI_1560646',platform_id:'maldi_msi',tags:{组织器官:'肾脏',队列:'试点研究队列',物种:'小鼠（Mus musculus）'},dataTag:'1,488 有效像素 · TIC=8,643 质谱成像'},
    {id:'SMP-013',name:'PBMC_3k_10x_scRNA',platform_id:'scrna_seq',tags:{患者:'PAT-001',组织器官:'外周血 PBMC',队列:'肺癌发现队列',物种:'人（Homo sapiens）'},dataTag:'2,700 → 2,526 细胞 · Cell Ranger 8.0 QC'},
    {id:'SMP-014',name:'PBMC_500_NextGEM_scATAC',platform_id:'scatac_seq',tags:{患者:'PAT-001',组织器官:'外周血 PBMC',队列:'肺癌发现队列',物种:'人（Homo sapiens）'},dataTag:'NextGEM Fragments · Signac FRiP/TSS'},
    {id:'SMP-015',name:'PBMC_10k_Multiome_ARC',platform_id:'sc_multiome',tags:{患者:'PAT-005',组织器官:'外周血 PBMC',队列:'治疗反应队列',物种:'人（Homo sapiens）'},dataTag:'11,898 → 10,116 双模核 · ARC WNN'},
    {id:'SMP-016',name:'SCoPE2_Macrophage_scProteomics',platform_id:'sc_proteomics',tags:{组织器官:'外周血 PBMC',队列:'健康对照队列',物种:'人（Homo sapiens）'},dataTag:'62 TMT 通道 · 4,652 肽段 · SCoPE2/scp'},
    {id:'SMP-017',name:'MTBLS11091_DIMS_scMetabolomics',platform_id:'sc_metabolomics',tags:{组织器官:'肺',队列:'肺癌验证队列',物种:'人（Homo sapiens）'},dataTag:'373 MAF 特征 · DI-MS / mQACC QC'},
    {id:'SMP-018',name:'UbiLength_Bulk_MS_Proteomics',platform_id:'bulk_proteomics',tags:{患者:'PAT-004',组织器官:'肝',队列:'肝癌队列',物种:'人（Homo sapiens）'},dataTag:'3,006 → 1,898 蛋白组 · DIA-NN LFQ QC'},
    {id:'SMP-019',name:'CMU1_OpenSlide_HE_WSI',platform_id:'he_wsi',tags:{患者:'PAT-002',组织器官:'乳腺',队列:'乳腺癌队列',物种:'人（Homo sapiens）'},dataTag:'2,220×2,967 px · 与 Xenium 同标签配对'},
    {id:'SMP-020',name:'IXI_DICOM_Medical_MRI',platform_id:'mri',tags:{患者:'PAT-005',组织器官:'胸腺 / 脑',队列:'健康对照队列',物种:'人（Homo sapiens）'},dataTag:'DICOM 三维体素 · 仅纳管'},
    {id:'SMP-021',name:'RUSH3D_120Frames_LightField',platform_id:'rush3d',tags:{组织器官:'胸腺 / 脑',队列:'小鼠肺发育队列',物种:'小鼠（Mus musculus）'},dataTag:'120 帧 + 12 PSF · 仅纳管'},
    ...(typeof EXTENDED_NEW_SAMPLES !== 'undefined' ? EXTENDED_NEW_SAMPLES : []),
    {id:'SMP-035',name:'CRC_PAT001_HE_WSI_20x',platform_id:'he_wsi',tags:{患者:'PAT-001',组织器官:'结肠',队列:'结直肠癌队列',物种:'人（Homo sapiens）'},dataTag:'24,576×20,480 px (0.25 µm/px) · 与 Visium HD 同标签配对'}
  ].map(s => {
    const p = PLAT_BY_ID[s.platform_id];
    return {...s, category: p.category, dataType: p.omics, platform: p.name, vendor: p.vendor, status: p.mode === 'managed_only' ? '已纳管' : '治理完成'};
  }),
  raw: [
    {id:'IMP-000',name:'CRC_PAT001_HE_WSI_20x',category:'影像数据',omics:'H&E',platform:'H&E 数字病理',platform_id:'he_wsi',tags:{患者:'PAT-001',组织器官:'结肠',队列:'结直肠癌队列'},files:[{name:'CRC_PAT001_HE_20x.svs',path:'/共享数据/影像数据/CRC_PAT001/CRC_PAT001_HE_20x.svs',size:318*1048576,source:'网络存储文件'}],time:'2026-12-05 09:15:00',status:'治理完成'},
    {id:'IMP-001',name:'CRC_001_VisiumHD',category:'空间多组学',omics:'空间转录组',platform:'Visium HD',platform_id:'visium_hd',tags:{患者:'PAT-001',组织器官:'结肠',队列:'结直肠癌队列'},files:[{name:'filtered_feature_bc_matrix.h5',path:'/共享数据/空间多组学/CRC_001/outs/filtered_feature_bc_matrix.h5',size:228*1048576,source:'网络存储文件'},{name:'tissue_positions.parquet',path:'/共享数据/空间多组学/CRC_001/outs/spatial/tissue_positions.parquet',size:3.3*1048576,source:'网络存储文件'},{name:'metrics_summary.csv',path:'/共享数据/空间多组学/CRC_001/outs/metrics_summary.csv',size:4820,source:'网络存储文件'}],time:'2026-12-05 10:20:00',status:'治理完成'},
    {id:'IMP-002',name:'MOSTA_Thymus_StereoSeq_Raw',category:'空间多组学',omics:'空间转录组',platform:'Stereo-seq',platform_id:'stereo_seq',tags:{组织器官:'胸腺 / 脑',队列:'小鼠肺发育队列',物种:'小鼠（Mus musculus）'},files:[{name:'SS200000135TL_D1.tissue.gef',path:'/共享数据/DNBSEQ-T20x2/MOSTA_Thymus/SS200000135TL_D1.tissue.gef',size:312.5*1048576,source:'DNBSEQ-T20×2 直出'},{name:'ssDNA_regist.tif',path:'/共享数据/DNBSEQ-T20x2/MOSTA_Thymus/ssDNA_regist.tif',size:145.0*1048576,source:'DNBSEQ-T20×2 直出'}],time:'2026-12-05 11:05:00',status:'治理完成'},
    {id:'IMP-003',name:'GSE213264_SpatialCITE',category:'空间多组学',omics:'空间CITE-seq',platform:'空间 CITE-seq / Stereo-CITE',platform_id:'spatial_cite',tags:{组织器官:'脾脏',队列:'健康对照队列'},files:[{name:'cite-rna.tsv.gz',path:'/共享数据/DNBSEQ-T7RS/GSE213264_SpatialCITE/cite-rna.tsv.gz',size:2415598,source:'DNBSEQ-T7RS 直出'},{name:'cite-protein.tsv.gz',path:'/共享数据/DNBSEQ-T7RS/GSE213264_SpatialCITE/cite-protein.tsv.gz',size:148844,source:'DNBSEQ-T7RS 直出'}],time:'2026-12-05 11:30:00',status:'治理完成'},
    {id:'IMP-004',name:'CRC_CODEX_Schurch_58ch_QPTIFF',category:'空间多组学',omics:'空间蛋白组',platform:'CODEX / PhenoCycler',platform_id:'codex',tags:{患者:'PAT-003',组织器官:'结肠',队列:'结直肠癌队列'},files:[{name:'CRC_Schurch_reg001A_raw_58ch.qptiff',path:'/共享数据/空间蛋白原始图像/CODEX/CRC_Schurch_reg001A_raw_58ch.qptiff',size:684.2*1048576,source:'本地原始荧光图'},{name:'channel_markers_58plex.csv',path:'/共享数据/空间蛋白原始图像/CODEX/channel_markers_58plex.csv',size:6420,source:'本地原始荧光图'}],time:'2026-12-05 13:10:00',status:'治理完成'},
    {id:'IMP-005',name:'Breast_Hyperion_IMC_38ch_MCD',category:'空间多组学',omics:'空间蛋白组',platform:'MIC (IMC / Hyperion)',platform_id:'mic_imc',tags:{患者:'PAT-002',组织器官:'乳腺',队列:'乳腺癌队列'},files:[{name:'Breast_Hyperion_Patient2_38ch.mcd',path:'/共享数据/空间蛋白原始图像/IMC/Breast_Hyperion_Patient2_38ch.mcd',size:412.6*1048576,source:'Hyperion 原始下机'}],time:'2026-12-05 14:25:00',status:'治理完成'},
    {id:'IMP-006',name:'Liver_COMET_12cycle_seqIF_OME',category:'空间多组学',omics:'空间蛋白组',platform:'COMET 循环免疫荧光',platform_id:'comet',tags:{患者:'PAT-004',组织器官:'肝',队列:'肝癌队列'},files:[{name:'Liver_COMET_12cycle_seqIF.ome.tif',path:'/共享数据/空间蛋白原始图像/COMET/Liver_COMET_12cycle_seqIF.ome.tif',size:795.0*1048576,source:'COMET 原始图像'}],time:'2026-12-05 15:40:00',status:'治理完成'},
    {id:'IMP-008',name:'PBMC_10k_Multiome_ARC_T7RS',category:'单细胞多组学',omics:'单细胞RNA＋ATAC',platform:'单细胞 Multiome (RNA+ATAC)',platform_id:'sc_multiome',tags:{患者:'PAT-005',组织器官:'外周血 PBMC',队列:'治疗反应队列'},files:[{name:'filtered_feature_bc_matrix.h5',path:'/共享数据/DNBSEQ-T7RS/PBMC_Multiome/filtered_feature_bc_matrix.h5',size:154.2*1048576,source:'DNBSEQ-T7RS 直出'},{name:'atac_fragments.tsv.gz',path:'/共享数据/DNBSEQ-T7RS/PBMC_Multiome/atac_fragments.tsv.gz',size:298.4*1048576,source:'DNBSEQ-T7RS 直出'}],time:'2026-12-05 17:35:00',status:'治理完成'},
    {id:'IMP-009',name:'GBM_SpatialATAC_RNA_GSE290547',category:'空间多组学',omics:'空间表观 + 空间转录双模态',platform:'空间 ATAC + RNA',platform_id:'spatial_atac_rna',tags:{患者:'PAT-005',组织器官:'胸腺 / 脑',队列:'试点研究队列'},files:[{name:'GSE290547_GBM_spatial_atac.bed.gz',path:'/共享数据/DNBSEQ-T20x2/Spatial_ATAC_RNA/GSE290547_GBM_spatial_atac.bed.gz',size:225.4*1048576,source:'DNBSEQ-T20×2 直出'},{name:'GSE290547_GBM_spatial_rna.mtx.gz',path:'/共享数据/DNBSEQ-T20x2/Spatial_ATAC_RNA/GSE290547_GBM_spatial_rna.mtx.gz',size:74.6*1048576,source:'DNBSEQ-T20×2 直出'}],time:'2026-12-06 08:20:00',status:'治理完成'},
    {id:'IMP-011',name:'Brain_uMR_9_4T_DICOM_Batch',category:'影像数据',omics:'MRI',platform:'MRI / 医学影像',platform_id:'mri',tags:{患者:'PAT-005',组织器官:'胸腺 / 脑',队列:'健康对照队列'},files:[{name:'IXI_uMR94T_T2W_3D.dcm.tar.gz',path:'/共享数据/联影uMR9.4T/IXI_Brain/IXI_uMR94T_T2W_3D.dcm.tar.gz',size:264.8*1048576,source:'联影 uMR 9.4T 直出'}],time:'2026-12-06 08:55:00',status:'治理完成'},
    {id:'IMP-012',name:'MouseBrain_RUSH3D_120Frames',category:'影像数据',omics:'RUSH3D光场图像',platform:'RUSH3D 光场影像',platform_id:'rush3d',tags:{组织器官:'胸腺 / 脑',队列:'小鼠肺发育队列',物种:'小鼠（Mus musculus）'},files:[{name:'RUSH3D_120frames_raw.ome.tif',path:'/共享数据/MSIV3D_RUSH3D/MouseBrain/RUSH3D_120frames_raw.ome.tif',size:542.0*1048576,source:'MSIV3D / RUSH3D 直出'},{name:'RUSH3D_12PSF_calib.tif',path:'/共享数据/MSIV3D_RUSH3D/MouseBrain/RUSH3D_12PSF_calib.tif',size:28.4*1048576,source:'MSIV3D / RUSH3D 直出'}],time:'2026-12-06 09:02:00',status:'治理完成'},
    {id:'IMP-013',name:'PBMC_TEA_DOGMA_MultiModal_T7RS',category:'单细胞多组学',omics:'RNA + ATAC + 表面蛋白',platform:'TEA-seq (RNA+ATAC+蛋白)',platform_id:'tea_seq',tags:{患者:'PAT-005',组织器官:'外周血 PBMC',队列:'治疗反应队列'},files:[{name:'GSE214546_TEA_tri_modal.h5',path:'/共享数据/DNBSEQ-T7RS/TEA_seq/GSE214546_TEA_tri_modal.h5',size:214.0*1048576,source:'DNBSEQ-T7RS 直出'}],time:'2026-12-06 09:08:00',status:'治理完成'},
    {id:'IMP-014',name:'Lung12_CosMx_SMI_RawBatch',category:'空间多组学',omics:'空间转录组',platform:'CosMx SMI',platform_id:'cosmx_smi',tags:{患者:'PAT-001',组织器官:'肺',队列:'肺癌发现队列'},files:[{name:'cosmx_lung_rna960gene.h5ad',path:'/共享数据/空间多组学/Lung12_CosMx/cosmx_lung_rna960gene.h5ad',size:42*1048576,source:'网络存储文件'},{name:'cosmx_fov_positions.csv',path:'/共享数据/空间多组学/Lung12_CosMx/cosmx_fov_positions.csv',size:6.4*1048576,source:'网络存储文件'}],time:'2026-12-06 09:10:00',status:'已登记 · 待治理'},
    {id:'IMP-015',name:'Demo_CODEX_CRC_Sample_QPTIFF',category:'空间多组学',omics:'空间蛋白组',platform:'CODEX / PhenoCycler',platform_id:'codex',tags:{患者:'PAT-001',组织器官:'结肠',队列:'结直肠癌队列'},files:[{name:'Demo_CRC_CODEX_48ch_raw.qptiff',path:'/共享数据/公开基准样例/CODEX/Demo_CRC_CODEX_48ch_raw.qptiff',size:728.5*1048576,source:'公开基准图像样例'},{name:'panel_48markers_ref.csv',path:'/共享数据/公开基准样例/CODEX/panel_48markers_ref.csv',size:5120,source:'公开基准图像样例'}],time:'2026-12-07 15:20:00',status:'已登记 · 待治理'},
    {id:'IMP-016',name:'BRCA_PAT002_VisiumHD_PairedHE_Batch',category:'空间多组学',omics:'空间转录组',platform:'Visium HD',platform_id:'visium_hd',tags:{患者:'PAT-002',组织器官:'乳腺',队列:'乳腺癌队列'},files:[{name:'BRCA_PAT002_filtered_matrix.h5',path:'/共享数据/DNBSEQ-T20x2/BRCA_VDH/BRCA_PAT002_filtered_matrix.h5',size:196.4*1048576,source:'DNBSEQ-T20×2 直出'},{name:'tissue_positions.parquet',path:'/共享数据/DNBSEQ-T20x2/BRCA_VDH/tissue_positions.parquet',size:38.2*1048576,source:'DNBSEQ-T20×2 直出'}],time:'2026-12-08 09:40:00',status:'已登记 · 待治理'}
  ],
  models: [
    {id:'MOD-01',name:'BioMap-CrossModal-Align (组学-影像跨模态对齐模型)',version:'v2.1.0',category:'跨模态对齐与补齐',license:'Apache-2.0',source:'开源内置',status:'运行中',invocations:142,scenarios:'以 H&E 切片与空间坐标为输入，预测细胞级空间转录组表达矩阵与细胞类型',input:'{he_image: WSI/SVS, coords: parquet, target_genes: list}',output:'{expr_matrix: h5ad/csv, cell_types: json}'},
    {id:'MOD-02',name:'BioMap-SpatialPerturb-SC (GEARS 空转单细胞预测模型)',version:'v1.8.2',category:'虚拟细胞推演',license:'MIT',source:'开源内置',status:'运行中',invocations:218,scenarios:'空间虚拟基因扰动、虚拟细胞增加、虚拟细胞移动与微环境状态推演',input:'{perturb_cell, perturb_gene, coords}',output:'{perturbed_expr, cell_state_delta}'},
    {id:'MOD-03',name:'BioMap-ROI-Ranker (ROI 智能优化与选区模型)',version:'v1.5.0',category:'ROI 智能选区',license:'Apache-2.0',source:'开源内置',status:'运行中',invocations:96,scenarios:'融合 H&E 形态、细胞富集评分、COL1A1/PD-L1 表达与空间特征排序候选 ROI',input:'{sample_id, target_cells, marker_rules, top_k}',output:'{ranked_rois, cell_composition, gene_heatmap}'},
    {id:'MOD-04',name:'SpotSweeper + Spatial-QC-Bin-3.0 质控引擎',version:'v3.0.1',category:'分层质控评估',license:'MIT',source:'开源内置',status:'运行中',invocations:315,scenarios:'覆盖 31 项时空/单细胞/质谱与影像技术路线的多尺度分箱与分层质控计算',input:'{matrix: h5/h5ad, coords: parquet, bins: list}',output:'{stage1_global, stage2_bins, stage3_details}'},
    {id:'MOD-05',name:'BANKSY + RCTD + COMMOT 空间下游分析套件',version:'v1.4.0',category:'下游空间分析',license:'MIT',source:'开源内置',status:'运行中',invocations:184,scenarios:'空间域划分、Leiden 聚类、参考单细胞去卷积与 COMMOT 空间通讯分析',input:'{adata: h5ad, reference: scRNA_h5ad}',output:'{domains, proportions, communication}'}
  ],
  agentTasks: [
    {id:'AGT-1001',template:'数据治理与质控',prompt:'对 Visium HD 结直肠癌公开基准样例执行 2/8/16 µm 多尺度分箱质控，核对 Space Ranger 37 项空间测序指标',status:'已完成',parseMs:220,models:['SpotSweeper + Spatial-QC-Bin-3.0 质控引擎'],params:{sample:'CRC_FFPE_VisiumHD_CytAssist',bins:['2 µm','8 µm','16 µm'],source:'public_visium_crc/public-v1'},summary:'计算完成：有效条码 99.07%、有效 UMI 99.99%、探针比对率 98.90%；16 µm 尺度总信号 284,141 → 280,206（保留 98.62%），COL3A1 与 COL1A1 空间共表达 Spearman ρ = 0.9476。',next:['在样本管理打开质控报告查看三段式交互图谱','切换 2/8/16 µm 档位对比过滤前后空间分布'],time:'2026-12-06 14:20:12'},
    {id:'AGT-1002',template:'ROI 智能推荐',prompt:'在结直肠癌 Visium HD 公开切片样例中筛选基质重塑与免疫浸润前沿 Top 3 候选 ROI',status:'已完成',parseMs:285,models:['BioMap-ROI-Ranker (ROI 智能优化与选区模型)'],params:{sample:'CRC_FFPE_VisiumHD_CytAssist',markers:['COL1A1','COL3A1','CD274'],top_k:3},summary:'已基于空间表达网格识别 Top 3 候选 ROI，ROI-1 区域 COL1A1/COL3A1 共表达显著富集（ρ=0.9476），可直接用于下游虚拟基因扰动验证。',next:['前往「组学补齐与预测 → ROI 智能选区」查看定位','发送 ROI-1 至虚拟细胞推演'],time:'2026-12-06 14:38:05'},
    {id:'AGT-1003',template:'虚拟扰动推演',prompt:'在 Visium HD 肿瘤前沿区域模拟敲除 COL1A1 / CD274 对邻近 T 细胞状态的影响',status:'已完成',parseMs:340,models:['BioMap-SpatialPerturb-SC (GEARS 空转单细胞预测模型)'],params:{sample:'CRC_FFPE_VisiumHD_CytAssist',perturb_gene:'COL1A1',perturb_action:'knockout'},summary:'GEARS 空间扰动推演完成：CD8+ T 细胞毒性评分由 0.51 提升至 0.82，衰竭评分由 0.68 下降至 0.41，可导出细胞级预测矩阵。',next:['前往「虚拟细胞推演」查看交互画布与变化曲线','导出 CSV 表达矩阵'],time:'2026-12-06 14:55:19'}
  ],
  audits: [
    {user:'系统管理员 (演示账号)',role:'系统管理员',lab:'未来技术学院·时空组学平台',action:'数据集接入',target:'31 项平台标准目录',detail:'完成 31 项技术平台公开基准质控结果、多尺度分箱网格及下游分析矩阵入库',time:'2026-12-06 15:45:00'},
    {user:'李明 (生信工程师)',role:'高级研究员',lab:'未来技术学院·时空组学平台',action:'质控核验',target:'CRC_FFPE_VisiumHD_CytAssist',detail:'核验 37 项空间测序指标与 2/8/16 µm 分箱质控结果',time:'2026-12-06 15:46:12'},
    {user:'科研用户 A',role:'普通科研用户',lab:'未来技术学院·生物信息团队',action:'资产纳管',target:'PBMC_3k_10x_scRNA',detail:'完成 10x PBMC 3k 单细胞全流程质控校验、元数据抽取与业务标签编目',time:'2026-12-06 15:48:30'}
  ]
};
STATE.types[1].values = [
  ['肺癌发现队列','COH-LC-D001','肺癌发现研究，包含肿瘤及邻近正常组织',true],
  ['肺癌验证队列','COH-LC-V001','用于独立结果验证的肺癌组织队列',true],
  ['肝癌队列','COH-HCC-001','肝细胞癌患者组织研究',true],
  ['健康对照队列','COH-HC-001','健康供体组织，作为疾病对照参考',true],
  ['试点研究队列','COH-PILOT-001','方法学探索的多组织试点研究',true],
  ['结直肠癌队列','COH-CRC-001','肿瘤及配对正常组织研究',true],
  ['乳腺癌队列','COH-BRCA-001','乳腺癌组织研究，覆盖不同分型',true],
  ['肾脏疾病队列','COH-KD-001','慢性肾脏疾病研究',true],
  ['小鼠肺发育队列','COH-MP-001','肺发育与胸腺时序研究',true],
  ['治疗反应队列','COH-TR-001','治疗前后配对样本研究',true]
].map(a => ({name:a[0],id:a[1],desc:a[2],on:a[3]}));

function addAudit(action, target, detail) {
  STATE.audits.unshift({user:'系统管理员 (演示账号)',role:'系统管理员',lab:'未来技术学院·时空组学平台',action,target,detail,time:new Date().toLocaleString('zh-CN',{hour12:false})});
}
function sampleCountForTag(k, v) { return STATE.samples.filter(s => s.tags[k] === v).length; }
function tagChips(tags) {
  const all = Object.entries(tags || {});
  if (!all.length) return '<span class="muted">—</span>';
  return `<div class="samplechips">${all.slice(0, 3).map(([k, v]) => `<span class="chip">${esc(k)}：${esc(v)}</span>`).join('')}${all.length > 3 ? `<span class="tag-overflow" tabindex="0"><span class="chip">+${all.length - 3}</span><span class="tooltip" role="tooltip"><b>全部业务标签</b><br>${all.map(([k, v]) => `${esc(k)}：${esc(v)}`).join('<br>')}</span></span>` : ''}</div>`;
}

// ==================== 1. HOME OVERVIEW (Implemented in tcga_home.js) ====================

// ==================== 2. DATA GOVERNANCE ====================
function renderGovernance() {
  $('#page-root').innerHTML = `
    <div class="heading">
      <div>
        <h1>数据治理</h1>
      </div>
      <button class="primary btn-ico" onclick="openImport()">${SVG_ICO.upload}<span>导入数据</span></button>
    </div>
    <div class="tabs">
      <div class="tab ${STATE.govTab === 'samples' ? 'active' : ''}" onclick="STATE.govTab='samples';renderGovernance()">样本管理 (${STATE.samples.length})</div>
      <div class="tab ${STATE.govTab === 'raw' ? 'active' : ''}" onclick="STATE.govTab='raw';renderGovernance()">原始数据 (${STATE.raw.length})</div>
      <div class="tab ${STATE.govTab === 'pairs' ? 'active' : ''}" onclick="SpatialAssets.open()">测序与图像匹配</div>
      <div class="tab ${STATE.govTab === 'tags' ? 'active' : ''}" onclick="STATE.govTab='tags';renderGovernance()">标签管理</div>
    </div>
    <div id="gov-content"></div>
  `;
  if (STATE.govTab === 'samples') renderSamplesTab();
  else if (STATE.govTab === 'raw') renderRawTab();
  else if (STATE.govTab === 'pairs') SpatialAssets.render();
  else renderTagsTab();
}

function renderSamplesTab() {
  const q = STATE.sampleQuery.trim().toLowerCase();
  const activeTags = Object.entries(STATE.sampleFilters).filter(([k, v]) => v);
  const list = STATE.samples.filter(s => {
    if (STATE.sampleCatFilter !== '全部' && s.category !== STATE.sampleCatFilter) return false;
    if (!activeTags.every(([k, v]) => s.tags[k] === v)) return false;
    if (!q) return true;
    return [s.id, s.name, s.category, s.dataType, s.platform, s.vendor, s.dataTag, ...Object.entries(s.tags).flat()].join(' ').toLowerCase().includes(q);
  });

  const showHeBanner = ['全部', '空间多组学', '影像数据'].includes(STATE.sampleCatFilter);
  $('#gov-content').innerHTML = `
    ${showHeBanner && typeof renderGovHESTPairingBanner === 'function' ? renderGovHESTPairingBanner() : ''}
    <div class="card detail">
      <div class="toolbar" style="margin-top:0">
        <div class="filters">
          ${['全部','空间多组学','单细胞多组学','Bulk组学','影像数据'].map(c => `<button class="${STATE.sampleCatFilter === c ? 'active' : ''}" onclick="STATE.sampleCatFilter='${c}';renderSamplesTab()">${c}</button>`).join('')}
        </div>
        <input class="search" id="sample-search" style="max-width:360px" placeholder="搜索样本名称、数据类型、技术平台或业务标签…" value="${esc(STATE.sampleQuery)}" oninput="STATE.sampleQuery=this.value;renderSamplesTab();const el=$('#sample-search');el.focus();el.setSelectionRange(el.value.length,el.value.length)">
        <button onclick="STATE.sampleQuery='';STATE.sampleFilters={};STATE.sampleCatFilter='全部';renderSamplesTab()">重置</button>
        <span style="margin-left:auto;font-size:12px" class="muted">共 ${list.length} / ${STATE.samples.length} 个样本</span>
      </div>
      ${activeTags.length ? `<div class="imp-hint" style="margin:0 0 12px">当前标签筛选：${activeTags.map(([k, v]) => `${esc(k)}：${esc(v)}`).join(' · ')}</div>` : ''}
      <table class="data-table">
        <thead><tr><th>样本名称</th><th>技术平台 / 厂商</th><th>数据特征</th><th>业务标签</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
          ${list.map(s => {
            const p = PLAT_BY_ID[s.platform_id];
            const eqInfo = typeof getPlatformKeyEquipmentInfo === 'function' ? getPlatformKeyEquipmentInfo(p.id) : {isKey:false, devices:[]};
            const eqPill = eqInfo.isKey
              ? `<span class="eq-key-badge sm" title="${esc(eqInfo.note)}">★ ${esc(eqInfo.devices.map(d=>d.model.split('（')[0]).slice(0,2).join(' / '))}</span>`
              : `<span class="eq-ext-badge sm" title="${esc(eqInfo.note)}">外部/公共库</span>`;
            const hasImgQc = typeof isSpatialProteomicsPlat === 'function' && isSpatialProteomicsPlat(p.id);
            const hasPair = typeof getPairedCounterpartForSample === 'function' && getPairedCounterpartForSample(s.id);
            const hasPred = typeof PRED_SAMPLE_IDS !== 'undefined' && PRED_SAMPLE_IDS.includes(s.id);
            const hasSim = typeof isGovernedSTSample === 'function' && isGovernedSTSample(s.id);
            return `<tr>
              <td><a href="javascript:void(0)" class="sample-name-link" title="查看样本详情档案" onclick="openSampleDetail('${s.id}')">${esc(s.name)} <span class="snl-arr">↗</span></a><small>${s.id} · ${p.code} · ${eqPill}</small></td>
              <td ${typeof algoHoverAttrs === 'function' ? algoHoverAttrs({
                key: `gov_plat_${p.id}`, badge: `${p.category} · ${p.omics}`,
                title: `${p.name} (${p.officialSoftware})`,
                sub: p.scoringRef?.title || '标准质控流水线',
                formula: p.scoringRef?.formula || '',
                desc: `厂商：${p.vendor} · 原生单元：${p.nativeUnit}`,
                color: '#2dd4bf',
                foot: p.scoringRef?.citations?.[0]?.label || ''
              }) : ''} style="cursor:help"><strong>${esc(s.platform)}</strong><small>${esc(s.vendor)} · ${esc(s.dataType)}</small></td>
              <td><span class="muted" style="font-size:12px">${esc(s.dataTag)}</span></td>
              <td class="chips-cell">${tagChips(s.tags)}</td>
              <td><span class="pill ${p.mode === 'managed_only' ? 'gray' : 'pass'}" style="font-size:11px">${esc(s.status)}</span></td>
              <td style="white-space:nowrap">
                <div class="row-act-bar">
                  ${hasImgQc ? `<button class="quiet act-cyan" onclick="openOfficialReport('${s.id}','imgqc')">图像 QC</button>` : ''}
                  ${hasPair ? `<button class="quiet act-purple" onclick="openHESTPairingModal('${s.id}')">HE配对</button>` : ''}
                  ${p.mode === 'managed_only'
                    ? `<button class="quiet" onclick="openOfficialReport('${s.id}','qc')">纳管</button>`
                    : `<button class="quiet" onclick="openOfficialReport('${s.id}','qc')">质控</button><button class="quiet" onclick="openOfficialReport('${s.id}','analysis')">下游</button>`}
                    <details class="row-more-wrap">
                      <summary class="quiet">更多 ▾</summary>
                      <div class="row-more-menu">
                        <button type="button" onclick="SpatialAssets.open('${s.id}')">测序与图像匹配</button>
                        ${hasImgQc ? `<button type="button" class="act-teal" onclick="ProteinLoop.open('${s.id}')">空蛋扰动</button>` : ''}
                        ${p.mode !== 'managed_only' ? `<button type="button" onclick="openOfficialReport('${s.id}','pipeline')">流程编排</button>` : ''}
                        ${hasPred ? `<button type="button" class="act-cyan" onclick="handoffToPrediction('${s.id}')">组学补齐</button>` : ''}
                        ${hasSim ? `<button type="button" class="act-teal" onclick="handoffToSimulation('${s.id}')">虚拟扰动</button>` : ''}
                      </div>
                    </details>
                </div>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      ${list.length ? '' : '<div class="empty" style="margin-top:12px">没有匹配的样本</div>'}
    </div>
  `;
}

function renderRawTab() {
  const totalFiles = STATE.raw.reduce((a, r) => a + r.files.length, 0);
  const totalBytes = STATE.raw.reduce((a, r) => a + r.files.reduce((b, f) => b + f.size, 0), 0);
  const pendingCnt = STATE.raw.filter(r => r.status.includes('待')).length;
  const keyBatches = STATE.raw.filter(r => typeof getPlatformKeyEquipmentInfo === 'function' && getPlatformKeyEquipmentInfo(r.platform_id).isKey).length;
  $('#gov-content').innerHTML = `
    <div class="st-kpi-strip" style="grid-template-columns:repeat(4,1fr);margin-bottom:14px">
      <div class="st-kpi accent-blue"><span class="sk-lbl">原始数据导入批次</span><strong class="sk-val">${STATE.raw.length}</strong><small>覆盖空间/单细胞/3D基因组/影像</small></div>
      <div class="st-kpi accent-teal"><span class="sk-lbl">★ 主流设备格式兼容批次</span><strong class="sk-val">${keyBatches}</strong><small>DNBSEQ · Cyclone · 9.4T · RUSH3D</small></div>
      <div class="st-kpi"><span class="sk-lbl">登记原始文件与容量</span><strong class="sk-val">${totalFiles} <small>份</small></strong><small>原始总存储 ${fmtSize(totalBytes)}</small></div>
      <div class="st-kpi accent-amber"><span class="sk-lbl">待治理排队批次</span><strong class="sk-val">${pendingCnt}</strong><small>点击右侧「启动治理」一键入库</small></div>
    </div>
    <div class="card detail">
      <div class="toolbar" style="margin-top:0">
        <div>
          <h2 style="margin:0">原始数据登记台账 (${STATE.raw.length} 批次)</h2>
          <small class="muted">按导入批次保留原始目录结构（多通道 .qptiff/.ome.tif/.mcd 与 H&amp;E SVS），一键启动标准化质控并入库</small>
        </div>
      </div>
      <table class="data-table">
        <thead><tr><th>导入批次名称</th><th>数据类型 / 平台</th><th>数据来源 / 关键设备</th><th>原始文件与容量</th><th>业务标签</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
          ${STATE.raw.map(r => {
            const bSize = r.files.reduce((a, f) => a + f.size, 0);
            const eqInfo = typeof getPlatformKeyEquipmentInfo === 'function' ? getPlatformKeyEquipmentInfo(r.platform_id) : {isKey:false, devices:[]};
            return `<tr>
              <td><strong>${esc(r.name)}</strong><small>${r.id} · ${esc(r.time)}</small></td>
              <td><strong>${esc(r.platform)}</strong><small>${esc(r.category)} · ${esc(r.omics)}</small></td>
              <td>${eqInfo.isKey ? `<span class="eq-key-badge sm">★ ${esc(eqInfo.devices[0]?.model.split('（')[0] || '关键设备')}</span>` : `<span class="eq-ext-badge sm">${esc(r.files[0]?.source || '外部设备')}</span>`}</td>
              <td><button class="quiet" onclick="showRawFiles('${r.id}')">${r.files.length} 个文件 (${fmtSize(bSize)})</button></td>
              <td class="chips-cell">${tagChips(r.tags)}</td>
              <td><span class="pill ${r.status.includes('待') ? 'warn' : 'pass'}" style="font-size:11px">${esc(r.status)}</span></td>
              <td>${r.status.includes('待') ? `<button class="primary" style="padding:4px 10px;font-size:12px" onclick="governRawBatch('${r.id}')">启动治理</button>` : '<span class="muted">已入库</span>'}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function showRawFiles(id) {
  const r = STATE.raw.find(x => x.id === id);
  modal('导入文件清单', `${r.name} (${r.id})`, `<table class="data-table"><thead><tr><th>文件名 / 路径</th><th>大小</th><th>类型</th><th>来源</th></tr></thead><tbody>${r.files.map(f => `<tr><td><strong>${esc(f.name)}</strong><small>${esc(f.path)}</small></td><td class="num-tab">${fmtSize(f.size)}</td><td class="muted">${esc(classifyFileType(f.name))}</td><td>${esc(f.source)}</td></tr>`).join('')}</tbody></table>`, `<button class="primary" onclick="closeModal()">关闭</button>`, 'small');
}

function governRawBatch(id) {
  const r = STATE.raw.find(x => x.id === id);
  const p = PLAT_BY_ID[r.platform_id] || OFFICIAL_PLATFORMS[0];
  const sid = 'SMP-' + crypto.randomUUID().slice(0,12);
  STATE.samples.unshift({id:sid,name:r.name+'_STD',platform_id:p.id,category:p.category,dataType:p.omics,platform:p.name,vendor:p.vendor,tags:{...r.tags},dataTag:`${r.files.length} 文件已完成标准化治理`,status:p.mode === 'managed_only' ? '已纳管' : '治理完成'});
  r.sampleId = sid;
  r.status = '治理完成';
  addAudit('标准化治理', r.name, `执行 ${p.officialSoftware} 流程并入库标准样本 ${sid}`);
  STATE.govTab = 'samples'; renderGovernance();
  notify(`已完成标准化治理并入库样本 ${sid}`);
}

// ==================== BIOMAP 3-STEP DATA IMPORT WORKFLOW ====================
let impState = {category:'空间多组学', omics:'空间转录组', platform:'Visium HD', source:'local', files:[], bindings:[]};

function classifyFileType(n) {
  n = String(n || '').toLowerCase();
  if (n.includes('positions') || n.includes('coord')) return '空间坐标';
  if (n.includes('scalefactor')) return '图像比例参数';
  if (n.includes('metrics') || n.includes('summary.csv')) return '统计指标';
  if (/\.(png|jpg|jpeg|tif|tiff|svs|dcm|nii|ome\.tif)$/.test(n)) return '影像文件';
  if (/\.(h5|h5ad|mtx|loom|csv|tsv|parquet|gz|gef)$/.test(n)) return '矩阵／表格';
  if (n.endsWith('.html')) return '分析报告';
  return '辅助文件';
}

function prettyFileIcon(kind) {
  const colors = {folder:['#f6c75d','#d99b26'],matrix:['#dcf3ec','#0d9488'],image:['#ede9fe','#7c3aed'],table:['#e0f2fe','#0284c7'],file:['#f1f5f9','#64748b']};
  const [bg, fg] = colors[kind] || colors.file;
  if (kind === 'folder') {
    return `<span class="pretty-icon" aria-hidden="true"><svg viewBox="0 0 28 26" fill="none"><path d="M2 7a3 3 0 0 1 3-3h6l3 3h9a3 3 0 0 1 3 3v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="${fg}"/><path d="M2 11a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2l-1 10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="${bg}"/><path d="M6 13h16" stroke="white" stroke-opacity=".5" stroke-linecap="round"/></svg></span>`;
  }
  const inner = kind === 'image'
    ? `<rect x="8" y="13" width="11" height="10" rx="2" stroke="${fg}" stroke-width="1.2"/><path d="m9 21 3-4 3 3 2-2 2 3" stroke="${fg}" stroke-width="1.2"/><circle cx="16" cy="16" r="1" fill="${fg}"/>`
    : (kind === 'matrix' || kind === 'table'
      ? `<rect x="8" y="13" width="11" height="11" rx="1.5" stroke="${fg}" stroke-width="1.1"/><path d="M8 17h11M8 20h11M12 13v11M16 13v11" stroke="${fg}" stroke-width=".9"/>`
      : `<path d="M8 15h11M8 19h11M8 23h7" stroke="${fg}" stroke-width="1.4" stroke-linecap="round"/>`);
  return `<span class="pretty-icon" aria-hidden="true"><svg viewBox="0 0 28 32" fill="none"><path d="M6 2h11l6 6v21a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2" fill="${bg}"/><path d="M17 2v5a2 2 0 0 0 2 2h4" stroke="${fg}" stroke-opacity=".45"/>${inner}</svg></span>`;
}

function getFileNodeIcon(n) {
  if (n.children) return prettyFileIcon('folder');
  const t = classifyFileType(n.name);
  return prettyFileIcon(t === '影像文件' ? 'image' : t === '矩阵／表格' ? 'matrix' : /csv|parquet|json/i.test(n.name) ? 'table' : 'file');
}

function sampleFilesForPlatform(platName) {
  const p = PLAT_BY_NAME[platName] || OFFICIAL_PLATFORMS[0];
  if (p.id === 'visium_hd') {
    return [
      {name:'filtered_feature_bc_matrix.h5', path:'CRC_001/outs/filtered_feature_bc_matrix.h5', size:Math.round(186.4*1048576), source:'标准文件模板'},
      {name:'tissue_positions.parquet', path:'CRC_001/outs/spatial/tissue_positions.parquet', size:Math.round(42.8*1048576), source:'标准文件模板'},
      {name:'tissue_hires_image.png', path:'CRC_001/outs/spatial/tissue_hires_image.png', size:Math.round(28.6*1048576), source:'标准文件模板'},
      {name:'scalefactors_json.json', path:'CRC_001/outs/spatial/scalefactors_json.json', size:1260, source:'标准文件模板'},
      {name:'metrics_summary.csv', path:'CRC_001/outs/metrics_summary.csv', size:4980, source:'标准文件模板'},
      {name:'web_summary.html', path:'CRC_001/outs/web_summary.html', size:Math.round(16.2*1048576), source:'标准文件模板'}
    ];
  }
  if (p.id === 'stereo_seq') {
    return [
      {name:'MOSTA_Thymus.tissue.gef', path:'MOSTA_Thymus/outs/MOSTA_Thymus.tissue.gef', size:Math.round(312.5*1048576), source:'标准文件模板'},
      {name:'MOSTA_Thymus.bin50.h5ad', path:'MOSTA_Thymus/outs/MOSTA_Thymus.bin50.h5ad', size:Math.round(94.2*1048576), source:'标准文件模板'},
      {name:'ssDNA_regist.tif', path:'MOSTA_Thymus/outs/image/ssDNA_regist.tif', size:Math.round(145.0*1048576), source:'标准文件模板'}
    ];
  }
  if (typeof isSpatialProteomicsPlat === 'function' && isSpatialProteomicsPlat(p.id)) {
    const ext = p.id === 'codex' ? 'qptiff' : (p.id === 'mic_imc' ? 'mcd' : (p.id === 'ihc' ? 'svs' : 'ome.tif'));
    return [
      {name:`${p.id}_multichannel_raw.${ext}`, path:`${p.id}_batch/raw_images/${p.id}_multichannel_raw.${ext}`, size:Math.round(642.5*1048576), source:'标准文件模板'},
      {name:`${p.id}_channel_markers.csv`, path:`${p.id}_batch/raw_images/${p.id}_channel_markers.csv`, size:6240, source:'标准文件模板'},
      {name:`${p.id}_cell_intensity.h5ad`, path:`${p.id}_batch/outs/${p.id}_cell_intensity.h5ad`, size:Math.round(48.2*1048576), source:'标准文件模板'}
    ];
  }
  if (p.mode === 'managed_only') {
    const ext = p.id === 'he_wsi' ? 'svs' : (p.id === 'mri' ? 'nii.gz' : 'ome.tif');
    return [{name:`${p.id}_sample_01.${ext}`, path:`${p.id}_batch/${p.id}_sample_01.${ext}`, size:Math.round(248*1048576), source:'标准文件模板'}];
  }
  return [
    {name:`${p.id}_counts_matrix.h5ad`, path:`${p.id}_batch/outs/${p.id}_counts_matrix.h5ad`, size:Math.round(128.4*1048576), source:'标准文件模板'},
    {name:`${p.id}_coordinates.parquet`, path:`${p.id}_batch/outs/${p.id}_coordinates.parquet`, size:Math.round(18.6*1048576), source:'标准文件模板'},
    {name:'metrics_summary.csv', path:`${p.id}_batch/outs/metrics_summary.csv`, size:5120, source:'标准文件模板'}
  ];
}

const NETWORK_ROOT = {
  name:'共享数据存储中心', path:'/共享数据',
  children:[
    {name:'空间组学', path:'/共享数据/空间组学', children:[
      {name:'CRC_001_VisiumHD', path:'/共享数据/空间组学/CRC_001_VisiumHD', children:[
        {name:'outs', path:'/共享数据/空间组学/CRC_001_VisiumHD/outs', children:[
          {name:'filtered_feature_bc_matrix.h5', path:'/共享数据/空间组学/CRC_001_VisiumHD/outs/filtered_feature_bc_matrix.h5', size:Math.round(186.4*1048576)},
          {name:'metrics_summary.csv', path:'/共享数据/空间组学/CRC_001_VisiumHD/outs/metrics_summary.csv', size:4980},
          {name:'web_summary.html', path:'/共享数据/空间组学/CRC_001_VisiumHD/outs/web_summary.html', size:Math.round(16.2*1048576)},
          {name:'spatial', path:'/共享数据/空间组学/CRC_001_VisiumHD/outs/spatial', children:[
            {name:'tissue_positions.parquet', path:'/共享数据/空间组学/CRC_001_VisiumHD/outs/spatial/tissue_positions.parquet', size:Math.round(42.8*1048576)},
            {name:'tissue_hires_image.png', path:'/共享数据/空间组学/CRC_001_VisiumHD/outs/spatial/tissue_hires_image.png', size:Math.round(28.6*1048576)},
            {name:'scalefactors_json.json', path:'/共享数据/空间组学/CRC_001_VisiumHD/outs/spatial/scalefactors_json.json', size:1260}
          ]}
        ]}
      ]},
      {name:'MOSTA_Thymus_StereoSeq', path:'/共享数据/空间组学/MOSTA_Thymus_StereoSeq', children:[
        {name:'thymus.tissue.gef', path:'/共享数据/空间组学/MOSTA_Thymus_StereoSeq/thymus.tissue.gef', size:Math.round(312.5*1048576)},
        {name:'thymus_bin50.h5ad', path:'/共享数据/空间组学/MOSTA_Thymus_StereoSeq/thymus_bin50.h5ad', size:Math.round(94.2*1048576)}
      ]},
      {name:'Lung_Xenium_002', path:'/共享数据/空间组学/Lung_Xenium_002', children:[
        {name:'cell_feature_matrix.h5', path:'/共享数据/空间组学/Lung_Xenium_002/cell_feature_matrix.h5', size:148*1048576},
        {name:'transcripts.parquet', path:'/共享数据/空间组学/Lung_Xenium_002/transcripts.parquet', size:310*1048576}
      ]},
      {name:'GSE213264_SpatialCITE', path:'/共享数据/空间组学/GSE213264_SpatialCITE', children:[
        {name:'cite-rna.tsv.gz', path:'/共享数据/空间组学/GSE213264_SpatialCITE/cite-rna.tsv.gz', size:2415598},
        {name:'cite-protein.tsv.gz', path:'/共享数据/空间组学/GSE213264_SpatialCITE/cite-protein.tsv.gz', size:148844}
      ]}
    ]},
    {name:'单细胞组学', path:'/共享数据/单细胞组学', children:[
      {name:'PBMC_3k_10x', path:'/共享数据/单细胞组学/PBMC_3k_10x', children:[
        {name:'pbmc3k_filtered.h5ad', path:'/共享数据/单细胞组学/PBMC_3k_10x/pbmc3k_filtered.h5ad', size:96*1048576},
        {name:'metrics_summary.csv', path:'/共享数据/单细胞组学/PBMC_3k_10x/metrics_summary.csv', size:3420}
      ]}
    ]},
    {name:'Bulk组学', path:'/共享数据/Bulk组学', children:[
      {name:'protein_intensity.csv', path:'/共享数据/Bulk组学/protein_intensity.csv', size:4*1048576}
    ]},
    {name:'影像数据', path:'/共享数据/影像数据', children:[
      {name:'CMU1_HE.svs', path:'/共享数据/影像数据/CMU1_HE.svs', size:850*1048576},
      {name:'IXI_brain_T1.nii.gz', path:'/共享数据/影像数据/IXI_brain_T1.nii.gz', size:64*1048576},
      {name:'RUSH3D_120frames.ome.tif', path:'/共享数据/影像数据/RUSH3D_120frames.ome.tif', size:412*1048576}
    ]}
  ]
};

let networkCurrent = NETWORK_ROOT, networkExpanded = new Set(), networkChecked = new Set();
function networkFind(path, node = NETWORK_ROOT) {
  if (node.path === path) return node;
  for (const c of node.children || []) { const hit = networkFind(path, c); if (hit) return hit; }
  return null;
}
function networkLeaves(node) { return node.children ? node.children.flatMap(networkLeaves) : [node]; }

const IMP_AGENT_DEMO_PRESETS = {
  visium: {
    label: 'Visium HD 结直肠癌示例 (含样本表 & H&E 关联)',
    note: '结直肠癌 PAT-001 结肠组织 Visium HD 空间转录，配合 8um 分箱与 H&E 同片分析',
    files: [
      {name:'filtered_feature_bc_matrix.h5', path:'CRC_PAT001_VisiumHD_8um_Batch/outs/filtered_feature_bc_matrix.h5', size:Math.round(186.4*1048576), source:'示例上传'},
      {name:'tissue_positions.parquet', path:'CRC_PAT001_VisiumHD_8um_Batch/outs/spatial/tissue_positions.parquet', size:Math.round(42.8*1048576), source:'示例上传'},
      {name:'tissue_hires_image.png', path:'CRC_PAT001_VisiumHD_8um_Batch/outs/spatial/tissue_hires_image.png', size:Math.round(28.6*1048576), source:'示例上传'},
      {name:'scalefactors_json.json', path:'CRC_PAT001_VisiumHD_8um_Batch/outs/spatial/scalefactors_json.json', size:1260, source:'示例上传'},
      {name:'metrics_summary.csv', path:'CRC_PAT001_VisiumHD_8um_Batch/outs/metrics_summary.csv', size:4980, source:'示例上传'},
      {name:'sample_sheet.csv', path:'CRC_PAT001_VisiumHD_8um_Batch/sample_sheet.csv', size:960, source:'示例上传', metaSnippet:'patient_id=PAT-001, tissue=colon, cohort=CRC, species=Homo sapiens, treatment=baseline'}
    ]
  },
  codex: {
    label: 'CODEX 58通道空间蛋白原始 QPTIFF 示例',
    note: 'PAT-003 结肠样本 58 通道多重荧光蛋白成像',
    files: [
      {name:'CRC_Schurch_reg001A_raw_58ch.qptiff', path:'CRC_PAT003_CODEX_58ch_QPTIFF/CRC_Schurch_reg001A_raw_58ch.qptiff', size:Math.round(684.2*1048576), source:'示例上传'},
      {name:'channel_markers_58plex.csv', path:'CRC_PAT003_CODEX_58ch_QPTIFF/channel_markers_58plex.csv', size:6420, source:'示例上传', metaSnippet:'patient=PAT-003, tissue=colon, panel=CODEX_58plex, species=Homo sapiens'},
      {name:'cell_intensity_matrix.csv', path:'CRC_PAT003_CODEX_58ch_QPTIFF/cell_intensity_matrix.csv', size:Math.round(18.4*1048576), source:'示例上传'}
    ]
  },
  stereo: {
    label: 'Stereo-seq 小鼠胸腺 GEF + 配准影像示例',
    note: 'C57BL/6J 小鼠胸腺发育样本 Stereo-seq DNBSEQ-T20x2 下机产出',
    files: [
      {name:'SS200000135TL_D1.tissue.gef', path:'MOSTA_Thymus_C57BL6_StereoSeq/SS200000135TL_D1.tissue.gef', size:Math.round(312.5*1048576), source:'示例上传'},
      {name:'MOSTA_Thymus_bin50.h5ad', path:'MOSTA_Thymus_C57BL6_StereoSeq/MOSTA_Thymus_bin50.h5ad', size:Math.round(94.2*1048576), source:'示例上传'},
      {name:'ssDNA_regist.tif', path:'MOSTA_Thymus_C57BL6_StereoSeq/ssDNA_regist.tif', size:Math.round(145.0*1048576), source:'示例上传', metaSnippet:'species=Mus musculus, strain=C57BL/6J, organ=thymus, cohort=mouse_dev'}
    ]
  },
  rush3d: {
    label: 'RUSH3D 光场三维活体显微成像示例',
    note: 'MSIV3D/RUSH3D 小鼠脑活体三维时序成像',
    files: [
      {name:'RUSH3D_120frames_raw.ome.tif', path:'MouseBrain_RUSH3D_120Frames/RUSH3D_120frames_raw.ome.tif', size:Math.round(542.0*1048576), source:'示例上传'},
      {name:'RUSH3D_12PSF_calib.tif', path:'MouseBrain_RUSH3D_120Frames/RUSH3D_12PSF_calib.tif', size:Math.round(28.4*1048576), source:'示例上传', metaSnippet:'instrument=MSIV3D_RUSH3D, species=Mus musculus, organ=brain'}
    ]
  }
};

function openImport(initialMode = 'agent') {
  const firstCat = Object.keys(TAXONOMY_10X).includes('空间多组学') ? '空间多组学' : (Object.keys(TAXONOMY_10X)[0] || '空间多组学');
  const firstOmics = Object.keys(TAXONOMY_10X[firstCat] || {})[0] || '空间转录组';
  const firstPlat = (TAXONOMY_10X[firstCat]?.[firstOmics] || [])[0] || 'Visium HD';
  impState = {
    mode: initialMode === 'manual' ? 'manual' : 'agent',
    category: firstCat,
    omics: firstOmics,
    platform: firstPlat,
    batchName: '',
    source: 'local',
    files: [],
    bindings: [],
    agentNote: '',
    agentResult: null,
    autoFilledFields: []
  };
  renderImportModal();
}

function analyzeUploadedFilesWithAgent(files, noteText = '') {
  const list = files || [];
  const corpus = [
    ...list.map(f => `${f.name || ''} ${f.path || ''} ${f.metaSnippet || ''}`),
    noteText || ''
  ].join(' ').toLowerCase();

  const rules = [
    {id:'visium_hd', conf:98, pat:/visium[\s_-]?hd|space\s*ranger|cytassist|tissue_positions\.parquet|scalefactors_json/i, why:'检出 Space Ranger / tissue_positions.parquet / Visium HD 目录特征'},
    {id:'stereo_seq', conf:98, pat:/stereo[\s_-]?seq|\.tissue\.gef|ssdna_regist|mosta|saw_/i, why:'检出 .tissue.gef 与 ssDNA 配准图像，匹配华大时空 Stereo-seq'},
    {id:'xenium', conf:97, pat:/xenium|transcripts\.parquet|cell_feature_matrix|morphology_focus/i, why:'检出 Xenium Output Bundle (transcripts.parquet / cell_feature_matrix)'},
    {id:'cosmx_smi', conf:97, pat:/cosmx|atomx|tiledb|fov_positions/i, why:'检出 CosMx SMI / AtoMx FOV 特征文件'},
    {id:'slide_seq', conf:95, pat:/slide[\s_-]?seq|puck_/i, why:'检出 Slide-seq 微珠阵列空间文件命名'},
    {id:'codex', conf:98, pat:/codex|phenocycler|\.qptiff|58ch|48ch|channel_markers/i, why:'检出 .qptiff 多通道荧光图及通道靶标表，匹配 CODEX / PhenoCycler'},
    {id:'mic_imc', conf:97, pat:/\b(imc|hyperion|mic)\b|\.mcd\b/i, why:'检出 .mcd 金属质谱成像原始文件，匹配 IMC / Hyperion'},
    {id:'comet', conf:96, pat:/comet|seqif/i, why:'检出 COMET seqIF 多轮免疫荧光文件'},
    {id:'mibi_tof', conf:95, pat:/mibi/i, why:'检出 MIBI-TOF 质谱蛋白组图像文件'},
    {id:'macsima', conf:95, pat:/macsima/i, why:'检出 MACSima 多重成像特征文件'},
    {id:'geomx_dsp', conf:95, pat:/geomx|\.dcc\b|\.pkc\b/i, why:'检出 GeoMx DSP .dcc / .pkc 探针包文件'},
    {id:'ihc', conf:92, pat:/\bihc\b|dab|immunohistochem/i, why:'检出明场免疫组化 (IHC) 图像文件'},
    {id:'spatial_atac_rna', conf:96, pat:/spatial[\s_-]?atac[\s_+_-]?rna|atac\+rna/i, why:'检出空间 ATAC+RNA 双模态联合文件'},
    {id:'spatial_atac', conf:95, pat:/spatial[\s_-]?atac|peak.*spot|bigwig|bedgraph/i, why:'检出空间 ATAC 片段与信号轨道文件'},
    {id:'spatial_cite', conf:95, pat:/spatial[\s_-]?cite|cite-rna|cite-protein|stereo-cite/i, why:'检出空间 RNA+ADT 共条码双模态矩阵'},
    {id:'dbit_seq', conf:94, pat:/dbit/i, why:'检出 DBiT-seq 微流控双模态图谱'},
    {id:'rush3d', conf:98, pat:/rush3d|msiv3d|psf_calib|120frames/i, why:'检出 RUSH3D / MSIV3D 光场时序图像与 PSF 标定文件'},
    {id:'mri', conf:97, pat:/\b(mri|umr|dicom|nifti|bold)\b|\.nii(\.gz)?\b|\.dcm(\.tar\.gz)?\b/i, why:'检出 DICOM / NIfTI 医学影像体素数据，匹配 MRI'},
    {id:'he_wsi', conf:95, pat:/(\bhe\b|h&e|pathology|wsi)|\.svs\b|\.ndpi\b|\.btf\b/i, why:'检出 .svs / .ndpi 全切片数字病理文件，匹配 H&E 影像'},
    {id:'sc_multiome', conf:96, pat:/multiome|atac_fragments\.tsv/i, why:'检出 Multiome RNA+ATAC 双模态核矩阵与片段文件'},
    {id:'tea_seq', conf:95, pat:/tea[\s_-]?seq|tri_modal/i, why:'检出 TEA-seq 三模态矩阵文件'},
    {id:'dogma_seq', conf:95, pat:/dogma/i, why:'检出 DOGMA-seq 三模态矩阵文件'},
    {id:'share_seq', conf:94, pat:/share[\s_-]?seq/i, why:'检出 SHARE-seq 双模态矩阵文件'},
    {id:'cite_seq', conf:94, pat:/cite[\s_-]?seq|\badt\b/i, why:'检出 CITE-seq RNA+蛋白表面标签矩阵'},
    {id:'scatac_seq', conf:94, pat:/scatac|signac/i, why:'检出单细胞 ATAC Peak 矩阵'},
    {id:'sc_proteomics', conf:94, pat:/scope2|sc_proteomics/i, why:'检出单细胞质谱蛋白组定量矩阵'},
    {id:'sc_metabolomics', conf:94, pat:/sc_metabolomics|mtbls|maf/i, why:'检出单细胞代谢组矩阵'},
    {id:'bulk_proteomics', conf:94, pat:/diann|maxquant|protein_intensity|bulk_proteomics|proteingroups/i, why:'检出质谱蛋白组定量表达矩阵 (Bulk)'},
    {id:'maldi_msi', conf:95, pat:/maldi|msi|metaspace|\.imzml/i, why:'检出 MALDI-MSI 空间质谱成像文件'},
    {id:'scrna_seq', conf:90, pat:/scrna|pbmc|filtered_feature_bc_matrix|cellranger|\.h5ad\b|\.h5\b|\.mtx/i, why:'检出标准单细胞表达矩阵文件 (.h5ad / .h5 / .mtx)'}
  ];

  let hit = rules.find(r => r.pat.test(corpus) && PLAT_BY_ID[r.id]);
  const fallbackPlat = PLAT_BY_NAME[impState.platform] || OFFICIAL_PLATFORMS[0];
  const plat = hit ? PLAT_BY_ID[hit.id] : fallbackPlat;
  const platConf = hit ? hit.conf : (list.length ? 82 : 70);
  const platReason = hit ? hit.why : `结合文件扩展名匹配当前平台 ${plat.name}`;

  const firstFile = list[0];
  let batchName = '';
  if (firstFile && firstFile.path) {
    const parts = firstFile.path.split('/').filter(Boolean);
    batchName = parts.length > 1 ? parts[0] : parts[0].replace(/\.(tar\.gz|ome\.tif|nii\.gz|[^.]+)$/i, '');
  }
  if (!batchName || /^(outs|raw_images|spatial)$/i.test(batchName)) {
    batchName = `${plat.id.toUpperCase()}_Batch_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`;
  }

  const bindings = [];
  const pushTag = (typeName, valName) => {
    const t = STATE.types.find(x => x.enabled && x.name === typeName);
    if (!t || bindings.some(b => b.type === typeName)) return;
    const vObj = t.values.find(v => v.on && v.name === valName);
    if (vObj) bindings.push({type: typeName, value: vObj.name});
  };

  if (/mouse|mus[\s_]?musculus|小鼠|c57|balb|mosta/i.test(corpus)) pushTag('物种', '小鼠（Mus musculus）');
  else if (/human|homo[\s_]?sapiens|pat-\d+|\b(crc|brca|lihc|luad|pbmc)\b|结肠|结直肠|乳腺|肺癌|肝癌|患者/i.test(corpus)) pushTag('物种', '人（Homo sapiens）');
  else if (/猪|sus\s*scrofa/i.test(corpus)) pushTag('物种', '猪');

  const patM = corpus.match(/\bpat[-_]?0*([1-5])\b/i);
  if (patM) pushTag('患者', `PAT-00${patM[1]}`);

  const tissueRules = [
    ['结肠', /colon|colorectal|\bcrc\b|结肠|结直肠/i],
    ['胸腺 / 脑', /thymus|brain|gbm|胸腺|脑/i],
    ['乳腺', /breast|\bbrca\b|乳腺/i],
    ['肺', /lung|\bluad\b|nsclc|肺/i],
    ['肝', /liver|\blihc\b|\bhcc\b|肝/i],
    ['肾脏', /kidney|renal|肾/i],
    ['脾脏', /spleen|脾/i],
    ['外周血 PBMC', /pbmc|外周血/i],
    ['淋巴结', /lymph|淋巴结/i],
    ['膀胱', /bladder|膀胱/i]
  ];
  for (const [tVal, re] of tissueRules) {
    if (re.test(corpus)) { pushTag('组织器官', tVal); break; }
  }

  const cohortRules = [
    ['结直肠癌队列', /crc|colorectal|结直肠/i],
    ['乳腺癌队列', /brca|breast|乳腺癌/i],
    ['肺癌发现队列', /lung|luad|nsclc|肺癌/i],
    ['肝癌队列', /lihc|hcc|liver|肝癌/i],
    ['肾脏疾病队列', /kidney|renal|肾脏/i],
    ['小鼠肺发育队列', /mosta|mouse.*(thymus|lung|dev)|小鼠.*(胸腺|发育)/i],
    ['治疗反应队列', /pd-?1|treatment|治疗/i],
    ['健康对照队列', /healthy|control|健康对照/i],
    ['试点研究队列', /pilot|试点/i]
  ];
  for (const [cVal, re] of cohortRules) {
    if (re.test(corpus)) { pushTag('队列', cVal); break; }
  }

  if (/c57bl/i.test(corpus)) pushTag('人群／品系', 'C57BL/6J');
  else if (/balb/i.test(corpus)) pushTag('人群／品系', 'BALB/c');
  if (/pd-?1|免疫治疗/i.test(corpus)) pushTag('处理分组', 'PD-1 免疫治疗组');
  else if (/化疗/i.test(corpus)) pushTag('处理分组', '化疗联合组');
  else if (/对照|control/i.test(corpus)) pushTag('处理分组', '对照组');
  if (/4\s*周|4w|treatment/i.test(corpus)) pushTag('取样时间点', '治疗后 4 周');
  else if (/baseline|基线/i.test(corpus)) pushTag('取样时间点', '基线');

  const tagMap = Object.fromEntries(bindings.map(b => [b.type, b.value]));
  let pairedSample = null;
  if (tagMap['患者'] && tagMap['组织器官']) {
    const isHE = plat.id === 'he_wsi';
    const isST = typeof ST_PAIRABLE_PLATS !== 'undefined' && ST_PAIRABLE_PLATS.has(plat.id);
    if (isHE || isST) {
      pairedSample = STATE.samples.find(s =>
        s.tags?.['患者'] === tagMap['患者'] &&
        s.tags?.['组织器官'] === tagMap['组织器官'] &&
        (isHE ? (typeof ST_PAIRABLE_PLATS !== 'undefined' && ST_PAIRABLE_PLATS.has(s.platform_id)) : s.platform_id === 'he_wsi')
      ) || null;
    }
  }

  const hasMatrix = list.some(f => /\.(h5|h5ad|mtx|gef|tsv|csv|bed|parquet)(\.gz)?$/i.test(f.name));
  const hasImg = list.some(f => /\.(tif|tiff|ome\.tif|qptiff|svs|ndpi|png|jpg|dcm|nii|nii\.gz)$/i.test(f.name));
  const completeness = plat.mode === 'managed_only'
    ? (hasImg ? '完整 (标准影像资产就绪)' : '仅部分文件，建议补充影像体素文件')
    : (hasMatrix && hasImg ? '完整 (矩阵 + 空间/图像配准齐备)' : (hasMatrix ? '矩阵已齐备 (建议配对组织影像)' : '待补充核心定量矩阵'));

  const isProtImg = typeof isSpatialProteomicsPlat === 'function' && isSpatialProteomicsPlat(plat.id);
  const pipelineSummary = plat.mode === 'managed_only'
    ? '元数据与体素标尺核验（仅纳管不筛除）'
    : (isProtImg ? '多通道图像巡检 + 亚细胞定位核验 + 荧光校准' : '分层质控 (QC) + 多尺度分箱 + 空间下游分析');

  const steps = [
    {badge:'文件指纹扫描', text:`扫描 ${list.length} 个文件（${fmtSize(list.reduce((a, f) => a + (f.size || 0), 0))}）· ${platReason}`},
    {badge:'技术路线判定', text:`锁定「${plat.category} / ${plat.omics} / ${plat.name}」（置信度 ${platConf}%）`},
    {badge:'业务标签抽取', text: bindings.length ? `自动提取 ${bindings.length} 项标签：${bindings.map(b => `${b.type}=${b.value}`).join('，')}` : '未从文件名/元信息检出标准队列标签，可手工补充或输入备注后重解析'},
    {badge:'下游联动预检', text: pairedSample ? `找到同标签候选样本「${pairedSample.name}」，入库后可直接发起 H&E × 空转配对` : `推荐入库治理路线：${pipelineSummary}`}
  ];

  return { plat, batchName, bindings, confidencePct: platConf, pairedSample, completeness, pipelineSummary, steps };
}

function runAgentImportAnalysis(silent = false) {
  if (!impState.files.length && !(impState.agentNote || '').trim()) {
    if (!silent) notify('请先添加上传文件或载入示例样本，再由 Agent 解析填表');
    return;
  }
  const res = analyzeUploadedFilesWithAgent(impState.files, impState.agentNote);
  impState.category = res.plat.category;
  impState.omics = res.plat.omics;
  impState.platform = res.plat.name;
  impState.batchName = res.batchName;
  impState.bindings = res.bindings;
  impState.agentResult = res;
  impState.autoFilledFields = ['batchName', 'category', 'omics', 'platform', 'bindings'];
  renderImportModal();
  if (!silent) notify(`Agent 已识别为「${res.plat.name}」并自动填充 ${res.bindings.length} 项登记标签`);
}

function loadAgentImportDemo(presetKey) {
  const preset = IMP_AGENT_DEMO_PRESETS[presetKey] || IMP_AGENT_DEMO_PRESETS.visium;
  impState.files = preset.files.map(f => ({...f}));
  impState.agentNote = preset.note;
  runAgentImportAnalysis(false);
}

async function handleImportDroppedFiles(fileList) {
  const arr = Array.from(fileList || []);
  if (!arr.length) return;
  let added = 0;
  for (const f of arr) {
    const path = f.webkitRelativePath || f.name;
    if (impState.files.some(x => x.path === path && x.size === f.size)) continue;
    let metaSnippet = '';
    if (/\.(csv|tsv|txt|json)$/i.test(f.name) && f.size > 0 && f.size <= 262144 && typeof f.slice === 'function') {
      try { metaSnippet = (await f.slice(0, 4096).text()).replace(/\s+/g, ' ').slice(0, 400); } catch (e) {}
    }
    impState.files.push({name: f.name, path, size: f.size, source: '本地文件', metaSnippet, localFile:f});
    added++;
  }
  if (impState.mode === 'agent') {
    runAgentImportAnalysis(!added);
  } else {
    renderImportFiles();
  }
}

function renderImportModal() {
  const opts = (arr, cur) => (arr || []).map(x => `<option ${x === cur ? 'selected' : ''}>${esc(x)}</option>`).join('');
  const catOmics = TAXONOMY_10X[impState.category] || {};
  const omicsList = Object.keys(catOmics);
  if (!omicsList.includes(impState.omics)) impState.omics = omicsList[0] || '';
  const platList = catOmics[impState.omics] || [];
  if (!platList.includes(impState.platform)) impState.platform = platList[0] || '';
  const curPlatObj = PLAT_BY_NAME[impState.platform] || OFFICIAL_PLATFORMS[0];
  const isAgentMode = impState.mode !== 'manual';
  const ar = impState.agentResult;
  const totalBytes = impState.files.reduce((a, f) => a + (f.size || 0), 0);
  const aiPill = (field) => impState.autoFilledFields?.includes(field) ? '<span class="imp-ai-pill">Agent 已填</span>' : '';

  const bodyHtml = isAgentMode ? `
    <div class="wb-shell" style="padding:0;border:none;background:transparent">
      <div class="wb-tabs" style="margin-bottom:8px">
        <button type="button" class="wb-tab active" onclick="impState.mode='agent';renderImportModal()">✦ Agent 智能导入（自动识别并填表）</button>
        <button type="button" class="wb-tab" onclick="impState.mode='manual';renderImportModal()">手动登记导入</button>
      </div>

      <div class="wb-edit-bar">
        <div class="wb-tool-grp">
          <button type="button" class="wb-tool-btn ${impState.source === 'local' ? 'active' : ''}" onclick="impState.source='local';renderImportModal()">本地文件 / 拖拽</button>
          <button type="button" class="wb-tool-btn ${impState.source === 'network' ? 'active' : ''}" onclick="impState.source='network';renderImportModal()">共享存储读取</button>
        </div>
        <span class="wb-sep"></span>
        <div class="wb-tool-grp" style="flex:1;flex-wrap:wrap">
          <span style="font-size:11px;color:#64748b">快捷示例触发：</span>
          <button type="button" class="wb-tool-btn" onclick="loadAgentImportDemo('visium')">Visium HD + H&amp;E</button>
          <button type="button" class="wb-tool-btn" onclick="loadAgentImportDemo('codex')">CODEX 58ch</button>
          <button type="button" class="wb-tool-btn" onclick="loadAgentImportDemo('stereo')">Stereo-seq</button>
          <button type="button" class="wb-tool-btn" onclick="loadAgentImportDemo('rush3d')">RUSH3D 影像</button>
        </div>
        <button type="button" class="iqc-agent-btn" onclick="runAgentImportAnalysis(false)">✦ Agent 解析并填表</button>
      </div>

      <div class="wb-workspace">
        <div class="wb-stage">
          <div class="wb-pane">
            <div class="wb-pane-head">
              <strong>1. 上传原始数据或样本目录（上传后 Agent 自动解析元数据并回填右侧登记表）</strong>
              <small>${impState.files.length} 个文件 · ${fmtSize(totalBytes)}</small>
            </div>
            <div class="wb-pane-body">
              <div class="imp-dropzone" id="imp-dropzone"
                ondragover="event.preventDefault();this.classList.add('dragover')"
                ondragleave="this.classList.remove('dragover')"
                ondrop="event.preventDefault();this.classList.remove('dragover');handleImportDroppedFiles(event.dataTransfer.files)">
                <div style="font-size:12.5px;font-weight:600;color:#e2e8f0">拖拽样本文件夹 / 矩阵 / 原始影像到此处，或选择上传入口</div>
                <div style="font-size:11px;color:#94a3b8;margin-top:3px">自动读取路径结构与 CSV/JSON 元信息头，联动识别 31 项技术平台与患者队列标签</div>
                <div style="display:flex;justify-content:center;gap:8px;margin-top:9px;flex-wrap:wrap">
                  ${impState.source === 'network'
                    ? `<button type="button" class="primary btn-ico" onclick="openStorageBrowser()">${SVG_ICO.folder}<span>浏览网络共享存储</span></button>`
                    : `<button type="button" class="primary btn-ico" onclick="$('#localfiles').click()">${SVG_ICO.file}<span>选择本地文件</span></button><button type="button" class="wb-tool-btn btn-ico" onclick="$('#localdir').click()">${SVG_ICO.folder}<span>选择样本目录</span></button>`}
                </div>
              </div>
              <div class="filelist" id="imp-filelist" style="margin-top:10px;max-height:195px"></div>
              <div style="margin-top:10px">
                <label style="display:block;font-size:11px;color:#94a3b8;margin-bottom:4px">科研备注补充（可选 · Agent 会结合备注文字修正患者/队列/处理分组）</label>
                <div style="display:flex;gap:6px">
                  <input id="imp-agent-note" class="wb-input" placeholder="例如：PAT-002 乳腺癌队列 PD-1 免疫治疗后 4 周样本…" value="${esc(impState.agentNote || '')}" oninput="impState.agentNote=this.value">
                  <button type="button" class="wb-tool-btn" style="white-space:nowrap" onclick="runAgentImportAnalysis(false)">按备注重解析</button>
                </div>
              </div>
            </div>
          </div>

          <div class="wb-pane">
            <div class="wb-pane-head">
              <strong>2. Agent 智能识别推理链路与入库预检</strong>
              <small>${ar ? `识别置信度 ${ar.confidencePct}% · ${esc(ar.completeness)}` : '等待上传样本或载入示例'}</small>
            </div>
            <div class="wb-pane-body">
              ${ar ? `
                <div class="imp-agent-trace">
                  ${ar.steps.map(st => `<div class="imp-trace-step"><span class="imp-trace-badge">${esc(st.badge)}</span><span>${esc(st.text)}</span></div>`).join('')}
                </div>
                ${ar.pairedSample ? `
                  <div class="imp-special-note hest" style="margin-top:8px;padding:8px 10px;font-size:11.5px">
                    <div><strong>🔗 发现 H&amp;E / 空转候选：</strong>与已入库样本 <code>${esc(ar.pairedSample.name)}</code> 共享同一患者与器官标签，确认导入后可在「数据治理」直接发起对齐与 Patch 切图。</div>
                  </div>` : ''}
                ${typeof isSpatialProteomicsPlat === 'function' && isSpatialProteomicsPlat(curPlatObj.id) ? `
                  <div class="imp-special-note imgqc" style="margin-top:8px;padding:8px 10px;font-size:11.5px">
                    <strong>✦ 空间蛋白多通道图像质控就绪：</strong>入库后可直接触发通道 SNR、亚细胞定位校验与荧光值校准。
                  </div>` : ''}
              ` : `
                <div class="imp-agent-trace" style="border-left-color:#334155">
                  <div class="imp-trace-step"><span class="imp-trace-badge" style="color:#94a3b8;border-color:#334155;background:transparent">待命</span><span>选择文件、拖拽样本目录或点击上方快捷示例，Agent 将自动推断数据类别、技术平台、批次命名与业务标签并回填右侧表单。</span></div>
                </div>
              `}
            </div>
          </div>
        </div>

        <aside class="wb-inspector">
          <div class="wb-sec">
            <div class="wb-sec-title"><span>登记信息自动回填（支持人工核改）</span>${aiPill('batchName')}</div>
            <div class="wb-field-row">
              <label>样本批次名称</label>
              <input id="imp-batch-name" class="wb-input" placeholder="由 Agent 自动推断或手动输入" value="${esc(impState.batchName || '')}" oninput="impState.batchName=this.value">
            </div>
            <div class="wb-field-row">
              <label>数据类别 ${aiPill('category')}</label>
              <select class="wb-select" onchange="impState.category=this.value;impState.omics=Object.keys(TAXONOMY_10X[this.value])[0];impState.platform=TAXONOMY_10X[this.value][impState.omics][0];renderImportModal()">${opts(Object.keys(TAXONOMY_10X), impState.category)}</select>
            </div>
            <div class="wb-field-row">
              <label>${impState.category === '影像数据' ? '影像类型' : '组学类型'} ${aiPill('omics')}</label>
              <select class="wb-select" onchange="impState.omics=this.value;impState.platform=TAXONOMY_10X[impState.category][this.value][0];renderImportModal()">${opts(omicsList, impState.omics)}</select>
            </div>
            <div class="wb-field-row">
              <label>技术平台 ${aiPill('platform')}</label>
              <select class="wb-select" onchange="impState.platform=this.value;renderImportModal()">${opts(platList, impState.platform)}</select>
            </div>
          </div>

          <div class="wb-sec">
            <div class="wb-sec-title"><span>业务标签绑定 (${impState.bindings.length} 项)</span>${aiPill('bindings')}</div>
            <div id="imp-bindings"></div>
          </div>

          <div class="wb-sec">
            <div class="wb-sec-title"><span>入库预检摘要</span><span>${esc(curPlatObj.id)}</span></div>
            <div class="wb-kv">
              <div><span>识别文件数量</span><strong>${impState.files.length} 个 (${fmtSize(totalBytes)})</strong></div>
              <div><span>推荐治理路线</span><strong>${esc(curPlatObj.mode === 'managed_only' ? '仅纳管与标尺校验' : '全流程分层 QC 治理')}</strong></div>
              <div><span>跨模态候选</span><strong style="color:${ar?.pairedSample ? '#34d399' : '#94a3b8'}">${ar?.pairedSample ? esc(ar.pairedSample.id) : '无匹配 / 待配对'}</strong></div>
              <div><span>置信度</span><strong style="color:#38bdf8">${ar ? `${ar.confidencePct}%` : '—'}</strong></div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  ` : `
    <div class="wb-tabs" style="margin-bottom:14px">
      <button type="button" class="wb-tab" onclick="impState.mode='agent';renderImportModal()">✦ Agent 智能导入（自动识别并填表）</button>
      <button type="button" class="wb-tab active" onclick="impState.mode='manual';renderImportModal()">手动登记导入</button>
    </div>

    <div class="imp-section">
      <div class="imp-sectitle"><span class="imp-num">1</span>数据类型</div>
      <div class="grid3">
        <div>
          <label class="formlabel">数据类别</label>
          <select class="field" style="width:100%" onchange="impState.category=this.value;impState.omics=Object.keys(TAXONOMY_10X[this.value])[0];impState.platform=TAXONOMY_10X[this.value][impState.omics][0];renderImportModal()">${opts(Object.keys(TAXONOMY_10X), impState.category)}</select>
        </div>
        <div>
          <label class="formlabel">${impState.category === '影像数据' ? '影像类型' : '组学类型'}</label>
          <select class="field" style="width:100%" onchange="impState.omics=this.value;impState.platform=TAXONOMY_10X[impState.category][this.value][0];renderImportModal()">${opts(omicsList, impState.omics)}</select>
        </div>
        <div>
          <label class="formlabel">技术平台</label>
          <select class="field" style="width:100%" onchange="impState.platform=this.value;renderImportModal()">${opts(platList, impState.platform)}</select>
        </div>
      </div>
      <div class="imp-hint">根据数据类别自动联动组学类型与接入平台，覆盖全部 ${OFFICIAL_PLATFORMS.length} 项技术路线。</div>
      ${typeof isSpatialProteomicsPlat === 'function' && isSpatialProteomicsPlat(curPlatObj.id) ? `
        <div class="imp-special-note imgqc">
          <strong>✦ 空间蛋白原始图像接入就绪：</strong>支持直接上传多通道荧光原始下机图像（<code>.qptiff / .ome.tif / .mcd / .svs</code>），入库后可由 Agent 触发 <strong>多通道图像质控引擎</strong> 逐 Marker 定性巡检、对照 <strong>亚细胞定位参考知识库</strong> 排查假阳性并完成荧光值校准。
        </div>` : ''}
    </div>

    <div class="imp-section">
      <div class="imp-sectitle"><span class="imp-num">2</span>上传数据</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
        <div class="switch">
          <button type="button" class="${impState.source === 'local' ? 'on' : ''}" onclick="impState.source='local';renderImportModal()">本地文件</button>
          <button type="button" class="${impState.source === 'network' ? 'on' : ''}" onclick="impState.source='network';renderImportModal()">网络存储文件</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="quiet" onclick="loadPlatformSampleFiles()">＋ 载入当前平台标准文件清单</button>
          <button type="button" class="iqc-agent-btn" onclick="runAgentImportAnalysis(false)">✦ Agent 根据已选文件自动填表</button>
        </div>
      </div>
      ${impState.source === 'network' ? '<div class="sourcebox" style="margin-bottom:10px">共享数据存储中心 · <span class="mono">/cellos-atlas/file-library</span>（支持递归选择整个样本目录）</div>' : ''}
      <div class="filelist" id="imp-filelist"></div>
      <div class="imp-hint">按相对路径保留原始目录结构，系统自动识别矩阵、空间坐标、多通道荧光原始图、H&amp;E 切片及统计指标。</div>
    </div>

    <div class="imp-section">
      <div class="imp-sectitle"><span class="imp-num">3</span>业务标签与候选 H&amp;E 关联 <small style="margin-left:6px;font-weight:400">（选填 · 同标签仅用于查找候选）</small></div>
      ${typeof ST_PAIRABLE_PLATS !== 'undefined' && ST_PAIRABLE_PLATS.has(curPlatObj.id) ? `
        <div class="imp-special-note hest">
          <div>
            <strong>🔗 H&amp;E 候选图像：</strong>
            绑定与已上传 H&amp;E 切片相同的<code>患者 / 组织器官 / 队列</code>标签后，请到「测序与图像匹配」核对切片与标识。
          </div>
          <button type="button" class="quiet" style="color:#7c3aed;font-weight:650;white-space:nowrap" onclick="impState.bindings=[{type:'患者',value:'PAT-001'},{type:'组织器官',value:'结肠'},{type:'队列',value:'结直肠癌队列'}];renderImportBindings();notify('已一键复用已上传 H&E 切片标签 (PAT-001 · 结肠 · 结直肠癌队列)')">✦ 一键复用已传 H&amp;E 标签 (PAT-001)</button>
        </div>` : ''}
      <div id="imp-bindings"></div>
      <div class="imp-hint">同一标签类型最多绑定一个值；同患者+同器官标签将自动关联多次上传的 H&amp;E 与空间转录资产。</div>
    </div>
  `;

  modal(
    '导入数据',
    isAgentMode ? '上传或拖拽样本文件，Agent 自动解析技术路线、批次命名与业务标签并回填右侧登记表单。' : '选择数据类型、上传本地或共享存储文件，并按需绑定业务标签。',
    bodyHtml,
    `<small style="margin-right:auto" id="imp-filecount"></small><button onclick="closeModal()">取消</button><button class="primary" onclick="confirmImport()">确认导入</button>`,
    'import-modal'
  );
  renderImportFiles();
  renderImportBindings();
}

function renderImportFiles() {
  const el = $('#imp-filelist');
  if (!el) return;
  if (impState.files.length) {
    el.innerHTML = `
      <table class="data-table">
        <thead><tr><th>文件名</th><th>文件大小</th><th>文件类型</th><th style="width:48px">操作</th></tr></thead>
        <tbody>
          ${impState.files.map((f, i) => `<tr>
            <td><div style="display:flex;align-items:center;gap:8px">${getFileNodeIcon(f)}<div><strong>${esc(f.name)}</strong><small>${esc(f.path)}</small></div></div></td>
            <td class="num-tab muted">${fmtSize(f.size)}</td>
            <td class="muted">${esc(classifyFileType(f.name))}</td>
            <td><button type="button" class="quiet" title="移除" onclick="impState.files.splice(${i},1);renderImportFiles()">×</button></td>
          </tr>`).join('')}
        </tbody>
      </table>
      <div class="append-files">
        ${impState.source === 'network'
          ? `<button type="button" class="btn-ico" onclick="openStorageBrowser()">${SVG_ICO.folder}<span>继续浏览网络存储</span></button>`
          : `<button type="button" class="btn-ico" onclick="$('#localfiles').click()">${SVG_ICO.file}<span>添加文件</span></button><button type="button" class="btn-ico" onclick="$('#localdir').click()">${SVG_ICO.folder}<span>添加目录</span></button>`}
      </div>
    `;
  } else {
    el.innerHTML = `
      <div class="empty" style="padding:28px 20px">
        <div class="empty-symbol">${SVG_ICO.upload}</div>
        <div style="font-weight:550;color:var(--ink)">选择需要导入的数据</div>
        <small style="display:block;margin-top:6px">支持多选表达矩阵、空间坐标、高分辨率影像及辅助元数据文件</small>
        <div class="empty-actions">
          ${impState.source === 'network'
            ? `<button type="button" class="primary btn-ico" onclick="openStorageBrowser()">${SVG_ICO.folder}<span>浏览网络存储</span></button>`
            : `<button type="button" class="primary btn-ico" onclick="$('#localfiles').click()">${SVG_ICO.file}<span>选择文件</span></button><button type="button" class="btn-ico" onclick="$('#localdir').click()">${SVG_ICO.folder}<span>选择目录</span></button>`}
        </div>
      </div>
    `;
  }
  const fc = $('#imp-filecount');
  if (fc) fc.textContent = `已选择 ${impState.files.length} 个文件`;
}

function loadPlatformSampleFiles() {
  impState.files = sampleFilesForPlatform(impState.platform);
  renderImportFiles();
  notify(`已载入 ${impState.platform} 标准文件清单（${impState.files.length} 个文件）`);
}

function openStorageBrowser() {
  networkCurrent = networkFind('/共享数据/空间组学/CRC_001_VisiumHD/outs') || NETWORK_ROOT;
  networkExpanded = new Set(['/共享数据','/共享数据/空间组学','/共享数据/空间组学/CRC_001_VisiumHD','/共享数据/空间组学/CRC_001_VisiumHD/outs']);
  networkChecked = new Set();
  $('#overlay').insertAdjacentHTML('beforeend', `
    <div class="modalcover" id="storagecover" style="z-index:60" onclick="if(event.target===this)$('#storagecover').remove()">
      <div class="modal storage-modal" role="dialog" aria-modal="true" aria-label="选择网络存储文件">
        <div class="modalhead">
          <div><h2>选择网络存储文件</h2><p style="margin:3px 0 0;font-size:12px" class="muted">浏览共享存储目录，勾选单个文件或整个样本目录（目录内文件自动递归选中）。</p></div>
          <button class="close" onclick="$('#storagecover').remove()">×</button>
        </div>
        <div class="modalbody">
          <div class="storage-browser">
            <div class="storage-tree" id="network-tree"></div>
            <div class="storage-main">
              <div class="storage-breadcrumb" id="network-path"></div>
              <div class="storage-items" id="network-items"></div>
            </div>
          </div>
          <div class="storage-bottom">
            <span class="muted">共享数据存储中心 · /cellos-atlas/file-library</span>
            <span id="network-selected" class="num-tab" style="font-weight:600;color:var(--blue-600)"></span>
          </div>
        </div>
        <div class="modalfoot">
          <button onclick="$('#storagecover').remove()">取消</button>
          <button class="primary" onclick="applyStorageSelection()">确认选择</button>
        </div>
      </div>
    </div>
  `);
  renderNetworkBrowser();
}

function networkNavigate(path) { networkCurrent = networkFind(path) || NETWORK_ROOT; networkExpanded.add(path); renderNetworkBrowser(); }
function networkExpand(path) { networkExpanded.has(path) ? networkExpanded.delete(path) : networkExpanded.add(path); renderNetworkBrowser(); }
function toggleNetworkNode(path, on) {
  const node = networkFind(path);
  if (!node) return;
  for (const f of networkLeaves(node)) on ? networkChecked.add(f.path) : networkChecked.delete(f.path);
  renderNetworkBrowser();
}
function networkToggleAll(on) {
  for (const n of networkCurrent.children || []) {
    for (const f of networkLeaves(n)) on ? networkChecked.add(f.path) : networkChecked.delete(f.path);
  }
  renderNetworkBrowser();
}

function renderNetworkBrowser() {
  const treeHtml = (n, depth) => {
    if (!n.children) return '';
    return `<div class="tree-node ${networkCurrent.path === n.path ? 'active' : ''}" style="padding-left:${depth * 14 + 6}px" onclick="networkNavigate('${esc(n.path)}')">
      <button type="button" class="tree-arrow" onclick="event.stopPropagation();networkExpand('${esc(n.path)}')">${networkExpanded.has(n.path) ? '▾' : '▸'}</button>
      ${prettyFileIcon('folder')}<span>${esc(n.name)}</span>
    </div>${networkExpanded.has(n.path) ? n.children.map(c => treeHtml(c, depth + 1)).join('') : ''}`;
  };
  $('#network-tree').innerHTML = treeHtml(NETWORK_ROOT, 0);
  const children = networkCurrent.children || [];
  $('#network-path').textContent = networkCurrent.path.split('/').filter(Boolean).join(' / ');
  $('#network-items').innerHTML = `
    <table>
      <thead><tr><th style="width:34px"><input type="checkbox" id="network-all" onchange="networkToggleAll(this.checked)"></th><th>名称</th><th>大小</th><th>类型</th></tr></thead>
      <tbody>
        ${children.map(n => {
          const leaves = networkLeaves(n);
          const count = leaves.filter(f => networkChecked.has(f.path)).length;
          return `<tr>
            <td><input type="checkbox" data-network-path="${esc(n.path)}" ${count === leaves.length && count ? 'checked' : ''} onchange="toggleNetworkNode('${esc(n.path)}',this.checked)"></td>
            <td><div class="storage-name" ${n.children ? `onclick="networkNavigate('${esc(n.path)}')"` : ''}>${getFileNodeIcon(n)}<span>${esc(n.name)}</span>${n.children ? '<small style="margin-left:auto">›</small>' : ''}</div></td>
            <td class="num-tab muted">${n.children ? '—' : fmtSize(n.size)}</td>
            <td class="muted">${n.children ? '文件夹' : classifyFileType(n.name)}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
    ${children.length ? '' : '<div class="empty" style="margin:12px">此目录为空</div>'}
  `;
  document.querySelectorAll('[data-network-path]').forEach(el => {
    const leaves = networkLeaves(networkFind(el.dataset.networkPath));
    const count = leaves.filter(f => networkChecked.has(f.path)).length;
    el.indeterminate = count > 0 && count < leaves.length;
  });
  const all = children.flatMap(networkLeaves);
  const selCnt = all.filter(f => networkChecked.has(f.path)).length;
  const allCb = $('#network-all');
  if (allCb) { allCb.checked = all.length > 0 && all.length === selCnt; allCb.indeterminate = selCnt > 0 && selCnt < all.length; }
  $('#network-selected').textContent = `已选 ${networkChecked.size} 个文件`;
}

function applyStorageSelection() {
  if (!networkChecked.size) return notify('请先勾选文件或目录');
  let added = 0;
  for (const path of networkChecked) {
    const f = networkFind(path);
    if (f && !impState.files.some(x => x.path === path)) {
      impState.files.push({name:f.name, path, size:f.size, source:'网络存储文件'});
      added++;
    }
  }
  $('#storagecover')?.remove();
  if (impState.mode === 'agent') {
    runAgentImportAnalysis(false);
  } else {
    renderImportFiles();
    notify(`已添加 ${added} 个网络存储文件`);
  }
}

// Searchable Business Tag Comboboxes (Exact BioMap Interaction Model)
let activeTagCombo = null;
function addImportBinding() {
  if (impState.bindings.length >= STATE.types.filter(t => t.enabled).length) return notify('所有可用标签类型均已添加');
  impState.bindings.push({type:'', value:''});
  renderImportBindings();
}
function tagComboMarkup(i, kind, value, disabled) {
  return `<div class="tag-combo">
    <button type="button" class="tag-combo-trigger" id="tag-trigger-${i}-${kind}" aria-haspopup="listbox" aria-expanded="false" ${disabled ? 'disabled' : ''} onclick="toggleTagCombo(${i},'${kind}')">
      <span class="${value ? '' : 'muted'}">${esc(value || (kind === 'type' ? '选择标签类型' : '选择标签值'))}</span>
      <span class="ico muted">${SVG_ICO.chevron}</span>
    </button>
    <div id="tag-menu-${i}-${kind}" class="combo-popover hidden"></div>
  </div>`;
}
function renderImportBindings() {
  activeTagCombo = null;
  const el = $('#imp-bindings');
  if (!el) return;
  const addBtn = `<button type="button" class="btn-ico" style="color:var(--blue-600)" onclick="addImportBinding()">${SVG_ICO.plus}<span>添加标签</span></button>`;
  if (impState.bindings.length) {
    el.innerHTML = impState.bindings.map((b, i) => `<div class="tagrow">${tagComboMarkup(i, 'type', b.type, false)}${tagComboMarkup(i, 'value', b.value, !b.type)}<button type="button" class="quiet" aria-label="移除标签" onclick="impState.bindings.splice(${i},1);renderImportBindings()">×</button></div>`).join('') + addBtn;
  } else {
    el.innerHTML = `<div class="empty" style="padding:22px 18px"><div class="empty-symbol">${SVG_ICO.tag}</div><div style="font-weight:550;color:var(--ink)">未添加业务标签</div><small style="display:block;margin-top:6px">点击添加后，可搜索并选择标签类型及对应标签值</small><div class="empty-actions">${addBtn}</div></div>`;
  }
}
function closeTagCombo() {
  if (!activeTagCombo) return;
  const {i, kind} = activeTagCombo;
  const menu = $(`#tag-menu-${i}-${kind}`), trigger = $(`#tag-trigger-${i}-${kind}`);
  if (menu) menu.classList.add('hidden');
  if (trigger) { trigger.classList.remove('open'); trigger.setAttribute('aria-expanded', 'false'); }
  activeTagCombo = null;
}
function toggleTagCombo(i, kind) {
  if (activeTagCombo?.i === i && activeTagCombo.kind === kind) { closeTagCombo(); return; }
  closeTagCombo();
  activeTagCombo = {i, kind};
  const menu = $(`#tag-menu-${i}-${kind}`), trigger = $(`#tag-trigger-${i}-${kind}`);
  menu.classList.remove('hidden');
  trigger.classList.add('open'); trigger.setAttribute('aria-expanded', 'true');
  menu.innerHTML = `<div class="combo-search-wrap"><input id="tag-search" placeholder="搜索${kind === 'type' ? '标签类型' : '标签值'}…" autocomplete="off" oninput="filterTagCombo(this.value)" onkeydown="tagSearchKey(event)"></div><div class="combo-options" id="tag-combo-options" role="listbox"></div><div class="tag-combo-footer">单选 · 选择后自动回填</div>`;
  filterTagCombo('');
  $('#tag-search')?.focus();
  const body = menu.closest('.modalbody');
  if (body) { const mr = menu.getBoundingClientRect(), br = body.getBoundingClientRect(); if (mr.bottom > br.bottom) body.scrollTop += mr.bottom - br.bottom + 14; }
}
function tagComboChoices() {
  if (!activeTagCombo) return [];
  const {i, kind} = activeTagCombo;
  if (kind === 'type') return STATE.types.filter(t => t.enabled && !impState.bindings.some((b, j) => j !== i && b.type === t.name)).map(t => ({name:t.name, id:t.id}));
  return (STATE.types.find(t => t.name === impState.bindings[i].type)?.values || []).filter(v => v.on).map(v => ({name:v.name, id:v.id}));
}
function filterTagCombo(q) {
  if (!activeTagCombo) return;
  const {i, kind} = activeTagCombo;
  const current = kind === 'type' ? impState.bindings[i].type : impState.bindings[i].value;
  const choices = tagComboChoices().filter(x => (x.name + ' ' + x.id).toLowerCase().includes(q.trim().toLowerCase()));
  $('#tag-combo-options').innerHTML = choices.length
    ? choices.map(x => `<button type="button" class="combo-option ${x.name === current ? 'chosen' : ''}" role="option" data-choice="${esc(x.name)}" onclick="pickTagCombo(this.dataset.choice)"><span>${esc(x.name)}</span><span>${x.name === current ? '✓' : ''}</span></button>`).join('')
    : '<div class="combo-noresult">没有匹配的选项</div>';
}
function pickTagCombo(value) {
  if (!activeTagCombo) return;
  const {i, kind} = activeTagCombo;
  closeTagCombo();
  if (kind === 'type') { if (impState.bindings[i].type !== value) impState.bindings[i] = {type:value, value:''}; }
  else impState.bindings[i].value = value;
  renderImportBindings();
  $(`#tag-trigger-${i}-${kind}`)?.focus();
}
function tagSearchKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeTagCombo(); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); $('#tag-combo-options .combo-option')?.focus(); }
  else if (e.key === 'Enter') { e.preventDefault(); $('#tag-combo-options .combo-option')?.click(); }
}
document.addEventListener('click', e => { if (activeTagCombo && !e.target.closest('.tag-combo')) closeTagCombo(); });

function confirmImport() {
  if (!impState.files.length) return notify('请先选择至少一个文件');
  if (impState.bindings.some(b => !b.type || !b.value)) return notify('请补全已添加的标签行，或移除未填写的行');
  const p = PLAT_BY_NAME[impState.platform] || OFFICIAL_PLATFORMS[0];
  const id = 'IMP-' + (++STATE.seq);
  const tags = Object.fromEntries(impState.bindings.map(b => [b.type, b.value]));
  const firstParts = impState.files[0].path.split('/').filter(Boolean);
  const pathBatch = firstParts.length > 1 ? firstParts[Math.min(2, firstParts.length - 2)] : firstParts[0];
  const batchName = (impState.batchName || '').trim() || pathBatch || p.id;
  STATE.raw.unshift({
    id, name: batchName, category: p.category, omics: p.omics,
    platform: p.name, platform_id: p.id, tags, files: impState.files.map(f => ({...f})),
    time: new Date().toLocaleString('zh-CN', {hour12:false}), status: '已登记 · 待治理'
  });
  addAudit(impState.agentResult ? 'Agent 智能导入' : '数据导入', id, `登记 ${batchName} (${p.name} · ${impState.files.length} 个文件)`);
  closeModal(); STATE.page = 'governance'; STATE.govTab = 'raw'; renderApp();
  notify(`已登记导入批次 ${id}（${batchName} · 共 ${impState.files.length} 个文件）`);
}

function toggleTagValState(valId) {
  const t = STATE.types[STATE.selectedTagType];
  if (!t) return;
  const item = t.values.find(x => x.id === valId);
  if (item) {
    item.on = !item.on;
    renderTagsTab();
    notify(`已${item.on ? '启用' : '停用'}标签值：${item.name}`);
  }
}
function renderTagsTab() {
  const t = STATE.types[STATE.selectedTagType];
  const vs = t.values.filter(v => (v.name + ' ' + v.id).toLowerCase().includes(STATE.valQuery.toLowerCase()));
  $('#gov-content').innerHTML = `
    <div class="notice">平台数据按独立检测结果登记；业务标签用于描述患者、队列与组织等元信息，支持跨数据集检索。</div>
    <div class="workspace">
      <div class="card">
        <div class="cardhead"><h2>标签类型</h2><button class="primary" style="padding:3px 9px" onclick="openNewTagType()">＋</button></div>
        <div>${STATE.types.map((x, i) => `<div class="type ${STATE.selectedTagType === i ? 'selected' : ''}" onclick="STATE.selectedTagType=${i};renderTagsTab()"><div><strong>${esc(x.name)}</strong> <span class="pill ${x.custom ? 'teal' : 'gray'}" style="font-size:10px">${x.custom ? '自定义' : '系统预置'}</span><small style="display:block">${x.values.length} 个值</small></div></div>`).join('')}</div>
      </div>
      <div class="card detail">
        <div class="toolbar" style="margin-top:0">
          <h2>${esc(t.name)}</h2>
          <input id="tag-val-search" class="search" style="max-width:260px" placeholder="搜索标签值名称或 ID…" value="${esc(STATE.valQuery)}" oninput="STATE.valQuery=this.value;renderTagsTab();const el=$('#tag-val-search');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}">
          <button class="primary" style="margin-left:auto" onclick="openNewTagVal()">＋ 新增标签值</button>
        </div>
        <table class="data-table">
          <thead><tr><th>标签值</th><th>说明</th><th>关联样本</th><th>状态</th><th>操作</th></tr></thead>
          <tbody>${vs.map(v => `<tr><td><strong>${esc(v.name)}</strong><small>${v.id}</small></td><td class="muted">${esc(v.desc || '—')}</td><td><button class="quiet" onclick="STATE.sampleFilters={'${esc(t.name)}':'${esc(v.name)}'};STATE.govTab='samples';renderGovernance()">${sampleCountForTag(t.name, v.name)}</button></td><td><span class="pill ${v.on ? 'pass' : 'gray'}" style="font-size:11px">${v.on ? '启用' : '停用'}</span></td><td><button class="quiet" onclick="toggleTagValState('${esc(v.id)}')">${v.on ? '停用' : '启用'}</button></td></tr>`).join('')}</tbody>
        </table>
      </div>
    </div>
  `;
}
function openNewTagType() { modal('新增标签类型', '创建可用于样本检索与分组的自定义标签。', `<div class="row"><label class="formlabel">标签名称 *</label><input id="nt-n" class="field" style="width:100%"></div>`, `<button onclick="closeModal()">取消</button><button class="primary" onclick="const n=$('#nt-n').value.trim();if(n){STATE.types.push({name:n,id:'custom_'+(++STATE.seq),custom:true,enabled:true,values:[]});STATE.selectedTagType=STATE.types.length-1;closeModal();renderTagsTab();notify('标签类型已创建')}">创建</button>`, 'small'); }
function openNewTagVal() { const t = STATE.types[STATE.selectedTagType]; modal('新增标签值', `所属类型：${t.name}`, `<div class="row"><label class="formlabel">标签值名称 *</label><input id="nv-n" class="field" style="width:100%"></div>`, `<button onclick="closeModal()">取消</button><button class="primary" onclick="const n=$('#nv-n').value.trim();if(n){STATE.types[STATE.selectedTagType].values.push({name:n,id:'VAL-'+(++STATE.seq),desc:'',on:true});closeModal();renderTagsTab();notify('标签值已保存')}">保存</button>`, 'small'); }

// ==================== 3. SHARED TISSUE GRID LOADER & CSV EXPORT ====================
async function ensureRealTissueGrid() {
  if (STATE.realTissueGrid) return STATE.realTissueGrid;
  const d = await fetchRealJSON('./real-assets/platform-reports/public_visium_crc/public-v1/8.json');
  if (d?.grid?.after?.umi) STATE.realTissueGrid = {umi: d.grid.after.umi, genes: d.grid.after.genes, side: d.grid.side || 16, rho: d.association?.rho || 0.9476, labels: d.association?.labels || ['COL3A1', 'COL1A1']};
  return STATE.realTissueGrid;
}

function exportSimMatrix(mode, gene) {
  const rows = [['cell_id','cell_type',`${gene}_before`,`${gene}_after`,'GZMB_after','cytotoxic_score']];
  for (let i = 1; i <= 30; i++) rows.push([`CELL_${i}`, i%2?'Tumor':'CD8_T', (2.5+(i%4)*0.6).toFixed(2), (0.2+(i%3)*0.4).toFixed(2), (3.8+(i%5)*0.3).toFixed(2), (0.68+(i%4)*0.05).toFixed(3)]);
  downloadCSV(`SCUT_${mode}_${gene}_matrix.csv`, rows);
  addAudit('矩阵导出', gene, `导出 ${mode} 表达矩阵 CSV`);
  notify('表达矩阵 CSV 已导出');
}

function openRegModel() {
  modal('Skills 标准化新模型注册', '符合开源合规与标准推理协议的模型注册后可供 Agent 调度。', `<div class="row"><label class="formlabel">模型名称 *</label><input id="mn" class="field" style="width:100%" placeholder="如：SCUT-CellChat-v2"></div><div class="row"><label class="formlabel">Skills Manifest JSON</label><textarea class="field" style="width:100%;height:95px;font-family:var(--font-mono)">{"skill_id":"scut_custom","protocol":"HTTP/JSON","license":"Apache-2.0"}</textarea></div>`, `<button onclick="closeModal()">取消</button><button class="primary" onclick="const n=$('#mn').value.trim();if(n){STATE.models.push({id:'MOD-0'+(STATE.models.length+1),name:n,version:'v1.0.0',category:'自定义扩展',license:'Apache-2.0',source:'用户扩展 (Skills)',status:'运行中',invocations:0,scenarios:'用户通过 Skills 协议接入的推理服务',input:'{sample_id}',output:'{result}'});addAudit('模型注册',n,'Skills 模板注册');closeModal();renderModels();notify('扩展模型已上线')}">注册上线</button>`, 'small');
}

function renderAudit() {
  const rbac = [
    ['系统管理员 (演示账号)','系统管理员','未来技术学院·时空组学平台','全平台读写 / 模型注册 / 审计','在线'],
    ['李明 (生信工程师)','高级研究员','未来技术学院·时空组学平台','多平台治理 / 质控调参','在线'],
    ['科研用户 A','普通科研用户','未来技术学院·生物信息团队','样本分析 / Agent / 虚拟推演','在线'],
    ['临床协作用户','受控访问员','合作医学研究团队','脱敏影像阅览 / ROI 复核（只读）','离线']
  ];
  $('#page-root').innerHTML = `
    <div class="heading"><div><h1>权限管理与操作审计</h1></div><button class="btn-ico" onclick="downloadCSV('SCUT_Audit.csv',[['用户','角色','所属团队','操作','对象','详情','时间'],...STATE.audits.map(a=>[a.user,a.role,a.lab,a.action,a.target,a.detail,a.time])])">${SVG_ICO.download}<span>导出审计日志</span></button></div>
    <div class="tx-section"><div class="tx-section-head"><h3>多用户与多项目权限矩阵 (RBAC)</h3></div><table class="data-table"><thead><tr><th>用户</th><th>角色</th><th>所属团队</th><th>权限范围</th><th>状态</th></tr></thead><tbody>${rbac.map(u=>`<tr><td><strong>${u[0]}</strong></td><td><span class="pill" style="font-size:11px">${u[1]}</span></td><td>${u[2]}</td><td class="muted">${u[3]}</td><td><span class="pill ${u[4]==='在线'?'pass':'gray'}" style="font-size:11px">${u[4]}</span></td></tr>`).join('')}</tbody></table></div>
    <div class="tx-section"><div class="tx-section-head"><h3>操作审计日志（${STATE.audits.length} 条）</h3></div><table class="data-table"><thead><tr><th>时间</th><th>操作人</th><th>动作</th><th>目标</th><th>详情</th></tr></thead><tbody>${STATE.audits.map(a=>`<tr><td><small>${esc(a.time)}</small></td><td><strong>${esc(a.user)}</strong></td><td><span class="pill" style="font-size:11px">${esc(a.action)}</span></td><td><strong>${esc(a.target)}</strong></td><td class="muted">${esc(a.detail)}</td></tr>`).join('')}</tbody></table></div>
  `;
}

const TITLES = {home:'首页总览',governance:'数据治理',prediction:'组学补齐与预测',simulation:'虚拟细胞推演',agent:'Agent 智能分析',models:'模型管理与扩展',audit:'权限与操作审计'};

// Subtle Cross-Stage Context Handoff Helpers
function handoffToPrediction(sampleId) {
  if (typeof PRED_STATE !== 'undefined' && sampleId) {
    if (typeof PRED_SAMPLE_IDS === 'undefined' || PRED_SAMPLE_IDS.includes(sampleId)) PRED_STATE.sampleId = sampleId;
  }
  STATE.predTab = 'cross';
  goPage('prediction');
  if (sampleId) notify(`已携带样本 ${sampleId} 进入组学补齐与预测`);
}
function handoffToSimulation(sampleId, targetGene) {
  if (typeof VC_STATE !== 'undefined') {
    if (sampleId && typeof isGovernedSTSample === 'function' && isGovernedSTSample(sampleId)) {
      VC_STATE.sampleId = sampleId;
    }
    if (targetGene && typeof VC_GENE_PROFILES !== 'undefined' && VC_GENE_PROFILES[targetGene]) {
      VC_STATE.gene = targetGene;
    }
    VC_STATE.mode = 'perturb';
  }
  goPage('simulation');
  if (sampleId) notify(`已携带样本 ${sampleId} 进入虚拟细胞推演`);
}
function handoffPerturbToAgent(sampleId, gene) {
  if (typeof AGENT_STUDIO_STATE !== 'undefined') {
    AGENT_STUDIO_STATE.sampleId = sampleId || 'SMP-001';
    AGENT_STUDIO_STATE.activeView = 'chat';
  }
  goPage('agent');
  setTimeout(() => {
    const inp = $('#ag-in');
    if (inp) {
      inp.value = `已完成样本 ${sampleId || 'SMP-001'} 的数据治理、组学补齐与 ${gene || 'COL1A1'} 虚拟扰动分析，请联动标准化模型 Skills 汇总关键结论并核验模型版本。`;
      sendAgent('全链路总结与靶点循证');
    }
  }, 60);
}

function goPage(p) { if (typeof hideCanvasTip === 'function') hideCanvasTip(); STATE.page = p; renderApp(); }
function renderApp() {
  document.body.classList.toggle('home-stellaris', STATE.page === 'home');
  document.body.classList.toggle('page-agent', STATE.page === 'agent');
  document.querySelectorAll('.nav[data-page]').forEach(el => el.classList.toggle('active', el.dataset.page === STATE.page));
  $('#crumb-current').textContent = TITLES[STATE.page] || '首页总览';
  if (STATE.page === 'home') renderHome();
  else if (STATE.page === 'governance') renderGovernance();
  else if (STATE.page === 'prediction') renderPrediction();
  else if (STATE.page === 'simulation') renderSimulation();
  else if (STATE.page === 'agent') renderAgent();
  else if (STATE.page === 'models') renderModels();
  else renderAudit();
}

document.addEventListener('DOMContentLoaded', () => {
  ['localfiles', 'localdir'].forEach(id => {
    const el = $('#' + id);
    if (!el) return;
    el.addEventListener('change', async e => {
      await handleImportDroppedFiles(e.target.files);
      e.target.value = '';
    });
  });
  // Shareable Deep-Link Routing via URL Query Parameters
  try {
    const q = new URLSearchParams(window.location.search);
    const qPage = q.get('page');
    const qSample = q.get('sample');
    const qTab = q.get('tab');
    const qMode = q.get('mode');
    if (qSample && typeof PRED_STATE !== 'undefined') PRED_STATE.sampleId = qSample;
    if (qSample && typeof VC_STATE !== 'undefined' && typeof isGovernedSTSample === 'function' && isGovernedSTSample(qSample)) {
      VC_STATE.sampleId = qSample;
      if (qSample === 'SMP-002') VC_STATE.gene = 'Ccl19';
      else if (qSample === 'SMP-004') VC_STATE.gene = 'ERBB2';
      else if (qSample === 'SMP-003' || qSample === 'SMP-010') VC_STATE.gene = qSample === 'SMP-010' ? 'Cd274' : 'CD274';
    }
    if (qSample && typeof AGENT_STUDIO_STATE !== 'undefined') AGENT_STUDIO_STATE.sampleId = qSample;
    if (qTab && typeof STATE !== 'undefined') {
      if (['cross', 'state', 'roi'].includes(qTab)) STATE.predTab = qTab;
      if (qTab === 'skills' && typeof AGENT_STUDIO_STATE !== 'undefined') AGENT_STUDIO_STATE.modelsTab = 'skills';
    }
    if(qPage==='governance' && qTab==='pairs'){SpatialAssets.open(STATE.samples.some(s=>s.id===qSample)?qSample:'');return;}
    if(qPage==='simulation' && qMode==='protein'){ProteinLoop.open(STATE.samples.some(s=>s.id===qSample&&isSpatialProteomicsPlat(s.platform_id))?qSample:'SMP-008');return;}
    if (qMode && typeof VC_STATE !== 'undefined' && ['perturb', 'add', 'move', 'organ3d', 'models'].includes(qMode)) {
      VC_STATE.mode = qMode;
    }
    if (q.get('detail') === '1' && qSample) {
      renderApp();
      openSampleDetail(qSample);
      return;
    }
    if (q.get('report') === '1' && qSample && typeof openOfficialReport === 'function') {
      STATE.page = 'governance';
      renderApp();
      openOfficialReport(qSample, qTab || 'qc');
      return;
    }
    if (q.get('hest') === '1' && typeof openHESTPairingModal === 'function') {
      STATE.page = 'governance';
      renderApp();
      if (typeof _HEST_STATE !== 'undefined') {
        _HEST_STATE.workMode = qMode === 'patch' ? 'patch_8um' : 'stardist_sc';
      }
      openHESTPairingModal(qSample || 'SMP-001');
      return;
    }
    const qImport = q.get('import');
    if (qImport && typeof openImport === 'function') {
      STATE.page = 'governance';
      renderApp();
      openImport(qImport === 'manual' ? 'manual' : 'agent');
      const qDemo = q.get('demo');
      if (qDemo && typeof loadAgentImportDemo === 'function') loadAgentImportDemo(qDemo);
      return;
    }
    if (qPage && TITLES[qPage]) {
      STATE.page = qPage;
    }
    renderApp();
    if (qPage === 'agent' && q.get('demo') === '1' && typeof runConcurrent5 === 'function') {
      runConcurrent5();
    }
    return;
  } catch (e) {}
  renderApp();
});
