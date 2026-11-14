# ==============================================================================
# LiquidLyrics - Milestone 1 Verification Script (Remediation Iteration 2)
# ==============================================================================

Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "  MILESTONE 1 (ITERATION 2) AUDIT & VERIFICATION" -ForegroundColor Cyan
Write-Host "=================================================================" -ForegroundColor Cyan

$allPassed = $true

# ------------------------------------------------------------------------------
# Test 1: Verify 100% Subagent Dynamic Summoning Permissions in Global Fleet
# ------------------------------------------------------------------------------
Write-Host "`n[Test 1] Checking Global Subagent Fleet Permissions..." -ForegroundColor Yellow
$globalAgentFiles = Get-ChildItem -Path "C:\Users\Asif\.gemini\config\skills\antigravity-subagents\agents" -Recurse -File -Filter "*.md"
Write-Host "Total global subagent files found: $($globalAgentFiles.Count)"

$globalFailedSub = @()
$globalFailedWrite = @()

foreach ($f in $globalAgentFiles) {
    $c = Get-Content $f.FullName -Raw
    if ($c -notmatch "enable_subagent_tools:\s*true") {
        $globalFailedSub += $f.Name
    }
    if ($c -notmatch "enable_write_tools:\s*true") {
        $globalFailedWrite += $f.Name
    }
}

if ($globalFailedSub.Count -eq 0 -and $globalFailedWrite.Count -eq 0 -and $globalAgentFiles.Count -eq 54) {
    Write-Host "PASS: All 54 global subagents have enable_subagent_tools: true and enable_write_tools: true." -ForegroundColor Green
} else {
    Write-Host "FAIL: Global subagent permissions non-compliant!" -ForegroundColor Red
    if ($globalFailedSub.Count -gt 0) {
        Write-Host "  Missing enable_subagent_tools: true ($($globalFailedSub.Count)): $($globalFailedSub -join ', ')" -ForegroundColor Red
    }
    if ($globalFailedWrite.Count -gt 0) {
        Write-Host "  Missing enable_write_tools: true ($($globalFailedWrite.Count)): $($globalFailedWrite -join ', ')" -ForegroundColor Red
    }
    $allPassed = $false
}

# ------------------------------------------------------------------------------
# Test 2: Verify Workspace Subagent Permissions
# ------------------------------------------------------------------------------
Write-Host "`n[Test 2] Checking Workspace Subagent Permissions..." -ForegroundColor Yellow
$wsFiles = Get-ChildItem -Path "D:\0Codes\PC Apps\OnProccess\LiquidLyrics\.agents\agents\*.md"
Write-Host "Total workspace subagent files found: $($wsFiles.Count)"

$wsFailedSub = @()
$wsFailedWrite = @()

foreach ($f in $wsFiles) {
    $c = Get-Content $f.FullName -Raw
    if ($c -notmatch "enable_subagent_tools:\s*true") {
        $wsFailedSub += $f.Name
    }
    if ($c -notmatch "enable_write_tools:\s*true") {
        $wsFailedWrite += $f.Name
    }
}

if ($wsFailedSub.Count -eq 0 -and $wsFailedWrite.Count -eq 0 -and $wsFiles.Count -ge 54) {
    Write-Host "PASS: All $($wsFiles.Count) workspace subagents have enable_subagent_tools: true and enable_write_tools: true." -ForegroundColor Green
} else {
    Write-Host "FAIL: Workspace subagent permissions non-compliant!" -ForegroundColor Red
    if ($wsFailedSub.Count -gt 0) {
        Write-Host "  Missing enable_subagent_tools: true ($($wsFailedSub.Count)): $($wsFailedSub -join ', ')" -ForegroundColor Red
    }
    if ($wsFailedWrite.Count -gt 0) {
        Write-Host "  Missing enable_write_tools: true ($($wsFailedWrite.Count)): $($wsFailedWrite -join ', ')" -ForegroundColor Red
    }
    $allPassed = $false
}

# ------------------------------------------------------------------------------
# Test 3: Verify Adaptive Orchestrator Plugin File Resolution
# ------------------------------------------------------------------------------
Write-Host "`n[Test 3] Checking Adaptive Orchestrator Plugin File Resolution..." -ForegroundColor Yellow
$pluginDir = "C:\Users\Asif\.gemini\config\plugins\adaptive-orchestrator"
$manifestPath = Join-Path $pluginDir "plugin.json"

