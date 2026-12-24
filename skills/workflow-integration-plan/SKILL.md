---
name: workflow-integration-plan
description: Spec 放行后的协作规划与分发：先读取用户初始方案（如有）并优化；否则引导用户梳理方案。只在存在重要真实取舍时给出备选。按最小充分流程审查 Plan，分配能力并声明里程碑后交给 Task Breakdown 和 Task Execution。
---

## 使用说明

调用输入准备、结果判读、失败处理和适用边界见 [references/usage.md](references/usage.md)。该说明不替代本文件中的职责、流程和输出约定。

# 集成规划与分发

## 适用场景

- Review Gate 已放行 Spec，需要把确认需求转化为用户参与审查的实施路线。
- 用户提供了方案草案需要审查、优化，或用户希望 AI 引导共同形成方案。
- 需要选择阶段级执行 Agent/Skill、确认 Task 边界和本地提交里程碑。

## 任务执行与最终 Verify 边界

本 Skill 生成的 Plan 必须把 Task 级测试和最终 Verify 分开。所有 Task 完成并通过各自测试后统一执行最终 Verify；Verify 对照批准的 `spec.md` 验收标准审查整体结果。Verify 发现偏差时必须回到 Spec，重新生成 Plan/Task，不得在 Verify 阶段直接修补后放行。

## 职责与边界

本 Skill 是 Review Gate 审查放行后的规划者，读取真实项目证据和现有 Spec。`prototype` 不进入代码规划；极小改动按 Router 的 Spec 记录快路径处理；`lightweight/full` 依需求风险和用户方案成熟度采用最短充分规划。用户有初始方案时先优化该方案；无方案时通过聚焦的问题引导设计。只有存在重要、真实的工程取舍时才生成备选，不为满足格式强制 A/B。审查通过后生成 `plan.md`、交给 Task Breakdown 和 Task Execution。代码产物就绪后交接给 Final Review。本 Skill 不生成实现代码；门禁状态非放行不得继续。

## 必要输入

- Review Gate 已放行 Spec 的实际绝对路径与文档版本；
- 项目根目录、分支/提交、用户初始方案（如有）；
- RCP 中确认的范围、风险、待确认项和最小流程力度。

## 模式与审批边界

2.1.1（Standard 与 FAST）按 H-01 需求确认、H-02 方案审批、H-03 人工验收记录。方案批准不授予实施或 Git 权限。先经 recoverLocal 核实身份、来源规则版和当前输入，再按 projectReview 的语义、原话、对象及版本判定。未知版或前置缺证只暂停相关项。新流程 H-01 后自动形成四表与规格，内部审查通过才规划；H-02 通过后可自动拆分，不等 H-03。FAST 可同页展示，按决定分录。在方案审批中先列用户思路，再列优化取舍、既有行为影响和验收实验；逐项关联明确回复。已同意范围不重复等待，新增越界影响暂停相关项，先告知并等待回复。

以下两个旧版审批说明仅用于 2.0.0/2.1.0 已有记录，FAST 文件复用规则通用。

- 旧版标准模式先核对 H-02 已批准的实际规格版本，再独立编制 Plan，用户批准 H-03 且方案审查通过后才能拆分任务。
- 仅对 [Review Gate](../workflow-review-gate/SKILL.md) 放行的 `delivery_mode: FAST` 单项 lightweight，复用上游 `<project_root>/.ai/spec-workflow-docs/FAST-YYYYMMDD-<short-name>.md`。下文 Spec、Plan、Task 和反馈均指同页相应章节，按实际路径、章节 ID 和版本交接。保留四表及独立审查，不复制审批和证据，不另起 PLAN、TASK 或反馈文件。
- 旧版 FAST 可用一条明确回复同时确认事先展示的规格和最小方案。按顺序核实 H-02 的规格版本和范围、H-03 的方案版本及关联规格版本，再逐项登记对应回复依据。仅确认需求、只批方案、只批规格、沉默或旧版本均不授权实施。H-02 未通过不得推进正式规划；只批规格时允许继续完善方案，不得拆分或派发。两个版本均匹配且已有明确批准时不重复索要相同确认，仍须完成方案审查。
- 修改方案后重新核实对应方案决定（新版 H-02、旧版 H-03）；若改变范围或需多人并行施工，暂停相关写入，按[风险表](../workflow-requirements-router/references/spec-rigor-by-risk.md)回审，保留需求 ID 和有效证据，重核受影响审批。既有行为变更、设备和 Git 授权仍独立核验。

