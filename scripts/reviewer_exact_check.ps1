$files = Get-ChildItem -Path "C:\Users\Asif\.gemini\config\skills\antigravity-subagents\agents" -Recurse -File -Filter "*.md"
$failed = foreach ($f in $files) {
    $c = Get-Content $f.FullName -Raw
    if ($c -notmatch "enable_subagent_tools:\s*true") { $f.Name }
}
Write-Output "Global failed count: $($failed.Count)"

$wsFiles = Get-ChildItem -Path "D:\0Codes\PC Apps\OnProccess\LiquidLyrics\.agents\agents\*.md"
$wsFailed = foreach ($f in $wsFiles) {
    $c = Get-Content $f.FullName -Raw
    if ($c -notmatch "enable_subagent_tools:\s*true") { $f.Name }
}
Write-Output "Workspace failed count: $($wsFailed.Count)"

$pluginDir = "C:\Users\Asif\.gemini\config\plugins\adaptive-orchestrator"
$manifest = Get-Content (Join-Path $pluginDir "plugin.json") | ConvertFrom-Json
$pluginErrors = 0
foreach ($s in $manifest.skills) {
    if (-not (Test-Path (Join-Path $pluginDir $s.path))) { 
        Write-Error "Missing skill path: $($s.path)"
        $pluginErrors++
    }
}
foreach ($a in $manifest.agents) {
    if (-not (Test-Path (Join-Path $pluginDir $a.path))) { 
        Write-Error "Missing agent path: $($a.path)"
        $pluginErrors++
    }
}
Write-Output "Plugin errors: $pluginErrors"
