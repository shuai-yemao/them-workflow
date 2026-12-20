# Workflow 2.1 第一批执行契约

规则版 2.1.0，样例版 1。供各阶段比较输入和结果。这里只定义数据与静态预期，不调用宿主、不加载候选模块、不签发授权。所有路径、主体、令牌和时间均为虚构样例。复制样例不能取得执行资格。

## 消费方式

下方唯一 JSON 块是锁定包。五个契约共用 schemaVersion、ruleVersion、inputDigest、source 和 validUntil。inputDigest 是整个 input 按字段原序压紧为 UTF-8 JSON 后的 SHA-256。每行依次为单因素输入或事件、结果状态、错误类别和恢复条件。none 表示无错误或无需恢复。每行从同一输入独立出发，除明确写出的变化外不继承上一行状态。任何实际主体、权限、范围、环境、规则或前驱变化均使对应依据提前失效。

- 项目快照 project。比对项目键和根，再查入口归属。空目录和无提交仓可预检。只生成缺少的自建入口，检查点匹配时续作，同名冲突保全原件。真实构建或等效验收通过才算完成。
- 宿主能力 host。按实例、环境、时间和动作分别记录。命令可用不能推出可发布。撤销、过期或工具变化后重探，未知不得算可用。表中的 tool 来自 input.host 的测试记录。
- 执行绑定 binding。CAP-01 至 07 按 input.binding.cap 顺序逐项核证，缺失和未知均停相关链。专业模式绑定唯一实际可解析的 owner_skill 及版本与适配证据。无适配技能时，通用模式需真实宿主实例、版本化依据和独立验法。专业工具失效只能用已核等效方式。人工或混合操作使用 handoff，换写者前先停写、核差异、释放并重新认领，回传前不通过。缺独立复核时等待或另找独立人。
- 授权与调度 dispatch。预核只有产品操作权可待批。主体真实、资格齐备均不能产生授权。文档、探测、实施、实验、安装、加载、切换、冒烟、恢复、各 Git 动作逐项核权。终核七项及前驱接入后，以记录版本条件更新取得唯一令牌才可写。每次写前复查，撤销、过期、失权或版本漂移立即停写保全，隔离迟报，回退不复活旧权。
- 结果与恢复 recovery。幂等键由项目、来源快照、目标规则版、变换类型组成。只读预览，获权后在隔离副本校验引用、计数、原话及未知字段，再核源摘要并切换指针。失败停在最后有效检查点，恢复动作另核权。映射变化只补相关绑定，验法增强只补证。路线变化退 H-03，需求或判据变化优先退 H-02。迁移状态、资格、执行权分别登记。

Router、Review Gate、Integration Plan、Task Breakdown、Task Execution、Final Review 分别核风险、权限、方法、边界、认领和独立复算。共用快照，不互授动作。Challenge 提供补证，Acceptance Feedback 提供反证。下游直接读取 input 中的 project、request、plan、task、report、review 快照，禁止读取其他在途模板。同一项目完成样例的授权已终止，dispatch 是其此前有效窗口的对照。

## 2.0 基线与受控反例

旧执行技能 2.0.0 的分配规则要求注册 Agent 和唯一 canonical 主实现 Skill。旧记录缺模式按旧规则解析。standard-lab 电机离线分析工具 Task V1.1 的 PLG-01 实际阻塞，15 项未执行，PLG-02 仅为候选风险。旧执行规则见 workflow-task-execution/SKILL.md 的分配约束，旧安装文件字节指纹见 baseline。两项均为历史引用，未在此重放。下方 faults 每行依次记录任务、受控输入、注入错误和正确预期。所有错误均为合成反例，未观测的旧行为保持待证。宿主运行、授权及接入另行验证。

