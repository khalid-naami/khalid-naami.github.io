# Khalid Naami Official Terminal CLI Installer for Windows (PowerShell)
# Usage: irm https://khalidnaami.com/cli/install.ps1 | iex

$ErrorActionPreference = "Stop"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "[ERROR] Node.js >= 18 is required. Install from https://nodejs.org/" -ForegroundColor Red
  exit 1
}

$InstallDir = Join-Path $env:USERPROFILE ".khalidnaami\bin"
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

# Remove legacy binary if upgrading from v1
$LegacyExe = Join-Path $InstallDir "khalidnaami.exe"
if (Test-Path $LegacyExe) { Remove-Item -Force $LegacyExe }

$CliScript = Join-Path $InstallDir "khalidnaami.mjs"
Write-Host "Downloading khalidnaami CLI v2.1.0 from https://khalidnaami.com/cli/khalidnaami.mjs ..." -ForegroundColor Cyan
Invoke-WebRequest -Uri "https://khalidnaami.com/cli/khalidnaami.mjs" -OutFile $CliScript -UseBasicParsing

# Create Windows .cmd wrappers for both `khalidnaami` and `kn`
$Wrapper = "@echo off`r`nnode `"%~dp0khalidnaami.mjs`" %*`r`n"
Set-Content -Path (Join-Path $InstallDir "khalidnaami.cmd") -Value $Wrapper -Encoding ASCII
Set-Content -Path (Join-Path $InstallDir "kn.cmd") -Value $Wrapper -Encoding ASCII

# Add to User PATH if missing
$UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
if (-not $UserPath) { $UserPath = "" }
if ($UserPath.Split(";") -notcontains $InstallDir) {
  $NewPath = if ($UserPath.TrimEnd(";") -eq "") { $InstallDir } else { "$($UserPath.TrimEnd(';'));$InstallDir" }
  [Environment]::SetEnvironmentVariable("Path", $NewPath, "User")
  $env:Path = "$env:Path;$InstallDir"
  Write-Host "Added $InstallDir to your User PATH." -ForegroundColor Green
}

$Hash = (Get-FileHash -Path $CliScript -Algorithm SHA256).Hash.ToLower()
Write-Host ""
Write-Host "[OK] khalidnaami CLI v2.0.0 installed successfully!" -ForegroundColor Green
Write-Host "     SHA-256 : $Hash" -ForegroundColor DarkGray
Write-Host "     Commands: khalidnaami | kn" -ForegroundColor White
Write-Host "     Try now : khalidnaami doctor" -ForegroundColor Cyan
