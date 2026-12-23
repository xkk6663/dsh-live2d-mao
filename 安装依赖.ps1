# ============================================================
#  Mio 桌宠 · 一键安装依赖（发布版用户运行）
#  用法: 右键“使用 PowerShell 运行”，或:
#        pwsh -NoProfile -ExecutionPolicy Bypass -File 安装依赖.ps1
#        powershell -NoProfile -ExecutionPolicy Bypass -File 安装依赖.ps1   (Windows PowerShell 5.1 同样可用)
#  作用: 1) 检测 Python 3.10+(真实 python.exe + pip + venv) 与 Node.js >=22.12.0 / npm
#        2) 创建后端虚拟环境并**同步** Python 依赖（已有 venv 也会同步；并校验 import app.main）
#        3) 安装 Electron 桌宠运行时（npm ci + 显式执行 electron/install.js + 硬校验 electron.exe）
#        4) 准备桌宠运行时目录并补齐权限（换机/单独 clone 必需）
#  说明: 需要联网（首次下载 Electron ~100MB）；耗时数分钟
#        Electron 解压原生模块依赖 Microsoft Visual C++ 2015–2022 Redistributable (x64)
# ============================================================
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot

function Say($msg, $color = 'Cyan') { Write-Host $msg -ForegroundColor $color }

Say '========== Mio 桌宠 · 依赖安装 =========='

# ---------- 1) 环境检测 ----------
Say '[1/5] 检测环境...'

# --- Python 3.10+：必须是真实解释器，且 pip / venv 可用（D5：不再只看 --version 文本）---
function Resolve-Python310 {
    $script:pyReject = ''
    foreach ($c in @('python', 'python3', 'py')) {
        $cmd = Get-Command $c -ErrorAction SilentlyContinue | Select-Object -First 1
        if (-not $cmd) { continue }
        try {
            $probeArgs = if ($c -eq 'py') { @('-3', '-c', 'import sys; print(sys.executable)') } else { @('-c', 'import sys; print(sys.executable)') }
            $probe = & $cmd.Source @probeArgs 2>$null
            if ($LASTEXITCODE -ne 0 -or -not $probe) { continue }
            $exe = ("$($probe | Select-Object -First 1)").Trim()
            if (-not (Test-Path $exe)) { continue }
            $verOut = & $exe -c "import sys; print('%d.%d.%d' % sys.version_info[:3])" 2>$null
            if ($LASTEXITCODE -ne 0 -or -not $verOut) { continue }
            $parts = ("$($verOut | Select-Object -First 1)").Trim().Split('.')
            $maj = [int]$parts[0]; $min = [int]$parts[1]
            if ($maj -lt 3 -or ($maj -eq 3 -and $min -lt 10)) {
                $script:pyReject = "Python $($parts[0]).$($parts[1])（需要 3.10+）"
                continue
            }
            $pipOut = & $exe -m pip --version 2>$null
            if ($LASTEXITCODE -ne 0 -or -not $pipOut) {
                $script:pyReject = "$exe 缺少 pip（请修复 Python 安装）"
                continue
            }
            & $exe -c "import venv" 2>$null
            if ($LASTEXITCODE -ne 0) {
                $script:pyReject = "$exe 缺少 venv 模块（请修复 Python 安装）"
                continue
            }
            return $exe
        } catch { continue }
    }
    return $null
}

$py = Resolve-Python310
if (-not $py) {
    Write-Host '未检测到可用的 Python 3.10+。' -ForegroundColor Red
    if ($script:pyReject) { Write-Host "  原因：$($script:pyReject)" -ForegroundColor Yellow }
    Write-Host '请安装真实 Python 3.10+（不要用 Microsoft Store 的 python 别名）: https://www.python.org/downloads/' -ForegroundColor Yellow
    Write-Host '（安装时务必勾选 Add python.exe to PATH）' -ForegroundColor Yellow
    Read-Host '按回车退出'
    exit 1
}
Say "       Python: $(& $py --version 2>&1)（$py）"

