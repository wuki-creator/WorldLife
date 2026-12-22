// 21-Platform Official QC Specs, Literature Scoring Basis & Editable Pipeline Algorithm Library
const ALGO_LIBRARY = {
  qc: [
    {id:'spotsweeper', name:'SpotSweeper (局部空间 MAD 离群检测)', lang:'Python / R', codeUrl:'./real-assets/workflows-qc/qc/metrics.py', params:'k_neighbors=36, nmads=3.0', desc:'执行 qc/metrics.py::local_mad 识别空间邻域局部低复杂度与高线粒体离群单元。'},
    {id:'binning_qc', name:'Spatial-QC-Bin-3.0 计数守恒分箱与基准评分', lang:'Python', codeUrl:'./real-assets/workflows-qc/qc/binning.py', params:'origin="fixed", rule="floor((x-x0)/w)"', desc:'执行 qc/binning.py 与 scoring/benchmark.py 完成多尺度方格聚合与三段式评分。'},
    {id:'osca_3mad', name:'OSCA 3-MAD (同批次 log 尺度过滤)', lang:'Python', codeUrl:'./real-assets/workflows-qc/qc/metrics.py', params:'nmads=3.0, log_scale=True', desc:'对文库大小、检出特征数与背景占比执行同批次 3-MAD 客观统计过滤。'},
    {id:'miqc', name:'miQC (单细胞完整性混合回归)', lang:'R / Bioconductor', codeUrl:'./real-assets/workflows-qc/qc/providers.R', params:'posterior_cutoff=0.75', desc:'执行 qc/providers.R::miqc 拟合基因数与线粒体比例双成分混合模型。'},
    {id:'xoa_q20', name:'XOA Phred Q20 + 负控码字过滤', lang:'Python', codeUrl:'./real-assets/workflows-qc/qc/metrics.py', params:'min_qv=20, max_neg_rate=0.01', desc:'执行 qc/metrics.py::qv_pass & negative_controls 筛选高置信原位解码转录本。'},
    {id:'cylinter', name:'CyLinter / HistoQC / CATALYST 成像质控', lang:'Python', codeUrl:'./real-assets/workflows-qc/qc/metrics.py', params:'usable_area=True, tre_um=True', desc:'执行 usable_area / spill_compensation / tre_um 核验组织可用面积、金属串扰与配准误差。'},
    {id:'signac_qc', name:'Signac FRiP + TSS 富集质控', lang:'Python / R', codeUrl:'./real-assets/workflows-qc/qc/metrics.py', params:'min_frip=0.15, min_tss=2.0', desc:'执行 frip 与 tss_window_ratio 核验峰内片段比例、TSS 富集与核小体周期。'},
    {id:'cosmx_fov_qc', name:'CosMx FOV 光学信号与阴性探针质控', lang:'Python / AtoMx', codeUrl:'./real-assets/workflows-qc/qc/metrics.py', params:'min_tx_per_cell=20, max_negprob_prop=0.05', desc:'统计单 FOV/细胞转录本数、阴性探针假阳性占比与核边界畸变并过滤低质量 FOV。'},
    {id:'dicom_ome_verify', name:'DICOM / OME-TIFF 影像元数据与体素标尺核验', lang:'Python / OpenSlide', codeUrl:'./real-assets/workflows-qc/qc/metrics.py', params:'verify_pixel_spacing=True, check_orientation=True', desc:'核验医学影像与全切片扫描物理分辨率 (µm/px)、体素方向矩阵及标签完整性（仅纳管不筛除）。'}
  ],
  norm: [
    {id:'log1p_1e4', name:'Total-Count 1e4 + Log1p (Scanpy)', lang:'Python', codeUrl:'./real-assets/workflows-qc/downstream/scanpy_leiden.py', params:'target_sum=10000, n_top_genes=2000', desc:'执行 Scanpy 预处理模块完成文库深度归一化、log1p 变换与高变基因筛选。'},
    {id:'sctransform', name:'SCTransform v2 (正则化负二项回归)', lang:'R / Seurat', codeUrl:'./real-assets/workflows-qc/downstream/providers.R', params:'vst.flavor="v2", n_features=3000', desc:'基于方差稳定变换消除测序深度混杂效应。'},
    {id:'tfidf_lsi', name:'TF-IDF + LSI (染色质开放性归一化)', lang:'R / Signac', codeUrl:'./real-assets/workflows-qc/downstream/providers.R', params:'n_components=50, drop_dim1=True', desc:'执行 Signac 流程完成空间 ATAC / scATAC 稀疏峰矩阵潜语义索引。'},
    {id:'clr_dsb', name:'RNA Log1p + ADT dsb 背景噪声标化', lang:'R / dsb', codeUrl:'./real-assets/workflows-qc/qc/providers.R', params:'denoise_counts=True, use_isotype=True', desc:'执行 qc/providers.R::dsb 对 ADT 蛋白计数进行背景噪声建模标化。'},
    {id:'rna_atac_dual_norm', name:'RNA Log1p + ATAC TF-IDF/LSI 双模态归一化', lang:'R / Signac+Seurat', codeUrl:'./real-assets/workflows-qc/downstream/providers.R', params:'rna_scale=10000, atac_lsi=2:30', desc:'分别对同细胞 RNA 计数执行 SCTransform/Log1p 及对 ATAC Peak 矩阵执行 TF-IDF 潜语义索引。'},
    {id:'od_deconv', name:'Ruifrok-Johnston H-DAB 光学密度去卷积', lang:'Python / OpenSlide', codeUrl:'./real-assets/workflows-qc/downstream/ion_image.py', params:'stain_matrix="H-DAB", od_offset=0.05', desc:'将明场 IHC RGB 像素投影至苏木精-DAB 光密度空间并输出核质着色强度定量指标。'},
    {id:'log2_lfq_vsn', name:'Log2 LFQ / VSN 方差稳定质谱蛋白标化', lang:'R / MSstats+VSN', codeUrl:'./real-assets/workflows-qc/downstream/providers.R', params:'norm="vsn", impute="MinProb", fdr=0.01', desc:'对 LC-MS/MS 与单细胞质谱肽段/蛋白定量执行中位数中心化与方差稳定变换 (VSN)。'},
    {id:'arcsinh_ms', name:'Arcsinh / TIC 归一 (蛋白与质谱)', lang:'Python', codeUrl:'./real-assets/workflows-qc/downstream/ion_image.py', params:'cofactor=5.0, tic_norm=True', desc:'适用于 IMC/CODEX 多通道强度及 MALDI-MSI 质谱离子流归一化。'}
  ],
  cluster: [
    {id:'leiden', name:'Scanpy Leiden 图社区聚类', lang:'Python', codeUrl:'./real-assets/workflows-qc/downstream/scanpy_leiden.py', params:'n_neighbors=15, resolution=0.8', desc:'执行 downstream/scanpy_leiden.py 构建 kNN 邻接图与 Leiden 模块度聚类。'},
    {id:'louvain', name:'Louvain 聚类 (Seurat)', lang:'R / Seurat', codeUrl:'./real-assets/workflows-qc/downstream/providers.R', params:'dims=1:30, resolution=0.5', desc:'经典多层级图聚类算法，计算高效稳定。'},
    {id:'kmeans_pca', name:'Centered PCA + K-means (embedding)', lang:'Python', codeUrl:'./real-assets/workflows-qc/downstream/analysis.py', params:'n_pcs=20, n_clusters=6', desc:'执行 downstream/analysis.py::embedding 完成中心化 PCA 降维与稳定分群。'},
    {id:'wnn_cluster', name:'Seurat WNN 加权最近邻联合聚类', lang:'R / Seurat', codeUrl:'./real-assets/workflows-qc/downstream/providers.R', params:'modality1="RNA", modality2="ADT/ATAC"', desc:'执行 downstream/providers.R::wnn 自动学习双模态权重并执行联合聚类。'}
  ],
  domain: [
    {id:'banksy', name:'BANKSY 空间域识别', lang:'R / BANKSY', codeUrl:'./real-assets/workflows-qc/downstream/providers.R', params:'lambda=0.8, k_geom=15', desc:'执行 downstream/providers.R::banksy 融合自身表达与空间邻域表征划分组织域（domain 默认 λ=0.8）。'},
    {id:'stagate', name:'STAGATE 图注意力空间域模型', lang:'Python / PyTorch', codeUrl:'./real-assets/workflows-qc/downstream/analysis.py', params:'rad_cutoff=150, hidden_dims=[512,30]', desc:'基于空间图注意力自编码器学习低维表征并识别连续组织域。'},
    {id:'spagcn', name:'SpaGCN (融合 H&E 形态与表达)', lang:'Python / PyTorch', codeUrl:'./real-assets/workflows-qc/downstream/analysis.py', params:'p=0.5, histo_weight=1.0', desc:'图卷积网络联合基因表达、空间坐标与组织学图像像素特征。'},
    {id:'bayesspace', name:'BayesSpace 贝叶斯空间聚类', lang:'R / Bioconductor', codeUrl:'./real-assets/workflows-qc/downstream/providers.R', params:'q=6, gamma=2.0, nrep=10000', desc:'采用空间马尔可夫随机场先验增强连续空间域平滑性。'},
    {id:'graphst', name:'GraphST 自监督对比图学习', lang:'Python / PyTorch', codeUrl:'./real-assets/workflows-qc/downstream/analysis.py', params:'epochs=600, alpha=10', desc:'图神经网络对比学习，兼顾空间域识别与批次整合。'}
  ],
  annot: [
    {id:'rctd', name:'RCTD 参考单细胞去卷积 (spacexr)', lang:'R / spacexr', codeUrl:'./real-assets/workflows-qc/downstream/providers.R', params:'doublet_mode="full"', desc:'执行 downstream/providers.R::rctd 推断混合空间单元的细胞类型组成比例。'},
    {id:'singler', name:'SingleR 单细胞参考相关性注释', lang:'R / Bioconductor', codeUrl:'./real-assets/workflows-qc/downstream/providers.R', params:'ref="BlueprintEncode"', desc:'执行 downstream/providers.R::singler 完成单细胞/分割细胞级自动注释。'},
    {id:'cell2loc', name:'Cell2location 贝叶斯空间去卷积', lang:'Python / PyTorch', codeUrl:'./real-assets/workflows-qc/downstream/analysis.py', params:'N_cells_per_location=8', desc:'层级贝叶斯模型将单细胞参考图谱高灵敏度映射至空间位置。'},
    {id:'celltypist', name:'CellTypist 免疫细胞自动注释', lang:'Python', codeUrl:'./real-assets/workflows-qc/downstream/analysis.py', params:'majority_voting=True', desc:'基于大规模免疫与组织参考模型实现高速单细胞自动标注。'},
    {id:'tangram', name:'Tangram 深度学习单细胞空间映射', lang:'Python / PyTorch', codeUrl:'./real-assets/workflows-qc/downstream/analysis.py', params:'mode="cells", num_epochs=500', desc:'将单细胞转录组对齐到空间切片并实现未测基因跨模态补齐。'},
    {id:'metaspace_annot', name:'METASPACE 同位素精细结构 FDR 注释', lang:'Python / METASPACE', codeUrl:'./real-assets/workflows-qc/downstream/ion_image.py', params:'database="HMDB-v4", fdr=0.10, ppm=3.0', desc:'基于精确质荷比与同位素精细结构匹配得分对 MALDI-MSI 空间离子执行 FDR ≤ 10% 代谢物注释。'}
  ],
  assoc: [
    {id:'spearman_coexpr', name:'空间共表达与分组差异 (paired_features)', lang:'Python', codeUrl:'./real-assets/workflows-qc/downstream/analysis.py', params:'method="spearman", fdr<0.05', desc:'执行 downstream/analysis.py::paired_features 与 quantify.py::group_compare。'},
    {id:'squidpy_nhood', name:'空间邻域富集置换检验 (neighbourhood)', lang:'Python', codeUrl:'./real-assets/workflows-qc/downstream/analysis.py', params:'n_perms=1000, radius_um=50', desc:'执行 downstream/analysis.py::neighbourhood 计算细胞亚群共定位与排斥 Z-score。'},
    {id:'commot', name:'COMMOT 最优传输空间细胞通讯', lang:'Python / COMMOT', codeUrl:'./real-assets/workflows-qc/downstream/analysis.py', params:'database="CellChat", dis_thr=500', desc:'基于集体最优传输推断受空间距离约束的配体-受体信号流向。'},
    {id:'scimap_pixie', name:'scimap / Pixie 空间免疫表型与微环境邻域互作', lang:'Python / scimap', codeUrl:'./real-assets/workflows-qc/downstream/analysis.py', params:'method="radius", radius_um=30, n_perms=1000', desc:'面向 CODEX / IMC / COMET 多重空间蛋白定量细胞表执行邻域免疫富集与肿瘤-免疫交界交互检验。'},
    {id:'signac_link', name:'Signac Peak-Gene 关联与 Motif 富集', lang:'R / Signac', codeUrl:'./real-assets/workflows-qc/downstream/providers.R', params:'method="link_peaks+motifs"', desc:'执行 downstream/providers.R::link_peaks & motifs 解析顺式调控网络。'},
    {id:'msstats', name:'MSstats / METASPACE 差异丰度与离子成像', lang:'R / Python', codeUrl:'./real-assets/workflows-qc/downstream/providers.R', params:'fdr=0.10, lfc_thr=1.0', desc:'执行 downstream/providers.R::msstats 与 ion_image.py 完成差异定量与空间成像。'}
  ]
};

