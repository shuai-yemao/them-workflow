# 集成实施计划（plan.md）

> 本模板由 `workflow-integration-plan` 按 `spec_rigor` 和风险生成。用户有初始方案时先优化；没有时引导用户共创。只有存在重要真实取舍时才填写备选方案，不强制 A/B；`prototype` 不生成本文件。
>
> `spec.md` 是需求与约束依据；本文件是用户选择并审查通过后的实施路线。不得在本文件中新增 `spec.md` 之外的需求、硬件前提或验收标准。
> 标准模式正式文件路径：`<project_root>/.ai/spec-workflow-docs/PLAN-YYYYMMDD-<short-name>.md`；Spec、Plan、Task 和相关工作流交付物统一存放于 `.ai/spec-workflow-docs/`；日期和短需求名沿用关联 Spec，版本更新沿用原路径。

> 2.1.1（Standard 与 FAST）按 H-01 需求确认、H-02 方案审批、H-03 人工验收记录。方案批准不授予实施或 Git 权限。在方案审批中先列用户思路，再列优化取舍、既有行为影响和验收实验；逐项关联明确回复。已同意范围不重复等待，新增越界影响暂停相关项，先告知并等待回复。

## FAST 单页适配

仅在上游已选择 FAST 并满足轻量单项条件时使用。沿用实际 FAST 文件和四表。将下列最小内容写进原页，复用证据 ID，后续标准模式章节不重复落盘。

- 目标、边界、用户原方案与 AI 优化差异、回滚、唯一任务依赖和责任、验证实验与独立审查入口。
- 复用 Review Gate 的同页审批表。新版先核同版需求与自动规格、方案及其授权范围，验收留待交付。仅旧版 H-02 记录规格版本、范围、结论和回复依据；H-03 记录方案版本、关联规格版本、范围、结论和回复依据。任一缺失、仅部分批准或版本不匹配均不得派发。仅一条回复明确同时批准两部分时，允许引用同一回复。
- 计划内本地提交范围若无则写 none。保留既有行为通知门禁和独立授权，禁止把“使用快速模式”记为批准。

## 1. 元数据与状态

| 字段 | 内容 |
|---|---|
| request_id | `<REQ-...>` |
| 生成时间 | `<YYYY-MM-DDTHH:mm:ss+08:00>` |
| 计划版本 | `<v0.1>` |
| 计划状态 | `selected` / `reviewing` / `approved` / `blocked` |
| 项目路径 | `<目标项目绝对路径>` |
| 正式 Plan 路径 | `<project_root>/.ai/spec-workflow-docs/PLAN-YYYYMMDD-<short-name>.md` |
| 分支/提交 | `<branch or commit>` |
| 输入 Spec | `<actual absolute path + document version>` |
| 输入 Review-Package | `<absolute path or artifact id>` |
| Spec 力度 | `lightweight` / `full` |
| 风险叠加门禁 | `none` / `human_review` / `versioned` / `both` |
| 用户初始方案 | `<摘要或 none>` |
| 优化后方案 | `<摘要>` |
| 备选方案 | `<none 或 A/B；仅重大真实取舍填写>` |
| 方案确认人 | `<user>` |
| 用户审查状态 | `awaiting_user_review` / `approved` / `rejected` |
| 方案审查结论 | `通过` / `需修订` / `阻塞` |
| 时限目标 | `<small: 5 min / large: 40 min; wall clock>` |
| 计时开始 | `<request received timestamp with timezone>` |
| 最迟交付 | `<deadline timestamp with timezone>` |

## 2. 一句话说明

- 要解决的问题：`<plain-language problem>`
- 计划做什么：`<plain-language implementation summary>`
- 明确不做什么：`<non-goals>`
- 预期结果：`<observable result>`

## 3. 输入依据与工程事实

| ID | 事实或约束 | 证据（文件/配置/命令） | 可信等级 | 对计划的影响 |
|---|---|---|---|---|
| E-01 | `<fact or constraint>` | `<relative/path:line or reproducible command>` | `confirmed` / `user-confirmed` | `<impact>` |

`spec.md` 中的事实、清单 ID 和证据位置必须保留；新增项目事实必须经过当前工作区验证并标记可信等级。

## 4. 用户方案与备选取舍

先记录原始决定，再记录 AI 的提议。没有方案时写明主动调研的来源，部分方案保留不足之处，不替用户填入假想参数。

