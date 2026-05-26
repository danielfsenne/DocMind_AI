# DocMind AI — Windows Setup Script
Write-Host "=== DocMind AI Setup ===" -ForegroundColor Cyan

# Check dependencies
Write-Host "`nVerificando dependencias..." -ForegroundColor Yellow

$bunVersion = (bun --version 2>$null)
if ($bunVersion) { Write-Host "✓ Bun $bunVersion" -ForegroundColor Green }
else { Write-Host "✗ Bun nao encontrado. Instale em https://bun.sh" -ForegroundColor Red; exit 1 }

$dockerVersion = (docker --version 2>$null)
if ($dockerVersion) { Write-Host "✓ $dockerVersion" -ForegroundColor Green }
else { Write-Host "✗ Docker nao encontrado. Instale Docker Desktop." -ForegroundColor Red; exit 1 }

# Check ports
Write-Host "`nVerificando portas..." -ForegroundColor Yellow
$ports = @(5432, 6379, 3000, 3001)
foreach ($port in $ports) {
    $inUse = netstat -ano | Select-String ":$port "
    if ($inUse) { Write-Host "⚠ Porta $port em uso" -ForegroundColor Yellow }
    else { Write-Host "✓ Porta $port livre" -ForegroundColor Green }
}

# Copy .env if not exists
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "`n✓ .env criado a partir de .env.example" -ForegroundColor Green
    Write-Host "  IMPORTANTE: Edite .env e adicione suas API keys!" -ForegroundColor Yellow
}

# Start Docker services
Write-Host "`nIniciando servicos Docker..." -ForegroundColor Yellow
docker compose up -d
Start-Sleep -Seconds 5

# Install dependencies
Write-Host "`nInstalando dependencias do backend..." -ForegroundColor Yellow
Set-Location apps/api
bun install
bun run prisma generate
bun run prisma migrate dev --name init
Set-Location ../..

Write-Host "`nInstalando dependencias do frontend..." -ForegroundColor Yellow
Set-Location apps/web
npm install
Set-Location ../..

Write-Host "`n=== Setup concluido! ===" -ForegroundColor Green
Write-Host "Para iniciar o projeto:" -ForegroundColor Cyan
Write-Host "  bun run dev:api   # Backend na porta 3001"
Write-Host "  bun run dev:web   # Frontend na porta 3000"