function makePipelineFor(p) {
  if (p.mode === 'managed_only') {
    return [
      {id:'n1', step:'01 影像元数据与体素标尺核验', role:'qc', algoId:'dicom_ome_verify', customCode:'', customFile:'', enabled:true, params:'verify_pixel_spacing=True, schema_check=True'},
      {id:'n2', step:'02 元数据抽取与业务标签绑定', role:'annot', algoId:'singler', customCode:'', customFile:'', enabled:true, params:'bind_tags=True, catalog_index=True'},
      {id:'n3', step:'03 资产编目入库与跨模态关联', role:'assoc', algoId:'spearman_coexpr', customCode:'', customFile:'', enabled:true, params:'managed_only=True, qc_bypass=True'}
    ];
  }
  const qcMap = {visium_hd:'spotsweeper',stereo_seq:'spotsweeper',cosmx_smi:'cosmx_fov_qc',xenium:'xoa_q20',slide_seq:'spotsweeper',ihc:'cylinter',mic_imc:'cylinter',codex:'cylinter',spatial_atac:'signac_qc',spatial_cite:'osca_3mad',comet:'cylinter',maldi_msi:'osca_3mad',scrna_seq:'miqc',scatac_seq:'signac_qc',sc_multiome:'signac_qc',sc_proteomics:'osca_3mad',sc_metabolomics:'osca_3mad',bulk_proteomics:'osca_3mad'};
  const normMap = {spatial_atac:'tfidf_lsi',scatac_seq:'tfidf_lsi',spatial_cite:'clr_dsb',sc_multiome:'rna_atac_dual_norm',ihc:'od_deconv',mic_imc:'arcsinh_ms',codex:'arcsinh_ms',comet:'arcsinh_ms',maldi_msi:'arcsinh_ms',sc_proteomics:'log2_lfq_vsn',sc_metabolomics:'arcsinh_ms',bulk_proteomics:'log2_lfq_vsn'};
  const clMap = {spatial_cite:'wnn_cluster',sc_multiome:'wnn_cluster',scrna_seq:'kmeans_pca'};
  const anMap = {visium_hd:'rctd',slide_seq:'rctd',stereo_seq:'singler',cosmx_smi:'singler',xenium:'singler',scrna_seq:'singler',maldi_msi:'metaspace_annot'};
  const asMap = {visium_hd:'commot',stereo_seq:'commot',cosmx_smi:'squidpy_nhood',xenium:'squidpy_nhood',codex:'scimap_pixie',mic_imc:'scimap_pixie',ihc:'scimap_pixie',comet:'scimap_pixie',maldi_msi:'msstats',bulk_proteomics:'msstats',sc_proteomics:'msstats'};

  const nodes = [
    {id:'n1', step:'01 分层质控 (QC)', role:'qc', algoId:qcMap[p.id]||'osca_3mad', customCode:'', customFile:'', enabled:true},
    {id:'n2', step:'02 标准化与特征选择', role:'norm', algoId:normMap[p.id]||'log1p_1e4', customCode:'', customFile:'', enabled:true},
    {id:'n3', step:'03 降维与表型聚类', role:'cluster', algoId:clMap[p.id]||'leiden', customCode:'', customFile:'', enabled:true}
  ];
  if (p.category === '空间多组学') {
    nodes.push({id:'n4', step:'04 空间域 / 组织微环境划分', role:'domain', algoId:'banksy', customCode:'', customFile:'', enabled:true});
  }
  nodes.push({id:'n5', step:'05 细胞注释 / 去卷积', role:'annot', algoId:anMap[p.id]||'singler', customCode:'', customFile:'', enabled:true});
  nodes.push({id:'n6', step:'06 差异关联与空间通讯', role:'assoc', algoId:asMap[p.id]||'spearman_coexpr', customCode:'', customFile:'', enabled:true});
  nodes.forEach(nd => {
    const a = (ALGO_LIBRARY[nd.role] || []).find(x => x.id === nd.algoId) || ALGO_LIBRARY[nd.role][0];
    nd.params = nd.params || a.params;
  });
  return nodes;
}

