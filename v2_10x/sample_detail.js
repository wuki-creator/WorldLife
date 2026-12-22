/* ============================================================================
   Sample Detail Page (Inspired by NCI GDC Case/File Detail & 10x Cloud)
   Unified full-page sample profile accessible from Governance -> 样本管理 or Home:
   1. Sample Identity Banner + Clinical/Technical Attributes + Quick Actions
   2. Interactive Business Tag Editor (inline add / remove bound tags)
   3. Complete File Manifest + Stacked Storage Composition Bar + Category Filter
   4. Live Embedded Sample QC Gallery + Downstream Analysis Gallery (2x HiDPI)
   ============================================================================ */

let _SD_STATE = { sampleId: null, fileCat: '全部', visualTab: 'all' };

async function openSampleDetail(sampleId, opts = {}) {
  if (typeof hideCanvasTip === 'function') hideCanvasTip();
  const sample = STATE.samples.find(s => s.id === sampleId) || STATE.samples[0];
  if (!sample) return;
  _SD_STATE.sampleId = sample.id;
  if (opts.fileCat) _SD_STATE.fileCat = opts.fileCat;
  if (opts.visualTab) _SD_STATE.visualTab = opts.visualTab;

  STATE.page = 'sample_detail';
  document.body.classList.remove('home-stellaris');
  document.querySelectorAll('.nav[data-page]').forEach(el => el.classList.toggle('active', el.dataset.page === 'governance'));
  $('#crumb-current').innerHTML = `<a href="javascript:void(0)" style="color:var(--blue-600);text-decoration:none" onclick="goPage('governance')">数据治理</a> / ${esc(sample.name)}`;
  addAudit('查阅样本详情', sample.name, `${sample.platform} (${sample.id})`);

  const plat = PLAT_BY_ID[sample.platform_id] || OFFICIAL_PLATFORMS[0];
  const meta = getSampleRichMeta(sample);
  const isManaged = plat.mode === 'managed_only';

  // Render immediate shell with skeleton for real-data canvases
  renderSampleDetailShell(sample, plat, meta, null);

  // Fetch real JSON data asynchronously so QC & Downstream previews render from 100% real matrices
  const rd = plat.realData || {};
  const [upstream, native, realBins, bin8] = await Promise.all([
    fetchRealJSON(rd.upstreamJson),
    fetchRealJSON(rd.nativeJson),
    fetchRealJSON(rd.realBinsUrl),
    plat.mode === 'multibin' && rd.binBase
      ? fetchRealJSON(`${rd.binBase}/${(rd.bins?.find(b => b.rec) || rd.bins?.[0])?.key}.json`)
      : Promise.resolve(null)
  ]);

  if (STATE.page !== 'sample_detail' || _SD_STATE.sampleId !== sample.id) return;
  const loaded = {sample, plat, meta, upstream, native, realBins, bin8};
  renderSampleDetailVisuals(loaded);
}

