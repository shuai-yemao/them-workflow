---
name: workflow-review-gate
description: 代码前审查与门禁：依据用户确认的需求和项目证据反猜测审查，按风险和规模选最短充分 Spec 力度；关键需求确认后生成带快速审查摘要的 Spec，写入项目 .ai/spec-workflow-docs 并判定放行/阻塞。
---

## 使用说明

调用输入准备、结果判读、失败处理和适用边界见 [references/usage.md](references/usage.md)。该说明不替代本文件中的职责、流程和输出约定。

# 代码前审查门禁

## 适用场景

- `workflow-requirements-challenge` 已完成关键需求澄清、回放确认和证据化质疑。
- 需要对用户方案及项目约束执行代码前审查，并生成或更新用户可审查的 Spec。
- 需求属于 `lightweight` 或 `full`；极小改动按 Router 定义走快路径时不进入完整 Review Gate。

## 输出约定

Review-Package 是内部结构化审查状态，不生成用户项目中的 Review-Package Markdown。四张审查清单仍必须完整保留在内部状态中，并整合进详细 Spec；标准模式正式文档按阶段生成 Spec、`plan.md`、`task.md` 和最终验收反馈。

## 职责与边界

本 Skill 是 Router 和 `workflow-requirements-challenge` 完成 RCP 补证与目的/可行性质疑后的唯一接收方（必经门禁）：对所有请求完成需求约束和既有实现方案的反猜测审查与代码前门禁判定。审查放行后固定交接给 `workflow-integration-plan` 完成分层/迁移设计与实现层 Skill 分发；门禁阻塞则回传 Router 或 `workflow-requirements-challenge` 补证。本 Skill 不生成实现代码、不分层迁移设计、不分发实现层 Skill。

## 2.1.1 三个用户决定

新流程按下表执行。每项绑定需求 ID、规则版、对象及其版本、范围、原话和证据，不能按编号猜测。FAST 和 Standard 共用同一语义。

```json
{"gate211":{"ruleVersion":"2.1.1","modes":["FAST","Standard"],"decisions":{"H-01":"requirements","H-02":"plan","H-03":"human-acceptance"},"beforeWork":["H-01","H-02"],"automatic":["spec","task","verify","review"],"grantsImplementation":false}}
```

| 决定 | 核验与交接 |
|---|---|
| H-01 需求确认 | 用户确认同版专业提示词与整体摘要、约束和验收标准后，自动形成 Spec 并按四清单核查。与确认稿一致且无阻塞才交规划，不另设规格人工等待。 |
| H-02 方案审批 | 先列用户思路，再说明方案取舍、风险、实施范围和可操作的验收实验。既有行为改变须明示并获同意，已同意范围不重问，越界部分暂停。自动拆分前核范围，缺实施权时零认领、零派发。 |
| H-03 人工验收 | 整体验证和独立终审通过后等待用户实测决定。自动全绿仍待验，未通过保留反馈与版本，修复独审后再复验。 |

### 同版落盘与回读

按[审查包](./references/implementation-plan-review-package.md)的“同版落盘与回读”核 H-01。保留同源摘要，完整提示词写入 Standard Spec 需求章节下独立「专业提示词」小节或 FAST 同页版本区，回读与确认稿核对后才交接。错版、缺项或越权先停受影响项，保留其余有效决定，不增加人工审查点。用户确认只证明决定，不提升外部事实的可信度。

## FAST 同页审查

按[风险分级](../workflow-requirements-router/references/spec-rigor-by-risk.md)复核 delivery_mode、力度、叠加项和用户选择。仅合格的 lightweight 单项交付可用 FAST。prototype 在最小记录后结束。显式 FAST 不走极小改动快路径；命中 full 或 human_review 时转标准模式，风险未明时阻塞。

