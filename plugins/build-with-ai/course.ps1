# Run the course tool. The first run downloads a private, checksum-verified Node.
# Each starter workspace has this launcher and shares the tools installed in setup.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$root = $PSScriptRoot
$tools = Join-Path (Split-Path $root) '.toolchain'
$tool = Join-Path $tools 'scripts'
if ($args[0] -eq 'setup') {
    if ((Split-Path $root -Leaf) -ne 'setup' -or (Get-Content -LiteralPath (Join-Path $root '.codex/config.toml') -TotalCount 1) -ne '# Build with AI desktop profile v2') {
        Write-Output 'STOP Open the supplied setup folder in a fresh Local chat.'
        exit 1
    }
    $tool = Join-Path (Split-Path $root) 'plugins/build-with-ai/scripts'
} elseif (!(Test-Path (Join-Path $tool 'cli.mjs'))) { Write-Output 'STOP Complete Assignment 0 in the setup folder first.'; exit 1 }
$arch = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
$arch = @{ AMD64 = 'x64'; ARM64 = 'arm64' }[$arch]
$pin = (Get-Content (Join-Path $tool 'toolchain.json') -Raw | ConvertFrom-Json)."win32-$arch".node
$runtime = Join-Path $tools ([IO.Path]::GetFileNameWithoutExtension($pin.url))
$node = Join-Path $runtime 'node.exe'
if (!(Test-Path $node)) {
    if ($args[0] -ne 'setup') { Write-Output 'STOP Run setup in the setup folder first.'; exit 1 }
    $stage = Join-Path $tools ('download.' + [guid]::NewGuid())
    New-Item -ItemType Directory -Path $stage -Force | Out-Null
    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        Invoke-WebRequest -UseBasicParsing -Uri $pin.url -OutFile "$stage/node.zip"
        if ((Get-FileHash "$stage/node.zip" -Algorithm SHA256).Hash.ToLowerInvariant() -ne $pin.sha256) { Write-Output 'STOP the Node download did not match its checksum'; exit 1 }
        Expand-Archive -LiteralPath "$stage/node.zip" -DestinationPath $stage
        Move-Item -LiteralPath (Join-Path $stage (Split-Path $runtime -Leaf)) -Destination $runtime
    } catch { Write-Output "STOP could not download and unpack Node ($($_.Exception.Message)): check the internet connection and run setup again"; exit 1 }
    finally { Remove-Item -LiteralPath $stage -Recurse -Force }
}
Push-Location $root
try { & $node (Join-Path $tool 'cli.mjs') @args } finally { Pop-Location }
exit $LASTEXITCODE
