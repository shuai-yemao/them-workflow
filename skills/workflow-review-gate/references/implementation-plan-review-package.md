# 实现方案审查包

> 标准模式下，本包由 `workflow-review-gate` 在代码前审查阶段产出，是 `lightweight/full` 请求的四张清单审计记录；审查放行后，按风险力度整合出的 `spec.md` 是下游 Skill 的正式需求/约束输入。`workflow-integration-plan` 后续生成的 `plan.md` 是经过方案审查的实施计划输入。四张清单（工程现状表、文件施工清单、代码生成约束清单、验收测试清单）只保留在本包内，不分别输出到实际工程。`prototype` 只在 RCP 中记录目标、临时边界、有效期和不承诺项，不生成本包和正式 `spec.md`。不得以未引用工程证据的方案文字代替本包，也不得写入插件仓库内部。

## 文档落盘前置条件

- `项目路径与提交` 必须记录用户明确提供或 Router 已确认的目标项目绝对路径。
- 标准模式的 Spec、Plan、Task 和相关工作流交付物统一存放于 `<project_root>/.ai/spec-workflow-docs/`。文件名分别为 `SPEC-YYYYMMDD-<short-name>.md`、`PLAN-YYYYMMDD-<short-name>.md`、`TASK-YYYYMMDD-<short-name>.md`；日期和短需求名沿用关联 Spec，同一需求更新时沿用原路径。四张清单只存在于 `Review-Package` 章节中，不生成独立项目文件。
- 不得使用 Skill 目录、插件仓库、`process.cwd()` 或当前会话目录替代 `<project_root>`。
- 项目路径缺失、歧义或不可访问时，状态为 `待补证/阻塞`，一次只向用户询问项目绝对路径，不生成插件内占位文件。

## 元数据与输入

| 字段 | 内容 |
|---|---|
| request_id | `<RCP request_id>` |
| 项目路径与提交 | `<absolute path> @ <commit/branch>` |
| 审查状态 | `审查中` / `待补证` / `可交接` / `阻塞` |
| 输入 RCP | `<absolute path or artifact id>` |
| 既有需求实现方案 | `<absolute path or artifact id>` |
| 已读工程证据 | `<absolute path, command, log or configuration>` |
| 参与 Agent | `<embedded-lead + assigned specialist agents>` |

可信等级只能使用：`confirmed`、`user-confirmed`、`inferred`、`unverified`。所有 `inferred` 与 `unverified` 的实施相关项必须在本包末尾形成补证问题和阻塞项。

## 0. 澄清回填记录

先按[同源条目与证据约定](../../workflow-requirements-router/references/rcp-template.md)核实项目事实。只有证据不能解决的关键用户决定才回交 Router 按原预算补问，证据充分时不重复提问。用户回答后：

1. 回填本表：补证项、决策、可信等级（标记 `user-confirmed`）、影响；
2. 同步回填 RCP 对应约束域——本表与 RCP **不可分叉**；
3. 用户决定不替代技术验证。未决项仅阻塞相关范围及其依赖，缺失的事实证据须单独补齐。

### 同版落盘与回读

FAST 在同页按[审批顺序](../SKILL.md)记录。先核项目键、请求、规则版本和输入摘要，再分别绑定展示版本、适用范围、用户原话或自动检查依据、生效时间、结果与失效原因。每次回读核对历史分项决定，不得覆盖或丢失。展示后发生变化仅追加差异并重核受影响项，禁止把旧回复套到新版本。 同一回复原话只存一次，各决定按稳定 ID 引用并分别核权。复用同页已核对的完整预览，缺失则补齐正文，后续仅补差异及新证据。不得仅留聊天链接。

1. 核对 request_id、需求 ID、requirements_revision 与 confirmed_revision、决定原话和范围。保留获确认的同源摘要，完整可复制提示词写入 Standard Spec 需求章节下独立「专业提示词」小节或 FAST 同页版本区。保留来源、差异、替代关系、失效原因和旧批准。新聊天应仅凭有效正文复述执行边界，不依赖聊天历史。
2. 冻结 H-01 输入，独立回读两段正文，逐项比对决定、事实、限制、非目标、反例和验收引用。仅内容与版本均匹配才记录 pass。可用 [reconcileEvidence](../../workflow-task-execution/scripts/recovery.js) 核两份清单的需求、条目、模式、版本、输入摘要与实测状态，不用它代替正文审查。缺失、重复、错版或摘要漂移时停止交接并回源，不能补造批准。
3. 正式文档登记不等于团队模板授权。未授权时模板零写入，获准后仍须核脱敏差异、目标及回读结果。任何提示词均不扩大执行权。

以下仅为两种模式各自的合成回读示例，实际记录取自目标文档，禁止从预期复制或据样例放行。

```json
{"gateReadback":{"path":{"Standard":"Standard Spec 需求章节下独立「专业提示词」小节","FAST":"FAST 同页版本区"},"items":["summary","prompt"],"example":{"requirement":"R1","version":"v2","inputDigest":"d2","status":"pass"}}}
```

| 补证项 | 决策 | 可信等级 | 影响 |
|---|---|---|---|
| `<待确认约束或事实>` | `<user decision>` | `user-confirmed` | `<scope effect>` |

