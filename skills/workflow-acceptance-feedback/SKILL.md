---
name: workflow-acceptance-feedback
description: 在最终 Verify 与 Review 通过后生成与 Spec 同目录的任务反馈文档，汇总实际修改、Spec 验收证据、用户手工测验步骤和结果，并将反馈回流到当前 Spec 或下一轮需求。
---

## 使用说明

调用输入准备、结果判读、失败处理和适用边界见 [references/usage.md](references/usage.md)。该说明不替代本文件中的职责、流程和输出约定。

# 任务验收反馈

## 适用场景

- `workflow-final-review` 已通过，需要面向用户说明 Task 实际交付内容并指导人工验收。
- 用户补充了人工验收结果，需要记录结果并回流 Spec。

## 职责与边界

按 Spec 验收标准形成简明、可操作的反馈文档。只记录实际证据和用户测试结果，不替用户声称人工验收通过，不代替最终 Review，也不修改代码或擅自扩大需求。

## 交付模式与反馈生命周期

标准模式遵循下方文件命名。FAST 只更新原 FAST 页的反馈区，以下“反馈文档”指该区，不再新建文件。核对已验收版本和实际集成差异，按需求／验收 ID 记录条件和证据。每个核心项给出操作位置、初始值、工具与环境、输入及单位、操作顺序、可观察量、阈值来源、判定方法、异常停止和回退、最小回传内容及下一步。按领域分开列数值、模型、目标和实物证据。缺设备、缺阈值或证据冲突时给出最小补充实验。

每条反馈保留稳定的 feedback_id、来源需求与版本、验收 ID、原话、环境、证据、影响、类别、已证实根因或待验证假设、责任人、下一步、处置状态和复验结果。同一来源同一 ID 追加事件，不能重复建项。接收 Task 暂存候选时沿用其 ID，在双方建立互链。下一轮按 [Router](../workflow-requirements-router/SKILL.md) 的阶段规则提取未关闭项。

状态按待分类 → 待处理 → 待复验 → 已关闭推进。仅修复、已转交、缺设备或暂缓都不能关闭。原要求执行同一验收判据，复验通过且取得适用的人工结论后才关闭；失败则重新打开。新增期望另列，未批准不得实施，用户明确否决时记录理由并结束跟踪，不得标成验收通过。验收后可建议脱敏模板，保存须单独授权。

### 项目处置与插件改进

在所属项目的原反馈区将项目处置和插件优化候选分栏互链。候选按项目键、来源需求 ID、feedback_id 聚合，再依下方接续规则分验收项、分事件核对。可并列标记产品缺陷、需求分析缺陷、工作流缺陷、能力缺陷、效率问题。补记插件版本、复现条件及处理决定；跨来源相似项只建议关联，不按文字合并。

项目修复不连带关闭流程候选。候选待确认或暂缓，用户明确采纳才进入插件需求池。采纳不授予改插件、写外部库或发布的权限，撤销授权立即停相关操作。按各自处置版本、原判据、复验证据和适用的人工结论独立关闭。新证据追加到原项，反证只重开被推翻的验收项及受影响候选，保留历史，无关项维持原状态。

### 2.1.1 H-03 人工验收

标准与 FAST 均在独立终审通过后提交同版候选，自动全绿仍待人工。只要求必要的人工操作，不给每个任务增设人工实验。用户失败原话、版本和证据随原 ID 保持开放，按原判据退回修复；修复和独立复审通过只转待复验。取得同版人工复验通过的明确原话并核对版本后，按以下接续规则同步关闭来源与关联项。版本不匹配或同步中断保留待核状态，不能宣称闭环。新增期望作为独立候选，不借原反馈授权。

若暴露验收遗漏，按[反向验收分流](../workflow-final-review/references/prompt-contract.md)区分缺测法和新增判据。原 ID 追加原绿、补测失败和适用的版本决定，保持开放，不把补证当作验收。用 [recovery.js](../workflow-task-execution/scripts/recovery.js) 的 projectReview({ruleVersion, gate}) 对照原决定与实际对象。历史 H-03 是方案批准，不能作为人工通过；新版需求变化回 H-01、方案变化回 H-02。以下 wf21 快照仅供旧版兼容。

### 跨版本反馈接续

