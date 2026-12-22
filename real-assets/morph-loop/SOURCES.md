# Data and model credits

## Image references

The simulated panels use cropped, normalized and transformed reference channels from the [Human Protein Atlas](https://www.proteinatlas.org/), version 26, with [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) attribution. See the [HPA licence and citation guidelines](https://www.proteinatlas.org/about/licence) and [Thul et al., A subcellular map of the human proteome, Science (2017)](https://doi.org/10.1126/science.aal3321).

| U2OS reference | Field identifiers used for replay |
|---|---|
| [PCNA](https://www.proteinatlas.org/ENSG00000132646-PCNA/subcellular) | 30522/303_D8_1, 30522/303_D8_5 |
| [LMNB1](https://www.proteinatlas.org/ENSG00000113368-LMNB1/subcellular) | 50524/711_D6_1, 50524/711_D6_2 |

The image model also used [TOMM20](https://www.proteinatlas.org/ENSG00000173726-TOMM20/subcellular) and [VIM](https://www.proteinatlas.org/ENSG00000026025-VIM/subcellular) reference panels. Image transformations, predicted intensities, channel combinations and temporal ordering are project outputs. HPA did not supply a drug-treated longitudinal series.

## Profiles and gene sets

- [Cell Painting Gallery](https://cellpainting-gallery.github.io/), datasets cpg0003-rosetta and cpg0004-lincs. See the [Rosetta analysis](https://github.com/carpenter-singh-lab/2022_Haghighi_NatureMethods) and [Broad LINCS Cell Painting](https://github.com/broadinstitute/lincs-cell-painting). This project aggregates well measurements by condition, normalizes against controls and uses 128 selected features.
- [NCBI GEO GPL22085](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GPL22085) supplies probe identifiers for the 978 direct L1000 targets.
- The 14 pathway masks are derived from the human Hallmark collection in MSigDB 2025.1, restricted to measured probes. [MSigDB licence and credits](https://www.gsea-msigdb.org/gsea/msigdb_license_terms.jsp), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Copyright Broad Institute, Inc., Massachusetts Institute of Technology, and Regents of the University of California. See [Liberzon et al., Cell Systems (2015)](https://doi.org/10.1016/j.cels.2015.12.004) and [source versions and digests](https://github.com/wuki-creator/Cognitivelive/blob/eba6da4fec378c2410e46f94eb66656e0140404a/morphtime/loop/source.json).

## Dependencies

The molecule encoder uses [IBM MoLFormer-XL-both-10pct](https://huggingface.co/ibm/MoLFormer-XL-both-10pct) and [TabM](https://github.com/yandex-research/tabm) is installed as a Python dependency. The loader adapts the pinned encoder's additive attention mask for Transformers 4.51. See [the loader](https://github.com/wuki-creator/Cognitivelive/blob/eba6da4fec378c2410e46f94eb66656e0140404a/morphtime/encode.py) for revisions and checksums. External dependencies and datasets retain their respective terms.
