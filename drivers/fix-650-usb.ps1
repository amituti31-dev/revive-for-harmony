# Fixes "Code 10" on a Harmony 650 after its batteries were taken out: Windows keeps a failed device
# node for it and will not start the HID driver again on that port. Removes every Logitech Harmony
# device node in the error state and rescans, which is what "Uninstall device" + replug does by hand.
# Needs Administrator (the .cmd beside this asks for it).
$bad = Get-PnpDevice -PresentOnly | Where-Object { $_.InstanceId -like 'USB\VID_046D&PID_C1*' -and $_.Status -eq 'Error' }
if (-not $bad) {
    Write-Host 'No Harmony remote in an error state was found. Nothing to fix.'
} else {
    foreach ($d in $bad) {
        Write-Host "Removing $($d.InstanceId)"
        pnputil /remove-device "$($d.InstanceId)" | Out-Null
    }
    pnputil /scan-devices | Out-Null
    Start-Sleep 3
    Get-PnpDevice -PresentOnly | Where-Object { $_.InstanceId -like 'USB\VID_046D&PID_C1*' } |
        ForEach-Object { Write-Host "$($_.Status)  $($_.InstanceId)" }
    Write-Host 'Done. If it still shows Error, unplug the remote and plug it in again.'
}
Read-Host 'Press Enter to close'
