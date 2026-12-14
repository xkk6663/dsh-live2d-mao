"""companion 监护关系自检（2026-12-14 新增）。

只测"不会报错但会静默失效"的那部分契约：
  · `_pid_alive()` 对活进程/死进程/非法 pid 的判定
  · `pet_watch_status()` 的形状（前端与插件 doctor 都按字段名读）
  · `start_pet()` 接受 watch_pid / launched_by（**不真的起进程**，只看签名）

为什么不真起桌宠：自检要在 CI / 无 GUI 环境跑，起 Electron 会挂死。
真正的"关 DSH 桌宠跟着退"只能在实机验收（见 docs/DSH唤起桌宠-启动托管方案.md §验收）。

跑：
    .venv\\Scripts\\python.exe -m app.companion.companion_launch_selftest
"""

from __future__ import annotations

import inspect
import os
import sys

from app.companion import companion_service


def main() -> int:
    passed = 0
    failed = 0

    def check(name: str, condition: bool, detail: str = "") -> None:
        nonlocal passed, failed
        if condition:
            passed += 1
            print(f"  [OK]   {name}")
        else:
            failed += 1
            print(f"  [FAIL] {name}{(' —— ' + detail) if detail else ''}")

    print("=" * 68)
    print("companion 监护关系自检（watch_pid → 桌宠随 DSH 退出）")
    print("=" * 68)

    # ── _pid_alive ─────────────────────────────────────────────
    check("自身 pid 判活 = True", companion_service._pid_alive(os.getpid()) is True)
    check("pid=0 判活 = False（0 不是合法进程）", companion_service._pid_alive(0) is False)
    check("非法 pid 判活 = False", companion_service._pid_alive(999_999_999) is False)
    check("负 pid 判活 = False", companion_service._pid_alive(-1) is False)

    # ── pet_watch_status 形状 ──────────────────────────────────
    status = companion_service.pet_watch_status()
    for key in ("watch_pid", "launched_by", "alive", "self_pid"):
        check(f"pet_watch_status 含 {key}", key in status, f"实际 keys={sorted(status)}")
    check("self_pid 就是本进程", status.get("self_pid") == os.getpid())

    # ── start_pet 签名（插件要能传参）────────────────────────────
    sig = inspect.signature(companion_service.start_pet)
    check("start_pet 接受 watch_pid", "watch_pid" in sig.parameters)
    check("start_pet 接受 launched_by", "launched_by" in sig.parameters)
    check(
        "watch_pid 缺省为 None（旧调用方不带参照旧）",
        sig.parameters["watch_pid"].default is None,
    )
    check(
        "launched_by 缺省为空串",
        sig.parameters["launched_by"].default == "",
    )

    # ── 路由：/start 接受可选 body，不能把旧调用打 422 ──────────
    try:
        from app.routes.companion import CompanionStartRequest, companion_start

        model = CompanionStartRequest()
        check("CompanionStartRequest 默认不传也算合法", model.watch_pid is None and model.launched_by == "")
        route_sig = inspect.signature(companion_start)
        payload_param = route_sig.parameters.get("payload")
        check("/start 的 payload 可省略（无 body 不掉 422）",
              payload_param is not None and payload_param.default is None)
    except Exception as exc:  # pragma: no cover - 导入失败就是真的坏了
        check("导入 /start 路由", False, repr(exc))

    print("-" * 68)
    print(f"结果：{passed} 通过 / {failed} 失败")
    print("=" * 68)
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
