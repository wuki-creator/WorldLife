"""QC measurements on harmonised inputs. Ratios return None for zero denominators."""
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import maximum_bipartite_matching
from scipy.optimize import nnls

def numeric(values):
    a=np.asarray(values,dtype=float)
    if not np.isfinite(a).all():
        raise ValueError("finite numeric values required")
    return a

def ratio(num,den):
    return float(num/den) if den>0 else None

def local_mad(xy, values, k=6, direction="lower"):
    """Directional local robust z (positive is more adverse). Run per slide/FOV."""
    pts=numeric(xy); v=numeric(values)
    if pts.shape!=(len(v),2) or v.ndim!=1 or k<2 or direction not in ("lower","higher"):
        raise ValueError("invalid coordinates, k, values or direction")
    if len(np.unique(pts,axis=0))!=len(pts):
        raise ValueError("coincident units require an explicit graph")
    if len(v)<=k:
        return [None]*len(v)
    ix=cKDTree(pts).query(pts,k=k+1)[1][:,1:]
    neighbours=v[ix]; med=np.median(neighbours,axis=1)
    scale=1.4826*np.median(np.abs(neighbours-med[:,None]),axis=1)
    sign=1 if direction=="higher" else -1
    return [float(sign*(value-m)/s) if s>0 else None for value,m,s in zip(v,med,scale)]

def instance_scores(truth,pred,iou=0.5):
    t=np.asarray(truth); p=np.asarray(pred)
    if t.shape!=p.shape or t.ndim!=2 or not 0<iou<=1 or any(a.dtype.kind not in 'iu' or np.any(a<0) for a in (t,p)):
        raise ValueError("aligned non-negative integer label images required; background label is zero")
    tids,ti,ta=np.unique(t.ravel(),return_inverse=True,return_counts=True)
    pids,pi,pa=np.unique(p.ravel(),return_inverse=True,return_counts=True)
    edges,over=np.unique(np.stack((ti,pi),axis=1),axis=0,return_counts=True)
    ti,pi=edges.T
    valid=(tids[ti]!=0)&(pids[pi]!=0)&(over/(ta[ti]+pa[pi]-over)>=iou)
    graph=coo_matrix((np.ones(valid.sum()),(ti[valid],pi[valid])),shape=(len(tids),len(pids))).tocsr()
    tp=int(np.count_nonzero(maximum_bipartite_matching(graph,perm_type="column")>=0))
    nt=int(np.count_nonzero(tids)); npred=int(np.count_nonzero(pids))
    return dict(tp=tp,fp=npred-tp,fn=nt-tp,f1=ratio(2*tp,nt+npred))

def control_density(neg,unused,targets,area_mm2,neg_probes,target_probes):
    vals=numeric([neg,unused,targets,area_mm2,neg_probes,target_probes])
    if min(vals)<0: raise ValueError("non-negative inputs required")
    return dict(negative_per_mm2=ratio(neg,area_mm2),unused_per_mm2=ratio(unused,area_mm2),
                negative_per_probe_mm2=ratio(neg,area_mm2*neg_probes),
                target_per_probe_mm2=ratio(targets,area_mm2*target_probes))

def compensate(observed,spill):
    """Input blank-subtracted rows; spill[donor,recipient], from matched single stains."""
    data=numeric(observed); s=numeric(spill)
    if data.ndim!=2 or s.shape!=(data.shape[1],data.shape[1]) or (s<0).any() or np.linalg.matrix_rank(s)<s.shape[0]:
        raise ValueError("require measured full-rank matched spill matrix")
    fit=np.array([nnls(s.T,row)[0] for row in data])
    return {"corrected":fit.tolist(),"residual_rms":np.sqrt(np.mean((data-fit@s)**2,axis=1)).tolist()}

def tss_ratio(center_cuts,center_valid_bp,flank_cuts,flank_valid_bp):
    if min(numeric([center_cuts,center_valid_bp,flank_cuts,flank_valid_bp]))<0:
        raise ValueError("negative cut count or length")
    center=ratio(center_cuts,center_valid_bp); flank=ratio(flank_cuts,flank_valid_bp)
    return ratio(center,flank) if center is not None and flank is not None else None

def intensity_rsd(values):
    a=numeric(values)
    if a.ndim!=1 or (a<0).any(): raise ValueError("one linear, nonnegative feature series required")
    return ratio(100*np.std(a,ddof=1),np.mean(a)) if len(a)>=2 else None

def peptide_cv(protein_groups):
    vals=[intensity_rsd([v for v in group if v is not None and v>0]) for group in protein_groups]
    good=[v for v in vals if v is not None]
    return {"median_cv_percent":float(np.median(good)) if good else None,"n_proteins":len(good)}

def stage_summary(units,rules):
    """All rows belong to one sample/version/ROI/bin. Missing rule metrics are unassessed."""
    ids=[r['id'] for r in units]
    if not all(isinstance(s,str) and s for s in ids) or len(set(ids))!=len(ids):raise ValueError("unit IDs must be unique")
    if not rules:raise ValueError("provide explicit project filter rules")
    for name,rule in rules.items():
        if set(rule)-{'min','max'} or not rule or not np.isfinite(list(rule.values())).all() or rule.get('min',-np.inf)>rule.get('max',np.inf):
            raise ValueError("invalid filter bounds for "+name)
    rows=[]; before={key:[] for key in rules}; after={key:[] for key in rules}
    for row in units:
        missing=[]; failed=[]
        for key,rule in rules.items():
            value=row.get(key)
            if value is None:missing.append(key); continue
            value=float(numeric(value));before[key].append(value)
            if value<rule.get('min',-np.inf) or value>rule.get('max',np.inf):failed.append(key)
        state="excluded" if failed else "unassessed" if missing else "retained"
        rows.append(dict(id=row['id'],status=state,failed=failed,missing=missing))
        if state=="retained":
            for key in rules:after[key].append(row[key])
    def describe(v):return {"n":len(v),"median":float(np.median(v)) if v else None}
    return {"input":len(units),"retained":sum(r['status']=='retained' for r in rows),
            "excluded":sum(r['status']=='excluded' for r in rows),"unassessed":sum(r['status']=='unassessed' for r in rows),
            "before":{k:describe(v) for k,v in before.items()},"after":{k:describe(v) for k,v in after.items()},"units":rows}
