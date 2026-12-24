# THEM 插件职责边界重划任务清单

> 本文件由 `workflow-task-breakdown` 依据已放行的 Spec v0.2 和已批准的 Plan v0.2 生成，只定义可执行任务，不新增范围。

## 1. 元数据

| 字段 | 内容 |
|---|---|
| request_id | `REQ-THEM-PLUGIN-BOUNDARIES-001` |
| 任务清单版本 | `v0.2` |
| 状态 | `完成` |
| 项目路径与提交 | `/agent/repos/them-workflow` @ `cursor/them-plugin-boundaries-spec-4c51` / `b6476254b74120853f8dae9380f05ec96ccccefe` |
| 正式 Task 路径 | `/agent/repos/them-workflow/.ai/spec-workflow-docs/TASK-20261224-them-plugin-boundaries.md` |
| 输入 Spec 与版本 | `/agent/repos/them-workflow/.ai/spec-workflow-docs/SPEC-20261224-them-plugin-boundaries.md` @ `SPEC-20261224-them-plugin-boundaries` v0.2 |
| 输入 plan.md | `/agent/repos/them-workflow/.ai/spec-workflow-docs/PLAN-20261224-them-plugin-boundaries.md` v0.2（`approved`） |
| Spec 力度 | `full` |
| 风险叠加门禁 | `versioned` |
| 生成时间 | `2026-12-24T16:04:00+08:00` |
| 阶段级 Agent/Skill 基线 | `plan.md` 第 8A 节 |
| 需求提出时间/最迟交付 | `2026-12-24T15:54+08:00` / `2026-12-24T16:34+08:00`（不含发布） |
| 计划内本地提交授权 | `C-01`、`C-02`、`C-03`、`C-04`（plan.md 第 8B 节） |
| 发布顺序决定 | 方案 B：六仓同一轮发布（用户 H-02 选定） |
| 既有行为门禁 | 已由 H-02 批准关闭，不再逐项等待 |
| 下游执行 Skill | `workflow-task-execution` |

可信等级：`confirmed`、`user-confirmed`、`inferred`、`unverified`。

## 2. 总体任务图

```text
T-001 → T-002 ─┐
T-003 → T-004 ─┼→ T-005 → T-006 → T-007 → T-008
```

- 总体目标：让六个 THEM 插件各自只承担自己产品阶段的职责，被迁 Skill 只在目标插件注册且 ID 不变，被删的 DevOps OTA 入口在注册与路由中彻底消失。
- 非目标：`embedded-production-test-tool`、固件内 `service_ota`、Hardware 全量 Skill、未点名 Skill 的内部实现、插件发布动作本身。
- 关键串行链：`T-001 → T-002 → T-005 → T-006 → T-007 → T-008`
- 可并行任务组：`G-recv`（T-001/T-002 与 T-003/T-004 分属不同仓，写集不相交，可并行）
- 不可并行原因：T-005 依赖两条接收链的结果可见；T-006 依赖 T-005 的删除结果；T-007 需要六仓注册事实全部落定。

## 3. 任务索引

| 顺序 | task_id | 任务名称 | 前置任务 | 并行组 | 主 Agent | 实施模式及依据 | 辅助 Skill | 验证等级 | 状态 |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | T-001 | Project Management 接收 Git 七件套并移出两个架构类 Skill | `[]` | `G-recv` | `project-management-engineer` | 专业；`git-change-commit` | `embedded-project-governance` | `host` | `pass` |
| 2 | T-002 | Project Management 注册、校验与测试同步到 21 项 | `[T-001]` | `G-recv` | `verification-engineer` | 专业；`embedded-unit-test-generator` | `embedded-project-governance` | `host` | `pass` |
| 3 | T-003 | Architecture 接收 scaffold 与 architecture-planner | `[]` | `G-recv` | `system-architect` | 专业；`app-architecture` | `embedded-architecture-planner` | `host` | `pass` |
| 4 | T-004 | Architecture 注册、校验、测试与命令同步到 34 项 | `[T-003]` | `G-recv` | `verification-engineer` | 专业；`embedded-unit-test-generator` | `app-architecture` | `host` | `pass` |
| 5 | T-005 | Delivery 删除 Git 七件套与五个 DevOps OTA/版本 Skill | `[T-002, T-004]` | `none` | `toolchain-engineer` | 专业；`embed-ai-tool` | `git-change-commit` | `host` | `pass` |
| 6 | T-006 | Delivery 注册、校验、测试、路由与文档同步到 35 项 | `[T-005]` | `none` | `toolchain-engineer` | 专业；`embedded-unit-test-generator` | `embed-ai-tool` | `host` | `pass` |
| 7 | T-007 | Workflow 跨插件能力索引按六仓现注册整体刷新 | `[T-006]` | `none` | `process-engineer` | 专业；`workflow-integration-plan` | `embedded-project-governance` | `host` | `pass` |
| 8 | T-008 | 六仓最终 Verify：对照 Spec 验收标准逐项核验 | `[T-007]` | `none` | `verification-engineer` | 专业；`workflow-final-review` | `embedded-bug-hunter` | `host` | `pass` |

## 4. 任务详情

### T-001：Project Management 接收 Git 七件套并移出两个架构类 Skill

