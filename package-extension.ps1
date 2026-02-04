# PowerShell script to package the extension for Chrome Web Store submission
# Run this script from the project root directory

$version = "1.0.0"
$zipName = "tab-memory-saver-v$version.zip"

Write-Host "Packaging Tab Memory Saver extension..." -ForegroundColor Green

# Remove old ZIP if it exists
if (Test-Path $zipName) {
    Remove-Item $zipName
    Write-Host "Removed old package: $zipName" -ForegroundColor Yellow
}

# Files and folders to include
$itemsToInclude = @(
    "manifest.json",
    "background.js",
    "popup.html",
    "popup.js",
    "options.html",
    "options.js",
    "styles",
    "icons"
)

# Check if all required items exist
$missingItems = @()
foreach ($item in $itemsToInclude) {
    if (-not (Test-Path $item)) {
        $missingItems += $item
    }
}

if ($missingItems.Count -gt 0) {
    Write-Host "Error: Missing required files/folders:" -ForegroundColor Red
    foreach ($item in $missingItems) {
        Write-Host "  - $item" -ForegroundColor Red
    }
    exit 1
}

# Create the ZIP file
try {
    Compress-Archive -Path $itemsToInclude -DestinationPath $zipName -Force
    Write-Host "`nSuccess! Package created: $zipName" -ForegroundColor Green
    Write-Host "`nNext steps:" -ForegroundColor Cyan
    Write-Host "1. Go to https://chrome.google.com/webstore/devconsole" -ForegroundColor White
    Write-Host "2. Click 'New Item'" -ForegroundColor White
    Write-Host "3. Upload: $zipName" -ForegroundColor White
    Write-Host "4. Complete the store listing information" -ForegroundColor White
    Write-Host "5. Submit for review" -ForegroundColor White
} catch {
    Write-Host "Error creating package: $_" -ForegroundColor Red
    exit 1
}
