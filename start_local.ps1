param([int]$Port = 8808, [string]$Python = "python")
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host "Starting WorldLife at http://127.0.0.1:$Port/"
$runtime = Join-Path (Split-Path -Parent $root) ".worldlife-runtime"
if (Test-Path -LiteralPath "$runtime/packages/torch") {
    $env:PYTHONPATH = Join-Path $runtime "packages"
    $env:PYTHONUTF8 = "1"
    $localPython = "$env:APPDATA/uv/python/cpython-3.12.14-windows-x86_64-none/python.exe"
    if ($Python -eq "python" -and (Test-Path -LiteralPath $localPython)) { $Python = $localPython }
}
& $Python "$root/serve.py" --port $Port