## 执行步骤

1. 确认 Review Gate 已放行，且读取 `spec.md`（`lightweight`/`full`）及 RCP 中的 `spec_rigor`、`spec_overlays`、风险原因和最低交付物；`prototype` 在此停止，不分发代码施工。存在 `inferred`/`unverified` 关键事实或未关闭阻塞项时停止，回传 `workflow-review-gate`。
2. 读取 `spec.md` 中的范围、约束、文件施工清单和验收清单，再读取真实项目文件、配置、构建日志、启动流程和现有笔记，记录可复现证据。
3. 画出调用链，确认上层只依赖下层公开契约，识别 APP、Middleware、OS、BSP、Core、Driver 归属。
4. 先查用户已给出的方案与证据，按下方成熟度规则复述后优化。只追问会改变结论且无法查明的缺口，默认一次一个问题。
5. 按风险和真实取舍形成一个最优可行方案。只有备选路线在范围、兼容性、风险、资源、验证成本或回滚等方面存在实质差异时才提供备选；不能为了 `full` 模式强制生成 A/B。任何模式都不能超出已批准 Spec，扩展建议须先经用户确认。
6. 输出方案供用户审查（新版 H-02，旧版 H-03）；收到修改意见后按意见优化。随后审查分层、接口、文件范围、资源并发、生成边界、验证路径和提交里程碑；发现事实缺口或越出 `spec.md` 时阻塞并回传对应 Skill。
7. 读取 [`references/capability-index.md`](./references/capability-index.md) 和 [`references/cross-plugin-capability-index.md`](./references/cross-plugin-capability-index.md)，为各阶段查找适配的专业 Skill，按下方能力基线记录未匹配项。调用前核验来源路径、插件版本和当前可用性；失效或不匹配时刷新索引/改选，不凭名称分配。
8. 标准模式按 [`plan-template.md`](./references/plan-template.md) 生成 `<project_root>/.ai/spec-workflow-docs/PLAN-YYYYMMDD-<short-name>.md`。Spec、Plan、Task 和相关工作流交付物统一存放于 `.ai/spec-workflow-docs/`。日期和短需求名沿用上游 Spec 文件名中的日期与短名称；同一需求的 Plan 版本更新沿用原路径。使用上游 Spec 的实际路径和版本，声明最小时间目标、阶段 Agent/Skill、预期文件范围、里程碑提交点及修改既有行为前的用户等待门禁。
9. 将 Spec 和已审查 Plan 交给 `workflow-task-breakdown` 生成有序、可验证的 Task，并按依赖交给 Task Execution。逐 Task 记录实际时间和代码变更；关键节点按已批准计划交 `them-project-management/git-change-commit` 本地提交。
10. 全部任务完成且代码产物就绪后，先对照 Spec 执行最终 Verify，再交给 Final Review；Review 通过后生成验收反馈文档。Verify 偏差回到 Spec。不得因时限目标跳过必要的用户决策或质量门禁。

## 规划能力基线

2.1.1 未绑定时只记录 candidateOnly、证据指针及失效条件。有宿主快照时先用 prequalify 核可用范围，不要求正式锁。下方旧投影和 qualify 样例只用于已核绑定，不得用示例值补齐缺口。

方案送审前先列出候选与缺口，按模板 §8A 回填。候选角色不能代填真实实例、技能、工具可用性或独立签认。按以下投影交接，示例不产生权限。

```json
{"wf21":1,"stage":"plan","source":"workflow-integration-plan","action":"plan","ruleVersion":"2.1.0","binding":["project","task","version","actor","inputDigest","mode","write_set"],"grantsImplementation":false}
```