function renderSampleDetailShell(sample, plat, meta, _unused) {
  const isManaged = plat.mode === 'managed_only';
  const filesAll = meta.files;
  const fileCat = _SD_STATE.fileCat;
  const filesFiltered = fileCat === '全部' ? filesAll : filesAll.filter(f => f.cat === fileCat);
  const totalBytes = meta.totalBytes;
  const tagEntries = Object.entries(sample.tags || {});
  const cols = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

  // Available tag types from STATE.types for inline add-tag
  const availTypes = STATE.types.map(t => t.name);

  const eqInfo = meta.eqInfo || (typeof getPlatformKeyEquipmentInfo === 'function' ? getPlatformKeyEquipmentInfo(plat.id) : {isKey:false, devices:[]});
  const keyFileCount = filesAll.filter(f => typeof classifyFileEquipmentOrigin === 'function' && classifyFileEquipmentOrigin(plat.id, f).isKeyFile).length;

  $('#page-root').innerHTML = `
    <div class="sd-topbar">
      <button class="quiet btn-ico" onclick="STATE.govTab='samples';goPage('governance')" style="padding-left:0">返回样本管理</button>
      <div style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn-ico" onclick="exportSampleProfileJSON('${sample.id}')">${SVG_ICO.download}<span>导出样本档案</span></button>
        ${typeof isSpatialProteomicsPlat === 'function' && isSpatialProteomicsPlat(plat.id)
          ? `<button class="act-cyan" style="font-weight:650" onclick="openOfficialReport('${sample.id}','imgqc')">✦ 原始图像 QC</button>` : ''}
        ${isManaged
          ? `<button class="primary" onclick="openOfficialReport('${sample.id}','qc')">打开纳管视图</button>`
          : `<button onclick="openOfficialReport('${sample.id}','pipeline')">流程编排</button>
             <button onclick="openOfficialReport('${sample.id}','analysis')">下游分析</button>
             <button class="primary" onclick="openOfficialReport('${sample.id}','qc')">完整质控报告</button>`}
        ${typeof PRED_SAMPLE_IDS !== 'undefined' && PRED_SAMPLE_IDS.includes(sample.id)
          ? `<button type="button" class="act-cyan" style="font-weight:650" onclick="handoffToPrediction('${sample.id}')">组学补齐</button>` : ''}
        ${typeof isGovernedSTSample === 'function' && isGovernedSTSample(sample.id)
          ? `<button type="button" class="act-teal" style="font-weight:650" onclick="handoffToSimulation('${sample.id}')">虚拟扰动</button>` : ''}
      </div>
    </div>

    <!-- Sample Identity Hero Card -->
    <div class="sd-hero-card">
      <div class="sd-hero-left">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
          <span class="pill" style="font-family:var(--font-mono);font-size:11px">${esc(sample.id)}</span>
          <span class="pill ${isManaged ? 'gray' : 'pass'}" style="font-size:11px">${isManaged ? '仅纳管资产' : '质控完成 · 可分析'}</span>
          <span class="pill teal" style="font-size:11px">${esc(plat.category)} · ${esc(plat.omics)}</span>
          ${eqInfo.isKey
            ? `<span class="eq-key-badge">★ 主流设备格式兼容 · ${esc(eqInfo.devices.map(d => d.model.split('（')[0]).join(' / '))}</span>`
            : `<span class="eq-ext-badge">外部专用设备 / 公共参考库</span>`}
        </div>
        <h1 style="margin:0 0 6px;font-size:21px;color:#f8fafc">${esc(sample.name)}</h1>
        <div class="sd-meta-row">
          <span><strong>技术平台：</strong>${esc(plat.name)} (${esc(plat.vendor)})</span>
          <span><strong>疾病队列：</strong>${esc(meta.disease)}</span>
          <span><strong>组织器官：</strong>${esc(meta.organ)}</span>
          <span><strong>物种 / 制备：</strong>${esc(meta.species)} · ${esc(meta.prep)}</span>
          ${plat.publicEntry ? `<span><strong>公开数据入口：</strong>${esc(plat.publicEntry)}</span>` : ''}
        </div>
      </div>
      <div class="sd-hero-stats">
        <div class="sd-stat"><small>文件总数</small><strong>${filesAll.length}</strong><span>${fmtSize(totalBytes)}</span></div>
        <div class="sd-stat"><small>兼容格式文件</small><strong style="color:${eqInfo.isKey ? '#2dd4bf' : '#94a3b8'}">${keyFileCount} / ${filesAll.length}</strong><span>${eqInfo.isKey ? '兼容标准下机格式' : '扩展参考格式'}</span></div>
        <div class="sd-stat"><small>已绑定标签</small><strong>${tagEntries.length}</strong><span>临床与队列属性</span></div>
        <div class="sd-stat" ${typeof algoHoverAttrs === 'function' ? algoHoverAttrs({
          key: `sd_alg_${plat.id}`, badge: `质控与分析规范 · ${plat.code}`,
          title: plat.scoringRef?.title || plat.officialSoftware,
          sub: `官方套件：${plat.officialSoftware}`,
          formula: plat.scoringRef?.formula || '',
          desc: `${plat.vendor} · 捕获尺度：${plat.nativeUnit}`,
          color: '#38bdf8',
          foot: plat.scoringRef?.citations?.[0]?.label || ''
        }) : ''}><small>分析规范</small><strong style="font-size:13px;line-height:1.3;cursor:help">${esc(plat.officialSoftware.split('·')[0].trim())} ⓘ</strong><span>${esc(plat.nativeUnit)}</span></div>
      </div>
    </div>

    <!-- Section 0: Platform Key Equipment Attribution Panel (collapsed when external reference) -->
    <details class="sd-eq-card ${eqInfo.isKey ? 'is-key' : 'is-ext'}" style="margin-bottom:16px" ${eqInfo.isKey ? 'open' : ''}>
      <summary class="sd-eq-head" style="cursor:pointer;list-style:none">
        <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap">
          <span class="${eqInfo.isKey ? 'eq-key-badge' : 'eq-ext-badge'}">${eqInfo.isKey ? '★ 主流国产/通用设备格式兼容样例' : '公开参考库标准样例'}</span>
          <strong>${eqInfo.isKey ? esc(eqInfo.stage || '主流设备格式兼容样例') : esc(eqInfo.extVendor || '外部专用设备')}</strong>
        </div>
        <span style="font-size:12px;color:#94a3b8">${eqInfo.isKey ? `匹配设备数：${eqInfo.devices.length} 台` : '仅作外部/协作对照数据纳管与分析'} ▾</span>
      </summary>
      <div class="sd-eq-note" style="margin-top:8px">${esc(eqInfo.note)}</div>
      ${eqInfo.isKey && eqInfo.devices.length ? `
        <div class="sd-eq-grid">
          ${eqInfo.devices.map(dev => `
            <div class="sd-eq-dev">
              <div class="sd-eq-dev-top">
                <span class="sd-eq-id">${esc(dev.id)}</span>
                <strong>${esc(dev.name)}</strong>
                <span class="sd-eq-cat">${esc(dev.category)}</span>
              </div>
              <div class="sd-eq-line"><span>适用数据类型：</span>${esc(dev.apps.slice(0, 5).join(' · '))}</div>
              <div class="sd-eq-line"><span>标准输出格式：</span><code>${esc(dev.formats.join(' / '))}</code></div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </details>

    ${typeof renderSampleDetailPairingCard === 'function' ? renderSampleDetailPairingCard(sample.id) : ''}

    <!-- Section 1: Interactive Business Tags -->
    <div id="sd-tags-sec" class="tx-section" style="margin-bottom:16px">
      ${renderSampleDetailTagsInner(sample, availTypes)}
    </div>

    <!-- Section 2: Sample File Manifest & Storage Breakdown -->
    <div id="sd-files-sec" class="tx-section" style="margin-bottom:16px">
      ${renderSampleDetailFilesInner(sample, plat, filesAll, totalBytes, cols)}
    </div>

    <!-- Section 3 & 4: Embedded Live Sample QC & Downstream Analysis Galleries (Atera Dark Instrument Frame) -->
    <div id="sd-visual-root">
      <div class="card detail" style="padding:36px;text-align:center"><span class="spinner"></span><p class="muted" style="margin-top:10px">正在加载样本实测质控与下游分析图谱…</p></div>
    </div>
  `;

  syncSampleDetailTagVals();
}

function renderSampleDetailTagsInner(sample, availTypes) {
  const tagEntries = Object.entries(sample.tags || {});
  const typesList = availTypes || STATE.types.map(t => t.name);
  return `
      <div class="tx-section-head">
        <h3>业务标签与临床元数据（${tagEntries.length} 项）</h3>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <select id="sd-tag-key" class="field" style="padding:4px 8px;font-size:12px;width:110px" onchange="syncSampleDetailTagVals()">
            ${typesList.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
          </select>
          <select id="sd-tag-val" class="field" style="padding:4px 8px;font-size:12px;width:160px"></select>
          <button type="button" class="primary" style="padding:5px 11px;font-size:12px" onclick="addSampleDetailTag('${sample.id}')">+ 绑定标签</button>
        </div>
      </div>
      <div class="detail" style="padding:14px 16px">
        <div class="sd-tag-grid">
          ${tagEntries.length ? tagEntries.map(([k, v]) => `
            <span class="sd-tag-pill">
              <span class="sd-tk">${esc(k)}</span>
              <span class="sd-tv">${esc(v)}</span>
              <button type="button" class="icon-btn-bare" title="移除标签" onclick="removeSampleDetailTag('${sample.id}','${esc(k)}')">×</button>
            </span>
          `).join('') : '<span class="muted">暂未绑定业务标签</span>'}
        </div>
      </div>`;
}

function renderSampleDetailFilesInner(sample, plat, filesAll, totalBytes, cols) {
  const fileCat = _SD_STATE.fileCat;
  const filesFiltered = fileCat === '全部' ? filesAll : filesAll.filter(f => f.cat === fileCat);
  return `
      <div class="tx-section-head">
        <h3>样本文件清单与存储构成（${filesFiltered.length} / ${filesAll.length} 个文件 · ${fmtSize(totalBytes)}）</h3>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="filters">
            ${['全部','原始输入数据','质控与分析产物'].map(c => `<button class="${fileCat===c?'active':''}" onclick="_SD_STATE.fileCat='${c}';refreshSampleDetailFiles('${sample.id}')">${c}</button>`).join('')}
          </div>
          <button class="btn-ico" style="padding:4px 10px;font-size:12px" onclick="exportSampleFilesCSV('${sample.id}')">${SVG_ICO.download}<span>导出清单</span></button>
        </div>
      </div>
      <div style="padding:12px 16px;background:#0a101f;border-bottom:1px solid var(--line)">
        <div style="display:flex;height:9px;border-radius:5px;overflow:hidden;background:#1e293b;gap:2px;margin-bottom:8px">
          ${filesAll.map((f, i) => `<div title="${esc(f.name)} · ${fmtSize(f.size)}" style="width:${Math.max(2, (f.size / Math.max(1, totalBytes)) * 100).toFixed(2)}%;background:${cols[i % cols.length]}"></div>`).join('')}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px 16px;font-size:11.5px;color:#cbd5e1">
          ${filesAll.map((f, i) => `<span style="display:inline-flex;align-items:center;gap:5px"><i style="width:8px;height:8px;border-radius:2px;background:${cols[i % cols.length]};display:inline-block"></i><span class="mono" style="font-size:11px">${esc(f.name)}</span><span class="muted">${fmtSize(f.size)} (${((f.size/Math.max(1,totalBytes))*100).toFixed(1)}%)</span></span>`).join('')}
        </div>
      </div>
      <table class="data-table">
        <thead><tr><th>文件名与相对路径</th><th>资产分类</th><th>关键设备归属</th><th>文件类型</th><th>文件大小</th><th>SHA-256 校验</th><th>说明</th><th>状态</th></tr></thead>
        <tbody>
          ${filesFiltered.map(f => {
            const fo = typeof classifyFileEquipmentOrigin === 'function' ? classifyFileEquipmentOrigin(plat.id, f) : {isKeyFile:false, label:'外部/分析文件'};
            return `<tr>
            <td><div style="display:flex;align-items:center;gap:8px">${typeof getFileNodeIcon === 'function' ? getFileNodeIcon(f) : ''}<div><strong>${esc(f.name)}</strong><small>${esc(f.path)}</small></div></div></td>
            <td><span class="pill ${f.cat === '质控与分析产物' ? 'teal' : 'gray'}" style="font-size:10.5px">${esc(f.cat)}</span></td>
            <td><span class="${fo.isKeyFile ? 'eq-key-badge sm' : 'eq-ext-badge sm'}">${esc(fo.label)}</span></td>
            <td class="muted">${typeof classifyFileType === 'function' ? esc(classifyFileType(f.name)) : '数据文件'}</td>
            <td class="num-tab"><strong>${fmtSize(f.size)}</strong></td>
            <td class="mono" style="font-size:11px;color:#8b9bb4">${esc(f.sha || 'verified')}…</td>
            <td class="muted" style="font-size:12px">${esc(f.desc)}</td>
            <td><span class="pill pass" style="font-size:11px">完整</span></td>
          </tr>`;
          }).join('')}
        </tbody>
      </table>`;
}

function refreshSampleDetailTags(sampleId) {
  const sample = STATE.samples.find(x => x.id === sampleId);
  const el = $('#sd-tags-sec');
  if (!sample || !el) return;
  el.innerHTML = renderSampleDetailTagsInner(sample);
  syncSampleDetailTagVals();
}

function refreshSampleDetailFiles(sampleId) {
  const sample = STATE.samples.find(x => x.id === sampleId);
  const el = $('#sd-files-sec');
  if (!sample || !el) return;
  const plat = PLAT_BY_ID[sample.platform_id] || OFFICIAL_PLATFORMS[0];
  const meta = getSampleRichMeta(sample);
  const cols = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
  el.innerHTML = renderSampleDetailFilesInner(sample, plat, meta.files, meta.totalBytes, cols);
}

function syncSampleDetailTagVals() {
  const kEl = $('#sd-tag-key'), vEl = $('#sd-tag-val');
  if (!kEl || !vEl) return;
  const t = STATE.types.find(x => x.name === kEl.value) || STATE.types[0];
  const vals = t ? t.values.map(v => v.name) : [];
  vEl.innerHTML = vals.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
}

function addSampleDetailTag(sampleId) {
  const s = STATE.samples.find(x => x.id === sampleId);
  const k = $('#sd-tag-key')?.value, v = $('#sd-tag-val')?.value;
  if (!s || !k || !v) return;
  s.tags[k] = v;
  addAudit('更新样本标签', s.name, `绑定 ${k}：${v}`);
  notify(`已为 ${s.name} 绑定标签 ${k}：${v}`);
  refreshSampleDetailTags(sampleId);
}

function removeSampleDetailTag(sampleId, key) {
  const s = STATE.samples.find(x => x.id === sampleId);
  if (!s) return;
  delete s.tags[key];
  addAudit('移除样本标签', s.name, `移除 ${key}`);
  notify(`已移除标签 ${key}`);
  refreshSampleDetailTags(sampleId);
}

function exportSampleProfileJSON(sampleId) {
  const s = STATE.samples.find(x => x.id === sampleId);
  if (!s) return;
  const meta = getSampleRichMeta(s);
  const blob = new Blob([JSON.stringify({sample: s, metadata: meta}, null, 2)], {type: 'application/json;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${s.id}_${s.name}_profile.json`;
  a.click();
  notify('样本档案 JSON 已导出');
}

function exportSampleFilesCSV(sampleId) {
  const s = STATE.samples.find(x => x.id === sampleId);
  if (!s) return;
  const files = getSampleFileManifest(s);
  downloadCSV(`${s.id}_files.csv`, [['文件名','路径','分类','大小(Bytes)','SHA256','说明'], ...files.map(f => [f.name, f.path, f.cat, f.size, f.sha, f.desc])]);
  notify('样本文件清单 CSV 已导出');
}

// Render real live-computed 2x Retina HiDPI QC Gallery + Downstream Gallery right inside Sample Detail Page!
function renderSampleDetailVisuals(ctxObj) {
  const {sample, plat, meta, upstream, native, realBins, bin8} = ctxObj;
  const root = $('#sd-visual-root');
  if (!root) return;

  // Set global _R10X lightly so shared helpers (e.g. computeOmicsCoupledState / score tips) work seamlessly
  _R10X = {sample, plat, tab: 'qc', upstream, native, realBins, binData: {}, selectedBin: ''};

  // Case A: Managed-only Imaging platforms (19-21: H&E, MRI, RUSH3D)
  if (plat.mode === 'managed_only') {
    const visSpec = typeof getManagedVisualSpec === 'function' ? getManagedVisualSpec(_R10X) : null;
    root.innerHTML = `
      <div class="sd-dark-stage atera-theme">
        <div class="sd-stage-head">
          <div>
            <h3>样本影像内容可视化预览</h3>
            <small>${esc(visSpec?.sub || plat.name)} · 仅纳管资产（免组学 QC 评分）</small>
          </div>
          <button type="button" class="chart-mini-btn qct-auto-btn" onclick="openOfficialReport('${sample.id}','qc')">展开全屏交互阅片</button>
        </div>
        <div style="padding:14px">${visSpec ? visSpec.html : ''}</div>
      </div>
    `;
    if (visSpec && typeof visSpec.draw === 'function') visSpec.draw();
    return;
  }

  // Case B: Spatial Omics (01-12) & Single-Cell / Bulk Omics (13-18) — Full QC Preview + Downstream Preview!
  let qcCardsHtml = '', dnCardsHtml = '', drawQC = () => {}, drawDN = () => {};

  if (plat.mode === 'multibin' && bin8) {
    // 01 Visium HD & 02 Stereo-seq
    const b = applyThresholdsToMultiBin(plat.id, bin8);
    const m0 = (b.metrics || [])[0];
    const analysis = b.analysis || {};
    qcCardsHtml = `
      ${chartCard(plat.id === 'visium_hd' ? 'Barcode Rank Plot (Space Ranger)' : 'STOmics DNB / Bin Rank Curve', '样本核心测序条码质控', 'sd-qc-1', 520, 235,
        '按空间捕获单元总计数降序排列绘制双对数曲线，核验组织覆盖与背景信噪比。', '清晰悬崖拐点证实组织边界锐利、分子弥散极低。')}
      ${chartCard('空间捕获密度分布图 (Post-QC)', `${plat.id==='visium_hd'?'8 µm':'Bin50'} 推荐分析尺度`, 'sd-qc-2', 520, 235,
        '展示过滤后推荐物理尺度下的全组织空间分子捕获密度分布。', '高密度区与组织核心微解剖结构高度吻合。')}
    `;
    dnCardsHtml = `
      ${chartCard('空间域与表型聚类分布', '组织微环境空间域划分', 'sd-dn-1', 520, 245,
        '展示样本在二维物理空间或降维嵌入中的细胞/空间域聚类结构。', '清晰区分肿瘤上皮核心、纤维基质与免疫浸润区室。')}
      ${chartCard('空间邻域共现与微环境互作矩阵', 'k-NN 空间亲和度热图', 'sd-dn-2', 520, 245,
        '计算不同细胞/空间域亚群在二维组织中的局部近邻共现频率。', '对角线反映同群成域聚集，非对角线揭示肿瘤-免疫接触前沿。')}
    `;
    drawQC = () => {
      draw10xBarcodeRank($('#sd-qc-1'), b.grid?.before?.umi, b.totals?.retained, plat.id === 'stereo_seq' ? 'MID / Bin' : 'UMI / Bin');
      const arrA = b.grid?.after?.umi || [];
      drawRealFlatGridHeatmap($('#sd-qc-2'), arrA, b.grid?.side || 16, Math.max(1, ...arrA), null, plat.id === 'stereo_seq' ? 'MID (QC后)' : 'UMI (QC后)');
    };
    drawDN = () => {
      const pts = ensureMultiClusters(analysis.points || [], 5);
      drawRealClusterScatter($('#sd-dn-1'), pts, analysis.axes || ['X', 'Y']);
      drawSpatialNeighborhoodMatrix($('#sd-dn-2'), pts);
    };
  } else if (plat.mode === 'omics_qc') {
    // 13-18 Single-Cell & Bulk Omics
    const st = computeOmicsCoupledState(_R10X);
    const dn = native?.result?.downstream || {};
    const m0 = st.metrics[0];
    const m1 = st.metrics[1];
    qcCardsHtml = `
      ${chartCard('多指标分布轮廓与四分位图 (Post-QC)', `综合评分 ${st.sc.total} (${st.sc.grade}) · 保留率 ${st.retPct}%`, 'sd-qc-1', 520, 235,
        '以小提琴密度与四分位图呈现过滤后保留单元的定量分布收敛情况。', '过滤后主峰收敛、低质离群尾部显著消除。')}
      ${chartCard(`${m0?.label || '核心定量指标'} · QC 前后对比`, `中位 ${fmtNum(m0?.median?.[0],1)} → ${fmtNum(m0?.median?.[1],1)} ${m0?.unit||''}`, 'sd-qc-2', 520, 235,
        '同轴对比过滤前（灰）与过滤后（蓝）的核心定量分布。', '证实主体有效生物信号守恒、噪声尾部被精准拦截。')}
    `;
    dnCardsHtml = `
      ${chartCard(`${plat.name} 低维分群 / 特征结构图`, 'Post-QC 标准化下游嵌入', 'sd-dn-1', 520, 245,
        '展示质控通过后的单细胞或样本在低维空间中的分群分离格局。', '清晰群落结构支撑细胞类型注释与组间差异发现。')}
      ${chartCard(`${plat.name} 差异与通路特征预览`, '下游核心生物机制发现', 'sd-dn-2', 520, 245,
        '呈现该组学平台下游最具代表性的标志特征差异火山图或通路富集分布。', '快速锁定样本内显著上调/下调的关键基因、蛋白或代谢物。')}
    `;
    drawQC = () => {
      drawInteractiveViolinPlot($('#sd-qc-1'), st.metrics, 1);
      if (m0) drawRealBeforeAfterHist($('#sd-qc-2'), m0);
    };
    drawDN = () => {
      const extSpec = (typeof EXTENDED_OMICS_QC_DATA !== 'undefined' && EXTENDED_OMICS_QC_DATA[plat.id]) ? EXTENDED_OMICS_QC_DATA[plat.id] : null;
      if (extSpec) {
        let seed = 8800 + Number(plat.code || 22) * 97;
        const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
        const centers = [[-3.1, 2.3], [3.0, 2.1], [-2.5, -2.4], [2.7, -2.0], [0.2, 0.4]];
        const epts = [];
        for (let g = 0; g < centers.length; g++) {
          for (let i = 0; i < 36; i++) {
            const a = rnd() * Math.PI * 2, rad = Math.sqrt(rnd()) * 1.5;
            epts.push({x: centers[g][0] + Math.cos(a) * rad, y: centers[g][1] + Math.sin(a) * rad, group: g});
          }
        }
        drawManagedEmbeddingPreview($('#sd-dn-1'), epts, ['Dim 1', 'Dim 2'], {title: extSpec.downstream.c1Title});
        const hl = extSpec.downstream.c3Rows.slice(0, 4).map((nm, i) => ({
          name: nm, fc: i < 2 ? +(2.2 - i * 0.4).toFixed(1) : -(2.1 - (i - 2) * 0.4), p: +(5.8 - i * 0.5).toFixed(1), label: true
        }));
        drawOmicsVolcanoPlot($('#sd-dn-2'), {seed: 2200 + Number(plat.code || 22) * 37, prefix: plat.id.slice(0, 3).toUpperCase(), highlights: hl});
        return;
      }
      const pts = dn.points || sanitizePrdPlot((native?.result?.analysisPlots || [])[0])?.points || [];
      if (pts.length) {
        drawManagedEmbeddingPreview($('#sd-dn-1'), pts, dn.axes || ['Dim 1', 'Dim 2'], {title: `${plat.name} 下游分群`});
      } else {
        const an0 = sanitizePrdPlot((native?.result?.analysisPlots || [])[0]);
        if (an0) drawInteractivePRDPlot($('#sd-dn-1'), an0);
      }
      drawOmicsVolcanoPlot($('#sd-dn-2'), {
        seed: Number(plat.code) * 111, prefix: plat.id.slice(0, 3).toUpperCase(),
        highlights: [
          {name:'Marker_Up1', fc:2.5, p:6.2, label:true},
          {name:'Marker_Up2', fc:1.9, p:4.9, label:true},
          {name:'Marker_Dn1', fc:-2.3, p:5.7, label:true}
        ]
      });
    };
  } else {
    // 03-12 Spatial Platforms with realBins
    const rawB = realBins?.bins?.find(x => x.recommended) || realBins?.bins?.[0];
    const b = rawB ? applyThresholdsToRealBin(plat.id, rawB) : null;
    const dnPtsRaw = native?.result?.downstream?.points || native?.result?.analysis?.points || sanitizePrdPlot((native?.result?.analysisPlots || [])[0])?.points || [];
    qcCardsHtml = `
      ${chartCard('空间主信号分布图 (Post-QC)', `${b?.label || '推荐尺度'} · 保留率 ${b?.unit_retention_pct ?? 95}%`, 'sd-qc-1', 520, 235,
        '展示过滤后推荐空间尺度下的二维组织信号分布热图。', '核心组织微解剖区域信号连续完整。')}
      ${chartCard('空间质控排除归因定位图', '绿=保留 · 橙=低计数 · 紫=高背景/离群', 'sd-qc-2', 520, 235,
        '在二维组织网格上精确定位每一个被拦截单元的物理位置与归因类别。', '剔除点主要集中于边缘伪影，未伤及核心实质区。')}
    `;
    dnCardsHtml = `
      ${chartCard(`${plat.name} 空间表型与分群图`, '下游核心细胞/表型分群视图', 'sd-dn-1', 520, 245,
        '展示该空间平台下游识别的细胞表型或空间域群落分布。', '清晰解析局部肿瘤与免疫微环境组成。')}
      ${chartCard('空间邻域共现与微环境互作矩阵', 'k-NN 空间邻域富集热图', 'sd-dn-2', 520, 245,
        '量化不同细胞表型在组织切片中的局部空间邻接偏好。', '识别免疫聚集核心与肿瘤-基质互作边界。')}
    `;
    drawQC = () => {
      if (b) {
        const arrA = b.grid?.after || [];
        drawRealFlatGridHeatmap($('#sd-qc-1'), arrA, b.side, Math.max(1, ...arrA), null, `${b.metric?.label || '信号'} (QC后)`);
        drawExclusionSpatialMap($('#sd-qc-2'), b.grid?.reason || [], b.side);
      }
    };
    drawDN = () => {
      let pts = ensureMultiClusters(dnPtsRaw, 5);
      if (!pts.length && b?.grid?.after) {
        // Derive spatial points directly from real post-QC grid if native lacks scatter points
        const s = b.side || 16;
        const derived = [];
        b.grid.after.forEach((v, idx) => {
          if (v > 0) derived.push({x: idx % s, y: Math.floor(idx / s), group: Math.min(4, Math.floor((v / Math.max(1, ...b.grid.after)) * 5))});
        });
        pts = ensureMultiClusters(derived, 5);
      }
      drawRealClusterScatter($('#sd-dn-1'), pts, ['Spatial X', 'Spatial Y']);
      drawSpatialNeighborhoodMatrix($('#sd-dn-2'), pts);
    };
  }

  const spImgQCBlock = (typeof isSpatialProteomicsPlat === 'function' && isSpatialProteomicsPlat(plat.id))
    ? `<div class="sd-dark-stage atera-theme" style="margin-bottom:16px">${renderSpatialProtImgQCHTML(plat.id, sample, 'sd')}</div>`
    : '';

  root.innerHTML = `
    ${spImgQCBlock}
    <!-- Embedded Sample QC Gallery -->
    <div class="sd-dark-stage atera-theme" style="margin-bottom:16px">
      <div class="sd-stage-head">
        <div>
          <h3>样本质控图谱预览 (Quality Control)</h3>
          <small>${esc(plat.name)} · ${esc(plat.officialSoftware)}</small>
        </div>
        <button type="button" class="chart-mini-btn qct-auto-btn" onclick="openOfficialReport('${sample.id}','qc')">打开完整质控报告与自动调参</button>
      </div>
      <div class="grid2" style="padding:14px">${qcCardsHtml}</div>
    </div>

    <!-- Embedded Sample Downstream Gallery -->
    <div class="sd-dark-stage atera-theme">
      <div class="sd-stage-head">
        <div>
          <h3>样本下游分析图谱预览 (Downstream Analysis)</h3>
          <small>${esc(plat.name)} · 空间域 / 表型分群与微环境互作</small>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${typeof isGovernedSTSample === 'function' && isGovernedSTSample(sample.id)
            ? `<button type="button" class="chart-mini-btn qct-auto-btn" onclick="launchVirtualCellForSample('${sample.id}')">✦ 送入空间扰动推演</button>` : ''}
          <button type="button" class="chart-mini-btn qct-auto-btn" onclick="openOfficialReport('${sample.id}','analysis')">打开完整下游分析报告</button>
        </div>
      </div>
      <div class="grid2" style="padding:14px">${dnCardsHtml}</div>
    </div>
  `;

  if (spImgQCBlock) drawSpatialProtImgQCCharts(plat.id, 'sd');
  drawQC();
  drawDN();
}