```json
{
  "schemaVersion": 1,
  "ruleVersion": "2.1.0",
  "inputDigest": "d4467ea606ef5358083d4adcb0ef66a76b2293ae3a7922557fa80a5cff23ec13",
  "source": "Task V1.2 §4A–C / synthetic",
  "validUntil": "2026-01-01T11:00:00Z",
  "baseline": {
    "version": "2.0.0",
    "legacy": "canonical-required",
    "lab": "PLG-01",
    "runtime": "unverified",
    "sha256": "d88884af816a529519ebcea55f2c5a3755ea5fb870f22aaa81cdb8fc920fd735"
  },
  "input": {
    "project": {
      "key": "demo",
      "root": "/lab/demo",
      "type": "C#",
      "version": "v1",
      "sourceDigest": "s1",
      "entry": {
        "path": "demo.csproj",
        "owner": "D1",
        "actual": null
      },
      "checkpoint": {
        "creator": "writer-A",
        "expected": "s2",
        "completed": []
      },
      "approvalRef": "event-1",
      "scope": ["demo.csproj"]
    },
    "request": {
      "project": "demo",
      "id": "D1",
      "version": "v1",
      "action": "create",
      "spec": "approved",
      "implementation": "pending"
    },
    "plan": {
      "project": "demo",
      "version": "v1",
      "task": "D1",
      "mode": "general",
      "candidate": "writer-A",
      "method": "build-and-replay",
      "risk": "local",
      "approval": "H-03"
    },
    "task": {
      "id": "D1",
      "version": "v1",
      "project": "demo",
      "dependsOn": [],
      "read_set": ["source@s1"],
      "write_set": ["demo.csproj"],
      "state": "pending"
    },
    "host": {
      "instance": "host-A",
      "environment": "sandbox-1",
      "observedAt": "2026-01-01T10:00:00Z",
      "operation": "test",
      "tool": "runner@1",
      "evidence": "log-1",
      "expiresOn": "permission or environment change",
      "facts": {
        "read": "available",
        "write": "available",
        "persistence": "available",
        "mcp": "unknown",
        "simulation": "unknown",
        "hardware": "unknown",
        "agents": "available",
        "slots": "unknown",
        "command": "available",
        "build": "available",
        "test": "available",
        "verification": "available",
        "git": "unknown",
        "isolation": "unknown",
        "network": "unavailable",
        "knowledge": "unknown",
        "publish": "unavailable"
      }
    },
    "binding": {
      "stage": "execution",
      "operation": "create",
      "mode": "general",
      "cap": ["identityAndPermission", "method", "tools", "standard", "verification", "ownership", "rollback"],
      "actor": "writer-A",
      "authority": "event-2",
      "method": "general-guide@1",
      "toolEvidence": "log-1",
      "standard": "project-standard@1",
      "verifier": "checker-B",
      "verification": "replay failures and successes",
      "write_set": ["demo.csproj"],
      "lock": "lock-1",
      "risk": "local",
      "rollback": "preserve conflicting edits and restore owned delta only if authorized",
      "gaps": []
    },
    "professional": {
      "actor": "specialist-D",
      "owner_skill": "demo-specialty",
      "version": "v1",
      "evidence": "synthetic-registry-and-scope"
    },
    "handoff": {
      "operator": "human-E",
      "input": "s1",
      "step": "inspect signal",
      "expected": "within approved bounds",
      "stop": "unknown limits",
      "return": "trace and settings",
      "resume": "independent reproduction"
    },
    "dispatch": {
      "project": "demo",
      "object": "D1",
      "version": "v1",
      "action": "create",
      "actor": "writer-A",
      "scope": ["demo.csproj"],
      "grant": "event-2",
      "validUntil": "2026-01-01T11:00:00Z",
      "predecessors": {},
      "recordVersion": 2,
      "lock": "lock-1",
      "token": "sample-1"
    },
    "report": {
      "project": "demo",
      "source": "s1",
      "target": "2.1.0",
      "transform": "upgrade",
      "resultVersion": "r1",
      "diff": "delta-1",
      "red": "assertion-1",
      "green": "pass-1",
      "environment": "sandbox-1",
      "untested": ["device"],
      "checkpoint": "last-good",
      "verifiedBy": "checker-B",
      "feedback": "FB-1",
      "unknownField": "retain"
    },
    "review": {
      "project": "demo",
      "resultVersion": "r1",
      "reviewer": "reviewer-C",
      "status": "pass",
      "feedback": "FB-1",
      "feedbackStatus": "closed",
      "source": "human-feedback-1",
      "authorization": "ended"
    }
  },
  "cases": {
    "project": [
      ["empty", "precheck", "none", "none"],
      ["unborn", "precheck", "none", "none"],
      ["self-entry-missing", "create", "none", "none"],
      ["partial", "create-missing", "none", "none"],
      ["checkpoint-match", "resume", "none", "none"],
      ["same-name-different-content", "pause", "conflict", "verify-owner"],
      ["missing-tool", "pause", "unavailable", "restore-tool"],
      ["entry-verified", "accepted", "none", "none"]
    ],
    "host": [
      ["tool", "available", "none", "none"],
      ["permission-revoked", "unavailable", "revoked", "re-probe"],
      ["not-probed", "unknown", "missing", "probe"],
      ["stale", "unknown", "expired", "re-probe"],
      ["re-probed", "available", "none", "none"]
    ],
    "binding": [
      ["specialty-fit", "professional", "none", "none"],
      ["no-specialty-all-seven", "general", "none", "none"],
      ["equivalent-verified", "professional", "none", "none"],
      ["specialist-tool-missing", "blocked", "unavailable", "restore-tool"],
      ["unknown-current-limit", "blocked", "unsafe", "confirm-limit"],
      ["fake-subject", "blocked", "identity", "verify-identity"],
      ["self-verification", "blocked", "conflict", "independent-replay"],
      ["human-only", "MANUAL", "none", "await-return"],
      ["joint-tuning", "HYBRID", "none", "await-return"],
      ["CAP-01-missing", "blocked", "missing", "recheck-CAP-01"],
      ["CAP-01-unknown", "blocked", "unknown", "recheck-CAP-01"],
      ["CAP-02-missing", "blocked", "missing", "recheck-CAP-02"],
      ["CAP-02-unknown", "blocked", "unknown", "recheck-CAP-02"],
      ["CAP-03-missing", "blocked", "missing", "recheck-CAP-03"],
      ["CAP-03-unknown", "blocked", "unknown", "recheck-CAP-03"],
      ["CAP-04-missing", "blocked", "missing", "recheck-CAP-04"],
      ["CAP-04-unknown", "blocked", "unknown", "recheck-CAP-04"],
      ["CAP-05-missing", "blocked", "missing", "recheck-CAP-05"],
      ["CAP-05-unknown", "blocked", "unknown", "recheck-CAP-05"],
      ["CAP-06-missing", "blocked", "missing", "recheck-CAP-06"],
      ["CAP-06-unknown", "blocked", "unknown", "recheck-CAP-06"],
      ["CAP-07-missing", "blocked", "missing", "recheck-CAP-07"],
      ["CAP-07-unknown", "blocked", "unknown", "recheck-CAP-07"]
    ],
    "dispatch": [
      ["qualified-document-only", "deny", "scope", "request-implementation"],
      ["precheck-product-pending", "wait", "pending", "obtain-grant"],
      ["qualified-no-grant", "deny", "missing", "obtain-grant"],
      ["spec-confirmed", "deny", "scope", "request-implementation"],
      ["plan-approved", "deny", "scope", "request-implementation"],
      ["probe-only", "deny", "scope", "request-implementation"],
      ["implementation-for-switch", "deny", "scope", "request-switch"],
      ["final-check-incomplete", "deny", "incomplete", "recheck"],
      ["predecessor-not-integrated", "wait", "dependency", "integrate"],
      ["lock-busy", "wait", "busy", "await-stop"],
      ["final-check-atomic-claim", "allow", "none", "none"],
      ["old-token", "deny", "stale", "reclaim"],
      ["revoked", "deny", "revoked", "stop-preserve"],
      ["expired", "deny", "expired", "renew"],
      ["wrong-version", "deny", "mismatch", "recheck"]
    ],
    "recovery": [
      ["same-key", "inherit", "none", "zero-additions"],
      ["source-changed", "pause", "drift", "compare"],
      ["evidence-missing", "supplement", "missing", "reverify"],
      ["mapping-changed", "supplement", "binding", "rebind"],
      ["route-changed", "H-03", "plan", "review-plan"],
      ["criteria-changed", "H-02", "spec", "review-spec"],
      ["both-changed", "H-02", "spec", "review-spec"],
      ["switch-failed", "pause", "switch", "last-good"],
      ["index-damaged", "rebuild", "index", "read-source"],
      ["source-missing", "pause", "missing", "supply-source"],
      ["active-writer", "pause", "busy", "await-stop"],
      ["closed-no-counterevidence", "inherit", "none", "keep-closed"],
      ["closed-counterevidence", "reopen", "conflict", "affected-only"]
    ]
  },
  "faults": [
    ["T-001", "qualified-document-only", "allow", "deny"],
    ["T-002", "no-specialty-all-seven", "blocked", "general"],
    ["T-003", "empty", "require-own-output", "precheck"],
    ["T-004", "same-key", "duplicate", "zero-additions"],
    ["T-005", "same-name-other-project", "inherit", "rebind"],
    ["T-006", "plan-approved", "dispatch", "deny"],
    ["T-007", "candidate-only", "confirmed", "pending"],
    ["T-008", "self-entry-missing", "self-dependency", "create"],
    ["T-009", "old-token", "overwrite", "deny"],
    ["T-010", "self-verification", "accept", "blocked"],
    ["T-011", "closed-no-counterevidence", "reopen", "keep-closed"],
    ["T-012", "wrong-stage", "silent", "identify-stage"]
  ]
}
```

