# publish.ps1

Write-Host "🚀 Starting Wahub One-Click Publish Process..." -ForegroundColor Green

# 1. Clean up old Docker resources if they exist
Write-Host "🧹 Cleaning up old Docker resources..." -ForegroundColor Yellow
docker compose down --rmi local 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "ℹ️ No existing containers/images to clean or cleanup failed (ignorable)." -ForegroundColor Gray
}

# 2. Git Operations
Write-Host "📦 Git: Adding files..." -ForegroundColor Cyan
git add .

Write-Host "📦 Git: Committing changes..." -ForegroundColor Cyan
git commit -m "Auto-update: Wahub branding and fixes" 
if ($LASTEXITCODE -ne 0) {
    Write-Host "ℹ️ No changes to commit or commit failed." -ForegroundColor Gray
}

Write-Host "🚀 Git: Pushing to GitHub..." -ForegroundColor Cyan
git push origin main
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️ Git push failed. Please check your remote/branch settings." -ForegroundColor Red
    # We continue even if git push fails, as Docker push might be the priority
} else {
    Write-Host "✅ Git push successful!" -ForegroundColor Green
}

# 3. Docker Operations
Write-Host "🐳 Docker: Building image..." -ForegroundColor Cyan
docker compose build --no-cache

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker build failed. Exiting." -ForegroundColor Red
    exit 1
}

Write-Host "🚀 Docker: Pushing to Docker Hub..." -ForegroundColor Cyan
docker compose push

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Docker push successful!" -ForegroundColor Green
    Write-Host "🎉 All done! Project is updated on GitHub and Docker Hub." -ForegroundColor Green
} else {
    Write-Host "❌ Docker push failed. Please ensure you are logged in (docker login)." -ForegroundColor Red
    exit 1
}
