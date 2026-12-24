# THEM 插件职责边界重划实施计划

> 本文是 Spec 放行后的实施路线，等待 H-02 方案审批。未获批准前不拆 Task、不改插件代码。

## 1. 元数据与状态

| 字段 | 内容 |
|---|---|
| request_id | `REQ-THEM-PLUGIN-BOUNDARIES-001` |
| 生成时间 | `2026-12-24T15:56:00+08:00` |
| 计划版本 | `v0.2` |
| 计划状态 | `approved` |
| 项目路径 | `/agent/repos/them-workflow` |
| 正式 Plan 路径 | `/agent/repos/them-workflow/.ai/spec-workflow-docs/PLAN-20261224-them-plugin-boundaries.md` |
| 分支/提交 | `cursor/them-plugin-boundaries-spec-4c51` @ `dbbd534535113e71970419534d4a1843a42ada16`；基线 `develop` @ `9ded8b8324f428152af4bf1d7dfcb1480a67e218` |
| 输入 Spec | `/agent/repos/them-workflow/.ai/spec-workflow-docs/SPEC-20261224-them-plugin-boundaries.md` v0.2 |
| 输入 Review-Package | 同一 Spec 的第 1–4 章审计清单 |
| Spec 力度 | `full` |
| 风险叠加门禁 | `versioned` |
| 用户初始方案 | `none`（用户只确认了边界结论，未给实施路线） |
| 优化后方案 | 六仓同一轮发布的集中迁移，Skill ID 不变（用户选定方案 B） |
| 备选方案 | `A/B`（发布顺序存在真实取舍，见 §4；用户选 B） |
| 方案确认人 | 用户（2026-12-24 16:00 +08:00） |
| 用户审查状态 | `approved` |
| 方案审查结论 | `通过`；H-02 已批准，同时批准进入 Task 拆分与实施 |
| 时限目标 | `large: 40 min; wall clock` |
| 计时开始 | `2026-12-24T15:54+08:00` |
| 最迟交付 | `2026-12-24T16:34+08:00`（不含 H-02 等待与插件发布） |

## 2. 一句话说明

- 要解决的问题：六个 THEM 插件里有 Skill 放错了产品阶段，Git 归在交付、固件脚手架和架构规划归在项目管理，Delivery 还留着和固件内 OTA 重复的 DevOps OTA 能力。
- 计划做什么：把 Git 七件套迁到 Project Management，把 `embedded-project-scaffold` 和 `embedded-architecture-planner` 迁到 Architecture，从 Delivery 删掉五个 DevOps OTA/版本 Skill，并同步注册、校验、测试、命令、文档、迁移表、Workflow 能力索引和模糊路由。
- 明确不做什么：不动 `embedded-production-test-tool`，不把固件内 OTA 从 `service_ota` 挪走，不改未点名 Skill 的内部实现，不在本计划内执行插件发布。
- 预期结果：每个插件只承担自己产品阶段的职责；被迁 Skill 只在目标插件注册且 ID 不变；被删 OTA 入口在注册和路由中消失；六仓测试与校验全绿。

## 3. 输入依据与工程事实

