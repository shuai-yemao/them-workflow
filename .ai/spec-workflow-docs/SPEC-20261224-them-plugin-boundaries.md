# THEM 插件职责边界重划 Spec

## 快速审查摘要

| 项目 | 内容 |
|---|---|
| 目标 | 按产品阶段重划六个 THEM 插件职责，并按已确认清单调整 Skill 归属、删除 Delivery 的 DevOps OTA Skill，同步路由、索引和文档。 |
| 用户确认 | 2026-12-24 用户对 H-01 需求摘要回复「确定」：接受从 FAST 升级为标准模式；Spec 写入建议项目根 `/agent/repos/them-workflow`；边界访谈结论作为本需求基线。 |
| 范围 | Workflow 贯穿全程但不占阶段；Git 七件套迁到 Project Management；`embedded-project-scaffold` 与 `embedded-architecture-planner` 迁到 Architecture；删除 Delivery 五个 DevOps OTA/版本 Skill；其余未点名 Skill 保持现归属；同步更新注册、命令、路由、索引、README 和校验。 |
| 非目标 | 不改 `embedded-production-test-tool`；不把固件内 OTA 从 `service_ota` 挪走；本轮只定边界和 Spec，不直接改插件代码。 |
| 验收 | 六个插件的 README、技能清单、skill-map 与新归属一致；被迁 Skill 只在目标插件注册，源插件不再注册；被删 OTA Skill 不再出现在 Delivery 注册和路由中；Workflow 跨插件能力索引与 `embed-ai-tool` 路由同步；各仓 `npm test` 与 validate 通过。 |
| 风险 | 跨六仓公共 Skill 发现路径变化；已安装用户需升级插件并开新会话；过期能力索引、共享参考资料和跨插件命令入口若漏改会造成路由漂移。 |
| 待确认项 | H-02 方案审批尚未进行。产测工具目标能力保持现状，不阻塞本需求。 |
| Spec 状态 | `requirements-confirmed`；H-01 已确认。H-02 方案审批前不得施工。 |
| Spec 力度 | `full + versioned`：跨六个插件仓、公共 Skill 发现路径和已安装用户兼容。 |

> 本 Spec 只固定已确认需求和验收边界。方案、任务拆分和实施须等 H-02 放行。

## 元数据

| 字段 | 值 |
|---|---|
| request_id | `REQ-THEM-PLUGIN-BOUNDARIES-001` |
| Spec ID | `SPEC-20261224-them-plugin-boundaries` |
| Spec 版本 | v0.2（2026-12-24） |
| 规则版 | `2.1.1` |
| delivery_mode | `standard`（用户原请求 FAST，因跨仓与公共接口升级） |
| spec_rigor | `full` |
| spec_overlays | `[versioned]` |
| 审查状态 | H-01 已确认；四清单已生成；代码阶段阻塞，待 H-02 |
| 创建时间 | 2026-12-24 Asia/Shanghai |
| 项目路径与提交 | `/agent/repos/them-workflow` @ `9ded8b8324f428152af4bf1d7dfcb1480a67e218` / `develop` |
| 协同仓库提交 | Delivery `c563fa82ce3483995c0077b0cf53d366ee61267d`；PM `ae41ad1c3650277f063723cdaf8b742240a81a12`；Architecture `6ecf1e45f3721609a229fff1b3c72cf1ca5eff0d`；Hardware `c2d35a04871d6528eef7be636e392ec4af6abec9`；Verification `257bb9eaa67699569b5652075c97e9eec757a94b` |
| 输入 RCP | 本对话边界访谈与 H-01 摘要；无独立 RCP 文件 |
| 已读工程证据 | 六仓 `skill-map.json`、`plugin.json`、README/docs、Delivery `embed-ai-tool`、Workflow 跨插件能力索引 |
| 可信等级约定 | `confirmed` 为仓库文件可证；`user-confirmed` 为用户明确决定；`inferred` 为本 Spec 的默认实施约束；`unverified` 不得作为施工依据 |
| 参与审查 | Review Gate 直接完成；未调用专用审查 Agent |

## 0. 澄清回填记录

