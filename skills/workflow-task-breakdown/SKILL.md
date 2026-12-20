---
name: workflow-task-breakdown
description: 将已审查通过的 Plan 结合真实项目文件拆成最小充分、依赖清晰且可验证的任务；依据共享能力索引核对任务执行 Skill，生成 task.md 和计划内提交切片，不新增范围。
---

## 使用说明

调用输入准备、结果判读、失败处理和适用边界见 [references/usage.md](references/usage.md)。该说明不替代本文件中的职责、流程和输出约定。

# 实施任务拆解

## 适用场景

- `workflow-integration-plan` 已审查并批准 Plan，需要生成执行任务清单。
- 需要确定任务级 Agent/Skill、依赖、验证证据和提交切片。
- 极小改动按 Router 的 Spec 记录快路径处理时不进入本 Skill。

## Task 测试与最终 Verify 边界

每个 Task 必须独立实现并测试；Task 级测试只证明当前任务的局部完成条件，不等同最终验收。所有 Task 完成并通过各自测试后，才进入统一的最终 Verify。最终 Verify 对照 `spec.md` 验收标准审查整体结果，发现偏差必须回到 Spec 工作流，不能直接在 Verify 阶段修改后放行。

## 职责与边界

本 Skill 位于 `workflow-integration-plan` 与 `workflow-task-execution` 之间。它消费经过方案审查通过的 `plan.md`、放行后的 `spec.md` 以及真实项目文件，把实施路线拆成有依赖顺序、单一责任、可独立验证的小任务，并生成 `task.md`。`lightweight` 默认只生成一个局部、可独立验证的任务；`full` 按完整计划拆解多个任务。`prototype` 不进入本 Skill。本 Skill 不重新选择方案、不重新设计架构、不生成代码，不得修改 `spec.md` 或 `plan.md`。

### FAST 同页与标准任务文件

2.1.1 先核适用的需求与方案决定，不新增 Task 审批。核心路径优先，按依赖可见性和资源动态补位。合派只共享上下文，逐卡验权、认领、终核、交还；未获权的卡零写，阻塞仅传至依赖项。最小包只含单卡目标、必要接口、约束、前驱摘要、读写范围与验收引用，缺项按指针补读。新流程先核 H-01 需求确认、自动规格及 H-02 方案审批的同版依据，H-03 人工验收不前置。来源规则版未知不得猜测。

仅对上游放行的 `delivery_mode: FAST` 单项 lightweight，复用交接的 FAST 绝对路径。仅旧版 FAST 依次核实 H-02 规格版本、H-03 方案版本及关联规格、批准范围和方案审查结论。缺任一项即阻塞。下文的 Spec、Plan、Task 和反馈均指该页对应章节，用路径、章节 ID 和版本定位。保留四清单、唯一任务、验证、回退和独立审查；只更新任务章节，不另建 TASK- 文件。若需多任务或出现升级风险，暂停并回传 Review Gate，保留原 ID 和有效证据。

标准模式固定输出路径：

```text
<project_root>/.ai/spec-workflow-docs/TASK-YYYYMMDD-<short-name>.md
```

## 必要输入与前置检查

必要输入中的 Spec 必须使用上游交接中的实际绝对路径和文档版本；不得拼接或假定固定的 Spec 文件名。

必须读取：

1. `spec.md`：需求、约束、范围、禁止事项和验收边界；
2. `plan.md`：用户选择并审查通过的实施路线；
3. 目标项目真实文件、目录、构建配置、启动流程、日志和现有验证记录；
4. `workflow-integration-plan` 的阶段能力基线及专业或通用依据。
5. [`跨插件能力索引`](../workflow-integration-plan/references/cross-plugin-capability-index.md)，用于核实任务级 Skill 来源版本和当前可用性。

以下任一条件不满足时，保持 `阻塞`，不得生成可交付的 `task.md`：

- `spec.md` 不存在、过期或门禁状态不是放行；
- `plan.md` 不存在、状态不是 `approved`，或方案审查仍有未关闭阻塞；
- 目标项目绝对路径未确认或无法访问；
- 关键既有文件、真实依赖、接口、外部入口或验收条件无法由项目证据确认。已明确由本卡创建的文件和入口仅登记预期缺席。

