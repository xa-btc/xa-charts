[Setup]
AppId=xa-btc.xa-charts.future
AppName=XA Charts
AppVersion=1.0.0
VersionInfoVersion={#GetFileVersion(AddBackslash(Payload) + "XA Charts.exe")}
AppPublisher=xa-btc
DefaultDirName={localappdata}\Programs\XA Charts
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir={#Output}
OutputBaseFilename=XA-Charts-{#GetStringFileInfo(AddBackslash(Payload) + "XA Charts.exe", "ProductVersion")}-Setup-x64
Compression=lzma2/fast
SolidCompression=yes
WizardStyle=modern
UninstallDisplayIcon={app}\XA Charts.exe
CloseApplications=no
Uninstallable=not PortableInstall
CreateUninstallRegKey=not PortableInstall
RestartApplications=no
[Files]
Source: "{#Payload}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
[Icons]
Name: "{userprograms}\XA Charts"; Filename: "{app}\XA Charts.exe"; WorkingDir: "{app}"; Check: not PortableInstall
[Code]
function PortableInstall: Boolean;
begin
  Result := ExpandConstant('{param:PORTABLE|0}') = '1';
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  Result := '';
  if FileExists(ExpandConstant('{app}\src\server.js')) or FileExists(ExpandConstant('{app}\server.js')) or DirExists(ExpandConstant('{app}\data')) or DirExists(ExpandConstant('{app}\Indicators')) then
    Result := 'Choose an empty folder for XA Charts. Existing installations and workspaces must be backed up and migrated separately.';
end;