| 补证项 | 决策 | 可信等级 | 影响 |
|---|---|---|---|
| 边界主线 | 以产品阶段为主线 | `user-confirmed` | 六个插件按阶段分工 |
| Workflow 位置 | 贯穿立项到验证，不单独占阶段 | `user-confirmed` | Workflow 只做过程控制 |
| 两类需求 | Workflow 需求是对话中要修改或生成的内容；项目管理需求是产品性能和功能 | `user-confirmed` | PM 与 Workflow 不互相替代 |
| Hardware / Architecture | Hardware 管资料与方案；Architecture 管分层、接口和实现 | `user-confirmed` | 驱动事实与驱动实现分开 |
| Delivery / Verification | Delivery 负责编出来、烧进去、跑起来；Verification 负责验收证据 | `user-confirmed` | 链接与内存、调试与缺陷按此分开 |
| Git 七件套 | 全部迁到 Project Management，Skill ID 不变 | `user-confirmed` | Delivery 不再注册 Git Skill |
| DevOps OTA | 删除 Delivery 五个 release Skill，不迁到其他插件 | `user-confirmed` | 固件内 OTA 仍由 `service_ota` 负责 |
| 最小工程 | builder 留 PM；scaffold 迁 Architecture；vendor-minimal-firmware 留 Architecture | `user-confirmed` | 产品仓库与固件工程分开 |
| 架构规划 | `embedded-architecture-planner` 迁到 Architecture | `user-confirmed` | PM 不再承担固件架构方案 |
| 测试文档 | `embedded-test-documentation` 留在 Verification | `user-confirmed` | PM 只做索引和适用性 |
| 编码规范 / 静态分析 | coding-standard 留 PM；static-analysis 留 Verification | `user-confirmed` | 规范与工具检查分开 |
| 调试 / 缺陷 | debug-triage 与 debug-evidence-diagnosis 留 Delivery；bug-hunter 留 Verification | `user-confirmed` | 现场诊断与代码审查分开 |
| 驱动手册 / 实现 | chip-driver-manual 留 Hardware；impl_bsp / impl_mcu 留 Architecture | `user-confirmed` | 事实提取与代码落地分开 |
| 产测工具 | 先保存现状 | `user-confirmed` | 本需求不改该 Skill |
| 其余 Skill | 未点名项保持现归属 | `user-confirmed` | 只更新受影响路由和文档 |
| 交付模式 | 接受从 FAST 升级为标准模式 | `user-confirmed` | 生成标准 Spec |
| Spec 落点 | 接受建议项目根 `/agent/repos/them-workflow` | `user-confirmed` | 本文写入该仓 `.ai/spec-workflow-docs/` |

质疑结论：边界、迁移、删除、保留和暂缓项均已由用户逐项确认。产测工具目标能力仍暂缓，但不阻塞本边界重划。

### H-01 同版回读

| 项 | 内容 |
|---|---|
| 确认对象 | H-01 需求摘要：目标、范围、非目标、验收，以及标准模式与项目根两点 |
| 用户原话 | 「确定」 |
| 确认时间 | 2026-12-24 Asia/Shanghai |
| 回读结果 | `pass`。本文摘要、范围、非目标和验收与确认稿一致；专业提示词只复述确认稿，未新增需求。 |
| 未覆盖决定 | H-02 方案审批、实施授权、发布授权均未发生。 |

## 1. 工程现状表

```text
request_id: REQ-THEM-PLUGIN-BOUNDARIES-001
项目路径与提交: /agent/repos/them-workflow @ 9ded8b8324f428152af4bf1d7dfcb1480a67e218
审查状态: H-01 已确认；代码阶段阻塞
输入 RCP: 本对话边界访谈与 H-01 摘要
已读工程证据: 六仓 skill-map.json / plugin.json / docs / 能力索引
可信等级约定: confirmed / user-confirmed / inferred / unverified
```

