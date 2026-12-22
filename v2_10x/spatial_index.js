/* Keep the scoped join independent of rendering and of the older H&E tag suggestions. */
const SpatialIndex = (() => {
  const clean = v => String(v ?? '').trim();
  const keys = ['cell','barcode'];
  function validate(r) {
    if (!['seq','image'].includes(r.side) || ![r.platform,r.sample,r.slide,r.file].every(v=>clean(v)))
      throw Error('请选择样本，填写切片编号和文件。');
    if (!clean(r.cell) && !clean(r.barcode)) throw Error('至少填写 Cell ID 或 Barcode。');
    if ((!!clean(r.x) !== !!clean(r.y)) || [r.x,r.y].some(v=>clean(v) && !Number.isFinite(Number(v))))
      throw Error('坐标 X、Y 需成对填写有限数值。');
    if (clean(r.scale) && !(Number.isFinite(+r.scale) && +r.scale>0)) throw Error('像素标尺须大于 0。');
    if (clean(r.error) && !(Number.isFinite(+r.error) && +r.error>=0)) throw Error('配准误差须为非负数。');
    return r;
  }
  const scope = r=>[r.platform,r.sample,r.slide,r.fov||'',r.library||''];
  const joinKeys = r=>keys.filter(k=>clean(r[k])).map(k=>JSON.stringify([...scope(r),k,clean(r[k])]));
  function match(rows) {
    const index = new Map(), candidates=new Map(), ambiguous=new Set();
    for (const r of rows) for (const k of joinKeys(r)) {
      if (!index.has(k)) index.set(k,{seq:[],image:[]});
      index.get(k)[r.side].push(r);
    }
    for (const {seq,image} of index.values()) {
      if(seq.length>1 || image.length>1) {
        for (const r of [...seq,...image]) ambiguous.add(r);
      } else if(seq.length && image.length) {
        const a=seq[0],b=image[0];
        if (keys.some(k=>clean(a[k]) && clean(b[k]) && clean(a[k])!==clean(b[k]))) {
          ambiguous.add(a);ambiguous.add(b);
        }
        for (const [r,other] of [[a,b],[b,a]]) {
          if (candidates.has(r) && candidates.get(r)!==other) {
            ambiguous.add(r); ambiguous.add(other); ambiguous.add(candidates.get(r));
          }
          candidates.set(r,other);
        }
      }
    }
    const result=[];
    for (const r of rows) {
      const other=candidates.get(r);
      const conflict=ambiguous.has(r) || ambiguous.has(other);
      const pair=other && !conflict;
      if(pair && r.side==='image') continue;
      const seq=r.side==='seq'?r:pair?other:null;
      const image=r.side==='image'?r:pair?other:null;
      result.push({r,seq,image,status:conflict?'conflict':pair?'paired':r.side,
        basis:pair?keys.filter(k=>clean(r[k]) && clean(other[k])===clean(r[k])).join(' + '):''});
    }
    return result;
  }

  function parse(text) {
    const lines=[], sep=text.split(/\r?\n/,1)[0].includes('\t')?'\t':',';
    let row=[],field='',quoted=false;
    for (let i=0;i<=text.length;i++) {
      const c=text[i]??'\n';
      if (c==='"') {
        if(quoted && text[i+1]==='"'){field+='"';i++;} else quoted=!quoted;
      } else if (!quoted && (c===sep||c==='\n')) {
        row.push(field.trim());field='';
        if(c==='\n'){if(row.some(Boolean))lines.push(row);row=[];}
      } else if(c!=='\r')field+=c;
    }
    if(quoted || lines.length<2)throw Error('请检查表头、引号和数据行。');
    const header=lines.shift().map(h=>h.replace(/^\uFEFF/,''));
    const cols=header.map(h=>h.toLowerCase().replace(/[\s_-]/g,''));
    if(new Set(cols).size!==cols.length) throw Error('表头包含重复字段。');
    return lines.map((values,i)=>{
      if(values.length!==cols.length) throw Error(`第 ${i+2} 行列数不一致。`);
      const get=(...names)=>{const j=cols.findIndex(c=>names.includes(c));return j===-1?'':values[j];};
      const markers=Object.create(null);
      header.forEach((h,j)=>{
        const name=h.match(/^protein:(.+)$/i)?.[1] || (h.includes(':Cyc_')?h.split(' - ')[0].split(':')[0]:'');
        if(name && values[j]!=='' && Number.isFinite(+values[j])) markers[name]=+values[j];
      });
      return {cell:get('cellid','cell'),barcode:get('barcode','spotbarcode'),slide:get('slide','slideid','section','sectionid'),
        sample:get('sample','sampleid'),platform:get('platform','platformid'),fov:get('fov','fovid','roi'),library:get('library','libraryid'),
        x:get('x','x:x','xcentroid','pxlcolinfullres'),y:get('y','y:y','ycentroid','pxlrowinfullres'),
        type:get('celltype','clustername'),mask:get('maskid','labelid'),valid:get('valid','validmask'),
        unit:get('unit'),scale:get('umpx','umperpixel'),condition:get('condition'),time:get('time'),control:get('control'),
        donor:get('donor','donorid'),level:get('level','assignment'),error:get('registrationerror'),
        side:get('side'),file:get('file','filename'),markers};
    });
  }
  function importRows(text,defaults) {
    return parse(text).map((parsed,i)=>{
      const r={...defaults};
      for(const [k,v] of Object.entries(parsed)) if(v!=='') {
        if(['platform','sample','side'].includes(k) && defaults[k] && defaults[k]!==v)
          throw Error(`第 ${i+2} 行 ${k} 与选择不符。`);
        r[k]=v;
      }
      try{return validate(r);}catch(e){throw Error(`第 ${i+2} 行 ${e.message}`);}
    });
  }

  // Multi-source shortest paths on a radius graph. Sources are not receivers.
  function exposure(points,source,radius,length,rho) {
    if(![radius,length,rho].every(Number.isFinite)||radius<=0 || length<=0 || rho<0 || rho>1)
      throw Error('邻接半径和衰减尺度须大于零，权重范围为 0 至 1。');
    const origins=points.filter(p=>source.has(p.id));
    if(!origins.length || origins.length===points.length)throw Error('需同时包含来源和接收细胞。');
    const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
    const n=points.length, d=points.map(p=>source.has(p.id)?0:Infinity),seen=new Uint8Array(n);
    for(let k=0;k<n;k++){
      let j=-1,best=Infinity;
      for(let i=0;i<n;i++) if(!seen[i] && d[i]<best){best=d[i];j=i;}
      if(j===-1)break;
      seen[j]=1;
      for(let i=0;i<n;i++)if(!seen[i]){
        const gap=dist(points[j],points[i]);
        if(gap<=radius && best+gap<d[i])d[i]=best+gap;
      }
    }
    return points.map((p,i)=>{
      if(source.has(p.id))return {...p,origin:true};
      const direct=origins.reduce((m,q)=>Math.min(m,dist(p,q)),Infinity);
      const straight=Math.exp(-direct/length);
      if(!Number.isFinite(d[i]))return {...p,direct,straight};
      const path=Math.exp(-d[i]/length);
      return {...p,direct,route:d[i],straight,path,weight:(1-rho)*straight+rho*path};
    });
  }
  return {match,validate,parse,importRows,scope,exposure};
})();
if(typeof module!=='undefined' && module.exports)module.exports=SpatialIndex;
