"""מתקין "מצב תכנות" קבוע על Touch שנמצא כרגע ב-SSH (מיד אחרי root_touch.py).

איך האתחול עובד (נבדק על Touch fw 4.15.330):
- ה-endpoint /sys/dropbear ב-HID כותב ל-/usr/sbin/dropbearmulti.
- /etc/init.d/rcS מריץ /usr/sbin/dropbear (במקור symlink ל-dropbearmulti) רק אם /etc/tdeenable קיים.
- ה-bootstrap של harmony-ng מפנה את /usr/sbin/dropbear ל-/data/dropbearmulti, ולכן root_touch.py
  עובד רק פעם אחת: payload חדש נכתב ל-dropbearmulti ואף אחד לא מריץ אותו.

כאן /usr/sbin/dropbear הופך ל-symlink ל-/data/progmode.sh, שמוחק את /etc/tdeenable (חד-פעמי),
מדליק USB Ethernet ומריץ dropbear. program_mode.py (/tde/enable + reboot) נכנס למצב תכנות,
`reboot` מתוך SSH חוזר למצב רגיל. בסוף מוחק את /etc/tdeenable — האתחול הבא רגיל.
"""
import subprocess
import sys

from backup_full import SSH_OPTS, TARGET

sys.stdout.reconfigure(encoding="utf-8")

REMOTE = r"""
set -e
cat > /data/progmode.sh <<'EOF'
#!/bin/sh
# HarmonyUSB programming mode: one boot only (program_mode.py sets /etc/tdeenable)
rm -f /etc/tdeenable
/usr/bin/usbeth start 2>/dev/null
exec /data/dropbearmulti dropbear -R -p 0.0.0.0:22
EOF
chmod 755 /data/progmode.sh
ln -sf /data/progmode.sh /usr/sbin/dropbear
rm -f /etc/tdeenable
ls -la /usr/sbin/dropbear /data/progmode.sh
"""


def main():
    r = subprocess.run(["ssh", *SSH_OPTS, TARGET, REMOTE], capture_output=True, text=True)
    print(r.stdout.strip())
    if r.returncode:
        print("נכשל:", r.stderr.strip())
        return 1
    print("מצב תכנות הותקן. האתחול הבא יהיה רגיל; program_mode.py מכניס למצב תכנות.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