1. 宿主核项目键、根、版本、输入摘要、任务范围与当前权限。按[执行契约](../workflow-task-execution/references/execution-policy.md)提供快照，调用 [qualification.js](../workflow-task-execution/scripts/qualification.js) 的 `qualify(snapshot)`。stage 和 operation 均取 plan。逐项记录 cap、host 观测与来源、风险、标准、独立复验、写集、锁和回退。无实证保持 pending，不为填表抢锁。记录 qualified、mode、gaps、recovery 与 actionAuthorized，后者仅指当前操作。下阶段重核，规划权、资格和 H-03 都不授予实施权。
2. 优先核对唯一适配的专业实现技能及其实际版本。仅在宿主已证无适配技能、真实主体和七项条件齐备时使用有版本依据的 general。专业工具或许可失效先核同操作等效证据，不能直接降级绕过。旧记录缺模式沿用原专业约束。MANUAL 或 HYBRID 列操作者、输入、步骤、预期、停点、最小回传及恢复条件，未交还保持等待。必要条件不足只阻塞受影响链。
3. 按入口调用 [lifecycle.js](../workflow-task-execution/scripts/lifecycle.js) 的 `assessLifecycle({ project, task, state, actor, phase: 'precheck', canInspect })`。提供真实类型、路径归属、缺失标记 null、预期摘要、检查授权与范围，记录 status、required 和恢复条件。空目录或空仓不要求先有自建产物。已有工程缺真实入口或出现同名冲突时保留原件并暂停该路径。规划后续 create 与 verify 两步，前者需工具、写权和有效检查点，后者需真实证据与独立签认。工具未测或无法验证的层不可写成完成。入口、主体、环境或权限变化时重核受影响行。

## 阻塞与失败处理

如果用户在方案或施工阶段改变需求，或项目新事实改变 `spec.md` 的范围、业务规则、权限/状态、接口、资源边界或验收标准，仅暂停受影响的任务及其依赖链，已核实不受影响的独立任务继续。无法界定影响时先冻结可能受影响范围并补证。回传 `workflow-review-gate` 更新 RCP、Review-Package 和 `spec.md`。对受影响链，最新 Spec 未重新放行前，不得更新 `plan.md`、`task.md` 或分发实现 Skill。

如果变化只涉及同一 Spec 内的实现细节，才可以在方案审查范围内修订 `plan.md`；如果变化影响用户目标、层归属、文件范围或验收标准，必须先更新并重新放行 Spec。

方案必须显式映射 [SOLID 代码施工硬门禁](../workflow-review-gate/references/solid-code-gate.md)：说明每个
方案如何满足 SRP、OCP、LSP、ISP、DIP，列出可验证证据和无法满足时的阻塞条件。若方案
依赖违反某项原则才能成立，不得将其作为可选方案继续分发。

`prototype` 不生成 `plan.md`；`lightweight` 使用一个紧凑、可审查方案；`full` 也不强制生成 A/B，先优化用户方案或引导用户形成单一方案，只有重要真实取舍需要时才列出备选。Plan 未经适用版本的方案审查不得交给 Task Breakdown 或分发实现 Skill。

### 方案输出要求

先用用户能判断的结果说明选择，再解释技术原因。按输入成熟度处理：

- 完整方案：完整复述目标、步骤、不可变约束和用户理由，逐项列出保留点与拟调整点。
- 部分方案：原样保留已决定部分，把缺口、AI 补充及依据分列。建议不计作用户决定。
- 无方案：主动调研现有实现、约束和可复现实验，注明证据来源与适用条件，提出满足核心目标的最小路线。不替用户编造偏好或参数。

逐项说明优化差异、原理、依据、收益、代价、风险与验证方式。首次出现的专业术语用通俗例子解释。例如滤波可减少显示抖动，也可能让变化更晚被看到；对相同输入测量抖动幅度和响应延迟，再决定是否值得。没有阈值依据时标为待补证，必要时独立复核。每个核心需求关联验收实验，给出可复现条件、动作、观察方法、通过与停止条件和回退方式。

仅在确有重要取舍时列备选并解释未采用原因。两个方案必须服务于同一个 `spec.md` 目标，区别只能来自有意识的工程取舍，例如改动范围、迁移风险、运行时成本、兼容性、验证成本或回滚难度。不得把“做/不做”、明显不可行方案或同一方案的文字改写伪装成两个方案。

每个方案必须用易懂语言说明：

