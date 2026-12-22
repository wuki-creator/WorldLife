# Rscript providers.R method input.rds output.rds
# The input is a named list. See README for package-specific object contracts.
args <- commandArgs(trailingOnly=TRUE)
stopifnot(length(args) == 3, !file.exists(args[3]))
method <- args[1]
job <- readRDS(args[2])
stopifnot(is.list(job), is.list(job$params), length(job$sample_id) == 1)
set.seed(if (is.null(job$params$seed)) 1L else job$params$seed)
result <- switch(method,
  banksy = {
    p <- job$params
    obj <- Banksy::computeBanksy(job$object, assay_name=p$assay, k_geom=p$k, M=0)
    obj <- Banksy::runBanksyPCA(obj, lambda=p$lambda, npcs=p$npcs, M=0)
    Banksy::clusterBanksy(obj, lambda=p$lambda, resolution=p$resolution, M=0)
  },
  rctd = {
    obj <- spacexr::createRctd(job$object, job$reference)
    spacexr::runRctd(obj, rctd_mode=job$params$mode, max_cores=1L)
  },
  singler = SingleR::SingleR(test=job$object, ref=job$reference, labels=job$labels),
  link_peaks = Signac::LinkPeaks(job$object, peak.assay=job$params$peak_assay,
                                 expression.assay=job$params$rna_assay, genes.use=job$params$genes,
                                 distance=job$params$distance_bp),
  motifs = Signac::FindMotifs(job$object, features=job$peaks, background=job$background),
  coverage = Signac::CoveragePlot(job$object, region=job$params$region, group.by=job$params$group_by),
  wnn = {
    p <- job$params
    stopifnot(length(p$reductions)==2, length(p$dims)==2)
    keys <- lapply(p$reductions, function(r) rownames(SeuratObject::Embeddings(job$object[[r]])))
    stopifnot(identical(keys[[1]],keys[[2]]), !anyDuplicated(keys[[1]]))
    obj <- Seurat::FindMultiModalNeighbors(job$object, reduction.list=as.list(p$reductions), dims.list=p$dims)
    obj <- Seurat::RunUMAP(obj, nn.name="weighted.nn", reduction.name="wnn.umap")
    Seurat::FindClusters(obj, graph.name="wsnn", resolution=p$resolution)
  },
  msstats = {
    processed <- MSstats::dataProcess(job$long_table)
    MSstats::groupComparison(contrast.matrix=job$contrast, data=processed)
  },
  stop("unknown downstream provider")
)
tmp <- tempfile(tmpdir=dirname(args[3]))
saveRDS(list(method=method, sample_id=job$sample_id, parameters=job$params,
             result=result, session=sessionInfo()),tmp)
stopifnot(file.rename(tmp,args[3]))
