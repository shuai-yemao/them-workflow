# THEM Workflow

THEM 是 **TNSH's Embedded** 的缩写。THEM Workflow 为嵌入式项目提供需求路由、需求约束、评审门禁、集成计划、任务拆解与自动执行、最终审查和用户验收反馈等 Skills。

本仓库是独立维护的 Workflow 插件仓库。8 个 Skill、所需共享上下文快照、最小契约 helper、Skill map、测试和校验工具都随仓库维护，不依赖 MCU Workbench 根仓库的 Skill catalog。

## 安装与更新

### Codex

```sh
codex plugin marketplace add shuai-yemao/them-workflow
codex plugin add them-workflow@them-workflow
```

刷新 GitHub 来源：

```sh
codex plugin marketplace upgrade them-workflow
```

然后从 Codex 插件管理界面更新已安装插件。

### Cursor 本地插件

```sh
git clone https://github.com/shuai-yemao/them-workflow.git ~/.cursor/plugins/local/them-workflow
```

更新时在本地仓库运行 `git pull`，再在 Cursor 执行 **Developer: Reload Window**。

## 本地验证

需要 Node.js 18 或更高版本：

```sh
npm ci
npm test
npm run validate
npm run validate:manifests
npm run validate:links
```

如需把 Skills 和它们引用的共享上下文投影到工程 `skills/` 下，必须显式提供目标工程绝对路径：

```sh
npm run sync:skills -- --project-root /absolute/path/to/firmware-project
```

投影器不推断全局工程路径，并使用 Workflow marker 检查冲突、用户修改和文件归属。

## 已实现功能

- `workflow-requirements-router`、`workflow-requirements-challenge`：需求约束与澄清。
- `workflow-review-gate`、`workflow-final-review`：实现前门禁与交付前最终审查。
- `workflow-integration-plan`、`workflow-task-breakdown`、`workflow-task-execution`：集成设计、任务分解与依赖驱动执行。
- `workflow-final-review`、`workflow-acceptance-feedback`：独立最终审查、Spec 验收对照、用户手工测验指导和反馈回流。
- Spec 文档按 `.ai/spec-workflow-docs/SPEC-YYYYMMDD-<short-name>.md` 命名；跨插件能力索引位于 Plan Skill 中并在执行前核实 Skill 可用性。


- Codex 与 Cursor 单插件注册、独立 Skill map、包内共享上下文、投影同步器、校验器和回归测试。

## 更新记录

- 2026-12-03：迁入 Workflow 输出、任务执行与最终审查契约测试，覆盖拆仓后的独立 Skill 内容。

### 1.0.0 — 2026-12-02

- 基于冻结源提交 `98cbc31ce23fafe41393599cd817d0e37d325d19` 拆分 Workflow 插件并保留其 Git 历史。
- 将原有 7 个 Skills、153 个共享上下文文件、包内契约和测试纳入单独维护。
- 移除对根仓库 catalog 和全局共享 helper 的运行时依赖。
- 增加显式目标路径投影、冲突/漂移保护、Codex/Cursor manifests 和 CI 校验。
- 增补软件架构知识图谱的来源、节点、边及 App/Service/Platform/Impl 契约回归测试。

## 许可证

MIT，见 [LICENSE](LICENSE)。

## Skill 迁移

`embed-ai-tool` 已迁入 THEM Delivery（规范插件 ID：`them-delivery`）；安装引导与模糊工具指令从该插件获取。Workflow 保留原有 7 个需求、审查、计划、任务及最终复核 Skills，并新增验收反馈 Skill。

## Core Skill commands

Cursor: /use-workflow-requirements-router, /use-workflow-final-review, /use-workflow-acceptance-feedback

Codex: invoke $workflow-requirements-router, $workflow-final-review, $workflow-acceptance-feedback

## 使用示例

### 启动与选择模式

在项目中调用 `$workflow-requirements-router`，例如“给电机增加过温保护，先确认触发和恢复条件”。AI 会先查项目证据，逐题澄清关键缺口，再用专业提示词和摘要复述需求。确认需求后才能生成正式规格。

标准模式将 Spec、Plan、Task 和验收反馈放在同一个 `.ai/spec-workflow-docs/` 目录。先批准规格（H-02），再确认方案（H-03），之后才拆分任务。

对局部、可回退、单项可验收的改动，可明确提出“用 FAST 调整保存按钮文案，保留原操作”。通过[风险检查](skills/workflow-requirements-router/references/spec-rigor-by-risk.md)后，仅维护 `.ai/spec-workflow-docs/FAST-YYYYMMDD-<short-name>.md`，在同页保留四清单、任务、验证和反馈。可一次明确批准已展示的规格和最小方案，两项批准分别记录。若新增跨模块改动、共享硬件资源或需要多个任务，先暂停相关写入，沿原需求 ID 转标准模式，复用有效证据并重审受影响部分。

### 并行、接管与续作

- **并行执行**：“A、B 独立，C 只依赖 A，允许用多个 Agent。”宿主支持、已获授权且有收益时，A 和 B 可同时启动。A 通过且结果对 C 可见后即可启动 C。无冲突可共享目录，有可隔离冲突时经授权使用 Git worktree（detached HEAD），不创建任务分支。共享探针仍须排队。能力或收益不足时串行，无法安全执行则暂停。主编排者集成后统一验证。
- **手动接管**：“我来调 PID，请列出操作位置和需要回传的波形。”先确认原执行者停写，再接管。交还时提供参数、工况和实测结果，AI 核对差异后决定是否复测。证据不足时保留待验状态。
- **跨会话恢复**：“按需求 ID 继续，先告诉我有哪些未测试的改动。”提供实际需求 ID 后，AI 核对版本、负责人、工作区与证据，列出有效结果和待办。已改未测的任务从核对差异和补测继续，归属不清时暂停相关写入。