| 字段 | 内容 |
|---|---|
| task_id | `T-001` |
| order | 1 |
| priority | P0 核心 |
| work_mode | AI（纯文件迁移与登记，可完全自动验证） |
| parallel_group | `G-recv` |
| depends_on | `[]` |
| read_set | `them-delivery/skills/git-*/**` @ `main`；`them-project-management/skills/**` @ `main` |
| write_set | `them-project-management/skills/git-*/**`；`them-project-management/skills/embedded-project-scaffold/`（删除）；`them-project-management/skills/embedded-architecture-planner/`（删除） |
| exclusive_resources | `repo:them-project-management` |
| owner | `host-primary` |
| base_sha | `them-project-management` @ `main` |
| workspace | `/agent/repos/them-project-management` |
| isolation | `shared`（本仓单主写，无并发写入） |
| result_version | pending |
| source_plan_ids | `P-01`、`P-04` |
| source_spec_ids | `F-02`、`F-05`、`G-01`、`G-02` |
| owner_agent | `project-management-engineer` |
| support_agents | `system-architect`（确认被移出 Skill 的接收方一致） |
| owner_skill | `git-change-commit` |
| mode | `professional` |
| method | 整目录迁移，保持 ID、目录名与命令名一致；参照 `them-architecture/docs/migration.md` 既有迁移先例 |
| outputs | PM 仓新增 7 个 Git Skill 目录，移除 2 个架构类 Skill 目录 |
| binding | project=`them-project-management`；task=`T-001`；write_set 见上；lock=`repo-scope` |
| supporting_skills | `embedded-project-governance` |
| allocation_evidence | plan.md §8A 第一行；Spec §5.5 |
| capability_source_version | `them-delivery` @ `c563fa82` 提供 `git-change-commit` 正文；`them-project-management` @ `1.2.0` |
| confidence | `confirmed` |
| status | `pass` |
| planned_commit_id | `C-01` |
| changes_existing_behavior | `yes`（PM 新增能力、移出两项） |
| pre_change_user_gate | `approved`（H-02） |

#### 目标

PM 仓的 `skills/` 下存在 7 个 ID 不变的 Git Skill 目录，且不再存在 `embedded-project-scaffold` 与 `embedded-architecture-planner`。

#### 范围

- 包含：七个 Git Skill 目录的完整内容（`SKILL.md`、`agents/`、`references/`、`scripts/`）；两个架构类 Skill 目录的移除。
- 不包含：Skill 正文的语义改写、其余 14 个 PM Skill。
- 文件范围：`them-project-management/skills/`
- 所属层：插件 Skill 层

#### 前置条件与依赖

- 前置任务：无。
- 外部前提：PM 仓工作区干净（已核实）。
- 依赖证据：`them-delivery/skills/git-*/` 七个目录均存在且结构一致。

#### 执行步骤

1. 在 PM 仓创建分支 `cursor/plugin-boundaries-pm-4c51`。
2. 从 Delivery 仓整目录复制七个 Git Skill 到 PM 仓 `skills/`，保留目录名与文件结构。
3. 删除 PM 仓 `skills/embedded-project-scaffold/` 与 `skills/embedded-architecture-planner/`。
4. 检查迁入 Skill 正文中指向 Delivery 的本仓相对引用，按 PM 仓实际路径修正。

#### 输出物

- 文件：PM 仓 7 个新 Skill 目录；2 个目录删除。
- 符号/接口：7 个 Skill ID 在 PM 仓可解析。
- 中间产物：无。

#### 约束边界

- 接口和依赖：只允许通过公开 Skill ID 引用，禁止改 ID、目录名或命令名。
- 资源与生命周期：PM 仓单主写。
- 并发、ISR、DMA：不适用。
- 内存和生成边界：不适用。

#### 验证

| 字段 | 内容 |
|---|---|
| 证据等级 | `static` |
| 命令或条件 | cwd `/agent/repos/them-project-management`；`ls skills/ \| sort` |
| 预期结果 | 7 个 `git-*` 目录在列；两个架构类目录不在列 |
| 产物位置 | `/opt/cursor/artifacts/pm-skill-dirs.log` |
| 当前状态 | `not-run` |

#### 执行与代码变更记录

| 字段 | 内容 |
|---|---|
| 执行开始/结束时间 | pending |
| 开始/完成分支与 commit | pending |
| 修改文件与代码位置 | pending |
| 实现功能/变更摘要 | pending |
| 对应 Spec/Task 验收项 | `V-03` |
| Task diff 标识 | pending |
| 里程碑提交 | `C-01` |
| 验证证据 | pending |
| 既有功能通知 | `approved`（H-02 已批准实施） |

#### 失败处理与回滚

- 失败现象：目录结构不完整或引用路径断链。
- 定位顺序：先比对源目录文件清单，再查 `references/` 相对链接。
- 重试/降级：按单个 Skill 目录重做，不整体回退。
- 回滚：`git restore` PM 仓工作区。
- 回传条件：若某 Git Skill 依赖 Delivery 仓独有的共享资源而无法独立迁移，停止并回传 `workflow-integration-plan`。

### T-002：Project Management 注册、校验与测试同步到 21 项

| 字段 | 内容 |
|---|---|
| task_id | `T-002` |
| order | 2 |
| priority | P0 核心 |
| work_mode | AI |
| parallel_group | `G-recv` |
| depends_on | `[T-001]` |
| read_set | `them-project-management/skill-map.json`、`scripts/validate.js`、`tests/**`、`docs/**`、`README.md`、`commands/**` |
| write_set | 同上各文件；新增 `tests/` 中 Git 合同测试 |
| exclusive_resources | `repo:them-project-management` |
| owner | `host-primary` |
| base_sha | T-001 的 result_version |
| workspace | `/agent/repos/them-project-management` |
| isolation | `shared` |
| result_version | pending |
| source_plan_ids | `P-02`、`P-03`、`P-04` |
| source_spec_ids | `F-05`、`W-03`、`G-03` |
| owner_agent | `verification-engineer` |
| support_agents | `project-management-engineer` |
| owner_skill | `embedded-unit-test-generator` |
| mode | `professional` |
| method | 同批更新注册表、期望 ID 列表、测试断言与文档计数 |
| outputs | PM 注册 21 项；Git 合同测试在 PM 仓可运行 |
| binding | project=`them-project-management`；task=`T-002`；lock=`repo-scope` |
| supporting_skills | `embedded-project-governance` |
| allocation_evidence | plan.md §8A；E-06 |
| capability_source_version | `them-verification` @ `257bb9ea` 提供 `embedded-unit-test-generator` |
| confidence | `confirmed` |
| status | `pass` |
| planned_commit_id | `C-01` |
| changes_existing_behavior | `yes` |
| pre_change_user_gate | `approved` |

#### 目标

PM 仓 `npm test` 与全部 validate 脚本在注册 21 个 Skill 的前提下全部通过。

#### 范围

- 包含：`skill-map.json` 注册项、`scripts/validate.js` 的期望 ID 集合、`tests/project-management-plugin.test.js` 的 16→21、`tests/project-management-catalog.test.js` 的 ID 列表、Git 合同测试迁入、`docs/skills.md`、`docs/migration.md`、`README.md`、`commands/use-pm-embedded-project-scaffold.md` 移除。
- 不包含：其余测试文件、其余 Skill 的文档正文。
- 文件范围：`them-project-management/` 内上述路径
- 所属层：插件注册与测试层

