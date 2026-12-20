# Spec 开发力度与风险分级

## 目的

所有请求先经 RCP 事实与证据分诊。低风险短期工作精简文档，跨模块、不可逆、敏感或多人协作加强约束、审查与验证。

## 基础力度

| 任务类型 | `spec_rigor` | 最小记录/交付物 | 是否进入代码施工 |
|---|---|---|---|
| 一次性原型、非生产实验或验证 | `prototype` | RCP/会话记录目标、临时边界、有效期及不承诺项 | 不施工，转生产须升级 |
| 小型局部功能、单层、低耦合、可快速回滚 | `lightweight` | `spec.md`：范围、非目标、3–5 条验收标准、风险和回滚方式 | 仅单项局部施工，不跨层或扩展隐含需求 |
| 跨模块、跨层、公共接口、持久化状态、硬件/RTOS 资源或长期维护功能 | `full` | `spec.md`、`plan.md`、`task.md`、测试/检查证据 | 可以进入完整实施链路 |

正式任务文件沿用 `task.md`，外部 `tasks.md` 仅是同义称呼，不改变文件契约。

## 风险叠加项

基础力度确定后，遇到以下风险必须追加门禁，不得降级：

| 风险信号 | 追加要求 |
|---|---|
| 支付、权限、隐私、密钥、身份、审计或合规 | `human_review`：完整 Spec + 人工审查；记录威胁、失败场景、审计要求和验证证据 |
| 多人或多 Agent 开发、长周期维护、多个仓库/团队依赖 | `versioned`：记录明确依赖、负责人、交接物、版本/提交和变更记录 |
| ISR/DMA、并发、内存所有权、实时性、启动/OTA、故障安全或关键硬件边界 | 至少升级到 `full`；按影响增加人工审查和目标/实物验证 |
| 不可逆数据变更、破坏兼容性、公共 API 或安全边界变化 | 至少 `full + human_review` |

合并所有命中项。`prototype` 不覆盖敏感、不可逆或生产风险，转生产必走 `full` 及适用叠加项。

## 选择算法

1. 先根据任务类型选择基础 `spec_rigor`。
2. 再扫描影响范围、不可逆性/敏感性、协作复杂度、验证难度和工程资源风险。
3. 取最高基础力度，并合并全部叠加项；信息不足时按较高风险处理并提出补证问题。
4. 将 `spec_rigor`、`spec_overlays`、升级原因、最小交付物和降级/升级触发条件写入 RCP。
5. `workflow-review-gate` 复核选择；任何下游 Skill 不得自行降低力度。

## 交付模式与风险复核

先判力度和全部叠加项，再选交付模式。默认 standard。只有用户明确选择且满足条件时才启用 FAST。显式 FAST 不走极小改动快路径。

| 已核实条件 | 结果与停止点 |
|---|---|
| 仅临时探索，无生产交付和升级风险 | prototype，仅 RCP/会话记录后结束，不生成四表或 FAST 文件，不施工 |
| 局部、单层、低耦合、可快速回退，单任务足以独立验收，无升级风险 | lightweight，允许 FAST。独立 MVP 也必须满足全部条件 |
| 跨模块、跨层、多任务交付、持久化、长期维护、并发、一般共享资源、共享 RTOS 资源、ISR/DMA、实时性或硬件边界 | full，切回标准模式，按风险追加人工与实物核验 |
| 公共 API、破坏兼容、不可逆、安全、权限、支付、隐私、密钥、身份、审计或合规 | full + human_review，标准模式，保留失败场景和审计证据 |
| 多人或多 Agent、跨仓库或团队依赖、长期维护 | 追加 versioned。并行开发另命中 full，不得在 FAST 内拆为多任务 |

按下表处理路由变化。安全限制优先，模式选择本身不授予方案批准或操作权。

| 条件 | 动作 |
|---|---|
| 风险升级至 full 或 human_review | 先停写受影响范围并保存差异，转 Standard。确认停写前不转锁。 |
| 风险未明 | 暂定 Standard，暂停相关写入，补证后重判。 |
| 显式 Standard | 保留用户选择，即使后续符合快速条件也不改道。 |
| 初次符合或风险下降后满足上述 lightweight 条件 | 主动推荐 FAST 并说明可省步骤。降级须重新取得适用选择，可随同版完整回复一起确认；未选仍走 Standard。 |

正式 FAST 仅维护 `<project_root>/.ai/spec-workflow-docs/FAST-YYYYMMDD-<short-name>.md`。按[审查入口](../../workflow-review-gate/SKILL.md)分版本登记同页决定，旧双审批仅适用于旧版在途链。后文的精简 Spec 指该页的规格部分。升级时沿用需求 ID，标准文档引用仍有效的证据，仅补差异。原 FAST 标为已转交，索引只指向当前有效版本，失效决定重审。若取消扩展，先重核原边界再继续。

## 门禁与交接

- 未指定模式且满足 Router 极小改动快路径、排除升级风险时，用户操作给最小指南，AI 实施跳过完整 Spec/Plan/Task，在已有相关 Spec 追加记录并递增版本。找不到相关 Spec 时暂停询问，不新建 Spec。
- 标准模式正式 Spec 路径为 `<project_root>/.ai/spec-workflow-docs/SPEC-YYYYMMDD-<short-name>.md`；同一需求沿用路径并递增文档版本，保留 Git 历史。
- Spec 首部提供目标、范围、关键行为、验收、风险和待确认项摘要，便于用户快速审查。
- 小改动/大改动总墙钟目标分别为 5/40 分钟；计入用户和外部等待。临近时限仍受阻时先交付当前结果与阻塞，不绕过门禁。

- `prototype`：RCP 记录最小提示词和临时边界后结束，不能分发实现 Skill。
- `lightweight`：Review Gate 仍必须放行精简 `spec.md`；若发现跨模块、跨层或资源风险，
  立即升级为 `full`，再进入 `plan.md`/`task.md` 链路。
- `full`：按现有 Review-Package → `spec.md` → `plan.md` → `task.md` → 执行 → 最终审查链路。
- `human_review`：人工审查结论是放行条件，不得由 Agent 自行代签。
- `versioned`：没有版本、负责人、依赖和变更记录时保持阻塞。

## 固定字段

```text
delivery_mode: standard | FAST
spec_rigor: prototype | lightweight | full
spec_overlays: [] | [human_review] | [versioned] | [human_review, versioned]
risk_reasons: <命中的风险信号及证据>
minimum_artifacts: <本次最低交付物>
escalation_triggers: <何时必须升级力度>
approval_required: none | review-gate | human-review
```
