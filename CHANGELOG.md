# 更新记录

## 2.3.4 · 2026-12-24

- 2c614328 docs(spec-workflow): record workflow delivery commit in acceptance feedback
- aad0c75a docs(spec-workflow): record approved plan, tasks, and acceptance feedback
- a6d2b2bd docs(index): refresh skill ownership and retarget Git milestone routing
- b6476254 docs(spec-workflow): add plugin boundary implementation plan
- dbbd5345 docs: retarget plugin boundary Spec to develop
- fe5626b1 docs: add THEM plugin boundary Spec

## 2.3.3 · 2026-12-20

- 9ded8b83 docs(install): pin the official Codex marketplace to main

## 2.3.2 · 2026-12-20

- 713529b0 fix(devops): verify the exact bot PR check and dispatch publication after main CI

## 2.3.1 · 2026-12-20

- de3e5617 docs(release): document unattended verification and recovery

## 2.3.0 · 2026-12-20

- 9b78bdd9 feat(devops): automate protected releases with short-lived Actions credentials

## 2.2.0 · 2026-12-20

- e468fe9f feat(workflow): add gated GitHub Actions releases and manual recovery

## 2.1.6 · 2026-12-20

- 正式市场使用 `them-workflow@them-workflow`，从仓库根目录加载八个 Skill。旧版 `mcu-workbench-workflow` 用户请按[迁移说明](docs/migration.md)切换。

- 增加 Codex 市场来源检查、离线安装与更新演练。
- 补充中文详情、图标、工作流预览、操作指南与迁移说明。

## 开发分支历史

以下来自仓库提交记录，不能据此判断默认市场已提供该版本。

| 版本 | 提交 | 主要变化 |
|---|---|---|
| 2.1.5 | 6c84520 | 限定分发审批范围并核对回执 |
| 2.1.4 | 0938431 | 按范围检索知识、增量索引 |
| 2.1.3 | cbc7e58 | FAST 增量交接和范围审批 |
| 2.1.2 | 6fb3c25 | 依据证据澄清需求并反向检查验收 |
| 2.1.1 | ff96088 | 限定恢复范围、并行资格与三次人工决定 |

早期拆仓记录见 [README](README.md)。
