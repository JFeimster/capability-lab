[CmdletBinding(DefaultParameterSetName='Plan')]
param(
 [Parameter(ParameterSetName='Plan')][switch]$Plan,
 [Parameter(ParameterSetName='Process')][switch]$Process,
 [Parameter(ParameterSetName='Sync')][switch]$Sync,
 [Parameter(ParameterSetName='Release')][switch]$Release,
 [Parameter(ParameterSetName='Release')][switch]$Resume,
 [Parameter(ParameterSetName='Verify')][switch]$Verify,
 [Parameter(ParameterSetName='Watch')][switch]$Watch,
 [string]$ToolsRoot='C:\Users\jason\OneDrive\Desktop\Sites\distilled-funding-tools'
)
$ErrorActionPreference='Stop'
$mode=$PSCmdlet.ParameterSetName.ToLowerInvariant()
$py=Get-Command python -ErrorAction Stop
$arguments=@((Join-Path $PSScriptRoot 'scripts/artwork/engine.py'), $mode, '--cap', $PSScriptRoot, '--dft', $ToolsRoot)
if ($Resume) { $arguments += '--resume' }
& $py.Source @arguments
$code=$LASTEXITCODE
if ($code -eq 2) { Write-Warning 'Deployment pending. Run .\Process-Artwork.ps1 -Release -Resume after deployment completes.' }
elseif ($code -ne 0) { Write-Error "Artwork workflow stopped (exit $code). Read the error above." -ErrorAction Continue }
exit $code
