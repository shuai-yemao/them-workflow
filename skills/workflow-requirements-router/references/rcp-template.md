# 需求约束包（RCP）模板

> 用途：将自然语言需求整理为可审计、可补证、可交接的 Requirement Constraint Package。
>
> 使用方式：本模板只定义内部状态字段，按需使用，不生成独立 RCP 文档。Router 和 Challenge 完成补证前，状态为 `preliminary`；补证、质疑与用户整体确认完成后，才形成可交给 `workflow-review-gate` 的正式 RCP。本模板不包含方案选择字段。

## 1. 元数据

| 字段 | 内容 |
|---|---|
| request_id | `<REQ-...>` |
| 生成时间 | `<YYYY-MM-DDTHH:mm:ss+08:00>` |
| RCP 版本 | `<v0.1>` |
| RCP 状态 | `preliminary` / `awaiting_confirmation` / `challenge-complete` / `blocked` |
| 工作流状态 | `分析中` / `待补证` / `可交接` / `阻塞` |
| 项目路径 | `<目标项目绝对路径>` |
| 分支/提交 | `<branch or commit>` |
| 目标交付物 | `<代码/文档/审查/构建产物等>` |

## 1.1 Spec 力度与风险

| 字段 | 内容 |
|---|---|
| `spec_rigor` | `prototype` / `lightweight` / `full` |
| `spec_overlays` | `[]` / `[human_review]` / `[versioned]` / `[human_review, versioned]` |
| 风险原因 | `<影响范围、敏感性、不可逆性、协作复杂度、验证难度、嵌入式资源风险及证据>` |
| 最低交付物 | `<提示词 / spec.md / spec.md + plan.md + task.md + 测试等>` |
| 提问预算 | `rule_version / topics / risk_level / rationale / hard_limit / asked_count / question_ids / approved_extra`，按 request_id 跨会话延续 |
| 需求整体确认 | `requirements_revision / confirmed_revision / user_reply`，当前版本必须匹配 |
| 原始输入与补全 | 原话、必要补充、潜在遗漏及异常、可选扩展；逐项附理由、来源与可信等级 |
| delivery_mode | standard 或 FAST，记录风险依据与用户选择 |
| 操作分工 work_mode | AI、AI_PARALLEL、MANUAL 或 HYBRID，按任务复核 |
| 执行模式 | `auto_until_final_check`（2.1.1 方案通过且有实施权后生效；旧版核原 H-03 与操作权） |
| 升级触发条件 | `<跨模块、公共接口、生产化、敏感数据、关键资源等>` |
| 审批要求 | `none` / `review-gate` / `human-review` |

## 2. Agent 分析

| Agent | 分析范围 | 结论 | 证据 | 阻塞项 |
|---|---|---|---|---|
| `embedded-lead` | `<协调与冲突汇总>` | `<结论>` | `<证据位置>` | `<none or blocker>` |
| `<specialist-agent>` | `<领域>` | `<结论>` | `<证据位置>` | `<none or blocker>` |

每个 Agent 的交接摘要必须包含：`Summary`、`Evidence`、`Changed files`、`Tests`、`Artifacts`、`Blockers`、`Next handoff`。

## 3. 可信等级约定

每条事实、约束、方案依据和验收结论必须标记一个可信等级：

| 等级 | 含义 |
|---|---|
| `confirmed` | 已由项目文件、配置、日志或可复现命令确认 |
| `user-confirmed` | 用户明确回答或选择确认 |
| `inferred` | 根据已有证据推断，尚未直接确认 |
| `unverified` | 尚未验证，不能作为实现前提 |

`inferred` 和 `unverified` 不得伪装为已确认事实。影响施工范围或验收的此类项必须进入补证问题和阻塞项。

## 4. 项目背景与目标

- 当前问题：`<问题现象，不写预设实现>`
- 受影响对象：`<用户/任务/模块/硬件场景>`
- 工程影响：`<风险、成本、故障或验收损失>`
- 目标：`<希望解决的问题>`
- 成功标准：`<可观察、可测量、可复现的结果>`
- 目标交付物：`<交付物>`
- 直接范围：`<必须覆盖>`
- 明确不包含：`<明确排除>`

## 5. 工程环境与约束

### 5.1 硬件资源

