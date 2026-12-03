# 集成实施计划：them-workflow-requirements-alignment

## 1. 元数据与状态

| 字段 | 内容 |
|---|---|
| request_id | `REQ-20261203-them-workflow-requirements-alignment` |
| 生成时间 | `2026-12-03 18:37:43 Asia/Shanghai` |
| 计划版本 | `v0.1` |
| 计划状态 | `approved` |
| 项目路径 | `C:\Users\shuaitan2\Desktop\mcu-workbench-host_ai\codex\plugin-split\artifacts\public-repositories\staging\them-workflow` |
| 关联仓库 | `them-workflow` 与同级 `them-delivery` |
| 分支/基线 | them-workflow `develop @ 247f211b0c8721aee7226aaa81644adb5a50a651`；them-delivery `develop @ fb1169b762faca82d41e3b7274a5d74c54c15e04` |
| 输入 Spec | `C:\Users\shuaitan2\Desktop\mcu-workbench-host_ai\codex\plugin-split\artifacts\public-repositories\staging\them-workflow\.ai\spec-workflow-docs\SPEC-20261203-them-workflow-requirements-alignment.md @ SPEC-20261203-them-workflow-requirements-alignment v1.1` |
| Spec 审查状态 | `approved`；用户已确认 |
| Review-Package | 内部 Workflow State；无独立项目文件 |
| Spec 力度 | `full`（跨插件、Skill 注册与 Git 操作契约） |
| 风险叠加门禁 | `versioned`（两个仓库、两个基线 SHA、变更和提交分开追踪） |
| 用户初始方案 | `none` |
| 优化后方案 | 先核对现有未提交改动与 Spec 的逐项映射，补齐差异；再按插件职责分组验证和提交；最后执行独立 Review 与反馈闭环 |
| 备选方案 | `none`；当前目标和已存在工作树没有需要用户选择的重要真实取舍 |
| 方案确认人 | `user`；Plan 审查待 H-03 |
| 方案审查结论 | `approved` |
| 时限目标 | `large: 40 minutes wall clock`；包含用户等待 |
| 计时起点 | 原始需求在对话历史中的精确事件时间未暴露；不得伪造。执行交接时读取可用事件时间，缺失则在交付报告标记“总时长不可精确计算” |
| 最迟交付 | 计时起点 + 40 分钟；受阻时限前交付当前状态、阻塞与下一步，不越过门禁 |

## 2. 一句话说明

- 要解决的问题：把已批准的需求对齐、Plan/Task、Skill 能力索引、交付追踪和人工验收反馈规则落到可发现、可交接的 Workflow Skills。
- 计划做什么：审查现有工作树差异，按已批准 Spec 查漏补缺；完成 Workflow 与 Delivery 的文档/Skill/映射/验证契约，并形成可追踪验收反馈。
- 明确不做什么：不新增固件业务功能，不改架构插件或硬件/固件项目，不发布插件，不推送远端，不扩大 Spec。
- 预期结果：Spec 24 项均映射到文件与证据；8 个 Workflow Skills、能力索引、插件 map、交付提交规则和验收反馈闭环一致；本地验证通过且用户可手测步骤明确。

## 3. 输入依据与工程事实