| ID | 事实或约束 | 证据（文件/配置/命令） | 可信等级 | 对计划的影响 |
|---|---|---|---|---|
| E-01 | Spec 已确认迁移、删除、保留和暂缓清单 | `SPEC-20261224-them-plugin-boundaries.md` §5.5、§5.6 | `user-confirmed` | 施工范围只能取自该清单 |
| E-02 | Delivery `scripts/validate.js` 硬编码 `skills.length !== 47` | `them-delivery/scripts/validate.js:13` | `confirmed` | 删除与迁出后必须同步改成 35，否则校验必失败 |
| E-03 | Delivery 三个测试文件硬编码 Git 与 release Skill ID 和 47 的计数 | `tests/devops-plugin.test.js:18,20,41,45`；`tests/devops-skills.test.js:7`；`tests/tools-git-contract.test.js:9,23,30` | `confirmed` | Git 合同测试需随 Skill 迁到 PM，release 断言需删除 |
| E-04 | Architecture `scripts/validate.js` 硬编码 32，三个测试同样断言 32 | `them-architecture/scripts/validate.js:14`；`tests/architecture-plugin.test.js:17`；`tests/architecture-projection.test.js:11`；`tests/architecture-skills.test.js:19` | `confirmed` | 接收两个 Skill 后必须同步改成 34 |
| E-05 | Architecture `tests/architecture-links.test.js` 断言投影清单 88 个文件 | `tests/architecture-links.test.js:19` | `confirmed` | 迁入 Skill 会改变投影文件数，需按实际值更新 |
| E-06 | PM 校验按 `expectedIds` 比对注册顺序，测试硬编码 16 和完整 ID 列表 | `them-project-management/scripts/validate.js:49`；`tests/project-management-plugin.test.js:28`；`tests/project-management-catalog.test.js:5` | `confirmed` | PM 侧新增 Git、移出两项后要同步 ID 列表和计数 21 |
| E-07 | 三仓各有 `skill-map.json`、`docs/skills.md`、`docs/migration.md`、`README.md`、`commands/` 等对外入口 | 各仓对应文件 | `confirmed` | 注册改动必须同步到这些对外清单 |
| E-08 | Delivery `docs/skills.md` 首行写“共 47 个注册入口” | `them-delivery/docs/skills.md:3` | `confirmed` | 清单计数需同步 |
| E-09 | PM 命令目录含 `use-pm-embedded-project-scaffold.md`，Architecture 命令目录只有两条 | `them-project-management/commands/`；`them-architecture/commands/` | `confirmed` | scaffold 命令入口需随 Skill 迁移 |
| E-10 | `embed-ai-tool` 把 Git 与 OTA 请求路由到 Delivery | `them-delivery/skills/embed-ai-tool/SKILL.md:311` | `confirmed` | 必须改路由，否则模糊指令指向不存在的 Skill |
| E-11 | Delivery `embedded-build-flash-debug`、`flash-batch`、Git handoff 仍引用 release Skill | 对应 `SKILL.md` 与 `references/git-embedded-handoff.md` | `confirmed` | 删除 OTA 时需一并清理交接引用 |
| E-12 | Workflow 能力索引停留在 2026-12-04 与版本 `1.0.0`，含已退役 `workflow-document-context` 和 `them-observability`，缺 PM 四项与 `embedded-test-documentation` | `skills/workflow-integration-plan/references/cross-plugin-capability-index.md` | `confirmed` | 索引需按现注册整体刷新，不只改迁移项 |
| E-13 | Architecture 既有迁移先例：已把 planner/scaffold 等迁给 PM、把芯片类迁给 Hardware，并在 `docs/migration.md` 留去向表 | `them-architecture/docs/migration.md` | `confirmed` | 本次沿用同一迁移登记格式，降低用户理解成本 |
| E-14 | 五个插件仓当前工作区干净，版本 `1.2.0`；Workflow `2.3.3` | `git status --porcelain`；各仓 `plugin.json` | `confirmed` | 可按仓独立开分支，互不干扰 |
| E-15 | 各仓 CI 只在 PR 合入 `main` 时跑发布校验，普通改动走 `develop` | `them-workflow/.github/workflows/ci.yml:23-29`；PR #7 实测 | `confirmed` | 六仓 PR 一律以 `develop` 为目标分支 |

## 4. 用户方案与备选取舍

| 用户目标、做法与约束 | AI 保留点、补充或修改 | 通俗解释及证据 | 收益、代价和风险 | 实验 ID 与待确认项 |
|---|---|---|---|---|
| 按产品阶段重划职责，Git 归项目管理，固件脚手架与架构规划归架构，删除 DevOps OTA | 全部保留，不改范围 | 这是已确认的边界结论，计划只负责落地 | 边界清晰；代价是六仓都要改 | V-01..V-09 |
| Skill ID 不变 | 保留，并补充“目录名、ID、命令名三者一起保持” | ID 不变用户的旧叫法仍可用，只是改由另一个插件响应 | 迁移成本低；风险是两个插件短期同时注册同一 ID | V-02、V-03 |
| 其余 Skill 保持现归属 | 保留，并补充“索引整体刷新时也不得顺手改归属” | 索引已过期，刷新时容易误改，需显式约束 | 避免索引刷新夹带范围扩张 | V-06、V-08 |
| 未给发布顺序 | 补充：按“接收端先、源端后”的顺序发布 | 先让新家能用，再拆旧家，用户中途不会失去 Git 能力 | 代价是存在一个两边都能响应的窗口 | 见下方方案 A/B |

存在一个真实取舍：跨仓迁移的**发布顺序**。它改变用户在升级过程中的可用性和重复响应风险，因此列出备选。

### 方案 A：接收端先发布，源端后发布（推荐）