如果新事实会改变 `spec.md` 的需求/约束或 `plan.md` 的实施路线，必须回传 `workflow-review-gate` 或 `workflow-integration-plan`，不得在任务拆解阶段静默修订。

## 阻塞与失败处理

需求实质变化时，仅暂停受影响的任务及其依赖链，已核实不受影响的独立任务继续。无法界定影响时先冻结可能受影响范围并补证。停止改写受影响任务的施工范围。如果变化影响 `spec.md`，必须回传 `workflow-requirements-challenge`/`workflow-review-gate`，等待最新 Spec 放行，再由 `workflow-integration-plan` 更新并审查 `plan.md`；只有新的计划通过后才能重新拆解任务。不得先修改任务清单或代码来适应尚未放行的需求。

任务拆解必须继承 [SOLID 代码施工硬门禁](../workflow-review-gate/references/solid-code-gate.md)，为每个涉及代码的任务
标注适用原则、独立验证方式和证据位置。无法拆成可验证的 SOLID 检查点时，任务保持阻塞，
不得以“实现时再判断”代替拆解。

## 执行步骤

1. 读取 Spec 的实际路径/版本和已批准 `plan.md`，提取目标、非目标、阶段、文件施工顺序、依赖、阶段级 Agent/Skill、资源约束和验收条件；若被路由为极小改动快路径则停止，不生成完整 `task.md`。
2. 读取每个任务涉及的真实项目文件和构建/测试入口，确认任务名称、文件路径、符号、前置条件和验证命令不是凭空推测。
3. 将计划拆成任务图：为每个任务分配唯一 ID，标出前置任务、可并行任务和串行边界；`lightweight` 必须证明单任务足以覆盖已放行范围，否则升级 `spec_rigor` 为 `full` 并回传 Review Gate。
4. 检查任务粒度：每个任务只承担一个可描述的结果，修改范围连续且有限，完成后能够独立验证或明确验证前置条件。
5. 为每个任务补齐执行步骤、输出物、验证方法、预期结果、失败处理和回滚方式，并从阶段级基线及共享能力索引分配一个主 Agent、必要协作 Agent、按模式适用的唯一主实现 Skill 或版本化方法及必要辅助 Skill；分配须有证据和理由。
6. 所分配的 Skill 必须在执行前从来源位置核实存在、可用且匹配；记录来源版本/commit SHA。失效或不匹配时刷新索引或选替代，不得仅凭名称分配。
7. 将 Plan 中已批准的本地里程碑提交切片映射到具体 Task 和文件范围；不得新增未授权提交范围。已纳入明确同意范围的行为变化关联原回复，不重复等待；未确认且可能影响既有行为/兼容性的 Task 必须标注“开始修改前通知并等待回复”。
8. 按依赖关系拓扑排序形成最短安全执行顺序；发现循环依赖时阻塞并回传。
9. FAST 按同页规则更新任务章节；标准模式按 [`task-template.md`](./references/task-template.md) 在 `<project_root>/.ai/spec-workflow-docs/TASK-YYYYMMDD-<short-name>.md` 生成 Task；Spec、Plan、Task 和相关工作流交付物统一存放于 `.ai/spec-workflow-docs/`。日期和短需求名沿用关联 Spec 文件名中的日期和短名称，同一需求的任务清单更新沿用原路径。保留 Spec/Plan 的实际路径和版本、来源 ID、证据路径、可信等级和未验证项。
10. 将 Task、Spec 和 Plan 交给 Task Execution 连续执行；全部任务完成后交给 Final Review 审查。

## 任务拆解规则

### 必须满足

- 一个任务只有一个主要目标和一个可观察完成结果；
- 任务有明确的输入、输出、前置条件、主 Agent、协作 Agent、实施模式、适用的主实现 Skill 或通用依据和辅助 Skill；
- 任务之间通过文件、接口、产物或验证结果交接，不通过隐含口头约定交接；
- 任务顺序由真实依赖决定，不按文档章节机械排列；
- 每个任务至少有一个静态、主机、构建、目标运行或实物验证入口；
- 验证命令必须记录绝对 `cwd`、参数、预期结果和产物位置；
- 任务必须区分 `confirmed`、`user-confirmed`、`inferred`、`unverified`；
- 任务不得越过 `spec.md` 的范围、接口、资源、并发、ISR、DMA 和生成边界。

