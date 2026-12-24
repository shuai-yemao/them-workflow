# 任务反馈：THEM 插件职责边界重划

版本：v1
状态：待用户验收
关联 Spec：`/agent/repos/them-workflow/.ai/spec-workflow-docs/SPEC-20261224-them-plugin-boundaries.md`，`SPEC-20261224-them-plugin-boundaries`，v0.2
关联 Task：T-001 … T-008
交付版本：见下方各仓分支与提交
总用时：需求提出 2026-12-24 15:54（上海时间）起，实施完成于同日下午；不含插件发布与客户端升级。

## 目标与交付摘要

按已确认的产品阶段边界，完成 Git 七件套、固件脚手架、架构规划的归属调整，并删除 Delivery 中五个 DevOps OTA/版本 Skill。注册、校验、测试、命令、文档、迁移表、模糊路由和 Workflow 能力索引已同步。插件发布未执行。

## 实际改动

| 仓库 | 分支 | 提交 | 结果 |
|---|---|---|---|
| `them-project-management` | `cursor/plugin-boundaries-pm-4c51` | `cc1d0db12409d262aceeb8e823c75c4766d1c3a6` | 注册 21 项：收入 Git 七件套，移出 scaffold / planner；builder 清单改为产品仓库职责 |
| `them-architecture` | `cursor/plugin-boundaries-arch-4c51` | `4b5f295fbb98112ce5857bed268f6887057e101d` | 注册 34 项：收入 scaffold / planner，保留 `service_ota` |
| `them-delivery` | `cursor/plugin-boundaries-delivery-4c51` | `e908c3c81a949bef042b485e2c0a3c68abd2f834` | 注册 35 项：删除 Git 与五个 OTA Skill，并改路由 |
| `them-workflow` | `cursor/them-plugin-boundaries-spec-4c51` | `aad0c75ae23bd16499d34d834f4d295e6a3ca16d` | 刷新跨插件能力索引；Workflow 活动 Git 提交引用改指 PM `git-change-commit`；保存 Plan / Task / 反馈 |
| `them-hardware` / `them-verification` | 未改 | — | 工作区保持干净 |

实施分支已改基到各仓 `origin/develop`。develop 上五个业务插件版本为 `1.1.1`，Workflow 为 `2.3.2`。本轮不改版本号。

## Spec 验收结果

| ID | 状态 | 证据 |
|---|---|---|
| V-01 | `pass` | Spec 已落盘 |
| V-02 | `pass` | Delivery `skill-map.json` 35 项，12 个目标 ID 均不在注册中 |
| V-03 | `pass` | PM 注册 Git 七件套，不再注册 scaffold / planner，共 21 项 |
| V-04 | `pass` | Architecture 注册 scaffold / planner，保留 `service_ota` 与 `vendor-minimal-firmware`，共 34 项 |
| V-05 | `pass` | `embed-ai-tool` 将 Git 指向 PM，将固件内 OTA 指向 `service_ota`；Delivery `skills/` 中已无已删 Skill 活动引用 |
| V-06 | `pass` | 能力索引 110 项与六仓 develop 注册及版本一致 |
| V-07 | `pass` | PM / Architecture / Delivery / Workflow 的 test 与 validate 均退出码 0 |
| V-08 | `pass` | Hardware、Verification 未改；`embedded-production-test-tool` 仍在 Verification |
| V-09 | `pass` | 三仓 `docs/migration.md` 已写明 Git、scaffold、planner 与已删 OTA 的去向；Workflow 活动引用已改指 PM Git Skill |
| V-10 | `blocked` | 需六仓同轮发布并升级客户端后，由用户在新会话核对 |

静态与主机证据不能代替 V-10。

## 用户手工测验步骤

前提：六个插件按方案 B 同一轮发布，并在客户端升级后新开会话。本轮尚未发布。

1. 新会话中请求 Git 仓库审计，确认由 THEM Project Management 响应，Skill ID 仍为 `git-repository-audit`。
2. 请求最小固件脚手架或固件架构规划，确认由 THEM Architecture 响应。
3. 请求 OTA 包生成或灰度部署，确认 Delivery 不再提供已删除的 DevOps OTA Skill；固件内 OTA 仍走 `service_ota`。
4. 确认产测工具仍由 THEM Verification 提供。

结果回填：通过 / 失败；实际现象；测试时间、版本、环境。

## 风险与待确认项

- 方案 B 要求六仓同一轮发布；任一仓未就绪则整轮不发布。
- Architecture 共享 GUIDE 中仍保留历史 `release-ota-package` 知识条目，属于只读快照，不是活动路由。
- 只读审查 Agent 复核了三仓归属；Workflow 残留 Git 引用已在本轮补齐。H-03 仍待用户验收。

## 用户测试反馈及 Spec 回流记录

尚无用户验收原话。V-10 与 H-03 保持开放。