- 适用场景：用户会按自己的节奏逐个升级插件，不保证六个插件同时更新。
- 做什么：先发布 PM（收 Git）和 Architecture（收 scaffold/planner），确认市场可见后，再发布 Delivery（删 Git 与 OTA）和 Workflow（刷新索引）。
- 主要改动：六仓的 `skill-map.json`、校验脚本、测试、`commands/`、`docs/`、`README.md`，以及 Workflow 能力索引与 Delivery 路由。
- 优点：任何时刻 Git 和 scaffold/planner 至少有一个插件能响应，用户不会出现“技能消失”。
- 缺点：PM/Architecture 已发布而 Delivery 未发布的窗口内，同一 Skill ID 在两个插件同时注册。
- 成本：四次发布，分两批核对。
- 风险：窗口期宿主可能对同名 Skill 做任意选择；两边内容此时一致，影响限于来源显示。
- 验收方式：静态检查注册与路由；两批发布后各做一次新会话加载核对。
- 回滚方式：按仓回滚。源端尚未发布时，回滚接收端即恢复原状。

### 方案 B：六仓同一轮发布

- 适用场景：能确保六个插件在同一时间窗口内全部升级。
- 做什么：六仓同时合入并发布，不留中间状态。
- 主要改动：与方案 A 相同。
- 优点：没有重复注册窗口，归属始终唯一。
- 缺点：只要 Delivery 先于 PM 被用户升级，Git 能力就会在该用户环境中短暂缺失。
- 成本：一次集中发布，但对发布时序和用户升级节奏的要求更高。
- 风险：发布次序失控时出现能力真空，且不易被立刻发现。
- 验收方式：同方案 A，但只有一次集中核对窗口。
- 回滚方式：需要同时回滚多个仓，回滚面更大。

### 方案对比

| 维度 | 方案 A | 方案 B | 结论依据 |
|---|---|---|---|
| 易理解程度 | 分两批，顺序直观 | 一次完成，但依赖时序假设 | E-13 既有迁移也是分仓进行 |
| 改动范围 | 相同 | 相同 | §7 文件清单一致 |
| 实现复杂度 | 略高，需要分批核对 | 较低 | 发布次数差异 |
| 运行时资源 | 不适用 | 不适用 | 纯文档与注册改动 |
| 架构风险 | 低，短期重复注册 | 中，可能出现能力真空 | E-14 插件各自独立发布 |
| 可验证性 | 两次加载核对，覆盖更细 | 一次核对 | V-02..V-06 |
| 回滚难度 | 低，按仓回滚 | 较高，需多仓同步回滚 | 各仓独立 release 流程 |
| 后续扩展性 | 可复用为标准迁移顺序 | 需每次重新协调时序 | E-13 |

倾向方案 A：它把“用户升级节奏不可控”这一现实当作前提，代价只是来源显示重复，而方案 B 的失败模式是能力缺失。最终由用户选择。

### 用户选择

```text
selected_option: B
decision_owner: user
decision_rationale: 用户在 H-02 选择六仓同一轮发布，不接受同一 Skill ID 在两个插件重复注册的窗口；由发布方控制六仓升级时序。
rejected_option: A
new_constraints: none
```

用户在同一次 H-02 中批准按本计划进入 Task 拆分与实施，因此 §8B 中 C-01..C-03 的 `wait-before-code` 门禁已由该批准关闭，不再逐项等待。

## 5. 选定方案概览

- 选定方案：方案 B（用户于 H-02 选定）。
- 选定原因：用户不接受同一 Skill ID 在两个插件同时注册的窗口，并由发布方统一控制六仓升级时序。
- 由此产生的约束：六仓必须在同一轮发布，任何一仓未就绪就整轮不发布；代码改动仍按"接收端先落地、源端后落地"的本地顺序施工，以便每一步都能独立通过校验。
- 与 `spec.md` 的一致性：只执行 Spec §5.5 的三组归属变化，保留 §5.6 的全部归属，非目标不触碰。
- 施工边界：六仓的注册、校验、测试、命令、文档、迁移表、能力索引与 `embed-ai-tool` 路由。
- 非目标：`embedded-production-test-tool`、`service_ota`、未点名 Skill 的内部实现、插件发布动作本身。
- 主要风险：计数型断言分散在校验脚本和测试中，漏改会直接让 CI 失败；能力索引整体刷新时可能夹带未确认的归属调整。

## 6. 分层、调用链与接口边界

```text
App → Service → Platform ← Impl → Vendor
```