1. 宿主先比对本地差异，按项目键、来源需求、feedback_id 和验收 ID 找原记录。事件按来源版、结果版和原始证据标识去重。逐项留原话、旧失败、修订、复验、关闭依据及授权终态。已处理的同一事件直接引用，不新增记录、不递增版本。规则放在插件中，真实反馈仅保存在所属项目。旧版缺绑定先回源，不能从同名项目、个人知识或审批推断写权。
2. 用批准的终审原件核对来源和版本，按单个项目及来源分组，把反馈映射为只读历史快照中的 tasks 行，保留全部附加字段。由宿主调用 [恢复判定](../workflow-task-execution/scripts/recovery.js) 的 recover(input)。actions[id] 仅表示当前首项，须完整保留 requiredActions[id] 并按序处理。每项影响消除后重算余项，再核操作权。旧版 H-02 回审不得覆盖反证重开，补字段不得替代复验。source.digest 是来源快照摘要，currentDigest 从原件重取。仅已成功接入的迁移键可列入 applied。摘要不符暂停重读，索引损坏只从匹配原件重建，无源保留缺口。没有可运行入口时按版本化规则人工核对，未实测项单列。
3. 已关闭项按 keep-closed 跳过，不提作新需求。只有比对原判据后发现新的、可追溯且未处理的直接反证，才传入该 ID 的 counterevidence 变化。对照 affected 和 actions，仅向原 ID 追加重开事件，记录反证和新旧版差异，不覆盖关闭历史。新增期望另列。恢复、撤销、过期与版本切换均不复活旧授权。实施、切换、回退和后批动作分别重新核权。
4. 核写权、活动写者及检查点，按来源与版本同步相关反馈引用。发布前复查摘要，失败保全两版并留最后有效点。返回处理、保持关闭、重开和待核的 ID 清单。下列合成快照只供契约校验，绑定字段只作历史引用，不触发实施。

```json
{"wf21":1,"stage":"feedback","source":"workflow-acceptance-feedback","action":"feedback","ruleVersion":"2.1.0","binding":["project","task","version","actor","inputDigest","mode","write_set"],"grantsImplementation":false,"duplicate":"keep-closed"}
```

```json
{"feedbackInput":{"source":{"project":"demo","version":"r1","digest":"f1","tasks":[{"id":"FB-1","state":"closed","source":"human-feedback-1","version":"r1","authorization":"ended","events":[{"version":"r0","quote":"count moved","state":"failed"},{"version":"r1","quote":"retest passed","state":"closed"}]},{"id":"FB-2","state":"closed"}]},"project":"demo","target":"2.1","currentDigest":"f1","transform":"feedback"}}
```

## 必要输入

- Spec 实际绝对路径、Spec ID 和版本；
- 最终 Review/Verify 结论及逐项验收矩阵；
- Task 执行记录：改动文件和代码位置、功能摘要、分支/SHA、时间戳、diff 与提交 ID；
- 已执行验证及证据等级、未验证项和风险；
- 用户可执行的环境、账号、设备或硬件前提。

缺少最终 Review 通过结论时，不生成“验收通过”报告；可输出阻塞反馈和缺失材料。

## 执行步骤

1. 重读 Spec 最新版本，提取目标、范围、关键行为、验收标准、风险和待确认项。
2. 对照 Task 记录列出实际变更文件/符号、实现功能、时间、分支与 SHA、diff/提交，以及自动验证结果。
3. 为每条验收标准填写 AI 验证状态、证据路径/命令、结果和未覆盖部分。
4. 对无法由 AI 证明的要求，编写用户可直接照做的人工测试步骤：前提、操作、预期结果、失败时收集的信息和结果回填位置。
5. 将文档写入关联 Spec 所在的 `<project_root>/.ai/spec-workflow-docs/`，与 Spec、Plan、Task 同目录；复用同一日期和需求名并添加后缀：`SPEC-YYYYMMDD-<short-name>-acceptance-feedback.md`。文件内包含关联 Spec 路径、ID 和版本。不得另建反馈子目录或写到其他项目文档目录。
6. 用户反馈到达后，追加测试日期/版本/环境/步骤结果/证据。若证明当前 Spec 验收未满足，保持 Spec 不变并回传实现修复；若提出新期望，先在反馈中单列，下一轮确认后再修订相关版本，不在反馈文档里静默扩范围。
7. 每次更新递增反馈文档内版本号并保留 Git 历史；本 Skill 不自动提交、推送、烧录或发布。

## 阻塞与失败处理

