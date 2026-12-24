---
name: workflow-task-execution
description: 按批准的 Task 以最小充分范围连续实施；调用 Skill 前核验共享能力索引，修改代码前遵循项目风格，改动既有行为前先通知并等待，记录时间/路径/diff/版本/功能，并在批准里程碑通过 them-project-management/git-change-commit 本地提交。
---

## 使用说明

调用输入准备、结果判读、失败处理和适用边界见 [references/usage.md](references/usage.md)。该说明不替代本文件中的职责、流程和输出约定。

# 任务调度与单项执行

## 适用场景

- Plan 已批准、Task 已交付，需要按依赖顺序完成 AI 实施和验证。
- Router 明确指派极小改动 AI 快路径：直接最小实施、验证并追加现有 Spec 记录。
- 不处理用户自行操作指南模式；该模式由 Router 输出说明后结束。

## 任务测试与最终验收边界

当前任务的执行顺序固定为：必要的失败测试/检查 → 实现当前 Task → 测试当前 Task → AI 审查 → 记录结果。Task 级测试不等同最终 Verify；只有全部 Task 完成并通过各自测试后，才能进入最终 Verify。Verify 对照 Spec 验收标准审查整体结果，发现偏差必须回到 Spec，不能在 Verify 阶段直接修补后放行。

## 职责与边界

本 Skill 读取阶段基线与任务分配，负责核验唯一主写者、实施依据和独立验法，控制执行与验证闭环。不重新拆解任务、不替换批准方案或范围、不代替主写者编写业务代码。

## 必要输入

常规输入：

```text
<project_root>/.ai/spec-workflow-docs/SPEC-YYYYMMDD-<short-name>.md
<project_root>/.ai/spec-workflow-docs/PLAN-YYYYMMDD-<short-name>.md
<project_root>/.ai/spec-workflow-docs/TASK-YYYYMMDD-<short-name>.md
<上游交接中的 Spec 绝对路径与版本>
```

## 2.1.1 宿主执行协议

先核[版本契约](references/execution-policy.md)。2.1.1 按本节执行，取代下文旧版 FAST 审批编号和先终核后认领的顺序；其他保护继续有效。旧在途按原版，未知版暂停。新 FAST 同页或 Standard 均核 H-01 需求确认、H-02 方案审批，H-03 仅为交付后的人工验收。按对象、版本和原话核实，不按编号迁移。方案中已说明并同意的改变不再重复等待，越界部分停。调用本技能 scripts/ 下同版模块，真实资源由宿主操作。

1. **可信恢复。** 先以宿主独立登记和完整文件摘要调用 recovery.js 的 recoverLocal。仅 source-changed 可转只读差异核对。调用 classifyAppend，传宿主核实的身份、来源、登记权、旧摘要、前后原字节、合法卡号及已登记键。仅 register 可按旧记录版、原件复读摘要条件登记后继，保留前像与差异；inherit 不重复写。中断回到一致版本，重读 recoverLocal 后才续核。首次登记或移动须另有可信原件、身份与登记权，禁止目录自签、伪追加和用索引充当锁。保留 requiredActions 全集。
2. **无锁预核。** lifecycle.js 的 assessLifecycle 传 ruleVersion=2.1.1，预检冻结预渲染摘要，缺入口可预检；创建前再核归属与授权，验证用真实入口及适用独立签认。qualification.js 的 evidenceReuse 仅复用新鲜同域事实，换主体不继承其能力。prequalify 只看 candidate 与缺口，不授写权。专业优先，合格通用兜底。宿主复查实时 grant 的主体、项目、卡、版本、输入、动作、范围与撤权。
3. **排他登记。** 在获权项目外可信目录按稳定项目键独占创建短锁，复读修订、主体、卡和全部活动写集。真实根、现存祖先、路径别名、大小写及越界由宿主核实，scopesOverlap 逐对检查同卡、同文件与父子冲突。主体已占卡、路径不明或竞争失败不派发。以同目录暂存、刷盘、原子替换登记新尝试及唯一令牌，核回执后释放本人短锁，任务占用继续有效。互斥与中断恢复未实证时，仅可证单人独占且持唯一令牌才串行，否则停；残锁不得按时间强删。
4. **终核。** 从真实登记填 host.claim，含 active、attempt、actor、project、task、version、operation、inputDigest、lock、scope。调用 qualify(snapshot)，七项齐备、qualified 和 actionAuthorized 同真、依赖结果已接入、授权与令牌仍有效才实际派发；失败只安全释放本人本次占用。每次写前复核。宿主优先核心路径，同等按可释放依赖、交接成本和原序，按空槽动态补位，合派只共享必要上下文，逐卡独占及验证。
5. **交还。** 退权、失联或接管先停派并确认停写，保全用户修改，废旧令牌后才可重领。按 reportKey 加尝试号隔离迟报。reconcileEvidence 按独立预锁清单对账，缺漏、重复、未知、过期或未测均不放行。仅编排者更新轻量投影；在交还、失败或资源变化时重算就绪项，保留无关分支。完整 Verify、独立全文终审和最终人工验收均保留。