| ID | 事实 | 证据 | 可信度 | 影响 |
|---|---|---|---|---|
| F-01 | Spec v1.1 已批准，风险与待确认项摘要明确 | `.ai/spec-workflow-docs/SPEC-20261203-them-workflow-requirements-alignment.md` | `user-confirmed` | 可生成 Plan；Plan 仍需 H-03 审查 |
| F-02 | them-workflow 基线为 `develop @ 247f211...`，当前存在 21 个已跟踪文件改动及未跟踪 Spec、反馈 Skill、能力索引 | `git status --short`、`git diff --stat` | `confirmed` | 必须先审阅现有 diff，不能把它们假设为干净基线 |
| F-03 | them-delivery 基线为 `develop @ fb1169b...`，当前有 4 个已跟踪文件改动 | `git status --short`、`git diff --stat` | `confirmed` | Delivery 提交单独界定并保留独立 Git 历史 |
| F-04 | Workflow Skill map 为插件入口；`index.js` 从 map 动态导出 Skill ID | `skill-map.json`、`index.js` | `confirmed` | 新 Skill 需加入 map；无需另行改写静态导出逻辑 |
| F-05 | 两个仓库均有本地 `test`、`validate`、`validate:manifests`、`validate:links` 脚本 | 两仓库 `package.json` | `confirmed` | 最终验证使用各仓库自身命令 |
| F-06 | Spec 和 Plan 固定路径当前不存在；需要新建 `00_Docs/04_需求文档/` | 目录检查 | `confirmed` | 本 Plan 落盘到目标项目规定目录 |
| F-07 | 当前主题是 Skill、Markdown、JSON、测试契约和 Git 规则，不涉及固件分层、OS、ISR、DMA 或硬件资源 | Spec 范围、变更文件 | `confirmed` | 固件架构/资源项不适用，不增加无关审查步骤 |
| F-08 | 索引中的工具可在对应插件目录找到，版本均为 `1.0.0` | 六个 `plugin.json`、对应 Skill 文件 | `confirmed`（本次核对） | Task 执行前再次检查可用性；版本未变时记录本次来源 |

当前差异是待审核实施候选项，未形成任何 Git 提交。先按本 Plan 将差异映射到任务和 Spec，再决定保留或修订；不覆盖、清理或重置现有工作区。

## 4. 用户方案与备选取舍

- 用户初始方案：`none`。
- 推荐方案：按 `them-workflow` 与 `them-delivery` 两仓库边界分组，先审查既有 diff，再补差异；验证后只在 Plan 明确列出的本地提交节点精准暂存/提交。
- 选择理由：最少重复改动；避免把 Delivery Git 安全规则与 Workflow 内容放进同一提交；保留各仓库历史与回滚边界。
- 必需内容：修订/登记 Workflow Skills 与 map；维护 6 插件能力索引；更新 `tools-git` 授权契约；更新已有相关契约断言；完成两仓库本地验证；交付用户反馈文档模板能力。
- 可选增强：无。本 Plan 不加入 Spec 未确认的插件、文档平台或固件功能。
- 重要真实取舍：无，不生成形式化 A/B。
- 用户审查：待批准本 Plan（H-03）。

## 5. 选定方案概览

- 选定方案：`单一路线：审查现有差异 → 最小补齐 → 分仓验证与本地提交 → Final Review → Acceptance Feedback`。
- 与 Spec 的一致性：严格限定在 Spec 影响范围；新增需求必须退回 Review Gate。
- 施工边界：them-workflow 既有 7 个 Skills、反馈 Skill、能力索引、map、README、任务/计划模板、现有契约测试；them-delivery `tools-git` 及其安全/生命周期契约和现有契约测试。
- 非目标：`them-architecture`、`them-hardware`、`them-project-management`、`them-observability`、`them-verification` 插件源码不修改；不改用户固件代码；不生成 Skill 投影到外部项目；不 push/merge/rebase/tag/发布。
- 主要风险：现有未提交差异可能含不完整或相互矛盾的规则；Spec 路径引用容易遗漏；跨仓库提交若未精确分组会混入无关文件；测试未执行不能写成通过。

## 6. 分层、调用链与接口边界

```text
用户确认 Spec
  → workflow-task-breakdown 生成 Task
  → workflow-task-execution 按依赖审阅/补齐当前改动
  → 两仓库各自运行本地验证与 tools-git 里程碑提交
  → workflow-final-review 对照 Spec 验收
  → workflow-acceptance-feedback 生成手测反馈文档
```

