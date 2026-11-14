Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root "src-tauri\windows\installer"
$iconPath = Join-Path $root "src-tauri\icons\128x128.png"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function New-Canvas([int]$width, [int]$height) {
    $bitmap = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    return @{ Bitmap = $bitmap; Graphics = $graphics }
}

function Fill-Gradient($graphics, [int]$width, [int]$height, $from, $to, [float]$angle = 90) {
    $rect = New-Object System.Drawing.Rectangle(0, 0, $width, $height)
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $from, $to, $angle)
    $graphics.FillRectangle($brush, $rect)
    $brush.Dispose()
}

function Draw-Text($graphics, [string]$text, $font, $color, [float]$x, [float]$y, [float]$width, [float]$height, [string]$align = "Center") {
    $brush = New-Object System.Drawing.SolidBrush($color)
    $format = New-Object System.Drawing.StringFormat
    $format.Alignment = [System.Drawing.StringAlignment]::$align
    $format.LineAlignment = [System.Drawing.StringAlignment]::Center
    $format.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $rect = New-Object System.Drawing.RectangleF($x, $y, $width, $height)
    $graphics.DrawString($text, $font, $brush, $rect, $format)
    $format.Dispose()
    $brush.Dispose()
}

function Save-Bitmap($canvas, [string]$path) {
    $canvas.Graphics.Dispose()
    $canvas.Bitmap.Save($path, [System.Drawing.Imaging.ImageFormat]::Bmp)
    $canvas.Bitmap.Dispose()
}

$header = New-Canvas 150 57
Fill-Gradient $header.Graphics 150 57 ([System.Drawing.Color]::FromArgb(10, 11, 19)) ([System.Drawing.Color]::FromArgb(5, 5, 9)) 0
$headerGlow = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(34, 142, 156, 255))
$header.Graphics.FillEllipse($headerGlow, 94, -22, 74, 58)
$headerGlow.Dispose()
$accent = New-Object System.Drawing.Drawing2D.LinearGradientBrush((New-Object System.Drawing.Rectangle(0, 54, 150, 3)), [System.Drawing.Color]::FromArgb(142, 156, 255), [System.Drawing.Color]::FromArgb(99, 226, 208), 0)
$header.Graphics.FillRectangle($accent, 0, 54, 150, 3)
$accent.Dispose()
$headerIcon = [System.Drawing.Image]::FromFile($iconPath)
$header.Graphics.DrawImage($headerIcon, 11, 12, 31, 31)
$headerIcon.Dispose()
$headerTitle = New-Object System.Drawing.Font("Segoe UI", 12, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$headerSub = New-Object System.Drawing.Font("Segoe UI", 6.2, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
Draw-Text $header.Graphics "LIQUIDLYRICS" $headerTitle ([System.Drawing.Color]::FromArgb(244, 246, 255)) 48 9 88 20 "Near"
Draw-Text $header.Graphics "DESKTOP LYRICS" $headerSub ([System.Drawing.Color]::FromArgb(139, 145, 166)) 49 27 88 12 "Near"
$headerTitle.Dispose()
$headerSub.Dispose()
Save-Bitmap $header (Join-Path $outDir "header.bmp")

$side = New-Canvas 164 314
Fill-Gradient $side.Graphics 164 314 ([System.Drawing.Color]::FromArgb(17, 20, 42)) ([System.Drawing.Color]::FromArgb(5, 5, 9)) 105
$sideGlow = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(40, 142, 156, 255))
$side.Graphics.FillEllipse($sideGlow, -46, -54, 210, 180)
$sideGlow.Dispose()
$sideGlow2 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(24, 99, 226, 208))
$side.Graphics.FillEllipse($sideGlow2, -58, 236, 220, 120)
$sideGlow2.Dispose()
$edge = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(20, 255, 255, 255))
$side.Graphics.FillRectangle($edge, 162, 0, 1, 314)
$edge.Dispose()

$sideIcon = [System.Drawing.Image]::FromFile($iconPath)
$side.Graphics.DrawImage($sideIcon, 50, 39, 64, 64)
$sideIcon.Dispose()

$wordFont = New-Object System.Drawing.Font("Segoe UI", 13, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$tagFont = New-Object System.Drawing.Font("Segoe UI", 6.6, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$bodyFont = New-Object System.Drawing.Font("Segoe UI", 7.4, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$metaFont = New-Object System.Drawing.Font("Segoe UI", 6.2, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)

Draw-Text $side.Graphics "L I Q U I D L Y R I C S" $wordFont ([System.Drawing.Color]::FromArgb(244, 246, 255)) 14 119 136 20 "Center"
Draw-Text $side.Graphics "A N I M A T E D   L Y R I C S" $tagFont ([System.Drawing.Color]::FromArgb(139, 145, 166)) 14 141 136 12 "Center"

$rule = New-Object System.Drawing.Drawing2D.LinearGradientBrush((New-Object System.Drawing.Rectangle(60, 166, 44, 1)), [System.Drawing.Color]::FromArgb(142, 156, 255), [System.Drawing.Color]::FromArgb(99, 226, 208), 0)
$side.Graphics.FillRectangle($rule, 60, 166, 44, 1)
$rule.Dispose()

Draw-Text $side.Graphics "Synchronized lyrics," $bodyFont ([System.Drawing.Color]::FromArgb(128, 135, 160)) 14 181 136 14 "Center"
Draw-Text $side.Graphics "beautifully in motion." $bodyFont ([System.Drawing.Color]::FromArgb(128, 135, 160)) 14 195 136 14 "Center"
Draw-Text $side.Graphics "v2.0.0" $metaFont ([System.Drawing.Color]::FromArgb(91, 96, 116)) 14 279 66 12 "Near"
Draw-Text $side.Graphics "SCRAPERDEV BD" $metaFont ([System.Drawing.Color]::FromArgb(91, 96, 116)) 84 279 66 12 "Far"

$wordFont.Dispose()
$tagFont.Dispose()
$bodyFont.Dispose()
$metaFont.Dispose()
Save-Bitmap $side (Join-Path $outDir "sidebar.bmp")

Write-Host "Installer assets written to $outDir"