### 增量交接与计量

按 [Router](../workflow-requirements-router/SKILL.md) 的项目键、真实根、需求 ID 和对象版本定位。正常恢复仅取有效决定、变化章节、相关开放反馈和必要证据。跨 Agent 共享同项目、版本、输入、工况及权限下的不可变引用。换设备重核归属、工具、许可及锁。索引只定位，正式恢复仍按上方协议核完整受信清单，不得自截清单或用章节摘要替代原件。旧整卷绑定的全读不计局部命中。缺索引或冲突时冻结受影响结论，回源重建最小映射，记录原因、读量及前后差异。终审另读本轮完整批准正文、关联规格、差异和原始证据。

同一事件与内容无变化时重入零业务文档写入，不增版。保留不同原话、新证据及未知字段。唯一写者核前像后只更新权威章节，回读一致且必要的宿主原子登记完成后再更新索引。同步中断时指针待核，按原件及事件键补缺，不重复落账。

- 每次实际读请求计一次，按返回正文 UTF-8 字节计。跨 Agent 合并同文件同版的已读区间，本次与此前并集的交集计重复量。固定换行和截断口径，另列全文次数、底层哈希扫描量、实际写入次数和字节、无效写入。整文件改写按全量计。
- 接到需求至交付或明确中止为总墙钟，含等待。发问至回复、工具调用至返回、AI 处理、文档、实施和验证各取实测区间并集，跨类注明重叠，不相加或倒推。小改动 5 分钟、大改动 40 分钟，接近先报进度，超时报已完成、阻塞与影响，不削减验收。
- 分列需回复的往返、决策题、重试与可见 Token。按阶段记录工具调用与返回边界及耗时，不可观测项记未知。常规只在既有记录留摘要和证据位置，专项原始轨迹单列。静态回放与真实执行分开报告，只有同条件实测配对、质量不降且该指标下降才报改善。

## FAST 单项输入

delivery_mode 为 FAST 时只读写上游指定的 FAST 同页记录。后文的 Spec、Plan、Task、反馈路径均指该页相应章节。2.1.0 及既有旧版 FAST 必须核对 H-02 规格与 H-03 最小方案的批准版本、单任务、四表和轻量风险。部分批准、版本过期或证据不足即停止。不得走极小改动捷径、拆分并发任务或另建正式正文。超出边界时保存现场并沿原 ID 回到标准模式审查。完整批准内容仍需独立终审。

## 2.1 执行资格、授权与唯一认领

本流程同样适用于极小改动。旧记录未标明 mode 时按原注册角色与唯一 canonical 主技能校验，缺证只补受影响的绑定，保留历史审批、原文与任务编号，禁止默认升级为通用资格。首次升级期间，冻结的旧版仅管理文档，独立维护另走用户批准的宿主流程。本文件及其样例不能批准自己。

### 预核和终核（以下顺序用于 2.1.0）

