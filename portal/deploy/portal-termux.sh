#!/data/data/com.termux/files/usr/bin/sh
# Runs in Termux: installs the portal inside proot, then restarts the tunnel so the new ingress loads.
sh /sdcard/rg/run.sh portal
sv restart tunnel
sleep 8
sv status tunnel >> /sdcard/rg/portal.log 2>&1
echo selesai > /sdcard/rg/portal-termux.done