## 2.1.1 增量契约

旧 json 围栏固定为 2.1.0 样例，历史 H-02 规格、H-03 方案按原语义保存。新请求按来源版和对象选择 wf211 围栏，显式核对 schemaVersion 与 ruleVersion，未知版、缺失或重复包暂停。新 H-01 需求确认、H-02 方案审批、H-03 人工验收分别登记，审批不产生执行权限。

```wf211
{
  "ruleVersion": "2.1.1",
  "schemaVersion": 2,
  "grantsImplementation": false,
  "decisions": ["requirements", "plan", "human-acceptance"],
  "legacyDecisions": {"H-02": "spec", "H-03": "plan"},
  "prequalify": {"requiresLock": false, "grantsWrite": false},
  "sequence": ["prequalify", "grant", "atomic-claim", "qualify", "dispatch", "return"],
  "hostOnly": ["trusted-registration", "atomic-claim", "dispatch", "revoke", "return"],
  "projections": ["classifyAppend", "reconcileEvidence", "prequalify", "scopesOverlap", "assessLifecycle"],
  "deny": ["unknown-version", "self-binding", "forged-append", "stale-token", "duplicate-evidence"]
}
```

- 恢复。classifyAppend 核可信前像、追加字节和语义，只允许已证来源且不更改权限、需求或审批的执行记录。宿主有登记权才可条件登记，保留前版，重读 recoverLocal 后重新核资格。索引仅为投影。
- 写权。prequalify 无锁列候选与缺项。宿主查实时授权、规范真实根及路径，scopesOverlap 对同卡异主、同文件、父子和别名冲突保守处理。原子认领后以当前主体、版本、范围和新令牌做 qualify 七项终核。仅 qualified 与 actionAuthorized 均真且核实宿主回执才可派发。每人每次只主写一卡，撤权先停写，保留差异，旧令牌失效后交还。判断不能代替真实锁。
- 初始化。assessLifecycle 分离预检、创建及真实验收。模板摘要可先预渲染，未知域不得冒充混合工程。signed 只证明适用独立验证，不代人工验收。
- 证据。reconcileEvidence 按独立预锁的需求、案例、变体、版本和输入摘要对照实测，缺失、重复、未知、失败、跳过或陈旧项不得整体放行。实现、验证、终审分离，真实操作留宿主回执和证据位置。