# --- Node.js >= 22.12.0（与两个 package.json 的 engines 对齐；D5：解析语义版本比较）---
$npmCmd = $null
$nodeCmd = Get-Command node.exe -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $nodeCmd) { $nodeCmd = Get-Command node -ErrorAction SilentlyContinue | Select-Object -First 1 }
$nodeExe = if ($nodeCmd) { $nodeCmd.Source } else { $null }
$nodeVerText = if ($nodeExe) { (& $nodeExe --version 2>$null | Select-Object -First 1) } else { $null }
if (-not $nodeExe -or -not $nodeVerText -or "$nodeVerText" -notmatch '^v?(\d+)\.(\d+)\.(\d+)') {
    Write-Host '未检测到 Node.js，请先安装 Node.js 22.12 或更高版本: https://nodejs.org/' -ForegroundColor Red
    Read-Host '按回车退出'
    exit 1
}
$nodeMajor = [int]$Matches[1]; $nodeMinor = [int]$Matches[2]
if ($nodeMajor -lt 22 -or ($nodeMajor -eq 22 -and $nodeMinor -lt 12)) {
    Write-Host "Node.js 版本过低：$nodeVerText（需要 >=22.12.0；两个 package.json 的 engines 均要求 >=22.12.0）" -ForegroundColor Red
    Write-Host '请升级 Node.js: https://nodejs.org/' -ForegroundColor Yellow
    Read-Host '按回车退出'
    exit 1
}
Say "       Node: $nodeVerText（$nodeExe）"

$npmCmd = Get-Command npm.cmd -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $npmCmd) { $npmCmd = Get-Command npm -ErrorAction SilentlyContinue | Select-Object -First 1 }
if (-not $npmCmd) {
    Write-Host '未检测到 npm（随 Node.js 一起安装），请重新安装 Node.js: https://nodejs.org/' -ForegroundColor Red
    Read-Host '按回车退出'
    exit 1
}
$npmExe = $npmCmd.Source
$npmVerText = & $npmExe --version 2>$null
if ($LASTEXITCODE -ne 0 -or -not $npmVerText) {
    Write-Host 'npm 无法运行，请检查 Node.js 安装: https://nodejs.org/' -ForegroundColor Red
    Read-Host '按回车退出'
    exit 1
}
Say "       npm: $($npmVerText | Select-Object -Last 1)"

# ---------- 2) 后端虚拟环境 ----------
$backendDir = Join-Path $root '私人AI日记系统\backend'
$venvPy = Join-Path $backendDir '.venv\Scripts\python.exe'
$reqTxt = Join-Path $backendDir 'requirements.txt'

if (Test-Path $venvPy) {
    # D3：已存在的 venv 也要同步 requirements —— 旧脚本只打印"跳过创建"，
    # 结果漏装 python-multipart 的旧环境永远修不好。只跳过 venv 创建，不跳过依赖同步。
    Say '[2/5] 后端虚拟环境已存在，跳过创建（仍会同步依赖）'
} else {
    Say '[2/5] 创建后端虚拟环境...'
    Push-Location $backendDir
    try {
        & $py -m venv .venv
        if ($LASTEXITCODE -ne 0) { throw 'venv 创建失败' }
    } finally { Pop-Location }
}