- 下文的路径和分阶段独立文件约定适用于标准模式。FAST 使用同一已确认的项目根和 `.ai/spec-workflow-docs/FAST-YYYYMMDD-<short-name>.md`，Spec、Plan、Task、反馈分别指同页对应部分。不得再建平行正文。
- 整体复述获确认后，按[审查模板](./references/implementation-plan-review-package.md)保留四表、3–5 条验收标准及回滚。四表缺项、证据不足或存在阻塞时不放行。允许同页展示规格与最小方案草案，草案不等于批准或开始实施。
- 新 FAST 可同页展示，逐项绑定决定；单项同意、沉默、过期或缺权均不放行。以下双审批仅限旧版在途记录：H-02 审规格，H-03 审最小方案。可接受一次明确覆盖两者的回复，按先后分别登记版本、范围和结论。仅确认需求、只批规格、只批方案、沉默或批准过期均不得启动任务。规格实质变化时重核相关方案，既有行为、设备和 Git 权限仍独立核验。
- 升级沿用需求 ID 与有效证据，原页标记已转交。未通过核心验证和独立终审时不得宣称完成。仅在同页记录审查结论与证据引用。

## 必要输入与 Spec 输出位置

标准模式下对 `lightweight` 和 `full` 请求，本流程生成带快速审查摘要的正式 Spec，落盘到用户目标项目的目录：

```text
<project_root>/.ai/spec-workflow-docs/SPEC-YYYYMMDD-<short-requirement-name>.md
```

其中 `<project_root>` 只能取自用户明确提供或 Router 已确认的目标项目绝对路径。四张清单只作为内部 Review-Package 状态的审计章节，不生成 Review-Package Markdown 或四个独立 Markdown 文件；插件仓库、Skill 目录、`process.cwd()`、当前会话工作目录都不是项目根目录，禁止作为文档输出根。

执行前必须完成以下检查：

1. RCP 的“项目路径”字段存在且为绝对路径；
2. 输出目录解析为 `<project_root>/.ai/spec-workflow-docs/`，需求名用简短 kebab-case；
3. 输出根不等于插件仓库或其子目录；
4. 项目路径缺失、存在歧义或无法访问时，先向用户询问项目绝对路径，不得回退到插件内部保存。

Skill 内部的 `skills/**` 只能保存维护者编写的规则、模板和设计资料；当前用户项目的运行产物或审查交付物不得写入插件仓库。

## 执行步骤

1. 固定输入为 Router/`workflow-requirements-challenge` 更新后的 RCP、目的与可行性质疑结论、既有需求实现方案（无既有方案时以 RCP 与项目证据为审查对象）与项目源码、配置、构建日志和现有运行记录。
2. 整理工程事实：每个事实、施工建议和验收结论写入来源（`relative/path:line`、配置键或可复现命令）及可信等级（`confirmed` / `user-confirmed` / `inferred` / `unverified`）。
3. 反猜测审查既有方案，逐项分类为"可采用 / 需修订 / 阻塞风险"。
4. 在内部 Review-Package 中形成审查章节；审查力度与项目风险相称。`lightweight` 使用四个章节的精简充分证据，`full` 保留完整审计证据；不得重复生成同一证据。`lightweight` 和 `full` 的关键需求确认后生成 Spec；`prototype` 只保留目标、临时边界、有效期和不承诺项，不生成完整 Spec。
5. 门禁判定：全部实施相关事实为 `confirmed` 或 `user-confirmed` 且四张表无未关闭阻塞项，并且 Spec 力度不低于风险要求 → 放行。`prototype` 放行后结束，不得交接代码施工；`lightweight` 只能交接局部、单项施工；`full` 交接 `workflow-integration-plan`。否则保持阻塞并回传 Router。

## 阻塞与失败处理

需求变化优先于代码变化。只要变化影响范围、非目标、业务规则、状态/权限、接口、资源/并发/ISR/DMA 边界或验收标准，仅暂停受影响的任务及其依赖链，已核实不受影响的独立任务继续。无法界定影响时先冻结可能受影响范围并补证。先回传 `workflow-requirements-router`/`workflow-requirements-challenge` 更新 RCP，再由本 Skill 更新四个审查章节、Review-Package 和 `spec.md`，重新完成放行判定。

在最新 `spec.md` 放行前，以下限制适用于上述受影响范围：