1. **冻结输入。** 读取[五项契约](references/execution-policy.md)和本卡有效输入。按稳定项目键、实际根、任务版本、输入摘要、环境及操作核对原件。用实际接入的前驱结果，不能消费在途模板。宿主记录实例、工具及许可、操作证据、观测时间和到期条件。相同证据仅在对象、版本、主体、操作和判据一致时复用；换人不继承资格或锁。
2. **预核。** 由宿主只读调用 `scripts/lifecycle.js` 的 `assessLifecycle`，提交适用工程层的 project、task、state、actor、canInspect 和 phase=precheck。空仓或空目录不依赖本卡自建入口，部分工程核 checkpoint 与同名冲突。嵌入式专用入口保留原芯片、构建与实测门禁。本地项目恢复必须先调用 recovery.js 的 recoverLocal(options, workspace, binding)。workspace 从当前宿主取得绝对根目录。binding 由宿主独立核对仓库来源和已批准记录后提供，含稳定唯一 id、登记根目录 root、可信来源记录 JSON.stringify 的 UTF-8 SHA-256 recordHash。source.files 必须完整列出本轮项目文档文件名和字节摘要。禁止从待迁移副本自签、仅按名称匹配或绕过暂停。旧项目首次核对原件后绑定，合法移动或关联工作树先核验共同仓库与版本再重新绑定根目录，复制项目另建身份，始终另核操作授权。仅对已核验快照用 `scripts/recovery.js` 的 `recover` 校验 source、project、currentDigest、target、changes 和已提交的 applied。跨项目、损坏或在途锁按返回原因暂停相应操作。有效完成记录跳过，审批变化按影响回审，预览不授权。仅将 `actions[id]` 视为当前首项，完整保留 `requiredActions[id]` 并按序处理。每次消除一项影响后重算其余待办，再核操作权。H-02 放行不能覆盖重开要求，补字段不能代替复验。
3. **绑定主体。** 用 `scripts/qualification.js` 的 `qualify(snapshot)` 读取下方绑定字段、stage=execution、ruleVersion、实际目标 operation、cap、host、grant 及实施约束。宿主核实真实主体及基础权限、专业依据、工具、规范、独立验法、文件归属、风险回退。专业适配优先，professional 需唯一真实可解析的 owner_skill、版本及依据。无专用技能且证据齐时，general 使用已核宿主实例、版本化方法及工程规范和独立验证记录，不填虚构技能。MANUAL、HYBRID 按已确认的操作人、交接步骤和停点登记。缺必需工具须有同操作的等效实证；安全参数未知、候选代替主体、无法独立验证均阻断相关链。记录 mode、qualified、gaps、recovery 及 actionAuthorized。预核只有产品动作权可待批，先完成能力补证，禁止试写产品。需要独立实验时另核探测许可。
4. **授权与终核。** 复读用户原话、行为影响回应、撤销事件与时限。将授权对象映射为 grant.task、授权动作映射为 grant.operation，核实来源、项目、版本、实例、写集、输入摘要与当前有效性。上游审批、探测、安装、切换与实施互不代授。回到实际工作区重核上述七项、前驱 result_version 可见性、冲突资源与可用写锁。只有 qualified 和 actionAuthorized 同为真且其余门禁通过才可尝试认领。对应入口不可调用时保留未验，按同版表逐项核验并记录等价证据，无法证明即停。
5. **认领。** 编排者以项目、卡号、记录版和空闲锁为条件原子更新唯一主写者、尝试号、范围、工作区与新令牌。竞争失败方不得启动。不能原子更新时仅允许可证的单人独占交接，仍须保留唯一令牌，否则停。成功后才可派发，在本项基线先做可失败的行为检查。创建前再核 phase=create 与授权，完成时按 phase=verify 核相应层的真实入口与独立签认。脚本只返回判断，锁、工具及实验必须由宿主实做。
6. **写入和交还。** 每次写前及恢复时重核授权、版本、前驱、令牌、当前持有人、工具和写集。权限过期、撤销、输入漂移或失联即停止新写，保持占用，保存差异、检查点与原件。回报逐字段匹配下列 reportKey，另核写集、资源和结果摘要。同版同结果只记一次，任何旧令牌、冲突或越界回报隔离，不能覆盖已接入结果。人工接管及交还均先标 stopping，确认原持有人已停写，保全现场并核对最小回传，才释放旧锁。下一人重核资格与授权、换令牌；未交还不得重派。由独立验证者复跑，集成后复验前驱可见性，再释放下游，终审另人。

以下是静态对照，allow 仅表示完整条件下的认领成功。它不能代替真实执行事件。

```json
{"wf21":1,"stage":"execution","source":"workflow-task-execution","action":"claim","ruleVersion":"2.1.0","binding":["project","task","version","actor","inputDigest","mode","write_set"],"grantsImplementation":false,"order":["precheck","permission","final-check","claim","write"],"reportKey":["project","task","version","actor","inputDigest","recordVersion","lock","token"],"handoff":["stopping","stopped","preserve","release","recheck","new-token"],"duplicate":"ignore","scopeMismatch":"isolate","drift":"stop-preserve","decisions":{"qualified-document-only":"deny","precheck-product-pending":"wait","qualified-no-grant":"deny","spec-confirmed":"deny","plan-approved":"deny","probe-only":"deny","implementation-for-switch":"deny","final-check-incomplete":"deny","predecessor-not-integrated":"wait","lock-busy":"wait","final-check-atomic-claim":"allow","old-token":"deny","revoked":"deny","expired":"deny","wrong-version":"deny"}}
```

## 前置检查

### 极小改动快路径