- 目标调用链：仅 Workflow Skills、插件发现和 Delivery Git 协作；不涉及 App/Service/Platform/Impl/Vendor 固件链。
- 允许依赖：Workflow `skill-map.json` 动态导出；跨插件索引记录来源；交付使用 `tools-git`；验证使用仓库自带 npm scripts。
- 禁止依赖：不引入新 Node CLI、第三方插件运行时依赖或复制外部 Skill 正文。
- 所有权/生命周期：them-workflow 文件只在 them-workflow 仓库修改；tools-git 文件只在 them-delivery 仓库修改；不跨仓库暂存。
- 阻塞/并发：同一仓库顺序审阅并提交；两仓库验证可独立执行，但不并行修改同一文件。

## 7. 文件施工顺序

| ID | 阶段 | 动作 | 文件/目录 | 内容与理由 | 责任 Skill | 前置条件 | 状态 |
|---|---|---|---|---|---|---|---|
| P-01 | 审查 | 不修改（先读） | `them-workflow` 当前 diff、Spec；`them-delivery` 当前 diff | 建立 Spec 条目到文件、证据、风险的矩阵；核对是否有范围外语义变化 | `workflow-task-execution` | 本 Plan 获 H-03 批准 | ready |
| P-02 | Workflow | 修改/补齐 | `skills/workflow-*/SKILL.md`、对应 `references/`、`.ai/spec-workflow-docs/SPEC-...md` | 完成逐题对齐、最短路径、Spec 摘要/路径、Plan 共创、Task 跟踪、用户功能等待门禁 | `workflow-task-execution` | P-01 无未决 Spec 冲突 | ready |
| P-03 | 反馈与索引 | 修改/新增 | `skills/workflow-acceptance-feedback/`、`skills/workflow-integration-plan/references/cross-plugin-capability-index.md`、`skill-map.json`、`README.md` | 接上最终反馈闭环；登记 6 插件能力、来源版本、每个 Skill 摘要与可用性检查 | `workflow-task-execution` | P-01 映射确认；Skill map 与 index 版本一致 | ready |
| P-04 | Delivery | 修改 | 同级 `them-delivery/skills/tools-git/` 的 Skill、安全/生命周期 references | 限定 Plan/Task 精确列出的本地里程碑提交预授权，保留范围外与远端写入确认 | `them-delivery/tools-git` | 本 Plan 获 H-03 批准；仅允许列明文件 | ready |
| P-05 | 合约与验证 | 修改并验证 | 两仓库已有相关 `tests/`；各自 `package.json` scripts | 更新已有断言；按仓库命令验证注册、链接、清单、契约与回归 | 仓库自带验证脚本；`workflow-final-review` | P-02—P-04 完成；先审 diff | ready |
| P-06 | 最终交付 | 不改代码/按 Review 允许范围整改 | Spec、最终 diff、验证证据；Spec 同目录反馈文档 | 对照验收矩阵，生成用户手测步骤、结果字段、总用时/未验证项 | `workflow-final-review` → `workflow-acceptance-feedback` | Verify 和 Review 通过 | ready |

### 文件组与明确边界

- Workflow 核心流程：`skills/workflow-requirements-router/**`、`workflow-requirements-challenge/**`、`workflow-review-gate/**`、`workflow-integration-plan/**`、`workflow-task-breakdown/**`、`workflow-task-execution/**`、`workflow-final-review/**`。
- Workflow 新能力与入口：`skills/workflow-acceptance-feedback/**`、`skill-map.json`、`README.md`、现有 `tests/workflow-*.test.js` 相关断言。
- Delivery 协作：`them-delivery/skills/tools-git/SKILL.md`、`references/git-safety-contract.md`、`references/git-lifecycle-workflow.md`、`tests/tools-git-contract.test.js`。
- Spec/Plan：`.ai/spec-workflow-docs/SPEC-20261203-them-workflow-requirements-alignment.md`、`00_Docs/04_需求文档/plan.md`。
- 除以上清单外的文件不得修改；若审查发现真实必需文件超出范围，先回传并更新 Spec/Plan。

## 8. 阶段计划与交接