### 不允许

- 把整个 `plan.md` 复制成一条大任务；
- 把一个任务拆成没有独立结果的伪步骤；
- 把“修改所有相关文件”“完成测试”等无法验收的笼统描述当作任务；
- 把未确认的文件、API、硬件资源或构建命令写成 ready；
- 把静态检查、主机测试或代码生成描述成目标板验证；
- 在 `task.md` 中新增需求、改变用户选择或替换 `plan.md` 的方案；
- 为了并行而让两个任务同时修改同一资源且没有明确所有权；
- 将阻塞项隐藏在任务备注中而仍标记任务为 ready。

## 任务粒度判断

如果一个任务同时包含以下两个或更多独立结果，应继续拆分：

- 新增公共接口与实现后端；
- 修改生成配置与手工源码；
- 修改协议驱动与业务缓存/重试策略；
- 完成代码改动与完成目标板验证；
- 解决多个没有共同失败原因的错误路径。

可以保留在同一任务中的内容：同一文件内为完成一个接口契约所必需的声明、实现和最小单元验证；但必须在任务说明中写清所有权、生命周期和验证边界。

## 输出约定

```text
状态：分析中 | 待补证 | 可交付 | 阻塞
Spec 力度：<prototype | lightweight | full>
风险叠加门禁：<none | human_review | versioned | both>
输入 Spec：<actual absolute path + document version>
输入 plan.md：<absolute path>
项目路径与提交：<absolute path @ branch/commit>
已读证据：<absolute paths, commands, logs>
任务总数：<number>
关键串行链：<T-001 → T-002 → ...>
可并行组：<groups or none>
阻塞项：<none or blockers>
输出 task.md：<absolute path or not generated>
阶段级 Agent/Skill 基线：<plan.md 中的分配表>
下游执行 Skill：workflow-task-execution
下一步：<补证 / 交付 task.md / 回传 plan.md or spec.md>
```

## 输出模板与交接要求

生成文件必须遵循 [`task-template.md`](./references/task-template.md)，至少包含：

1. 元数据、输入文件、状态和可信等级约定；
2. 总体目标、非目标、任务图和关键串行链；
3. 任务索引、依赖关系和可并行分组；
4. 每个任务的目标、范围、文件、前置条件、Agent/Skill 分配、步骤、输出、验证和回滚；
5. 任务级资源/并发/ISR/DMA/内存/生成边界；
6. 任务级验收与证据记录；
7. 阻塞项、未验证项、变更回传规则和下游交接。

## 任务项固定字段

每个任务至少使用以下字段：

```text
task_id: T-###
order: <topological order>
priority: P0 | P1 | P2 | P3
work_mode: AI | AI_PARALLEL | MANUAL | HYBRID
parallel_group: <group or none>
depends_on: <直接前置 ID 列表，无依赖填 []>
read_set: <读取的相对路径及输入版本>
write_set: <允许写入的相对路径，含生成物和临时输出>
exclusive_resources: <独占设备、锁、共享缓存等资源 ID 列表>
owner: <实际主写者 ID，分配前 pending>
base_sha: <核对后的基线提交，未知时 pending>
workspace: <主工作区或独立目录的绝对路径，分配前 pending>
isolation: <shared / detached-worktree / serial>
result_version: <验证后的提交或差异摘要及证据引用，未验证时 pending>
title: <one-line result>
objective: <single observable outcome>
source_plan_ids: <plan IDs>
source_spec_ids: <spec/checklist IDs>
owner_agent: <canonical primary agent>
support_agents: <canonical agents or none>
owner_skill: <专业模式唯一 canonical ID，其他模式 null，待核 pending>
mode: <professional / general / MANUAL / HYBRID / blocked>
outputs: <自建入口、测试、生成物及归属>
method: <版本化实施依据与证据引用>
supporting_skills: <canonical supporting Skills or none>
allocation_evidence: <plan/spec/project evidence and reason>
scope: <in-scope files and behavior>
non_scope: <explicitly excluded>
dependencies: <task IDs and external prerequisites>
preconditions: <confirmed facts/configuration>
steps: <ordered execution steps>
outputs: <files/artifacts/state>
verification_level: static | host | build | target | physical
verification_command_or_condition: <absolute cwd + command or hardware condition>
expected_result: <observable pass condition>
failure_handling: <diagnosis/retry/degrade/return path>
rollback: <reversible action>
confidence: confirmed | user-confirmed | inferred | unverified
status: ready | in_progress | waiting_human | stopping | cancelled | pending_integration | blocked | not-run | pass | fail
blockers: <none or blockers>
```

