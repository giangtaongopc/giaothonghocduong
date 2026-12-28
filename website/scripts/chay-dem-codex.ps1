# Chay Codex qua dem lam anh dai dien Thoat Diem Mu (viec: website/docs/diem-mu/giao-codex-anh-dai-dien.md).
# Mo PowerShell, chay:
#   powershell -ExecutionPolicy Bypass -File D:\giaothonghocduong\website\scripts\chay-dem-codex.ps1
# Tuy chon: -Gio 10 (toi da bao nhieu gio), -ChiThu (chi dung web + Chrome, chup thu, KHONG goi Codex), -BoQuaBuild
# Dung khi: nghiem thu dat | het gio | 4 vong lien tiep khong tien trien. Dung tay: Ctrl+C hoac tao tep DUNG.txt trong thu muc anh.
# (Tep nay viet khong dau vi PowerShell 5.1 doc sai UTF-8 khong BOM.)
param([double]$Gio = 10, [switch]$ChiThu, [switch]$BoQuaBuild)

$Repo = 'D:\giaothonghocduong'          # chu D hoa: build tu d:\ lam React bi nhan doi
$Web = "$Repo\website"
$Ra = "$Repo\anh-dai-dien-diem-mu"
$Log = "$Ra\nhat-ky"
$HoSoChrome = "$env:TEMP\chrome-anh-dai-dien"
$ChromeExe = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
New-Item -ItemType Directory -Force $Log | Out-Null
$HetGio = (Get-Date).AddHours($Gio)
$script:Vite = $null
$script:Chrome = $null

# Giu may thuc trong luc script chay; thoat ra thi Windows tro lai cai dat cu
Add-Type -Namespace Dem -Name May -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'
[void][Dem.May]::SetThreadExecutionState([uint32]2147483649)