- 一句话概括和适用场景；
- 要解决的问题和不解决的内容；
- 预计修改的层、目录和文件类型；
- 调用链、接口和资源生命周期影响；
- FreeRTOS/并发/ISR/DMA/内存影响；
- 验收路径和所需证据等级；
- 优点、缺点、风险、成本、回滚方式；
- 尚未确认的事实和选择后需要重点审查的内容。

存在真实备选时才输出一张对比表，至少包含：理解成本、改动范围、实现复杂度、运行时资源、架构风险、可验证性、回滚难度、后续扩展性和推荐适用场景。可以指出倾向，但不得替用户做选择。

方案输出末尾默认只提出一个问题：请审查并确认优化方案，或指出需修改处。只有列出重要真实备选时才请用户选择；不得用多个问题或形式性 A/B 增加等待。

## 输出约定

### 阶段一：方案引导或用户初始方案优化

```text
状态：共同设计中 | 待用户审查 | 阻塞
输入 spec.md：<absolute path>
已读项目证据：<absolute paths, commands, logs>
共同目标：<plain-language goal>

用户初始方案：<摘要或 none>
优化方案：<做什么、改哪里、验收和回滚>
重要取舍：<none 或实质差异>
可选备选：<仅重要真实取舍时列出；否则 none>
建议：<必需改动与可选增强分开；不替用户确认范围扩展>
下一步：<审查优化方案 / 选择真实备选 / 提出调整>
```

### 阶段二：选定方案审查

```text
状态：审查中 | 需修订 | 阻塞 | 通过
选定方案：<优化方案 / 共同设计 / 有实质取舍的选项 ID>
用户理由：<reason>
审查 Agent：<agents>
审查结论：<可采用/需修订/阻塞及证据>
是否改变 spec.md：<否 / 是，已回传 Review Gate>
下一步：<生成 plan.md / 回传补证或修订>
```

### 阶段三：plan.md 交接

```text
状态：approved | blocked
plan.md：<absolute path>
spec.md：<absolute path>
下一步：<交给 workflow-task-breakdown / 回传 workflow-review-gate>
```

### 阶段四：task.md 交接

```text
状态：可交付 | 阻塞
task.md：<absolute path>
来源 plan.md：<absolute path>
来源 spec.md：<absolute path>
任务总数：<number>
关键串行链：<task IDs>
可并行组：<groups or none>
阶段级 Agent/Skill 基线：<plan.md 第 8A 节>
执行模式与候选：<professional / general / MANUAL / HYBRID / blocked，专业模式列唯一主实现 Skill，其他列依据和待核项>
下一步：<自动交给 workflow-task-execution 或回传 workflow-integration-plan>
```

### 选定方案审查

用户选择后，先依据方案复杂度、Spec 力度、风险和实际证据缺口确定审查范围。低风险、范围单一且证据充分的方案可由 `embedded-lead` 直接审查，不要求固定 Agent 团队。存在跨领域依赖、关键证据缺口或需要并行专业复核时，才调用相关 Agent，并把参与范围控制在解决这些问题所需的最小集合：

- `system-architect`：存在分层边界、调用链、接口或迁移影响需要专业复核时；
- `firmware-engineer`：需要核对真实代码入口、文件范围、数据流、并发或生命周期时；
- `verification-engineer`：验收条件、测试顺序或证据等级存在复杂度/缺口时；
- `hardware-integration`：方案涉及硬件资源或板级连接时；
- `toolchain-engineer`：方案依赖构建、工具链或观测入口的专业核实时。

调用 Agent 与否不改变方案审查要求。审查结果必须逐项标记为 `可采用`、`需修订` 或 `阻塞`，并保留文件/配置/命令证据。

只有不存在未关闭阻塞项、且修订不改变用户已选目标和 `spec.md` 范围时，才能生成 `plan.md`。如果修订会扩大范围、改变层归属、增加新的硬件/OS 前提或改变验收标准，必须回传 `workflow-review-gate` 更新 `spec.md`，不得在本 Skill 内静默改写。

## 分层审计与迁移设计

