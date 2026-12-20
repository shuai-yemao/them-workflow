# 本地开发与验证

在仓库根目录使用 Node.js 18 以上版本、Git 和 tar。依赖按锁文件安装。使用已安装的 Codex CLI 执行最后一项。

```sh
npm ci
npm test
npm run validate
npm run validate:manifests
npm run validate:links
node scripts/check-codex-install.js
```

本地演练从 HEAD 取 Skill 和引用，叠加当前工作区的 Codex 清单、市场及展示资源，使用临时 Git 仓和独立 CODEX_HOME。演练检查新装、换版、资源删除、旧身份与中断恢复。生成的临时版本只用于测试。不要将成功输出当作桌面验收。

## 看懂现有 CI

打开 Actions → CI，选择对应提交。push 和 pull_request 是触发事件，validate 是检查任务，Runner 是执行任务的机器。展开失败的 Step，先找第一条报错，再在本地运行对应命令。参见[现有配置](../.github/workflows/ci.yml)。

## 桌面验收

独立环境中先安装 N 版，记录来源和界面，再准备 N+1。只通过插件管理界面发现和执行更新。分别查看原会话、新会话和重启后的表现。截图检查名称、图标、短介绍、提示词、旧入口是否残留，遮蔽账号及私有路径。没有更新按钮时记录阻塞，不要先运行 CLI 刷新。

CI 负责检查，Release Plugin 负责准备候选与登记版本。工作流合入默认分支后才可在网页运行。请先看[发布操作指南](release.md)，默认只模拟。不得把令牌写入仓库或日志。