仅当 Router 明确将请求判定为极小改动时，允许跳过常规 Plan/Task 前置门禁：

1. 查找并读取相关现有 Spec；未找到时暂停询问记录位置，不自行创建 Spec 文件。
2. 检查项目规则和代码风格，确定目标文件与最小修改范围。
3. 若预期改变既有行为或破坏接口/兼容性，先向用户说明目标和影响并等待回复；收到回复后才修改。
4. 经下文资格、授权和独占认领后才进行最小实现与必要验证，不补造完整 Plan/Task。
5. 将变更目标/范围、文件和代码位置、实现摘要、验证结果追加到相关 Spec；沿用路径并递增文档版本。
6. 5 分钟总墙钟时限内交付；受用户/外部阻塞时给出当前结果和阻塞说明，不虚报完成。

如果需求不满足极小改动边界，立即返回常规 Spec/Plan/Task 流程，不得借快路径扩大权限。

开始任何任务前必须读取：

1. 项目规则和目标工程 `AGENTS.md`/等效约束及项目代码风格规则；
2. 上游交接中 Spec 的实际绝对路径与版本，以及其范围、非目标、关键业务规则、权限/状态边界和验收标准；
3. `plan.md` 的选定方案、文件范围和实施顺序；
4. `task.md` 的任务依赖、当前状态、任务级 Agent/Skill 分配和上一次运行记录；
5. 当前工作区的版本与差异（有 Git 时查 `git status`）、相关源码、已有入口及待建入口归属；
6. 使用专业或辅助 Skill 时核对[跨插件能力索引](../workflow-integration-plan/references/cross-plugin-capability-index.md)和真实可用性；通用与人工作业核对对应主体及实施依据；
7. 全流程计时起点：使用 Router 记录的需求提出时间与时区，Task 开始/结束时间单独记录。

以下任一条件不满足时，状态为 `阻塞`，不得修改代码：

- `spec.md`、`plan.md` 或 `task.md` 缺失、过期或状态未达到交接要求；
- 常规路径缺少可追溯的阶段能力基线或本任务实际绑定；
- 旧版角色或专业路径主技能不可解析，或任一模式出现多个主写者、虚构主体、未核依据；
- 当前任务的前置任务没有 `pass`/`完成` 证据；
- 当前任务不满足就绪、授权或资源互斥条件；
- Spec 内存在互相矛盾的范围、约束、状态、权限、接口或验收要求；
- 缺少会影响实现的关键决定，例如接口所有权、错误行为、权限边界、资源归属、线程模型、目标平台或验收条件；
- 当前任务需要扩大 `spec.md`/`plan.md` 范围才能完成。

阻塞时必须指出冲突/缺口、证据位置、影响任务和需要谁作决定；不得自行选择解释、扩大范围或继续依赖该任务的工作。

## 阻塞与失败处理

执行期间用户或项目事实改变 `spec.md` 的范围、业务规则、状态/权限、接口、资源边界或验收标准时，将关联任务置为 `blocked`。仅暂停受影响的任务及其依赖链，已核实不受影响的独立任务继续。无法界定影响时先冻结可能受影响范围并补证。先回传 `workflow-requirements-challenge`/`workflow-review-gate` 更新并重新放行 Spec；即使风险等级不变，也须对受影响范围递增相关版本、重核 H-02/H-03，由 `workflow-integration-plan` 更新 `plan.md`、`workflow-task-breakdown` 更新 `task.md`，最后重新分配和执行任务。

不得先改代码再补写 Spec，不得通过勾选任务、修改任务描述或增加临时验收项绕过门禁。已有未提交改动只能在重新读取最新 Spec 后重新评估，未经授权不得丢弃。若需求未变化而只是实现不满足 Spec，才执行本 Skill 已规定的“先补失败测试、再实现、再验证”流程。若施工中发现局部任务实际触及跨层、公共接口、敏感/不可逆操作或关键硬件资源，必须暂停并升级 Spec 力度，不得继续按 lightweight 施工。

## 项目代码风格与既有功能等待门禁

### 项目代码规则

修改代码前读取适用的 `AGENTS.md`/等效规则、`.ai` 文档、目标工程编码规范和格式配置（例如 `.editorconfig`、`.clang-format`、`.clang-tidy`、对应语言 formatter/linter 配置），并检查目标模块同类代码。