## 1. 工程现状表

| ID | 已知事实 | 证据（文件/配置/命令） | 可信等级 | 影响范围 | 待确认项或补证动作 |
|---|---|---|---|---|---|
| F-01 | `<fact>` | `<relative/path:line or command>` | `<confirmed>` | `<layer/file/test>` | `<none or next action>` |

## 2. 文件施工清单

| ID | 动作（新增/修改/不建议动） | 文件或目录 | 所属层 | 施工内容与理由 | CubeMX 可能覆盖项 | 前置事实 | 责任 Agent | 状态 |
|---|---|---|---|---|---|---|---|---|
| W-01 | `<新增>` | `<relative path>` | `<APP/Middleware/OS/BSP/Core/Driver>` | `<work and evidence>` | `<.ioc/generated file/USER CODE boundary/否>` | `<F-01>` | `<agent>` | `<ready/blocked>` |

禁止把 CubeMX 生成文件的 USER CODE 区域外修改列为可施工项；生成边界未知时必须标为 `blocked`。

## 3. 代码生成约束清单

| ID | 约束类别 | 已确认约束 | 证据 | 禁止事项 | 未决项 | 状态 |
|---|---|---|---|---|---|---|
| G-01 | `<接口/依赖/并发/ISR/生成边界>` | `<constraint>` | `<F-01>` | `<forbidden call or edit>` | `<none or question>` | `<ready/blocked>` |

至少覆盖允许接口与依赖、禁止跨层调用、并发/ISR 限制、生成文件与 CubeMX 边界；OSAL、Core 公共头或平台绑定缺失时必须写为未决，不得假定 API 可编译。

## 4. 验收测试清单

| ID | 证据等级 | 验收项 | 命令/条件 | 预期结果 | 责任 Agent | 当前状态 | 产物或阻塞项 |
|---|---|---|---|---|---|---|---|
| V-01 | `<静态/主机/构建/目标运行/实物>` | `<criterion>` | `<absolute cwd + command or hardware condition>` | `<observable pass condition>` | `<agent>` | `<not-run/pass/fail/blocked>` | `<artifact or blocker>` |

静态、主机、构建、目标运行和实物证据必须分开记录；较低等级证据不得代替较高等级结论。

## 审查结论与下一轮交接

### 版本差异与动作核验

此处在原交接章节内登记。每次变化保留旧版与新事件，禁止覆盖历史。无变化仍核原件、限制和适用性。

| 项目键及对象版本 | 来源与目标摘要 | 变化种类及受影响 ID、下游 | 保留项与回审入口 | 主体、动作、允许路径 | 用户原话、有效期及撤销 | 资格缺口与独立复核 | 操作权及停点 |
|---|---|---|---|---|---|---|---|
| 待核 | 待核 | 待核 | 待核 | 待核 | 待核 | 待核 | 未授权 |

以下为独立合成样例，实际审查只引用项目中的真实记录。首例核对已有资格但没有实施权的状态。次例从 input 出发，逐次令 changes 只有一项，id 为 a，kind 取 impact 的键，验证 a、b、c 受影响，d 保留有效证据。不得用样例发权。

```json
{"gateSample":{"stage":"gate","ruleVersion":"2.1.0","project":"A","task":"a","version":"v1","actor":"worker","inputDigest":"s1","mode":"general","write_set":["a.md"],"operation":"implement","orchestrator":"coordinator","method":"rules@1","standard":"local@1","verifier":"independent","verification":"replay","lock":"example-lock","risk":"local","rollback":"preserve","cap":{"identityAndPermission":true,"method":true,"tools":true,"standard":true,"verification":true,"ownership":true,"rollback":true},"host":{"actor":"worker","role":"implementer","active":true,"permitted":true,"current":true,"specialist":null,"method":"rules@1","standard":"local@1","verifier":"independent","independent":true,"required":["tests"],"resources":{"tests":{"state":"available","evidence":"sample"}},"lock":"example-lock","writable":["a.md"],"safety":"verified"},"grant":null}}
```

```json
{"gateRecovery":{"input":{"source":{"project":"A","digest":"s1","version":"v1","tasks":[{"id":"a"},{"id":"b","dependsOn":["a"]},{"id":"c","dependsOn":["b"]},{"id":"d","state":"pass","evidenceValid":true}]},"project":"A","currentDigest":"s1","target":"2.1"},"impact":{"mapping":"rebind","verification":"reverify","route":"H-03","criteria":"H-02","scope":"H-02"}}}
```


| 分类 | 方案项 | 审查结论 | 证据或风险 | 所需动作 |
|---|---|---|---|---|
| 可采用 | `<proposal item>` | `<why it is valid>` | `<evidence>` | `<carry to checklist>` |
| 需修订 | `<proposal item>` | `<required correction>` | `<conflicting or incomplete evidence>` | `<revision>` |
| 阻塞风险 | `<proposal item>` | `<why code generation is prohibited>` | `<inferred/unverified fact>` | `<specific evidence question>` |