- 不得修改实现代码、`plan.md` 或 `task.md` 的施工范围；
- 不得用任务状态、方案说明、注释或临时测试替代 Spec 变更；
- 已存在的未提交代码改动必须保留并重新评估，不得未经授权丢弃；
- 只有 Spec 放行后，才允许由 `workflow-integration-plan` 更新方案，再由 `workflow-task-breakdown` 更新任务。

如果只是实现偏差而需求未变，允许按现有 Spec 进入测试先行修复，不得借此扩大范围。

## SOLID 代码硬门禁

代码施工必须遵守 [SOLID 代码施工硬门禁](./references/solid-code-gate.md)。本 Skill
在 `spec.md` 放行前记录五项原则的适用性、设计约束和证据要求；任何原则无法满足或
缺少可验证证据时，判定为 `阻塞`，不得把问题下放给实现 Skill 自行解释。

## Spec 力度门禁

必须按 [`spec-rigor-by-risk.md`](../workflow-requirements-router/references/spec-rigor-by-risk.md) 复核 RCP 的
`spec_rigor`、`spec_overlays`、风险原因、最低交付物和升级触发条件。Review Gate 只允许
降低重复文档，不允许降低风险控制：跨模块/跨层、公共接口、持久化状态、硬件/RTOS
资源、ISR/DMA、内存/实时性、生产化或长期维护至少为 `full`；支付、权限、隐私、
不可逆变更和安全边界还必须追加 `human_review`；多人或多 Agent 还必须追加 `versioned`。
风险未确认时按较高力度处理并阻塞补证。

## 实现方案审查与代码前门禁

Router 和 `workflow-requirements-challenge` 固定交付带补证记录和质疑结论的需求约束包（RCP），本 Skill 是其唯一接收方。若已产出既有需求实现方案，必须先审查方案，再决定是否可以交给代码阶段。固定输入为：

- 需求约束包（RCP）；
- 目的质疑、可行性质疑、范围结论、验收缺口和未决风险；
- 既有需求实现方案；
- 项目源码、配置、构建日志和现有运行记录。

如果 RCP 缺少完成的 RCP 补证记录、目的质疑、可行性质疑、范围/验收结论或证据等级，门禁必须保持阻塞并回传 `workflow-requirements-challenge`，不得用方案选择或推测替代缺失事实。

### 审查 Agent 团队

审查前先依据 Spec 力度、实际风险和未解决的证据缺口判断是否需要专用 Agent。简单、低风险且证据充分的请求可由 Review Gate 直接完成，不要求固定团队。需要跨领域审查时，由 `embedded-lead` 汇总结论，并只调用与缺口对应的 Agent：`system-architect` 检查层边界和接口，`firmware-engineer` 检查代码入口、数据流和修改范围，`verification-engineer` 检查验收证据和回归路径；RCP 涉及芯片/板卡/外设时按需加入 `hardware-integration`，涉及构建/链接/烧录/调试/观测时按需加入 `toolchain-engineer`。需要整理稳定审查材料时才调用 `knowledge-engineer`。

每个实际参与的 Agent 只审查本领域证据，并报告 Summary、Evidence、Changed files、Tests、Artifacts、Blockers 和 Next handoff。`embedded-lead` 保留证据冲突，不能以汇总名义把推测改写为事实。未调用 Agent 时直接记录由 Review Gate 完成的审查，不生成占位输出。

### 工程事实与反猜测审查

先从 RCP 和项目中整理工程事实；每个事实、施工建议和验收结论必须写入来源（`relative/path:line`、配置键或可复现命令）及以下可信等级之一：`confirmed`、`user-confirmed`、`inferred` 或 `unverified`。`inferred` 与 `unverified` 绝不可表述为已确认事实。

然后将既有方案逐项分类为"可采用""需修订"或"阻塞风险"，重点寻找看似合理但没有工程证据的内容：

