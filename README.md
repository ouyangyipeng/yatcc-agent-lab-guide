# YatCC Agent Lab 文档

[使用指南](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/) · [开发者文档](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/architecture/) · [选型对照](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/architecture/#choice)

初次体验时，可以从[观测周报](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/#start)开始，下载配套的 CSV 和 PDF，核对数字和页码，再[对比两个绕流工况](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/#sphere)。

评估团队接入时，可以切换[三种验收意见](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/architecture/#revision)，观察哪些结果保留、哪些角色需要重做。开发者还可以查阅[任务域接口](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/architecture/#domain)、[运行记录](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/architecture/#interfaces)和[部署条件](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/architecture/#adoption)。

![YatCC Agent Lab 三层协作示意图](assets/poster.png)

[环境如何组装](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/architecture/#environment)与[平台接入设计](https://oyyp.nexa-lang.com/yatcc-agent-lab-guide/architecture/#platform)分别说明当前实现和下一步方案。可直接把章节链接发给需要评估的同事。

## 资料与范围

- 工作台截图与短片使用同一组教学数据。不同任务的分工、用量和输出会有差异。
- 球体绕流图来自三维格子玻尔兹曼求解器在第 800 步的中心切片。两个工况共用网格、球径与来流速度。切换图片不启动计算，数据仅用于教学。
- 本期云端体验于北京时间 2026 年 12 月 28 日 19:19 截止。届时页面将收起外部体验入口，静态指南、示例和短片仍可使用。

## 维护

开发者文档位于 `architecture/`，复用使用指南的插图与基本样式。切换任务和修订路径只改变本页示意图。工作台接口属于应用内部协议，本站不托管模型服务或后台源码。

仓库只包含静态页面、插图、短片与教学材料。从 `gh-pages` 分支根目录发布，无需构建。更新体验时间时修改 `index.html` 中的 `time` 日期和显示文字，并核对 `guide.js` 中的工作台与演示域名。