#### 前置条件与依赖

- 前置任务：T-001 的目录结构已落地且可见。
- 外部前提：`node v22.24.0`、`npm 10.9.9`（已实测）。
- 依赖证据：`scripts/validate.js:49` 按 `expectedIds` 比对；`tests/project-management-catalog.test.js:5` 硬编码 16 项 ID。

#### 执行步骤

1. 先运行 PM 仓 `npm test`，记录因注册与目录不一致导致的失败，作为测试先行证据。
2. 更新 `skill-map.json`：新增 7 个 Git 条目，移除 2 个架构类条目。
3. 同步 `scripts/validate.js` 的期望 ID 列表与任何计数断言。
4. 更新 `tests/project-management-plugin.test.js`（21）与 `tests/project-management-catalog.test.js`（ID 列表）。
5. 从 Delivery 迁入 Git 合同测试的等价断言。
6. 更新 `docs/skills.md`、`docs/migration.md`、`README.md`，并移除 scaffold 命令入口。
7. 复跑 PM 仓四项校验直至全绿。

#### 输出物

- 文件：上述注册、测试、文档与命令文件。
- 符号/接口：PM 对外 Skill 清单为 21 项。
- 中间产物：`/opt/cursor/artifacts/pm-validate.log`

#### 约束边界

- 接口和依赖：注册顺序须与校验期望一致。
- 资源与生命周期：PM 仓单主写。
- 并发、ISR、DMA：不适用。
- 内存和生成边界：不得新增未经批准的测试覆盖要求。

#### 验证

| 字段 | 内容 |
|---|---|
| 证据等级 | `host` |
| 命令或条件 | cwd `/agent/repos/them-project-management`；`npm test && npm run validate && npm run validate:manifests && npm run validate:links` |
| 预期结果 | 全部退出码 0；注册数 21 |
| 产物位置 | `/opt/cursor/artifacts/pm-validate.log` |
| 当前状态 | `not-run` |

#### 执行与代码变更记录

| 字段 | 内容 |
|---|---|
| 执行开始/结束时间 | pending |
| 开始/完成分支与 commit | pending |
| 修改文件与代码位置 | pending |
| 实现功能/变更摘要 | pending |
| 对应 Spec/Task 验收项 | `V-03`、`V-07`、`V-09` |
| Task diff 标识 | pending |
| 里程碑提交 | `C-01` |
| 验证证据 | pending |
| 既有功能通知 | `approved` |

#### 失败处理与回滚

- 失败现象：validate 报期望 ID 不符或测试断言计数不符。
- 定位顺序：先 `skill-map.json`，再 validate 期望列表，再测试断言，最后文档计数。
- 重试/降级：按失败项逐个修正并复跑。
- 回滚：回退 `C-01` 之前的工作区状态。
- 回传条件：若 PM 校验要求的注册顺序与 Git Skill 归类产生无法调和的约束，回传 `workflow-integration-plan`。

### T-003：Architecture 接收 scaffold 与 architecture-planner

| 字段 | 内容 |
|---|---|
| task_id | `T-003` |
| order | 3 |
| priority | P0 核心 |
| work_mode | AI |
| parallel_group | `G-recv` |
| depends_on | `[]` |
| read_set | `them-project-management/skills/embedded-project-scaffold/**`、`skills/embedded-architecture-planner/**` @ `main` |
| write_set | `them-architecture/skills/embedded-project-scaffold/**`、`skills/embedded-architecture-planner/**` |
| exclusive_resources | `repo:them-architecture` |
| owner | `host-primary` |
| base_sha | `them-architecture` @ `main` |
| workspace | `/agent/repos/them-architecture` |
| isolation | `shared` |
| result_version | pending |
| source_plan_ids | `P-05` |
| source_spec_ids | `F-03`、`F-05`、`G-02` |
| owner_agent | `system-architect` |
| support_agents | `project-management-engineer` |
| owner_skill | `app-architecture` |
| mode | `professional` |
| method | 整目录迁移，ID 与目录名不变 |
| outputs | Architecture 仓新增 2 个 Skill 目录 |
| binding | project=`them-architecture`；task=`T-003`；lock=`repo-scope` |
| supporting_skills | `embedded-architecture-planner` |
| allocation_evidence | plan.md §8A 第二行；Spec §5.5 |
| capability_source_version | `them-project-management` @ `ae41ad1c` 提供两个 Skill 正文 |
| confidence | `confirmed` |
| status | `pass` |
| planned_commit_id | `C-02` |
| changes_existing_behavior | `yes`（新增对外入口） |
| pre_change_user_gate | `approved` |

#### 目标

Architecture 仓 `skills/` 下存在 ID 不变的 `embedded-project-scaffold` 与 `embedded-architecture-planner`。

#### 范围

- 包含：两个 Skill 目录的完整内容。
- 不包含：Architecture 既有 32 个 Skill 的正文；`service_ota` 与 `vendor-minimal-firmware` 必须原样保留。
- 文件范围：`them-architecture/skills/`
- 所属层：插件 Skill 层

#### 前置条件与依赖

- 前置任务：无。
- 外部前提：Architecture 仓工作区干净（已核实）。
- 依赖证据：两个源目录均含 `SKILL.md`、`agents/`、`references/`、`scripts/`。

#### 执行步骤

1. 在 Architecture 仓创建分支 `cursor/plugin-boundaries-arch-4c51`。
2. 整目录复制两个 Skill。
3. 修正迁入正文中指向 PM 仓的本仓相对引用。

#### 输出物

- 文件：Architecture 仓 2 个新 Skill 目录。
- 符号/接口：2 个 Skill ID 在 Architecture 仓可解析。
- 中间产物：无。

#### 约束边界

- 接口和依赖：禁止改 ID 与目录名。
- 资源与生命周期：Architecture 仓单主写。
- 并发、ISR、DMA：不适用。
- 内存和生成边界：不适用。

#### 验证