| 阶段 | 目标 | 输入 | 输出 | 完成条件 | 交接 |
|---|---|---|---|---|---|
| P-01 | 审计已有实现候选差异 | Spec v1.1、两仓库基线/差异 | Spec-to-file matrix、缺口清单 | 每项验收有落点；无未解释 diff | workflow-task-execution |
| P-02 | 核心规则与路径闭环 | P-01 结果 | 修订后的 7 个原有 Skills、模板、Spec 记录 | RCP 可变形；一问一回放；摘要、路径、最小快路、5/40 分钟、门禁无冲突 | P-03 |
| P-03 | 反馈 Skill、索引与插件发现 | P-01 结果、六插件来源 | canonical Skill、能力索引、map/README、契约断言 | feedback 与 Spec 同名关联；8 Skills 可解析；索引版本/目录对应；执行前检查可用性 | P-04 |
| P-04 | Delivery 本地提交协作 | 批准的 commit IDs/精确路径 | 更新后的 tools-git 契约和断言 | 仅批准节点/文件本地提交免重复询问；push 等仍需单独确认 | P-05 |
| P-05 | 回归与最终 Verify | 两仓库全量差异 | 命令、退出码、产物、验收矩阵 | 两仓库相关 tests/validators 通过；未验证项明确，不得伪报 | workflow-final-review |
| P-06 | Review 与用户反馈 | 最终 diff、Spec、Task、证据 | 审查结果与 Spec 同目录 Acceptance Feedback | Final Review 通过；用户手测步骤可执行、结果栏可回填 | 用户验收/下一轮 Router |

## 8A. 下游执行 Agent 与 Skill 基线

| 阶段/ID | 主 Agent | 协作 Agent | 主实现 Skill | 辅助 Skill | 分配依据 | 状态 |
|---|---|---|---|---|---|---|
| P-01—P-04 | `embedded-lead` | `knowledge-engineer` | `workflow-task-execution`（唯一编排者，直接维护批准范围内的 Skill/Markdown/JSON） | `them-delivery/tools-git` 仅用于批准里程碑；`workflow-document-context` 不负责 Spec/Plan 写作，故不分配 | Spec 影响范围、当前 diff；两个插件 Skill 文件和版本已核实 | ready |
| P-05 | `verification-engineer` | `embedded-lead` | `workflow-final-review` | Workflow/Delivery 仓库自带 `test`、`validate`、`validate:manifests`、`validate:links` | 两仓库 `package.json` 中可复现入口；命令由执行时再次读取 | ready |
| P-06 | `embedded-lead` | `knowledge-engineer` | `workflow-acceptance-feedback` | `workflow-final-review` | 最终 Review 证据、Task/diff/版本记录、用户手测需求 | blocked until P-05 pass |

来源核验（2026-12-03 18:34 +08:00）：六插件 `plugin.json` 均为 `1.0.0`；所需 `workflow-task-execution`、`workflow-final-review`、`workflow-acceptance-feedback`、`tools-git`、`workflow-document-context` 文件存在。`workflow-document-context` 只做一般文档上下文管理且不负责 Spec/Plan，因此不承担本 Plan 的核心编辑。Skill 可用性在 Task 执行前仍需复核。

## 8B. 本地里程碑提交点

仅用户批准此 Plan 后启用以下精确本地提交授权；每次提交前重新检查 branch、status、index 和 diff，不暂存其他改动。不授权 push、merge、rebase、tag、stash 或跨仓库提交。

