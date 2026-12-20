# Review 输入/输出契约

本 Skill 对最终代码、补丁或 `git diff` 做 Spec 优先的独立审查。它必须重新读取 `spec.md`，逐条核对范围、业务规则和验收标准，运行测试、类型检查和构建，并汇总 `embedded-coding-standard`、`static-analysis`、`embedded-bug-hunter` 的适用专职报告，并为每条要求提供代码或测试证据。发现直接对应已批准 Spec 且不扩大范围的遗漏时，必须先补充能证明当前行为缺失的测试/检查，完成最小修复后重新验证；任务勾选状态不构成完成证据。

## 输入

每次审查必须附带以下输入：

1. 最终代码/变更集：目标文件路径、补丁或 `git diff`，以及可复现的构建/测试命令；
2. 相关接口与约束：当前接口、资源所有权、错误处理与硬件约束；
3. `spec.md`：放行后的 Spec 绝对路径和版本；审查时必须重新读取全文，不能只使用摘要或任务状态；
4. 验证入口：项目测试、类型检查和构建命令，绝对工作目录、工具版本、产物路径及适用的专项检查；无独立类型检查时必须记录批准的等效静态检查和原因；
5. 专职报告：编码规范检查、静态分析、一般缺陷审查各自的规则来源、工具版本、检查范围和复检证据；
6. 格式检查配置证据：目标工程 `.clang-format`、`.editorconfig` 或其他已确认配置的路径和内容摘要；工程配置与插件规范不一致时，必须记录偏差，不能静默覆盖插件规范；
7. 上游交接链：若代码来自需求实施，提供 `plan.md`、`task.md`、逐项执行记录、RCP、`workflow-review-gate` 放行结论和实现层交接信息。`task.md` 的状态、勾选和“可交付”标记只作为上下文，不作为完成判据；用户直接提交现有 diff 审查时，明确该链路缺失，不得伪造。

## 实验复核契约

终审读集与日常增量恢复分开记录。在读取前按批准版本列出应读原件和范围，再逐项对照实读路径、版本、覆盖区间及证据。批准正文、关联子规格、实际差异和原始验证记录有漏读、错版或仅索引命中时阻塞相关结论，补读复核后再放行。全文读取成本单列，不为节省上下文省略核验。

对应上游工作流时，记录实现与独立复核身份，参与实现者不得自签。按 2.1.1 H-01 需求与 H-02 方案（历史 H-02 规格与 H-03 方案）重新读取批准全文、对应规格及关联依赖。FAST 以同一文件的完整批准章节代替分散路径，仍逐条核对四表、任务差异、最终集成版本、验证和未决项。缺失版本或只提供摘要时阻塞。

针对每个核心 ID，说明要排除的具体错误，记录工具版本、执行主体、固定工况和单位、触发步骤、独立参考、观测窗口、阈值来源、实际数据及复现路径。先验证正常样本应通过，再用安全合成数据或历史错误样本验证应拒绝。误拒正常样本或两者均通过时判据无效，退回实验设计并重验。不得放宽目标、故意制造危险工况或以缺失数据作为通过。无法安全构造错误样本时说明原因、替代证据与剩余限制。

| 证据范围 | 需复核内容 | 不足时处理 |
|---|---|---|
| MATLAB 算法 | 固定输入、独立参考值、误差限和异常值处理 | 数值结果不能证明模型集成 |
| Simulink 模型 | 模型版本、求解器、采样周期、负载、初始状态及完整波形 | 检查峰值及瞬态，不从终值推测全过程 |
| MCU/RTOS 与实物 | 固件版本、板卡、采集配置、时序、实际数据、停止与回退条件 | 仿真通过不能关闭实物项。缺板卡标为待验，若当前门禁要求实物证据则阻塞 |

按需求、案例、变体、版本、输入摘要锁定预期，禁止由实际回执反推。expected 行含 requirement、id、variant、version、inputDigest，actual 同键另含 status，只有 pass 有效。证据索引逐键关联候选摘要、原始命令、执行目录、退出状态、主体及原件。另记录复验范围、根因、累计轮数和未验证项。输出报告发布失败时须复核失败回执；仅覆盖参数而未请求报告时不得强求 HTML。

