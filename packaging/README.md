# Windows packaging

[XA Charts](../README.md) · [Build from source](../README.md#build-from-source) · [Upgrade a workspace](#upgrade-a-workspace)

Use a fresh Windows x64 checkout for packaging. Both commands below create unsigned local packages in separate folders under `dist/`. Neither command publishes a release.

## Prepare the build

1. Follow the [source build instructions](../README.md#build-from-source) through the Python build command. This populates the npm and Cargo caches. Leave the desktop closed.
2. For an installer and portable ZIP, install Inno Setup 6 and place the official Windows x64 Node.js 26.15.1 executable at `runtime/node.exe`. The packager checks its SHA-256 digest. Keep the executable outside Git.

## Choose a package

Run **one** command from the repository root in PowerShell. Both options extract the source ZIP and rebuild the desktop from that copy using offline dependency caches.

**Source archive only**

```powershell
python -B packaging/package.py --source-only
```

**Source archive, installer and portable ZIP**

```powershell
python -B packaging/package.py
```

Review `manifest.json` and verify the files against `SHA256SUMS.txt` before testing. Record the `version` and `buildId` from the manifest so a report can identify the exact package even when two builds have the same version. The Windows packages include the XA scripts in `Indicators/XA/`. If you add third-party scripts, check their distribution terms and retain any required notices. Keep personal collections and workspace data out of release packages.

## Extract with the installer

For a standalone folder without Start menu shortcuts or an uninstall entry, pass `/PORTABLE=1` and `/DIR="D:\Charts Portable"` to the installer. Choose a fresh directory for each version. The regular installation creates a Start menu shortcut and registers an uninstaller.

## Upgrade a workspace

1. Export your browser layouts, then close all XA Charts tabs and the desktop. Back up the previous installation, including `data/` and `Indicators/`. Keep your browser profile.
2. Install or extract the replacement into an empty folder. Leave it closed. The destination must have no `data/` directory.
3. From the matching source archive, run the following command with the previous installation first and the destination second.

```powershell
python -B scripts/upgrade.py 'D:\Charts Previous' 'D:\Charts Upgrade'
```

The [upgrade tool](../scripts/upgrade.py) copies workspace data, checks SQLite integrity and preserves custom indicators. It stops if a bundled indicator conflicts with a file of the same name. Compare conflicting files in a private copy and retry with a fresh destination.

Open the upgraded desktop using the same browser profile, hostname and port. Check your watchlists, alert rules, indicators, layouts and preferences before retiring the previous copy.

**To roll back**, export any layouts you changed, close the upgraded desktop and tabs, and preserve the upgraded folder separately. Reopen the previous installation. Changes made after the upgrade stay with the upgraded copy.
