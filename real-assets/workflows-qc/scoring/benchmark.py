"""Apply versioned project calibration (80-point boundary, 100-point reference median)."""
from math import isfinite
from .calibrate import STRATA

def benchmark(sample,reference,rules):
    context=sample["context"]
    def status(state):return {"status":state,"score":None,"reference_id":reference.get("id")}
    if not all(context.get(k) for k in STRATA) or not sample.get("id") or not sample.get("batch"):
        return status("missing_context")
    keys=("platform","scope","protocolId","softwareVersion","metricProfile","rule")
    if any(not sample.get(k) or sample[k]!=reference.get(k) for k in keys) or context!=reference.get("context") or sample["rule"]!=rules["version"]:
        return status("unmatched_reference")
    if reference.get("validated") is not True or not reference.get("inputSha256") or not reference.get("validationReport"):
        return status("uncalibrated")
    if sample["id"] in reference["sampleIds"] or sample["batch"] in reference["batchIds"]:
        return status("reference_overlap")
    required=rules["matrixMetrics"] if sample["metricProfile"]=="binned-matrix-v1" else rules["routes"][sample["platform"]]["metrics"]
    if not required or set(reference["anchors"])!=set(required):return status("incomplete_reference")
    if not all(type(sample["gates"].get(k)) is bool for k in rules["gates"]):return status("missing_gate")
    if not all(sample["gates"][k] for k in rules["gates"]):return status("failed_gate")
    scores=[]
    for k in required:
        x=sample["values"].get(k); a=reference["anchors"][k];lo=a["limit"];med=a["median"]
        if type(x) not in (int,float) or not isfinite(x) or x<0 or (rules["metrics"][k]["unit"]=="%" and x>100):
            return status("missing_or_invalid_metric")
        high=rules["metrics"][k]["dir"]=="high"
        if not all(map(isfinite,(lo,med))) or (med<=lo if high else med>=lo):return status("invalid_anchor")
        scores.append(max(0.,min(100.,80+20*(x-lo)/(med-lo))))
    s=min(scores)
    return {"status":"scored","score":s,"passed":s>=80,"reference_id":reference["id"],"rule":sample["rule"]}

def recommend(candidates,max_width_um):
    """Require task eligibility, calibrated passing quality and adequate resolution."""
    if not isfinite(max_width_um) or max_width_um<=0:raise ValueError("positive resolution limit required")
    valid=[r for r in candidates if r["status"]=="scored" and r.get("passed") is True
           and r.get("task_eligible") is True and 0<r["bin_um"]<=max_width_um and isfinite(r["score"])]
    return min(valid,key=lambda r:(-r["score"],r["bin_um"]))["bin_um"] if valid else None