- 仓库尚无业务代码且无编码规范配置：判定为从零开始项目，调用 `them-project-management` 的 `embedded-coding-standard` 自动初始化项目规范，再按规范实施。
- 仓库已有业务代码或规范配置：遵循已有规范文件和工具配置；无正式规则文件时参考目标模块同类代码延续现有风格，不另建新标准。
- `.ai` 文档若明确指定用户代码风格，新建文件遵循用户风格；修改既有文件时延续该文件/模块当前风格，避免无关重排。
- 项目规则冲突且影响兼容性、质量或验收时暂停澄清。

### 修改既有功能前等待

若任务预期会改变基线中的既有功能行为、删除既有行为或破坏公开接口/兼容性，必须在开始相关代码修改前向用户说明目标、影响范围和 Spec/Task，再暂停等待回复；收到回复后才继续。纯新增功能以及不改变旧行为、保持向后兼容的增量 API/回调不触发此等待。混合任务只要会改变既有功能，就按此门禁处理。

## SOLID 硬门禁

每个任务都必须遵守 [SOLID 代码施工硬门禁](../workflow-review-gate/references/solid-code-gate.md)。开始实现前确认任务涉及的 SRP、OCP、LSP、ISP、DIP
及其验收证据；执行后逐项回写 `solid_status`、证据位置和未验证项。若发现职责混杂、
扩展点破坏、替换契约不成立、接口过胖或高层依赖具体实现，立即置为 `blocked`，不得
用注释、任务状态或临时测试绕过。

## 执行步骤：Agent 与 Skill 分配协议

分配的目的是让当前任务拥有清晰的执行责任和所需知识边界；它不是把多个 Agent 或 Skill 并行派去修改同一份代码。

### 分配来源与优先级

按以下优先级形成当前任务的分配：

1. 当前任务的 mode、实际主写者、专业或通用依据、交接记录及必要辅助项；
2. `plan.md` 对应阶段的 Agent/Skill 基线；
3. 目标项目规则、真实文件、构建/测试入口和任务所属层的证据。

4. 涉及 Skill 时，按[跨插件能力索引](../workflow-integration-plan/references/cross-plugin-capability-index.md)核对版本、来源和实际加载情况。

证据可唯一定位的候选仍须完成终核和独占认领才可登记为实际主写。多候选或证据不足时退回补证，涉及路线变化交规划审查。

### 分配结果

当前任务必须形成以下分配记录：

```text
allocation_id: <task_id + execution timestamp>
primary_agent: <verified host instance or identified human>
mode: <professional | general | MANUAL | HYBRID>
claim: <record version, lock, token, expiry and grant reference>
support_agents: <zero or more canonical agents>
primary_implementation_skill: <one canonical Skill for professional or legacy; otherwise not applicable>
implementation_basis: <versioned method, scope, evidence, independent verifier and recovery>
supporting_skills: <zero or more canonical Skills>
allocation_basis: <plan/task/spec/project evidence>
scope_boundary: <what the assigned agents and Skills may do>
```

每个任务只允许一个当前持权主体修改批准范围。协作人员及辅助技能仅提供知识、工具约束和复核，不共享写权。

旧记录中的 canonical Agent 来自原注册集合。专业与辅助 Skill 必须实际可解析。通用主体按宿主身份和实证核验，禁止用角色名、提示词或编排者冒充。

## 主编排者的动态派发规则

主编排者是任务状态和集成目标的唯一写入者。一个执行者同一时刻只主写一个 Task，每个 Task 同一时刻只分配一个主写者。下列步骤是对宿主实际工具的操作要求，不能用生成的示例日志代替工具调用。没有多 Agent 授权或接口时按串行执行并记录限制。 串行同样需要合格主体与独立验证，禁止借降级绕过条件。

