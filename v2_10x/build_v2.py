# -*- coding: utf-8 -*-
"""Bundle Spatial Multi-Omics Platform into a single standalone index.html."""
import pathlib

SRC = pathlib.Path(__file__).resolve().parent
OUT_DIR = SRC.parent
OUT_DIR.mkdir(parents=True, exist_ok=True)

css = (SRC / "styles_10x.css").read_text(encoding="utf-8")
css += "\n" + (SRC / "spatial_workspace.css").read_text(encoding="utf-8")
js_all = "\n\n".join([
    (SRC / "official_specs.js").read_text(encoding="utf-8"),
    (SRC / "charts_real.js").read_text(encoding="utf-8"),
    (SRC / "official_qc_plots.js").read_text(encoding="utf-8"),
    (SRC / "platform_native_charts.js").read_text(encoding="utf-8"),
    (SRC / "qc_thresholds.js").read_text(encoding="utf-8"),
    (SRC / "managed_visuals.js").read_text(encoding="utf-8"),
    (SRC / "omics_qc_suite.js").read_text(encoding="utf-8"),
    (SRC / "agent_code_studio.js").read_text(encoding="utf-8"),
    (SRC / "spatial_protein_imgqc.js").read_text(encoding="utf-8"),
    (SRC / "he_st_pairing.js").read_text(encoding="utf-8"),
    (SRC / "extended_platforms_pack.js").read_text(encoding="utf-8"),
    (SRC / "report_10x.js").read_text(encoding="utf-8"),
    (SRC / "virtual_cell_10x.js").read_text(encoding="utf-8"),
    (SRC / "app_main.js").read_text(encoding="utf-8"),
    (SRC / "prediction_studio.js").read_text(encoding="utf-8"),
    (SRC / "agent_models_studio.js").read_text(encoding="utf-8"),
    (SRC / "tcga_home.js").read_text(encoding="utf-8"),
    (SRC / "sample_detail.js").read_text(encoding="utf-8"),
    (SRC / "spatial_index.js").read_text(encoding="utf-8"),
    (SRC / "spatial_assets.js").read_text(encoding="utf-8"),
    (SRC / "protein_loop.js").read_text(encoding="utf-8"),
])

html = f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>华南理工大学时空多组学智能系统</title>
<style>
{css}
</style>
</head>
<body>
<header class="topbar">
  <div class="brand">
    <div class="brand-mark" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="14" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
      </svg>
    </div>
    <div>
      <span class="brand-title">华南理工大学时空多组学智能系统</span>
      <span class="brand-sub">BioMap 百图生科 · 时空多模态计算平台</span>
    </div>
  </div>
  <div class="top-right"></div>
</header>

<aside class="sidebar">
  <div class="nav-group">平台门户</div>
  <div class="nav active" data-page="home" onclick="goPage('home')">
    <span class="ico"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg></span>
    <span>首页总览</span>
  </div>

  <div class="nav-group">核心分析工作台</div>
  <div class="nav" data-page="governance" onclick="goPage('governance')">
    <span class="ico"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg></span>
    <span>数据治理</span>
  </div>
  <div class="nav" data-page="prediction" onclick="goPage('prediction')">
    <span class="ico"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></span>
    <span>组学补齐与预测</span>
  </div>
  <div class="nav" data-page="simulation" onclick="goPage('simulation')">
    <span class="ico"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="9"/><line x1="20.5" y1="16" x2="14.6" y2="13.5"/><line x1="3.5" y1="16" x2="9.4" y2="13.5"/></svg></span>
    <span>虚拟细胞推演</span>
  </div>

  <div class="nav-group">智能体与扩展</div>
  <div class="nav" data-page="agent" onclick="goPage('agent')">
    <span class="ico" style="color:#818cf8"><svg width="15" height="15" viewBox="0 0 28 28" fill="currentColor"><path d="M14 2C14.8 9.2 18.8 13.2 26 14C18.8 14.8 14.8 18.8 14 26C13.2 18.8 9.2 14.8 2 14C9.2 13.2 13.2 9.2 14 2Z"/></svg></span>
    <span>Agent 智能分析</span>
  </div>
  <div class="nav" data-page="models" onclick="goPage('models')">
    <span class="ico"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/></svg></span>
    <span>模型管理与扩展</span>
  </div>

  <div class="nav-group">系统运维</div>
  <div class="nav" data-page="audit" onclick="goPage('audit')">
    <span class="ico"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></span>
    <span>权限与操作审计</span>
  </div>

  <div class="sidebar-foot">
    <strong>华南理工大学国际校区</strong>
    未来技术学院 · 时空多组学平台
  </div>
</aside>

<main>
  <div class="subbar">
    <div class="crumb"><span>时空多组学智能系统</span> / <b id="crumb-current">首页总览</b></div>
  </div>
  <div class="page" id="page-root"></div>
</main>

<div id="overlay"></div>
<div id="toast" class="toast hidden"></div>
<div id="canvas-live-tip"></div>
<div id="score-formula-tip" onmouseenter="keepScoreTip()" onmouseleave="hideScoreTip()"></div>
<input type="file" id="localfiles" multiple hidden>
<input type="file" id="localdir" webkitdirectory multiple hidden>

<script>
{js_all}
</script>
</body>
</html>
"""

out_file = OUT_DIR / "index.html"
out_file.write_text(html, encoding="utf-8")
print(f"Built {out_file} ({len(html.encode('utf-8')):,} bytes)")