| ID | 已知事实 | 证据 | 可信等级 | 影响范围 | 待确认项或补证动作 |
|---|---|---|---|---|---|
| F-01 | Delivery 当前注册 47 个 Skill，含 Git 七件套和五个 release Skill | `/agent/repos/them-delivery/skill-map.json`；`docs/skills.md` 写明共 47 个注册入口 | `confirmed` | Delivery 注册、README、docs/skills.md | 无 |
| F-02 | Project Management 当前注册 16 个 Skill，含 `embedded-project-scaffold` 与 `embedded-architecture-planner`，不含 Git Skill | `/agent/repos/them-project-management/skill-map.json` | `confirmed` | PM 注册与命令 | 无 |
| F-03 | Architecture 当前注册 32 个 Skill，含 `service_ota`、`vendor-minimal-firmware`、`impl_bsp`、`impl_mcu` | `/agent/repos/them-architecture/skill-map.json` | `confirmed` | Architecture 注册 | 无 |
| F-04 | Hardware 当前注册 6 个 Skill；Verification 当前注册 6 个 Skill；Workflow 当前注册 8 个 Skill | 对应 `skill-map.json` | `confirmed` | 保留归属核对 | 无 |
| F-05 | Workflow 跨插件能力索引仍把 Git 和 release Skill 记在 `them-delivery`，把 scaffold 与 planner 记在 `them-project-management` | `/agent/repos/them-workflow/skills/workflow-integration-plan/references/cross-plugin-capability-index.md` | `confirmed` | Workflow 路由与发现 | 实施时刷新索引版本 |
| F-06 | 能力索引记录版本仍为 `1.0.0`，核对日期 `2026-12-04`；当前插件版本为 Workflow `2.3.3`，其余五仓 `1.2.0` | 同上；各仓 `plugin.json` | `confirmed` | 索引可信度 | 实施时按现版本重核 |
| F-07 | 能力索引仍列出 PM 的 `workflow-document-context`，当前 PM skill-map 无此 ID；索引还缺少 `embedded-test-documentation` 以及 PM 的 `embedded-project-governance`、`embedded-project-plan`、`embedded-software-requirements`、`embedded-user-manual`；来源表仍含已不在六插件范围内的 `them-observability` | 同上；PM / Verification `skill-map.json` | `confirmed` | 索引过期项 | 实施时按现注册刷新，不恢复已退役 Skill |
| F-08 | `embed-ai-tool` 仍把 Git 与 OTA 请求路由到 Delivery 的 `git-*` / `release-*` | `/agent/repos/them-delivery/skills/embed-ai-tool/SKILL.md` | `confirmed` | Delivery 模糊指令路由 | 实施时改路由 |
| F-09 | Delivery 的 `embedded-build-flash-debug`、`flash-batch` 以及 Git Skill 交接说明仍指向 release Skill | 对应 `SKILL.md` 与 `references/git-embedded-handoff.md` | `confirmed` | Delivery 内部交接 | 实施时删除或改写这些入口 |
| F-10 | PM 现有命令含 `use-pm-embedded-project-scaffold`，无 architecture-planner 专用命令；README 仍把 scaffold 列为 PM 入口 | `/agent/repos/them-project-management/commands/`；PM `README.md` | `confirmed` | 命令入口 | 实施时随 Skill 迁移调整 |
| F-11 | `embedded-minimal-project-builder` 正文负责产品级仓库，技能清单仍写成“规划最小固件工程” | PM `skills/embedded-minimal-project-builder/SKILL.md`；`docs/skills.md` | `confirmed` | PM 文档一致性 | 实施时修正清单表述 |
| F-12 | Architecture README 与 `docs/migration.md` 仍把 planner / scaffold 记在 Project Management | `/agent/repos/them-architecture/README.md`；`docs/migration.md` | `confirmed` | Architecture 对外说明 | 实施时改为本插件入口 |
| F-13 | Architecture 与 Workflow 的共享参考资料仍引用 `release-ota-package` / `release-ota-update` | 两仓 `references/shared/skills/tools/tools-release/` 及若干 GUIDE | `confirmed` | 共享知识投影 | 实施时清理活动引用，避免指向已删 Skill |
| F-14 | PM 多个 Skill 仍把 scaffold / planner 当作本插件能力调用 | PM `embedded-project-workflow`、`embedded-minimal-project-builder`、`embedded-software-requirements` 等 | `confirmed` | 跨插件交接 | 实施时改为指向 Architecture |
| F-15 | `embedded-production-test-tool` 当前只生成通用 PySide6 桌面脚手架 | Verification `skills/embedded-production-test-tool/SKILL.md` | `confirmed` | Verification | 本需求保持现状 |
| F-16 | Delivery `plugin.json` 描述仍写“调试与发布闭环”；README 仍写“可单独使用 Git 和 OTA 检查” | `/agent/repos/them-delivery/plugin.json`；`/agent/repos/them-delivery/README.md` | `confirmed` | Delivery 对外描述 | 实施时与删除 OTA、迁出 Git 后的职责对齐 |
| F-17 | 用户确认边界、迁移、删除、保留和暂缓项 | 本对话 2026-12-24 访谈与 H-01「确定」 | `user-confirmed` | 全部六仓 | 无 |
| F-18 | 当前 Cloud Agent 已安装六插件，解析提交等于各仓 `main` | 插件缓存清单与各仓 HEAD | `confirmed` | 安装与发布 | 发布后需新会话才能加载新版本 |