- 固件五层对本需求为不适用：本计划改的是插件 Skill 归属与文档，不触碰任何固件运行时代码。
- 本需求的实际边界是插件层：`宿主 → 插件注册（skill-map / 清单）→ Skill 公开 ID → Skill 正文与 references`。
- 目标调用链：用户请求 → `embed-ai-tool` 或 Workflow 能力索引 → 目标插件的 Skill ID → 该 Skill 正文。
- 允许依赖：跨插件只允许通过公开 Skill ID 和文档入口引用。
- 禁止依赖：不得保留指向已删除 Skill 的活动引用，不得让 PM 继续按本仓路径调用已迁出的 scaffold/planner。
- 所有权与生命周期：每个 Skill ID 在同一时刻只应有一个权威注册仓；方案 A 承认一个有界的重复窗口，并以发布顺序收敛。

## 7. 文件施工顺序

| ID | 阶段 | 动作 | 文件或目录 | 所属层 | 施工内容与理由 | 责任 Skill | 前置条件 | 生成/覆盖边界 | 状态 |
|---|---|---|---|---|---|---|---|---|---|
| P-01 | 1 | 新增 | `them-project-management/skills/git-*/`（7 个目录） | 插件 Skill | 从 Delivery 整目录接收 Git 七件套，ID 与目录名不变 | `git-change-commit` | E-01, E-14 | 不改 Skill 正文语义 | `blocked` |
| P-02 | 1 | 修改 | `them-project-management/skill-map.json`、`scripts/validate.js` 期望 ID 列表 | 插件注册 | 注册 7 个新 ID，移除 scaffold/planner | `embedded-project-governance` | P-01 | 保持注册顺序与校验一致 | `blocked` |
| P-03 | 1 | 新增 | `them-project-management/tests/`（接收 Git 合同测试） | 测试 | 迁入 `tools-git-contract` 等价断言，计数改 21 | `embedded-unit-test-generator` | P-02 | 只迁移既有断言，不新增覆盖要求 | `blocked` |
| P-04 | 1 | 修改 | `them-project-management/docs/skills.md`、`docs/migration.md`、`README.md` | 文档 | 登记 Git 入口，标注 scaffold/planner 去向；顺带修正 builder 表述 | `embedded-project-governance` | P-02 | 不改未点名条目 | `blocked` |
| P-05 | 1 | 新增 | `them-architecture/skills/embedded-project-scaffold/`、`skills/embedded-architecture-planner/` | 插件 Skill | 整目录接收两个 Skill | `app-architecture` | E-01 | 不改 Skill 正文语义 | `blocked` |
| P-06 | 1 | 修改 | `them-architecture/skill-map.json`、`scripts/validate.js`（32→34）、`tests/architecture-*`、`tests/architecture-links.test.js` | 插件注册与测试 | 注册新 ID 并同步四处计数断言 | `embedded-unit-test-generator` | P-05, E-04, E-05 | 投影文件数按实际结果回填 | `blocked` |
| P-07 | 1 | 修改 | `them-architecture/docs/skills.md`、`docs/migration.md`、`README.md`、`commands/` | 文档与命令 | 登记两个新入口，移交 scaffold 命令 | `app-architecture` | P-06, E-09 | 迁移表沿用既有格式 | `blocked` |
| P-08 | 2 | 删除 | `them-delivery/skills/git-*/`（7 个目录） | 插件 Skill | 源端移除 Git 七件套 | `git-change-commit` | P-04 已发布可用 | 整目录删除 | `blocked` |
| P-09 | 2 | 删除 | `them-delivery/skills/release-ota-*/`、`skills/release-version-management/` | 插件 Skill | 删除五个 DevOps OTA/版本 Skill | `embed-ai-tool` | E-01 | 整目录删除，不迁出 | `blocked` |
| P-10 | 2 | 修改 | `them-delivery/skill-map.json`、`scripts/validate.js`（47→35）、`tests/devops-plugin.test.js`、`tests/devops-skills.test.js`、删除 `tests/tools-git-contract.test.js` | 插件注册与测试 | 同步注册与全部计数/ID 断言 | `embedded-unit-test-generator` | P-08, P-09, E-02, E-03 | 只删与本次范围相关的断言 | `blocked` |
| P-11 | 2 | 修改 | `them-delivery/skills/embed-ai-tool/SKILL.md`、`embedded-build-flash-debug/SKILL.md`、`flash-batch/SKILL.md` | 路由与交接 | Git 指向 PM，去掉已删 OTA 的分派与交接 | `embed-ai-tool` | P-10, E-10, E-11 | 不改其他分派规则 | `blocked` |
| P-12 | 2 | 修改 | `them-delivery/docs/skills.md`（47→35）、`docs/migration.md`、`README.md`、`plugin.json` 描述 | 文档与描述 | 对外清单与职责描述对齐删除与迁出结果 | `embedded-project-governance` | P-10, E-08 | 迁移表给出 Git 新位置与 OTA 删除说明 | `blocked` |
| P-13 | 3 | 修改 | `them-workflow/skills/workflow-integration-plan/references/cross-plugin-capability-index.md` | Workflow 索引 | 按六仓现注册整体刷新归属、版本与核对日期，清理已退役项 | `workflow-integration-plan` | P-04, P-07, P-12, E-12 | 只刷新事实，不调整归属结论 | `blocked` |
| P-14 | 3 | 修改 | 六仓受影响的共享 OTA 参考引用 | 文档 | 清理指向已删 Skill 的活动引用 | `workflow-final-review` | P-09 | 仅处理活动引用，不重写知识正文 | `blocked` |
| P-15 | 3 | 不修改 | `them-verification/skills/embedded-production-test-tool/`、`them-architecture/skills/service_ota/`、Hardware 全部 Skill | 插件 Skill | Spec 非目标，保持现状 | none | E-01 | 零改动 | `ready` |