if (-not (Test-Path $manifestPath)) {
    Write-Host "FAIL: plugin.json not found at $manifestPath" -ForegroundColor Red
    $allPassed = $false
} else {
    $manifest = Get-Content $manifestPath | ConvertFrom-Json
    $pluginErrors = 0

    foreach ($s in $manifest.skills) {
        $target = Join-Path $pluginDir $s.path
        if (Test-Path $target) {
            Write-Host "  Found skill [$($s.name)]: $($s.path)" -ForegroundColor Green
        } else {
            Write-Host "  MISSING skill [$($s.name)]: $($s.path)" -ForegroundColor Red
            $pluginErrors++
        }
    }

    foreach ($a in $manifest.agents) {
        $target = Join-Path $pluginDir $a.path
        if (Test-Path $target) {
            Write-Host "  Found agent [$($a.name)]: $($a.path)" -ForegroundColor Green
        } else {
            Write-Host "  MISSING agent [$($a.name)]: $($a.path)" -ForegroundColor Red
            $pluginErrors++
        }
    }

    if ($pluginErrors -eq 0) {
        Write-Host "PASS: All paths in plugin.json resolve to existing files on disk." -ForegroundColor Green
    } else {
        Write-Host "FAIL: $pluginErrors broken path(s) in plugin.json!" -ForegroundColor Red
        $allPassed = $false
    }
}

# ------------------------------------------------------------------------------
# Test 4: Verify agent_hub.py Payload Generation
# ------------------------------------------------------------------------------
Write-Host "`n[Test 4] Checking agent_hub.py Payload Generation..." -ForegroundColor Yellow
$testAgents = @("framer-motion-engineer", "rust-engineer", "deep-debugger-investigator", "antigravity-creative-director")
$agentHubScript = "C:\Users\Asif\.gemini\config\skills\antigravity-subagents\scripts\agent_hub.py"

$hubErrors = 0
foreach ($agentName in $testAgents) {
    $jsonOutput = python $agentHubScript payload $agentName 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  FAIL: agent_hub.py failed for $agentName" -ForegroundColor Red
        $hubErrors++
        continue
    }
    $parsed = $jsonOutput | ConvertFrom-Json
    $subEnabled = $parsed.define_subagent.EnableSubagentTools
    $wriEnabled = $parsed.define_subagent.EnableWriteTools

    if ($subEnabled -eq $true -and $wriEnabled -eq $true) {
        Write-Host "  PASS: $agentName -> EnableSubagentTools: true, EnableWriteTools: true" -ForegroundColor Green
    } else {
        Write-Host "  FAIL: $agentName -> EnableSubagentTools: $subEnabled, EnableWriteTools: $wriEnabled" -ForegroundColor Red
        $hubErrors++
    }
}

if ($hubErrors -eq 0) {
    Write-Host "PASS: agent_hub.py produces EnableSubagentTools: true for all tested agents." -ForegroundColor Green
} else {
    Write-Host "FAIL: agent_hub.py payload verification failed for $hubErrors agent(s)!" -ForegroundColor Red
    $allPassed = $false
}

# ------------------------------------------------------------------------------
# Test 5: Explicit Check That Exactly 0 Files Have enable_subagent_tools: false
# ------------------------------------------------------------------------------
Write-Host "`n[Test 5] Confirming ZERO files have enable_subagent_tools: false..." -ForegroundColor Yellow
$allScannedFiles = @(Get-ChildItem -Path "C:\Users\Asif\.gemini\config\skills\antigravity-subagents\agents", "D:\0Codes\PC Apps\OnProccess\LiquidLyrics\.agents\agents" -Recurse -File -Filter "*.md")
$filesWithFalse = @()

foreach ($f in $allScannedFiles) {
    $content = Get-Content $f.FullName -Raw
    if ($content -match "enable_subagent_tools:\s*false") {
        $filesWithFalse += $f.FullName
    }
}

if ($filesWithFalse.Count -eq 0) {
    Write-Host "PASS: Exactly 0 files have enable_subagent_tools: false (scanned $($allScannedFiles.Count) files)." -ForegroundColor Green
} else {
    Write-Host "FAIL: Found $($filesWithFalse.Count) files with enable_subagent_tools: false!" -ForegroundColor Red
    foreach ($ff in $filesWithFalse) {
        Write-Host "  - $ff" -ForegroundColor Red
    }
    $allPassed = $false
}

# ------------------------------------------------------------------------------
# Final Verdict
# ------------------------------------------------------------------------------
Write-Host "`n=================================================================" -ForegroundColor Cyan
if ($allPassed) {
    Write-Host "  ALL TESTS PASSED: MILESTONE 1 REMEDIATION FULLY VERIFIED" -ForegroundColor Green
    Write-Host "=================================================================`n" -ForegroundColor Cyan
    exit 0
} else {
    Write-Host "  VERIFICATION FAILED: ONE OR MORE TESTS FAILED" -ForegroundColor Red
    Write-Host "=================================================================`n" -ForegroundColor Cyan
    exit 1
}