## 2. 文件施工清单

本阶段只批准 Spec 文档。下列施工项在 H-02 前全部为 `blocked`。CubeMX 生成边界对本需求不适用，一律记为否。

```text
request_id: REQ-THEM-PLUGIN-BOUNDARIES-001
项目路径与提交: /agent/repos/them-workflow @ 9ded8b8324f428152af4bf1d7dfcb1480a67e218
审查状态: 施工项阻塞，待 H-02
输入 RCP: 本对话边界访谈与 H-01 摘要
已读工程证据: 见第 1 章
可信等级约定: confirmed / user-confirmed / inferred / unverified
```

| ID | 动作 | 文件或目录 | 所属层 | 施工内容与理由 | CubeMX 可能覆盖项 | 前置事实 | 责任 | 状态 |
|---|---|---|---|---|---|---|---|---|
| W-01 | 新增 | `/agent/repos/them-workflow/.ai/spec-workflow-docs/SPEC-20261224-them-plugin-boundaries.md` | Workflow 文档 | 固化已确认边界与验收 | 否 | F-17 | workflow-review-gate | `done` |
| W-02 | 修改 | Delivery `skills/git-*` 及注册、文档、测试 | Delivery | 迁出 Git 七件套 | 否 | F-01, F-17 | 待 Plan 分配 | `blocked` |
| W-03 | 新增 | PM 接收 Git 七件套及注册、文档、测试 | Project Management | 承接仓库协作 Skill | 否 | F-02, F-17 | 待 Plan 分配 | `blocked` |
| W-04 | 删除 | Delivery 五个 `release-*` Skill 及注册、文档、测试 | Delivery | 删除 DevOps OTA/版本能力 | 否 | F-01, F-09, F-17 | 待 Plan 分配 | `blocked` |
| W-05 | 修改 | PM 迁出 scaffold / planner；Architecture 接收 | PM / Architecture | 固件脚手架与架构规划改归 Architecture | 否 | F-02, F-03, F-10, F-12, F-14 | 待 Plan 分配 | `blocked` |
| W-06 | 修改 | Delivery `embed-ai-tool`、README、docs、skill-map、命令、plugin 描述 | Delivery | Git 改指向 PM；删除 OTA 路由 | 否 | F-08, F-09, F-16 | 待 Plan 分配 | `blocked` |
| W-07 | 修改 | Workflow 跨插件能力索引及相关共享引用 | Workflow | 同步新归属，清理过期索引项和已删 OTA 引用 | 否 | F-05, F-06, F-07, F-13 | 待 Plan 分配 | `blocked` |
| W-08 | 修改 | 各仓 README、docs/skills.md、迁移说明、测试夹具、共享 GUIDE | 六仓按影响 | 保持对外清单与注册一致 | 否 | F-01..F-16 | 待 Plan 分配 | `blocked` |
| W-09 | 不建议动 | `embedded-production-test-tool` 及其注册 | Verification | 用户要求保持现状 | 否 | F-15, F-17 | none | `ready` |
| W-10 | 不建议动 | Hardware 现有 6 个 Skill；Verification 其余保留 Skill；Architecture 现有分层 Skill | 对应插件 | 用户确认保持现归属 | 否 | F-04, F-17 | none | `ready` |

## 3. 代码生成约束清单

```text
request_id: REQ-THEM-PLUGIN-BOUNDARIES-001
项目路径与提交: /agent/repos/them-workflow @ 9ded8b8324f428152af4bf1d7dfcb1480a67e218
审查状态: 约束已确认；实施阻塞待 H-02
输入 RCP: 本对话边界访谈与 H-01 摘要
已读工程证据: 见第 1 章
可信等级约定: confirmed / user-confirmed / inferred / unverified
```

