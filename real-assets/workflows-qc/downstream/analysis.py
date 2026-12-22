"""Analysis on processed observations. Inputs to an operation belong to a declared study."""
import numpy as np
from scipy.spatial import cKDTree
from scipy.stats import spearmanr
from sklearn.decomposition import PCA,TruncatedSVD

def matrix(values):
    x=np.asarray(values,float)
    if x.ndim!=2 or min(x.shape)<1 or not np.isfinite(x).all():raise ValueError("finite rectangular observations-by-features matrix required")
    return x

def embedding(values,layer,n_components=2):
    x=matrix(values)
    if n_components<1 or n_components>=min(x.shape):raise ValueError("reduce n_components for this matrix")
    if layer in ("rna","atac"):
        if (x<0).any() or np.any(x!=np.floor(x)):raise ValueError("raw nonnegative counts required")
        sums=x.sum(axis=1)
        if np.any(sums==0):raise ValueError("empty unit: review before embedding")
        tf=x/sums[:,None]
        if layer=="atac":
            df=(x>0).sum(axis=0)
            # Project TF-IDF variant; preserve the IDF definition with the result.
            x=tf*np.log1p(len(x)/np.maximum(df,1))
            model=TruncatedSVD(n_components=n_components,random_state=0)
            method="TF × log(1+n/df), truncated SVD"
        else:
            x=np.log1p(10000*tf)
            model=PCA(n_components=n_components,svd_solver='full')
            method="total-count 1e4, log1p, centered PCA"
    elif layer=="processed_intensity":
        model=PCA(n_components=n_components,svd_solver='full')
        method="PCA on supplied normalized complete features"
    else:raise ValueError("unknown layer")
    if not (np.var(x,axis=0)>0).any():raise ValueError("no variation for embedding")
    return dict(method=method,coordinates=model.fit_transform(x).tolist(),explained_variance_ratio=model.explained_variance_ratio_.tolist())

def aggregate(values,groups,reducer="sum"):
    x=matrix(values); g=np.asarray(groups)
    if g.ndim!=1 or len(g)!=len(x) or any(not isinstance(v,str) or not v for v in groups):raise ValueError("one nonempty group ID per observation required")
    if reducer not in ("sum","mean"):raise ValueError("expected sum or mean")
    return {str(key):getattr(x[g==key],reducer)(axis=0).tolist() for key in np.unique(g)}

def paired_features(a,b,ids_a,ids_b):
    """Spearman on one prespecified feature pair, matched by identity; descriptive only."""
    if any(len(set(ids))!=len(ids) or any(not isinstance(i,str) or not i for i in ids) for ids in (ids_a,ids_b)):
        raise ValueError("use unique scoped IDs")
    if len(a)!=len(ids_a) or len(b)!=len(ids_b):raise ValueError("length mismatch")
    a=np.asarray(a,float);b=np.asarray(b,float)
    if a.ndim!=1 or b.ndim!=1 or np.isinf(a).any() or np.isinf(b).any():raise ValueError("invalid feature vector")
    right=dict(zip(ids_b,b))
    pairs=[(v,right[i]) for i,v in zip(ids_a,a) if i in right and np.isfinite([v,right[i]]).all()]
    corr=None
    if len(pairs)>=3:
        x,y=np.array(pairs).T
        if np.ptp(x)>0 and np.ptp(y)>0:corr=float(spearmanr(x,y).statistic)
    return dict(rho=corr,n=len(pairs),n_left=len(a),n_right=len(b),inference="descriptive")

def neighbourhood(xy,labels,strata,radius_um,permutations=999,seed=0):
    """Undirected radius graph; shuffle labels only within each specimen/ROI."""
    pts=matrix(xy); names=np.asarray(labels); blocks=np.asarray(strata)
    if pts.shape[1]!=2 or names.ndim!=1 or blocks.ndim!=1 or not len(names)==len(pts)==len(blocks):raise ValueError("unaligned inputs")
    if not all(isinstance(v,str) and v for v in [*labels,*strata]):raise ValueError("empty labels or strata")
    if not np.isfinite(radius_um) or radius_um<=0 or permutations<1:raise ValueError("positive radius and permutation count required")
    classes,codes=np.unique(names,return_inverse=True); n=len(classes)
    parts=[np.flatnonzero(blocks==b) for b in np.unique(blocks)]
    edges=[]
    for indices in parts:
        local=cKDTree(pts[indices]).query_pairs(radius_um,output_type='ndarray')
        edges.extend(indices[local].tolist())
    if not edges:return dict(labels=classes.tolist(),n_edges=0,status="no_neighbours")
    u,v=np.array(edges).T
    def counts(c):
        a,b=c[u],c[v]
        return np.bincount(np.minimum(a,b)*n+np.maximum(a,b),minlength=n*n).reshape(n,n)
    obs=counts(codes);total=np.zeros_like(obs,float);sq=total.copy();exceed=np.zeros_like(obs)
    rng=np.random.default_rng(seed)
    for _ in range(permutations):
        c=codes.copy()
        for ix in parts:c[ix]=rng.permutation(c[ix])
        sim=counts(c);total+=sim;sq+=sim.astype(float)**2;exceed+=(sim>=obs)
    mu=total/permutations;sd=np.sqrt(np.maximum(0,sq/permutations-mu**2))
    return dict(n_edges=len(edges),permutations=permutations,seed=seed,radius_um=radius_um,
        pairs=[dict(left=str(classes[i]),right=str(classes[j]),observed=int(obs[i,j]),expected=float(mu[i,j]),
                    z=float((obs[i,j]-mu[i,j])/sd[i,j]) if sd[i,j]>0 else None,
                    p_enrichment=float((1+exceed[i,j])/(1+permutations))) for i in range(n) for j in range(i,n)])
