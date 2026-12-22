"""Fit Spatial-QC reference anchors and validate them on independent labelled batches."""
import argparse
import hashlib
import json
import math
from pathlib import Path

import numpy as np
from scipy.stats import beta


STRATA = ("species", "tissue", "modality", "unit", "mask", "stage", "depth", "origin")


def calibrate(cohort, rules):
    route = rules["routes"][cohort["platform"]]
    profile = cohort.get("metricProfile", "native")
    if profile not in ("native", "binned-matrix-v1") or (profile != "native" and cohort["platform"] not in ("visium_hd","stereo_seq")):
        raise ValueError("Unsupported metric profile")
    required = rules["matrixMetrics"] if profile != "native" else route["metrics"]
    if not required or cohort["rule"] != rules["version"]:
        raise ValueError("Missing route metrics or incompatible rule version")
    for field in ("id", "scope", "protocolId", "softwareVersion", "source", "validationReport"):
        if not isinstance(cohort.get(field), str) or not cohort[field].strip():
            raise ValueError(f"Missing {field}")
    context = cohort["context"]
    if any(not isinstance(context.get(k), str) or not context[k].strip() for k in STRATA):
        raise ValueError("Incomplete biological or technical context")
    seen_ids, seen_batches = set(), set()
    train, validation = cohort["training"], cohort["validation"]
    if len(train) < 2:
        raise ValueError("Need at least two independent training units")
    for row in [*train, *validation]:
        if row.get("context") != context:
            raise ValueError("Incompatible reference stratum")
        sample, batch = row["id"], row["batch"]
        if not sample or not batch or sample in seen_ids or batch in seen_batches:
            raise ValueError("Each independent sample and batch may contribute once")
        seen_ids.add(sample)
        seen_batches.add(batch)
        for k in required:
            value = row["metrics"][k]
            if type(value) not in (float, int) or not math.isfinite(value) or value < 0:
                raise ValueError(f"Invalid measurement {k}")
            if rules["metrics"][k]["unit"] == "%" and value > 100:
                raise ValueError(f"Invalid percentage {k}")
        if any(type(row["gates"].get(k)) is not bool for k in rules["gates"]):
            raise ValueError("Incomplete independent gate evidence")
    if any(r.get("expected") != "pass" or not all(r["gates"][k] for k in rules["gates"]) for r in train):
        raise ValueError("Training requires independently labelled, accepted reference material")
    anchors = {}
    for k in required:
        high = rules["metrics"][k]["dir"] == "high"
        limit, median = np.quantile([r["metrics"][k] for r in train], [.1 if high else .9, .5])
        if limit == median:
            raise ValueError(f"No identifiable interval for {k}")
        anchors[k] = {"limit": float(limit), "median": float(median)}
    passed = {"pass": [], "fail": []}
    for row in validation:
        points = [80 + 20 * (row["metrics"][k] - a["limit"]) / (a["median"] - a["limit"])
                  for k, a in anchors.items()]
        if row["expected"] not in passed:
            raise ValueError("Held-out samples require an independent pass/fail label")
        passed[row["expected"]].append(min(points) >= 80 and all(row["gates"][k] for k in rules["gates"]))
    good, bad = passed["pass"], passed["fail"]
    if not good or not bad:
        raise ValueError("Held-out controls must include known accepted and rejected batches")
    tp, fp = sum(good), sum(bad)
    upper = 1. if fp == len(bad) else float(beta.ppf(.95, fp + 1, len(bad) - fp))
    lower = 0. if tp == 0 else float(beta.ppf(.05, tp, len(good) - tp + 1))
    return {**{k: cohort[k] for k in ("id", "platform", "scope", "rule", "context", "softwareVersion",
                                      "protocolId", "source", "validationReport")},
            "metricProfile": profile, "anchors": anchors, "batchIds": sorted(seen_batches), "sampleIds": sorted(seen_ids),
            "trainingN": len(train), "validationCounts": {"TP": tp, "FP": fp, "good": len(good), "bad": len(bad)},
            "falsePassUpper95": upper, "truePassLower95": lower, "validated": upper <= .05 and lower >= .90,
            "inputSha256": hashlib.sha256(json.dumps(cohort, sort_keys=True).encode()).hexdigest()}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cohort", type=Path)
    args = parser.parse_args()
    rules_path = Path(__file__).with_name("benchmark.json")
    print(json.dumps(calibrate(json.loads(args.cohort.read_text("utf8")), json.loads(rules_path.read_text("utf8"))),
                     ensure_ascii=False, indent=2))
