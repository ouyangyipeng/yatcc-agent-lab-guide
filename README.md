# YatCC Agent Lab 使用指南

[阅读图文指南](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/) · [跟做一份观测周报](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/#start) · [比较两个绕流工况](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/#sphere)

这份指南用一个观测站的合成样例介绍管理层、执行层和资源层。读者可以播放短片、下载配套的 CSV 和 PDF、放大界面截图，并切换执行员查看材料权限。

![YatCC Agent Lab 三层协作示意图](assets/poster.png)

## 资料与范围

- 工作台截图与短片使用同一组教学数据。不同任务的分工、用量和输出会有差异。
- 球体绕流图来自三维格子玻尔兹曼求解器在第 800 步的中心切片。两个工况共用网格、球径与来流速度。切换图片不启动计算，数据仅用于教学。
- 本期云端体验于北京时间 2026 年 12 月 28 日 19:19 截止。届时页面将收起外部体验入口，静态指南、示例和短片仍可使用。

## 维护

仓库只包含静态页面、插图、短片与教学材料。从 `gh-pages` 分支根目录发布，无需构建。更新体验时间时修改 `index.html` 中的 `time` 日期和显示文字，并核对 `guide.js` 中的工作台与演示域名。