| 用户目标、做法与约束 | AI 保留点、补充或修改 | 通俗解释及证据 | 收益、代价和风险 | 实验 ID 与待确认项 |
|---|---|---|---|---|
| `<原意与来源>` | `<具体差异>` | `<原理和直观例子>` | `<用户可观察的影响>` | `<关联 §11>` |

默认只写一条优化路线。只有存在会显著改变改动范围、兼容性、风险、资源、验证成本或回滚方式的真实取舍时，才填写以下备选项；否则标记 `none` 并省略空白 A/B 内容。

### 有真实取舍时的方案 A：`<name>`

- 适用场景：`<when to use>`
- 做什么：`<plain-language summary>`
- 主要改动：`<layers/directories/file types>`
- 优点：`<pros>`
- 缺点：`<cons>`
- 成本：`<implementation and verification cost>`
- 风险：`<risks>`
- 验收方式：`<verification levels and conditions>`
- 回滚方式：`<rollback>`

### 有真实取舍时的方案 B：`<name>`

- 适用场景：`<when to use>`
- 做什么：`<plain-language summary>`
- 主要改动：`<layers/directories/file types>`
- 优点：`<pros>`
- 缺点：`<cons>`
- 成本：`<implementation and verification cost>`
- 风险：`<risks>`
- 验收方式：`<verification levels and conditions>`
- 回滚方式：`<rollback>`

### 方案对比（可选，注明未采用原因）

| 维度 | 方案 A | 方案 B | 结论依据 |
|---|---|---|---|
| 易理解程度 | `<评价>` | `<评价>` | `<evidence>` |
| 改动范围 | `<评价>` | `<评价>` | `<evidence>` |
| 实现复杂度 | `<评价>` | `<评价>` | `<evidence>` |
| 运行时资源 | `<评价>` | `<评价>` | `<evidence>` |
| 架构风险 | `<评价>` | `<评价>` | `<evidence>` |
| 可验证性 | `<评价>` | `<评价>` | `<evidence>` |
| 回滚难度 | `<评价>` | `<评价>` | `<evidence>` |
| 后续扩展性 | `<评价>` | `<评价>` | `<evidence>` |

### 用户选择

```text
selected_option: optimized-user-plan | A | B | compact
decision_owner: user
decision_rationale: <用户确认/选择理由>
rejected_option: <A | B | none>
new_constraints: <选择引入的新约束；没有则填 none>
```

## 5. 选定方案概览

- 选定方案：`<优化方案 / 共同设计 / 真实备选 ID>`
- 选定原因：`<plain-language rationale>`
- 与 `spec.md` 的一致性：`<how scope and constraints are preserved>`
- 施工边界：`<in-scope>`
- 非目标：`<out-of-scope>`
- 主要风险：`<risks>`

## 6. 分层、调用链与接口边界

```text
App → Service → Platform ← Impl → Vendor
```

- 目标调用链：`<confirmed call chain>`
- 各层职责：`<App/Service/Platform/Impl/Vendor responsibilities>`
- 允许依赖：`<allowed dependencies>`
- 禁止依赖：`<forbidden dependencies>`
- Wrapper/Port/Driver/Handle/Handler 边界：`<when applicable>`
- 接口输入、输出和所有权：`<ownership and lifetime>`
- 阻塞、线程安全和可重入性：`<contract>`

## 7. 文件施工顺序

| ID | 阶段 | 动作 | 文件或目录 | 所属层 | 施工内容与理由 | 责任 Skill | 前置条件 | 生成/覆盖边界 | 状态 |
|---|---|---|---|---|---|---|---|---|---|
| P-01 | `<1>` | `新增/修改/不修改` | `<relative path>` | `<layer>` | `<what and why>` | `<专业技能或实施依据>` | `<dependency>` | `<CubeMX/USER CODE/生成边界>` | `ready/blocked` |

施工顺序必须能从前置条件和依赖关系复现；不得把未确认的文件、目录或 API 写成 ready。

## 8. 阶段计划与交接