Push-Location $backendDir
try {
    Say '       安装/同步 Python 依赖（pip install -r requirements.txt）...'
    & $venvPy -m pip install --upgrade pip --quiet --disable-pip-version-check
    & $venvPy -m pip install -r requirements.txt --disable-pip-version-check
    if ($LASTEXITCODE -ne 0) {
        # 某些本机 pip 配置的国内镜像会失效（如 tuna 报 from versions: none），回退官方源再试一次
        Say '       默认 pip 源失败，改用官方 PyPI 重试（https://pypi.org/simple）...' Yellow
        & $venvPy -m pip install -r requirements.txt --disable-pip-version-check -i https://pypi.org/simple
        if ($LASTEXITCODE -ne 0) { throw 'pip install 失败（默认源与官方 PyPI 均失败）' }
    }
    # D3：真导入一次 app.main，提前拦住缺依赖（例如 relay.py 需要的 python-multipart）
    Say '       校验后端可导入（python -c "import app.main"）...'
    $importOut = & $venvPy -c "import app.main; print('routes=' + str(len(app.main.app.routes)))" 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host ($importOut | Out-String) -ForegroundColor DarkGray
        throw '后端导入失败：依赖不完整（详见上方 Python 报错）'
    }
    Say ("       {0}" -f ("$($importOut | Select-Object -Last 1)").Trim()) DarkGray
} catch {
    Write-Host ("       ❌ " + $_.Exception.Message) -ForegroundColor Red
    Write-Host '       修复后可重新运行本脚本（幂等）。' -ForegroundColor Yellow
    Read-Host '按回车退出'
    exit 1
} finally { Pop-Location }
Say '       后端依赖安装完成'

# ---------- 3) Electron 运行时 ----------
$l2dDir = Join-Path $root '澪Agent应用\live2d-desktop'
$electronExe = Join-Path $l2dDir 'node_modules\electron\dist\electron.exe'
$electronLog = Join-Path $l2dDir 'electron-install.log'

function Get-ElectronInfo {
    if (-not (Test-Path $electronExe)) { return $null }
    $item = Get-Item $electronExe -ErrorAction SilentlyContinue
    if ($null -eq $item -or $item.Length -lt 50MB) { return $null }   # 0 字节/残片不算装好
    return $item
}

$electronInfo = Get-ElectronInfo
if ($electronInfo) {
    Say ("[3/5] Electron 桌宠运行时已存在，跳过（{0}，{1:N1} MB）" -f $electronInfo.VersionInfo.FileVersion, ($electronInfo.Length / 1MB))
} else {
    Say '[3/5] 安装 Electron 桌宠运行时（npm ci + 显式下载二进制，首次约 100MB，耗时数分钟）...'
    Push-Location $l2dDir
    try {
        if (Test-Path $electronLog) { Remove-Item $electronLog -Force -ErrorAction SilentlyContinue }
        $prevEap = $ErrorActionPreference
        $ErrorActionPreference = 'Continue'
        try {
            $hasLock = Test-Path (Join-Path $l2dDir 'package-lock.json')
            if ($hasLock) {
                Say '       npm ci --no-audit --no-fund（按 package-lock.json 可复现安装）...'
                & $npmExe ci --no-audit --no-fund *> $electronLog
            } else {
                Say '       npm install --no-audit --no-fund ...'
                & $npmExe install --no-audit --no-fund *> $electronLog
            }
            $npmCode = $LASTEXITCODE

            # ★ D4：electron@43 的包没有 postinstall，npm 退出 0 并不代表已经下载 electron.exe。
            #   必须显式执行 node_modules/electron/install.js，并硬校验产物。
            $electronInfo = Get-ElectronInfo
            $installCode = 0
            if ($npmCode -eq 0 -and -not $electronInfo) {
                $electronInstall = Join-Path $l2dDir 'node_modules\electron\install.js'
                if (-not (Test-Path $electronInstall)) {
                    $npmCode = 1
                    "找不到 $electronInstall（npm 未装出 electron 包）" | Out-File -FilePath $electronLog -Append -Encoding utf8
                } else {
                    Say '       显式下载 Electron 二进制（node node_modules\electron\install.js）...'
                    & $nodeExe $electronInstall *>> $electronLog
                    $installCode = $LASTEXITCODE
                }
            }
        } finally { $ErrorActionPreference = $prevEap }

        if ($npmCode -ne 0 -or $installCode -ne 0) {
            Write-Host "       ❌ Electron 安装失败（npm exit=$npmCode，install.js exit=$installCode）。" -ForegroundColor Red
            Write-Host "       日志：$electronLog" -ForegroundColor Yellow
            $vcDll = Join-Path $env:SystemRoot 'System32\vcruntime140.dll'
            if (-not (Test-Path $vcDll)) {
                Write-Host '       检测到本机缺少 VC++ 运行库（System32\vcruntime140.dll 不存在），' -ForegroundColor Yellow
                Write-Host '       Electron 原生解压模块依赖它。请安装 Microsoft Visual C++ 2015–2022 Redistributable (x64)：' -ForegroundColor Yellow
                Write-Host '       https://aka.ms/vs/17/release/vc_redist.x64.exe  （装完重新运行本脚本）' -ForegroundColor Yellow
            }
            Get-Content $electronLog -Tail 20 -ErrorAction SilentlyContinue | ForEach-Object { Write-Host "         $_" -ForegroundColor DarkGray }
            throw "Electron 安装失败（日志：$electronLog）"
        }
        $electronInfo = Get-ElectronInfo
        if (-not $electronInfo) { throw "Electron 安装校验失败：未生成 $electronExe" }
        Say ("       Electron 安装完成：{0}（{1:N1} MB）" -f $electronInfo.VersionInfo.FileVersion, ($electronInfo.Length / 1MB)) Green
    } catch {
        Write-Host ("       ❌ " + $_.Exception.Message) -ForegroundColor Red
        Read-Host '按回车退出'
        exit 1
    } finally { Pop-Location }
}