施工顺序约束：阶段 1 的接收端必须先于阶段 2 的源端删除完成并通过校验；阶段 3 的索引刷新必须在前两阶段的注册事实落定后执行。方案 B 下这一本地顺序不变，变化的是发布环节：六仓同一轮发布，不存在"接收端已发布、源端未发布"的中间状态。

## 8. 阶段计划与交接

| 阶段 | 目标 | 输入 | 输出 | 完成条件 | 交接对象 |
|---|---|---|---|---|---|
| 1 | 接收端就位：PM 收 Git，Architecture 收 scaffold/planner | Spec v0.2、PM/Architecture 当前注册 | 两仓分支、注册、测试、文档更新 | 两仓 `npm test` 与全部 validate 通过 | `workflow-task-execution` |
| 2 | 源端收口：Delivery 删 Git 与 OTA 并改路由 | 阶段 1 结果 | Delivery 分支、注册、测试、路由、文档更新 | Delivery `npm test` 与全部 validate 通过 | `workflow-task-execution` |
| 3 | 索引与引用对齐 | 阶段 1、2 结果 | Workflow 索引刷新、残留引用清理 | Workflow `npm test` 与全部 validate 通过 | `workflow-final-review` |
| 4 | 最终 Verify 与终审 | 全部变更集、Spec v0.2 | 验收记录与终审结论 | V-01..V-09 全部有结论 | `workflow-acceptance-feedback` |

## 8A. 下游执行 Agent 与 Skill 基线

| 阶段 | 候选角色 | 实际实例及独立人 | 模式与专业依据 | 必需工具及实测证据 | 工程状态、入口及归属 | 风险与回退 | 独立验法 | 资格缺口及待批动作 |
|---|---|---|---|---|---|---|---|---|
| P-01..P-04 | 项目管理与测试工程师 | 待核 | 专业模式；主实现 `git-change-commit`（迁移内容）+ `embedded-unit-test-generator`（测试） | Node 22.24.0、npm 10.9.9 已实测；PM 仓 `npm test` 可运行 | PM 仓 `main` 干净，入口 `skill-map.json` 存在 | 局部，按仓 `git restore` 回退 | 独立复跑 PM 四项校验 | 未派发，实施待 H-02 |
| P-05..P-07 | 架构工程师 | 待核 | 专业模式；主实现 `app-architecture` | Architecture 仓 `npm test` 可运行 | Architecture 仓 `main` 干净 | 局部，按仓回退 | 独立复跑 Architecture 四项校验 | 未派发，实施待 H-02 |
| P-08..P-12 | 工具链与交付工程师 | 待核 | 专业模式；主实现 `embed-ai-tool`（路由）+ `embedded-unit-test-generator`（断言） | Delivery 仓 `npm test`、`validate:flash-algorithm` 可运行 | Delivery 仓 `main` 干净 | 局部，按仓回退 | 独立复跑 Delivery 五项校验 | 未派发，实施待 H-02 |
| P-13..P-14 | 流程与文档工程师 | 待核 | 专业模式；主实现 `workflow-integration-plan` | Workflow 仓四项校验已在本分支实测通过 | Workflow 仓当前分支 `cursor/them-plugin-boundaries-spec-4c51` | 局部，文档可单独回退 | 独立复跑 Workflow 四项校验 | 未派发，实施待 H-02 |