| commit_id | 阶段/Task | 目标与功能 | 精确允许文件范围 | 触发条件 | 既有行为影响 | 等待门禁 | 预授权 |
|---|---|---|---|---|---|---|---|
| C-01 | P-02/T-001 | 需求对齐与 Task 流程规则、路径/摘要和模板 | `them-workflow/skills/workflow-requirements-router/SKILL.md`; `skills/workflow-requirements-router/references/spec-rigor-by-risk.md`; `skills/workflow-requirements-challenge/SKILL.md`; `skills/workflow-review-gate/SKILL.md`; `skills/workflow-review-gate/references/implementation-plan-review-package.md`; `skills/workflow-integration-plan/SKILL.md`; `skills/workflow-integration-plan/references/plan-template.md`; `skills/workflow-task-breakdown/SKILL.md`; `skills/workflow-task-breakdown/references/task-template.md`; `skills/workflow-task-execution/SKILL.md`; `skills/workflow-final-review/SKILL.md`; `skills/workflow-final-review/references/collaboration-protocol.md`; `skills/workflow-final-review/references/prompt-contract.md` | P-01 对照完成；C-01 文件组 Review 通过 | 是，改变既有 Skill 规则；变更预告和 Spec v1.1 已批准 | 已由已批 Spec 与实施预告覆盖本清单范围；若发现新行为变化须等待 | 仅本地 commit |
| C-02 | P-03/T-002 | 新反馈 Skill、能力索引、注册、说明和对应契约 | `them-workflow/skills/workflow-acceptance-feedback/SKILL.md`; `skills/workflow-integration-plan/references/cross-plugin-capability-index.md`; `skill-map.json`; `README.md`; `tests/workflow-catalog.test.js`; `tests/workflow-execution-contract.test.js`; `tests/workflow-final-review-contract.test.js`; `tests/workflow-output-contract.test.js`; `tests/workflow-plugin.test.js`; `tests/workflow-skill-contract.test.js`; `.ai/spec-workflow-docs/SPEC-20261203-them-workflow-requirements-alignment.md`; `00_Docs/04_需求文档/plan.md` | P-03 文件组 Review 与 Workflow 验证通过 | 否，增量能力和文档登记 | not-required | 仅本地 commit |
| C-03 | P-04/T-003 | tools-git 的精确本地提交授权边界 | `them-delivery/skills/tools-git/SKILL.md`; `skills/tools-git/references/git-safety-contract.md`; `skills/tools-git/references/git-lifecycle-workflow.md`; `tests/tools-git-contract.test.js` | Delivery 验证通过且当前 diff 仅为该组 | 是，改变既有 Git 提交流程 | 已由已批 Spec 与实施预告覆盖本清单范围；越出授权仍等待 | 仅本地 commit |

所有已批准 Plan 范围内提交均记录实际 diff、实现功能、commit SHA、分支和时间；如果执行时发现超范围、目标文件含用户改动或分支保护冲突，停止该提交并报告，不自行扩大授权。

## 9. 资源、并发与生命周期约束

- MCU/RTOS、ISR、DMA、硬件资源：`不适用`。
- 并发：按 P-01 到 P-06 顺序执行；两个仓库的只读审查可独立进行，同一仓库不并发写文件。
- 生命周期：保持两仓库各自 Git 根、分支、基线、工作区与提交历史；不改远端。
- 失败恢复：保留失败命令/退出码和当前 diff；不执行 reset、clean、restore 或其他丢弃改动的命令。

## 10. 代码生成约束

| ID | 必须遵守 | 禁止事项 | 证据 | 状态 |
|---|---|---|---|---|
| G-01 | 延续各 Skill/README 现有格式；YAML frontmatter、JSON map、Markdown 链接与相对路径有效 | 不做无关重排，不改变 Spec 外规则，不覆盖用户未提交改动 | 各文件相邻内容、项目 `.gitattributes`、map 与插件元数据 | ready |
| G-02 | 新 Skill 必须在 canonical map 注册，`index.js` 通过 map 动态导出 | 不增加重复静态注册或无必要 manifest 改动 | `skill-map.json`、`index.js` | ready |
| G-03 | Git 操作遵循 C-01—C-03 精确文件范围与 Delivery 门禁 | 不 push/merge/rebase/tag，不暂存未列文件 | 各仓库 status/index/diff | ready |
| G-04 | 标注已执行和未执行验证；人工手测不伪称通过 | 不虚报 tests、构建或用户验收结果 | 命令/退出码/反馈字段 | ready |

