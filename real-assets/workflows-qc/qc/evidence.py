"""Read quality evidence supplied by a method at its declared observation level."""
import numpy as np

def upstream_scores(values,cutoff,kind,level,provider,version):
    kinds={"identification_q":{"precursor","protein_group"},"annotation_fdr":{"ion_formula"},
           "damage_posterior":{"cell"}}
    if kind not in kinds or level not in kinds[kind] or not provider or not version or not 0<=cutoff<=1:
        raise ValueError("method, version, level or cutoff missing")
    vals=[float(v) for v in values if v is not None]
    if not all(np.isfinite(v) and 0<=v<=1 for v in vals):raise ValueError("probability must be a fraction in [0,1]")
    retain=sum(v<cutoff for v in vals) if kind=="damage_posterior" else sum(v<=cutoff for v in vals)
    return dict(kind=kind,level=level,provider=provider,version=version,eligible=len(vals),
                missing=len(values)-len(vals),retained=retain,cutoff=cutoff)

def mask_area(tissue,artefacts,pixel_area):
    base=np.asarray(tissue)
    if base.ndim!=2 or not np.isin(base,[0,1]).all() or not np.isfinite(pixel_area) or pixel_area<=0:raise ValueError("binary tissue mask and positive physical pixel area required")
    base=base.astype(bool);exclude=np.zeros_like(base);by_reason={}
    for name,mask in artefacts.items():
        mask=np.asarray(mask)
        if mask.shape!=base.shape or not np.isin(mask,[0,1]).all():raise ValueError("unaligned mask")
        inside=mask.astype(bool)&base
        by_reason[name]=float(inside.sum()*pixel_area);exclude|=inside
    valid=base&~exclude
    return dict(input_area=float(base.sum()*pixel_area),retained_area=float(valid.sum()*pixel_area),
                usable_fraction=float(valid.sum()/base.sum()) if base.any() else None,overlapping_reason_areas=by_reason)
