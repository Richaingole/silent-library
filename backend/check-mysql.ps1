# PowerShell script to check and start MySQL
Write-Host "Checking MySQL services..." -ForegroundColor Cyan

$mysqlServices = Get-Service | Where-Object {$_.DisplayName -like "*MySQL*"}

if ($mysqlServices.Count -eq 0) {
    Write-Host "❌ No MySQL services found!" -ForegroundColor Red
    Write-Host "   MySQL might not be installed." -ForegroundColor Yellow
    Write-Host "   Download from: https://dev.mysql.com/downloads/mysql/" -ForegroundColor Yellow
    exit
}

Write-Host "`nFound MySQL services:" -ForegroundColor Green
foreach ($service in $mysqlServices) {
    $status = if ($service.Status -eq "Running") { "✅ Running" } else { "❌ Stopped" }
    Write-Host "  - $($service.DisplayName): $status" -ForegroundColor $(if ($service.Status -eq "Running") { "Green" } else { "Red" })
}

$stoppedServices = $mysqlServices | Where-Object {$_.Status -ne "Running"}

if ($stoppedServices.Count -gt 0) {
    Write-Host "`n⚠️  MySQL is not running!" -ForegroundColor Yellow
    Write-Host "`nTo start MySQL, run this command as Administrator:" -ForegroundColor Cyan
    Write-Host "  net start $($stoppedServices[0].Name)" -ForegroundColor White
    
    $response = Read-Host "`nDo you want to try starting MySQL now? (requires Admin) [y/N]"
    if ($response -eq "y" -or $response -eq "Y") {
        try {
            Write-Host "Attempting to start MySQL..." -ForegroundColor Cyan
            Start-Service -Name $stoppedServices[0].Name -ErrorAction Stop
            Write-Host "✅ MySQL started successfully!" -ForegroundColor Green
            Write-Host "   Wait a few seconds, then test: node test-db-connection.js" -ForegroundColor Cyan
        } catch {
            Write-Host "❌ Failed to start MySQL. You need Administrator rights." -ForegroundColor Red
            Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
            Write-Host "`n   Please run PowerShell as Administrator and try again." -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "`n✅ MySQL is already running!" -ForegroundColor Green
    Write-Host "   You can test the connection: node test-db-connection.js" -ForegroundColor Cyan
}


