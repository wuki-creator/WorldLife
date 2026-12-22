#!/usr/bin/env bash
PORT=${1:-8808}
cd "$(dirname "$0")"
echo "Serving SCUT Spatial Multi-Omics Platform at http://127.0.0.1:${PORT}/"
exec python3 serve.py --port "${PORT}"