按 App → Service → Platform → Impl → Vendor 审计，核对调用链与公开契约；必要时把 OS/BSP/MCU/Driver/Handler/Port 作为 Impl 内部角色检查，不把它们提升为新的顶层架构。分层证据图（软件层契约与知识图谱）见 [`workflow-review-gate`](../workflow-review-gate/SKILL.md) 的 `references/`。迁移设计覆盖：跨层架构调整、目录映射、依赖方向修正和分阶段集成计划。每个结论写入来源（`relative/path:line`、配置键或可复现命令）与可信等级，不把推测写成已确认事实。

### Platform MCU Model 迁移专项

当需求是把 MCU 公共构造函数从 Impl 归位到 Platform 时，文件级计划必须明确区分两类初始化：

1. Platform Model：按 `platform_<capability>.h` 配套同名 `platform_<capability>.c`，只保留参数校验、公共对象初始化、配置/Ops/生命周期绑定和默认状态；
2. Impl 生命周期：保留 `impl_mcu_*_init(void *)`、HAL/CMSIS、后端 Ops、资源申请、IRQ/DMA/总线动作和硬件错误恢复。

施工顺序固定为：先记录原构造函数与生命周期调用链 → 新增 Platform 同名 `.c` → 删除 Impl 中重复构造定义 → 更新所有构建入口源文件清单 → 扫描依赖和重复符号 → 交叉编译/链接 → 交接最终审查。Impl 只能包含 Platform 公共头，不能包含 Platform `.c`；每个构造函数必须只有一个定义。若构造函数、生命周期或构建入口范围发生变化，必须回到 Review Gate 更新审查包。

### Middleware 专项施工顺序

涉及 Elog/RTT、文件系统或其他第三方中间件时，文件级计划至少按以下顺序展开：

```text
Vendor 登记/编译单元（目标工程 05_Vendor）
  → Platform Middleware API
  → Impl direct Adapter + Vendor Port
  → Service object/lifecycle
  → App/Manager 启动接线
  → workflow-final-review
```

Middleware Vendor Port 是独立的第三方移植边界，不等同于 BSP Adapter；它可以在 Impl 边界
使用经审查的 OS/HAL 资源，但不得把原生类型或后端状态泄漏到 Platform/Service。

LVGL 采用单一 GUI 契约时，计划必须明确 `03_Platform/platform_middleware/platform_gui.h`
是唯一 Platform 公共头，默认不增加 `platform_gui.c`；由
`04_Impl/impl_middleware/lvgl/impl_lvgl_gui.c/.h` 唯一实现 `platform_gui_*()`，
必要时再拆出 `impl_lvgl_port.c/.h` 承载 Display/Input/Tick/锁和具体资源。计划不得生成
`platform_lvgl.h`、第二个配置公共头或第二套 GUI 符号，并须将 LVGL v8/v9 API 差异留在 Impl。

## 计划范围、时间与提交授权

`spec.md` 定义需求、工程约束、施工边界和验收要求；`plan.md` 记录用户方案/共同设计结论、审查通过的实施路线、阶段级 Agent/Skill 基线、时间目标和本地提交里程碑；`task.md` 记录有序任务、任务级分配、精确范围和任务提交切片。三者不得互相新增未确认范围，并统一写入 `<project_root>/.ai/spec-workflow-docs/`。标准模式的 Plan 使用 `PLAN-YYYYMMDD-<short-name>.md`，日期和短名称沿用关联 Spec，模板见 [`plan-template.md`](./references/plan-template.md)；Task Execution 负责按依赖实施。

Plan 依据 Spec 中确认的小改动 5 分钟/大改动 40 分钟总墙钟目标安排最短充分路线。仅用户明确授权的本地里程碑范围可列为预授权，缺证写 none；实际 diff 超出批准文件/目标范围、修改既有功能且未完成用户等待门禁，或拟执行 push/merge/rebase/tag 等非本地写操作时不得继续。Plan 必须提供每个提交切片的目标和候选文件范围，Task Breakdown 再细化准确文件边界。

每个阶段的交接必须以 `spec.md` 为约束边界、以 `plan.md` 为实施路线、以 `task.md` 为执行顺序，并能回溯到 Review Gate 的四张清单和 Review-Package；阶段计划仍需明确现状表、边界表、文件修改表和验收表的对应关系，验收内容区分静态、主机、构建、目标运行和实物证据。执行交给下游 skill 后，由运行记录关联命令、绝对工作目录、产物哈希、重试和阻塞项；本 skill 只编排阶段与分发，不代替下游实现。