**2.1.1 变更回审。** 旧 gateRecovery 的编号仅用于旧链，禁止把旧结果直接写入新审批。新链按变更原因定位下列决定，映射不授予实施权。

```json
{"review211":{"ruleVersion":"2.1.1","legacy":"2.1.0","impact":{"requirement":"H-01","scope":"H-01","criteria":"H-01","route":"H-02"}}}
```

**规格门禁判定：** 新链 H-01 需求确认后四表自动审查，记录通过或阻塞补证。仅旧版： `可提交 H-02 用户审查` / `阻塞补证`。不得直接分发实施或终审。

只有实施相关事实均为 `confirmed` 或 `user-confirmed`，且四张表没有未关闭阻塞项时，才能选择前者。若发现新事实，退回 `workflow-review-gate` 更新本审查包。

### FAST 单页记录

仅在 [风险分级](../../workflow-requirements-router/references/spec-rigor-by-risk.md) 允许且用户明确选择时使用。以下 spec.md、plan.md、task.md 及反馈均映射至同一 FAST 正文。下文单独 Spec 落盘路径仅适用于标准模式。

1. 保留需求 ID、原话、提示词、摘要与整体确认、范围和非目标。按上文 1–4 顺序精简四表，稳定 ID、证据引用和阻塞项不可删；不适用项写明理由。保留 3–5 条验收标准、风险及回滚。
2. 展示最小方案、文件边界、单项任务依赖和状态。下表适用 2.1.1。H-01 与 H-02 均须有对应版本和范围的有效决定，实施前另核资格和动作权。H-03 不作为开工条件。旧链单独沿用原 H-02 规格、H-03 最小方案双审批，不改写编号。
3. 记录验收实验、实际证据、独立审查结论、人工反馈与下一步。复用已有条目，不重复抄写。升级时保留原 ID 和转交位置，不继续双写。

| 门禁 | 对象与版本 | 授权范围与回复依据 | 状态 |
|---|---|---|---|
| H-01 | 同版专业提示词、摘要及验收标准 | 需求确认原话 | pending |
| H-02 | 最小方案、既有行为影响及关联规格版本 | 方案审批原话 | pending |
| H-03 | 实际交付版本及验收反馈 | 用户实测原话 | pending |

## 5. 四份清单审计章节（不单独落盘）

`lightweight/full` 请求的四张清单必须保留在本 `Review-Package` 中，作为四个审计章节，并在审查放行后按力度整合为下游正式输入 `spec.md`。不得将它们分别输出为四个 Markdown 文件：

| 审计章节 | 章节名称 | 必须包含 |
|---|---|---|
| 工程现状表 | `## 1. 工程现状表` | 工程事实、证据位置、可信等级、影响范围、待确认项 |
| 文件施工清单 | `## 2. 文件施工清单` | 新增/修改/不建议动、所属层、施工理由、生成边界、责任 Agent、状态 |
| 代码生成约束清单 | `## 3. 代码生成约束清单` | 接口/依赖、禁止跨层调用、并发/ISR、生成文件边界、未决约束 |
| 验收测试清单 | `## 4. 验收测试清单` | 证据等级、验收项、命令/条件、预期结果、责任 Agent、状态、产物/阻塞 |

四个章节的元数据必须包含：

```text
request_id:
项目路径与提交:
审查状态:
输入 RCP:
已读工程证据:
可信等级约定:
```

四个章节必须与 `Review-Package` 同步更新；任何事实等级变化、新证据、阻塞关闭或验收状态变化，都必须同步回写对应章节和本包。目标项目路径缺失、歧义或不可访问时，不生成 `spec.md`，状态保持 `待补证/阻塞`。

## 6. 下游 `spec.md` 整合输出

标准模式下对 `lightweight/full` 请求，关键需求确认、四张清单审查完成后必须将其整合为目标项目 `.ai` 下的 Spec 文件：

```text
<project_root>/.ai/spec-workflow-docs/SPEC-YYYYMMDD-<short-name>.md
```

Spec 必须先提供快速审查摘要（目标、范围、关键行为、验收、风险、待确认项），再按以下顺序整合正文，并保留原清单 ID、证据位置、可信等级和状态：

1. 元数据、RCP 状态、澄清回填和质疑结论；
2. 工程现状与已确认事实；
3. 文件施工范围、所属层和责任 Agent；
4. 代码生成约束、禁止事项和资源/并发/ISR/DMA 边界；
5. 验收测试清单、证据等级、命令/条件和预期结果；
6. 可采用项、需修订项、阻塞风险和代码阶段判定；
7. 下游交接契约、未验证项和回传规则。

Spec 只能由四张清单整合生成，不得引入清单之外的新需求或未标记的推测。`lightweight` 只保留范围、非目标、3–5 条验收标准、风险和回滚；`full` 保留完整约束、计划交接和验证证据。文档内递增版本并保留 Git 历史；同一需求不得另起新路径。门禁阻塞时可以生成状态为 `阻塞` 的审查草稿，但不得交给下游 Skill；只有门禁放行后，Spec 才能作为正式施工输入。`prototype` 不生成占位 Spec。任何新事实或事实等级变化都必须先回写四张清单和本 `Review-Package`，再更新 Spec。