1. 校验任务 ID 唯一、依赖存在且无环、批准版本有效。把前置全部通过且对应 result_version 已对执行目录可见的候选列为 ready。未满足依赖者保持等待，未知依赖或环阻塞受影响链。旧任务缺并行资格或没有明确 parallel_group 时，按原顺序串行，不补造权限。
2. P0 实现核心目标，P1 保障必要正确性、安全和回归。即使另批扩展也不可挤占核心资源或阻碍核心交付。先安排保障核心目标的依赖，再按 P0、P1 和原顺序取就绪项。P2/P3 未转为批准任务时排除。核实可用槽位、授权上限和资源限制，取已知最小值。未知容量按单槽处置。先比较同行样本的串行预计耗时与最长依赖路径加启动、上下文、隔离、同步及集成成本；无正收益证据则串行并说明原因。
3. 每一轮检查所有在途及本轮候选的读写集合。按实际路径、目录覆盖和文件系统大小写归一，纳入生成物、缓存和索引。读读可共用，写写或读写相交先区分真实依赖与可隔离风险。按设备序号和物理归属统一端口别名，身份不明先独占。exclusive_resources 相交的任务排队，worktree 不能让探针、设备或同一外部服务独占锁变成可共享。等待人工不占无关槽位。
4. 有收益且安全时，在等待第一个结果前，调用宿主的并行派发接口为每个已获批准、终核通过并独占认领的就绪项启动不同子 Agent。每次派发绑定 allocation_id、task_id、owner、基线与输入版本、允许文件、资源、必要上游事实、失败检查和回报格式。禁止传递无关个人资料。记录真实 Agent ID 和起止时刻，部分派发失败时仅收回已证实未启动项。调用超时或缺失句柄属于启动状态未知，仍占用资源直到确认停写，已启动项不得重复派发。
5. 等待任一结果或资源变化，核对身份、输入版本、实际写集、产物、测试与差异。重复回报只记一次；过期、越权或冲突结果隔离待审。先集成并确认下游可见，再释放依赖，立即重算就绪集，不等无关慢任务。若集成结果变化，失效相关证据并复验。无就绪或在途任务时列明剩余阻塞原因，禁止空转。
6. 失败只阻断依赖链，独立任务可继续。超时或取消请求只标记 stopping，确认停写并保存现场后才释放资源、重派或移交。失联时保留写入权占用并阻塞相关范围。确认取消后标记 cancelled，已取消不得记为通过。已完成但未集成时标记 pending_integration，禁止释放依赖。所有结果集成且逐项通过后才进入全局 Verify 和独立 Review。

例：A 和 B 独立、C 只依赖 A。有两个可用槽位且收益成立时先启动 A、B。A 通过且结果可见时就启动 C，即便 B 未结束。若 A 失败，C 保持阻塞，B 继续。

### 人工接管和交还

派发前比较人机耗时、操作权限、可用能力与风险，记录 work_mode 和推荐理由。可验证的单项自动工作选 AI，安全且有收益的独立任务用 AI_PARALLEL；手改更快或仅用户可操作时推荐 MANUAL；需要实测、调参与分析交替时推荐 HYBRID。用户可随时接管或交还。自动推进策略不等于操作授权。

- 记录 task_id、执行模式（AI、AI_PARALLEL、MANUAL、HYBRID）、owner、输入版本、变更前快照、停止点和待交证据。手改更快或用户要求接管时，先停止原写入并核实差异，再转移唯一写入权并标记 waiting_human。无法确认停写时双方暂停相关写入；独立任务继续。
- 小改动只给文件或界面位置、原内容、目标内容、操作、验证和最小回传信息。用户回复“完成”只触发核验，不能代替通过证据。核对当前版本和实际差异，确认交还后才恢复 AI 写入。失败、撤回或拒绝交还时保留用户差异，只回退已授权部分。
- PID 等联合调试每轮固定输入、负载、采样、设备与单位，记录前后参数、变化原因、波形、采集区间、指标、阈值来源和结论。先约定停止条件与安全回退值；触发限值立即停止，缺参数、工况不同或波形不足均保持待验，不擅自下发参数。

### 执行中需求变化

以下规则优先于一般失败处理。原验收条件下的实现缺陷先复现、最小修复、复测。核心接口、目标或验收变化只暂停受影响链，沿原 ID 回传 Router 和审查门禁，递增相关版本并重审后重派。非必要扩展只以候选 ID 记在当前 Task，反馈生成后按 ID 转交。三类变化并存时分别处置，若修复依赖已变化的接口，则等待新批准。新增 P1 须关联现有需求或验收依据。未批准扩展不得占用核心资源，核心满足交付条件即交付。

### Git worktree 隔离与差异集成

- 只有路径和资源可安全共用才选择 shared。可隔离冲突选 detached-worktree，不要求每个任务单独建目录。真实依赖先等待；目录不可用、无授权或收益不足时串行或阻塞。严禁为任务建分支、在同一目录切换分支或强行清理。
- 先记录 `git status --short --branch`、`git worktree list --porcelain`、本地分支清单和 base_sha。获得授权后为相互冲突的执行者各用唯一目录，执行 `git worktree add --detach <路径> <base_sha>`，按宿主约定关联工作区。逐目录检查 `git branch --show-current` 为空、`git rev-parse HEAD` 等于基线且 worktree 清单标记 detached。新目录不含原目录的未提交差异。所需输入缺失时不得开工，不得擅自复制用户修改。
- 主写者只交付授权范围内的文件。回报路径、基线、结果版本、差异清单与测试证据。使用 `git diff --binary <base_sha> -- <允许路径>` 覆盖已提交、暂存、未暂存、删除和二进制差异，另查未跟踪新增文件，逐个核准内容、路径和哈希，不能因 diff 中没有它们而漏交。未经授权不暂存或提交。
- 主编排者串行集成。核实目标仍为预期版本，先检查路径、删除、权限和新增目标是否已存在。对已审补丁先用 `git apply --check`，通过且获写入许可后才应用；新增文件只写入核准且未占用的路径。目标漂移、冲突或部分失败时保留来源和现场，阻断相关依赖，重新核对差异，禁止覆盖。对照清单复验实际集成结果，核实主分支及分支清单未变化。无需合并分支。
- 中断后按 task_id、目录、基线、负责人和 result_version 找回现场，未确认停写不得复用。仅在成果已保存可恢复、无用户遗留改动、完成交接且取得回收许可时移除指定工作区；不强制删除、不批量 prune。

