# 每日博客任务的实际执行脚本（由 Windows 计划任务调用，也可手动运行）
# 用法：powershell -ExecutionPolicy Bypass -File scripts\run-daily.ps1 [-Prompt "..."]
param(
  [string]$Prompt = "读取并严格执行 .claude/commands/daily-post.md 的完整流程，完成今天的每日 AI 博客（选题、写正文、画配图、构建验证、更新 topics.md）。"
)
$ErrorActionPreference = "Stop"
$ProjectDir = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $ProjectDir
New-Item -ItemType Directory -Force -Path "logs" | Out-Null
$log = Join-Path "logs" ("daily-" + (Get-Date -Format "yyyy-MM-dd") + ".log")
Start-Transcript -Path $log -Append | Out-Null

try {
  # 认证：读取项目根目录的 .env.daily（每行 KEY=VALUE，已被 .gitignore 忽略）
  $envFile = Join-Path $ProjectDir ".env.daily"
  if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
      if ($_ -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+?)\s*$') {
        [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2], "Process")
      }
    }
  }

  # 找到 claude 可执行文件（计划任务里 PATH 可能不全）
  $claude = (Get-Command claude -ErrorAction SilentlyContinue).Source
  if (-not $claude) {
    $guess = Join-Path $env:APPDATA "npm\claude.cmd"
    if (Test-Path $guess) { $claude = $guess }
  }
  if (-not $claude) { throw "找不到 claude 命令，请确认 Claude Code 已安装且在 PATH 里" }

  & $claude -p $Prompt `
    --permission-mode acceptEdits `
    --allowedTools "Read,Edit,Write,Glob,Grep,WebSearch,WebFetch,Bash(node:*),Bash(npm:*),Bash(mkdir:*)"
  Write-Host "`n[daily] claude exit=$LASTEXITCODE $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"

  # 自动提交并推送上线（没有改动就跳过）
  git add -A
  $changes = git status --porcelain
  if ($changes) {
    $latest = Get-ChildItem "src/content/posts/*.md" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    $titleLine = if ($latest) { Select-String -Path $latest.FullName -Pattern '^title:\s*"(.*)"' | Select-Object -First 1 }
    $msg = if ($titleLine) { "每日博客：$($titleLine.Matches[0].Groups[1].Value)" } else { "每日博客：$(Get-Date -Format 'yyyy-MM-dd')" }
    git commit -m $msg | Out-Host
    git push | Out-Host
    if ($LASTEXITCODE -eq 0) { Write-Host "[daily] 已推送上线：$msg" } else { Write-Host "[daily] git push 失败，请手动检查推送凭据" }
  } else {
    Write-Host "[daily] 没有新改动，跳过提交"
  }
} catch {
  Write-Host "[daily] ERROR: $_"
} finally {
  Stop-Transcript | Out-Null
}