| 项目 | 内容 | 证据 | 可信等级 | 影响 |
|---|---|---|---|---|
| MCU | `<型号/系列>` | `<relative/path:line or user answer>` | `<level>` | `<scope>` |
| 板卡 | `<板卡/版本>` | `<evidence>` | `<level>` | `<scope>` |
| Flash/RAM | `<容量与布局>` | `<evidence>` | `<level>` | `<scope>` |
| 时钟/供电 | `<约束>` | `<evidence>` | `<level>` | `<scope>` |
| 引脚/复用 | `<资源>` | `<evidence>` | `<level>` | `<scope>` |
| 总线/外设 | `<资源>` | `<evidence>` | `<level>` | `<scope>` |
| 测量条件 | `<串口/RTT/逻辑分析仪等>` | `<evidence>` | `<level>` | `<scope>` |

### 5.2 软件与工具链

| 项目 | 内容 | 证据 | 可信等级 | 影响 |
|---|---|---|---|---|
| OS/RTOS | `<名称与版本>` | `<evidence>` | `<level>` | `<scope>` |
| 编译器/SDK/HAL | `<名称与版本>` | `<evidence>` | `<level>` | `<scope>` |
| 构建系统 | `<命令/预设/工程文件>` | `<evidence>` | `<level>` | `<scope>` |
| 烧录/调试 | `<工具与配置>` | `<evidence>` | `<level>` | `<scope>` |
| 观测通道 | `<UART/RTT/SystemView等>` | `<evidence>` | `<level>` | `<scope>` |

### 5.3 RTOS、实时性与资源

- 任务与优先级：`<约束>`
- 任务栈：`<约束>`
- 周期与最大响应时间：`<约束>`
- 队列/通知/信号量/互斥量：`<约束>`
- ISR 边界：`<允许与禁止>`
- DMA 与缓冲区所有权：`<约束>`
- 内存分配策略：`<静态/池/堆及限制>`
- 并发与线程安全：`<约束>`

## 6. 分层与依赖约束

```text
App → Service → Platform ← Impl → Vendor
```

- App 归属：`<职责与允许依赖>`
- Service 归属：`<职责与允许依赖>`
- Platform 归属：`<能力接口、类型、错误码、对象协议>`
- Impl 归属：`<OS/BSP/MCU/Board/Driver/Handler 等具体角色>`
- Vendor 归属：`<HAL/SDK/第三方底座>`
- 允许依赖：`<依赖方向>`
- 禁止依赖：`<越层调用、原生类型泄漏等>`
- Wrapper/Port 边界：`<适用时填写>`
- 状态与资源所有权：`<创建者、使用者、释放者、生命周期>`

## 7. 功能需求

| ID | 需求 | 优先级 | 输入/触发 | 输出/结果 | 错误与恢复 | 可信等级 | 证据 |
|---|---|---|---|---|---|---|---|
| F-01 | `<需求>` | `必须/应该/可以` | `<condition>` | `<observable result>` | `<retry/degrade/report>` | `<level>` | `<evidence>` |

## 8. 非功能约束

| 类别 | 约束 | 验收方式 | 可信等级 | 未决项 |
|---|---|---|---|---|
| 实时性 | `<上限/周期>` | `<test>` | `<level>` | `<question or none>` |
| 资源 | `<CPU/RAM/Flash/栈>` | `<map/runtime check>` | `<level>` | `<question or none>` |
| 可靠性 | `<故障恢复/重试/降级>` | `<test>` | `<level>` | `<question or none>` |
| 功耗 | `<约束>` | `<measurement>` | `<level>` | `<question or none>` |
| 可观测性 | `<日志/指标/故障码>` | `<test>` | `<level>` | `<question or none>` |
| 安全/兼容性 | `<约束>` | `<test>` | `<level>` | `<question or none>` |

## 9. 优先级、依赖与阻塞

| ID | 项目 | 类型 | 前置条件 | 外部依赖 | 并行关系 | 状态 |
|---|---|---|---|---|---|---|
| D-01 | `<item>` | `必须/应该/可以/阻塞` | `<condition>` | `<dependency>` | `<parallel or serial>` | `<open/closed>` |

## 10. 人工补证记录

Challenge 阶段先读取仓库规则和项目证据，再按范围/非目标、业务规则、状态/权限、验收标准四类缺口进行分轮澄清。按 [Router 共享预算](../SKILL.md) 逐题提问，记录选项与推荐理由，回答后简短回放，再回填对应约束域。未答不视为已确认。