## 执行步骤：自动任务执行

Plan 通过、对应实施动作已获授权后，执行模式为 `auto_until_final_check`。资格及授权失效即暂停相关动作。每个执行者对获派的单个任务按以下步骤操作，由主编排者统一记录并按就绪集连续调度，不等待用户逐项审查：

1. 主编排者从 `task.md` 选择符合上述规则的 ready 集合，将每项绑定到唯一可用执行者。
2. 依据上述协议核实实际实例、实施依据、独立验法与动作权限，完成终核及唯一认领。未满足时停止本项派发。
3. 认领成功后以 allocation_id 对应令牌登记 in_progress，记录实际开始时间、工作区及基线、证据版本与分配记录。不得兼领或顺手修改无关文件。
4. 再次核对 Spec/Plan/Task 是否一致；发现矛盾或关键决定缺失，立即将任务标记为 `blocked` 并停止。
5. 明确单一目标、写集、主写者、实施依据、辅助项、输出和验收条件。
6. 在实现代码前，先补充一个能够证明当前行为缺失、不满足或无法验证的测试/检查；记录测试路径、命令、绝对 `cwd`、预期失败条件和实际结果。
7. 仅将当前任务交给该令牌绑定的主写者，禁止提前修改后续任务文件、接口或业务行为。
8. 实现当前任务后运行规定的相关检查，包括测试、静态检查、构建或目标验证；按静态、主机、构建、目标运行和实物证据分别记录。
9. 审阅 `git diff` 和变更范围，记录时间戳、文件及符号/行位置、实现功能摘要、Spec/Task 验收项、diff 标识和验证证据。
10. Git 索引和里程碑提交仅主编排者串行执行，子任务只回报自身差异和证据，禁止自行暂存或提交。到达 Plan/Task 明确授权的关键或大幅修改里程碑时，调用 `them-project-management/git-change-commit` 做本地精准暂存与提交；仅 Plan 中列明的提交节点、文件范围和本地提交已获预授权。超出范围、其他 Git 写操作或远端操作仍按 Project Management 确认门禁处理。
11. 只有验收标准全部满足时，才将当前任务更新为 `pass`/`完成`；否则更新为 `blocked`/`fail`，保留失败证据和下一步补证动作。
12. 输出本次任务报告并写入执行记录；若没有硬阻塞或需求变化，自动重算就绪集。
13. 全部任务集成并通过后先执行最终 Verify；Verify 通过后交给 `workflow-final-review`。最终审查通过后交给 `workflow-acceptance-feedback` 生成用户反馈文档；Verify 发现偏差时回到 Spec，不自动推送、烧录或发布。

“先补测试”是行为任务的硬门禁。若当前任务属于纯文档、目录登记或无法建立自动化测试的配置变更，也必须先补充能证明当前状态缺失的静态检查、配置断言或可复现检查；如果连这种检查也无法建立，先阻塞并说明原因。

## Spec 冲突与关键决定缺失

以下情况必须立即停止：

- `spec.md` 的直接范围与非目标互相冲突；
- `spec.md` 的接口、依赖方向、资源所有权或生命周期约束互相冲突；
- `spec.md` 没有定义实现所需的错误、空状态、失败恢复或权限行为；
- `plan.md` 选择的路线超出 `spec.md`，或 `task.md` 与 `plan.md` 文件范围不一致；
- 验收标准无法映射到可执行的测试/检查；
- 当前实现需要新增未确认的 HAL、RTOS、硬件、任务、DMA、内存或构建前提。

阻塞报告必须使用：

