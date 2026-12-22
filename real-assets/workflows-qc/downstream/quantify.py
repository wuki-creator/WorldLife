"""ROI summaries and replicate-level comparison on prepared input layers."""
import numpy as np
from scipy.stats import ttest_ind
from scipy.ndimage import center_of_mass

def region(values,roi,voxel_spacing,positivity_threshold):
    a=np.asarray(values,float);mask=np.asarray(roi)
    scale=np.asarray(voxel_spacing,float)
    if a.shape!=mask.shape or a.ndim not in (2,3) or scale.shape!=(a.ndim,) or not np.isfinite(scale).all() or (scale<=0).any():
        raise ValueError("supply aligned ROI and calibrated spacing in array-axis order")
    if not np.isin(mask,[0,1]).all() or not np.isfinite(positivity_threshold):raise ValueError("binary ROI and finite threshold required")
    mask=mask.astype(bool);v=a[mask]
    if not np.isfinite(v).all():raise ValueError("missing intensity inside ROI")
    n=len(v)
    return {"valid_pixels_or_voxels":n,"area_or_volume":float(n*np.prod(scale)),
            "centroid_in_local_physical_axes":(np.array(center_of_mass(mask))*scale).tolist() if n else None,
            "mean_intensity":float(v.mean()) if n else None,
            "positive_fraction":float(np.mean(v>=positivity_threshold)) if n else None}

def compare(log_values,features,sample_ids,groups,group_a,group_b):
    """Welch test of independent biological replicate means on a log2 layer; difference B-A."""
    x=np.array(log_values,dtype=float);g=np.asarray(groups)
    if group_a==group_b or x.shape!=(len(sample_ids),len(features)) or len(g)!=len(x) or len(set(sample_ids))!=len(x):
        raise ValueError("need independent and unique sample rows plus two distinct groups")
    if len(set(features))!=len(features) or any(not s for s in [*sample_ids,*features]) or np.isinf(x).any():
        raise ValueError("invalid identifiers or intensities")
    results=[]
    for col,name in enumerate(features):
        a=x[g==group_a,col];b=x[g==group_b,col];a=a[np.isfinite(a)];b=b[np.isfinite(b)]
        ok=min(len(a),len(b))>=2
        p=None
        if ok and (np.ptp(a)>0 or np.ptp(b)>0):
            p=float(ttest_ind(b,a,equal_var=False).pvalue)
        results.append({"feature":name,"n_a":len(a),"n_b":len(b),"delta_log2":float(b.mean()-a.mean()) if len(a) and len(b) else None,"p":p,"q_bh":None})
    ranked=sorted((r for r in results if r['p'] is not None),key=lambda r:r['p'])
    cap=1.
    for rank in range(len(ranked),0,-1):
        row=ranked[rank-1];cap=min(cap,row['p']*len(ranked)/rank);row['q_bh']=cap
    return results