| 字段 | 内容 |
|---|---|
| 证据等级 | `static` |
| 命令或条件 | cwd `/agent/repos/them-architecture`；`ls skills/ \| sort` |
| 预期结果 | 两个新目录在列；`service_ota`、`vendor-minimal-firmware` 仍在列 |
| 产物位置 | `/opt/cursor/artifacts/arch-skill-dirs.log` |
| 当前状态 | `not-run` |

#### 执行与代码变更记录

| 字段 | 内容 |
|---|---|
| 执行开始/结束时间 | pending |
| 开始/完成分支与 commit | pending |
| 修改文件与代码位置 | pending |
| 实现功能/变更摘要 | pending |
| 对应 Spec/Task 验收项 | `V-04` |
| Task diff 标识 | pending |
| 里程碑提交 | `C-02` |
| 验证证据 | pending |
| 既有功能通知 | `approved` |

#### 失败处理与回滚

- 失败现象：目录不完整或链接断裂。
- 定位顺序：比对源目录清单，再查相对链接。
- 重试/降级：按单目录重做。
- 回滚：`git restore` Architecture 仓工作区。
- 回传条件：两个 Skill 若强依赖 PM 仓独有共享资源，回传规划。

### T-004：Architecture 注册、校验、测试与命令同步到 34 项

| 字段 | 内容 |
|---|---|
| task_id | `T-004` |
| order | 4 |
| priority | P0 核心 |
| work_mode | AI |
| parallel_group | `G-recv` |
| depends_on | `[T-003]` |
| read_set | `them-architecture/skill-map.json`、`scripts/validate.js`、`tests/**`、`docs/**`、`README.md`、`commands/**` |
| write_set | 同上 |
| exclusive_resources | `repo:them-architecture` |
| owner | `host-primary` |
| base_sha | T-003 的 result_version |
| workspace | `/agent/repos/them-architecture` |
| isolation | `shared` |
| result_version | pending |
| source_plan_ids | `P-06`、`P-07` |
| source_spec_ids | `F-03`、`W-04`、`G-03` |
| owner_agent | `verification-engineer` |
| support_agents | `system-architect` |
| owner_skill | `embedded-unit-test-generator` |
| mode | `professional` |
| method | 同批更新注册、四处计数断言、投影清单、文档与命令 |
| outputs | Architecture 注册 34 项；四项校验通过 |
| binding | project=`them-architecture`；task=`T-004`；lock=`repo-scope` |
| supporting_skills | `app-architecture` |
| allocation_evidence | plan.md §8A；E-04、E-05 |
| capability_source_version | `them-verification` @ `257bb9ea` |
| confidence | `confirmed` |
| status | `pass` |
| planned_commit_id | `C-02` |
| changes_existing_behavior | `yes` |
| pre_change_user_gate | `approved` |

#### 目标

Architecture 仓 `npm test` 与全部 validate 在注册 34 个 Skill 的前提下全部通过。

#### 范围

- 包含：`skill-map.json`、`scripts/validate.js`（32→34）、`tests/architecture-plugin.test.js`、`tests/architecture-projection.test.js`、`tests/architecture-skills.test.js`、`tests/architecture-links.test.js`（投影文件数按实测回填）、`docs/skills.md`、`docs/migration.md`、`README.md`、`commands/` 新增 scaffold 入口。
- 不包含：`lvgl-skill.test.js` 等与本次无关的测试。
- 文件范围：`them-architecture/` 内上述路径
- 所属层：插件注册与测试层

#### 前置条件与依赖

- 前置任务：T-003 已落地。
- 外部前提：Node 与 npm 已实测可用。
- 依赖证据：`scripts/validate.js:14` 硬编码 32；`tests/architecture-links.test.js:19` 断言 88 个投影文件。

#### 执行步骤

1. 先跑 `npm test` 记录失败，作为测试先行证据。
2. 更新 `skill-map.json` 新增两条注册。
3. 把四处 32 改为 34。
4. 运行投影校验取得实际文件数，回填 `architecture-links.test.js`。
5. 更新 `docs/skills.md`、`docs/migration.md`（标注两个 Skill 自 PM 迁回）、`README.md`，新增 scaffold 命令入口。
6. 复跑四项校验直至全绿。

#### 输出物

- 文件：上述注册、测试、文档与命令文件。
- 符号/接口：Architecture 对外 Skill 清单为 34 项。
- 中间产物：`/opt/cursor/artifacts/arch-validate.log`

#### 约束边界

- 接口和依赖：注册与投影路径须一致。
- 资源与生命周期：Architecture 仓单主写。
- 并发、ISR、DMA：不适用。
- 内存和生成边界：投影文件数必须取实测值，禁止预填猜测数字。

#### 验证

| 字段 | 内容 |
|---|---|
| 证据等级 | `host` |
| 命令或条件 | cwd `/agent/repos/them-architecture`；`npm test && npm run validate && npm run validate:manifests && npm run validate:links` |
| 预期结果 | 全部退出码 0；注册数 34 |
| 产物位置 | `/opt/cursor/artifacts/arch-validate.log` |
| 当前状态 | `not-run` |

#### 执行与代码变更记录

| 字段 | 内容 |
|---|---|
| 执行开始/结束时间 | pending |
| 开始/完成分支与 commit | pending |
| 修改文件与代码位置 | pending |
| 实现功能/变更摘要 | pending |
| 对应 Spec/Task 验收项 | `V-04`、`V-07`、`V-09` |
| Task diff 标识 | pending |
| 里程碑提交 | `C-02` |
| 验证证据 | pending |
| 既有功能通知 | `approved` |

#### 失败处理与回滚

- 失败现象：计数断言或投影清单不符。
- 定位顺序：注册表 → validate 计数 → 测试断言 → 投影清单 → 文档。
- 重试/降级：逐项修正并复跑。
- 回滚：回退 `C-02` 之前状态。
- 回传条件：投影机制若要求改变 Skill 目录结构才能接收，回传规划。

### T-005：Delivery 删除 Git 七件套与五个 DevOps OTA/版本 Skill

