# 注册 / 卸载 Windows 每日计划任务（用 Claude Code 自动写博客）
#
# 安装（每天 21:30 自动写一篇）：
#   powershell -ExecutionPolicy Bypass -File scripts\install-daily-task.ps1
#   powershell -ExecutionPolicy Bypass -File scripts\install-daily-task.ps1 -At "09:00"
# 查看最近一次运行日志：logs\daily-YYYY-MM-DD.log
# 卸载：
#   powershell -ExecutionPolicy Bypass -File scripts\install-daily-task.ps1 -Remove
#
# 注意：
# 1. 到点执行时电脑需要开机（错过了会开机后补跑一次，StartWhenAvailable）。
# 2. 需要 Claude Code 已有登录态，或在 blog 根目录建 .env.daily 写 ANTHROPIC_AUTH_TOKEN=xxx。
# 3. 每次运行都会消耗你的 Claude 额度。
param(
  [string]$At = "21:30",
  [switch]$Remove
)

$TaskName = "AI-Daily-Blog"
$ProjectDir = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

if ($Remove) {
  schtasks /Delete /TN $TaskName /F
  exit $LASTEXITCODE
}

$runner = Join-Path $ProjectDir "scripts\run-daily.ps1"
$action = New-ScheduledTaskAction `
  -Execute "powershell.exe" `
  -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$runner`"" `
  -WorkingDirectory $ProjectDir
$trigger = New-ScheduledTaskTrigger -Daily -At $At
$settings = New-ScheduledTaskSettingsSet `
  -StartWhenAvailable `
  -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries `
  -ExecutionTimeLimit (New-TimeSpan -Hours 1)

Register-ScheduledTask `
  -TaskName $TaskName `
  -Action $action `
  -Trigger $trigger `
  -Settings $settings `
  -Description "每天用 Claude Code 写一篇 AI 博客" `
  -Force | Out-Null

Write-Host "已注册计划任务 [$TaskName]：每天 $At 运行"
Write-Host "日志位置：$ProjectDir\logs\"
Write-Host "手动试跑一次：powershell -ExecutionPolicy Bypass -File `"$runner`""
Write-Host "卸载：powershell -ExecutionPolicy Bypass -File `"$($MyInvocation.MyCommand.Path)`" -Remove"
