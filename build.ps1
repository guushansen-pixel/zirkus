<#
.SYNOPSIS
    Baut den Zirkus (Merken + Denken) ueber apk-builder.
.DESCRIPTION
    Seit 1.2 mit kleiner nativer Bruecke "ZkAndroid" (android-src\ZirkusBridge.java
    + PalastFoto.java): Kamera oder Galerie fuer die Foto-Route im Merkpalast.
    Muster wie reha-coach\build.ps1: apps\Zirkus wird bei jedem Lauf per -Force
    neu aus dem Template erzeugt, der Patch laeuft jedes Mal erneut; aendert sich
    das Template, bricht der Build laut ab (Replace-Once).

    Mit -Release landet die signierte APK als dist\zirkus-<Version>.apk
    (aeltere dist-APKs werden entfernt).
.EXAMPLE
    .\build.ps1 -VersionName 1.2 -VersionCode 3 -Release
#>
[CmdletBinding()]
param(
    [string]$VersionName = '1.3.3',
    [int]$VersionCode = 7,
    [switch]$Release,
    [switch]$Install
)

$ErrorActionPreference = 'Stop'

# javac lehnt eine UTF-8-BOM ab; PS 5.1 schreibt mit -Encoding utf8 immer eine.
$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
function Write-TextNoBom {
    param([string]$Path, [string]$Content)
    [System.IO.File]::WriteAllText($Path, $Content, $Utf8NoBom)
}
function Replace-Once {
    param([string]$Text, [string]$Needle, [string]$Replacement, [string]$What)
    $idx = $Text.IndexOf($Needle)
    if ($idx -lt 0) {
        throw "Patchziel '$What' nicht gefunden - hat sich das apk-builder-Template geaendert?"
    }
    return $Text.Substring(0, $idx) + $Replacement + $Text.Substring($idx + $Needle.Length)
}

$ProjectRoot = $PSScriptRoot
$ApkBuilder  = "D:\claude code projects\apk-builder"
$PackageId   = "com.daniel.zirkus"
$AppName     = "Zirkus"
$appDir      = Join-Path $ApkBuilder "apps\$AppName"

& "$ApkBuilder\new-app.ps1" -Name $AppName -PackageId $PackageId `
    -WebRoot (Join-Path $ProjectRoot 'web') `
    -Icon (Join-Path $ProjectRoot 'icon.xml') `
    -IconBackground "#12171E" -Portrait -KeepScreenOn `
    -VersionName $VersionName -VersionCode $VersionCode -Force

$javaDir = Join-Path $appDir ("app\src\main\java\" + $PackageId.Replace('.', '\'))

# --- Java-Quellen ------------------------------------------------------------
foreach ($f in 'ZirkusBridge', 'PalastFoto') {
    $src = [System.IO.File]::ReadAllText((Join-Path $ProjectRoot "android-src\$f.java"))
    $src = Replace-Once $src 'package __PACKAGE__;' "package $PackageId;" "package-Platzhalter in $f"
    Write-TextNoBom -Path (Join-Path $javaDir "$f.java") -Content $src
}

# --- Manifest: Provider fuer die Kamera-Datei (ohne Kamera-Berechtigung) --------
$manifestPath = Join-Path $appDir 'app\src\main\AndroidManifest.xml'
$manifest = [System.IO.File]::ReadAllText($manifestPath)
$manifest = Replace-Once $manifest '</activity>' @'
</activity>

        <!-- Merkpalast-Foto (seit 1.2): Kamera schreibt in eine Cache-Datei, nur mit Freigabe (PalastFoto.java) -->
        <provider
            android:name=".PalastFoto"
            android:authorities="${applicationId}.photo"
            android:exported="false"
            android:grantUriPermissions="true" />
'@.TrimEnd() '</activity>'
Write-TextNoBom -Path $manifestPath -Content $manifest

# --- MainActivity.java -----------------------------------------------------
$mainActivityPath = Join-Path $javaDir 'MainActivity.java'
$java = [System.IO.File]::ReadAllText($mainActivityPath)

$java = Replace-Once $java 'webView.setWebViewClient(new LocalWebViewClient());' @'
webView.setWebViewClient(new LocalWebViewClient());

        // Native Bruecke: siehe zirkus\android-src\ZirkusBridge.java.
        zkBridge = new ZirkusBridge(this, webView);
        webView.addJavascriptInterface(zkBridge, "ZkAndroid");
'@.TrimEnd() 'setWebViewClient'

$java = Replace-Once $java '    /** Haelt lokale Seiten im WebView' @'
    // ---- Native Bruecke (eingefuegt von zirkus\build.ps1) ----
    private ZirkusBridge zkBridge;

    @SuppressWarnings("deprecation")
    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (zkBridge != null) zkBridge.onResult(requestCode, resultCode, data);
    }

    /** Haelt lokale Seiten im WebView
'@ 'LocalWebViewClient-Kommentar'

Write-TextNoBom -Path $mainActivityPath -Content $java
Write-Host "  [ok] Native Bruecke eingebaut" -ForegroundColor Green

$buildArgs = @{ App = $AppName }
if ($Release) { $buildArgs.Release = $true }
if ($Install) { $buildArgs.Install = $true }
& "$ApkBuilder\build-apk.ps1" @buildArgs

if ($Release) {
    $latest = Get-ChildItem (Join-Path $ApkBuilder 'out') -Filter "$AppName-release-*.apk" |
        Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if (-not $latest) { throw "Keine Release-APK in apk-builder\out gefunden" }
    $dist = Join-Path $ProjectRoot 'dist'
    if (-not (Test-Path $dist)) { New-Item -ItemType Directory -Path $dist | Out-Null }
    Get-ChildItem $dist -Filter 'zirkus-*.apk' | Remove-Item -Force
    $target = Join-Path $dist "zirkus-$VersionName.apk"
    Copy-Item $latest.FullName $target -Force
    Write-Host "  [ok] $target" -ForegroundColor Green
}