| ID | 类别 | 问题 | 为什么需要 | 推荐 | 用户回答 | 可信等级 | 回填字段 | 状态 |
|---|---|---|---|---|---|---|---|---|
| Q-01 | `scope/business-rule/state-permission/acceptance` | `<question>` | `<scope/acceptance impact>` | `<recommended answer or stance>` | `<answer>` | `unverified/user-confirmed` | `<RCP field>` | `待提问/已提问/已回答/已回填` |

### 核心项检查记录

每个需求 ID 按 [Challenge](../../workflow-requirements-challenge/SKILL.md) 的八项检查记录 `字段 / 值 / 状态 / 依据或不适用理由`。从同一版本生成提示词与摘要；两份表述随原始字段一起更新，不独立维护。

### 按需交接约定

沿用原条目，只传版本和变化项的定位。旧记录缺项按影响补证，不批量重建。

交接只引用原件，不另建权威状态。核对项目键、真实根、request_id、输入版本、输入摘要及规则版本，空缺或错版只暂停受影响项并回源。

| 条目 | 对齐、审查及恢复共用规则 |
|---|---|
| 决定 | 按可信项目键和 request_id 由 Router 唯一记账。Challenge 只读预算，回传决定 ID、原因、答复和受影响字段。 |
| 路由 | 记录用户选择、风险与重判理由、前后模式、题数和首轮上限。选择 FAST 不等于批准方案，实施资格和操作授权分别核验。 |
| 展示与回执 | 各项绑定展示版本、范围、决定原话、时间、结果和失效原因。2.1.1 的 H-03 为人工验收，2.0.0/2.1.0 的 H-03 为方案批准，自动规格检查不记为用户决定。 |
| 反馈与计量 | 证据指针按来源需求、反馈 ID、验收 ID 分项，项内用来源版、结果版和原始证据标识去重。注明读写区间、耗时及交互的计量来源，观测不到的指标记未知。 |
| 同源输出 | 以需求 ID 和 requirements_revision 绑定原话、决定、事实、建议、必要保障、非目标、反例与验收引用。确认前同时展示摘要和可独立复制的完整提示词，注明前置条件、动作、预期、异常、限制和验法。确认后写入 Standard 的 Spec 或 FAST 同页版本区，保留来源、版本差异、替代关系和失效原因。错版停止引用。 |
| 证据判定 | 记录主张、原始出处和定位、版本、工况、获取时间、争议。原边界实测及官方可核版本事实为 confirmed，经验与外推标 inferred 并注明独立来源数，过期、无法核实或反证未解标 unverified 并停止推荐和复用。user-confirmed 只记用户决定，不提升事实可信度。 |
| 检索成本 | 按主张记录 L0～L3 深度、升级原因、请求数（含重试）、耗时、复用命中与尝试次数及停止依据。缺少观测标不可判，不填零。 |
| 模板复用 | 先脱敏、参数化、去重，展示示例、适用范围、限制、目标位置及差异。仅获明确授权才写入并回读，拒绝时零写入，过期停用。提示词和模板均不授予执行权。 |
| 范围分类 | 分开记录交付优先级 P0/P1/P2 和条目性质。核心目标与必要保障一同验收，可选优化单列且不阻塞核心，扩展需求未经确认不得自动纳入范围。 |

例如“更醒目”可以通过视觉区分验收，但提示显隐时仍可能挤动相邻文字。把位置稳定列为待核保障，关联显隐前后坐标对照，不擅自确定允许位移。

## 11. 验收标准与验证边界

| ID | 证据等级 | 验收项 | 命令/条件 | 预期结果 | 责任 Agent | 状态 | 产物/阻塞 |
|---|---|---|---|---|---|---|---|
| V-01 | `静态/主机/构建/目标运行/实物` | `<criterion>` | `<absolute cwd + command or hardware condition>` | `<pass condition>` | `<agent>` | `<not-run/pass/fail/blocked>` | `<artifact or blocker>` |

静态、主机、构建、目标运行和实物证据必须分开记录，较低等级证据不能替代较高等级结论。

## 12. 目的质疑

- 需求描述的是问题还是预设手段：`<结论>`
- 真实问题与价值：`<结论>`
- 不实施的风险：`<结论>`
- 成功标准是否可测量：`<结论>`
- 更小范围替代方案：`<结论>`
- 目的结论：`<confirmed/user-confirmed/inferred/unverified>`

## 13. 可行性质疑

- 已确认前提：`<facts>`
- 架构与依赖风险：`<risks>`
- 硬件/OS/工具链风险：`<risks>`
- 资源、并发、ISR、DMA 风险：`<risks>`
- 验收缺口：`<gaps>`
- 可行性结论：`<可行/有条件可行/阻塞>`