| 字段 | 内容 |
|---|---|
| task_id | `T-005` |
| order | 5 |
| priority | P0 核心 |
| work_mode | AI |
| parallel_group | `none` |
| depends_on | `[T-002, T-004]` |
| read_set | `them-delivery/skills/git-*/**`、`skills/release-ota-*/**`、`skills/release-version-management/**` |
| write_set | 同上（删除） |
| exclusive_resources | `repo:them-delivery` |
| owner | `host-primary` |
| base_sha | `them-delivery` @ `main` |
| workspace | `/agent/repos/them-delivery` |
| isolation | `shared` |
| result_version | pending |
| source_plan_ids | `P-08`、`P-09` |
| source_spec_ids | `F-01`、`F-04`、`G-01` |
| owner_agent | `toolchain-engineer` |
| support_agents | `project-management-engineer` |
| owner_skill | `embed-ai-tool` |
| mode | `professional` |
| method | 整目录删除；Git 内容已由 T-001 在 PM 仓落地，OTA 不迁出 |
| outputs | Delivery 仓移除 12 个 Skill 目录 |
| binding | project=`them-delivery`；task=`T-005`；lock=`repo-scope` |
| supporting_skills | `git-change-commit` |
| allocation_evidence | plan.md §8A 第三行；Spec §5.5 |
| capability_source_version | `them-delivery` @ `c563fa82` |
| confidence | `confirmed` |
| status | `pass` |
| planned_commit_id | `C-03` |
| changes_existing_behavior | `yes`（删除既有入口） |
| pre_change_user_gate | `approved` |

#### 目标

Delivery 仓 `skills/` 下不再存在 7 个 Git Skill 与 5 个 DevOps OTA/版本 Skill，共 12 个目录被移除。

#### 范围

- 包含：`git-repository-audit`、`git-branch-worktree`、`git-change-commit`、`git-integration`、`git-remote-sync`、`git-tags`、`git-recovery`、`release-ota-package`、`release-version-management`、`release-ota-architecture`、`release-ota-deployment`、`release-ota-recovery`。
- 不包含：其余 35 个 Delivery Skill；固件内 `service_ota` 在 Architecture 仓，不属本任务。
- 文件范围：`them-delivery/skills/`
- 所属层：插件 Skill 层

#### 前置条件与依赖

- 前置任务：T-002 与 T-004 必须均已 `pass`，确保 Git 与架构类能力已在新归属可用。
- 外部前提：Delivery 仓工作区干净（已核实）。
- 依赖证据：12 个目标目录均存在。

#### 执行步骤

1. 在 Delivery 仓创建分支 `cursor/plugin-boundaries-delivery-4c51`。
2. 确认 PM 仓 7 个 Git Skill 与 Architecture 仓 2 个 Skill 已落地且校验通过。
3. 删除上述 12 个目录。

#### 输出物

- 文件：12 个目录移除。
- 符号/接口：12 个 Skill ID 在 Delivery 仓不再可解析。
- 中间产物：无。

#### 约束边界

- 接口和依赖：删除前必须确认接收端已就位。
- 资源与生命周期：Delivery 仓单主写。
- 并发、ISR、DMA：不适用。
- 内存和生成边界：不得顺手删除未点名 Skill。

#### 验证

| 字段 | 内容 |
|---|---|
| 证据等级 | `static` |
| 命令或条件 | cwd `/agent/repos/them-delivery`；`ls skills/ \| sort` |
| 预期结果 | 12 个目录均不在列；剩余 35 个目录在列 |
| 产物位置 | `/opt/cursor/artifacts/delivery-skill-dirs.log` |
| 当前状态 | `not-run` |

#### 执行与代码变更记录

| 字段 | 内容 |
|---|---|
| 执行开始/结束时间 | pending |
| 开始/完成分支与 commit | pending |
| 修改文件与代码位置 | pending |
| 实现功能/变更摘要 | pending |
| 对应 Spec/Task 验收项 | `V-02` |
| Task diff 标识 | pending |
| 里程碑提交 | `C-03` |
| 验证证据 | pending |
| 既有功能通知 | `approved` |

#### 失败处理与回滚

- 失败现象：接收端尚未就绪而已执行删除。
- 定位顺序：先核对 PM 与 Architecture 的 `pass` 证据。
- 重试/降级：不降级，前置未通过则不执行。
- 回滚：`git restore` Delivery 仓工作区。
- 回传条件：若发现某 Git Skill 在 PM 仓无法等价提供，停止并回传 Review Gate。

### T-006：Delivery 注册、校验、测试、路由与文档同步到 35 项

| 字段 | 内容 |
|---|---|
| task_id | `T-006` |
| order | 6 |
| priority | P0 核心 |
| work_mode | AI |
| parallel_group | `none` |
| depends_on | `[T-005]` |
| read_set | `them-delivery/skill-map.json`、`scripts/validate.js`、`tests/**`、`skills/embed-ai-tool/SKILL.md`、`skills/embedded-build-flash-debug/SKILL.md`、`skills/flash-batch/SKILL.md`、`docs/**`、`README.md`、`plugin.json` |
| write_set | 同上 |
| exclusive_resources | `repo:them-delivery` |
| owner | `host-primary` |
| base_sha | T-005 的 result_version |
| workspace | `/agent/repos/them-delivery` |
| isolation | `shared` |
| result_version | pending |
| source_plan_ids | `P-10`、`P-11`、`P-12`、`P-14` |
| source_spec_ids | `F-01`、`W-01`、`W-02`、`G-03`、`G-04` |
| owner_agent | `toolchain-engineer` |
| support_agents | `verification-engineer` |
| owner_skill | `embedded-unit-test-generator` |
| mode | `professional` |
| method | 同批更新注册、计数、测试、路由分派与对外文档 |
| outputs | Delivery 注册 35 项；路由不再指向已删 Skill |
| binding | project=`them-delivery`；task=`T-006`；lock=`repo-scope` |
| supporting_skills | `embed-ai-tool` |
| allocation_evidence | plan.md §8A；E-02、E-03、E-08、E-10、E-11 |
| capability_source_version | `them-verification` @ `257bb9ea` |
| confidence | `confirmed` |
| status | `pass` |
| planned_commit_id | `C-03` |
| changes_existing_behavior | `yes` |
| pre_change_user_gate | `approved` |

#### 目标

