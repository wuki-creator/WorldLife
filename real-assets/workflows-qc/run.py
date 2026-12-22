"""Run a harmonised analysis job: python run.py input.json output.json"""
import argparse, hashlib, json, os, tempfile
from importlib.metadata import version
from pathlib import Path
from scoring.benchmark import benchmark,recommend
from qc.metrics import local_mad,instance_scores,control_density,compensate,tss_ratio,intensity_rsd,peptide_cv,stage_summary
from qc.evidence import mask_area,upstream_scores
from qc.binning import grid
from downstream.analysis import embedding,aggregate,paired_features,neighbourhood
from downstream.quantify import region,compare
from downstream.ion_image import ion_image
import sys
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parents[1]/"docs"/"platform-qc-research"/"methods"))
from metrics import quality_pass_fraction,registration_tre_um,paired_qc,fraction

SPATIAL={"visium-hd","stereo","cosmx","xenium","slide-seq","ihc","imc","codex","spatial-atac","spatial-cite","comet","maldi-msi"}
SC={"scrna","scatac","multiome","sc-proteomics","sc-metabolomics","bulk-ms"}
IMAGES={"he","mri","rush3d"}
QUANT=SPATIAL|SC
ATAC={"spatial-atac","scatac","multiome"}
PROTEIN={"ihc","imc","codex","comet"}
MS={"maldi-msi","sc-proteomics","sc-metabolomics","bulk-ms"}
PAIRS={"spatial-cite","multiome"}
OPS={
 "benchmark":(QUANT,benchmark), "recommend":(SPATIAL,recommend), "filter":(QUANT,stage_summary),
 "grid":(SPATIAL,grid), "local_mad":({"visium-hd","stereo","slide-seq"},local_mad),
 "instance_f1":(PROTEIN|{"xenium","cosmx","stereo","visium-hd"},instance_scores),
 "qv_pass":({"xenium"},quality_pass_fraction),"negative_controls":({"cosmx","xenium"},control_density),
 "usable_area":(PROTEIN,mask_area), "spill_compensation":({"imc"},compensate),
 "tre_um":(PROTEIN|{"stereo","cosmx","xenium","visium-hd"},registration_tre_um),
 "frip":(ATAC,fraction), "tss_window_ratio":(ATAC,tss_ratio), "paired_retention":(PAIRS,paired_qc),
 "upstream_scores":(MS|{"scrna"},upstream_scores),"rsd":(MS,intensity_rsd),"peptide_cv":({"sc-proteomics"},peptide_cv),
 "embedding":(QUANT,embedding),"aggregate":(QUANT,aggregate),"paired_features":(QUANT,paired_features),
 "neighbourhood":(SPATIAL,neighbourhood),"roi_measure":(IMAGES|PROTEIN|{"maldi-msi"},region),
 "group_compare":(QUANT,compare),"ion_image":({"maldi-msi"},ion_image),
}
def execute(job):
    platform=job["platform"]; method=job["method"];meta=job["provenance"]
    if platform not in QUANT|IMAGES or method not in OPS or platform not in OPS[method][0]:raise ValueError("unsupported platform / method")
    for key in ("sample_id","asset_version","analysis_unit","source_pipeline"):
        if not isinstance(meta.get(key),str) or not meta[key].strip():raise ValueError("missing provenance "+key)
    if job.get("mode")!="analysis":raise ValueError("analysis must be explicitly requested; registry-only records have no QC")
    params=job["parameters"].copy()
    routes={"visium-hd":"visium_hd","stereo":"stereo_seq","slide-seq":"slide_seq_v2"}
    if method=="benchmark" and (params['sample'].get('platform')!=routes.get(platform,platform) or params['sample']['context'].get('unit')!=meta['analysis_unit']):
        raise ValueError("benchmark context does not match job")
    if method=="upstream_scores" and not (platform=='scrna' and params['kind']=='damage_posterior' or platform=='maldi-msi' and params['kind']=='annotation_fdr' or platform in {'bulk-ms','sc-proteomics'} and params['kind']=='identification_q'):
        raise ValueError("unsupported method/score level for platform")
    if method=="paired_retention":
        for key in ("candidates_a","candidates_b","passed_a","passed_b"):
            ids=params[key]
            if not isinstance(ids,list) or len(set(ids))!=len(ids):raise ValueError("duplicate or invalid IDs")
            params[key]=set(ids)
    return dict(platform=platform,method=method,provenance=meta,result=OPS[method][1](**params))
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('input',type=Path);p.add_argument('output',type=Path)
    args=p.parse_args()
    if args.input.resolve()==args.output.resolve():p.error("choose a distinct output")
    raw=args.input.read_bytes(); result=execute(json.loads(raw));result['job_sha256']=hashlib.sha256(raw).hexdigest()
    result['software']={name:version(name) for name in ("numpy","scipy","scikit-learn")}
    blob=json.dumps(result,ensure_ascii=False,allow_nan=False,indent=2)
    with tempfile.NamedTemporaryFile(mode='w',encoding='utf-8',dir=args.output.parent,delete=False) as tmp:tmp.write(blob)
    try:os.replace(tmp.name,args.output)
    finally:Path(tmp.name).unlink(missing_ok=True)
if __name__=="__main__":main()
