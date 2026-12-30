# 每日博客任务的实际执行脚本（由 Windows 计划任务调用，也可手动运行）
$ErrorActionPreference = "Stop"
$ProjectDir = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $ProjectDir
New-Item -ItemType Directory -Force -Path "logs" | Out-Null
$log = Join-Path "logs" ("daily-" + (Get-Date -Format "yyyy-MM-dd") + ".log")
Start-Transcript -Path $log -Append | Out-Null

try {
  # 认证：如果当前环境没有 ANTHROPIC_AUTH_TOKEN（或未用 claude login 登录），
  # 可在项目根目录放一个 .env.daily（KEY=VALUE 每行一个，不要提交到仓库）
  $envFile = Join-Path $ProjectDir ".env.daily"
  if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
      if ($_ -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+?)\s*$') {
        [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2], "Process")
      }
    }
  }

  $prompt = "读取并严格执行 .claude/commands/daily-post.md 的完整流程，完成今天的每日 AI 博客（选题、写正文、画配图、构建验证、更新 topics.md）。"
  claude -p $prompt `
    --permission-mode acceptEdits `
    --allowedTools "Read,Edit,Write,Glob,Grep,WebSearch,WebFetch,Bash(node:*),Bash(npm:*),Bash(mkdir:*)"
  Write-Host "`n[daily] exit=$LASTEXITCODE $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
} catch {
  Write-Host "[daily] ERROR: $_"
} finally {
  Stop-Transcript | Out-Null
}
