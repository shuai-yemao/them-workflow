# THEM Workflow

THEM 是 **TNSH's Embedded** 的缩写。THEM Workflow 为嵌入式项目提供需求路由、需求约束、评审门禁、集成计划、任务拆解与自动执行、最终审查等 Skills。

本仓库是独立维护的 Workflow 插件仓库。16 个 Skill、所需共享上下文快照、最小契约 helper、Skill map、测试和校验工具都随仓库维护，不依赖 MCU Workbench 根仓库的 Skill catalog。

## 安装与更新

### Codex

```sh
codex plugin marketplace add shuai-yemao/them-workflow
codex plugin add mcu-workbench-workflow@them-workflow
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
- `workflow-claude-layering`：Claude 分层约束与工程接入。
- `embed-ai-tool`、`embedded-change-report`、`embedded-project-intake`：工具入口、变更报告和工程接入。
- `mrd-to-prd`、`market-mrd-analyst`：市场需求与产品需求流程。
- `embedded-llm-guardrails`、`embedded-production-test-tool`、`your-skill-name`：工程 LLM 防护、生产测试工具流程和 Skill 模板。
- Codex 与 Cursor 单插件注册、独立 Skill map、包内共享上下文、投影同步器、校验器和回归测试。

## 更新记录

- 2026-12-03：迁入 Workflow 输出、任务执行与最终审查契约测试，覆盖拆仓后的独立 Skill 内容。

### 1.0.0 — 2026-12-02

- 基于冻结源提交 `98cbc31ce23fafe41393599cd817d0e37d325d19` 拆分 Workflow 插件并保留其 Git 历史。
- 将 16 个 Skills、153 个共享上下文文件、包内契约和测试纳入单独维护。
- 移除对根仓库 catalog 和全局共享 helper 的运行时依赖。
- 增加显式目标路径投影、冲突/漂移保护、Codex/Cursor manifests 和 CI 校验。
- 增补软件架构知识图谱的来源、节点、边及 App/Service/Platform/Impl 契约回归测试。

## 许可证

MIT，见 [LICENSE](LICENSE)。