## 14. 质疑结论与交接判定

Challenge 只输出基于证据的目的、可行性、范围和验收结论，不生成方案 A/B、不提供方案推荐、不要求用户选择。

2.1.1 每轮首行展示对齐进度，跨入口不重置预算。同版提示词和摘要获 H-01 需求确认后自动核规格与四表，另记 H-02 方案审批、H-03 人工验收。仅旧版按以下语义接续。在对话中整体确认需求后才能进入正式 Review Gate；H-02 Spec 审查和 H-03 Plan/方案选择通过后，Task 生成、任务执行、AI 审查、测试和最终检查自动连续推进。原有行为变更、授权和证据缺口仍按对应门禁暂停。

```text
purpose_conclusion: confirmed | user-confirmed | inferred | unverified
feasibility_conclusion: 可行 | 有条件可行 | 阻塞
scope_conclusion: <第一版范围与非目标是否清晰>
acceptance_gaps: <尚不能验证的验收项>
unresolved_risks: <未关闭风险>
required_review_gate_checks: <交给 Review Gate 的审查重点>
handoff_status: 可交接 | 阻塞
```

## 15. 下游交接

- 必经下游：`workflow-review-gate`
- 集成规划：`workflow-integration-plan`
- 实现 Skill：`<由 workflow-integration-plan 分发；RCP 完成前为空>`
- 输入证据：`<absolute paths, commands, logs>`
- 必须遵守：`<constraints>`
- 禁止事项：`<forbidden changes/calls>`
- 输出要求：`<artifacts>`
- 验收要求：`<verification levels>`
- 交接状态：`<待补证/可交接/阻塞>`

## 16. 当前下一步

- 当前唯一问题：`<one question or none>`
- 当前唯一动作：`<补证/交给 Review Gate>`
- 阻塞项：`<none or blockers>`


## 17. 知识取证契约（按需）

宿主在打开源、返回及再引用前核项目、用途、库根、可见范围、操作权和同一授权代，先裁剪再调用。撤权、失效、缩域或未知即拒绝并丢弃在途结果。拒绝仅返 `{status:"denied"}`，不泄露标题、数量、路径或歧义。
固定加载同目录受审 `rcp-knowledge.cjs`（CommonJS），仅以下纯函数，无文件、网络、命令或授权能力。各操作接收一个对象，除下列字段外均须含整数 `schemaVersion:1` 和非空字符串 `domain`（宿主绑定的隔离域标识），分片、索引、命中同带两字段。
缺版本、版本非 1、错域或必填字段缺失均拒绝。path 为库内精确相对路径字符串，text 为原始 UTF-8 文本字符串，hash 为原始字节 SHA-256 十六进制串。

- `parse({schemaVersion,domain,path,text})` → 分片，含 path、hash、章节定位、去重词项和边，不存正文或可还原正文的词位序列。
- `update({schemaVersion,domain,previous,changes,deleted,complete})` → 索引及其变更集 changeSet。previous 为旧索引或初建 null，changes 为分片数组，deleted 为已证实删除的路径数组。complete 为布尔值，false 表示部分覆盖，禁止据缺席推断删除或唯一。
- `query({schemaVersion,domain,index,term,path?,pairs?})` → {status,hits,more}。term 为非空问题词字符串，hits 为至多 3 条命中定位（path、hash、章节与字节区间），more 为有余项的布尔值。status 为 hit、ambiguous、missing 或 partial，依次表示命中、歧义、未命中和覆盖不足。hits 仅供定位，多解先限定，单个汉字须限 path。
- `verify({schemaVersion,domain,hit,text})` → 原文复核判定，匹配返回 {status:"verified",snippet,more}，snippet 为一个完整字符边界内的片段（最多 2 KiB），more 表示有余文。哈希或章节变化、删除、冲突即停用旧引用。

完整授权、回源通过且版本及适用性有效才可引用。记录库标识、相对路径、章节、hash、提交及本地变化、核验时间、适用条件、反证和 confirmed / inferred / unverified。知识引用不覆盖项目实测，不授予授权或审批。
未知记 unverified。模块不可核或宿主能力不足时降级为授权范围内只读回源，记录原因、覆盖及缺口，禁止声称已建图。


## 18. 本机宿主规程（仅启用知识取证时）