## 11. 验收与验证计划

| ID | 验收项 | 证据/命令 | 预期结果 | 状态 |
|---|---|---|---|---|
| V-01 | Spec 24 条要求逐项映射到实施文件和证据 | P-01 Spec-to-file matrix | 无未解释的范围缺口或扩大项 | not-run |
| V-02 | Workflow Skill 注册和输出/交接契约 | `npm test`（them-workflow） | 全部相关断言通过 | not-run |
| V-03 | Workflow 包和 Skill map 自校验 | `npm run validate`; `npm run validate:manifests`; `npm run validate:links`（them-workflow） | valid；无 manifest/link 错误 | not-run |
| V-04 | Delivery Git 安全契约回归 | `npm test`（them-delivery） | tools-git 契约通过 | not-run |
| V-05 | Delivery 包与链接一致 | `npm run validate`; `npm run validate:manifests`; `npm run validate:links`（them-delivery） | valid；无清单/link 错误 | not-run |
| V-06 | 文档/Skill 输出与 Spec 路径、版本、摘要、反馈名称一致 | review Skill/template references；`git diff --check` 两仓库 | 无固定旧路径假设；链接可读；无空白错误 | not-run |
| V-07 | 最终 Review | 逐条 Spec 验收矩阵，合并前 diff 复核 | 24 项有证据；阻塞与未验证项明确 | not-run |
| V-08 | 用户手测反馈文档 | `SPEC-20261203-them-workflow-requirements-alignment-acceptance-feedback.md` 模板验收 | 每项有前提/步骤/预期/通过失败未测/实际现象 | not-run |

本次 Plan 阶段不运行测试；测试/validator 在 H-03 批准并进入 Task 执行后按范围执行。`git diff --check` 可在变更审查时用于静态检查。未取得用户手测结果前，反馈文档状态不得标记为用户验收通过。

## 12. 方案审查记录

### 审查结论

- Spec：`approved v1.1`；目标、范围、关键行为、验收、风险、待确认项均可规划；无额外高影响问题。
- 工程证据：两仓库 Git 根、分支/基线、现存未提交文件、Skill map 动态导出路径、验证命令已检查。
- 差异项：当前所有 dirty files 均须在 P-01 再审，实施前不可直接提交；CRLF/LF 转换警告作为需复核风险，避免无意空白差异。
- Spec 变化：`否`。
- 新约束：`none`。
- Plan 用户审查：`approved (user, 2026-12-03)`。

## 13. 回滚与失败处理

- 所有提交仅为本地 Git commit；按 C-01/C-02/C-03 独立回滚评估，不自动 reset。
- 若现有 diff 超 Spec、发现路径遗漏、索引版本不一致或验证失败：标记对应任务 blocked，保留工作区，修订当前计划内文件或回到 Review Gate；不得先提交后补 Spec。
- 若验证命令不可用，记录实际命令、退出码和原因，禁止伪造通过；对人工验证缺失标记 `待用户验收`。

## 14. 下游交接

- Spec：`.ai/spec-workflow-docs/SPEC-20261203-them-workflow-requirements-alignment.md @ v1.1`
- Plan：`00_Docs/04_需求文档/plan.md @ v0.1`
- 下一步：已按批准 Plan 交 `workflow-task-breakdown` 生成 `task.md`，随后由 `workflow-task-execution` 按依赖执行。
- Task 执行前：再次核对六插件能力索引版本和 Skill 可用性；修改代码文件前检查项目规则与相邻风格；如果修改既有功能行为超出本次已批准 Spec/预告，先通知用户并等待。
- Final Review 通过后：由 `workflow-acceptance-feedback` 生成 Spec 同目录反馈文档并记录用户测试结果。

## 15. 当前状态与下一步

- 当前状态：`approved`。
- Plan 范围：`与 Spec 一致`。
- 下一步：按 P-01 审阅现有差异并生成 task.md；仅在 Plan 明列的精确本地提交切片内提交。