# ---------- 4) 桌宠运行时目录 + 权限（方案 B） ----------
# ★ 独立性（2026-10-19）：详见 docs/项目独立性-技术分析.md
#   历史版本"能跑"靠的是仓库根上一条**从上游复制继承来的** ACL 规则；
#   单独 clone 到新机器时这条规则不存在 → Electron 建不了单实例锁 →
#   "Lock file can not be created! Error code: 3" → 主进程秒退。
#   权限必须在**安装期**用正常用户权限补齐（运行期 Electron 是受限令牌，icacls 同样被拒）。
Say '[4/5] 准备桌宠运行时目录并补齐权限...'

$petData     = Join-Path $root 'pet-data'
$petInstance = Join-Path $petData 'pet-instance'
$petState    = Join-Path $petData 'Live2D桌宠'
$petSession  = Join-Path $petState 'Chromium'
$petDirs     = @($petData, $petInstance, $petState, $petSession)
foreach ($d in $petDirs) {
    if (-not (Test-Path $d)) { New-Item -ItemType Directory -Force -Path $d -ErrorAction SilentlyContinue | Out-Null }
}

# AppContainer SID 探测：这条规则**不是**系统自动生成的（换机器不会带过来），
# 只在现有 ACL 里出现过才复用；探测不到就只靠 当前用户 + Everyone（普通用户场景足够）。
# 探测顺序：先 pet-data（本脚本自己加的，重跑时在这里），再仓库根（整目录拷贝时可能带过来）。
$appContainerSid = $null
foreach ($probeDir in @($petData, $root)) {
    if ($appContainerSid) { break }
    try {
        $existing = (Get-Acl -Path $probeDir).Access |
            Where-Object { "$($_.IdentityReference)" -match '^S-1-4-' } |
            Select-Object -First 1
        if ($existing) { $appContainerSid = "$($existing.IdentityReference)" }
    } catch {}
}
if ($appContainerSid) { Say "       复用已有 AppContainer SID: $appContainerSid" }

$me = "$env:USERDOMAIN\$env:USERNAME"
$aclFailed = @()
$aclWarn = @()