- Spec 验收项缺少 AI 证据：标记 `未验证`，说明原因，不写通过。
- 用户手工测试未执行：标记 `待用户验收`，提供清晰操作步骤。
- 用户测试失败：记录实际与预期差异，关联 Spec 验收 ID 和证据，并回传 Router/Review Gate 判断是否更新当前 Spec。
- 反馈中出现新的目标或范围：归入下一轮需求，按需求路由重新对齐。

## 输出约定

```markdown
# 任务反馈：<需求名>
版本：v1
状态：待用户验收 | 部分通过 | 通过 | 阻塞
关联 Spec：<path, ID, version>
关联 Task：<Task IDs>
交付版本：<branch @ SHA; diff/commit IDs>
总用时：<需求提出时间至交付时间；时区>

## 目标与交付摘要
## 实际改动（文件/符号/功能/时间）
## Spec 验收结果（标准、证据、状态、未验证项）
## 用户手工测验步骤（前提、操作、预期、结果回填）
每条用户测试结果字段：<通过/失败/未测；实际现象；补充说明；测试时间/版本/环境；证据>
## 风险与待确认项
## 用户测试反馈及 Spec 回流记录
每项按 feedback_id 记录来源、责任人、原话、处置、关联版本、复验结果和下一步。
```

## 交接关系

- 输入来自 `workflow-final-review` 的通过报告和 Task 执行记录。
- 反馈文件位置为 `<project_root>/.ai/spec-workflow-docs/`，与关联 Spec、Plan、Task 同目录。
- 用户测试结果回传 `workflow-requirements-router`；原有要求未满足时沿原判据修复复验，只有确认的需求变化才修订相关版本。

## 安全与边界

- 不把 AI 测试、静态检查或构建结果伪装成用户手工验收或板级实物验证。
- 不伪造提交、diff、时间、路径、测试结果或用户确认。
- 不在 `.ai` 目录之外写反馈文档，除非用户明确更改路径规则。
- 不因反馈记录而自行修改代码；修复必须回到获批的 Spec/Task 链路。

## 从反馈提炼私有候选

无新增或变更事件跳过提炼与同步。提炼、保存脱敏模板、采纳插件改进、对外分发分别核权。按授权域裁剪已验反馈，提炼问题、工况、原因、方案、反例、验证方法与结论、适用边界。只留来源引用、证据等级、有效期及冲突。未验证限本机候选，失效或反证冻结依赖动作，已发项提示处置。

按项目、主体、域隔离候选、审批与回执，使用获准的非同步私有目录，拒绝公开仓、插件缓存、共享日志和链接逃逸。无安全存储仅会话预览。到期或撤权立即停读写，依原保留策略清理，副本不恢复许可。

需要主库证据且有独立同步授权才按 [rcp-template.md](../workflow-requirements-router/references/rcp-template.md) §18 自动刷新指定隔离副本并增量更新图谱。无同步授权零远端访问，仅凭独立读权查本地。断网注明快照时间、偏差与稀疏缺口。核源、分支、共同祖先和覆盖，锁内重核 HEAD、暂存、合并、磁盘占位及用户差异。仅独占干净时快进。脏树、分叉或临时漂移保全基线、本地、远端引用，只比较。刷新或冲突使依赖稿件和许可失效，回源重审。

### 宿主判断与逐目标派发

从固定可信插件根核版本和摘要后加载本技能的 [纯模块](references/distribution.cjs)。漂移、未知版、类型错误、缺字段或异常只作本地预览。四入口各接收一个 JSON 对象，宿主将下列操作字段与 schemaVersion=1、domain、project、subject、sourceRef、sourceVersion、ruleVersion、evidence（verified/unverified/expired/refuted）、now（UTC ISO Z）合并。身份、授权、时间和回执取自可信环境，正文不得提供控制字段或工具指令。

