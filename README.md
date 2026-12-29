# Bubble Sort / Bubble Block

**围绕颜色消除、有限弹药与关卡创作的 HTML5 游戏原型。**

[在线试玩 · V1.7](https://Norman0721.github.io/bubble-sort-puzzle/) · [关卡编辑器 · V1.10](https://Norman0721.github.io/bubble-sort-puzzle/editor.html) · [设计案例](https://github.com/Norman0721/bubble-sort-puzzle/blob/mobil/docs/PORTFOLIO.md)

本项目展示从可玩原型到关卡制作工具的迭代过程：蜂窝棋盘、弹药配置、隐藏球、成对变色球，以及适配手机的操作流程。项目通过 AI 辅助实现与迭代，可在下方体验游戏与关卡创作流程。

## 画面与交互设计

下图为项目中的界面设计稿，不是运行截图。

<img src="https://raw.githubusercontent.com/Norman0721/bubble-sort-puzzle/mobil/game/design/mobile-home.png" width="260" alt="手机首页设计稿"> <img src="https://raw.githubusercontent.com/Norman0721/bubble-sort-puzzle/mobil/game/design/mobile-game.png" width="260" alt="手机游戏界面设计稿">

## 体验方式

- **直接试玩**：V1.7 含 50 个内置关卡，进入首页后点击开始游戏。使用鼠标或触屏瞄准，松开发射。
- **关卡创作**：V1.10 为独立的空白关卡库。进入编辑器绘制棋盘，再配置弹药、验证并试玩。
- **更多作品**　[旧版作品集](https://norman0721.github.io/bubble-sort-puzzle/portfolio/) 保留原有游戏版本。[当前作品集](https://norman0721.github.io/) 收录完整试玩和设计案例。

关卡进度与编辑器数据保存在当前浏览器。重要关卡可导出 JSON 备份。

## 设计重点

| 系统 | 设计与实现 |
| --- | --- |
| 有限弹药 | 通过颜色、容量、反弹类型与发射顺序形成决策约束 |
| 隐藏球 | 根据六方向邻接占据状态揭示真实颜色，增加信息变化 |
| 成对变色球 | 每次射击结算后交换颜色；一方移除后另一方锁定 |
| 关卡编辑器 | 绘制、框选、批量修改、撤销重做、校验与即时试玩 |
| 弹药队列工具 | 多选、拖动排序和批量配置，支持独立保存 |
| 手机操作 | 扩大触控区域、取消瞄准提示、安全区适配和离开确认 |

## 作品使用说明

© 颜旭。欢迎在线试玩、评审和分享原链接。未经授权，请勿搬运、改名发布、嵌入其他网站或商用本人享有权利的内容。第三方代码、字体及其他权利人作品遵循各自许可。

游戏使用 [Phaser](https://github.com/Norman0721/bubble-sort-puzzle/blob/mobil/docs/portfolio/assets/Phaser-LICENSE.txt)，发布包解压使用 [pako](https://github.com/Norman0721/bubble-sort-puzzle/blob/mobil/docs/portfolio/assets/pako-LICENSE.txt)。