### 反向验收分流

先独立从批准目标推导必要保障，反查判据完整性，再看实测。构造“原测试全绿仍不可用”的反例（例如提示更醒目却使计数跳动）。留原绿和新增失败证据，交原责任人按下表核权、修订相关版本后再修复，同条件独立复验。无法复现则留缺口，终审者只读。

| 变化原因 | 2.1.1 | 2.0.0 / 2.1.0 | 处理边界 |
|---|---|---|---|
| verification | 补证 | 补证 | 已批位置稳定，仅缺坐标测量，保留批准 |
| criteria | H-01 | H-02 | 新增零位移判据，先确认再重评方案 |
| route | H-02 | H-03 | 方案实变才回方案审批 |

按来源规则版和变化原因解释 [恢复结果](../../workflow-task-execution/scripts/recovery.js)，不得直接把历史动作号用作新版门禁。未知版本停下核源。保留全部 requiredActions，按直接和传递依赖局部暂停，不重置无关批准。多种变化并存先核判据再核方案，批准不替代操作授权。已有反馈按[原 ID 接续](../../workflow-acceptance-feedback/SKILL.md)。

### 可复现的合成反例

下列数值仅用于测试判据，不是工程默认值。要求示例窗口内每个采样电压都不超过样例上限。两条波形终值相同，只比较终值会漏掉中间越界。核对时间轴、长度和有限数值后检查所有采样点。未提供板卡证据，不能记为实测通过。

```json
{
  "timeMs": [0, 1, 2, 3],
  "limitV": 5,
  "normalV": [0, 4.8, 5, 4.9],
  "faultV": [0, 4.8, 5.6, 4.9],
  "boardEvidence": null,
  "expected": {"normal": "pass", "fault": "fail", "board": "pending"}
}
```

### 签认与来源对照

| 需求与批准原件 | 实际差异与写集 | 实现、验证、终审实例 | 历史动作与当时有效许可 | 资格复算与当前失效项 | 加载来源、结果版与独立日志 | 反例与拒绝依据 | 未验证及回传 |
|---|---|---|---|---|---|---|---|
| 待核 | 待核 | 三者分离 | 不产生新授权 | 待核 | 待核 | 待核 | 未验 |

以下仅为合成审查输入。以 sample 复算历史实施资格，以 history 查有效、失证及在途旧卡。对同一已验输入每次只改变一项，主写者兼验或兼审、候选自批、签认身份不符、错源加载、静态冒充现场、过期证据和路径越界均须拒绝。分别记录原始观察、预期、实际、差异、责任人和停止范围。静态表不证明真实加载及现场验收。发现遗漏交原责任人执行下述受限整改，终审者保持只读。

```json
{"reviewCases":{"valid":"accept","self-verification":"blocked","self-review":"blocked","self-approval":"blocked","forged-signature":"blocked","fake-load":"blocked","static-as-host":"blocked","stale":"blocked","outside-scope":"blocked"},"sample":{"stage":"review","ruleVersion":"2.1.0","project":"A","task":"a","version":"v1","actor":"worker","inputDigest":"s1","mode":"general","write_set":["a.md"],"operation":"implement","orchestrator":"coordinator","method":"rules@1","standard":"local@1","verifier":"independent","verification":"replay","lock":"example-lock","risk":"local","rollback":"preserve","cap":{"identityAndPermission":true,"method":true,"tools":true,"standard":true,"verification":true,"ownership":true,"rollback":true},"host":{"actor":"worker","role":"implementer","active":true,"permitted":true,"current":true,"specialist":null,"method":"rules@1","standard":"local@1","verifier":"independent","independent":true,"required":["tests"],"resources":{"tests":{"state":"available","evidence":"sample"}},"lock":"example-lock","writable":["a.md"],"safety":"verified"},"grant":{"project":"A","task":"a","version":"v1","operation":"implement","actor":"worker","inputDigest":"s1","active":true,"source":"historical-only","scope":["a.md"]}},"history":{"source":{"project":"A","digest":"s1","version":"v1","tasks":[{"id":"valid","state":"pass","evidenceValid":true},{"id":"expired","state":"pass","evidenceValid":false},{"id":"busy","state":"in_progress","lock":"old"}]},"project":"A","currentDigest":"s1","target":"2.1"}}
```