| ID | 约束类别 | 已确认约束 | 证据 | 禁止事项 | 未决项 | 状态 |
|---|---|---|---|---|---|---|
| G-01 | 阶段边界 | 按产品阶段划分插件职责 | F-17 | 不得再按历史 DevOps 来源决定归属 | 无 | `ready` |
| G-02 | Skill ID | 迁移时保持现有 Skill ID | F-17 | 不得借迁移改名，除非另开需求 | 无 | `ready` |
| G-03 | 删除范围 | 只删除已确认的五个 Delivery release Skill | F-17 | 不得删除 `service_ota`、linker Skill 或 `git-tags` | 无 | `ready` |
| G-04 | 暂缓项 | `embedded-production-test-tool` 保持现状 | F-15, F-17 | 不得删除、改造或改归属 | 目标能力以后另开需求 | `ready` |
| G-05 | 跨仓一致 | 注册、命令、README、技能清单、索引、路由和共享引用必须同时更新 | F-05, F-08, F-13, F-14 | 不得只改一仓造成发现入口漂移 | 无 | `ready` |
| G-06 | 兼容 | 已安装用户通过插件升级获得新归属；旧入口需在迁移说明中给出新位置 | F-18 | 不得假装旧 Delivery Git/OTA 入口仍然有效 | 迁移说明文案待 Plan | `ready` |
| G-07 | 过程门禁 | H-02 前不改插件实现 | 本 Spec 状态 | 不得先改代码再补 Spec | 无 | `ready` |
| G-08 | 验证 | 各仓执行既有 `npm test` 与 validate 脚本 | 各仓 `package.json` | 不得把未跑检查写成通过 | 发布流程另走各仓 release 文档 | `ready` |
| G-09 | 文档表述 | builder 清单改为产品仓库职责 | F-11 | 不得继续把 builder 写成最小固件工程规划 | 无 | `ready` |
| G-10 | 分层 | 本需求改的是插件 Skill 归属，不改固件 App/Service/Platform/Impl/Vendor 运行时分层 | F-17 | 不得把插件搬家写成固件架构重写 | 无 | `ready` |
| G-11 | 接口依赖 | 跨插件调用只通过目标插件的公开 Skill ID 和文档入口 | F-14 | 不得让 PM 继续把已迁出 Skill 当作本仓路径 | 无 | `ready` |
| G-12 | 生成边界 | 本需求不涉及 CubeMX、ISR、DMA 或 RTOS 资源 | F-17 | 不得借本需求改固件生成文件 | 无 | `ready` |

### SOLID 适用性

| 原则 | 结果 | 本需求约束 | 证据要求 |
|---|---|---|---|
| SRP | 适用 | 每个插件只承担一个产品阶段职责；Git 归 PM，固件脚手架和架构规划归 Architecture，构建烧录调试归 Delivery | 实施后 skill-map 与 README 职责一致 |
| OCP | 适用 | 通过注册表、命令和索引扩展发现入口，保持 Skill ID 稳定 | 迁移前后 Skill ID 对照 |
| LSP | 适用 | 迁入 Skill 继续履行原契约，不借搬家改变输入输出语义 | 抽查迁入 Skill 的 SKILL.md 与测试 |
| ISP | 适用 | 调用方只依赖目标插件公开入口，不被迫加载已删除或已迁出的 Skill | 路由、命令和索引检查 |
| DIP | 适用 | Workflow 与其他插件依赖规范插件 ID 和公开 Skill，不依赖旧 Delivery 路径 | 能力索引与跨插件引用检查 |

`solid_status` 在本 Spec 阶段记为约束已记录；代码施工前须由 Plan/Task 映射检查点。固件五层依赖方向对本需求为 `not_applicable`，理由见 G-10。

## 4. 验收测试清单

```text
request_id: REQ-THEM-PLUGIN-BOUNDARIES-001
项目路径与提交: /agent/repos/them-workflow @ 9ded8b8324f428152af4bf1d7dfcb1480a67e218
审查状态: Spec 静态回读通过；实施验收未跑
输入 RCP: 本对话边界访谈与 H-01 摘要
已读工程证据: 见第 1 章
可信等级约定: confirmed / user-confirmed / inferred / unverified
```