const OFFICIAL_PLATFORMS = [
  {
    code:'01', id:'visium_hd', name:'Visium HD', vendor:'10x Genomics',
    category:'空间多组学', omics:'空间转录组', mode:'multibin',
    officialSoftware:'10x Space Ranger 3.0 · Loupe Browser 8',
    officialDoc:'https://www.10xgenomics.com/support/software/space-ranger/latest',
    nativeUnit:'2 µm 条码方格',
    scoringRef:{
      title:'Spatial-QC-Bin-3.0 + SpotSweeper 局部空间离群评分',
      formula:'综合治理分 = min(同档 QC前分, 同档 QC后分, 过滤保留分)（QC后质量提升不可抵消保留损失）',
      citations:[
        {label:'Totty et al., SpotSweeper, Nature Methods (2025)', url:'https://pubmed.ncbi.nlm.nih.gov/40481362/'},
        {label:'10x Genomics Space Ranger Web Summary 指标规范', url:'https://www.10xgenomics.com/support/software/space-ranger/latest/tutorials/outputs/space-ranger-web-summary'}
      ]
    },
    realData:{
      binBase:'./real-assets/platform-reports/public_visium_crc/public-v1',
      matrixImgBase:'./real-assets/bin-maps/matrices/public_visium_crc/public-v1',
      bins:[{key:'1',label:'2 µm (原生)'},{key:'4',label:'8 µm',rec:true},{key:'8',label:'16 µm'}],
      upstreamJson:'./real-assets/platform-reports/native/public_cytassist_gp.json',
      atlasJson:'./real-assets/platform-reports/native/original_visium_hd.json'
    }
  },
  {
    code:'02', id:'stereo_seq', name:'Stereo-seq', vendor:'STOmics 华大时空',
    category:'空间多组学', omics:'空间转录组', mode:'multibin',
    officialSoftware:'STOmics SAW 8.0 · StereoMap · Stereopy',
    officialDoc:'https://www.stomics.tech/service/saw_8_0/docs/analysis/outputs/html-report.html',
    nativeUnit:'DNB Bin1 (0.5 µm pitch)',
    scoringRef:{
      title:'SAW 多尺度质控 + SpotSweeper & Mesmer 分割一致性',
      formula:'按 Bin10 / Bin20 / Bin50 / Bin100 / Bin200 同掩膜独立评估主信号保留率与局部空间离群率',
      citations:[
        {label:'STOmics SAW 8.0 HTML Report 技术规范', url:'https://www.stomics.tech/service/saw_8_0/docs/analysis/outputs/html-report.html'},
        {label:'Totty et al., SpotSweeper, Nature Methods (2025)', url:'https://pubmed.ncbi.nlm.nih.gov/40481362/'},
        {label:'Greenwald et al., TissueNet / Mesmer, Nature Biotech (2022)', url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9010346/'}
      ]
    },
    realData:{
      binBase:'./real-assets/platform-reports/public_stereo_thymus/public-v1',
      matrixImgBase:'./real-assets/bin-maps/matrices/public_stereo_thymus/public-v1',
      bins:[{key:'10',label:'Bin10 (5 µm)'},{key:'20',label:'Bin20 (10 µm)'},{key:'50',label:'Bin50 (25 µm)',rec:true},{key:'100',label:'Bin100 (50 µm)'},{key:'200',label:'Bin200 (100 µm)'}],
      atlasJson:'./real-assets/platform-reports/native/stereoseq_olfactory_bulb_mouse_whole_transcriptome_bin14_stds0000058_s1.json',
      extraJson:'./real-assets/platform-reports/native/saw_reanalyze_cluster.json'
    }
  },
  {
    code:'03', id:'cosmx_smi', name:'CosMx SMI', vendor:'Bruker / NanoString',
    category:'空间多组学', omics:'空间转录组', mode:'native_atlas',
    officialSoftware:'Bruker AtoMx SIP · NanoString FOV QC',
    officialDoc:'https://nanostring-biostats.github.io/CosMx-Analysis-Scratch-Space/posts/fov-qc/',
    nativeUnit:'单分子 / 分割细胞 / FOV',
    scoringRef:{
      title:'NanoString FOV QC + 阴性探针背景控制 & 分割一致性',
      formula:'按 FOV 统计靶标密度、阴性探针/空白码字背景占比及细胞归属率',
      citations:[
        {label:'NanoString Biostats FOV QC 质控流程', url:'https://nanostring-biostats.github.io/CosMx-Analysis-Scratch-Space/posts/fov-qc/'},
        {label:'FFPE 原位成像平台基准研究, Nature Comms (2025)', url:'https://doi.org/10.1038/s41467-025-64990-y'}
      ]
    },
    realData:{
      nativeJson:'./real-assets/platform-reports/native/geo_gsm9301207.json',
      atlasJson:'./real-assets/platform-reports/native/cosmx_lung_human_prototype_rna960gene_he2022_lung12.json',
      extraJson:'./real-assets/platform-reports/native/cosmx_vendor_team_fov_default.json'
    }
  },
  {
    code:'04', id:'xenium', name:'Xenium', vendor:'10x Genomics',
    category:'空间多组学', omics:'空间转录组', mode:'native_atlas',
    officialSoftware:'10x Xenium Onboard Analysis (XOA v4.0)',
    officialDoc:'https://www.10xgenomics.com/support/software/xenium-onboard-analysis/latest/analysis/xoa-output-analysis-summary',
    nativeUnit:'Phred Q20 单分子 / 细胞核边界',
    scoringRef:{
      title:'10x XOA Phred Q-Score 解码置信度 + 负控码字校验',
      formula:'Q = −10·log₁₀(p_error)，Q20 对应估计错误率 ≤ 0.01；并列评估 Q20 合格率、细胞保留率与负控比',
      citations:[
        {label:'10x XOA Analysis Summary & Decoding Q-Score 技术文档', url:'https://www.10xgenomics.com/support/software/xenium-onboard-analysis/latest/analysis/xoa-output-analysis-summary'},
        {label:'FFPE 原位成像平台基准研究, Nature Comms (2025)', url:'https://doi.org/10.1038/s41467-025-64990-y'}
      ]
    },
    realData:{
      upstreamJson:'./real-assets/platform-reports/native/public_xenium_gp.json',
      atlasJson:'./real-assets/platform-reports/native/xenium_breast_human_breast280_custom33_313gene_rep1.json',
      extraJson:'./real-assets/platform-reports/native/original_xenium.json'
    }
  },
  {
    code:'05', id:'slide_seq', name:'Slide-seq / Slide-seqV2', vendor:'Broad Institute / MacoskoLab',
    category:'空间多组学', omics:'空间转录组', mode:'native_atlas',
    officialSoftware:'slideseq-tools · RCTD (spacexr)',
    officialDoc:'https://github.com/MacoskoLab/slideseq-tools',
    nativeUnit:'10 µm 解码微珠 (Bead)',
    scoringRef:{
      title:'Slide-seqV2 微珠匹配率 + SpotSweeper 局部离群评估',
      formula:'基于 Puck 微珠坐标匹配度、每珠 UMI/基因分布及局部空间 MAD 离群检测',
      citations:[
        {label:'Stickels et al., Slide-seqV2, Nature Biotech (2021)', url:'https://doi.org/10.1038/s41587-020-0739-1'},
        {label:'Totty et al., SpotSweeper, Nature Methods (2025)', url:'https://pubmed.ncbi.nlm.nih.gov/40481362/'}
      ]
    },
    realData:{
      nativeJson:'./real-assets/platform-reports/native/public_slide_beads.json',
      atlasJson:'./real-assets/platform-reports/native/slideseqv2_human_kidney_puck_200903_10.json'
    }
  },
  {
    code:'06', id:'ihc', name:'IHC 明场免疫组化', vendor:'OpenSlide / HistoQC',
    category:'空间多组学', omics:'空间蛋白组', mode:'prd_figures',
    officialSoftware:'OpenSlide · HistoQC',
    officialDoc:'https://github.com/choosehappy/HistoQC',
    nativeUnit:'像素 / 细胞 / 病理 ROI',
    scoringRef:{
      title:'HistoQC 组织可用面积率 + H-DAB 染色向量分离评估',
      formula:'可用面积率 = 有效组织面积 / 输入组织总面积（扣除折叠、失焦、笔迹等伪影并集）',
      citations:[
        {label:'Janowczyk et al., HistoQC, JCO Clinical Cancer Informatics (2019)', url:'https://doi.org/10.1200/CCI.18.00157'},
        {label:'Ruifrok-Johnston H-DAB Color Deconvolution 技术规范', url:'https://github.com/choosehappy/HistoQC'}
      ]
    },
    realData:{nativeJson:'./real-assets/platform-reports/native/public_prd_ihc_er.json'}
  },
  {
    code:'07', id:'mic_imc', name:'MIC (IMC / Hyperion)', vendor:'Standard BioTools',
    category:'空间多组学', omics:'空间蛋白组', mode:'native_atlas',
    officialSoftware:'Hyperion MCD Viewer · steinbock · CATALYST',
    officialDoc:'https://bodenmillergroup.github.io/steinbock/v0.9.0/cli/preprocessing/',
    nativeUnit:'1 µm 激光消融像素 / 核膜分割细胞',
    scoringRef:{
      title:'CATALYST 金属通道串扰补偿残差 + Mesmer 分割一致性',
      formula:'以单染对照估计金属同位素串扰矩阵并做非负求解，控制补偿后受体漏入残差与热点比例',
      citations:[
        {label:'Chevrier et al., Compensation of Signal Spillover, Cell Systems (2018)', url:'https://pubmed.ncbi.nlm.nih.gov/29605184/'},
        {label:'Windhager et al., steinbock / imcRtools, Nature Protocols (2023)', url:'https://bodenmillergroup.github.io/steinbock/v0.9.0/cli/preprocessing/'}
      ]
    },
    realData:{nativeJson:'./real-assets/platform-reports/native/archive_mic.json'}
  },
  {
    code:'08', id:'codex', name:'CODEX / PhenoCycler', vendor:'Akoya Biosciences',
    category:'空间多组学', omics:'空间蛋白组', mode:'prd_figures',
    officialSoftware:'Akoya CODEX Processor · ASHLAR · CyLinter',
    officialDoc:'https://labsyspharm.github.io/cylinter/',
    nativeUnit:'多轮循环荧光细胞 / Tile',
    scoringRef:{
      title:'ASHLAR 循环配准地标误差 TRE + CyLinter 多通道质量复核',
      formula:'独立地标配准误差 TREᵢ = ‖T(xᵢ) − yᵢ‖₂ (µm)，按唯一细胞 ID 求各伪影门并集计算排除占比',
      citations:[
        {label:'Muhlich et al., ASHLAR, Bioinformatics (2022)', url:'https://pubmed.ncbi.nlm.nih.gov/35972352/'},
        {label:'Baker et al., CyLinter, Nature Methods (2024)', url:'https://doi.org/10.1038/s41592-024-02328-0'}
      ]
    },
    realData:{nativeJson:'./real-assets/platform-reports/native/public_prd_codex.json'}
  },
  {
    code:'09', id:'spatial_atac', name:'空间 ATAC-seq', vendor:'DBiT / 固相捕获管线',
    category:'空间多组学', omics:'空间ATAC', mode:'native_atlas',
    officialSoftware:'Spatial_ATAC-seq · Signac · IGV',
    officialDoc:'https://stuartlab.org/signac/articles/pbmc_vignette',
    nativeUnit:'空间微流控交点 / 固相 Spot (20 µm)',
    scoringRef:{
      title:'Signac 峰内片段比例 (FRiP) + TSS 富集度评分',
      formula:'FRiP = 落入固定峰并集的唯一有效片段数 / 全部唯一有效片段数；TSS 中心信号按侧翼背景归一',
      citations:[
        {label:'Stuart et al., Signac, Nature Methods (2021)', url:'https://doi.org/10.1038/s41592-021-01282-5'},
        {label:'Deng et al., Spatial-ATAC-seq, Nature (2022)', url:'https://doi.org/10.1038/s41586-022-05094-1'}
      ]
    },
    realData:{
      nativeJson:'./real-assets/platform-reports/native/public_solid_atac.json',
      extraJson:'./real-assets/platform-reports/native/public_spatial_atac_rna.json'
    }
  },
  {
    code:'10', id:'spatial_cite', name:'空间 CITE-seq / Stereo-CITE', vendor:'DBiT / STOmics / Seurat WNN',
    category:'空间多组学', omics:'空间CITE-seq', mode:'native_atlas',
    officialSoftware:'Hiplex_proteome · STOmics SAW · Seurat WNN · dsb',
    officialDoc:'https://satijalab.org/seurat/articles/weighted_nearest_neighbor_analysis',
    nativeUnit:'共条码 RNA + ADT 空间像素',
    scoringRef:{
      title:'双模态共同保留率 + dsb ADT 背景噪声模型',
      formula:'共同保留率 = 双模态均通过 QC 的配对条码数 / 两模态候选条码并集数；ADT 结合空白/同型对照标化',
      citations:[
        {label:'Liu et al., Spatial-CITE-seq, Nature Biotech (2023)', url:'https://doi.org/10.1038/s41587-023-01676-0'},
        {label:'Mulè et al., dsb Background Model, Nature Comms (2022)', url:'https://doi.org/10.1038/s41467-022-29356-8'}
      ]
    },
    realData:{
      nativeJson:'./real-assets/platform-reports/native/public_spatial_cite.json',
      extraJson:'./real-assets/platform-reports/native/public_stereo_cite.json'
    }
  },
  {
    code:'11', id:'comet', name:'COMET 循环免疫荧光', vendor:'Lunaphore',
    category:'空间多组学', omics:'空间蛋白组', mode:'native_atlas',
    officialSoftware:'Lunaphore COMET · ASHLAR · CyLinter',
    officialDoc:'https://lunaphore.com/resource-center/technical-notes/comet-how-to-reduce-and-remove-autofluorescence/',
    nativeUnit:'多轮 seqIF 像素 / 分割细胞',
    scoringRef:{
      title:'ASHLAR 循环配准残差 + COMET 自发荧光校正 & CyLinter',
      formula:'逐轮核染地标残差（µm）联合空白通道自发荧光扣减后信背比（SBR）评估',
      citations:[
        {label:'Lunaphore COMET Autofluorescence Removal 技术规范', url:'https://lunaphore.com/resource-center/technical-notes/comet-how-to-reduce-and-remove-autofluorescence/'},
        {label:'Baker et al., CyLinter, Nature Methods (2024)', url:'https://doi.org/10.1038/s41592-024-02328-0'}
      ]
    },
    realData:{nativeJson:'./real-assets/platform-reports/native/archive_comet.json'}
  },
  {
    code:'12', id:'maldi_msi', name:'MALDI-MSI 空间代谢组', vendor:'METASPACE / Cardinal MSI',
    category:'空间多组学', omics:'空间代谢组', mode:'native_atlas',
    officialSoftware:'METASPACE · Cardinal MSI',
    officialDoc:'https://metaspace2020.org/docs/guides/interpreting-results/understanding-annotation-page.html',
    nativeUnit:'独立全谱像素 (imzML + ibd)',
    scoringRef:{
      title:'METASPACE MSM 评分 + 目标-诱饵代谢物注释 FDR 控制',
      formula:'MSM 综合离子图空间混沌度、同位素谱相似度与同位素空间共定位，以目标-诱饵法控制离子注释 FDR',
      citations:[
        {label:'Palmer et al., FDR-Controlled Metabolite Annotation, Nature Methods (2017)', url:'https://doi.org/10.1038/nmeth.4072'}
      ]
    },
    realData:{nativeJson:'./real-assets/platform-reports/native/archive_maldi_msi.json'}
  },
  {
    code:'13', id:'scrna_seq', name:'单细胞转录组 (scRNA-seq)', vendor:'10x Genomics',
    category:'单细胞多组学', omics:'单细胞RNA', mode:'native_atlas',
    officialSoftware:'10x Cell Ranger · Scanpy · miQC',
    officialDoc:'https://www.10xgenomics.com/support/software/cell-ranger/latest/analysis/outputs/cr-outputs-web-summary-count',
    nativeUnit:'细胞条码 (Cell Barcode)',
    scoringRef:{
      title:'miQC 单细胞完整性后验概率 + OSCA 3-MAD 过滤规范',
      formula:'对每细胞检出基因数与线粒体占比拟合混合回归模型，输出细胞受损后验概率并结合同批 3-MAD 阈值',
      citations:[
        {label:'Hippen et al., miQC, PLOS Computational Biology (2021)', url:'https://doi.org/10.1371/journal.pcbi.1009290'},
        {label:'10x Cell Ranger Web Summary 指标指南', url:'https://www.10xgenomics.com/support/software/cell-ranger/latest/analysis/outputs/cr-outputs-web-summary-count'}
      ]
    },
    realData:{nativeJson:'./real-assets/platform-reports/native/archive_scrna.json'}
  },
  {
    code:'14', id:'scatac_seq', name:'单细胞 ATAC (scATAC-seq)', vendor:'10x Genomics',
    category:'单细胞多组学', omics:'单细胞ATAC', mode:'native_atlas',
    officialSoftware:'10x Cell Ranger ATAC · Signac',
    officialDoc:'https://www.10xgenomics.com/support/software/cell-ranger-atac/latest/analysis/outputs/web-summary',
    nativeUnit:'单细胞核条码 (Nucleus)',
    scoringRef:{
      title:'Signac FRiP + TSS 富集度 & 核小体周期质控',
      formula:'基于去重唯一片段评估峰内片段占比（FRiP）、TSS 中心切点富集倍比及核小体带状分布',
      citations:[
        {label:'Stuart et al., Signac, Nature Methods (2021)', url:'https://doi.org/10.1038/s41592-021-01282-5'},
        {label:'10x Cell Ranger ATAC Web Summary 技术规范', url:'https://www.10xgenomics.com/support/software/cell-ranger-atac/latest/analysis/outputs/web-summary'}
      ]
    },
    realData:{nativeJson:'./real-assets/platform-reports/native/archive_scatac.json'}
  },
  {
    code:'15', id:'sc_multiome', name:'单细胞 Multiome (RNA+ATAC)', vendor:'10x Genomics',
    category:'单细胞多组学', omics:'单细胞RNA＋ATAC', mode:'native_atlas',
    officialSoftware:'10x Cell Ranger ARC · Seurat WNN · Signac',
    officialDoc:'https://www.10xgenomics.com/support/software/cell-ranger-arc/latest/tutorials/outputs/web-summary',
    nativeUnit:'同核双模态条码',
    scoringRef:{
      title:'Cell Ranger ARC 双模态保留率 + Signac FRiP/TSS',
      formula:'同核条码分别满足 RNA (UMI/MT%) 与 ATAC (片段/FRiP/TSS) 双侧标准，统计共同保留率',
      citations:[
        {label:'10x Cell Ranger ARC Web Summary 技术规范', url:'https://www.10xgenomics.com/support/software/cell-ranger-arc/latest/tutorials/outputs/web-summary'},
        {label:'Hao et al., Seurat WNN, Cell (2021)', url:'https://satijalab.org/seurat/articles/weighted_nearest_neighbor_analysis'}
      ]
    },
    realData:{
      nativeJson:'./real-assets/platform-reports/native/archive_sc_multiome.json',
      extraJson:'./real-assets/platform-reports/native/archive_sc_rna_protein.json'
    }
  },
  {
    code:'16', id:'sc_proteomics', name:'单细胞质谱蛋白组', vendor:'SCoPE2 / scp',
    category:'单细胞多组学', omics:'单细胞质谱蛋白', mode:'prd_figures',
    officialSoftware:'scp (medianCVperCell) · SCoPE2 · MSstats',
    officialDoc:'https://uclouvain-cbio.github.io/scp/reference/medianCVperCell.html',
    nativeUnit:'单细胞 / TMT 通道',
    scoringRef:{
      title:'scp 同一蛋白内肽段一致性 medianCVperCell',
      formula:'在正值线性定量层计算同一蛋白组内多条肽段变异系数 CV，再对每个单细胞取中位数评估定量一致性',
      citations:[
        {label:'Gatto et al., Initial Recommendations for Single-Cell Proteomics, Nature Methods (2023)', url:'https://pubmed.ncbi.nlm.nih.gov/36864200/'},
        {label:'scp medianCVperCell 技术文档', url:'https://uclouvain-cbio.github.io/scp/reference/medianCVperCell.html'}
      ]
    },
    realData:{nativeJson:'./real-assets/platform-reports/native/public_prd_scope2.json'}
  },
  {
    code:'17', id:'sc_metabolomics', name:'单细胞质谱代谢组', vendor:'MZmine 3 / mQACC',
    category:'单细胞多组学', omics:'单细胞质谱代谢', mode:'prd_figures',
    officialSoftware:'MZmine 3 · mQACC',
    officialDoc:'https://mzio.io/mzmine/',
    nativeUnit:'单细胞 / DI-MS 进样孔',
    scoringRef:{
      title:'mQACC 重复 QC 特征变异度 RSD',
      formula:'RSD = 100 × 样本标准差 / 均值（仅适用于同单位正值线性强度，直接进样数据不计算色谱 RT 漂移）',
      citations:[
        {label:'Broadhurst et al., Guidelines for QC in Metabolomics, Metabolomics (2018)', url:'https://pubmed.ncbi.nlm.nih.gov/29805336/'},
        {label:'Schmid et al., MZmine 3, Nature Biotech (2023)', url:'https://doi.org/10.1038/s41587-023-01690-2'}
      ]
    },
    realData:{nativeJson:'./real-assets/platform-reports/native/public_prd_mtbls11091.json'}
  },
  {
    code:'18', id:'bulk_proteomics', name:'Bulk 质谱蛋白组', vendor:'DIA-NN / MSstats',
    category:'Bulk组学', omics:'质谱蛋白组', mode:'native_atlas',
    officialSoftware:'DIA-NN 1.9 · MaxQuant · MSstats',
    officialDoc:'https://github.com/vdemichev/DiaNN',
    nativeUnit:'样本 / LC-MS/MS 进样',
    scoringRef:{
      title:'DIA-NN 前体/蛋白组鉴定 q 值 (FDR ≤ 1%) + 技术重复 CV',
      formula:'q 值对应达到该鉴定阈值时目标-诱饵法估计的最小 FDR，联合样本完整率与重复 CV 综合评估',
      citations:[
        {label:'Demichev et al., DIA-NN, Nature Methods (2020)', url:'https://doi.org/10.1038/s41592-019-0638-x'},
        {label:'MSstats 蛋白差异定量框架', url:'https://msstats.org/'}
      ]
    },
    realData:{nativeJson:'./real-assets/platform-reports/native/archive_bulk_ms.json'}
  },
  {
    code:'19', id:'he_wsi', name:'H&E 数字病理', vendor:'OpenSlide / HistoQC',
    category:'影像数据', omics:'H&E', mode:'managed_only',
    officialSoftware:'OpenSlide · HistoQC',
    officialDoc:'https://openslide.org/formats/',
    nativeUnit:'WSI 金字塔瓦片 / ROI',
    scoringRef:{
      title:'仅纳管（免组学 QC 评分）',
      formula:'核验切片可读性、物理像素标尺 (µm/px) 与金字塔层级，不生成组学过滤总分',
      citations:[{label:'OpenSlide WSI 格式规范', url:'https://openslide.org/formats/'}]
    },
    realData:{nativeJson:'./real-assets/platform-reports/native/archive_he.json'}
  },
  {
    code:'20', id:'mri', name:'MRI / 医学影像', vendor:'DICOM NEMA / 3D Slicer',
    category:'影像数据', omics:'MRI', mode:'managed_only',
    officialSoftware:'DICOM Standard · 3D Slicer',
    officialDoc:'https://www.slicer.org/',
    nativeUnit:'三维体素 (DICOM / NIfTI)',
    scoringRef:{
      title:'仅纳管（免组学 QC 评分 · MRI / 超声医学影像）',
      formula:'核验 DICOM/NIfTI 序列完整性、体素间距与空间方向矩阵（兼容 联影 uMR 9.4T 与临床超声归档），不生成组学过滤总分',
      citations:[{label:'DICOM Image Plane & Spatial Coordinates 标准', url:'https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_c.7.6.2.html'}]
    },
    realData:{nativeJson:'./real-assets/platform-reports/native/archive_ultrasound.json'}
  },
  {
    code:'21', id:'rush3d', name:'RUSH3D 光场影像', vendor:'RUSH3D / OME-XML / napari',
    category:'影像数据', omics:'RUSH3D光场图像', mode:'managed_only',
    officialSoftware:'RUSH3D Reconstruction · napari',
    officialDoc:'https://github.com/yuanlong-o/RUSH3D',
    nativeUnit:'原始光场帧 / XYZCT 体素',
    scoringRef:{
      title:'仅纳管（免组学 QC 评分）',
      formula:'核验 XYZCT 五维轴序、物理标尺与 PSF 标定配对完整性，不生成组学过滤总分',
      citations:[{label:'RUSH3D 光场重构开源实现', url:'https://github.com/yuanlong-o/RUSH3D'}]
    },
    realData:{}
  }
];

const PLAT_BY_ID = Object.fromEntries(OFFICIAL_PLATFORMS.map(p => [p.id, p]));
const PLAT_BY_NAME = Object.fromEntries(OFFICIAL_PLATFORMS.map(p => [p.name, p]));
const TAXONOMY_10X = {};
OFFICIAL_PLATFORMS.forEach(p => {
  if (!TAXONOMY_10X[p.category]) TAXONOMY_10X[p.category] = {};
  if (!TAXONOMY_10X[p.category][p.omics]) TAXONOMY_10X[p.category][p.omics] = [];
  TAXONOMY_10X[p.category][p.omics].push(p.name);
});

// Store per-platform editable pipelines in memory
const USER_PIPELINES = {};
function getPipelineForPlatform(platId) {
  if (!USER_PIPELINES[platId]) USER_PIPELINES[platId] = makePipelineFor(PLAT_BY_ID[platId] || OFFICIAL_PLATFORMS[0]);
  return USER_PIPELINES[platId];
}

const REAL_CACHE = {};
async function fetchRealJSON(url) {
  if (!url) return null;
  if (REAL_CACHE[url] !== undefined) return REAL_CACHE[url];
  try {
    const resp = await fetch(url);
    if (!resp.ok) { REAL_CACHE[url] = null; return null; }
    const data = await resp.json();
    REAL_CACHE[url] = data;
    return data;
  } catch (e) { REAL_CACHE[url] = null; return null; }
}
async function fetchOfficialCode(url) {
  if (!url) return '';
  if (REAL_CACHE['TXT:' + url] !== undefined) return REAL_CACHE['TXT:' + url];
  try {
    const resp = await fetch(url);
    if (!resp.ok) return '';
    const txt = await resp.text();
    REAL_CACHE['TXT:' + url] = txt;
    return txt;
  } catch (e) { return ''; }
}
// Spatial Omics (01-12): full spatial QC + multi-bin + downstream + pipeline
// Single-Cell & Bulk Omics (13-18): full Pre/Post-QC + official threshold table + downstream + pipeline
// Imaging Data (19-21): Managed-Only with interactive visual asset previews
OFFICIAL_PLATFORMS.forEach(p => {
  if (p.category === '空间多组学') {
    p.binnable = true;
    if (p.mode !== 'multibin') p.realData.realBinsUrl = `./real-bins/${p.id}.json`;
  } else if (p.category === '单细胞多组学' || p.category === 'Bulk组学') {
    p.mode = 'omics_qc';
    p.binnable = false;
  } else {
    p.mode = 'managed_only';
    p.binnable = false;
  }
});