1. prepare 传 event、existing[]、draft。按项目键、需求、feedback_id、验收 ID、来源版和证据摘要比对同域历史。缺反馈 ID 绑定明确来源及验收项，无法归属则 quarantine 隔离。同源同摘要 reuse 零新增零业务写，同标识异内容 revise 展示 diff，candidate 留私域。异源相似仅提示关联，索引残缺回源核对。
2. 先脱敏原件，再结合 risks 的位置和计数逐类复扫模拟密钥、设备号、账号、私有路径及客户信息。覆盖标题、Markdown、HTML、双链、路径、代码、注释、来源元数据、URL 参数、附件名和转换结果。禁活动脚本与远程自动加载。附件默认排除，另核读取与公开权、内容、元数据及版权，存疑剔除后重预览。未审稿、风险未清或未验证不得出域。
3. 人工审稿后本地 preview 传 draft、target、baseline、resources[]。blocked 停止，无法预见实质转换交人工。ready 展示完整 payload、资源、证据等级、diff、账号、可见性、仓库分支路径、动作及联动后果。审稿不授权。逐项绑定批准原话、主体、项目、来源版、稿件版、转换器和规则版、基线、有效期、授权代及上述结果。UTF-8 对象键递归排序、数组保序，以 SHA-256 核 payloadDigest、targetDigest、实际输出 bytesDigest 及各资源名称和字节摘要。变化仅重审受影响项，换版同字节也重审。
4. 按服务、账号、仓库或平台及实际对象跨项目跨域独占，跨修订串行，不披露其他域持有者。无法稳定定位、跨设备排他或原子存检查点只预览。查稳定稿件和目标的历史回执与跨版未决项。decide 传 snapshot、permission、prerequisites、writers[]、history[]。deny 停，reconcile 先对账，eligible 仅建议。核前像与逐项目标授权，以域、项目、稳定稿件 ID、最终载荷摘要、规范目标和动作核 actionKey。独占落盘意图和累计尝试号，调用前复核权限、摘要、前像和目标，变化即停。换批、重批不换键不清次数，禁止换版绕过未决。
5. 超时、崩溃、回执丢失、部分返回或落盘失败按 unknown 冻结未明项。重启或重放先凭读权查目标。reconcile 传 actionKey、receipt、readback，缺观察用空对象。按账号、远端 ID、位置、内容及草稿或公开状态独立读回。confirmed 复用，conflict 保留差异，unknown 禁重发。仅 rejected 且证实未生效、排除迟到写入、许可覆盖时同键最多再试一次。私有账本在插件版本目录外单调追加键、批准引用、尝试、时间、前后版本、分项证据及 remaining，旧版无法识别则冻结。部分成功保留已成项，停依赖动作，独立平台分别核权。

无查询能力或再失败交人工。接管即停写，交付目标、版本、脱敏稿、风险、唯一未完步骤、禁重复项和回执要求。用户先查已有记录，按许可操作，交还后复核脱敏 ID、状态、时间和内容，口述与独立证据分列。泄露立即告知范围、凭据处置及撤回建议，公开内容未必可收回。删除、撤稿、回滚部署及修正提交另核权取新回执。

### 按需构造输入

以已核纯模块的实际字段校验为准。只按需静态查阅插件根 tests/workflow-wf21-distribution.test.js 的以下构造函数，禁止执行样例或复制测试凭据、许可、检查结果和回执。宿主重取当前证据与授权，重新绑定每次输入。样例缺失且无法确定结构时停在预览。

- preparation 对应 prepare。event 填 id（可缺）、acceptanceId、evidenceDigest、indexComplete，existing 取同域原 summary。draft 依次填 problem、conditions、cause、solution、counterexample、verification、conclusion、boundary。
- previewCase 对应 preview。baseline 取 revision、before，审定稿填 id、version、reviewed、title 和目标正文。target 绑定 entry、account、converter 与下节目标字段。仅支持 identity-v1，仅 power-notes 接受逐一获批的 .txt，按 name、base64、approved 提交 UTF-8 字节的规范 base64，其余目标 resources 必须为空数组。预演输出不含额外来源字段，禁止补传。未知资源、隐式转换或实际字节不符时停发。
- decision 对应 decide。snapshot 取同一作用域和来源、规则版、draftId、draftVersion、baseline 修订、batch、converter、destination、visibility、action、effects、epoch、expiresAt 和本次 ready 的三项摘要及 resourceDigests。按模块 canonical 规范化 JSON，以 UTF-8 求小写十六进制 SHA-256。payloadDigest、targetDigest 分别取规范载荷和目标，bytesDigest 取 diff.after（载荷 text 或规范载荷），资源摘要取解码字节。permission.binding 绑定整个规范快照，另核宿主签发记录、原话、动作及全部联动许可。prerequisites 逐项实查，writers、history 从锁和账本读取。
- reconciliation 对应 reconcile。actionKey 取规范数组 [domain, project, draftId, payloadDigest, destination, action] 的同法摘要。receipt 与 readback 各取真实 destination、payloadDigest、action、状态和适用的 remoteId，前者附 draftId、attempts，后者附 independent、reliable、observedAt。由宿主从该次持久化意图取实际请求起始时间 receipt.startedAt，核同次独立观察的 UTC 时序 startedAt ≤ observedAt ≤ now，时间缺失、倒置或不可信均保留 unknown，禁止复用旧观察。retryDecision 仅供核对重试结构，须有可靠 absent 证据支持 noEffect、lateExcluded 和原键首次被拒记录，重新绑定含 retry 明示许可的当次决定。

