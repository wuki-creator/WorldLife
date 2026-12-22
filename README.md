# WorldLife · 时空多组学平台

平台提供样本管理、质控、组学分析和虚拟细胞推演。测序与图像索引及六种参考条件回放可离线使用。新分子的 MorphTime-Loop 推理需要本地 Python 模型环境。

## 运行

在项目根目录执行以下命令，推荐 Python 3.12。

```bash
python serve.py --port 8808
```

Windows 可运行 `./start_local.ps1`，macOS 和 Linux 可运行 `bash start_local.sh`。服务只监听本机。直接打开 HTML 文件会受浏览器本地文件策略限制。

- [平台首页](http://127.0.0.1:8808/)
- [测序与图像匹配](http://127.0.0.1:8808/?page=governance&tab=pairs)
- [空间蛋白扰动](http://127.0.0.1:8808/?page=simulation&mode=protein&sample=SMP-008)

## 测序和组织图像如何对应

进入数据治理的「测序与图像匹配」，或从样本的「更多」进入。每条记录对应一个测序或图像侧观测，可保存路径或实际文件。空间图像的标识来自分割表、坐标表或人工确认的映射，平台不会从图片文件名猜测细胞身份。

1. 选择平台下的样本，填写切片、视野和文库。两个文件属于同一检测时，两侧使用相同的样本和范围。空视野和空文库只和同样的空字段匹配。
2. 登记 Cell ID 或 Barcode，保留大小写、前导零和条码后缀。可以分别导入 CSV、TSV 及其 gzip 压缩文件，点击「下载模板」获取表头。表中可省略由表单统一指定的字段。建议每批不超过 10 万行。
3. 相同范围内至少一个标识相同，且双方都提供的标识无冲突，才能组成唯一配对。重复标识、一个细胞对应多个条码候选、两侧另一个标识不同都会列为冲突。标签相似只作候选提示。
4. 按平台、样本、状态或关键字检索。打开文件查看两侧元数据、编辑、下载或删除单侧记录。修改后即时重算。PNG、JPEG 和 WebP 附件可预览，提供同一图像坐标系的像素位置或标定后的 µm 位置时可显示定位圈。大型病理切片需由原生软件查看。
5. 导出结果是当前筛选的配对清单，不含原始附件。索引、附加文件和复核状态仅存于当前站点的浏览器 IndexedDB，切换浏览器、域名或端口会使用不同存储。清除站点数据会删除本地记录。原始文件请另行保管。原有演示样本目录的临时导入记录只在当前会话内存中保留。

示例格式如下。每个文件角色单独提交，预先选定平台、样本和切片。用 **protein:** 前缀标记蛋白强度列。跨轮次同一标记应使用可区分的通道名。

```csv
slide_id,fov,library,cell_id,barcode,file,x,y,unit,valid,protein:CD8
S1,R1,L1,0001,AA-1,tissue.png,120,240,px,1,15.2
```

```csv
slide_id,fov,library,cell_id,barcode,file
S1,R1,L1,0001,AA-1,counts.h5
```

## 空间蛋白管理与解释范围

- 首次访问载入项目自带 CODEX reg001 A 细胞特征表，366 个观测、58 个通道。表中为图像衍生值，缺少同片测序时保留单侧记录。没有可靠标尺时距离按原坐标计算。
- 单独记录供体、细胞类型、坐标单位、比例尺、掩膜标识、有效性、配准误差、干预条件、分配层级、时间点及对照来源。未给出的干预条件保持为空。valid 为 0 的观测排除，未填写视为没有额外掩膜。
- 点击「通道复核」记录抗体克隆、染色轮次、定位、对照、异常、判读版本和可用范围。同一标记在任一轮被限用或暂停时，暂不导出该标记的空间结果。保留原信号供复查。
- 从已登记的图像表读取坐标与蛋白值，每个视野最多计算 3,500 个点。点选假设来源，在半径图上计算最短路径。局部暴露 E = (1 − ρ) exp(−d直 / ℓ) + ρ exp(−d路 / ℓ)。来源自身与不可达点的 E 留空。图只连接有效点，不解析外部掩膜的多边形。默认半径、衰减尺度与权重为交互示例参数。
- 形态差值乘以 E 是可选的空间敏感性演示。细胞系模型没有用患者切片训练或校准，不能将投影视作实测蛋白变化或临床效应。没有独立干预与对照时只解释几何关系和模型输出。

## 启用实时推理

在 WorldLife 根目录、独立 Python 环境中执行以下命令。模型源码目录与 WorldLife 同级，也可设置环境变量 COGNITIVELIVE_DIR 指向该仓库。首次运行需要为依赖和模型预留磁盘空间，并联网获取固定版本 IBM MoLFormer 权重。

```bash
git clone https://github.com/wuki-creator/Cognitivelive.git ../Cognitivelive
git -C ../Cognitivelive checkout eba6da4fec378c2410e46f94eb66656e0140404a
python -m pip install -r ../Cognitivelive/morphtime/requirements.txt "torch==2.6.0" "python-dateutil<3"
python serve.py --port 8808
```

- 原版 [MorphTime-Loop](https://github.com/wuki-creator/Cognitivelive/tree/eba6da4fec378c2410e46f94eb66656e0140404a/morphtime/loop) 的 loop_731.pt 用于开启和关闭反馈的成对推理，返回 0 至 48 h 的 9 个时间点、128 个形态指标、6 维状态与 14 个通路签名。输入 SMILES、细胞系 U2OS / A549 / MCF7 和 Batch2 剂量档 1 至 6。档位不代表浓度。模型请求仅发送上述三项到本机。实时模式不生成显微图。
- 仓库内置六组 U2OS 预计算对照，使用 24 个参考细胞展示 STAT3 和 PCNA 模拟荧光。每组帧均进行 SHA-256 校验。[数据来源及署名](real-assets/morph-loop/SOURCES.md)。
- 缓存默认位于项目上级的 .worldlife-runtime/cache/morph，可通过 WORLDLIFE_RUNTIME 指定运行目录。模型依赖、用户上传及本机缓存均不在 Git 中。

## 开发和测试

```bash
python v2_10x/build_v2.py
node --test tests/spatial_index.test.js
```

前端源文件位于 v2_10x，构建产物为 index.html。real-assets 和 real-bins 提供示例数据与报告资源。serve.py 运行本机 HTTP 服务和可选推理接口。使用已安装 Playwright 的 Node 环境，在实时推理服务启动后运行 `node tests/workspace.cjs` 验证浏览器流程。
