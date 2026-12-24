# 实施任务清单（task.md）

> 本文件由 `workflow-task-breakdown` 根据已审查通过的 `spec.md` 和 `plan.md` 生成。`lightweight` 只能生成一个局部、可独立验证的任务；`prototype` 不生成本文件。
> `spec.md` 定义需求与约束，`plan.md` 定义选定并审查通过的实施路线，本文件只定义可执行任务，不新增范围。
> FAST 仅将下列字段映射到已批准的同页单任务章节，不生成独立 TASK 文件。
> 标准模式正式文件路径：`<project_root>/.ai/spec-workflow-docs/TASK-YYYYMMDD-<short-name>.md`；Spec、Plan、Task 和相关工作流交付物统一存放于 `.ai/spec-workflow-docs/`；日期和短需求名沿用关联 Spec，版本更新沿用原路径。

> 2.1.1 先核适用的需求与方案决定，不新增 Task 审批。核心路径优先，按依赖可见性和资源动态补位。合派只共享上下文，逐卡验权、认领、终核、交还；未获权的卡零写，阻塞仅传至依赖项。最小包只含单卡目标、必要接口、约束、前驱摘要、读写范围与验收引用，缺项按指针补读。

## 1. 元数据

| 字段 | 内容 |
|---|---|
| request_id | `<REQ-...>` |
| 任务清单版本 | `<v0.1>` |
| 状态 | `draft` / `可交付` / `阻塞` / `执行中` / `完成` |
| 项目路径与提交 | `<absolute path @ branch/commit>` |
| 正式 Task 路径 | `<project_root>/.ai/spec-workflow-docs/TASK-YYYYMMDD-<short-name>.md` |
| 输入 Spec 与版本 | `<actual Spec absolute path @ Spec ID/version>` |
| 输入 plan.md | `<absolute path>` |
| Spec 力度 | `lightweight` / `full` |
| 风险叠加门禁 | `none` / `human_review` / `versioned` / `both` |
| 生成时间 | `<YYYY-MM-DDTHH:mm:ss+08:00>` |
| 阶段级 Agent/Skill 基线 | `<plan.md 第 8A 节或对应证据>` |
| 需求提出时间/最迟交付 | `<request timestamp @ timezone> / <deadline @ timezone>` |
| 计划内本地提交授权 | `<plan.md 8B commit IDs / none>` |
| 下游执行 Skill | `workflow-task-execution` |

可信等级：`confirmed`、`user-confirmed`、`inferred`、`unverified`。影响任务顺序、范围或验收的 `inferred`/`unverified` 项必须标记阻塞。

## 2. 总体任务图

```text
<T-001> → <T-002> → <T-003>
              ├→ <T-004>
              └→ <T-005>
```

- 总体目标：`<plain-language goal>`
- 非目标：`<out-of-scope>`
- 关键串行链：`<T-001 → T-002 → ...>`
- 可并行任务组：`<group definitions or none>`
- 不可并行原因：`<shared files/resources or none>`

## 3. 任务索引

| 顺序 | task_id | 任务名称 | 前置任务 | 并行组 | 主 Agent | 实施模式及依据 | 辅助 Skill | 验证等级 | 状态 |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | T-001 | `<one-line result>` | `none` | `none` | `<canonical agent>` | `<专业技能或版本化方法>` | `<skills or none>` | `<level>` | `ready/blocked` |

## 4. 任务详情

### T-001：`<one-line result>`

