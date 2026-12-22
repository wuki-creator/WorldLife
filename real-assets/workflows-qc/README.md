# 华工多平台 QC、评分与分析工作流

本目录与 [21 项平台调研和软件来源](../../docs/platform-qc-research/) 配套。运行对象为有版本的标准化输入。可调 Bin 的页面按整片信息、候选比较、同档前后结果展示。仅纳管模式不启动计算。影像只有显式发起测量任务时可调用 ROI 统计。

## 本地运行

在本目录使用 Python 3.11 或以上版本。保留仓库内 `docs/platform-qc-research/methods/metrics.py`，命令入口会导入这一已有实现。

```sh
python -m pip install -r requirements.txt
python run.py example.json result.json
python -m unittest -v test_workflow
```

示例空间 CITE-seq 有四个候选位置，其中一个位置双模态同时保留，配对保留率为 0.25。输出保留平台、工作流、输入版本、单位、样本标识、参数文件 SHA-256 和软件版本。大量矩阵可使用原生 AnnData、SpatialExperiment 或 Seurat 接口。小型 JSON 入口用于可复算统计及联调，每个任务只使用一种矩阵层、坐标系和单位。参数名称和形状见函数签名、example.json 和测试。

| 目录 | 可运行内容 | 主要输入 |
| --- | --- | --- |
| scoring | 参考队列校准、样本分数、推荐 Bin | 独立训练/验证样本、指标方向、切片及参考条件、任务允许的最大边长 |
| qc | 规则过滤、缺失证据计数、互斥状态、空间分箱、局部 MAD、实例 F1、负对照、串扰残差、面积、FRiP/TSS、配对、RSD 与分层外部分数 | 按样本/ROI/档位整理的单位表，或配对掩膜、标记表、控制样本 |
| downstream | 表达 PCA、ATAC TF-IDF/LSI、分组汇总、配对相关、局部邻域置换、区域测量、离子像和独立样本比较 | 行为观测、列为特征的矩阵，唯一键、物理坐标、实验设计或谱 |
| downstream/providers.R | BANKSY 域、RCTD 组成、SingleR 注释、WNN、Signac peak–gene / motif / 轨道、MSstats 对比 | 相应的 R 对象、所选方法参数、参考或对比矩阵 |
| qc/providers.R | miQC 模型与细胞过滤、dsb 空白标准化 | 已计算 detected/线粒体比例的 SCE，或同面板且经验证的空白和 ADT 计数 |

## 评分口径

复用项目已有 Spatial-QC-2.0 校准规则与配置。训练中，升向指标取 P10、降向指标取 P90 为 80 分边界，训练中位数对应 100 分；区间线性换算后截在 0–100，样本取必需指标的最低分。门控缺项、分层不匹配、独立验证未达标或重复使用参考样本/批次时返回状态和空分数。相同物理档位与 ROI 口径须编码于 scope、context.unit、mask、origin 等字段，平台化学与制样由 protocolId 及分层表标识。参考选择须在同一任务、同一切片内完成。recommend 在符合任务分辨率约束的已通过候选中择优，同分优先较细档。页面只展示最终分、参考标识和推荐档。

用 `python scoring/calibrate.py cohort.json` 校准已定义路线。新增模态需要版本化配置及独立正负验证数据，可调用 `calibrate(cohort, rules)`。仓库没有本批项目样本的实测参考。示例锚点只用于测试。样本分数与分子 QV、MS 鉴定 q 值、离子注释 FDR 和模型后验使用各自的分母及层级。

## 可复算输入与边界

- 局部 MAD 使用同片/同 FOV 内欧氏 k 近邻，无自邻接。它是项目复算量，SpotSweeper 的确切图结构和默认规则以发布版本为准。图像 F1 由独立人工真值与预测的 IoU 二部图最大匹配计算。
- FRiP 输入去重、与固定 peak 并集相交的片段数与全部有效唯一片段数。中心/侧翼切点均值比用预先固定窗口和有效碱基数；导入 Signac TSS 结果时保留原算法及版本。stage_summary 表中失败、保留、待评估互斥，失败原因可多选。
- 网格用半开区间 floor，保存原点及源成员。强度可按有效面积加权，密度用总信号除以互不重叠的有效面积，比例重算分子分母。输入为已定位点或对齐原格；跨边界几何单元需先做面积交叠处理。
- 局部邻域置换按 specimen × ROI 分层，返回无向类型对、实际/期望边数、原始单侧经验 p。多组检验需另设假设族作校正。配对相关给出共同单位数及描述性 Spearman 系数。compare 在独立生物学重复的 log2 丰度上运行 Welch 检验及 BH，复杂设计走 MSstats 或模型软件。
- QC 的前态必须来自同单位的原始输入；只有处理后数据的样本保留缺项。空间 CITE / Multiome 必须先确认配对键同命名空间。组间检验先聚合到生物学重复。实验可用性与文件登记分别验收。

## 作者软件工作流

运行 `Rscript downstream/providers.R <方法> job.rds result.rds` 或 `Rscript qc/providers.R <方法> job.rds result.rds`。输入为本地可信对象，必需 sample_id 和 params 列表。输出包含原方法对象及 R sessionInfo。依所选方法安装对应 Bioconductor/CRAN 包。Python 的 Leiden 入口单独安装 Scanpy、igraph、leidenalg 与 h5py，再运行 `python downstream/scanpy_leiden.py input.h5ad output.h5ad --resolution 0.8`。

| 方法 | RDS 清单 |
| --- | --- |
| banksy | object 为单片 SpatialExperiment，有已归一化 assay 和坐标；params 提供 assay、k、lambda、npcs、resolution |
| rctd / singler | rctd 用原始计数的空间对象、带 cell_type 的参考 SummarizedExperiment 和 params.mode；singler 用兼容 logcounts 的测试与参考对象、参考 labels |
| wnn | object 含按相同顺序排列的共同细胞/核；params.reductions、dims 分别指定 RNA/ADT 或 RNA/ATAC 两种已准备的降维和维度，另给 resolution |
| link_peaks / motifs / coverage | 同核 RNA/ATAC、匹配基因组注释、peak GC/长度信息或 motif 矩阵。按函数提供 peak_assay、rna_assay、genes、distance_bp，或 peaks/background，或 region/group_by |
| msstats | long_table 为 MSstats 规范输入、contrast 为与条件顺序匹配的对比矩阵；保留生物重复和进样批次 |
| miqc / dsb | miqc 输入单样本 SCE 并提供 posterior_cutoff；dsb 输入 cells 和已验证的 background 原始矩阵及 background_validated=TRUE，此入口只启用基础背景标准化 |

逐平台可运行入口与上游软件见 [平台对照表](platform-workflows.tsv)。厂商解码、搜库、三维重建、原始谱提峰和 METASPACE 注释仍使用对应软件。导入其结果时保留版本、参数、置信层级及来源。R 依赖工作流须用相应运行环境及匹配对象验收。