```json
{
  "wf21": 1,
  "candidateOnly": {"candidate":"writer-A","actor":null,"status":"pending"},
  "indexSource": "them-workflow/skills/workflow-integration-plan/references/cross-plugin-capability-index.md",
  "indexStaleness": "recorded 2026-12-04 at version 1.0.0; actual plugin versions are 1.2.0 and workflow 2.3.3",
  "invalidation": "re-verify every Skill path and plugin version before dispatch"
}
```

能力索引当前过期（E-12），因此上表的 Skill 选择以各仓实际文件为准，并在派发前逐项复核路径与版本；索引本身由 P-13 刷新。

## 8B. 本地里程碑提交点

| commit_id | 关联阶段/Task | 目标与实现功能 | 允许文件范围 | 触发条件 | 是否可能影响既有行为/接口 | 用户等待门禁 | 本地提交预授权 |
|---|---|---|---|---|---|---|---|
| C-01 | P-01..P-04 | PM 接收 Git 七件套并移出 scaffold/planner | `them-project-management/` 内 §7 所列路径 | 阶段 1 的 PM 部分通过校验 | 是（PM 新增能力、移出两项） | `wait-before-code` | 仅本地 commit |
| C-02 | P-05..P-07 | Architecture 接收 scaffold 与 planner | `them-architecture/` 内 §7 所列路径 | 阶段 1 的 Architecture 部分通过校验 | 是（新增能力入口） | `wait-before-code` | 仅本地 commit |
| C-03 | P-08..P-12 | Delivery 删除 Git 与 OTA 并改路由 | `them-delivery/` 内 §7 所列路径 | 阶段 2 通过校验 | 是（删除既有入口） | `wait-before-code` | 仅本地 commit |
| C-04 | P-13..P-14 | Workflow 索引刷新与残留引用清理 | `them-workflow/skills/workflow-integration-plan/references/`、受影响引用 | 阶段 3 通过校验 | 否（纯索引与文档对齐） | `not-required` | 仅本地 commit |

四个切片都改变既有行为或对外入口，因此 C-01..C-03 在施工前需完成用户等待门禁。本计划不预授权 push、merge、rebase、tag，也不预授权任何插件发布动作。

## 9. 资源、并发与生命周期约束

- 任务、优先级、栈和周期：不适用，纯文档与注册改动。
- 队列、通知、信号量和互斥量：不适用。
- ISR 允许/禁止调用：不适用。
- DMA 缓冲区、Cache、对齐和所有权：不适用。
- 静态分配、内存池或堆：不适用。
- 初始化、运行、错误恢复和释放顺序：按插件注册生命周期理解，接收端注册先生效、源端注销后生效，顺序由 §7 阶段约束保证。
- 超时、重试、降级和取消：单仓校验失败即停在该仓，不向下一阶段传播；已通过的仓保持原状。
- 并行边界：阶段 1 的 PM 与 Architecture 两条链互不写同一文件，可并行；阶段 2 必须等阶段 1 完成。

## 10. 代码生成约束

| ID | 约束类别 | 必须遵守 | 禁止事项 | 证据 | 状态 |
|---|---|---|---|---|---|
| G-01 | 范围 | 只执行 Spec §5.5 的三组归属变化 | 不得顺手调整未点名 Skill | Spec G-01、G-03 | `ready` |
| G-02 | 接口 | 迁移保持 Skill ID、目录名和命令名一致 | 不得借迁移改名 | Spec G-02 | `ready` |
| G-03 | 注册一致 | 注册、校验脚本、测试断言、文档计数必须同批更新 | 不得只改注册留下失败断言 | E-02..E-08 | `ready` |
| G-04 | 路由 | Git 路由改指 PM，已删 OTA 的分派与交接一并移除 | 不得保留指向不存在 Skill 的活动引用 | E-10、E-11 | `ready` |
| G-05 | 索引 | 索引刷新按现注册回填事实与版本 | 不得在索引里引入新的归属结论 | E-12 | `ready` |
| G-06 | 非目标 | 产测工具、`service_ota`、Hardware 全量保持现状 | 不得改造或改归属 | Spec G-04 | `ready` |
| G-07 | 分支 | 六仓 PR 一律以 `develop` 为目标分支 | 不得把普通改动 PR 指向 `main` | E-15 | `ready` |
| G-08 | 过程 | H-02 前不改插件代码 | 不得先改后补批准 | Spec G-07 | `ready` |