```text
阻塞类型：Spec 矛盾 | 关键决定缺失 | 证据缺失 | 任务依赖未完成 | 验收不可验证
冲突/缺口：<具体描述>
证据：<absolute path or relative/path:line>
影响任务：<task id>
影响范围：<files/interfaces/acceptance>
不能自行决定的原因：<reason>
需要上游补充：<specific decision or evidence>
下一步：<回传 workflow-requirements-challenge / workflow-review-gate / workflow-integration-plan>
```

## 测试先行记录

实现前的测试/检查必须记录：

| 字段 | 内容 |
|---|---|
| task_id | `<T-###>` |
| 当前行为 | `<observed current behavior>` |
| 缺失证明 | `<why current behavior fails the task acceptance>` |
| 测试/检查文件 | `<relative path>` |
| 命令 | `<absolute cwd + command>` |
| 预期结果 | `<expected failing result before implementation>` |
| 实际结果 | `<exit code/output/artifact>` |
| 证据等级 | `static/host/build/target/physical` |

测试必须针对当前任务的行为或约束，不能只增加一个永远通过的占位测试。

## 任务完成记录

任务完成或阻塞时，由主编排者核对回报后统一回写 `task.md` 当前任务：

- 状态：`in_progress` → `pass`/`完成`，或 `blocked`/`fail`；
- 分配记录包括 allocation_id、实际主写者、模式及依据、辅助项、独立验证者、令牌、授权及交接边界；
- 实际修改文件和输出物；
- 测试先行记录；
- 实现后检查命令、绝对 `cwd`、退出码和产物；
- 对应验收标准及逐项结果；
- 未验证项、失败原因和回传动作；
- 当前提交/变更集标识。

不得把“代码已修改”“编译通过”直接写成全部验收通过；必须按任务清单中的证据等级逐项说明。

## 输出约定

```text
状态：执行中 | 完成 | 阻塞 | 失败
当前任务：<task_id + title>
前置任务证据：<completed task ids and artifacts>
Agent/Skill 分配：<allocation_id, primary/support agents, primary/supporting skills, evidence>
Spec/Plan/Task 一致性：通过 | 阻塞
测试先行：<test path, command, expected failure, actual result>
实现变更：<files and concise behavior summary>
运行检查：<commands, absolute cwd, exit codes, artifacts>
验收标准：<criterion-by-criterion result>
task.md 回写：<status and evidence location>
未验证项：<items>
下一步：<停止等待下一次调用 / 回传上游>
```

## 交接关系

- 只向分配记录中的唯一持权人交接，协作与辅助项只提供知识或审查；
- 主写者与协作方按需接收任务范围、依赖、测试先行要求和验收标准；
- 当前任务 `pass` 后，在 `auto_until_final_check` 模式下自动重算就绪集；
- 当前任务 `blocked` 时不得派发依赖它的任务，独立任务继续；
- 普通测试失败、格式失败或可由既有 Spec/Plan 解释的实现失败，必须先由 AI 自动诊断、修复和复测；不得直接等待用户。
- 只有无法依据既有 Spec/Plan 解决、需要新增用户决策的硬阻塞，才暂停并输出一个明确问题。
- 所有代码、测试、构建、目标运行和实物证据必须回写到当前任务；
- 全部任务完成后，将 Spec 实际路径/版本、`plan.md`、`task.md`、运行记录和最终变更集交给 `workflow-final-review`；Review 通过后交 `workflow-acceptance-feedback`。

## 安全与边界

- 不在同一任务记录中混淆多个任务；允许在 `auto_until_final_check` 模式下按依赖连续执行多个任务；
- 不跳过前置任务；
- 不在实现前省略缺失行为测试/检查；
- 不跳过实际主体及模式核验，不冒用未注册角色或技能；
- 不自行解决 Spec 矛盾或补写关键决定；
- 不扩大范围、不修改用户选择、不替换 `plan.md`；
- 不将静态/主机证据表述为目标板或实物验证；
- 不把最终检查完成后的用户通知当作提交、推送、烧录或发布授权；
- 不得跳过 [SOLID 代码施工硬门禁](../workflow-review-gate/references/solid-code-gate.md)；
- 不在插件仓库内生成目标项目的 `task.md` 更新。

## 隔离恢复和回收检查

- 检查点保存 Git 换行配置、属性、文件编码和原始字节摘要。在独立副本按原配置重放，逐文件核对摘要，不符即停，保留双方差异。
- 回收前核验接入结果、停写、未跟踪与忽略文件及回收授权。先解除本次聊天关联，再移除工作树。分别核对关联、Git 登记、物理目录与退出码。任一异常即记录残留，禁止强删或报告完全回收。
