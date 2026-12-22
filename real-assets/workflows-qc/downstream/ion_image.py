"""Build a pixel table for one ion window in one acquired MSI section."""
import numpy as np

def ion_image(spectra,target_mz,tolerance_ppm):
    if not np.isfinite([target_mz,tolerance_ppm]).all() or min(target_mz,tolerance_ppm)<=0:
        raise ValueError("positive target and ppm tolerance required")
    lo,hi=target_mz*(1+np.array([-1,1])*tolerance_ppm/1e6)
    points=[];seen=set()
    for row in spectra:
        xy=tuple(row["xy"]);mz=np.asarray(row["mz"],float);inten=np.asarray(row["intensity"],float)
        if len(xy)!=2 or not np.isfinite(xy).all() or xy in seen:raise ValueError("need unique finite pixel coordinates")
        if mz.ndim!=1 or mz.shape!=inten.shape or not np.isfinite(mz).all() or not np.isfinite(inten).all() or (inten<0).any() or (mz<=0).any():
            raise ValueError("aligned positive m/z and nonnegative linear intensities required")
        seen.add(xy);window=(mz>=lo)&(mz<=hi)
        points.append(dict(xy=xy,tic=float(inten.sum()),ion=float(inten[window].sum()),n_centroids=int(window.sum())))
    return dict(target_mz=target_mz,tolerance_ppm=tolerance_ppm,pixels=points)
