param(
    [int]$Port = 8080,
    [switch]$NoBrowser
)

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
# Dau phan cach o cuoi de thu muc cung tien to (vd. prototype-cu) khong lot qua buoc kiem tra
$sep = [System.IO.Path]::DirectorySeparatorChar
$RootPrefix = [System.IO.Path]::GetFullPath($RootDir).TrimEnd($sep) + $sep
$listener = $null
$chosenPort = $Port

for ($p = $Port; $p -le ($Port + 10); $p++) {
    try {
        $tryListener = New-Object System.Net.HttpListener
        $tryListener.Prefixes.Add("http://localhost:$p/")
        $tryListener.Start()
        $listener = $tryListener
        $chosenPort = $p
        break
    } catch {
        if ($tryListener) { $tryListener.Close() }
    }
}

if (-not $listener) {
    Write-Error "Khong the mo cong HTTP tu $Port den $($Port + 10)."
    exit 1
}

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".mjs"  = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".svg"  = "image/svg+xml"
    ".woff2" = "font/woff2"
    ".txt"  = "text/plain; charset=utf-8"
    ".png"  = "image/png"
    ".ico"  = "image/x-icon"
}

$url = "http://localhost:$chosenPort/"
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " PyGuard 10 - HCMUE Research Prototype dang chay tai:" -ForegroundColor Green
Write-Host " $url" -ForegroundColor Yellow
Write-Host " Nhan Ctrl + C de dung may chu." -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Cyan

if (-not $NoBrowser) {
    Start-Process $url
}

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $rawPath = [System.Uri]::UnescapeDataString($request.Url.AbsolutePath)
        if ($rawPath -eq "/" -or [string]::IsNullOrWhiteSpace($rawPath)) {
            $rawPath = "/index.html"
        }

        $relativePath = $rawPath.TrimStart("/").Replace("/", [System.IO.Path]::DirectorySeparatorChar)
        $fullPath = [System.IO.Path]::GetFullPath((Join-Path $RootDir $relativePath))

        # Chan truy cap ngoai thu muc prototype
        if (-not $fullPath.StartsWith($RootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
            $response.StatusCode = 403
            $response.Close()
            continue
        }

        if (Test-Path $fullPath -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
            $contentType = $mimeTypes[$ext]
            if (-not $contentType) { $contentType = "application/octet-stream" }
            $bytes = [System.IO.File]::ReadAllBytes($fullPath)
            $response.ContentType = $contentType
            $response.ContentLength64 = $bytes.Length
            $response.StatusCode = 200
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $rawPath")
            $response.ContentType = "text/plain; charset=utf-8"
            $response.ContentLength64 = $notFound.Length
            $response.OutputStream.Write($notFound, 0, $notFound.Length)
        }
        $response.Close()
    }
} finally {
    $listener.Stop()
    $listener.Close()
}
