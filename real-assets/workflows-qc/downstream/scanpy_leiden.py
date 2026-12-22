"""CLI: python scanpy_leiden.py input.h5ad output.h5ad --resolution 0.8 --seed 1"""
import argparse
from pathlib import Path
import numpy as np

def main():
    import scanpy as sc
    parser=argparse.ArgumentParser(description="RNA Leiden clustering from a raw-count layer")
    parser.add_argument("input",type=Path);parser.add_argument("output",type=Path)
    parser.add_argument("--resolution",type=float,required=True);parser.add_argument("--seed",type=int,default=1)
    args=parser.parse_args()
    if args.output.exists():parser.error("output exists")
    ad=sc.read_h5ad(args.input)
    if "counts" not in ad.layers or not ad.obs_names.is_unique or not ad.var_names.is_unique:
        parser.error("use a named raw counts layer and unique observation/feature keys")
    from scipy.sparse import issparse
    layer=ad.layers["counts"];v=layer.data if issparse(layer) else np.asarray(layer)
    if not np.isfinite(v).all() or (v<0).any() or (v!=np.floor(v)).any() or np.any(np.asarray(layer.sum(axis=1)).ravel()==0):
        parser.error("review empty observations or invalid counts")
    ad.X=layer.copy()
    dim=min(40,ad.n_obs-1,ad.n_vars-1)
    if dim<2:parser.error("insufficient observations or features")
    sc.pp.normalize_total(ad,target_sum=1e4);sc.pp.log1p(ad)
    sc.pp.pca(ad,n_comps=dim,random_state=args.seed)
    sc.pp.neighbors(ad,n_neighbors=min(15,ad.n_obs-1),use_rep="X_pca",random_state=args.seed)
    sc.tl.leiden(ad,resolution=args.resolution,random_state=args.seed,flavor="igraph",directed=False,n_iterations=2)
    sc.tl.umap(ad,random_state=args.seed)
    ad.write_h5ad(args.output)
if __name__=="__main__":main()