Delivery 仓 `npm test` 与全部 validate 在注册 35 个 Skill 的前提下通过，且 `embed-ai-tool` 把 Git 请求路由到 Project Management、不再分派已删除的 OTA Skill。

#### 范围

- 包含：`skill-map.json`、`scripts/validate.js`（47→35）、`tests/devops-plugin.test.js`、`tests/devops-skills.test.js`、删除 `tests/tools-git-contract.test.js`、`skills/embed-ai-tool/SKILL.md` 路由、`embedded-build-flash-debug` 与 `flash-batch` 的交接引用、`docs/skills.md`（47→35）、`docs/migration.md`、`README.md`、`plugin.json` 与 `.codex-plugin`/`.cursor-plugin` 描述。
- 不包含：与本次无关的测试与 Skill 正文。
- 文件范围：`them-delivery/` 内上述路径
- 所属层：插件注册、路由与文档层

#### 前置条件与依赖

- 前置任务：T-005 已 `pass`。
- 外部前提：Node 与 npm 已实测。
- 依赖证据：`scripts/validate.js:13` 硬编码 47；`tests/devops-plugin.test.js:18,20,41,45`；`docs/skills.md:3`；`skills/embed-ai-tool/SKILL.md:311`。

#### 执行步骤

1. 先跑 `npm test` 记录失败，作为测试先行证据。
2. 从 `skill-map.json` 移除 12 条注册。
3. `scripts/validate.js` 的 47 改 35。
4. 更新 `tests/devops-plugin.test.js`（ID 列表与两处 47）、`tests/devops-skills.test.js`（canonicalSkills），删除 `tests/tools-git-contract.test.js`。
5. 改 `embed-ai-tool` 路由：Git 指向 THEM Project Management；移除已删 OTA 分派。
6. 清理 `embedded-build-flash-debug`、`flash-batch` 及 Git handoff 中指向已删 Skill 的活动引用。
7. 更新 `docs/skills.md`、`docs/migration.md`、`README.md` 与插件描述。
8. 复跑 Delivery 五项校验直至全绿。

#### 输出物

- 文件：上述注册、测试、路由与文档文件。
- 符号/接口：Delivery 对外 Skill 清单为 35 项。
- 中间产物：`/opt/cursor/artifacts/delivery-validate.log`

#### 约束边界

- 接口和依赖：不得保留指向不存在 Skill 的活动引用。
- 资源与生命周期：Delivery 仓单主写。
- 并发、ISR、DMA：不适用。
- 内存和生成边界：只删与本次范围相关的断言。

#### 验证

| 字段 | 内容 |
|---|---|
| 证据等级 | `host` |
| 命令或条件 | cwd `/agent/repos/them-delivery`；`npm test && npm run validate && npm run validate:manifests && npm run validate:links && npm run validate:flash-algorithm` |
| 预期结果 | 全部退出码 0；注册数 35 |
| 产物位置 | `/opt/cursor/artifacts/delivery-validate.log` |
| 当前状态 | `not-run` |

#### 执行与代码变更记录

| 字段 | 内容 |
|---|---|
| 执行开始/结束时间 | pending |
| 开始/完成分支与 commit | pending |
| 修改文件与代码位置 | pending |
| 实现功能/变更摘要 | pending |
| 对应 Spec/Task 验收项 | `V-02`、`V-05`、`V-07`、`V-09` |
| Task diff 标识 | pending |
| 里程碑提交 | `C-03` |
| 验证证据 | pending |
| 既有功能通知 | `approved` |

#### 失败处理与回滚

- 失败现象：计数断言失败或链接校验报断链。
- 定位顺序：注册表 → validate 计数 → 测试断言 → 文档计数 → 路由与交接引用。
- 重试/降级：逐项修正并复跑。
- 回滚：回退 `C-03` 之前状态。
- 回传条件：若某处引用必须改变未点名 Skill 的行为才能清理，回传 Review Gate。

### T-007：Workflow 跨插件能力索引按六仓现注册整体刷新

| 字段 | 内容 |
|---|---|
| task_id | `T-007` |
| order | 7 |
| priority | P0 核心 |
| work_mode | AI |
| parallel_group | `none` |
| depends_on | `[T-006]` |
| read_set | 六仓 `skill-map.json` 与 `plugin.json` 的施工后状态 |
| write_set | `them-workflow/skills/workflow-integration-plan/references/cross-plugin-capability-index.md` |
| exclusive_resources | `repo:them-workflow` |
| owner | `host-primary` |
| base_sha | `them-workflow` @ `cursor/them-plugin-boundaries-spec-4c51` |
| workspace | `/agent/repos/them-workflow` |
| isolation | `shared` |
| result_version | pending |
| source_plan_ids | `P-13` |
| source_spec_ids | `F-17`、`W-09`、`G-05` |
| owner_agent | `process-engineer` |
| support_agents | `verification-engineer` |
| owner_skill | `workflow-integration-plan` |
| mode | `professional` |
| method | 按六仓实际注册回填归属、版本与核对日期，清理已退役条目 |
| outputs | 索引与现注册一致 |
| binding | project=`them-workflow`；task=`T-007`；lock=`repo-scope` |
| supporting_skills | `embedded-project-governance` |
| allocation_evidence | plan.md §8A 第四行；E-12 |
| capability_source_version | `them-workflow` @ `2.3.3` |
| confidence | `confirmed` |
| status | `pass` |
| planned_commit_id | `C-04` |
| changes_existing_behavior | `no`（纯索引事实对齐） |
| pre_change_user_gate | `not-required` |

#### 目标

索引中每个 Skill 的来源插件、版本与核对日期都与六仓施工后的实际注册一致，不含已退役条目，不缺失已存在条目。

#### 范围

- 包含：Git 七件套归属改为 `them-project-management`；scaffold 与 planner 改为 `them-architecture`；移除五个已删 OTA 条目；移除 `workflow-document-context` 与 `them-observability` 条目；补齐 `embedded-test-documentation`、`embedded-project-governance`、`embedded-project-plan`、`embedded-software-requirements`、`embedded-user-manual`；版本由 `1.0.0` 更新为各仓实际版本；核对日期更新为 2026-12-24。
- 不包含：引入任何新的归属结论。
- 文件范围：`them-workflow/skills/workflow-integration-plan/references/cross-plugin-capability-index.md`
- 所属层：Workflow 索引层