| 字段 | 内容 |
|---|---|
| task_id | `T-001` |
| order | `<topological order>` |
| priority | P0 核心 / P1 必要保障（附依据）/ P2、P3 候选 |
| work_mode | AI / AI_PARALLEL / MANUAL / HYBRID 及依据 |
| parallel_group | `<group or none>` |
| depends_on | 直接前置 ID 列表，无依赖填 [] |
| read_set | 读取的相对路径及输入版本 |
| write_set | 允许写入的相对路径，含生成物和临时输出 |
| exclusive_resources | 独占设备、锁、共享缓存等资源 ID 列表 |
| owner | 实际主写者 ID，分配前 pending |
| base_sha | 核对后的基线提交，未知时 pending |
| workspace | 主工作区或独立目录的绝对路径，分配前 pending |
| isolation | shared / detached-worktree / serial |
| result_version | 验证后的提交或差异摘要及证据引用，未验证时 pending |
| source_plan_ids | `<plan IDs>` |
| source_spec_ids | `<spec/checklist IDs>` |
| owner_agent | `<canonical primary agent>` |
| support_agents | `<canonical agents or none>` |
| owner_skill | 专业模式唯一 canonical ID，其他模式 null，未核 pending |
| mode | professional / general / MANUAL / HYBRID / blocked，旧无模式按专业约束 |
| method | 版本化专业依据、规范、实际主体及独立验法引用 |
| outputs | 自建入口、归属、预期缺席、创建与验收步骤 |
| binding | 项目、输入及前驱摘要、七项凭据、操作权、锁和交还条件 |
| supporting_skills | `<canonical supporting Skills or none>` |
| allocation_evidence | `<plan/spec/project evidence and reason>` |
| capability_source_version | `<plugin id, source path, plugin version or commit SHA, availability check>` |
| confidence | `<level>` |
| status | `ready/in_progress/waiting_human/stopping/cancelled/pending_integration/blocked/not-run/pass/fail` |
| planned_commit_id | `<C-## or none>` |
| changes_existing_behavior | `no / yes / uncertain` |
| pre_change_user_gate | `not-required / awaiting_user_reply / approved / blocked` |

#### 目标

`<single observable outcome>`

#### 范围

- 包含：`<files, symbols, behavior>`
- 不包含：`<explicit exclusions>`
- 文件范围：`<relative paths>`
- 所属层：`<App/Service/Platform/Impl/Vendor or internal role>`

#### 前置条件与依赖

- 前置任务：引用本项 depends_on，核对所需 result_version 是否实际可见。
- 外部前提：`<confirmed configuration/resource>`
- 依赖证据：`<source paths or commands>`

#### 执行步骤

1. `<ordered action>`
2. `<ordered action>`
3. `<ordered action>`

#### 输出物

- 文件：`<paths>`
- 符号/接口：`<symbols>`
- 中间产物：`<artifacts>`

#### 约束边界

- 接口和依赖：`<allowed/forbidden>`
- 资源与生命周期：`<ownership/init/release>`
- 并发、ISR、DMA：`<constraints>`
- 内存和生成边界：`<constraints>`

#### 验证

| 字段 | 内容 |
|---|---|
| 证据等级 | `static/host/build/target/physical` |
| 命令或条件 | `<absolute cwd + command or hardware condition>` |
| 预期结果 | `<observable pass condition>` |
| 产物位置 | `<absolute artifact path>` |
| 当前状态 | `not-run/pass/fail/blocked` |

#### 执行与代码变更记录

每个任务完成或阻塞时回写本表；本表记录单个 Task 的执行起止时间，端到端总墙钟从需求提出时间开始计算（包括等待时间）。

| 字段 | 内容 |
|---|---|
| 执行开始/结束时间 | `<ISO-8601 timestamps with timezone>` |
| 开始/完成分支与 commit | `<branch @ SHA before> / <branch @ SHA after>` |
| 修改文件与代码位置 | `<path : symbol/line range>` |
| 实现功能/变更摘要 | `<what behavior/function changed>` |
| 对应 Spec/Task 验收项 | `<stable requirement/task IDs>` |
| Task diff 标识 | `<diff id or SHA-256; none if unavailable with reason>` |
| 里程碑提交 | `<commit id + time + C-## or not committed>` |
| 验证证据 | `<command, cwd, result, artifact path>` |
| 既有功能通知 | `<not-required / user notified and waiting / approved>` |

修改既有功能行为或破坏接口/兼容性时，已同意范围关联方案审批依据，不重复等待；新增影响必须在修改前通知用户并等待回复；收到回复后再实施。向后兼容的新增能力不触发该门禁。仅在 Plan/Task 已授权的本地里程碑范围内调用 `them-project-management/git-change-commit` 提交；不得自动 push。