### SOLID 映射

| 原则 | 本方案如何满足 | 可验证证据 | 无法满足时的阻塞条件 |
|---|---|---|---|
| SRP | 每个插件迁移后只承担一个产品阶段职责 | 迁移后各仓 `skill-map.json` 与 `docs/skills.md` 职责一致 | 若某 Skill 同时属于两个阶段，停下回 Review Gate |
| OCP | 通过注册表、命令与索引扩展发现入口，不改 Skill 正文契约 | 迁移前后 Skill ID 对照表 | 若必须改 Skill 正文语义才能迁移，阻塞 |
| LSP | 迁入后 Skill 的输入、输出与交接语义不变 | 迁入 Skill 的 `SKILL.md` diff 仅含路径与归属字样 | 出现行为差异即阻塞 |
| ISP | 调用方只依赖目标插件公开入口，不再被迫引用已删 Skill | 路由与索引检查、残留引用扫描 | 存在无法解除的强耦合引用时阻塞 |
| DIP | Workflow 与各插件依赖规范插件 ID，不依赖旧 Delivery 路径 | 刷新后的能力索引 | 索引无法与实际注册对齐时阻塞 |

`solid_status`：`pass`（方案层面）。固件五层依赖方向记为 `not_applicable`，理由见 §6。

## 11. 验收与验证计划

反例与保障对应关系：只把注册表改了而忘记校验脚本与测试断言，表面上“归属已调整”，但 CI 会失败，用户升级后也会看到不一致的清单；只删 Skill 目录而不改路由，模糊指令会指向不存在的入口。因此 V-02..V-06 把注册、断言、路由、索引分别单列。

| ID | 证据等级 | 验收项 | 命令/条件 | 预期结果 | 责任 Skill | 产物 | 状态 |
|---|---|---|---|---|---|---|---|
| V-01 | 静态 | Plan 与 Spec 范围一致，未新增需求 | 对照本文 §5 与 Spec §5.5/§5.6 | 无超出项 | `workflow-integration-plan` | 本文 | `pass` |
| V-02 | 静态 | Delivery 不再注册 Git 七件套与五个 release Skill，计数为 35 | cwd `/agent/repos/them-delivery`；检查 `skill-map.json`、`scripts/validate.js`、`docs/skills.md` | 12 个 ID 消失，计数一致 | `embed-ai-tool` | 注册与清单 diff | `not-run` |
| V-03 | 静态 | PM 注册 Git 七件套、移出 scaffold/planner，计数为 21 | cwd `/agent/repos/them-project-management`；检查 `skill-map.json` 与期望 ID 列表 | ID 与顺序一致 | `embedded-project-governance` | 注册 diff | `not-run` |
| V-04 | 静态 | Architecture 注册 scaffold 与 planner，保留 `service_ota`、`vendor-minimal-firmware`，计数为 34 | cwd `/agent/repos/them-architecture`；检查 `skill-map.json` 与四处计数断言 | 新 ID 在册，保留项未动 | `app-architecture` | 注册 diff | `not-run` |
| V-05 | 静态 | Delivery 路由与交接不再指向 Git 与已删 OTA | 检索 `embed-ai-tool`、`embedded-build-flash-debug`、`flash-batch`、Git handoff | Git 指向 PM；无已删 Skill 活动引用 | `embed-ai-tool` | 检索结果 | `not-run` |
| V-06 | 静态 | Workflow 能力索引与现注册、现版本一致 | 检查 `cross-plugin-capability-index.md` | 归属正确；无 `workflow-document-context`、`them-observability` 活动项；补齐缺项 | `workflow-integration-plan` | 索引 diff | `not-run` |
| V-07 | 主机 | 受影响四仓测试与校验通过 | 各仓 `npm test`、`npm run validate`、`npm run validate:manifests`、`npm run validate:links`；Delivery 另加 `npm run validate:flash-algorithm` | 退出码 0 | `embedded-unit-test-generator` | 终端日志 | `not-run` |
| V-08 | 静态 | 未点名 Skill 与产测工具保持原归属 | 对比施工前后六仓 `skill-map.json` | 除确认变更外无差异 | `workflow-final-review` | 对比结果 | `not-run` |
| V-09 | 静态 | 迁移说明给出旧入口新位置或删除说明 | 检查三仓 `docs/migration.md` 与 README | Git、scaffold、planner、已删 OTA 均有条目 | `embedded-project-governance` | 文档 diff | `not-run` |
| V-10 | 目标运行 | 发布后新会话按新归属加载 | 升级插件后开新会话核对 Skill 来源 | Git 来自 PM；scaffold/planner 来自 Architecture；无已删 OTA | 用户 | 会话核对记录 | `blocked` |

