# Rscript providers.R miqc|dsb input.rds output.rds
args <- commandArgs(trailingOnly=TRUE)
stopifnot(length(args)==3, !file.exists(args[3]))
job <- readRDS(args[2])
stopifnot(length(job$sample_id)==1, is.list(job$params))
set.seed(if (is.null(job$params$seed)) 1L else job$params$seed)
result <- switch(args[1],
  miqc={
    sce <- job$object
    stopifnot(all(c("detected","subsets_mito_percent") %in% colnames(SummarizedExperiment::colData(sce))))
    model <- miQC::mixtureModel(sce)
    list(model=model, retained_ids=colnames(miQC::filterCells(sce, model, posterior_cutoff=job$params$posterior_cutoff)),
         input_ids=colnames(sce))
  },
  dsb={
    stopifnot(isTRUE(job$background_validated), identical(rownames(job$cells),rownames(job$background)),
              ncol(job$background)>=2L)
    dsb::DSBNormalizeProtein(cell_protein_matrix=job$cells, empty_drop_matrix=job$background,
                            denoise.counts=FALSE, use.isotype.control=FALSE)
  },
  stop("unknown QC provider")
)
tmp <- tempfile(tmpdir=dirname(args[3]))
saveRDS(list(result=result, parameters=job$params, sample_id=job$sample_id, session=sessionInfo()),tmp)
stopifnot(file.rename(tmp,args[3]))