| ID | 证据等级 | 验收项 | 命令/条件 | 预期结果 | 责任 | 当前状态 | 产物或阻塞项 |
|---|---|---|---|---|---|---|---|
| V-01 | 静态 | Spec 落盘且含摘要、四清单和 H-01 记录 | 读取本文 | 路径、版本、确认项与访谈及 H-01 摘要一致 | review-gate | `pass` | 本文 |
| V-02 | 静态 | Delivery 不再注册 Git 七件套和五个 release Skill | 检查 Delivery `skill-map.json`、`docs/skills.md` | 12 个 ID 均不在 Delivery 注册中；注册数变为 35 | 待 Plan | `not-run` | 待 H-02 |
| V-03 | 静态 | PM 注册 Git 七件套，且不再注册 scaffold / planner | 检查 PM `skill-map.json` | 7 个 Git ID 在 PM；2 个迁出 ID 不在 PM；注册数变为 21 | 待 Plan | `not-run` | 待 H-02 |
| V-04 | 静态 | Architecture 注册 scaffold 与 planner，并保留 `service_ota`、`vendor-minimal-firmware` | 检查 Architecture `skill-map.json` | 新 ID 存在，OTA 服务与最小固件仍在；注册数变为 34 | 待 Plan | `not-run` | 待 H-02 |
| V-05 | 静态 | `embed-ai-tool` 及其他 Delivery 交接不再把 Git 路由到 Delivery，也不再路由已删 OTA Skill | 检查 Delivery `embed-ai-tool`、`embedded-build-flash-debug`、`flash-batch`、Git handoff | Git 指向 PM；OTA 流程入口不再列出已删 Skill | 待 Plan | `not-run` | 待 H-02 |
| V-06 | 静态 | Workflow 能力索引与现归属、现版本一致 | 检查 `cross-plugin-capability-index.md` | Git 属 PM；scaffold/planner 属 Architecture；无已删 OTA；无过期 `workflow-document-context` 活动项；补齐当前已注册 Skill | 待 Plan | `not-run` | 待 H-02 |
| V-07 | 主机 | 受影响仓库测试与校验通过 | 各仓 `npm test`、`npm run validate`、`npm run validate:manifests`、`npm run validate:links` | 退出码 0 | 待 Plan | `not-run` | 待 H-02 |
| V-08 | 静态 | 未点名 Skill 与产测工具保持原归属 | 对比实施前后 skill-map | 除确认变更外无额外搬家或删除 | 待 Plan | `not-run` | 待 H-02 |
| V-09 | 静态 | 迁移说明和跨插件引用给出旧入口新位置 | 检查受影响仓 `docs/migration.md`、README、共享 GUIDE、PM 调用方 | Git、scaffold、planner、已删 OTA 均有去向或明确删除说明 | 待 Plan | `not-run` | 待 H-02 |

静态检查不能代替发布后的新会话加载验证。插件发布与 Cloud Agent 重新安装不在本 Spec 自动完成范围内。

## 5. 需求正文

### 5.1 目标

1. 六个插件按产品阶段分工，Workflow 作为贯穿过程控制。
2. 把放错阶段的 Skill 迁到对应插件，或按确认结果删除。
3. 让注册、命令、文档、索引和模糊路由与新归属一致。

### 5.2 非目标

1. 不改造 `embedded-production-test-tool`。
2. 不删除或迁移 `service_ota`。
3. 不重写未点名 Skill 的内部实现。
4. 不在本 Spec 阶段发布插件或刷新 Cloud Agent 安装缓存。

### 5.3 专业提示词

按产品阶段重划 THEM 六个插件的职责边界，并只按已确认清单调整 Skill 归属。Workflow 贯穿立项到验证，处理对话中要修改或生成的内容，不单独占阶段。Project Management 负责产品性能、功能、项目文档和仓库协作。Hardware 负责芯片资料、原理图、引脚、电平和硬件方案。Architecture 负责把硬件依据落到固件分层、接口和代码实现。Delivery 负责构建、链接、烧录、调试和运行观测。Verification 负责测试、静态检查、缺陷、内存和验收文档。将 Git 七件套迁到 Project Management 且保持 Skill ID。将 `embedded-project-scaffold` 和 `embedded-architecture-planner` 迁到 Architecture。删除 Delivery 的 `release-ota-package`、`release-ota-architecture`、`release-ota-deployment`、`release-ota-recovery`、`release-version-management`。保持 `embedded-production-test-tool` 现状。其余未点名 Skill 保持现归属。同步更新 skill-map、命令、README、技能清单、Workflow 跨插件能力索引和 `embed-ai-tool` 路由。H-02 前不改插件实现。

