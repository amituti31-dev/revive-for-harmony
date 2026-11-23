# Run as Administrator. Gives every Harmony Touch programming-mode adapter the host address 192.168.2.2/24
# (the remote is 192.168.2.1). Windows creates a new adapter instance ("... #2") for each USB port the
# remote is plugged into, and a new one has no address, so the app cannot reach the remote's SSH.
$ErrorActionPreference = 'Stop'
$nics = @(Get-NetAdapter | Where-Object InterfaceDescription -like 'Harmony Remote*')
if (-not $nics) {
    Write-Host 'No Harmony Touch network adapter found. Put the remote in programming mode first.'
} else {
    foreach ($nic in $nics) {
        Set-NetIPInterface -InterfaceIndex $nic.ifIndex -Dhcp Disabled
        Get-NetIPAddress -InterfaceIndex $nic.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | Remove-NetIPAddress -Confirm:$false
        New-NetIPAddress -InterfaceIndex $nic.ifIndex -IPAddress 192.168.2.2 -PrefixLength 24 | Out-Null
        Write-Host "DONE: $($nic.Name) = 192.168.2.2"
    }
}
Start-Sleep 3