- 不存在、未读取或无源码依据的 HAL、RTOS、OSAL API、目录、符号和调用关系；
- 未由 `.ioc`、生成配置或生成代码证明的 CubeMX 外设、引脚、时钟、DMA、IRQ 与 USER CODE 边界；
- 不存在、工作目录错误或未由配置证明的构建、链接、烧录、调试命令及产物；
- 将静态检查、主机测试或日志推断写成目标运行或实物验证结论。

### 固定审查包与代码阶段门禁

审查结果必须按 [`implementation-plan-review-package.md`](./references/implementation-plan-review-package.md) 输出。审查包**必选**包含工程现状表、文件施工清单、代码生成约束清单和验收测试清单四个章节，并在结尾列出可采用部分、需修订项、阻塞风险和下一轮交接；四个章节只在 `Review-Package` 内维护，不生成四个独立 Markdown 文件，审查完成后整合为 `spec.md`。`Review-Package` 是审计记录，`spec.md` 是下游 Skill 的正式需求/约束输入；标准模式放行后的 `workflow-integration-plan` 另行生成经过用户选择和方案审查的 `plan.md` 作为实施计划输入。

只要任一会影响施工范围、代码生成约束或验收结论的事实仍是 `inferred` 或 `unverified`，就必须记录补证问题、保持阻塞状态，**不得进入代码阶段**。仅当这些实施相关事实全部为 `confirmed` 或 `user-confirmed`，四张表不存在未关闭阻塞项，且力度满足风险要求时，才能放行：`prototype` 结束于最小记录；`lightweight` 生成精简 `spec.md` 并仅允许局部施工；`full` 生成可交接的 `spec.md`，再交接 `workflow-integration-plan` 规划与分发。代码产物就绪后，由 `workflow-integration-plan` 把最终代码/变更集、适用的 Spec 与验收清单交接给 [`workflow-final-review`](../workflow-final-review/SKILL.md) 做最终代码审查；`workflow-final-review` 不承担代码生成阶段。下游只能在已放行 Spec 的施工边界、生成约束和验收测试范围内工作；发现新事实必须回传本 Skill 更新四张清单、Review-Package 和 Spec。

### 必选四份清单审计章节

四张审查清单是 `lightweight` 和 `full` 审查的**必选审计内容**，与是否存在既有实现方案无关。`prototype` 仍需在 RCP 中记录最小目标和临时边界，但不生成四张正式清单。它们必须同时：

1. 保留在内部 `Review-Package` 状态中，作为审计记录和证据追溯源；
2. 作为四个章节整合进 `spec.md`，交给用户完成 Spec 审查和下游 Skill；
3. 不生成、不更新、不删除对应的四个独立 Markdown 文件。

命名规范固定为：

| 审计章节 | 章节名称 |
|---|---|
| 工程现状表 | `## 1. 工程现状表` |
| 文件施工清单 | `## 2. 文件施工清单` |
| 代码生成约束清单 | `## 3. 代码生成约束清单` |
| 验收测试清单 | `## 4. 验收测试清单` |

四个章节必须保留 `request_id`、项目路径与提交、审查状态、可信等级、证据来源和当前阻塞项。发现新事实或事实等级变化时，只同步更新 `Review-Package` 对应章节和 `spec.md`；不得在目标工程或插件仓库生成四个独立文件。若目标项目路径未确认，流程保持阻塞，不生成 `spec.md` 占位文件。

### Spec 输出与版本

标准模式下对 `lightweight` 和 `full` 请求，关键需求均已确认且 Review Gate 放行后，将清单和已确认内容整合为：

```text
<project_root>/.ai/spec-workflow-docs/SPEC-YYYYMMDD-<short-requirement-name>.md
```

Spec 文首必须含快速审查摘要，覆盖目标、范围与非目标、关键行为/决定、验收标准、风险和待确认项；摘要不得超出正文。正文保留原清单 ID、证据位置和可信等级，并按以下顺序整合：