## 多会话认领与交接

按[增量交接与计量](../workflow-task-execution/SKILL.md#增量交接与计量)为每卡指明必要章节、前驱版本及证据位置。区分正文读取与完整性扫描，缺少可靠区间时不承诺节省读量。

任务拆分与续作均按 [Router 恢复规则](../workflow-requirements-router/SKILL.md) 核对当前范围。按项目、需求 ID、任务 ID 定位权威记录，区分计划角色与实际写入者。只读查询不产生认领。

- 主编排者通过现有独占锁或原子条件更新取得唯一写入权，复核审批、owner 和输入版本后再写入认领标识、工作区及新版本。两个会话同时看到相同旧版本时，至多一个会话可以认领；另一方重读最新状态，仅暂停冲突范围。普通文件读后再写不保证互斥，无法证明独占时停止竞争写入，等明确交接。
- 切换负责人前核对已保存的变更、证据和待办，未确认停写时不得因超时或目录丢失重派。每次回写核对认领标识和记录版本，过期回报隔离复核，不覆盖他人结果。完成交接后复查差异与可见性，再释放依赖。

## 交付优先级与实验准备

P0 对应核心目标，P1 只用于必要正确性、安全和回归，必须标明依据的批准需求或验收 ID。P2、P3 只登记建议，确认实施后按新范围单独安排，不占用核心资源或延迟本轮交付。旧任务缺优先级时沿批准范围和原顺序执行，不擅自扩展。每个实验任务准备可复现的激励、采集信号与采样配置、参考结果、判定和停止条件、产物位置、执行主体及最小回传数据。先检查实际可用性，按需给出人工操作步骤。

## 按证据拆分任务

```json
{"wf21":1,"stage":"breakdown","source":"workflow-task-breakdown","action":"split","ruleVersion":"2.1.0","binding":["project","task","version","actor","inputDigest","mode","write_set"],"grantsImplementation":false}
```

1. 先核项目键、根、输入摘要、规格和计划版本。宿主对旧任务调用 [recovery.js](../workflow-task-execution/scripts/recovery.js) 的 `recover({ source, project, target, currentDigest, changes })`。保留原顺序、锁、批准范围及未知字段。旧依赖名只做内存映射到 dependsOn，缺分组不推断并发。`actions[id]` 只表示当前首项，必须完整保留 `requiredActions[id]` 并按序处理。消除当前影响后重算剩余动作，再核操作权。不得以 H-02 覆盖重开，也不得用补字段代替复验。持锁或在途先等停写，映射变化只重绑受影响项，路线或判据改变分别退 H-03 或 H-02。预览不派工。
2. 将每个真实输入列进 read_set 并标来源与版本，含测试夹具、模板、生成输入和前驱结果。自建工程、构建或测试入口列入 outputs 和 write_set，不得列为自身依赖。读取本人待修改文件的旧版时只允许明确前像。发现隐含依赖就停消费者、补边重审并重算任务图。按[冻结契约](../workflow-task-execution/references/execution-policy.md) 复用已定版独立样例，禁止读取其他在途版本。
3. 按路径把 task_id、depends_on 映射为 id、dependsOn。宿主调用 [lifecycle.js](../workflow-task-execution/scripts/lifecycle.js) 的 `assessLifecycle({ project, task, state, actor, phase, canInspect, canWrite, toolReady, checkpoint, checks })`。precheck 核自建归属、目录和检查权，create 只规划受权补缺，verify 列真实入口与独立验证。缺失显式 null，用户同名差异先保全。空仓无提交允许预检，不支持隔离时按安全串行或暂停。
4. 对每项实际绑定调用 [qualification.js](../workflow-task-execution/scripts/qualification.js) 的 `qualify(snapshot)`，stage 为 breakdown，operation 为 split。逐项列七项凭据、资源及独立验法，记录 mode、gaps、recovery、qualified 与 actionAuthorized。优先有证专业技能。仅宿主明确无适配技能且七项齐时用 general，真实实例、规范和方法须可复验。旧记录无模式沿用专业门禁。人工或混合列操作者、输入、步骤、预期、停止与交还条件。候选未实证保持 pending，缺必要工具、验法或互斥条件不可 ready。拆分不授予实施权限。
5. 校验实际规范路径、别名、目录覆盖、缓存、临时区及独占许可。共享父目录缺失时计划以真实父路径短锁建目录，复查非链接、幂等创建再释放，子文件分别独占，不删除共享父目录。共享设备不能靠隔离消除竞争。仅路径冲突可另获授权隔离。真实依赖排序，前驱结果接入可见才重评。

## 并行资格与就绪判定

未绑定主体保留 candidateOnly。先只读 prequalify，禁止从候选、预核或方案审批推导实施权。正式执行前按执行契约核当前授权、原子认领及 qualify 终核。路径用 scopesOverlap 覆盖父子和别名，无法证明互斥时仅可证独占才串行。

1. 对照批准范围解析依赖。旧任务沿用前置任务、dependencies、owner_agent 和文件清单；缺并行字段或未明确分组时按原顺序串行，不强制重写。缺少必要依赖证据、ID 重复、循环、字段互相矛盾或审批过期时阻塞相关任务并回传。空集合表示已核实为空，缺失和 pending 不能当作空集合。
2. 仅当前置均通过验证且对应 result_version 对下游实际可见、其余前提满足时才能标记 ready。失败、取消、未验证、失效或不可见的结果不得释放下游。parallel_group 仅用于标记可重叠机会。例如 A、B 均就绪且互不依赖，可列为并行候选；C 依赖 A，A 通过且结果可见前 C 不得派发。A 满足条件后重评 C，无需等无关的 B 完成。
3. 派发前核对实际 owner 与 owner_agent 角色、工作区和基线。将路径规范化后检查写写、读写、目录覆盖及生成物冲突，核对独占资源。无冲突可共享目录；可隔离的路径冲突采用各自的 Git worktree（detached HEAD），不得创建任务分支。真实数据依赖和独占资源仍须排序。无法核实隔离、能力或收益则安全串行，无法安全执行则阻塞。
4. 主编排者可并行派发互不冲突的就绪任务。每个执行者同时只主写一个任务，每个任务同时只有一个主写者。交接须先确认旧执行者停写并复核差异，再更新 owner。子任务仅返回本项差异和证据；主编排者独占共享状态写入，核实结果归属与可见性后再更新下游。

## 交接关系

- 只有 `task.md` 状态为 `可交付`，且所有 ready 任务都能追溯到 `spec.md`、`plan.md` 及阶段级 Agent/Skill 基线时，才交给 `workflow-task-execution`；
- `workflow-task-execution` 遵循上述就绪判定与主写边界，不得跳过前置任务；在 `auto_until_final_check` 模式下，当前任务通过 AI 审查和验证后重新评估就绪集，无需用户逐项确认；
- 新事实不改变范围时，回填对应任务和 `task.md` 并保留证据；
- 新事实改变范围、接口、层归属、用户选择或验收标准时，停止执行并回传上游；
- 代码、补丁或 diff 完成后，交接 Spec 实际路径/版本、`plan.md`、`task.md`、运行记录和最终变更集给 `workflow-final-review`；Review 通过后由其交接 `workflow-acceptance-feedback`。

## 安全与边界

- 不生成或修改业务代码；
- 不替用户选择方案；
- 不重新审查需求门禁，不替代 `workflow-review-gate`；
- 不重新设计或扩大 `plan.md`；
- 不直接调用实现层 Skill 或执行代码；
- 不直接分发多个实现层 Skill；
- 不把低等级验证表述为高等级验证；
- 不在插件仓库内生成目标项目的 `task.md`，固定写入目标项目文档目录。
