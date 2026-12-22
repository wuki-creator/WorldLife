"""Run the static app on loopback, with optional live MorphTime-Loop inference."""
import argparse
import hashlib
import json
import os
import sys
import threading
import traceback
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
SOURCE = Path(os.environ.get("COGNITIVELIVE_DIR", ROOT.parent / "Cognitivelive")).resolve()
RUNTIME = Path(os.environ.get("WORLDLIFE_RUNTIME", ROOT.parent / ".worldlife-runtime")).resolve()
DIGEST = "d5297a5d3c5243c3d98873f549fc150e9f16b45751e973f7a5171644e28fdec2"
lock = threading.Lock()
bundle = None


def predict(data):
    global bundle
    if not isinstance(data, dict):
        raise ValueError("请求格式错误")
    cell, dose, smiles = (data.get(k) for k in ("cell", "dose", "smiles"))
    if cell not in ("U2OS", "A549", "MCF7") or type(dose) is not int or not 1 <= dose <= 6:
        raise ValueError("请选择支持的细胞系和剂量档")
    if not isinstance(smiles, str) or not 0 < len(smiles.strip()) <= 600 or not smiles.isascii() or any(c.isspace() for c in smiles):
        raise ValueError("请输入有效的 SMILES")
    with lock:
        folder = SOURCE / "morphtime" / "loop"
        if bundle is None:
            path = folder / "loop_731.pt"
            if hashlib.sha256(path.read_bytes()).hexdigest() != DIGEST:
                raise RuntimeError("Unexpected MorphTime-Loop checkpoint")
            sys.path.insert(0, str(folder))
            from infer_loop import load_loop, torch
            torch.set_num_threads(3)
            bundle = load_loop(path)
        from infer_loop import query
        def forward(enable):
            raw = query(bundle, smiles, cell, dose, feedback=enable)
            return {"profile": raw["morphology"], "state": raw["state"], "hall": raw["signatures"]}, raw
        on, raw = forward(True)
        off, _ = forward(False)
        return dict(on=on, off=off, cell=cell, dose=dose, features=raw["features"],
                    pathways=raw["pathways"], time=raw["hours"], checkpoint=DIGEST)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def list_directory(self, path):
        self.send_error(404)

    def send_head(self):
        resolved = Path(self.translate_path(self.path)).resolve()
        if not resolved.is_relative_to(ROOT) or any(p.startswith(".") for p in resolved.relative_to(ROOT).parts):
            self.send_error(404)
            return None
        return super().send_head()

    def respond(self, status, obj):
        body = json.dumps(obj, allow_nan=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if urlsplit(self.path).path != "/api/morphtime":
            return self.respond(404, {"error": "路径错误"})
        hosts = {f"{h}:{self.server.server_port}" for h in ("127.0.0.1", "localhost")}
        host = self.headers.get("Host")
        if host not in hosts or self.headers.get("Origin", "http://" + host) != "http://" + host:
            return self.respond(403, {"error": "仅允许本地应用调用"})
        if self.headers.get_content_type() != "application/json":
            return self.respond(415, {"error": "需要 JSON"})
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 4096:
                raise ValueError("请求大小无效")
            self.respond(200, predict(json.loads(self.rfile.read(size))))
        except ValueError:
            self.respond(400, {"error": "请核对分子序列、细胞系和剂量档。"})
        except Exception:
            traceback.print_exc()
            self.respond(503, {"error": "推理环境不可用，请检查 Cognitivelive 依赖和权重。"})


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8808)
    args = parser.parse_args()
    RUNTIME.mkdir(parents=True, exist_ok=True)
    os.chdir(RUNTIME)  # Upstream encoder writes cache/morph relative to the working directory.
    ThreadingHTTPServer(("127.0.0.1", args.port), Handler).serve_forever()
