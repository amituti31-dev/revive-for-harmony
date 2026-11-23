# Third-party components / רכיבים של צד שלישי

This program bundles the components below. Each one's licence text is in this folder.
התוכנה כוללת את הרכיבים שלמטה. טקסט הרישיון של כל אחד נמצא בתיקייה הזו.

| Component | What it does here | Licence | File |
|---|---|---|---|
| [harmony-explorations](https://github.com/dannybloe/harmony-explorations) by Danny Bloemendaal | Reads, edits and composes Harmony 650 configurations (`h650/bin/*.mjs`, with HarmonyUSB patches: `h650/*.patch`) | MIT | `harmony-explorations.txt` |
| [harmony-ng](https://github.com/iranl/harmony-ng) by iranl and contributors | The USB HID client (`vendor/harmony_hid.py`) and the way a Touch is prepared over it; the preparation script itself is ours | MIT | `harmony-ng.txt` |
| [Dropbear](https://matt.ucc.asn.au/dropbear/dropbear.html) SSH, ARM build from harmony-ng | Installed on a Touch during its one-time preparation (`vendor/dropbearmulti_musl`) | MIT-style | `dropbear.txt` |
| [logitech-harmony-ir-archive](https://github.com/pickysysadmin/logitech-harmony-ir-archive) | The device catalogue (`h650/archive`, downloaded per device) | CC0 1.0 | `logitech-harmony-ir-archive.txt` |
| [Oxanium](https://github.com/sevmeyer/oxanium) font | Lettering in composed 650 screens | SIL Open Font License 1.1 | `oxanium-OFL.txt` |
| [opentype.js](https://github.com/opentypejs/opentype.js) 2.0.0 | Font reading, bundled into the `.mjs` files | MIT | `opentype.js.txt` |
| [Node.js](https://nodejs.org) 24.13.1 | Runs the `.mjs` tools (`runtime/node`) | MIT and others | `nodejs.txt` |
| [node-hid](https://github.com/node-hid/node-hid) | USB HID from Node, for writing the 650 | MIT / X11 | `node-hid.txt` |
| [pkg-prebuilds](https://github.com/julusian/pkg-prebuilds) | Loads node-hid's native module | MIT | `pkg-prebuilds.txt` |
| [Python](https://www.python.org) 3.12 | The program itself (inside the executable) | PSF License | `python.txt` |
| [cython-hidapi](https://github.com/trezor/cython-hidapi) 0.15.0 | USB HID from Python | BSD-style (one of three, at the user's choice) | `hidapi/` |
| [PyInstaller](https://pyinstaller.org) bootloader | Packs the program into one executable | GPL 2.0 with the bootloader exception | `pyinstaller.txt` |

**Linux build only.** The hidapi wheel vendors these shared libraries, shipped unmodified in `h650/lib` and
inside the executable and loaded dynamically, so they can be replaced: libusb 1.0.21 (LGPL 2.1), libudev
from systemd 219 (LGPL 2.1), libcap 2.22 (BSD), elfutils libelf 0.176 (LGPL 3 / GPL 2), libattr 2.4.46
(LGPL 2.1), xz-libs 5.2.2 (public domain), bzip2-libs 1.0.6 (BSD-style). Their sources are those of CentOS 7's
packages of the same versions (https://vault.centos.org/7.9.2009/os/Source/SPackages/).

"Harmony" and "Logitech" are trademarks of Logitech. This program is not made, endorsed or supported by
Logitech.
"Harmony" ו-"Logitech" הם סימנים מסחריים של Logitech. התוכנה לא נוצרה, לא אושרה ולא נתמכת על ידי Logitech.
