const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const {match,importRows,parse,exposure}=require('../v2_10x/spatial_index');
const a={platform:'codex',sample:'s',slide:'1',fov:'f',library:'l',side:'seq',file:'x',cell:'001',barcode:'AA-1'};
const b={...a,side:'image',file:'img'};
test('An exact ID must be unique in a shared acquisition scope',()=>{
  assert.equal(match([a,b])[0].status,'paired');
  for(const k of ['platform','sample','slide','fov','library']){
    assert.deepEqual(match([a,{...b,[k]:'different'}]).map(r=>r.status),['seq','image']);
  }
  for(const k of ['cell','barcode']){
    assert.equal(match([a,{...b,[k]:''}])[0].status,'paired');
    assert.ok(match([a,{...b,[k]:'X'}]).every(r=>r.status==='conflict'));
  }
  assert.ok(match([a,b,{...b}]).every(r=>r.status==='conflict'));
  assert.equal(match([a,{...b,cell:'1',barcode:'AA'}]).length,2);
  assert.equal(match([a,{...b,cell:'',barcode:'aa-1'}]).length,2);
});
test('Different aliases pointing at different images are never silently joined',()=>{
  const rows=match([a,{...b,cell:''},{...b,barcode:''}]);
  assert.equal(rows.length,3);assert.ok(rows.every(r=>r.status==='conflict'));
});
test('CSV and TSV preserve string identifiers, quotes, zero and missing channels',()=>{
  const [r]=importRows('CellID,barcode,file,protein:CD8,protein:CD4\n000,001-1,"a,b",0,',a);
  assert.equal(r.cell,'000');assert.equal(r.barcode,'001-1');assert.equal(r.file,'a,b');
  assert.equal(r.markers.CD8,0);assert.ok(!('CD4' in r.markers));
  assert.equal(parse('cell_id\tX:X\tY:Y\r\n0\t10\t11')[0].cell,'0');
  assert.throws(()=>importRows('cell_id,platform\nA,b',a));
  assert.throws(()=>importRows('cell_id,x\nA,0',a));
  assert.throws(()=>importRows('cell_id,file\n,abc',{...a,cell:'',barcode:''}));
});
test('CODEX observed channel table is not counted as sequencing',()=>{
  const s=require('node:zlib').gunzipSync(fs.readFileSync('real-assets/platform-reports/inputs/codex-reg001-a.tsv.gz')).toString();
  const rows=importRows(s,{...b,barcode:''});
  assert.equal(rows.length,366);
  assert.equal(Object.keys(rows[0].markers).length,58);
  assert.ok(match(rows).every(g=>g.status==='image'));
});
test('Path exposure uses graph length, drops disconnected receivers, and excludes the source',()=>{
  const points=[[0,0],[1,0],[1,1],[10,10]].map(([x,y],id)=>({x,y,id}));
  const r=exposure(points,new Set([0]),1,2,1);
  assert.equal(r[0].weight,undefined);assert.equal(r[3].weight,undefined);
  assert.equal(r[2].route,2);assert.equal(r[2].weight,Math.exp(-1));
  assert.equal(exposure(points,new Set([0]),1,2,0)[2].weight,r[2].straight);
  assert.throws(()=>exposure(points,new Set([0]),1,0,1));
});
test('All six feedback comparisons have verified raw frames and matching dimensions',()=>{
  const path='real-assets/morph-loop/',m=JSON.parse(fs.readFileSync(path+'loop.json'));
  assert.equal(m.examples.length,6);
  for(const [name,hash] of Object.entries(m.files)){
    const file=fs.readFileSync(path+name);
    assert.equal(crypto.createHash('sha256').update(file).digest('hex'),hash);
    assert.equal(require('node:zlib').inflateSync(file).length,9*24*4*4096);
  }
  for(const x of m.examples){
    assert.equal(x.on.profile[8].length,128);assert.equal(x.on.hall[8].length,14);
    assert.deepEqual(x.on.profile[1],x.off.profile[1]);
    assert.notDeepEqual(x.on.profile[8],x.off.profile[8]);
  }
});
