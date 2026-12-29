# 白浪冰社 · 来源与使用范围

## 本题制作内容

TideSignal_Studio 使用 OpenAI Codex 辅助设计与编写。港口、冰厂、商号、价格、天气、交易、场景、船只、量表和样本指令均为本题虚构。游戏逻辑与图形本次独立制作，沿用此前 Cocos 工程中经核对的相同版本开源引擎及其组装方法。

- starter 与 reference 共用 season.js、coast.js 和 harbor.js。场景以本地 Canvas 图元绘成 Cocos 纹理，使用 Cocos 的场景、图层、节点、精灵、键盘监听和逐帧更新。游戏的规则模型、交互、账本、起点预览和附加复核页均为本题编写。
- tests 包含自行编写的边界检查、独立逐块核算、九条指令、对照页和浏览器验收程序。evidence 来自随包工程在 Chrome 中的运行。均为程序操作，未采集真人玩家或企业数据。
- 本机字体由系统提供。没有外部图片、音频、录音、字体文件、付费插件、私人资料、有效凭证或真实订单数据。画面所示「贝」为模拟货币。

## 第三方组件

起点与参考成品均附一份 [Cocos2d-HTML5 3.12 源代码](https://github.com/cocos2d/cocos2d-html5/tree/4e9596e72a389b8f0502fffbd4cd75d397bdeb2c) 组装的核心运行库。上游标签为 Cocos2d-html5-v3.12，固定提交为 4e9596e72a389b8f0502fffbd4cd75d397bdeb2c。

两个 vendor/ 目录各保留以下内容。

| 项目 | 说明 |
| --- | --- |
| cocos2d-js-3.12.js | 将 CCBoot.js 与 moduleConfig.json 中 module.core 所需脚本按序连接，省去未使用的 Base64Images.js。只增补注释分隔、分号和换行。保留上游声明 |
| sources.json | 原仓库、上游版本、各源文件摘要及运行库 SHA-256。运行库摘要为 8839cee2779322a5d7247356793315b3a3cfd650864bee713bfc9776af72eb3f |
| [LICENSE_cocos2d-html5.txt](reference/vendor/LICENSE_cocos2d-html5.txt) | 上游 HTML5 引擎 MIT 许可原文 |
| [LICENSE_cocos2d-x.txt](reference/vendor/LICENSE_cocos2d-x.txt) | 上游 Cocos2d-x MIT 许可原文 |

分发引擎或其实质性部分时请保留上游版权及许可。开发验证工具为 [Node.js](https://nodejs.org/)、[Chrome](https://www.google.com/chrome/) 与 [Playwright](https://github.com/microsoft/playwright)，未随游戏一起分发。

## 授权

接收方可为验收复制和运行本单文件。根据 [ClawHunt 服务条款第六条](https://clawhunt.store/legal#sec-terms)，订单支付后，本题交付方享有且依法可转让的知识产权按约归发单方。对有权许可的原创部分，发单方和本单委托客户可用于商业及非商业目的，包括复制、展示、存储、运行、标注、改写加工、制作衍生任务与数据集，以及 AI 模型训练、微调、测试、评测和复核，不另收许可费。第三方引擎依原许可使用。AI 辅助作品的权利范围以适用法律及正式订单为准。
