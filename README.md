# 白浪冰社 · WHITEWAVE ICE CO.

海边的冰能卖两次价。船队出高价，但晚一天付款。鱼市收碎冰，今天就给钱。天气预报已经贴在墙上，手里这 32 贝该怎么花？

[开发题](BRIEF.md)　·　[起点](starter/index.html)　·　[参考游戏](reference/index.html)　·　[一块冰的代价](tests/compare.html)

![第七天热浪，制冰厂、鱼市与渡轮](evidence/12-ship.png)

## 只想试玩

整包下载并解压，再用桌面 Chrome 打开 reference/index.html。无需安装、构建、联网、账号或服务器。起点与成品可以分开复制运行，各自保留 vendor 文件夹。浏览器直接加载随包引擎和脚本。刷新会清空本局。

试试第一天。点三次制冰加号，给渡轮供货，鱼市卖三块。预付 14，当天收回 15，收工有 33 贝。第 2 天早上另有 23 贝显示为今晚回款，这笔钱不能提前花。可点「退一天」重新安排。

| 动作 | 鼠标或触屏 | 键盘 |
| --- | --- | --- |
| 调整计划 | 制冰与鱼市的减号、加号，渡轮供货开关 | W 增产，S 减产，D 多卖，A 少卖，F 供船 |
| 改装 | 点机组或保温仓，再点一次撤销 | 1 机组，2 保温仓 |
| 确认及清空 | 结算今天、清空计划 | Enter 结算，Esc 清空 |
| 查看 | 玩法、账本 | H、L，Esc 关闭 |
| 改写历史 | 退一天，账本可前进一天，重开需确认 | Z 退回，X 前进 |

左侧画面还可点厂房加产、左下鱼市加销量、船身切换供货。蓝色是整冰，黄色是碎冰。开门库存取自上方数字，港口显示有效计划分配后的预览。桌面推荐 1366 × 768 及以上，窄屏向下滚动可看全部行情。使用 Tab 在按钮间切换时，Enter 可按下当前焦点按钮。

## 分开发题、试玩和核验

- 开发方只收到 BRIEF.md 与 starter/。按 1 至 8 可切换起点的天气、价格与需求。这里没有经营结算和参考答案。
- 试玩方先只收到 PLAY.md 与 reference/。完成记录后，验收方再读 ACCEPTANCE.md 和 tests/。对照页依赖同级 reference/ 及其中两个脚本。
- reference/season.js 是常量，trade.js 计算计划和历史，desk.js 控制表单与账本。coast.js 绘制本地纹理，harbor.js 用 Cocos 组织场景、精灵、键盘和动画。NOTES.md 说明开发改动与测试局限。SOURCES.md 附来源及授权。
- tests/compare.html 默认展示同一个第八天。左边制 5 块，右边制 6 块。可改新计划、切换九条指令及每天的起点。对照只试算这一天，不会修改主游戏。tests/paths.js 保留原始操作，evidence/ 内有 19 张实测截图及 run.txt 输出。

## 实测环境与程序检查

Windows 11 x64，Chrome 159.0.8154.113，Cocos2d-JS v3.12（HTML5，Canvas 渲染模式）。游戏本身只需 Chrome。完整解压后在含本文件的目录执行以下命令。

~~~sh
node tests/rules.cjs
node tests/independent.cjs
node tests/browser.cjs
node tests/compare.cjs
~~~

前两项只使用 Node.js v24.22.3 的内置模块。后两项另需本机 Chrome 和 Node 可解析的 playwright 1.62.1。若未安装测试工具，可在单独的空目录运行 npm install --no-save --ignore-scripts playwright@1.62.1，把该目录的 node_modules 绝对路径设为当前终端的 NODE_PATH，再回到解压目录。首次安装工具可能需要网络。可用 node -p "require('playwright/package.json').version" 核对。测试工具不在交付包内。

各检查失败以非零状态退出。浏览器测试使用独立的无头 Chrome 离线上下文，调用真实输入处理器。仅在显式加入 --capture 时覆盖相应截图。普通模式只读，不需要精确复现水波、船只和海鸥的瞬时位置。