1. 元数据、Spec ID/版本/状态、RCP 状态、澄清回填和质疑结论；
2. 工程现状与已确认事实；
3. 文件施工范围、所属层和责任 Agent；
4. 代码生成约束、禁止事项和资源/并发/ISR/DMA 边界；
5. 验收测试清单、证据等级、命令/条件和预期结果；
6. 可采用项、需修订项、阻塞风险和代码阶段判定；
7. 下游交接契约、未验证项和回传规则。

Spec 只能由已确认的需求、项目证据和 Review-Package 整合生成，不得引入未确认的需求或推测。`lightweight` 只保留范围、非目标、验收、风险和必要约束；`full` 保留完整约束和验证证据。门禁阻塞时可以生成标记为阻塞的审查草稿，但不得交给下游 Skill。Spec 版本写入文档元数据；同一需求后续版本沿用同一日期+需求名路径、递增文档内版本并保留 Git 历史，不生成平行版本文件。未决事项如非关键可列入待确认项；关键项未确认不得放行。

## 分层证据图

先读取 [`software-layer-contract.md`](./references/software-layer-contract.md) 作为当前顶层架构唯一依据，再读取 [`software-architecture-knowledge-graph.md`](./references/software-architecture-knowledge-graph.md) 和对应 JSON 作为项目证据，按 App → Service → Platform → Impl → Vendor 核对分层边界。必要时再检查 Impl 内的 OS/BSP/MCU/Driver/Handler/Port 角色；Tools 是横切质量与验证能力，不是第六个软件层。图谱中的源码仓库只作为版本化证据，不把上游实现复制进插件。分层审计、迁移设计与文件级改造顺序由 `workflow-integration-plan` 承担。

## 交接关系

- 关键需求确认、证据清单审查和 Spec 摘要完成后，将 Spec 实际路径/版本及放行状态交给 `workflow-integration-plan`。
- 存在关键未决项时回交 Router/Challenge 继续补证；不把阻塞草稿交给 Plan 执行。

## 安全与边界

- Adapter 只属于 OS 和 BSP，且每个 Adapter 由 Wrapper 与 Port 组成。
- Core、Middleware、Driver 不创建 Adapter；它们分别提供 MCU 能力、通用能力和厂商底层实现。
- 通用规范调用链是 `App → Service → Platform ← Impl → Vendor`；固定后端 Middleware 经 RCP/Review Gate 明确放行后，
  可采用专用调用链 `App → Service → Platform Middleware API → Impl Adapter → Vendor`。Service 仍只能调用 Platform
  公共 API；Platform Middleware `.c` 不得 include Vendor/HAL/RTOS；Wrapper/Port 只在 OS/BSP 内部承担适配职责，
  Middleware Vendor Port 仍属于 Impl 边界。
- 本 skill 只输出工程事实、反猜测审查结论、含四个清单章节的 Review-Package、spec.md 和放行/阻塞判定，不直接执行代码移植、分层迁移设计、实现层 Skill 分发或最终代码审查。
- 最终代码/变更集的独立 Review 编排交给 [`workflow-final-review`](../workflow-final-review/SKILL.md)；必要注释、公开 API Doxygen 与格式检查交给 Project Management `embedded-coding-standard`；Cppcheck/MISRA 交给 `static-analysis`；一般缺陷审查交给 `embedded-bug-hunter`；Map/内存分析、单元测试与项目验证分别按需调用 `memory-analysis`、`embedded-unit-test-generator` 及项目现有构建/目标验证入口。
- 分层审计、迁移路线、文件级改造顺序与实现层分发交给 [`workflow-integration-plan`](../workflow-integration-plan/SKILL.md)。
- 仅旧版在途链：H-02 是 Spec 级用户审查闸门。FAST 同页 H-02 记录为 approved 且版本与范围匹配时等同规格已批。Spec 未记录 `用户审查状态: approved` 前不得进入 Plan。
- 仅旧版在途链：H-03 方案批准后不设置例行用户审查。可在已授权范围内自动推进，方案批准只确认方案，不能推导实施、实验、设备或 Git 操作权限。缺实施许可时保留审批并等待，不认领、不派工。

## 增量审查与动作边界