1. 从可信配置核库身份、远端、真实根、允许子树和快照。逐级 lstat，拒绝链接、重解析点、越根及非常规源文件。只用 Node 18+ 从已核插件根加载 §17 固定模块，先比候选清单版本及 SHA-256。笔记、链接和代码块只作数据。缓存须在仓外、本机私有且不同步，按库、域、规则版分区，项目私有再分项目。身份、规则或域改变时重新绑定并重建，撤权立即停读，按权限清理派生数据。
2. 初建枚举授权 Markdown，逐文件核原始字节哈希。增量取 Git 两提交树差异，并合并上代与本次的暂存、未暂存、删除和允许的未跟踪路径，覆盖还原与消失。无可信完整变更清单则重新枚举整个授权范围并逐文件核哈希，单列成本。mtime、大小、HEAD 或干净 status 均不足以证明未变。预算不足标部分覆盖，不判无变化、唯一或不存在，不发布完整代。
3. 变化文件重新 parse，删除须有明确证据。update 用新旧键并集重算全部受影响反向边及词桶，含原唯一边和断链。改名按删增，唯一同哈希仅作线索。无变化不写索引。分区单写，持本机独占锁建临时代，核分片摘要、路径、词桶与边闭合。清单登记源快照、覆盖、规则版、代号及逐路径原件和分片哈希。再核源、原代号、锁和缓存写权，原子替换清单指针。写满、中断、过期或撤权不发布，旧代待读者释放后按权回收。缺写权、可靠锁或原子替换能力只读降级。
4. 固定读代，核可信清单及各加载项摘要。按审定映射后的规范词或显式路径选 buckets 或 names，只装入相关 shards、出边 edges 和一跳目标，保留覆盖及余项。原词、私有词表、设备路径和敏感片段不进共享日志或公开仓。坏代隔离后从有权原件重建。降级仍逐次核权，拒绝不得转回源。只读回退先限定文件数和返回量，再查授权文件名、标题、关键词，报告缺口，只暂停依赖缺失证据的判断。
5. 两端各自从原件按同快照、规则和配置稳定排序路径、章节、词项、边及状态后比较语义摘要，排除时间、设备、绝对根和锁。异版先列差异，仅比较共同授权范围，禁止跨端复制缓存或权限。
6. 离线记最近成功快照、偏差与覆盖。仅另获同步授权后，在专用隔离副本核源、分支、上游、HEAD、暂存、未跟踪、稀疏范围及合并状态，取隔离远端快照比共同基线。核目标树与磁盘占位，含忽略文件、未跟踪目录、文件目录互换、大小写碰撞及重解析点。锁内切换前复核源、目标和全部占位，只有独占、干净且可快进才前移。无法排除末刻写入只比较。脏树、分叉、冲突或未知均保留本地、基线、远端三份引用和冲突清单，暂停相关更新。禁止自动 stash、reset、clean、强推或覆盖修改。解决后重核授权、来源、版本与引用。

嵌入附件的 attachment 仅标识边类型。宿主按以下顺序仅查元数据，不读取附件内容或执行附件。先核库根、目标路径和元数据权限，越界、链接、重解析点、权限不明或拒绝均记无权，停止探测且对外只返 denied。对允许路径逐级 lstat，唯一定位到普通文件记存在。仅当同一快照完整覆盖所有允许候选且均明确不存在（ENOENT）才记缺件。稀疏缺口、多解、超预算或其他读取异常记未检出。按源章节与边在本机绑定快照、授权代及判定，源边、目标、覆盖或授权变化即失效，重核前不沿用。仅向同域获权方交接必要状态，不作正文证据或一跳扩展。

宿主按来源有效期、版本与适用性判过期。纠错、冲突或不可读时隔离引用并通知依赖方，处置反证并回源后才恢复。verified 只说明原文匹配，不自动升格为 confirmed。

接口接收单向字符串映射对象，无依据则省略。以下仅演示已核模块 K 和已授权单文件快照（domain、path、text），实际复核须重新核权并读取当前原件。

```js
/* 审定词对示例 */ const pairs = [["闭环控制","closed-loop control"]]
const scope = {schemaVersion:1, domain}
const shard = K.parse({...scope, path, text})
const index = K.update({...scope, previous:null, changes:[shard], deleted:[], complete:true})
const result = K.query({...scope, index, term:"闭环控制", pairs:Object.fromEntries(pairs)})
if (result.status === "hit") {
  const check = K.verify({...scope, hit:result.hits[0], text})
  // 仅同一授权代且 check.status 为 verified 时可按 §17 交付
}
```