# 身份解析（2026-10-19 实测踩到）：
#   FileSystemAccessRule 用**字符串**构造时会尝试把名字翻译成 SID，AppContainer SID
#   （S-1-4-…）**没有对应名字**，于是抛「未能转换部分或所有标识引用」。
#   所以统一先解析成 SecurityIdentifier 对象再建规则。
function Resolve-Identity($id) {
    try {
        if ($id -match '^S-1-\d') {
            return New-Object System.Security.Principal.SecurityIdentifier($id)
        }
        $nt = New-Object System.Security.Principal.NTAccount($id)
        return $nt.Translate([System.Security.Principal.SecurityIdentifier])
    } catch {
        return $null
    }
}

# ── 步骤 A：只为 AppContainer SID 补一条显式规则 ────────────────────────────
# 为什么不用 .NET 重建整个 DACL（最初写法，已放弃）：
#   `Set-Acl` 对**已处于"保护"状态**的 DACL 写入时，本机稳定抛
#   「该进程不具有执行此操作所需的 SeSecurityPrivilege 特权」——
#   于是脚本第二次运行就必然报错（幂等性坏掉，实测可复现）。
#   `icacls` 没有这个问题，但它**不认 SID 字符串**（"账户名与安全标识间无任何映射"），
#   AppContainer SID 只能走 .NET 加。
#   ⇒ 分工：.NET 只在"尚未保护"时补一条 SID 规则；其余全部交给 icacls。
if ($appContainerSid) {
    $sidObj = Resolve-Identity $appContainerSid
    if ($null -eq $sidObj) {
        $aclWarn += "无法解析 AppContainer SID：$appContainerSid"
    } else {
        $inheritFlags = [System.Security.AccessControl.InheritanceFlags]'ContainerInherit, ObjectInherit'
        foreach ($d in $petDirs) {
            try {
                $cur = Get-Acl -Path $d
                $has = @($cur.Access | Where-Object { "$($_.IdentityReference)" -eq $appContainerSid }).Count -gt 0
                if ($has) { continue }                       # 已有，跳过（幂等）
                if ($cur.AreAccessRulesProtected) {
                    # 已被保护 ⇒ 本机 Set-Acl 会失败，不硬试，只记一条提示
                    $aclWarn += ("{0} 已保护但缺少 AppContainer SID 规则（普通用户不影响）" -f $d)
                    continue
                }
                $cur.AddAccessRule((New-Object System.Security.AccessControl.FileSystemAccessRule(
                    $sidObj, 'FullControl', $inheritFlags, [System.Security.AccessControl.PropagationFlags]::None,
                    [System.Security.AccessControl.AccessControlType]::Allow)))
                Set-Acl -Path $d -AclObject $cur -ErrorAction Stop
            } catch {
                $aclWarn += ("{0} 追加 AppContainer SID 失败：{1}" -f $d, $_.Exception.Message)
            }
        }
    }
}

# ── 步骤 B：icacls 统一重建为「自包含」DACL（幂等，可反复运行）──────────────
#   /inheritance:r  = 断开继承并**丢弃**所有继承 ACE（关键：不再依赖上游那条规则）
#   /remove:d       = 清掉历史遗留的 Deny（Everyone: Deny DeleteSubdirectoriesAndFiles 会挡删除）
#   /grant:r        = 覆盖该身份原有授权，重复运行不叠加
foreach ($d in $petDirs) {
    $icaclsArgs = @(
        $d, '/inheritance:r',
        '/remove:d', 'Everyone',
        '/grant:r', ("{0}:(OI)(CI)F" -f $me),
        '/grant:r', 'SYSTEM:(OI)(CI)F',
        '/grant:r', 'Administrators:(OI)(CI)F',
        '/grant:r', 'Everyone:(OI)(CI)M'
    )
    $icaclsOut = & icacls.exe @icaclsArgs 2>&1
    if ($LASTEXITCODE -ne 0) {
        $aclFailed += ("{0}  (icacls exit={1} {2})" -f $d, $LASTEXITCODE, ($icaclsOut -join ' '))
    }
}