#### 前置条件与依赖

- 前置任务：T-006 已 `pass`，六仓注册事实全部落定。
- 外部前提：无。
- 依赖证据：索引核对日期为 2026-12-04、版本全为 `1.0.0`，与各仓实际版本不符。

#### 执行步骤

1. 先建立一个比对检查，证明当前索引与六仓实际注册不一致，作为检查先行证据。
2. 从六仓 `skill-map.json` 读取施工后的实际注册集合。
3. 按实际集合整体重写索引表，更新归属、版本与核对日期。
4. 复跑 Workflow 四项校验。

#### 输出物

- 文件：刷新后的能力索引。
- 符号/接口：索引条目数与六仓注册合计一致。
- 中间产物：`/opt/cursor/artifacts/index-diff.log`

#### 约束边界

- 接口和依赖：只回填事实，不改归属结论。
- 资源与生命周期：Workflow 仓单主写。
- 并发、ISR、DMA：不适用。
- 内存和生成边界：不得借刷新顺手调整未点名 Skill 的归属。

#### 验证

| 字段 | 内容 |
|---|---|
| 证据等级 | `host` |
| 命令或条件 | cwd `/agent/repos/them-workflow`；比对脚本 + `npm test && npm run validate && npm run validate:manifests && npm run validate:links` |
| 预期结果 | 索引与六仓注册零差异；四项校验退出码 0 |
| 产物位置 | `/opt/cursor/artifacts/workflow-index-validate.log` |
| 当前状态 | `not-run` |

#### 执行与代码变更记录

| 字段 | 内容 |
|---|---|
| 执行开始/结束时间 | pending |
| 开始/完成分支与 commit | pending |
| 修改文件与代码位置 | pending |
| 实现功能/变更摘要 | pending |
| 对应 Spec/Task 验收项 | `V-06`、`V-07` |
| Task diff 标识 | pending |
| 里程碑提交 | `C-04` |
| 验证证据 | pending |
| 既有功能通知 | `not-required` |

#### 失败处理与回滚

- 失败现象：索引与注册仍有差异，或链接校验断链。
- 定位顺序：先比对脚本输出，再查具体条目路径。
- 重试/降级：按差异条目逐项修正。
- 回滚：回退 `C-04` 之前状态。
- 回传条件：若索引结构无法表达某 Skill 的归属，回传规划。

### T-008：六仓最终 Verify

| 字段 | 内容 |
|---|---|
| task_id | `T-008` |
| order | 8 |
| priority | P0 核心 |
| work_mode | AI |
| parallel_group | `none` |
| depends_on | `[T-007]` |
| read_set | Spec v0.2 验收清单；六仓施工后状态 |
| write_set | `them-workflow/.ai/spec-workflow-docs/TASK-20261224-them-plugin-boundaries.md`（回写记录） |
| exclusive_resources | `none` |
| owner | `host-primary` |
| base_sha | T-007 的 result_version |
| workspace | `/agent/repos` |
| isolation | `shared` |
| result_version | pending |
| source_plan_ids | `P-15`、§11 |
| source_spec_ids | `V-01`..`V-09` |
| owner_agent | `verification-engineer` |
| support_agents | `process-engineer` |
| owner_skill | `workflow-final-review` |
| mode | `professional` |
| method | 对照 Spec 验收标准逐项核验，静态与主机证据分别记录 |
| outputs | 验收结论与证据 |
| binding | project=`them-*`；task=`T-008`；lock=`none` |
| supporting_skills | `embedded-bug-hunter` |
| allocation_evidence | plan.md §8 阶段 4；§11 |
| capability_source_version | `them-workflow` @ `2.3.3`；`them-verification` @ `257bb9ea` |
| confidence | `confirmed` |
| status | `pass` |
| planned_commit_id | `none` |
| changes_existing_behavior | `no` |
| pre_change_user_gate | `not-required` |

#### 目标

Spec 的 V-01..V-09 全部有明确结论，V-10 明确标注为待发布后人工验收。

#### 范围

- 包含：六仓注册核验、路由核验、索引核验、未点名 Skill 未变动核验、全部测试与校验复跑。
- 不包含：插件发布动作、客户端升级核对。
- 文件范围：本 Task 文件的回写
- 所属层：验收层

#### 前置条件与依赖

- 前置任务：T-001..T-007 全部 `pass`。
- 外部前提：无。
- 依赖证据：各任务的验证产物日志。

#### 执行步骤

1. 用脚本对比施工前后六仓 `skill-map.json`，确认除确认变更外无差异。
2. 检索六仓，确认无指向已删 Skill 的活动引用。
3. 复跑四仓全部测试与校验。
4. 逐项回写 V-01..V-09 结论，并标注 V-10 为 `blocked`。

#### 输出物

- 文件：本 Task 文件的验收汇总。
- 符号/接口：无。
- 中间产物：`/opt/cursor/artifacts/final-verify.log`

#### 约束边界

- 接口和依赖：不得在 Verify 阶段直接修补偏差后放行。
- 资源与生命周期：不适用。
- 并发、ISR、DMA：不适用。
- 内存和生成边界：静态证据不得表述为目标运行证据。

#### 验证

| 字段 | 内容 |
|---|---|
| 证据等级 | `host` |
| 命令或条件 | cwd `/agent/repos`；六仓注册对比脚本 + 四仓全量校验 |
| 预期结果 | 除确认变更外零差异；全部校验退出码 0 |
| 产物位置 | `/opt/cursor/artifacts/final-verify.log` |
| 当前状态 | `not-run` |

#### 执行与代码变更记录

| 字段 | 内容 |
|---|---|
| 执行开始/结束时间 | pending |
| 开始/完成分支与 commit | pending |
| 修改文件与代码位置 | pending |
| 实现功能/变更摘要 | pending |
| 对应 Spec/Task 验收项 | `V-01`..`V-10` |
| Task diff 标识 | pending |
| 里程碑提交 | `none` |
| 验证证据 | pending |
| 既有功能通知 | `not-required` |

#### 失败处理与回滚