### 5.4 目标归属

| 阶段 | 插件 | 本需求后的职责 |
|---|---|---|
| 立项与项目管理 | Project Management | 产品需求文档、项目组织、编码规范、Git 仓库协作 |
| 硬件 | Hardware | 芯片资料、原理图、引脚、硬件方案、驱动开发事实 |
| 软件架构 | Architecture | 分层设计、架构规划、最小固件工程、驱动与 MCU 实现、固件内 OTA |
| 交付 | Delivery | 构建、链接、烧录、调试、运行观测 |
| 验证 | Verification | 单测、静态分析、缺陷审查、内存分析、系统测试文档；产测工具保持现状 |
| 过程控制 | Workflow | 对话工作请求的澄清、审查、计划、执行、终审和验收反馈 |

### 5.5 必须发生的归属变化

1. Delivery → Project Management：`git-repository-audit`、`git-branch-worktree`、`git-change-commit`、`git-integration`、`git-remote-sync`、`git-tags`、`git-recovery`。
2. Project Management → Architecture：`embedded-project-scaffold`、`embedded-architecture-planner`。
3. 从 Delivery 删除：`release-ota-package`、`release-ota-architecture`、`release-ota-deployment`、`release-ota-recovery`、`release-version-management`。

实施后预期注册数：Delivery 35，Project Management 21，Architecture 34，Hardware 6，Verification 6，Workflow 8。

### 5.6 必须保持的归属

1. Delivery：三个 linker Skill，以及构建、烧录、调试、观测 Skill。
2. Verification：`memory-analysis`、`embedded-test-documentation`、`static-analysis`、`embedded-bug-hunter`、`embedded-unit-test-generator`、`embedded-production-test-tool`。
3. Hardware：全部现有 6 个 Skill。
4. Architecture：现有 32 个 Skill，包括 `service_ota` 与 `vendor-minimal-firmware`。
5. Project Management：除迁出的 scaffold / planner 外，其余现有 Skill，并接收 Git 七件套。
6. Workflow：现有 8 个过程 Skill。

## 6. 审查结论

| 分类 | 内容 |
|---|---|
| 可采用 | 访谈确认的阶段边界、迁移清单、删除清单、保留清单和暂缓项 |
| 需修订 | 实施时必须同步过期能力索引、`embed-ai-tool` 与其他 Delivery 交接、builder 清单表述、Architecture/PM 交叉引用、共享 OTA 参考资料和迁移说明 |
| 阻塞风险 | H-02 未批准；跨仓施工顺序未定；发布与 Cloud Agent 重装未纳入本 Spec 自动范围 |
| 代码阶段判定 | `阻塞`。H-01 已确认，Spec 已生成；H-02 前不得进入 Plan 施工或改插件代码 |

### 版本差异与动作核验

| 项目键及对象版本 | 来源与目标摘要 | 变化种类及受影响 ID、下游 | 保留项与回审入口 | 主体、动作、允许路径 | 用户原话、有效期及撤销 | 资格缺口与独立复核 | 操作权及停点 |
|---|---|---|---|---|---|---|---|
| `REQ-THEM-PLUGIN-BOUNDARIES-001` / Spec v0.1 | H-01 摘要与本文一致 | 首次生成 Spec；无需求变更 | 访谈确认项全部保留 | 仅允许写入本 Spec 文档 | 「确定」；H-01 有效；未撤销 | H-02 未批准；无实施授权 | 未授权改插件代码 |
| `REQ-THEM-PLUGIN-BOUNDARIES-001` / Spec v0.2 | 需求正文未变 | 文档基线改为 `develop`；PR 目标从 `main` 改为开发分支 | H-01 确认项全部保留 | 仅允许更新本 Spec 文档基线记录 | 无新需求回复 | H-02 仍未批准 | 未授权改插件代码 |

## 7. 下游交接

- 下一闸门：H-02 方案审批。
- 放行后交给 `workflow-integration-plan`，再拆 Task。
- 未验证项：V-02 至 V-09。
- 回传规则：若产测工具目标能力、删除范围或项目根变化，先回 Router 更新需求，再修订本 Spec。
- 版本记录：本需求跨六仓，实施时记录各仓分支、提交、负责人和交接物。