# ── 步骤 C：完整性标签（★"桌宠起不来"的真根因，2026-10-19 实测补上）─────────
#   现象：DACL 全对、普通 PowerShell 能写，但 Electron 一启动就弹
#         「Mao-pet 启动失败：运行时目录不可写」并秒退。
#   原因：Electron 被降权到 **Low 完整性级别** 运行，而 Low 进程往 Medium 对象
#         写入会被 no-write-up 策略直接挡 —— DACL 给得再宽松也没用。
#   证据：上游 C:\Users\xiao1\Mao 的根目录上有
#           Mandatory Label\Low Mandatory Level:(OI)(CI)(NW)
#         而本仓库 clone 出来的根目录**没有这一行**（Get-Acl 只读 DACL，看不到它，
#         所以早期对比"两个仓库 ACL 完全相同"的结论是漏了这一项）。
#   修法：给 pet-data 显式打同一个 Low 标签（与上游一致），/T 让已有子项也生效。
if ($petData) {
    $out = & icacls.exe $petData /setintegritylevel '(OI)(CI)Low' /T 2>&1
    if ($LASTEXITCODE -ne 0) {
        $aclFailed += ("{0}  (setintegritylevel exit={1} {2})" -f $petData, $LASTEXITCODE, ($out -join ' '))
    }
}

# ── 步骤 D：真写探针 ────────────────────────────────────────────────────────
# 目录存在 ≠ 能写（AppContainer/受限令牌下 mkdir 会 Error 5）。
# 必须真的写一个文件再删掉，否则等于没验证。
# ⚠ 注意：本探针以**当前 Medium 进程**身份跑，只能证明"普通进程可写"，
#   证明不了"Low IL 的 Electron 可写"——后者靠步骤 C 的标签保证。
$unwritable = @()
foreach ($d in $petDirs) {
    try {
        $probe = Join-Path $d ('.write-probe-' + [guid]::NewGuid().ToString('N') + '.tmp')
        Set-Content -Path $probe -Value 'ok' -ErrorAction Stop
        Remove-Item $probe -Force -ErrorAction SilentlyContinue
    } catch {
        $unwritable += $d
    }
}

# 完整性标签复核（Low IL 的 Electron 能不能写，全看这一行）
$labelOk = $false
try { $labelOk = ((& icacls.exe $petData) -join "`n") -match 'Low Mandatory Level' } catch {}
if (-not $labelOk) {
    $aclWarn += 'pet-data 缺少 Low 完整性标签 —— Low IL 的 Electron 会写不进去（桌宠起不来）'
}

if ($unwritable.Count -eq 0) {
    Say '       运行时目录已就绪且可写' Green
    if ($labelOk) { Say '       完整性标签 Low（Electron 可写）✓' Green }
    if ($aclFailed.Count -gt 0) {
        Say '       ⚠ 部分目录的 ACL 改写失败（不影响普通用户使用）：' Yellow
        foreach ($f in $aclFailed) { Say "         $f" DarkGray }
    }
    foreach ($w in $aclWarn) { Say "       ⚠ $w" Yellow }
} else {
    Say '       ❌ 以下目录不可写：' Red
    foreach ($d in $unwritable) { Say "         $d" DarkGray }
    Say '       桌宠会自动回退到 %LOCALAPPDATA%\Mao-pet 或 %TEMP%（功能正常，数据不在项目内）。' Yellow
    Say '       若想数据随项目走，请用**普通用户 PowerShell**（非受限沙箱）手动执行：' Yellow
    Say ('         icacls "{0}" /grant "{1}:(OI)(CI)F" /T' -f $petData, $me) DarkGray
}

# ---------- 5) 完成 ----------
Say '[5/5] 依赖安装完成！'
Say '现在可以运行 start_mio.ps1 启动桌宠。'
Say 'DSH 专用版：桌宠状态由本机 DSH 插件线驱动（见 docs/DSH专用化阉割计划.md）。'
Read-Host '按回车退出'
