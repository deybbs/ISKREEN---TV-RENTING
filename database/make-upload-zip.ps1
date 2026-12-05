# Zips deploy\upload into deploy\iskreen-upload.zip with forward-slash paths (api/api.php),
# so a Linux web host's File Manager extracts real folders. Used by export-for-hosting.bat.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root 'deploy\upload'
$zipPath = Join-Path $root 'deploy\iskreen-upload.zip'
if (Test-Path $zipPath) { Remove-Item $zipPath }
$zip = [IO.Compression.ZipFile]::Open($zipPath, 'Create')
try {
    Get-ChildItem -LiteralPath $src -Recurse -File -Force | ForEach-Object {
        $rel = $_.FullName.Substring($src.Length + 1).Replace('\', '/')
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel) | Out-Null
    }
} finally {
    $zip.Dispose()
}
Write-Output "Zip created: deploy\iskreen-upload.zip"