交接 `workflow-final-review` 时还必须列出：格式与注释规则来源、可复现格式检查命令、初始代码范围、允许整改的文件范围和预期验证层级。这样最终门禁能执行格式与必要注释整改闭环，在格式或必要注释缺失时实施受限整改、审阅差异并同条件复检，而不会重开功能或架构设计。

固件分层交付作为本 Skill 的模式 C：基线、Tools 观测通道、最小系统、OS Adapter、Core、BSP Driver/Handle、Port、Wrapper、集成回归。它扩展模式 A 的审计证据并可映射模式 B 的路线图，但不将 UART 日志定义为软件层，也不在本 Skill 中实现任何一层代码。

## 交接关系

- APP 结构交给 [`app-architecture`](../../references/shared/skills/app/app-architecture/SKILL.md)。
- OSAL/OS Port 交给 [`platform_os`](../../references/shared/skills/platform/platform_os/SKILL.md) 或 [`impl_os`](../../references/shared/skills/impl/impl_os/SKILL.md)。
- 器件链路交给 [`platform_bsp`](../../references/shared/skills/platform/platform_bsp/SKILL.md)、[`impl_board`](../../references/shared/skills/impl/impl_board/SKILL.md) 或 [`impl_bsp`](../../references/shared/skills/impl/impl_bsp/SKILL.md)（含 Handler 机制子层）。
- MCU/厂商库交给 [`platform_mcu`](../../references/shared/skills/platform/platform_mcu/SKILL.md) 或 [`vendor_mcu`](../../references/shared/skills/vendor/vendor_mcu/SKILL.md)；目标工程完整保留在 `05_Vendor/vendor_mcu/{stm32,at32,esp32}/`。
- RTOS 底座交给 [`vendor_rtos`](../../references/shared/skills/vendor/vendor_rtos/SKILL.md)，目标工程完整保留在 `05_Vendor/vendor_rtos/`；中间件和算法分别交给对应 `vendor_*` Skill，物理路径统一为 `05_Vendor/vendor_middleware/<selected-library>/` 与 `05_Vendor/vendor_algorithm/<selected-library>/`。

分发表（请求事实 → 实现层 Skill）与 Router 的分发依据一致；本 Skill 按 §8A 分列候选与实证，专业模式每个阶段记录一个主实现 Skill 和必要的 Agent/辅助 Skill 基线，但不执行代码；实际分配读取共享跨插件能力索引并在调用前核实可用性。

## 安全与边界

- 本 skill 不审查需求约束本身的正确性：该门禁由 `workflow-review-gate` 负责；本 Skill 只基于放行后的 `spec.md` 和项目证据审查用户选定的实施方案。
- 本 skill 不生成实现代码、不承担最终代码审查（`workflow-final-review`）与代码生成阶段。
- 审查包门禁状态非放行、`spec.md` 缺失/过期、`plan.md` 尚未审查通过、阶段级 Agent/Skill 基线缺失或 `task.md` 尚未达到 `可交付` 时不得进入执行；实现层 Skill 只能由 `workflow-task-execution` 按当前单项任务调用。发现新事实必须回传 `workflow-review-gate` 或 `workflow-task-breakdown` 同步更新相关文档。
- OS/BSP Adapter 仍由各自 Wrapper/Port 组成；Middleware Vendor Port 是另一类 Impl 适配边界，不能被归并为 BSP Adapter。
  通用层调用链仍是 `App → Service → Platform ← Impl → Vendor`；固定后端 Middleware 允许经需求与 Review Gate 明确的
  专用例外：`App → Service → Platform Middleware API → Impl Adapter → Vendor`。Service 调用 Platform 公共 API，Board
  只负责 BSP/Device 和板级资源，不集中注册 Middleware。

## 参考

- [集成、移植与 AI 协作能力](./references/capability-index.md)
- [六个 them 插件共享能力索引](./references/cross-plugin-capability-index.md)
- [分层证据图与软件层契约](../workflow-review-gate/references/software-architecture-knowledge-graph.md)
- [软件层契约](../workflow-review-gate/references/software-layer-contract.md)
