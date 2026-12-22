"""Aggregate native spatial units within one coordinate frame / ROI. Coordinates are µm."""
from math import floor,isfinite

def grid(units,width_um,origin_xy,aggregation="sum"):
    if not isfinite(width_um) or width_um<=0 or len(origin_xy)!=2 or not all(map(isfinite,origin_xy)):
        raise ValueError("supply a positive physical width and a finite grid origin")
    if aggregation not in {"sum","area_mean","density","ratio"}:raise ValueError("unknown aggregation")
    seen=set();bins={}
    for r in units:
        uid=r["id"]
        if not isinstance(uid,str) or not uid or uid in seen:raise ValueError("duplicate or missing native observation")
        seen.add(uid)
        x,y=r['xy'];v=r['value']
        if not all(isfinite(i) for i in (x,y,v)):raise ValueError("finite coordinates and measurements required")
        ix=floor((x-origin_xy[0])/width_um);iy=floor((y-origin_xy[1])/width_um)
        b=bins.setdefault((ix,iy),{"members":[],"numerator":0.,"denominator":0.})
        b["members"].append(uid)
        if aggregation in ("density","area_mean"):
            area=r['effective_area_um2']
            if not isfinite(area) or area<=0:raise ValueError("disjoint effective area required")
            b['numerator']+=v*area if aggregation=="area_mean" else v
            b['denominator']+=area
        elif aggregation=="ratio":
            den=r['denominator']
            if not isfinite(den) or not 0<=v<=den:raise ValueError("invalid nested count")
            b['numerator']+=v;b['denominator']+=den
        else:b['numerator']+=v
    rows=[]
    for (ix,iy),b in sorted(bins.items()):
        den=b["denominator"]
        rows.append({"ix":ix,"iy":iy,**b,"value":b["numerator"] if aggregation=="sum" else b["numerator"]/den if den else None})
    return rows