function Write-Log($s) {
  $d = "$(Get-Date -Format 'dd/MM HH:mm:ss')  $s"
  Write-Host $d
  Add-Content -Path "$Log\chay-dem.log" -Value $d -Encoding utf8
}
function Test-Url($u) {
  try { return (Invoke-WebRequest $u -UseBasicParsing -TimeoutSec 5).StatusCode -eq 200 } catch { return $false }
}
function Stop-Tree($p) {
  if ($p -and -not $p.HasExited) { cmd /c "taskkill /PID $($p.Id) /T /F >nul 2>&1" }
}
function Start-NenTang {
  if (-not (Test-Url 'http://localhost:5199/')) {
    Stop-Tree $script:Vite
    $script:Vite = Start-Process cmd -ArgumentList '/c', "npx vite preview --port 5199 --strictPort > `"$Log\vite.log`" 2>&1" -WorkingDirectory $Web -WindowStyle Hidden -PassThru
  }
  if (-not (Test-Url 'http://127.0.0.1:9344/json/version')) {
    Stop-Tree $script:Chrome
    $script:Chrome = Start-Process $ChromeExe -PassThru -ArgumentList '--headless=new', '--remote-debugging-port=9344', "--user-data-dir=`"$HoSoChrome`"",
      '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-first-run', '--hide-scrollbars', 'about:blank'
  }
  for ($i = 0; $i -lt 30; $i++) {
    if ((Test-Url 'http://localhost:5199/') -and (Test-Url 'http://127.0.0.1:9344/json/version')) { return $true }
    Start-Sleep 2
  }
  return $false
}
# Dau vet tien do: so tep va lan ghi moi nhat (bo qua nhat ky)
function Get-DauVet {
  $f = Get-ChildItem $Ra -Recurse -File | Where-Object { $_.FullName -notlike "$Log*" }
  $m = $f | Measure-Object -Property LastWriteTimeUtc -Maximum
  return "$($m.Count)|$($m.Maximum.Ticks)"
}
function Test-Xong {
  cmd /c "cd /d $Web && node scripts\kiem_anh_dai_dien.mjs > `"$Log\nghiem-thu.txt`" 2>&1"
  return $LASTEXITCODE -eq 0
}

try {
  if (-not $BoQuaBuild) {
    Write-Log 'Build web...'
    cmd /c "cd /d $Web && npm run build > `"$Log\build.log`" 2>&1"
    if ($LASTEXITCODE -ne 0) { Write-Log 'Build LOI, xem nhat-ky\build.log'; exit 1 }
  }
  if (-not (Start-NenTang)) { Write-Log 'Khong mo duoc web hoac Chrome'; exit 1 }
  Write-Log 'Web 5199 va Chrome 9344 san sang.'
  if ($ChiThu) {
    cmd /c "cd /d $Web && node scripts\qa_diem_mu_anh.mjs `"$Ra\thu`" 3d 0.5 BM096"
    exit 0
  }

  $De = "$Log\de-bai.txt"
  Set-Content -Path $De -Encoding ascii -Value @'
Doc website/docs/diem-mu/giao-codex-anh-dai-dien.md va lam dung theo do. Day la viec chay qua dem, khong co nguoi tra loi: tu quyet, khong hoi lai.
Neu anh-dai-dien-diem-mu/TIEN-DO.md da co thi doc no va anh-dai-dien-diem-mu/nhat-ky/nghiem-thu.txt roi lam TIEP phan con thieu, khong lam lai tu dau.
Lam lien tuc qua cac giai doan. Khong ket thuc luot chi de bao cao tien do. Chi ket thuc khi node scripts/kiem_anh_dai_dien.mjs (chay tu website/) thoat voi ma 0, hoac bi chan that su va da ghi ly do vao TIEN-DO.md.
'@
  $vong = 0; $dungYen = 0
  while ((Get-Date) -lt $HetGio) {
    if (Test-Path "$Ra\DUNG.txt") { Write-Log 'Thay DUNG.txt, dung.'; break }
    if (Test-Xong) { Write-Log 'NGHIEM THU DAT. Xong viec.'; break }
    if (-not (Start-NenTang)) { Write-Log 'Web/Chrome khong len, thu lai sau 1 phut'; Start-Sleep 60; continue }
    $vong++
    $truoc = Get-DauVet
    Write-Log "Vong $vong bat dau"
    # sandbox "elevated" trong config.toml dang hong tren may nay (thieu tai khoan sandbox) -> dung "unelevated" rieng cho lan chay nay
    $lenh = "codex exec -C $Repo -s workspace-write -c windows.sandbox=unelevated -c sandbox_workspace_write.network_access=true - < `"$De`" > `"$Log\vong-$vong.log`" 2>&1"
    $p = Start-Process cmd -ArgumentList '/c', $lenh -WindowStyle Hidden -PassThru
    $null = $p.Handle   # giu handle de doc duoc ExitCode
    $con = [int][Math]::Max(60000, [Math]::Min(3 * 3600000, ($HetGio - (Get-Date)).TotalMilliseconds))
    if ($p.WaitForExit($con)) { $ma = $p.ExitCode } else { Stop-Tree $p; $ma = 'qua gio' }
    $tien = (Get-DauVet) -ne $truoc
    Write-Log "Vong $vong ket thuc, ma $ma, co tien trien: $tien"
    if ($tien) { $dungYen = 0 } else { $dungYen++ }
    if ($dungYen -ge 4) { Write-Log '4 vong khong tien trien, dung. Xem log vong cuoi (co the het luot dung Codex).'; break }
    if (-not $tien) { Start-Sleep (900 * $dungYen) }   # thuong la het luot dung: cho 15, 30, 45 phut
  }
  if (Test-Xong) { Write-Log 'KET QUA: DAT' } else { Write-Log 'KET QUA: CHUA DAT, xem nhat-ky\nghiem-thu.txt' }
}
finally {
  Stop-Tree $script:Vite
  Stop-Tree $script:Chrome
  [void][Dem.May]::SetThreadExecutionState([uint32]2147483648)
}
