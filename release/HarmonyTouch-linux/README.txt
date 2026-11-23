Revive for Harmony — Linux
==========================

Free software for programming Logitech Harmony remotes over USB, without Logitech's service.
Works with the Harmony 650 and the Harmony Touch. One program, nothing else to install (Python and Node.js
are included). For 64-bit Linux (x86_64), almost any distribution from the last several years.

Installing, once
----------------
1. Extract HarmonyTouch-linux.tar.gz (right-click -> Extract, or in a terminal:
   tar -xzf HarmonyTouch-linux.tar.gz)
2. In that folder, in a terminal:
   ./install.sh
   It asks for your password, to let the program talk to the remotes, and adds "Harmony" to the
   applications menu.
3. Unplug the remote and plug it in again.

Running
-------
From the applications menu: "Harmony" — or in a terminal, in the folder: ./HarmonyTouch
A terminal window opens (that is the program — keep it open) and the browser opens http://127.0.0.1:8765
The button at the top switches between English and Hebrew.

Harmony 650: connect it, "Read the 650's settings", edit, "Save to the remote" (up to about 10 minutes,
do not unplug), then take the batteries out and put them back — only then does the remote load the changes.

Harmony Touch: "Enter programming mode", "Read settings from the remote", edit, "Save to the remote", and
finally "Back to normal mode".
The first time, a Touch needs a one-time preparation (about 3 minutes): the program offers it and walks you
through it.

Before every save, a backup of the remote's settings goes into the backups folder next to the program.

The SSH key
-----------
On its first run the program makes a personal SSH key in the keys folder next to it, which it uses to reach a
Touch in programming mode. Do not share that folder. If you move the program to another folder or computer,
take keys with it, or the Touch remotes already set up will not know the new key.

From a phone or another computer at home
----------------------------------------
In a terminal, in the folder: ./HarmonyTouch --lan
The window shows the program's address on the home network and a 6-digit access code; open the address on the
phone and type the code. The remote stays connected to this computer by its cable.

When something does not work
----------------------------
In a terminal, in the folder: ./HarmonyTouch --diagnose
It prints what the computer sees of the remote, without changing anything on it.

Harmony and Logitech are trademarks of Logitech. This program is not made, endorsed or supported by Logitech.
Third-party components and their licences: the licenses folder, and "About" in the program.