### 仅对选定目标执行

**Deep-In-Embedded** 只在隔离副本预演所选路径，核实仓库、分支、工作区、暂存、稀疏、冲突、大小写、未跟踪及忽略占位。写入、精确提交、快进推送分别获权，逐步回读工作区、提交树、远端 ref 与内容，检查待推历史无夹带。漂移仅比较，禁强推、硬重置或覆盖，成功后才按 §18 更新同域失效项。

**Wechatsync** 探测获准前仅离线预览。连桥前逐端审计浏览器身份、扩展、预处理页面来源、桥接、图床、平台、历史库、日志、失败缓存的字段、保留期、可见范围与清除能力，核隔离配置及实际读写。合规且已披露的历史仅收审定公开字段。诊断日志禁止正文、标题、凭据和令牌链接，仅留本域不透明 ID、摘要、计数和原因码。标题日志未证隔离禁自动桥接，授权不能豁免，不改扩展绕过。

获准后核 MCP 配置、启动命令、包与扩展版本、构建摘要、桥身份和账号。固定运行时 tools/list 工具名、必填与可选字段及限制摘要，查询 list_platforms、check_auth 核账号、真实草稿能力及上传行为。每次派发前复核上述指纹与转换行为，不符冻结，禁用真实稿试错。sync_article 每次只发一个平台 ID，platforms 为单元素数组。

- dist/index.js 仅传 platforms、title、markdown，正文不重复标题，不用 HTML 替代。
- server.ts 独立入口核实后传 platforms、title、content（HTML），默认省略 markdown，优先级未证不混传。

cover 默认缺省。逐资源核读取、转换和上传权，查本地图像、封面、data URI 解码内容及元数据、外链重定向，禁止自动抓图。独立上传另批，URL 回填改变载荷即停并重新预览授权，禁止未审隐式上传与转换。逐端核 platform、success、postId/postUrl、draftOnly、timestamp、error，缺失或矛盾先查证。草稿箱和公开页分别读回，无正式发布接口交人工。

**power-notes**

1. 核目标配置、分类、生成路径和转换器。按当前目标端配置核上限，正文 UTF-8 字节数不超过 maxMarkdownBytes，每个解码资源的字节数不超过 maxAssetBytes，资源数不超过 maxAssetsPerNote。逐级核分类树（taxonomy）与非空路径数组，要求 target.path[0] === target.category。预演和交付前均复核，缺配置、超限或路径不符停止，配置变化重预览并重审。NotePackage 1.0 的 document 含 title、markdown、format=markdown，target 含 category、path，assets 和 provenance 仅白名单。本机受控端获准后 preview_note({note}) 仅供索引和摘要核对，外部端另核披露权。仅在私有隔离副本获写权且预览相符才预演 import_note({note, approved:true})，独立配置，禁复用正式根、凭据和部署钩子。该工具先落正文再处理资源和索引，禁止用 import_note 写正式根。无隔离权仅静态预览。
2. 对正文、资源目录与文件、索引和构建输出逐级核真实根、父目录、大小写与 Unicode 等价、保留名、穿越、文件目录互换、未跟踪及忽略占位。拒绝符号链接、重解析点、硬链接别名或身份不明项。新增排他创建，孤立同名及 slug 重名均冲突。共享索引须显式允许更新，绑定原始摘要与预期增量，保全无关行。
3. 预演不写真实目标。比较完整写集和实际字节，核全局资源名替换是否误伤代码、正文或路径，查换行、链接、静态页面，展示完整结果与分项摘要供批准。正式交付另核权，按仓库、共享索引、排序后的落点依次独占，锁内复核批准快照、工作区和每项前像。仅从隔离产物受控交付已批写集。不能防路径置换、保证隔离、排他创建或检查点恢复时仅预览。
4. 写前保存受限前像和意图，逐项记后像，最后更新索引。缺资源、部分写入或中断立即阻止构建外发和推送，按许可仅恢复后像未漂移的自有项，保留用户差异和检查点。核实际差异、索引、资源、静态构建与链接一致后才可另批提交。分别记录提交、推送、CI、部署和页面读回，未核页面不报上线。