## 输出

审查报告必须固定包含以下字段：

- 审查范围与证据：被审文件/变更集、证据来源与等级；
- Spec 逐条追踪矩阵：每条范围、业务规则和验收标准的 ID、摘要、代码证据、测试/检查证据、结果和未验证项；
- 代码质量门禁证据：各专职 Skill 实际执行的注释/格式、静态分析和缺陷审查报告，记录规则来源、命令、绝对 cwd、工具版本、退出码和检查范围；
- 注释与格式摘要：记录文件头、公开 API Doxygen、`@param`、`@retval`、必要的 `@note`/`@warning`、关键步骤、中文注释和格式复检结果；
- 验证门禁证据：测试、类型检查、构建及适用专项检查的命令、绝对 cwd、工具版本、退出码和产物；
- 整改闭环证据：遗漏修复前的失败测试/检查、修复文件和理由、修复前后 `git diff` 审阅、重新验证结果；格式/必要注释整改单独列出；
- 按严重级别分组的问题：阻塞/高/中/低；
- 定位：`relative/path:line`；
- 影响：触发路径与失败后果；
- 修复建议：已执行的 Spec 遗漏修复、格式/注释整改分别列出；超出批准范围的问题只给建议并阻塞；
- 已执行/待补验证：测试/类型检查/构建以及静态/主机/目标运行/实物分别记录；
- 阻塞项与未验证假设；
- 最终门禁结论：`通过` 或 `阻塞`。每条 Spec 要求无代码/测试证据、测试/类型检查/构建任一失败或无法复现、格式/注释任一失败时必须为 `阻塞`；任务勾选状态不能单独支持通过。
- Review 通过后的反馈交接：Spec 实际路径/版本、验收矩阵、Task 文件/符号与实现摘要、分支/SHA/diff/提交、时间、自动验证及用户需手测的条目，交由 `workflow-acceptance-feedback` 生成用户文档。

## 契约要求

- 报告必须标明代码版本或 diff、审查基线、profile 来源及未验证假设。
- 格式和注释完整性是交付前必经检查，不得只凭肉眼或“代码可编译”宣称通过。
- 发现直接对应已批准 Spec 的遗漏时，必须先增加失败测试/检查，再进行最小修复并重新运行测试、类型检查、构建和 Spec 追踪；不得改变 Spec 范围、用户选择的方案、关键接口/资源所有权或引入未确认前提。
- 格式或必要注释初检失败时，必须执行受限整改和复检：只允许格式化及补充/更正必要注释；整改前后审阅 `git diff`，不得借此改变函数签名、控制流、常量/宏取值、数据结构、资源/错误路径、包含依赖或分层关系。
- 同条件复检与 `git diff --check` 未全部通过，或工具不可用、检查不可复现时，最终结论必须为 `阻塞`。
- 编码规范检查按用户明确要求、目标工程配置、相邻源码和项目规范执行；静态分析规则由相应工具配置负责：用户明确要求、目标工程配置、相邻源码，最后才是项目 profile；任何偏差都必须记录。
- 不把静态检查或主机测试表述为板级验证。
- 不以 `task.md` 的勾选、状态、`可交付` 标记或执行记录替代 `spec.md` 的逐条核对。
- 测试、类型检查和构建必须有实际命令和退出码；缺少入口时记录原因和等效检查，不能伪造通过。
- 对 MCU Workbench 生成器产物、AI 生成代码、人工新增/修改代码和已有工程代码，按检查类型分别调用专职 Skill：注释、公开 API Doxygen 和格式交由 `embedded-coding-standard`；Cppcheck/MISRA 交由 `static-analysis`；一般缺陷审查交由 `embedded-bug-hunter`。以用户明确要求和目标工程已确认规范为准，不虚构统一列宽或工具规则。
- 各专职 Skill 只报告实际执行的检查结果；本 Skill 核对适用范围、失败/缺失证据和 Spec 追踪，并直接形成最终 `通过` 或 `阻塞` 结论。
