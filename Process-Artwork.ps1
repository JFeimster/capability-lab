[CmdletBinding(DefaultParameterSetName='Plan')]
param(
 [Parameter(ParameterSetName='Plan')][switch]$Plan,
 [Parameter(ParameterSetName='Process')][switch]$Process,
 [Parameter(ParameterSetName='Sync')][switch]$Sync,
 [Parameter(ParameterSetName='Release')][switch]$Release,
 [Parameter(ParameterSetName='Verify')][switch]$Verify,
 [Parameter(ParameterSetName='Watch')][switch]$Watch,
 [string]$ToolsRoot='C:\Users\jason\OneDrive\Desktop\Sites\distilled-funding-tools'
)
$ErrorActionPreference='Stop'
$mode=$PSCmdlet.ParameterSetName.ToLowerInvariant()
$py=Get-Command python -ErrorAction Stop
& $py.Source (Join-Path $PSScriptRoot 'scripts/artwork/engine.py') $mode --cap $PSScriptRoot --dft $ToolsRoot
if($LASTEXITCODE -ne 0){throw "Artwork workflow stopped (exit $LASTEXITCODE). Read the error above before taking another action."}
