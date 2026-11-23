# Run as Administrator. Installs harmony-rndis.inf (signed with the local self-signed
# cert harmony-usb.cer), binds it to the remote's USB Ethernet gadget, and gives the
# host side 192.168.2.2/24 (no gateway). Then removes the cert from the trusted stores
# again; the installed driver keeps working without it.
$ErrorActionPreference = 'Stop'
$d = $PSScriptRoot

Write-Host '1/4 Trusting local driver certificate...'
Import-Certificate -FilePath "$d\harmony-usb.cer" -CertStoreLocation Cert:\LocalMachine\Root | Out-Null
Import-Certificate -FilePath "$d\harmony-usb.cer" -CertStoreLocation Cert:\LocalMachine\TrustedPublisher | Out-Null

try {
    Write-Host '2/4 Installing driver...'
    pnputil /add-driver "$d\harmony-rndis.inf" /install
    if ($LASTEXITCODE -ne 0 -and $LASTEXITCODE -ne 3010) { throw "pnputil failed ($LASTEXITCODE)" }
} finally {
    Write-Host '3/4 Removing certificate from trusted stores...'
    $thumb = (New-Object System.Security.Cryptography.X509Certificates.X509Certificate2 "$d\harmony-usb.cer").Thumbprint
    Remove-Item "Cert:\LocalMachine\Root\$thumb" -ErrorAction SilentlyContinue
    Remove-Item "Cert:\LocalMachine\TrustedPublisher\$thumb" -ErrorAction SilentlyContinue
}

Write-Host '4/4 Setting IP 192.168.2.2 on the remote adapter...'
$nic = $null
for ($i = 0; $i -lt 20 -and -not $nic; $i++) {
    $nic = Get-NetAdapter | Where-Object InterfaceDescription -like 'Harmony Remote*'
    if (-not $nic) { Start-Sleep 1 }
}
if (-not $nic) { throw 'Adapter "Harmony Remote (USB Ethernet)" did not appear.' }
Set-NetIPInterface -InterfaceIndex $nic.ifIndex -Dhcp Disabled
Get-NetIPAddress -InterfaceIndex $nic.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | Remove-NetIPAddress -Confirm:$false
New-NetIPAddress -InterfaceIndex $nic.ifIndex -IPAddress 192.168.2.2 -PrefixLength 24 | Out-Null
Write-Host "DONE: $($nic.Name) = 192.168.2.2"