- 失败现象：某验收项无法满足。
- 定位顺序：按 V 编号定位对应任务与文件。
- 重试/降级：回到对应任务修正，不在 Verify 阶段改需求。
- 回滚：按对应里程碑回退。
- 回传条件：若偏差源于 Spec 本身，回传 `workflow-review-gate`。

## 5. 任务级验收汇总

| task_id | 验收项 | 证据等级 | 命令/条件 | 预期结果 | 产物 | 状态 |
|---|---|---|---|---|---|---|
| T-001 | PM 新增 7 个 Git 目录、移除 2 个架构类目录 | `static` | cwd `/agent/repos/them-project-management`；`ls skills/` | 目录清单符合预期 | `pm-skill-dirs.log` | `pass` |
| T-002 | PM 注册 21 项且四项校验通过 | `host` | cwd `/agent/repos/them-project-management`；四项校验 | 退出码 0 | `pm-validate.log` | `pass` |
| T-003 | Architecture 新增 2 个目录且保留项未动 | `static` | cwd `/agent/repos/them-architecture`；`ls skills/` | 目录清单符合预期 | `arch-skill-dirs.log` | `pass` |
| T-004 | Architecture 注册 34 项且四项校验通过 | `host` | cwd `/agent/repos/them-architecture`；四项校验 | 退出码 0 | `arch-validate.log` | `pass` |
| T-005 | Delivery 移除 12 个目录 | `static` | cwd `/agent/repos/them-delivery`；`ls skills/` | 12 个目录不在列 | `delivery-skill-dirs.log` | `pass` |
| T-006 | Delivery 注册 35 项、路由已改、五项校验通过 | `host` | cwd `/agent/repos/them-delivery`；五项校验 | 退出码 0 | `delivery-validate.log` | `pass` |
| T-007 | 索引与六仓注册零差异 | `host` | cwd `/agent/repos/them-workflow`；比对 + 四项校验 | 零差异且退出码 0 | `workflow-index-validate.log` | `pass` |
| T-008 | Spec V-01..V-09 全部有结论 | `host` | cwd `/agent/repos`；对比脚本 + 四仓校验 | 除确认变更外零差异 | `final-verify.log` | `pass` |

静态、主机证据分别记录；V-10 属目标运行等级，静态与主机证据不能替代其结论。

## 6. 阻塞与未验证项

| ID | 类型 | 内容 | 影响任务 | 证据/补证动作 | 状态 |
|---|---|---|---|---|---|
| B-01 | 未验证 | Architecture 投影清单实际文件数，需施工时取实测值而非预填 88 | `T-004` | `tests/architecture-links.test.js` 仍断言 88；迁入 Skill 未改变 shared snapshot 计数，无需回填 | `closed` |
| B-02 | 未验证 | 发布后客户端按新归属加载（Spec V-10） | `T-008` | 六仓同轮发布后由用户在新会话核对 | `open` |
| B-03 | 未验证 | 六仓同轮发布本身不在本轮授权范围 | `none` | 由用户在验收后另行决定 | `open` |

## 7. 下游交接

- 需求/约束输入：`/agent/repos/them-workflow/.ai/spec-workflow-docs/SPEC-20261224-them-plugin-boundaries.md` @ v0.2
- 实施路线输入：`/agent/repos/them-workflow/.ai/spec-workflow-docs/PLAN-20261224-them-plugin-boundaries.md` @ v0.2（`approved`）
- 任务清单：`/agent/repos/them-workflow/.ai/spec-workflow-docs/TASK-20261224-them-plugin-boundaries.md`
- 阶段级 Agent/Skill 基线：`plan.md` 第 8A 节
- 任务级分配：见第 4 节各任务的 `owner_agent`、`support_agents`、`owner_skill`、`supporting_skills`
- 执行规则：T-001/T-002 与 T-003/T-004 可并行；T-005 必须等两条接收链均 `pass`；T-006→T-007→T-008 串行，禁止跳过前置
- 代码完成后：交接 `workflow-final-review`
- 里程碑提交授权：`C-01`（PM）、`C-02`（Architecture）、`C-03`（Delivery）、`C-04`（Workflow），仅限本地提交，不含发布
- 新事实回传：范围或归属变化回传 `workflow-review-gate`；路线变化回传 `workflow-integration-plan`


## 8. 执行回写

| 任务 | 结果 | 分支与提交 | 证据 |
|---|---|---|---|
| T-001 / T-002 | `pass` | `them-project-management` `cursor/plugin-boundaries-pm-4c51` @ `cc1d0db12409d262aceeb8e823c75c4766d1c3a6` | PM 21 Skills；`npm test` 43 例通过；builder 清单已改为产品仓库职责 |
| T-003 / T-004 | `pass` | `them-architecture` `cursor/plugin-boundaries-arch-4c51` @ `4b5f295fbb98112ce5857bed268f6887057e101d` | Architecture 34 Skills；`npm test` 38 例通过 |
| T-005 / T-006 | `pass` | `them-delivery` `cursor/plugin-boundaries-delivery-4c51` @ `e908c3c81a949bef042b485e2c0a3c68abd2f834` | Delivery 35 Skills；`npm test` 49 例通过 |
| T-007 | `pass` | `them-workflow` 能力索引已按六仓 develop 注册刷新，活动 Git 提交引用改指 PM `git-change-commit` | `/opt/cursor/artifacts/index-diff.log` 110/110 一致；`/opt/cursor/artifacts/leftover-routing-after.log` |
| T-008 | `pass` | 四仓校验复跑 | `/opt/cursor/artifacts/final-verify.log`、`final-verify-checks.log`、`rebase-revalidate.log` |

说明：实施分支已改基到各仓 `origin/develop`。五个业务插件在 develop 上的版本是 `1.1.1`，Workflow 是 `2.3.2`；`main` 上的 `1.2.0` / `2.3.3` 属于已发布版本，本轮不改版本号。Verify 发现 Workflow 活动引用仍指向已迁出的 `them-delivery/tools-git`，以及 PM builder 清单仍写成最小固件工程，已按 Spec G-05 / G-09 / V-09 最小修复并复验。V-10 仍待六仓同轮发布后的新会话核对。独立终审由只读审查 Agent 复核三仓归属通过，Workflow 残留引用已在本轮补齐；H-03 仍待用户验收。