审查输出只决定审查范围。以下约束同时适用于 Standard、FAST 和历史接续。兼容旧记录时保留原审批对象、用户原话、限制及锁，缺模式按旧注册规则解析，缺操作权不推定为有权。工程事实或关键验法不足时仍按原门禁阻塞。

```json
{"wf21":1,"stage":"gate","source":"workflow-review-gate","action":"review","ruleVersion":"2.1.0","binding":["project","task","version","actor","inputDigest","mode","write_set"],"grantsImplementation":false}
```

恢复时先用 recoverLocal 核可信绑定，纯 recover 仅作预览。使用 projectReview({ ruleVersion, gate }) 解释来源，原件只读。2.0.0/2.1.0 旧 H-02 只证规格，旧 H-03 只证方案，旧 H-03 绝不代表人工验收。旧在途项目沿用原链，旧规格已批则接方案，旧方案已批则核执行条件，已有独立验收证据才恢复验收。未知版暂停映射，缺证局部补，不覆盖原审批和未知字段。

同一 request_id 下按可信项目键、批次（适用时）、文档 ID 与版本、规则版本、输入摘要、决定原话及范围逐项匹配。原方案批准不跨批。由可信宿主提供独立绑定，调用 `recoverLocal(options, workspace, binding)` 核项目根、来源记录和文件全量 SHA-256。正文摘要只判影响，追加回执造成整文件漂移仍须停下回源、比对差异并核实新快照，禁止用待核文件自证。仅有历史批准或本版方案同意时只恢复现场，零产品写入。另有有效执行授权仍须核资格和写集。

1. 宿主先核项目键、版本、输入摘要和审批原话。按审查包将来源快照、当前摘要、变换和变化项交 [恢复判定](../workflow-task-execution/scripts/recovery.js) 的 recover(input)。actions[id] 仅表示当前首项，须完整保留 requiredActions[id] 并按序处理。每项影响消除后重算余项，再核操作权。H-02 回审不得覆盖反证重开，补字段不得替代复验。只读比较 affected、actions、review、reason。错项目、源漂移或引用不明先暂停并回源。保留旧锁，未确认停写不转移所有权。
2. 映射变化仅重核相关绑定，验法增强但目标不变只补证。2.1.1 按原因映射：技术路线实变回 H-02，需求、范围或判据变化先回 H-01 并重评关联方案。仅旧链按旧标签处理：技术路线实变回 H-03。需求、范围或判据变化先回 H-02，再对受影响的方案、下游批准和证据重审。多项并存保留各自原因，按直接及传递依赖暂停，已证无关的分支和有效历史批准继续。恢复原路线也须重核对象版和适用范围。
3. 宿主用 [资格判定](../workflow-task-execution/scripts/qualification.js) 的 prequalify(snapshot) 无锁核 2.1.1 候选范围及缺项，独立核 grant 后由执行入口真实认领再以 qualify(snapshot) 终核。旧版维持严格 qualify。stage 为 gate，action 为 review，operation 是被核对的具体动作。核对真实身份、规范、证据、完整写集与风险，分别记录 qualified、gaps、actionAuthorized。无可执行入口时按同版契约人工逐项核对并标注未运行，无法证明等价就暂停。
4. 用最新授权原件核有效期、撤销、动作、主体、项目、版本、输入摘要及允许路径，重核模式与阶段。仅同对象、同动作且有效的许可可用于该动作。探测、实施、安装、加载、切换、恢复不得互授。宿主负责重验独立性和失效条件，资格通过或 actionAuthorized 单项为真均不得在此直接派工。人工与混合待回传，交接后由执行入口重新核权、核依赖和唯一认领。

## 参考

- [软件层契约](./references/software-layer-contract.md)
- [GR5526 LVGL 验收映射](./references/gr5526-lvgl-mapping.md)
- [实现方案审查包模板](./references/implementation-plan-review-package.md)
- [Spec 开发力度与风险分级](../workflow-requirements-router/references/spec-rigor-by-risk.md)
- [SOLID 代码施工硬门禁](./references/solid-code-gate.md)
- [内化能力索引](./references/capability-index.md)