列出权威章节、版本、必要前驱和失效条件。涉及效率目标时按[增量交接与计量](../../workflow-task-execution/SKILL.md#增量交接与计量)注明可观测范围、对照输入、等待条件及质量判据。

| 阶段 | 目标 | 输入 | 输出 | 完成条件 | 交接对象 |
|---|---|---|---|---|---|
| 1 | `<goal>` | `<inputs>` | `<artifacts>` | `<observable condition>` | `<skill/agent>` |

## 8A. 下游执行 Agent 与 Skill 基线

每阶段列候选，每卡仅一名主写。专业模式绑定唯一主实现 Skill，通用模式列版本化方法，人工或混合模式附交接单。辅助 Skill 不写入。旧任务未列模式时按原专业路径核对。

| 阶段 | 候选角色 | 实际实例及独立人 | 模式与专业依据 | 必需工具及实测证据 | 工程状态、入口及归属 | 风险与回退 | 独立验法 | 资格缺口及待批动作 |
|---|---|---|---|---|---|---|---|---|
| P-01 | 工具链工程师 | 待核 | 候选方法与版本待核 | SDK 版本、许可、观察时间待核 | 空目录，D1 自建 demo.csproj | 局部，只恢复自有差异 | 独立构建、测试与签认 | 未探测，实施待批 |

另附项目、任务、版本、输入摘要、写集、标准、锁、协作与辅助项、索引来源和失效条件。分别列预检、创建和验收，不用未来文件作为启动条件。以下为合成对照。候选未核时只填 candidateOnly。snapshot 示范另一位已核主体，资格齐备但没有实施授权。profiles 列独立验法，混合工程另存各层实测与未验范围。生成实际计划时用项目证据替换，不复制示例身份。

```json
{
  "wf21": 1,
  "candidateOnly": {"candidate":"writer-A","actor":null,"status":"pending"},
  "snapshot": {
    "stage":"plan","operation":"plan","ruleVersion":"2.1.0","project":"demo","task":"D1","version":"v1",
    "inputDigest":"d4467ea606ef5358083d4adcb0ef66a76b2293ae3a7922557fa80a5cff23ec13",
    "mode":"general","actor":"worker-B","verifier":"checker-C","orchestrator":"planner",
    "method":"build-guide@1","standard":"project@1","verification":"independent build and test",
    "write_set":["demo.csproj"],"lock":"scope-1","risk":"local","rollback":"preserve user changes",
    "cap":{"identityAndPermission":true,"method":true,"tools":true,"standard":true,"verification":true,"ownership":true,"rollback":true},
    "host":{
      "actor":"worker-B","role":"implementer","active":true,"permitted":true,"current":true,"specialist":null,
      "method":"build-guide@1","standard":"project@1","independent":true,"verifier":"checker-C",
      "lock":"scope-1","writable":["demo.csproj"],"required":["sdk"],
      "resources":{"sdk":{"state":"available","evidence":"sdk-probe-1"}},"safety":"verified"
    }
  },
  "profiles":{
    "C#":{"required":["build","test","signed"],"reference":"独立构建并复跑已知输入测试"},
    "Python":{"required":["run","test","signed"],"reference":"在指定解释器重放已知输入与异常样本"},
    "data":{"required":["format","units","run","independentFormula","invalidData","signed"],"reference":"按单位和独立公式核对 CSV 结果。电流列要求 A，分别注入非有限值及错误单位，确认拒绝且不输出正常结果。","reject":[{"sample":"NaN,A","reason":"non-finite"},{"sample":"2,V","reason":"expected-A"}]},
    "document":{"required":["inputs","links","content","signed"],"reference":"回查原件、失效链接和内容差异"},
    "MATLAB":{"required":["license","run","numeric","signed"],"reference":"核许可并对照独立数值基准与容差"},
    "Simulink":{"required":["license","compile","solver","sampling","signals","signed"],"reference":"核模型编译、求解器、采样及基准波形"},
    "mixed":{"required":["layers","interfaces","integration","signed"],"reference":"分层测试后对照跨层接口、单位和联合回放"}
  }
}
```

## 8B. 本地里程碑提交点

仅列出单一目标、范围明确且可独立回滚的本地提交切片。用户批准 Plan 即授权这些切片在声明范围内调用 `them-project-management/git-change-commit` 创建本地提交；不授权 push、merge、rebase、tag 或超范围暂存/提交。

| commit_id | 关联阶段/Task | 目标与实现功能 | 允许文件范围 | 触发条件 | 是否可能影响既有行为/接口 | 用户等待门禁 | 本地提交预授权 |
|---|---|---|---|---|---|---|---|
| C-01 | `<P-01/T-001>` | `<功能>` | `<精确路径或已批准范围>` | `<slice complete>` | `否/是` | `<not-required / wait-before-code>` | `仅本地 commit` |

## 9. 资源、并发与生命周期约束

- 任务、优先级、栈和周期：`<constraints>`
- 队列、通知、信号量和互斥量：`<constraints>`
- ISR 允许/禁止调用：`<constraints>`
- DMA 缓冲区、Cache、对齐和所有权：`<constraints>`
- 静态分配、内存池或堆：`<constraints>`
- 初始化、运行、错误恢复和释放顺序：`<lifecycle>`
- 超时、重试、降级和取消：`<recovery>`

## 10. 代码生成约束

| ID | 约束类别 | 必须遵守 | 禁止事项 | 证据 | 状态 |
|---|---|---|---|---|---|
| G-01 | `<layer/interface/concurrency/generation>` | `<constraint>` | `<forbidden change>` | `<spec/checklist evidence>` | `ready/blocked` |

## 11. 验收与验证计划

从同版需求引用“表面达标却不能用”的反例，逐项映射必要保障、验收 ID 与可复现检查。原判据已有但测法不足时只补验法。新增判据退回需求确认，按[反向验收分流](../../workflow-final-review/references/prompt-contract.md)处理，不能在方案中代批。

按核心需求 ID 记录初始条件与基线、输入及操作位置、受控变量、观测量和单位、阈值依据、通过与拒绝样例、停止条件、回退动作及最小回传数据。缺少关键判据时回审。可安全构造时用已知错误样例检验判据；若错误也通过则须修订实验。

| ID | 证据等级 | 验收项 | 命令/条件 | 预期结果 | 责任 Skill | 产物 | 状态 |
|---|---|---|---|---|---|---|---|
| V-01 | `静态/主机/构建/目标运行/实物` | `<criterion>` | `<absolute cwd + command or hardware condition>` | `<pass condition>` | `<skill>` | `<artifact>` | `not-run/pass/fail/blocked` |

静态、主机、构建、目标运行和实物证据必须分开记录；低等级证据不能替代高等级结论。

## 12. 方案审查记录

Plan 经适用方案批准（新版 H-02、旧版 H-03）且对应操作获权后，进入 `workflow-task-breakdown` 和 `workflow-task-execution`。里程碑提交按 8B 预授权范围执行。未获同意的既有功能行为或接口变更，必须先通知用户并等待回复；纯新增且向后兼容的改动不触发等待。

| 审查项 | 责任 Agent | 结论 | 证据 | 修订或后续动作 |
|---|---|---|---|---|
| 分层和接口 | `system-architect` | `可采用/需修订/阻塞` | `<evidence>` | `<action>` |
| 文件和数据流 | `firmware-engineer` | `可采用/需修订/阻塞` | `<evidence>` | `<action>` |
| 验收和回归 | `verification-engineer` | `可采用/需修订/阻塞` | `<evidence>` | `<action>` |
| 硬件边界 | `hardware-integration` | `可采用/需修订/阻塞/不适用` | `<evidence>` | `<action>` |
| 工具链和产物 | `toolchain-engineer` | `可采用/需修订/阻塞/不适用` | `<evidence>` | `<action>` |

### 审查结论

- 可采用项：`<items>`
- 已完成修订：`<items>`
- 未关闭阻塞：`<items or none>`
- 是否改变 `spec.md`：`否 / 是，已退回 workflow-review-gate`
- 最终结论：`通过 / 阻塞`

## 13. 回滚与失败处理

- 代码或配置回滚方式：`<rollback>`
- 中途失败后的保留状态：`<state>`
- 验收失败后的定位顺序：`<sequence>`
- 不可恢复情况：`<condition and escalation>`

## 14. 下游交接

- 正式需求/约束输入：`<actual Spec absolute path + document version>`
- 正式实施计划：`<absolute path>/.ai/spec-workflow-docs/PLAN-YYYYMMDD-<short-name>.md`
- 阶段级 Agent/Skill 基线：`<本文件第 8A 节>`
- 每项任务的唯一主写、协作 Agent、适用的主实现 Skill 或通用依据和辅助 Skill：`<由 workflow-task-breakdown 回填到 task.md>`
- 执行分配规则：`workflow-task-execution` 按依赖释放任务，逐卡复核主体、范围、权限与独占资源，互不冲突时可并行；任务通过后在 `auto_until_final_check` 模式自动继续，辅助 Skill 不直接并行改代码
- 目标文件范围：`<files>`
- 执行前必须确认：`<facts>`
- 禁止扩大：`<scope and boundary>`
- 实现完成后交接：`workflow-final-review`
- 未验证项：`<items>`
- 回传规则：`<new facts or scope changes return to workflow-review-gate>`

## 15. 当前状态与下一步

- 当前状态：`approved / blocked`
- 当前唯一动作：`<分发实现 Skill / 回传 Review Gate / 等待补证>`
- 阻塞项：`<none or blockers>`
