const SpatialAssets = (() => {
  const path='./real-assets/platform-reports/inputs/codex-reg001-a.tsv.gz';
  const statuses={paired:'已匹配',seq:'缺图像',image:'缺测序',conflict:'标识冲突'};
  const state={platform:'',sample:'',q:'',status:'',page:0};
  let rows=[],groups=[],visible=[],dbPromise,loading;
  const selected = id=>STATE.samples.find(s=>s.id===id);
  const option=(value,label,current)=>`<option value="${esc(value)}" ${value===current?'selected':''}>${esc(label)}</option>`;
  const report=e=>{const el=$('#sx-error');if(el)el.textContent=e.message;else notify(e.message);};
  const db=()=>dbPromise??=new Promise((resolve,reject)=>{
    const req=indexedDB.open('worldlife-spatial-assets',1);
    req.onupgradeneeded=()=>{
      const store=req.result.createObjectStore('records',{keyPath:'id',autoIncrement:true});
      store.createIndex('blob','blob');
      req.result.createObjectStore('files',{autoIncrement:true});
      req.result.createObjectStore('settings');
    };
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
  async function read(store,key) {
    const s=(await db()).transaction(store).objectStore(store);
    return new Promise((resolve,reject)=>{
      const q=key===undefined?s.getAll():s.get(key);
      q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);
    });
  }
  async function saveReview(key,value) {
    const d=await db();
    return new Promise((resolve,reject)=>{
      const tx=d.transaction('settings','readwrite');
      tx.objectStore('settings').put(value,key);
      tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
    });
  }
  const reviewKey=(r,m)=>'channel:'+JSON.stringify([...SpatialIndex.scope(r),m]);
  const reviews=(r,m)=>read('settings',reviewKey(r,m)).then(a=>a||[]);
  async function review(r,marker,done,index=-1) {
    const list=await reviews(r,marker);
    const old=list[index]||{};
    const labels={cycle:'染色轮次',clone:'抗体克隆',location:'预期定位',positive:'阳性对照',negative:'阴性对照',artifact:'异常与原因',region:'可用范围 / 排除掩膜路径',version:'判读规则版本'};
    modal('蛋白通道复核',esc([r.sample,r.slide,r.fov,marker].filter(Boolean).join(' / ')),
      `<form id="sx-review" class="sx-form">
       ${Object.entries(labels).map(([k,v])=>`<label>${v}<input name="${k}" value="${esc(old[k])}" ${k==='cycle'?'required':''}></label>`).join('')}
       <label>使用状态<select name="decision">${['待复核','可用','限用','暂停使用'].map(v=>option(v,v,old.decision)).join('')}</select></label>
       <div class="sx-full sx-conflict" id="sx-error"></div>
       </form>${list.map((v,i)=>`<button class="sx-link" data-cycle="${i}">${esc(v.cycle)} · ${esc(v.decision)}　</button>`).join('')}`,
      '<button onclick="closeModal()">取消</button><button class="primary" form="sx-review">保存本轮复核</button>');
    document.querySelectorAll('#overlay [data-cycle]').forEach(b=>b.onclick=()=>review(r,marker,done,+b.dataset.cycle));
    $('#sx-review').onsubmit=async e=>{
      e.preventDefault();
      const entry=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()]));
      try {
        if(!entry.cycle)throw Error('请填写染色轮次。');
        if(['限用','暂停使用'].includes(entry.decision)&&!entry.artifact&&!entry.region)throw Error('请说明异常或限制范围。');
        if(entry.decision==='可用'&&(!entry.positive||!entry.negative||!entry.version))throw Error('请记录两类对照和规则版本。');
        const at=list.findIndex(v=>v.cycle===entry.cycle);
        if(at!==-1&&at!==index)throw Error('本轮已有记录，请点击对应轮次修改。');
        list[index<0?list.length:index]={...entry,updated:new Date().toISOString()};
        await saveReview(reviewKey(r,marker),list);
        addAudit('蛋白通道复核',r.sample,marker+' · '+entry.decision);
        closeModal();
        done();notify('已记录本轮复核');
      }catch(e){report(e);}
    };
  }
  async function write(items,file,removed=[],seed=false) {
    const d=await db();
    await new Promise((resolve,reject)=>{
      const tx=d.transaction(['records','files','settings'],'readwrite');
      const records=tx.objectStore('records'),files=tx.objectStore('files');
      tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('写入失败，请检查本地存储空间。'));
      const apply=blob=>{
        for(const r of removed)records.delete(r.id);
        for(const r of items)records.put(blob?{...r,blob}:r);
        for(const key of new Set(removed.map(r=>r.blob).filter(Boolean))){
          const count=records.index('blob').count(key);
          count.onsuccess=()=>{if(!count.result)files.delete(key);};
        }
      };
      if(seed)tx.objectStore('settings').add(true,'seed');
      if(file){const q=files.add(file);q.onsuccess=()=>apply(q.result);}
      else apply();
    });
    await refresh();
  }
  async function refresh() {
    rows=await read('records');
    groups=SpatialIndex.match(rows);
    if($('#sx-table'))draw();
  }
  async function textFile(file) {
    if(!file.name.endsWith('.gz'))return file.text();
    return new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  async function init() {
    if(await read('settings','seed'))return refresh();
    const res=await fetch(path);
    if(!res.ok)throw Error('未读取到 CODEX 细胞表。');
    const file=new File([await res.blob()],'codex-reg001-a.tsv.gz');
    const cells=SpatialIndex.importRows(await textFile(file),{sample:'SMP-008',platform:'codex',slide:'reg001',fov:'A',side:'image',unit:'raw',file:file.name,derived:true});
    try{await write(cells,file,[],true);}catch(e){if(e.name==='ConstraintError')await refresh();else throw e;}
  }
  async function ready(){
    try{await (loading??=init());await refresh();}
    catch(e){loading=null;await refresh();report(e);}
    return rows;
  }
  function open(sample='') {
    state.sample=sample;state.platform=selected(sample)?.platform_id||'';
    state.q=state.status='';state.page=0;
    STATE.govTab='pairs';goPage('governance');
  }
  function render() {
    $('#gov-content').innerHTML=`<section class="sx">
      <div class="sx-head"><div><h2>测序与组织图像</h2><p>同一平台、样本、切片、视野与文库内，按 Cell ID 或 Barcode 精确匹配。</p></div>
      <div class="sx-actions"><button onclick="SpatialAssets.exportRows()">导出结果</button><button onclick="SpatialAssets.edit(0,true)">导入索引表</button><button class="primary" onclick="SpatialAssets.edit()">＋ 新增记录</button></div></div>
      <div id="sx-stats" class="sx-stats"></div>
      <div class="sx-tools"><input type="search" placeholder="Cell ID、Barcode、文件名、切片…" aria-label="查询匹配" id="sx-search" value="${esc(state.q)}">
      <select id="sx-platform" aria-label="技术平台"></select><select id="sx-sample" aria-label="样本"></select>
      <button onclick="SpatialAssets.open()">重置</button></div>
      <div id="sx-table">正在读取本地索引…</div>
      <p class="sx-note">数据保存在当前浏览器。图像侧可登记分割表或坐标表，匹配表示标识一致，配准须另行复核。</p></section>`;
    $('#sx-search').oninput=e=>{state.q=e.target.value;state.page=0;draw();};
    $('#sx-platform').onchange=e=>{state.platform=e.target.value;state.sample='';state.page=0;draw();};
    $('#sx-sample').onchange=e=>{state.sample=e.target.value;state.page=0;draw();};
    ready().catch(report);
  }
  function draw() {
    const platforms=new Set([...STATE.samples.map(s=>s.platform_id),...rows.map(r=>r.platform)]);
    $('#sx-platform').innerHTML=option('','全部技术平台',state.platform)+[...platforms].map(p=>option(p,PLAT_BY_ID[p]?.name||p,state.platform)).join('');
    const samples=new Map([...rows.map(r=>[r.sample,r]),...STATE.samples.map(s=>[s.id,{platform:s.platform_id}])]);
    $('#sx-sample').innerHTML=option('','全部样本',state.sample)+[...samples].filter(([,r])=>!state.platform||r.platform===state.platform).map(([id])=>option(id,id,state.sample)).join('');
    const q=state.q.trim().toLowerCase();
    const filtered=groups.filter(g=>(!state.platform||state.platform===g.r.platform)&&(!state.sample||state.sample===g.r.sample)&&
      [g.seq,g.image].some(r=>r&&[r.sample,r.name,r.cell,r.barcode,r.slide,r.fov,r.library,r.file,r.type,r.donor,r.mask].some(v=>String(v??'').toLowerCase().includes(q))));
    $('#sx-stats').innerHTML=Object.entries({'':'全部',...statuses}).map(([s,label])=>`<button aria-pressed="${s===state.status}" onclick="SpatialAssets.filter('${s}')">${label} <b>${filtered.filter(g=>!s||s===g.status).length}</b></button>`).join('');
    visible=filtered.filter(g=>!state.status||state.status===g.status);
    const pages=Math.max(1,Math.ceil(visible.length/12));
    state.page=Math.min(state.page,pages-1);
    const file=r=>r?`<button class="sx-link" onclick="SpatialAssets.view(${r.id})">${esc(r.file)}</button><small>${r.derived?'图像衍生细胞表 · ':''}${r.blob?'可下载':'路径索引'}</small>`:'—';
    $('#sx-table').innerHTML=`<div class="sx-scroll"><table class="data-table"><thead><tr><th>平台 / 样本</th><th>切片 / 视野 / 文库</th><th>Cell ID / Barcode</th><th>测序数据</th><th>组织图像 / 坐标</th><th>状态</th><th>操作</th></tr></thead><tbody>${visible.slice(state.page*12,state.page*12+12).map(({r,seq,image,status,basis})=>`
      <tr><td>${esc(PLAT_BY_ID[r.platform]?.name||r.platform)}<small>${esc(r.sample)}</small></td>
      <td>${esc(r.slide)}<small>${esc(r.fov||'—')} / ${esc(r.library||'—')}</small></td>
      <td>${esc(seq?.cell||image?.cell||'—')}<small>${esc(seq?.barcode||image?.barcode||'—')}</small></td>
      <td>${file(seq)}</td><td>${file(image)}</td><td><span class="sx-${status}">${statuses[status]}</span><small>${esc(basis)}</small></td>
      <td><button class="sx-link" onclick="SpatialAssets.view(${r.id})">查看 / 编辑</button>${!seq||!image?`<br><button class="sx-link" onclick="SpatialAssets.edit(${r.id},false,true)">补${seq?'图像':'测序'}</button>`:''}</td></tr>`).join('')||'<tr><td colspan="7">没有符合条件的记录</td></tr>'}</tbody></table></div>
      <div class="sx-actions sx-end">共 ${visible.length} 条 <button ${!state.page?'disabled':''} onclick="SpatialAssets.page(-1)">上一页</button> ${state.page+1} / ${pages} <button ${state.page+1>=pages?'disabled':''} onclick="SpatialAssets.page(1)">下一页</button></div>`;
  }
  const fields={slide:'切片编号',fov:'视野 / ROI',library:'文库编号',cell:'Cell ID',barcode:'Barcode',x:'X',y:'Y',unit:'坐标单位',scale:'像素标尺 (µm/px)',mask:'分割标签 ID',type:'细胞类型',valid:'有效掩膜',error:'配准误差 (µm)',donor:'供体代号',condition:'干预条件',level:'分配层级',time:'时间点',control:'对照来源'};
  function edit(id=0,batch=false,other=false) {
    const prev=rows.find(r=>r.id===id);
    const seed=prev||{sample:state.sample||STATE.samples.find(s=>!state.platform||s.platform_id===state.platform)?.id};
    const prior=rows.find(x=>x.sample===seed.sample);
    if(!prev&&prior){seed.platform=prior.platform;seed.name=prior.name;}
    const r=other?{...Object.fromEntries(['sample','slide','fov','library','cell','barcode','donor'].map(k=>[k,seed[k]])),side:seed.side==='image'?'seq':'image'}:seed;
    const input=(key,label)=>`<label>${label}<input name="${key}" value="${esc(r[key])}" ${key==='slide'&&!batch?'required':''}></label>`;
    const select=(key,label,options,current)=>`<label>${label}<select name="${key}">${Object.entries(options).map(([k,v])=>option(k,v,current)).join('')}</select></label>`;
    const available=Object.fromEntries(STATE.samples.map(s=>[s.id,`${s.platform} · ${s.id} · ${s.name}`]));
    if(r.sample&&!available[r.sample])available[r.sample]=`${r.sample} · ${r.name||''}`;
    modal(batch?'导入索引表':id&&!other?'编辑记录':'新增记录','',`<form id="sx-form" class="sx-form">
      ${select('sample','技术平台 / 样本',available,r.sample)}
      ${select('side','文件角色',{seq:'测序数据',image:'组织图像 / 坐标表'},r.side)}
      ${input('slide','切片编号')}${input('fov','视野 / ROI')}${input('library','文库编号')}
      ${batch?`<label>索引文件<input name="index" type="file" accept=".csv,.tsv,.gz" required></label><p class="sx-full">支持 CSV、TSV、GZ。每行填写 Cell ID 或 Barcode，列值优先于表单。可增加 protein:CD8 等数值列。<button type="button" class="sx-link" onclick="SpatialAssets.template()">下载模板</button></p>`:input('cell','Cell ID')+input('barcode','Barcode')}
      <label class="sx-full" id="sx-raw" hidden>从原始数据选取文件<select name="raw"></select></label>
      ${input('file','文件名 / 路径')}<label>关联本地文件（可选）<input name="asset" type="file"></label>
      <details class="sx-full" ${r.side==='image'?'open':''}><summary>空间坐标与实验条件</summary><div class="sx-form">
        ${['x','y'].map(k=>input(k,k)).join('')}${select('unit','坐标单位',{raw:'原始坐标',px:'px','µm':'µm'},r.unit)}
        ${select('valid','有效掩膜',{'':'未记录','1':'纳入','0':'排除'},r.valid)}
        ${['scale','mask','type','error','donor','condition','level','time','control'].map(k=>input(k,fields[k])).join('')}
      </div></details>
      <div id="sx-error" class="sx-full sx-conflict" role="alert"></div></form>`,
      `<button onclick="closeModal()">取消</button><button form="sx-form" class="primary">保存</button>`);
    const form=$('#sx-form');
    let candidates=[];
    const controls=form.elements;
    controls.sample.onchange=()=>{
      const sampleId=controls.sample.value;
      const plat=selected(sampleId)?.platform_id||seed.platform;
      candidates=STATE.raw.filter(x=>x.platform_id===plat&&(!x.sampleId||x.sampleId===sampleId)).flatMap(x=>x.files.map(f=>({...f,batch:x.id})));
      $('#sx-raw').hidden=!candidates.length;
      controls.raw.innerHTML=option('','手动填写或选择本地文件','')+candidates.map((f,i)=>option(i,`${f.batch} · ${f.name}`)).join('');
    };
    controls.sample.onchange();
    controls.raw.onchange=()=>{
      const f=candidates[controls.raw.value];if(!f)return;
      controls.asset.value='';
      controls.file.value=f.localFile?f.name:f.path||f.name;
    };
    controls.asset.onchange=()=>{const f=controls.asset.files[0];if(f){controls.raw.value='';controls.file.value=f.name;}};
    controls.file.oninput=()=>{controls.raw.value='';controls.asset.value='';};
    form.onsubmit=async e=>{
      e.preventDefault();
      const btn=e.submitter;if(btn)btn.disabled=true;
      try{
        const data=Object.fromEntries([...new FormData(form)].filter(([,v])=>typeof v==='string').map(([k,v])=>[k,v.trim()]));
        const file=controls.asset.files[0]||candidates[data.raw]?.localFile,sheet=controls.index?.files[0],s=selected(data.sample);
        delete data.raw;
        if(!s && data.sample!==seed.sample)throw Error('请选择已登记的样本。');
        const base={...r,...data,platform:s?.platform_id||seed.platform,name:s?.name||seed.name,file:file?.name||data.file||sheet?.name};
        if(r.id&&r.side!==base.side)throw Error('文件角色不能直接互换，请另增对应侧的记录。');
        if(r.id && (file||r.file!==base.file||r.sample!==base.sample||r.cell!==base.cell)){
          delete base.markers;
          delete base.derived;
        }
        if(!base.donor)base.donor=s?.tags?.['患者']||'';
        if(file||base.file!==r.file){delete base.blob;delete base.derived;}
        const items=batch?SpatialIndex.importRows(await textFile(sheet),base):[SpatialIndex.validate(base)];
        if(file && items.some(v=>v.file!==file.name))throw Error('索引表的文件名与附件不一致。');
        if(items.length>100000)throw Error('请分批导入，每批最多 10 万条。');
        await write(items,file||(!data.file&&sheet&&items.every(v=>v.file===sheet.name)?sheet:null),r.id?[r]:[]);
        addAudit(r.id?'修改空间索引':'新增空间索引',data.sample,`${items.length} 条`);
        closeModal();state.sample=data.sample;state.platform=base.platform;state.page=0;state.q=state.status='';$('#sx-search').value='';draw();
        notify(`已保存 ${items.length} 条记录，匹配结果已更新`);
      }catch(err){report(err);}finally{if(btn)btn.disabled=false;}
    };
  }
  function view(id) {
    const g=groups.find(g=>g.seq?.id===id||g.image?.id===id);
    if(!g)return;
    modal(`配对详情 · ${statuses[g.status]}`,esc(`${g.r.name||g.r.sample} / ${g.r.slide}`),
      `${g.status==='conflict'?'<p class="sx-conflict">标识重复或两种标识指向不同记录。请按切片、视野和文库复核。</p>':''}
      ${[g.seq,g.image].filter(Boolean).map(r=>`<div class="sx-record">
      <strong>${r.side==='seq'?'测序数据':'组织图像 / 坐标表'}</strong><p>${esc(r.file)}</p>
      <dl>${Object.entries(fields).filter(([k])=>r[k]!==undefined&&r[k]!=='').map(([k,label])=>`<dt>${label}</dt><dd>${esc(r[k])}</dd>`).join('')}</dl>
      ${Object.keys(r.markers||{}).length?`<details><summary>蛋白通道 · ${Object.keys(r.markers).length}</summary><dl>${Object.entries(r.markers).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details>`:''}
      ${r.side==='image'&&r.blob?`<canvas hidden id="sx-image-${r.id}"></canvas>`:''}
      <div class="sx-actions">${r.blob?`<button onclick="SpatialAssets.download(${r.id})">下载文件</button>`:''}
      <button onclick="SpatialAssets.edit(${r.id})">编辑</button><button onclick="SpatialAssets.remove(${r.id})">删除</button>
      ${r.side==='image'&&isSpatialProteomicsPlat(r.platform)&&Object.keys(r.markers||{}).length?`<button class="primary" onclick="SpatialAssets.sim(${r.id})">空蛋扰动</button>`:''}</div></div>`).join('')}`,
      `<button onclick="closeModal()">关闭</button>`);
    if(g.image?.blob)preview(g.image).catch(report);
  }
  async function preview(r) {
    const file=await read('files',r.blob);
    if(!file||!/^image\/(png|jpeg|webp)$/.test(file.type))return;
    const bitmap=await createImageBitmap(file);
    const canvas=$('#sx-image-'+r.id);
    if(!canvas){bitmap.close();return;}
    const k=Math.min(1,660/bitmap.width,370/bitmap.height);
    canvas.width=bitmap.width*k;canvas.height=bitmap.height*k;canvas.hidden=false;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    if(r.x&&r.y&&(r.unit==='px'||(r.unit==='µm'&&r.scale))){
      const ratio=k/(r.unit==='px'?1:+r.scale);
      ctx.beginPath();ctx.arc(+r.x*ratio,+r.y*ratio,7,0,Math.PI*2);ctx.lineWidth=2;ctx.strokeStyle='#ffcc33';ctx.stroke();
    }
    bitmap.close();
  }
  async function remove(id) {
    const r=rows.find(r=>r.id===id);
    if(!r||!confirm(`删除 ${r.cell||r.barcode} 的${r.side==='seq'?'测序':'图像'}索引？另一侧保留，最后一个引用移除后清理浏览器内的文件副本。`))return;
    try{await write([],null,[r]);addAudit('删除空间索引',r.sample,r.file);closeModal();notify('已删除并重新匹配');}catch(e){report(e);}
  }
  async function download(id){
    const r=rows.find(r=>r.id===id),file=await read('files',r.blob);
    if(!file)return notify('本地文件已不可用');
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  function exportRows(){
    const safe=v=>typeof v==='string'&&/^[=+\-@\t\r]/.test(v)?"'"+v:v;
    downloadCSV('spatial-links.csv',[['platform','sample','slide','fov','library','cell_id','barcode','sequencing_file','image_file','x','y','unit','status','basis'],
      ...visible.map(({r,seq,image,status,basis})=>[...SpatialIndex.scope(r),seq?.cell||image?.cell,seq?.barcode||image?.barcode,seq?.file,image?.file,image?.x,image?.y,image?.unit,statuses[status],basis].map(safe))]);
  }
  return {open,render,edit,view,remove,download,exportRows,ready,review,reviews,
    matched:()=>groups,
    template:()=>downloadCSV('spatial-index.csv',[['slide_id','fov','library','cell_id','barcode','file','x','y','unit','mask_id','valid','cell_type','donor','condition','assignment','time','control','registration_error','protein:CD8']]),
    filter:s=>{state.status=s;state.page=0;draw();},page:d=>{state.page+=d;draw();},
    sim:id=>{const r=rows.find(v=>v.id===id);closeModal();ProteinLoop.open(r.sample,id);}};
})();
