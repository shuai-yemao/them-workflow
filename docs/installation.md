# 安装与来源核对

先确认终端能运行 `codex --version`，再用 `codex plugin marketplace list` 查看是否已配置 them-workflow。已有同名来源时先看[迁移说明](migration.md)，不要重复添加。

## 正式用户

1. 确认 [GitHub 默认分支的插件清单](https://github.com/shuai-yemao/them-workflow/blob/main/.codex-plugin/plugin.json) 中 name 为 them-workflow，版本与期望发布记录一致。若仍为旧名，等待正式切换。
2. 首次安装时运行 `codex plugin marketplace add shuai-yemao/them-workflow --ref main`，将市场固定到正式分支。
3. 打开 Codex「插件」，找到 THEM Workflow。核对市场和插件名称，选择安装并启用。
4. 在新会话输入「用 Workflow 列出需求澄清和人工验收的入口，先不要改文件」。结合插件详情核对[八个入口](skills.md)。

## 更新

在插件管理页选择「市场」，找到 THEM Workflow 所在行，点击「升级」。若当前页面只有「公开」和「个人」，从右上角设置进入管理页。详情页的「卸载」不用于升级。核对新会话和更新日志中的新增行为。界面没有提示时按[排障步骤](troubleshooting.md)区分来源、快照与安装缓存。仅凭图标变化不能证明版本更新。

## 开发者

隔离测试环境可以使用 `codex plugin marketplace add shuai-yemao/them-workflow --ref develop`。该命令读取远端开发分支，不包含本地未提交内容。切勿在日常工作环境覆盖同名正式来源。
