# Zero-dependency local static file server (no Python/Node required).
# Usage: powershell -ExecutionPolicy Bypass -File serve.ps1 [-Port 8000]
param(
  [int]$Port = 8000
)

$root = $PSScriptRoot

# Keep the offline content bundle in sync with content/*.md before serving.
$buildScript = Join-Path $root "build-content.ps1"
if (Test-Path $buildScript) {
  & $buildScript
}

$mime = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css"
  ".js"   = "application/javascript"
  ".md"   = "text/markdown; charset=utf-8"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".png"  = "image/png"
  ".svg"  = "image/svg+xml"
  ".ico"  = "image/x-icon"
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)

try {
  $listener.Start()
}
catch {
  Write-Error "Could not start server on port $Port (it may already be in use). Try: .\serve.ps1 -Port 8001"
  exit 1
}

Write-Output "Serving $root"
Write-Output "Open $prefix in your browser (Ctrl+C here to stop)."
Start-Process $prefix

while ($listener.IsListening) {
  $context = $listener.GetContext()
  $request = $context.Request
  $response = $context.Response
  try {
    $path = [System.Uri]::UnescapeDataString($request.Url.LocalPath)
    if ($path -eq "/") { $path = "/index.html" }
    $filePath = Join-Path $root $path.TrimStart("/")

    if (Test-Path $filePath -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
      $response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
      $bytes = [System.IO.File]::ReadAllBytes($filePath)
      $response.OutputStream.Write($bytes, 0, $bytes.Length)
    }
    else {
      $response.StatusCode = 404
      $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $path")
      $response.OutputStream.Write($notFound, 0, $notFound.Length)
    }
  }
  catch {
    $response.StatusCode = 500
  }
  finally {
    $response.OutputStream.Close()
  }
}