#### 失败处理与回滚

- 失败现象：`<symptom>`
- 定位顺序：`<diagnosis sequence>`
- 重试/降级：`<bounded behavior>`
- 回滚：`<reversible action>`
- 回传条件：`<when to stop and return upstream>`

### 拆分投影与冲突表

下例只用于核对结构。example 从已冻结计划取任务 D1，decision 是假设工具与写权已核后的创建意图。binding 仅示范拆分资格，不含实施授权。旧任务保留原顺序和在途锁。实际填写时替换示例身份和证据，未核不得认领。

```json
{
  "wf21":1,
  "example":{"id":"D1","project":"demo","dependsOn":[],"read_set":["source@s1"],"write_set":["demo.csproj"],"outputs":["demo.csproj"],"decision":"create"},
  "binding":{
    "stage":"breakdown","operation":"split","ruleVersion":"2.1.0","project":"demo","task":"D1","version":"v1",
    "inputDigest":"d4467ea606ef5358083d4adcb0ef66a76b2293ae3a7922557fa80a5cff23ec13",
    "mode":"general","actor":"worker-B","orchestrator":"scheduler","verifier":"verifier-C",
    "method":"adapter@1","standard":"standard@1","verification":"independent build",
    "write_set":["demo.csproj"],"lock":"task-scope","risk":"local","rollback":"preserve existing files",
    "cap":{"identityAndPermission":true,"method":true,"tools":true,"standard":true,"verification":true,"ownership":true,"rollback":true},
    "host":{
      "actor":"worker-B","role":"implementer","active":true,"permitted":true,"current":true,"specialist":null,
      "method":"adapter@1","standard":"standard@1","verifier":"verifier-C","independent":true,
      "writable":["demo.csproj"],"lock":"task-scope","safety":"verified",
      "required":["sdk"],"resources":{"sdk":{"state":"available","evidence":"sdk-log"}}}
  },
  "legacy":{"source":{"project":"demo","digest":"old-1","version":"2.0.0","tasks":[{"id":"old-2","lock":"in-use"},{"id":"old-1"}]},"schedule":"serial"},
  "conflicts":{
    "hiddenRead":"add-edge-and-recheck","ownOutput":"remove-self-input","missingResource":"blocked",
    "parentMissing":"short-lock-recheck","pathOnly":"detached-or-serial","sharedDevice":"serial",
    "noGroup":"serial","prerequisiteNotVisible":"wait","disjoint":"parallel-candidate"
  }
}
```

## 5. 任务级验收汇总

| task_id | 验收项 | 证据等级 | 命令/条件 | 预期结果 | 产物 | 状态 |
|---|---|---|---|---|---|---|
| T-001 | `<criterion>` | `<level>` | `<command/condition>` | `<pass condition>` | `<artifact>` | `not-run/pass/fail/blocked` |

静态、主机、构建、目标运行和实物证据必须分开记录，较低等级证据不能替代较高等级结论。

## 6. 阻塞与未验证项

| ID | 类型 | 内容 | 影响任务 | 证据/补证动作 | 状态 |
|---|---|---|---|---|---|
| B-01 | `阻塞/未验证` | `<item>` | `<task IDs>` | `<evidence or next action>` | `open/closed` |

## 7. 下游交接

- 需求/约束输入：`<actual Spec absolute path @ ID/version>`
- 实施路线输入：`<absolute path>/plan.md`
- 任务清单：`<absolute path>/.ai/spec-workflow-docs/TASK-YYYYMMDD-<short-name>.md`
- 阶段级 Agent/Skill 基线：`<plan.md 第 8A 节>`
- 任务级分配：`<每项任务的 owner_agent/support_agents/owner_skill/supporting_skills>`
- 执行规则：`<依赖顺序、并行组和禁止跳过的前置任务>`
- 代码完成后：交接 `workflow-final-review`
- 里程碑提交授权：`<plan.md 8B commit IDs and precise task file scope>`
- 新事实回传：`<workflow-integration-plan or workflow-review-gate>`
