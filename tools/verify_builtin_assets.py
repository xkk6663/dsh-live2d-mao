#!/usr/bin/env python3
"""检查随仓库交付的内置 Live2D 模型是否完整（新机开箱 8 款）。

缺陷背景（2026-12-23 新机安装缺陷报告 D2/D6）：
  - .gitignore 曾忽略 models/da-feiyu 与 quotes/da-feiyu.json，导致新 clone 只有 7 款，
    而后端 _builtin_live2d_models() 扫描不到目录时**静默跳过**，问题被伪装成"本来就这样"。
  - 模型目录内的 mio-model.json 授权字段与 README 宣称"内置随仓库分发"冲突。

本脚本是发布/提交前门禁（零第三方依赖）：
  1) 8 个内置模型目录都在，且各自 .model3.json 可解析、引用的核心资源文件全部存在；
  2) da-feiyu 的台词包、授权说明、元数据授权字段齐全；
  3) da-feiyu 核心资产 SHA-256 与交付基线一致（防止误删/损坏/被替换）。

用法：
  python tools/verify_builtin_assets.py
  退出码 0 = 全部通过；1 = 有缺失或校验失败。
"""
from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LIVE2D = ROOT / "澪Agent应用" / "dist" / "live2d-pet"
MODELS = LIVE2D / "models"

EXPECTED_MODELS = (
    "Haru",
    "Hiyori",
    "Mao",
    "Mark",
    "Rice",
    "Wanko",
    "whale-deepseek",
    "da-feiyu",
)

# 报告 D6 给出的核心资产基线（相对 models/da-feiyu/）
DA_FEIYU_SHA256 = {
    "大肥鱼.model3.json": "2a5c0db94de0b71b3f5dbbb27b313f12ac990f735f78979d371e381b4d07d412",
    "大肥鱼.moc3": "a0a258c388e47ec073603aae81ca3db388e2b415996568122966812186890f6a",
    "大肥鱼.8192/texture_00.png": "1d9029ad855cb60fc25c2d7e5d19a7051d32ef782de25ee4318864ae85bc287d",
    "大肥鱼.physics3.json": "395d2f9d6c99d88278dfb5fc4b1f2192632601744b1af0323c6113ff955010c6",
    "preview.png": "122964b358568d68edbe6a6dffe22dfa1258e1f2ab1915910009b18d29d2f3c8",
}

errors: list[str] = []
checks = 0


def ok(cond: bool, msg: str) -> None:
    global checks
    checks += 1
    if not cond:
        errors.append(msg)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def check_model_dir(name: str) -> None:
    d = MODELS / name
    ok(d.is_dir(), f"缺少内置模型目录：models/{name}")
    if not d.is_dir():
        return
    model_files = sorted(d.glob("*.model3.json"))
    ok(len(model_files) >= 1, f"models/{name} 没有 .model3.json")
    if not model_files:
        return
    model_file = model_files[0]
    try:
        doc = json.loads(model_file.read_text(encoding="utf-8-sig"))
    except Exception as exc:  # noqa: BLE001
        errors.append(f"{model_file.relative_to(ROOT)} 解析失败：{exc}")
        return
    refs = doc.get("FileReferences") or {}
    targets: list[str] = []
    if refs.get("Moc"):
        targets.append(str(refs["Moc"]))
    targets.extend(str(t) for t in (refs.get("Textures") or []))
    for key in ("Physics", "DisplayInfo", "Pose", "UserData"):
        if refs.get(key):
            targets.append(str(refs[key]))
    for expr in refs.get("Expressions") or []:
        if isinstance(expr, dict) and expr.get("File"):
            targets.append(str(expr["File"]))
    motions = refs.get("Motions")
    if isinstance(motions, dict):
        for group in motions.values():
            for item in group if isinstance(group, list) else []:
                if isinstance(item, dict) and item.get("File"):
                    targets.append(str(item["File"]))
    for rel in targets:
        ok((d / rel).is_file(), f"models/{name}/{rel} 被 {model_file.name} 引用但文件不存在")


def main() -> int:
    found = sorted(p.name for p in MODELS.iterdir() if p.is_dir()) if MODELS.is_dir() else []
    for name in EXPECTED_MODELS:
        ok(name in found, f"缺少内置模型：{name}（当前 {len(found)} 个：{', '.join(found)}）")
        check_model_dir(name)

    da = MODELS / "da-feiyu"
    quotes = LIVE2D / "quotes" / "da-feiyu.json"
    ok(quotes.is_file(), "缺少台词包 quotes/da-feiyu.json")
    if quotes.is_file():
        try:
            json.loads(quotes.read_text(encoding="utf-8-sig"))
        except Exception as exc:  # noqa: BLE001
            errors.append(f"quotes/da-feiyu.json 解析失败：{exc}")

    ok((da / "LICENSE.md").is_file(), "缺少 models/da-feiyu/LICENSE.md 授权说明")
    meta_file = da / "mio-model.json"
    if meta_file.is_file():
        meta = json.loads(meta_file.read_text(encoding="utf-8-sig"))
        auth = meta.get("authorization") or {}
        ok(auth.get("distributionAllowed") is True, "mio-model.json authorization.distributionAllowed 应为 true")
        ok(str(auth.get("status")) == "confirmed", f"mio-model.json authorization.status 应为 confirmed（实际 {auth.get('status')!r}）")
        ok("LICENSE.md" in (auth.get("licenseFiles") or []), "mio-model.json authorization.licenseFiles 应包含 LICENSE.md")
        caps = meta.get("capabilities") or {}
        ok(len(caps.get("expressions") or []) == 15, f"da-feiyu 表情数应为 15（实际 {len(caps.get('expressions') or [])}）")
    else:
        errors.append("缺少 models/da-feiyu/mio-model.json")

    for rel, expected in DA_FEIYU_SHA256.items():
        f = da / rel
        if not f.is_file():
            errors.append(f"缺少 da-feiyu 核心资产：{rel}")
            continue
        got = sha256_file(f)
        ok(got == expected, f"da-feiyu 资产哈希不一致：{rel}（got {got[:12]}…）")

    print(f"检查项：{checks}；问题：{len(errors)}")
    for e in errors:
        print("  ✗ " + e)
    if errors:
        return 1
    print(f"✓ 内置模型 {len(EXPECTED_MODELS)} 款齐全，da-feiyu 授权/资源/哈希校验通过。")
    return 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    raise SystemExit(main())
