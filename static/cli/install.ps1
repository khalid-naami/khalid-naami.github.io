# Khalid Naami Official Rust CLI Installer for Windows (PowerShell)
# Usage: irm https://khalidnaami.com/cli/install.ps1 | iex

$ErrorActionPreference = "Stop"

$Repo = "khalid-naami/khalid-naami.github.io"
$Asset = "khalidnaami-windows-x64.exe"
$InstallDir = Join-Path $env:USERPROFILE ".khalidnaami\bin"
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

$DownloadUrl = "https://github.com/$Repo/releases/latest/download/$Asset"
$TargetBin = Join-Path $InstallDir "khalidnaami.exe"

Write-Host "Downloading khalidnaami Rust CLI from $DownloadUrl ..." -ForegroundColor Cyan
Invoke-WebRequest -Uri $DownloadUrl -OutFile $TargetBin -UseBasicParsing

# Add to User PATH if missing
$UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
if (-not $UserPath) { $UserPath = "" }
if ($UserPath.Split(";") -notcontains $InstallDir) {
  $NewPath = if ($UserPath.TrimEnd(";") -eq "") { $InstallDir } else { "$($UserPath.TrimEnd(';'));$InstallDir" }
  [Environment]::SetEnvironmentVariable("Path", $NewPath, "User")
  $env:Path = "$env:Path;$InstallDir"
  Write-Host "Added $InstallDir to your User PATH." -ForegroundColor Green
}

$Hash = (Get-FileHash -Path $TargetBin -Algorithm SHA256).Hash.ToLower()
Write-Host ""
Write-Host "[OK] khalidnaami Rust CLI installed successfully!" -ForegroundColor Green
Write-Host "     Binary  : $TargetBin" -ForegroundColor DarkGray
Write-Host "     SHA-256 : $Hash" -ForegroundColor DarkGray
Write-Host "     Try now : khalidnaami doctor" -ForegroundColor Cyan
