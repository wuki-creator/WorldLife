const ProteinLoop = (()=>{

  const root='./real-assets/morph-loop/', stride=24*4*4096;
  let sample,selectedId,manifest,run,frames,serial=0,view=0;
  const fmt=v=>Number.isFinite(v)?v.toFixed(5):'—';
  const opt=(v,l,a)=>`<option value="${esc(v)}" ${v===a?'selected':''}>${esc(l)}</option>`;
  function open(id='SMP-008',row=null) {
    sample=id;selectedId=row;VC_STATE.mode='protein';goPage('simulation');
  }
  async function bytes(name,expected) {
    const res=await fetch(root+name);
    if(!res.ok)throw Error('读取模型回放失败');
    if(!crypto.subtle)throw Error('请通过 localhost 或 HTTPS 访问模型回放。');
    const b=await res.arrayBuffer();
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),c=>c.toString(16).padStart(2,'0')).join('');
    if(hash!==expected)throw Error('模型回放校验失败');
    return b;
  }
  async function frame(name,base){
    const b=await bytes(name,manifest.files[name]);
    const a=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
    if(a.length!==stride*9)throw Error('帧长度错误');
    if(base)for(let i=stride;i<a.length;i++)a[i]+=a[i-stride];
    return a;
  }
  // Same channel order and fixed display scale as Cognitivelive web/morph-loop.
  function paint(selector,step,feedback) {
    const ctx=$(selector).getContext('2d'),img=ctx.createImageData(398,266);
    const gene=+$('#ml-marker').value;
    const get=i=>feedback?(frames[0][i]+frames[1][i])&255:frames[0][i];
    for(let c=0;c<24;c++) {
      const origin=(Math.floor(c/6)*66+2)*398+(c%6)*66+2;
      for(let k=0;k<4096;k++){
        const i=step*stride+c*16384+k,j=(origin+(k>>6)*398+(k&63))*4;
        const dna=get(i),er=get(i+4096),protein=Math.max(0,get(i+gene*4096)-15);
        img.data[j]=.48*dna+1.44*protein;img.data[j+1]=.36*dna+.86*er+.86*protein;
        img.data[j+2]=1.14*dna+.84*er+.08*protein;img.data[j+3]=255;
      }
    }
    ctx.putImageData(img,0,0);
  }
  async function choose(live=false) {
    const token=++serial;
    $('#ml-results').hidden=true;run=null;drawMap();
    $('#ml-submit').disabled=true;
    $('#ml-status').textContent=live?'正在运行反馈开启与关闭两次推理…':'正在校验参考帧…';
    try{
      let result,images;
      if(live) {
        const body={cell:$('#ml-cell').value,dose:+$('#ml-dose').value,smiles:$('#ml-smiles').value.trim()};
        const res=await fetch('./api/morphtime',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
        if(!res.headers.get('content-type')?.includes('application/json'))throw Error('静态服务仅支持回放，请使用 serve.py 启动本地推理。');
        result=await res.json();
        if(!res.ok)throw Error(result.error||'推理失败');
        if(result.checkpoint!==manifest.checkpoint||result.time.length!==9||result.on.profile[0].length!==128)throw Error('模型版本或输出不符');
        result.name=body.smiles;result.live=true;
      }else{
        result=manifest.examples[+$('#ml-case').value];
        images=await Promise.all([frame(result.source+'a.dat',true),frame(result.source+'b.dat',false)]);
      }
      if(token!==serial||!$('#ml-status'))return;
      run=result;frames=images;
      $('#ml-status').textContent=`${result.cell||'U2OS'} · ${result.name} · 剂量档 ${result.dose} · ${live?'本地实时推理':'模型参考回放'}`;
      $('#ml-images').hidden=live;$('#ml-results').hidden=false;draw();
    }catch(e){if(token===serial && $('#ml-status'))$('#ml-status').textContent=e.message;}
    finally{if(token===serial && $('#ml-submit'))$('#ml-submit').disabled=false;}
  }
  function delta(i=+$('#ml-hour').value){
    const j=+$('#ml-feature').value;
    return run.on.profile[i][j]-run.off.profile[i][j];
  }
  function draw() {
    if(!run||!$('#ml-hour'))return;
    const i=+$('#ml-hour').value,j=+$('#ml-feature').value;
    $('#ml-now').textContent=`${i*6} h`;
    if(frames){paint('#ml-off',i,false);paint('#ml-on',i,true);}
    const diff=manifest.time.map((t,k)=>delta(k)),mx=Math.max(1e-9,...diff.map(Math.abs));
    $('#ml-curve').innerHTML=`<div class="sx-head"><strong>形态反馈差值</strong><b>${fmt(diff[i])}</b></div>
    <p>关闭 ${fmt(run.off.profile[i][j])}　开启 ${fmt(run.on.profile[i][j])}</p>
    <svg viewBox="0 0 540 133" role="img" aria-label="形态指标开启减关闭">
      <path d="M0 54 H540" stroke="#506177"/>${diff.map((v,k)=>`<g><title>${k*6} h · ${fmt(v)}</title><rect x="${k*60+13}" y="${54-Math.max(0,v)*49/mx}" height="${Math.max(1,Math.abs(v)*49/mx)}" width="34" fill="${v<0?'#fbab75':'#2dd4bf'}" opacity="${k===i?1:.62}"/><text x="${k*60+30}" y="126" fill="#cbd5e1" font-size="12" text-anchor="middle">${k*6}h</text></g>`).join('')}</svg>`;
    const hall=run.on.hall[i].map((v,k)=>v-run.off.hall[i][k]),max=Math.max(1e-10,...hall.map(Math.abs));
    $('#ml-path').innerHTML=hall.map((v,k)=>`<div title="开启 ${fmt(run.on.hall[i][k])} · 关闭 ${fmt(run.off.hall[i][k])}"><span>${esc((run.pathways||manifest.pathways)[k].replaceAll('_',' '))}</span><i style="width:${Math.abs(v)*100/max}%;background:${v<0?'#fbab75':'#2dd4bf'}"></i><b>${fmt(v)}</b></div>`).join('');
    drawMap();
  }
  function save() {
    const payload={...run,checkpoint:manifest.checkpoint,features:run.features||manifest.features,pathways:run.pathways||manifest.pathways,time:manifest.time};
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}));
    a.download='MorphTime-Loop.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }


  let sets=[],points=[],result=[],unit='',marker,record;
  async function tissue(token) {
    await SpatialAssets.ready();
    if(token!==view||!$('#ml-tissue'))return;
    const options=new Map(STATE.samples.filter(s=>isSpatialProteomicsPlat(s.platform_id)).map(s=>[s.id,s.name]));
    const map=new Map();
    for(const {image:p,status} of SpatialAssets.matched()){
      if(!p||status==='conflict'||!isSpatialProteomicsPlat(p.platform))continue;
      options.set(p.sample,p.name||options.get(p.sample)||p.sample);
      if(p.sample!==sample||!p.x||!p.y||!Object.keys(p.markers||{}).length||!['','1','true','yes'].includes((p.valid||'').toLowerCase()))continue;
      const key=JSON.stringify([...SpatialIndex.scope(p),p.unit||'raw',p.scale||'']);
      if(!map.has(key))map.set(key,[]);
      map.get(key).push(p);
    }
    sets=[...map.values()];
    const idx=Math.max(0,sets.findIndex(s=>s.some(p=>p.id===selectedId)));
    $('#ml-sample').innerHTML=[...options].map(([k,v])=>opt(k,`${k} · ${v}`,sample)).join('');
    $('#ml-set').innerHTML=sets.map(([r],i)=>opt(i,[r.slide,r.fov,r.library,r.unit||'原坐标',r.scale].filter(Boolean).join(' / '),idx)).join('');
    $('#ml-set').disabled=!sets.length;
    $('#ml-tissue').hidden=!sets.length;$('#ml-empty').hidden=!!sets.length;
    if(sets.length)changeSet();
  }
  function changeSet(){
    const records=sets[+$('#ml-set').value],r=record=records[0];
    const channels=[...new Set(records.flatMap(x=>Object.keys(x.markers)))];
    marker=channels.includes('CD8')?'CD8':channels[0];
    $('#ml-channel').innerHTML=channels.map(c=>opt(c,c,marker)).join('');
    unit=r.unit==='px'&&r.scale?'µm':r.unit==='raw'||!r.unit?'坐标单位':r.unit;
    $('#ml-unit').textContent=`${records.length} 个观测 · ${unit}`;
    const ratio=r.unit==='px'&&r.scale?+r.scale:1;
    points=records.map(p=>({id:p.id,x:+p.x*ratio,y:+p.y*ratio,cell:p.cell||p.barcode,type:p.type,markers:p.markers}));
    const first=points.find(p=>p.id===selectedId)||points[Math.floor(points.length/2)];
    $('#ml-origin').value=first.cell;calculate();if(!result.length)showReview();
  }
  async function showReview(){
    const row=record,key=$('#ml-channel').value;
    const list=await SpatialAssets.reviews(row,key);
    if(!$('#ml-review')||record!==row||key!==$('#ml-channel').value)return;
    const restricted=list.some(v=>v.decision==='暂停使用'||v.decision==='限用');
    $('#ml-review').className=restricted?'sx-conflict':'';
    $('#ml-review').textContent=list.map(v=>[v.cycle,v.decision,v.artifact,v.region].filter(Boolean).join(' · ')).join(' / ')||'待复核';
    $('#ml-csv').disabled=restricted||!result.length;
    $('#ml-csv').title=restricted?'该标记存在限用或暂停记录，请复核后导出。':'';
  }
  function calculate(){
    result=[];$('#ml-csv').disabled=true;
    const canvas=$('#ml-map');
    canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
    canvas.onclick=canvas.onmousemove=null;
    $('#ml-legend').textContent='';
    try{
      if(points.length>3500)throw Error('每个视野最多计算 3,500 个点，请先按视野拆分。');
      const hit=points.filter(p=>p.cell===$('#ml-origin').value.trim());
      if(hit.length!==1)throw Error('请填写唯一的来源 ID 或点击图中的一个细胞。');
      const num=id=>$(id).value===''?NaN:Number($(id).value);
      result=SpatialIndex.exposure(points,new Set([hit[0].id]),num('#ml-radius'),num('#ml-length'),num('#ml-rho'));
      const kept=result.filter(r=>r.weight!==undefined);
      $('#ml-note').textContent=`可达 ${kept.length} / ${points.length-1} 个接收点　·　白圈为假设来源，灰色为不可达或缺测`;
      showReview();
    }catch(e){$('#ml-note').textContent=e.message;}
    drawMap();
  }
  function drawMap(){
    const canvas=$('#ml-map');
    if(!canvas||!points.length||points.length>3500)return;
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    marker=$('#ml-channel').value;
    const extent=key=>{const x=points.map(p=>p[key]);return [Math.min(...x),Math.max(...x)];};
    const [x0,x1]=extent('x'),[y0,y1]=extent('y');
    const ratio=Math.min((w-60)/(x1-x0||1),(h-60)/(y1-y0||1));
    const maxObserved=Math.max(1e-10,...points.map(p=>Math.abs(p.markers[marker]||0)));
    const layer=$('#ml-layer').value,project=layer==='project';
    const d=project?(run?delta():null):1;
    const plotted=result.length?result:points;
    const drawPoints=plotted.map(p=>{
      const x=(p.x-(x0+x1)/2)*ratio+w/2,y=(p.y-(y0+y1)/2)*ratio+h/2;
      const v=layer==='marker'?p.markers[marker]:p.weight===undefined||d===null?undefined:p.weight*d;
      const scale=layer==='marker'?maxObserved:Math.abs(d)||1;
      ctx.beginPath();ctx.arc(x,y,p.origin?10:Math.max(3,Math.min(9,145/Math.sqrt(points.length))),0,2*Math.PI);
      ctx.fillStyle=v==null?'#465567':`hsl(${v<0?28:198-Math.abs(v/scale)*43} 85% ${22+Math.sqrt(Math.abs(v/scale))*49}%)`;ctx.fill();
      if(p.origin){ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();}
      return {p,x,y,v};
    });
    $('#ml-legend').textContent=layer==='marker'?`${marker} · 实测强度，最大绝对值 ${fmt(maxObserved)}`:project?(run?`${manifest.features[+$('#ml-feature').value]} · ${+$('#ml-hour').value*6} h · 模型差值 ${fmt(d)} × E，仅作敏感性演示`:'请先加载模型结果'):'组织路径暴露 E · 0 → 1';
    function nearest(e){
      const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*w/b.width,y=(e.clientY-b.top)*h/b.height;
      let best=18,hit;
      for(const item of drawPoints){const gap=Math.hypot(item.x-x,item.y-y);if(gap<best){hit=item;best=gap;}}
      return hit;
    }
    canvas.onmousemove=e=>{const hit=nearest(e);canvas.title=hit?`${hit.p.cell} · ${hit.p.type||''}\n${marker} ${fmt(hit.p.markers[marker])}\n直线 ${fmt(hit.p.direct)} · 路径 ${fmt(hit.p.route)} ${unit}\nE ${fmt(hit.p.weight)} · 图示值 ${fmt(hit.v)}`:'';};
    canvas.onclick=e=>{const hit=nearest(e);if(hit){$('#ml-origin').value=hit.p.cell;calculate();}};
  }
  function csv(){
    const safe=x=>typeof x==='string'&&/^[=+\-@\t\r]/.test(x)?"'"+x:x;
    downloadCSV('tissue-exposure.csv',[['platform','sample','slide','fov','library','cell_or_barcode','x','y','unit','source','marker','observed','radius','length','rho','direct','route','E'],
      ...result.map(p=>[...SpatialIndex.scope(record),p.cell,p.x,p.y,unit,!!p.origin,marker,p.markers[marker],$('#ml-radius').value,$('#ml-length').value,$('#ml-rho').value,p.direct,p.route,p.weight].map(safe))]);
  }


  async function render() {
    const token=++view;serial++;points=[];result=[];run=null;
    $('#page-root').innerHTML=`<section class="sx ml">
      <div class="sx-head"><div><h1>空间蛋白扰动</h1><p>MorphTime-Loop　/　形态反馈与组织邻域</p></div>
      <div class="sx-actions"><button id="ml-index">测序与图像匹配</button><button onclick="VC_STATE.mode='perturb';renderSimulation()">返回空转推演</button></div></div>
      <div class="sx-head"><h2>01　组织视野</h2><div class="sx-actions"><select aria-label="空间蛋白样本" id="ml-sample"></select><select aria-label="视野" id="ml-set"></select></div></div>
      <p id="ml-empty">正在读取空间蛋白细胞表…</p>
      <div id="ml-tissue" hidden><div class="ml-pair">
        <div><canvas id="ml-map" width="860" height="480" aria-label="点击观测点设为扰动来源"></canvas><p id="ml-legend"></p></div>
        <div><div class="sx-head"><strong id="ml-unit"></strong><button id="ml-csv">导出距离与暴露</button></div>
        <div class="sx-form">
          <label>图层<select id="ml-layer"><option value="marker">实测蛋白强度</option><option value="exposure">局部暴露 E</option><option value="project">反馈差值 × E（演示）</option></select></label>
          <label>蛋白通道<select id="ml-channel"></select></label>
          <label>来源 ID · 可点图选取<input id="ml-origin"></label>
          <label>邻接半径<input id="ml-radius" type="number" min="0" value="85"></label>
          <label>衰减尺度 ℓ<input id="ml-length" type="number" min="0" value="180"></label>
          <label>路径权重 ρ<input id="ml-rho" type="number" min="0" max="1" step=".1" value=".5"></label>
        </div><p id="ml-note"></p><div class="sx-actions"><button id="ml-check">通道复核</button><span id="ml-review"></span></div>
        <details><summary>暴露计算与适用范围</summary><p>按坐标半径构图，排除无效观测。E = (1−ρ) exp(−直线距离/ℓ) + ρ exp(−最短路径/ℓ)。不计来源自身和不可达点。点图近似无法识别未标注的组织屏障。反馈差值投影未经过跨组织验证，不估计治疗效果。</p></details></div>
      </div></div>
      <div class="sx-head"><h2>02　MorphTime-Loop</h2><a href="https://github.com/wuki-creator/Cognitivelive/tree/eba6da4fec378c2410e46f94eb66656e0140404a/morphtime/loop" target="_blank" rel="noopener">模型与评估 ↗</a></div>
      <p>细胞系模型按化合物和剂量档推演。组织切片仅用于上方的独立空间对照。</p>
      <div class="sx-tools"><label>参考条件<select id="ml-case"></select></label><button id="ml-replay">载入回放</button>
        <label>分子 SMILES<input id="ml-smiles" maxlength="600" value="CC(=O)Oc1ccccc1C(=O)O"></label>
        <label>细胞系<select id="ml-cell"><option>U2OS</option><option>A549</option><option>MCF7</option></select></label>
        <label>剂量档<select id="ml-dose">${[1,2,3,4,5,6].map(n=>opt(n,n,6)).join('')}</select></label>
        <button id="ml-submit" class="primary" disabled>运行推理</button></div>
      <p id="ml-status" role="status">正在加载模型…</p>
      <div id="ml-results" hidden>
        <div class="sx-tools"><strong id="ml-now"></strong><input id="ml-hour" type="range" min="0" max="8" value="4" aria-label="时间点">
          <select id="ml-feature" aria-label="形态指标"></select><button id="ml-json">下载模型结果</button></div>
        <div id="ml-images"><div class="sx-actions"><b>模拟荧光 · 24 个参考细胞</b><select id="ml-marker" aria-label="模拟蛋白"><option value="2">STAT3</option><option value="3">PCNA</option></select></div>
          <div class="ml-pair">${['off','on'].map((v,i)=>`<figure><figcaption>${i?'开启':'关闭'}形态反馈</figcaption><canvas id="ml-${v}" width="398" height="266"></canvas></figure>`).join('')}</div>
          <p>参考图像来自 <a href="https://www.proteinatlas.org/" target="_blank" rel="noopener">Human Protein Atlas v26</a> · CC BY 4.0 · <a href="./real-assets/morph-loop/SOURCES.md">来源与变换</a>。模拟荧光未用同条件显微图像验证。</p></div>
        <div class="ml-pair"><div id="ml-curve"></div><div><strong>通路变化 · 开启减关闭</strong><div id="ml-path"></div></div></div>
      </div></section>`;
    $('#ml-index').onclick=()=>SpatialAssets.open(sample);
    $('#ml-sample').onchange=e=>open(e.target.value);
    $('#ml-set').onchange=changeSet;
    $('#ml-layer').onchange=drawMap;
    $('#ml-check').onclick=()=>SpatialAssets.review(record,$('#ml-channel').value,showReview);
    $('#ml-channel').onchange=()=>{$('#ml-csv').disabled=true;$('#ml-layer').value='marker';drawMap();showReview();};
    for(const id of ['origin','radius','length','rho'])$('#ml-'+id).oninput=calculate;
    $('#ml-csv').onclick=csv;
    tissue(token).then(()=>{
      if(token===view && $('#ml-empty'))$('#ml-empty').textContent='当前视野暂无有效细胞坐标和蛋白强度。可在匹配页导入包含 x、y、protein:标记名 的图像侧表。';
    }).catch(e=>{if(token===view && $('#ml-empty'))$('#ml-empty').textContent=e.message;});
    try{
      manifest??=JSON.parse(new TextDecoder().decode(await bytes('loop.json','cbf1daee90b26c12ed50f6eafbec2becbd0159f376981a21e13b44c6706b2cbd')));
      if(token!==view||!$('#ml-case'))return;
      $('#ml-case').innerHTML=manifest.examples.map((x,k)=>opt(k,`${x.name} · 档 ${x.dose}`,0)).join('');
      $('#ml-feature').innerHTML=manifest.features.map((x,k)=>opt(k,x,0)).join('');
      for(const id of ['feature','hour','marker'])$('#ml-'+id).oninput=draw;
      $('#ml-submit').onclick=()=>choose(true);
      $('#ml-replay').onclick=$('#ml-case').onchange=()=>choose();
      $('#ml-json').onclick=save;choose();
    }catch(e){if(token===view&&$('#ml-status'))$('#ml-status').textContent=e.message;}
  }
  return {open,render};

})();