V-10 依赖插件发布与客户端升级，不在本计划自动范围内，留给 H-03 人工验收。静态与主机证据不能代替 V-10 结论。

## 12. 方案审查记录

| 审查项 | 责任 Agent | 结论 | 证据 | 修订或后续动作 |
|---|---|---|---|---|
| 分层和接口 | `system-architect` | 可采用 | §6 插件层边界；固件五层不适用并说明理由 | 无 |
| 文件和数据流 | `firmware-engineer` | 可采用 | §7 全部路径已在当前工作区核实（E-02..E-11） | 无 |
| 验收和回归 | `verification-engineer` | 需修订 | Architecture 投影文件数 88 需按实际结果回填（E-05） | 已写入 P-06，施工时取实测值 |
| 硬件边界 | `hardware-integration` | 不适用 | 无硬件资源改动 | 无 |
| 工具链和产物 | `toolchain-engineer` | 可采用 | Node 与各仓 npm 脚本已实测（E-14、E-15） | 无 |

### 审查结论

- 可采用项：阶段划分、文件施工顺序、发布顺序取舍、验收分层、里程碑切片。
- 已完成修订：把 Architecture 投影计数改为施工时按实测值回填，而不是预写数字。
- 未关闭阻塞：`none`。
- 是否改变 `spec.md`：否。
- 最终结论：`通过`；H-02 已批准，发布顺序取方案 B。

## 13. 回滚与失败处理

- 代码或配置回滚方式：按仓 `git restore` 或回退对应里程碑提交。方案 B 下发布前的回滚仍按仓独立进行；一旦进入同轮发布，回滚需六仓同步处理，回滚面大于方案 A，这是用户已知并接受的代价。
- 中途失败后的保留状态：已通过校验的仓保持已完成状态，失败仓停在失败点并保留 diff，不跨仓连带回退。方案 B 下只要有一仓未通过，整轮发布不得启动。
- 验收失败后的定位顺序：先看注册表，再看校验脚本与测试断言，再看文档计数，最后看路由与索引。
- 不可恢复情况：若发布后发现归属错误，按各仓 release 文档用修复提交与更高版本恢复，不覆盖或删除历史标签；此类情况需先告知用户。

## 14. 下游交接

- 正式需求/约束输入：`/agent/repos/them-workflow/.ai/spec-workflow-docs/SPEC-20261224-them-plugin-boundaries.md` v0.2
- 正式实施计划：`/agent/repos/them-workflow/.ai/spec-workflow-docs/PLAN-20261224-them-plugin-boundaries.md`
- 阶段级 Agent/Skill 基线：本文件第 8A 节
- 每项任务的唯一主写、协作 Agent 与主实现 Skill：由 `workflow-task-breakdown` 回填到 `task.md`
- 执行分配规则：`workflow-task-execution` 按依赖释放任务；阶段 1 的两条接收链可并行，阶段 2 必须等阶段 1 完成
- 目标文件范围：§7 所列六仓路径
- 执行前必须确认：H-02 已批准；各仓 Skill 路径与插件版本已复核；用户等待门禁已完成
- 禁止扩大：不得改动产测工具、`service_ota`、Hardware 全量与未点名 Skill；不得在本轮执行插件发布
- 实现完成后交接：`workflow-final-review`
- 未验证项：V-02..V-10
- 回传规则：若删除范围、归属结论或项目根变化，先回 `workflow-review-gate` 更新 Spec，再修订本计划

## 15. 当前状态与下一步

- 当前状态：`approved`（H-02 已于 2026-12-24 16:00 +08:00 批准，发布顺序取方案 B）
- 当前唯一动作：交 `workflow-task-breakdown` 生成 `TASK-20261224-them-plugin-boundaries.md`，随后按任务连续实施
- 阻塞项：`none`（发布动作本身仍不在本计划授权范围内，由用户另行决定）
