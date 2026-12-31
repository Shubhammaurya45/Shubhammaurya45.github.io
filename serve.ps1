# Tiny local preview server for this static portfolio — no Node or Python needed.
# Usage:  powershell -ExecutionPolicy Bypass -File .\serve.ps1 [-Port 4173]
# Then open http://127.0.0.1:4173/ in your browser. Ctrl+C stops the server.
# Supports HTTP Range requests so the gameplay <video> can be scrubbed locally.
param(
  [string]$Root = $PSScriptRoot,
  [int]$Port = 4173
)
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath($Root).TrimEnd('\')
$mime = @{
  '.html' = 'text/html; charset=utf-8'; '.htm' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8';  '.js'  = 'text/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'; '.svg' = 'image/svg+xml'
  '.png'  = 'image/png'; '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.webp' = 'image/webp'; '.gif' = 'image/gif'
  '.ico'  = 'image/x-icon'; '.pdf' = 'application/pdf'; '.woff2' = 'font/woff2'; '.woff' = 'font/woff'
  '.txt'  = 'text/plain; charset=utf-8'; '.md' = 'text/plain; charset=utf-8'
  '.mp4'  = 'video/mp4'; '.webm' = 'video/webm'; '.vtt' = 'text/vtt; charset=utf-8'
}
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
$listener.Start()
Write-Host "Portfolio preview: http://127.0.0.1:$Port/  (serving $root)"
Write-Host "Press Ctrl+C to stop."
try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $stream = $client.GetStream()
      $stream.ReadTimeout = 2000
      $stream.WriteTimeout = 15000
      $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 4096, $true)
      $line = $reader.ReadLine()
      $method = 'GET'; $url = '/'; $rangeHeader = $null
      if ($line) {
        $parts = $line -split ' '
        if ($parts.Length -ge 2) { $method = $parts[0]; $url = $parts[1] }
      }
      while ($true) {
        $h = $reader.ReadLine()
        if ($null -eq $h -or $h -eq '') { break }
        if ($h -match '^(?i)Range:\s*bytes=(\d*)-(\d*)\s*$') { $rangeHeader = @($Matches[1], $Matches[2]) }
      }
      $status = '200 OK'
      $bytes = [byte[]]@()
      $ct = 'application/octet-stream'
      $rawPath = ($url -split '\?')[0]
      $rel = [System.Uri]::UnescapeDataString($rawPath).TrimStart('/')
      if ($rel -eq '') { $rel = 'index.html' }
      $full = [System.IO.Path]::GetFullPath((Join-Path $root ($rel -replace '/', '\')))
      # The trailing separator matters: it stops sibling folders like "Portfolio-Classic" from matching the prefix.
      if (-not $full.StartsWith($root + '\', [System.StringComparison]::OrdinalIgnoreCase)) {
        $status = '403 Forbidden'; $bytes = [System.Text.Encoding]::UTF8.GetBytes('Forbidden'); $ct = 'text/plain; charset=utf-8'
      } elseif (Test-Path -LiteralPath $full -PathType Container) {
        $full = Join-Path $full 'index.html'
        if (Test-Path -LiteralPath $full -PathType Leaf) {
          $bytes = [System.IO.File]::ReadAllBytes($full); $ct = $mime['.html']
        } else {
          $status = '404 Not Found'; $bytes = [System.Text.Encoding]::UTF8.GetBytes('Not found'); $ct = 'text/plain; charset=utf-8'
        }
      } elseif (Test-Path -LiteralPath $full -PathType Leaf) {
        $bytes = [System.IO.File]::ReadAllBytes($full)
        $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
        if ($mime.ContainsKey($ext)) { $ct = $mime[$ext] }
      } else {
        $status = '404 Not Found'; $bytes = [System.Text.Encoding]::UTF8.GetBytes('Not found'); $ct = 'text/plain; charset=utf-8'
      }

      $send = $bytes
      $extra = ''
      $total = $bytes.Length
      if ($rangeHeader -and $status -eq '200 OK' -and $total -gt 0) {
        $from = [int64]0; $to = [int64]($total - 1); $valid = $true
        $a = $rangeHeader[0]; $b = $rangeHeader[1]
        if ($a -ne '') {
          $from = [int64]$a
          if ($b -ne '') { $to = [Math]::Min([int64]$b, $total - 1) }
        } elseif ($b -ne '') {
          $suffix = [int64]$b
          if ($suffix -le 0) { $valid = $false } else { $from = [Math]::Max([int64]0, $total - $suffix) }
        } else { $valid = $false }
        if (-not $valid -or $from -gt $to -or $from -ge $total) {
          $status = '416 Range Not Satisfiable'
          $send = [byte[]]@()
          $ct = 'text/plain; charset=utf-8'
          $extra = "Content-Range: bytes */$total`r`n"
        } else {
          $len = [int]($to - $from + 1)
          $send = New-Object byte[] $len
          [System.Buffer]::BlockCopy($bytes, [int]$from, $send, 0, $len)
          $status = '206 Partial Content'
          $extra = "Content-Range: bytes $from-$to/$total`r`n"
        }
      }

      $head = "HTTP/1.1 $status`r`n" +
              "Content-Type: $ct`r`n" +
              "Content-Length: $($send.Length)`r`n" +
              "Accept-Ranges: bytes`r`n" +
              $extra +
              "Cache-Control: no-store`r`n" +
              "Connection: close`r`n" +
              "X-Content-Type-Options: nosniff`r`n`r`n"
      $hb = [System.Text.Encoding]::ASCII.GetBytes($head)
      $stream.Write($hb, 0, $hb.Length)
      if ($method -ne 'HEAD' -and $send.Length -gt 0) { $stream.Write($send, 0, $send.Length) }
      $stream.Flush()
    } catch {
      # a dropped connection should never take the preview server down
    } finally {
      try { $client.Close() } catch {}
    }
  }
} finally {
  $listener.Stop()
}
