"""Builds the Linux download, release/HarmonyTouch-linux.tar.gz, from an explicit list of files.

Only what is listed goes in: never keys/ (each install makes its own SSH key on first run, app.ensure_key),
never library/ or backups/ (the developer's own remotes), never the .py sources. Made in Python so the
modes survive (755 for what runs, 644 for the rest) whatever filesystem the files sit on.

    python package-linux.py          (after sh build-linux.sh has put HarmonyTouch in release/HarmonyTouch-linux)
"""
import pathlib
import sys
import tarfile
import time

HERE = pathlib.Path(__file__).parent
PKG = HERE / "release" / "HarmonyTouch-linux"
OUT = HERE / "release" / "HarmonyTouch-linux.tar.gz"
TOP = "HarmonyTouch-linux"

RUN = ["HarmonyTouch", "runtime/node", "install.sh", "install-udev.sh", "touch-network.sh"]
READ = ["runtime/LICENSE.nodejs", "99-harmony.rules", "99-harmony-net.rules", "קרא אותי.txt", "README.txt"]
NEVER = {"keys", "library", "backups", "catalogue"}


def main():
    missing = [n for n in RUN + READ[:3] if not (PKG / n).is_file()]
    if missing:
        sys.exit(f"missing from {PKG}: {', '.join(missing)}")
    files = [(n, 0o755) for n in RUN] + [(n, 0o644) for n in READ if (PKG / n).is_file()]
    files += [(str(p.relative_to(HERE)), 0o644) for p in sorted((HERE / "licenses").rglob("*")) if p.is_file()]
    files.append(("LICENSE", 0o644))
    now = int(time.time())

    def add_dir(tar, name):
        info = tarfile.TarInfo(f"{TOP}/{name}" if name else TOP)
        info.type, info.mode, info.mtime = tarfile.DIRTYPE, 0o755, now
        tar.addfile(info)

    with tarfile.open(OUT, "w:gz") as tar:
        dirs = {""}
        add_dir(tar, "")
        for name, mode in files:
            src = HERE / name if name.startswith("licenses/") or name == "LICENSE" else PKG / name
            parts = pathlib.PurePosixPath(name).parts
            assert not NEVER & set(parts), name
            for k in range(1, len(parts)):
                d = "/".join(parts[:k])
                if d not in dirs:
                    dirs.add(d)
                    add_dir(tar, d)
            info = tarfile.TarInfo(f"{TOP}/{name}")
            info.size, info.mode, info.mtime = src.stat().st_size, mode, now
            with open(src, "rb") as f:
                tar.addfile(info, f)
    with tarfile.open(OUT) as tar:
        names = tar.getnames()
    leaked = [n for n in names if NEVER & set(n.split("/"))]
    if leaked:
        OUT.unlink()
        sys.exit(f"refused, private folders in the archive: {leaked}")
    print(f"{OUT}: {len(names)} entries, {OUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
