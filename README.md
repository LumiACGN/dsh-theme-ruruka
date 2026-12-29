# @lumiacgn/dsh-theme-ruruka · 森亚露露卡魔法少女彩漫主题

[![npm version](https://img.shields.io/npm/v/@lumiacgn/dsh-theme-ruruka?color=9b72f2)](https://www.npmjs.com/package/@lumiacgn/dsh-theme-ruruka)
[![GitHub release](https://img.shields.io/github/v/release/LumiACGN/dsh-theme-ruruka?color=f272a8)](https://github.com/LumiACGN/dsh-theme-ruruka/releases)

面向 **DeepSeek Harness（DSH `0.2.2` – `0.4.x`）** 的独立开源二次元魔法少女彩漫主题插件。内置 39 张高清分镜母版（13 幅独立插画 × 3 套刊号配色，主屏 7 格**零重复**）、SVG 蕾丝花边与魔法道具装饰、昼夜双生配色与一键还原官方模式——**零外部依赖，开箱即用**。

---

## 精选刊号预览 / Presets

| 紫晶樱粉 · 双色漫 (`duotone` · 浅) | 彩漫绘本 · 全彩刊 (`manuscript` · 浅) | 暗夜星晶 · 哥特彩漫 (`gothic` · 深) |
| :---: | :---: | :---: |
| ![Duotone](assets/previews/duotone.webp) | ![Manuscript](assets/previews/manuscript.webp) | ![Gothic](assets/previews/gothic.webp) |

点击右下角 **`露露卡`** 按钮（或按 **`Ctrl + Alt + R`**）即可即时切换 **4 档预设**：

- **`紫晶樱粉 · 昼夜双生`（默认）**：自动跟随 DSH 明暗模式——浅色采用 **紫晶 15° × 樱粉 75° 清透双色漫**，深色采用 **暗夜星晶哥特彩漫**。
- **`彩漫绘本 · 全彩刊`**：保留 13 幅插画完整全彩与细腻暖紫漫线、柔和阴影网点。
- **`暗夜星晶 · 哥特彩漫`**：固定深色——黑曜紫夜、鎏金星阵与宝石彩漫高光。
- **`还原 DSH 官方默认`**：立刻卸载全部皮肤样式、令牌覆盖、分镜与装饰，无需重启即可恢复原生 DSH，随时可一键切回。

---

## 特性一览 / Features

- **全屏自适应 4K 分镜布局**：主画布直接挂载在 DSH `centerCol` 内（`overflow: clip`），外层 `html / body / sidebar` 防溢出防滚动条，两侧全高分镜列随窗口宽度自适应伸缩，零裁切、零偏移；窄窗或打开右侧栏时通过 `ResizeObserver` 自动优雅避让。
- **中央双层反向旋转大魔法阵 + 全身透明底天使露露卡立绘**：新会话自动隐藏原生背景大鲸鱼动画，中央铺设双层反向旋转大魔法阵（外环 `940px` / 内环 `670px`）与完整全身透明底天使露露卡立绘（柔和轮廓发光与悬浮呼吸动效）。
- **三层景深樱羽魔力飘浮特效**：同屏常驻 52 枚（远景上升光斑 / 中景樱花瓣、纯白天使羽毛、爱心、宝石菱晶与丝带 / 近景虚化大花瓣与羽毛），区分 Hero 与对话区遮罩保障文字清晰；支持点击绽放粒子，以及发送魔法关键词触发底部彩虹极光升起。
- **轨迹 / 统计 / 插件 / 自动化 / 右侧工作台全面协调**：订阅官方 `ctx.layout.panelInfo` 与子标签状态，非对话页面与右侧 Dockkit 工作台统一铺设柔光网点阅读纸与低存在感新月星环信纸压纹水印（不塞立绘/粒子保持清爽），修复指南针图标显形，搭配收贴防遮挡微蕾丝顶栏、胶囊标签页、推荐委托卡、圆角搜索框与悬停卡片。
- **魔法少女花边、气泡与道具装饰**：
  - 顶部可平铺 SVG 扇贝蕾丝边与中央哥特蝴蝶结心石徽章（对话态与插件页平滑收起）；对话顶栏专属悬垂微蕾丝与防换行胶囊标签页。
  - **Q 版双爪扒框露露卡用户气泡**：透明底 Q 版贴纸趴在气泡上沿，气泡内铺设王冠/水滴/蝴蝶暗纹水印，右下尾端外挂紫晶樱粉蝶翼丝带。
  - **魔法少女魔导书侧边栏**：三段式柔光网点背景与新月星环樱花瓣压纹水印、四角巴洛克花纹边框、双星芒「+ 新会话」魔法卡、磨砂导航卡、三态 3D 翻页紫晶鎏金魔法书工作区图标（彻底替换灰色小三角并带星尘翻书动画）、底部贴纸蝴蝶结小景、用户胶囊卡鎏金头像光环，以及魔法少女状态徽章（旋转六芒魔法阵 / 薄荷鎏金星晶 / 摇曳星铃 / 绯红棱晶星标，隐藏原生小点防重叠）。
  - 输入框顶部蕾丝边 + 蝴蝶结 + 左侧**紫晶新月魔法杖** + 右侧**薄荷草莓双球雪糕**（支持轻柔悬浮动效与聚焦星辉）。
- **克制且顺手的控制面板（`Ctrl + Alt + R`）**：
  - **6 档零重复主分镜场景**：七景全展 / 阳光午憩 / 星空紫蝶 / 变身日常 / 樱粉特辑 / 雪糕甜点（每个场景 7 个可见画框位均不重复）。
  - **3 种输入框形态**：常驻 / 闲置胶囊 / 上滑滚隐。
  - **6 项独立开关**：漫画分镜立绘 / 侧栏花纹与贴纸 / 樱羽魔力飘浮特效 / 4K「魔导书启封」开机动画（含重播）/ 魔法交互音效 / 专注阅读（`Ctrl + Alt + F`）。
- **WCAG 2.1 AA/AAA 对比度**：3 套主题 × 205 项令牌，**51/51** 对比度断言全部通过。
- **安全可逆**：仅通过 Cordis 注入标准客户端插件与 `overrideTokens`，**绝不修改 `app.asar` 或官方包**。

---

## 安装与卸载 / Install

### 方式一：通过 npm / DSH 插件安装（推荐）

在 DSH **插件 → 添加插件** 中填入：

```text
@lumiacgn/dsh-theme-ruruka
```

或通过 CLI 安装：

```sh
dsh plugin add @lumiacgn/dsh-theme-ruruka
```

### 方式二：从 GitHub 仓库直接安装

在 DSH **插件 → 添加插件** 中填入：

```text
github:LumiACGN/dsh-theme-ruruka
```

或通过 CLI 安装：

```sh
dsh plugin add github:LumiACGN/dsh-theme-ruruka
```

### 方式三：Windows 本地脚本安装 / 卸载

```powershell
# Windows 一键安全安装（自动备份 cordis.patch.yml）
powershell -ExecutionPolicy Bypass -File .\scripts\install-windows.ps1

# 彻底卸载并回滚
powershell -ExecutionPolicy Bypass -File .\scripts\uninstall-windows.ps1
```

## 本地构建与校验 / Build & Verify

```powershell
# 可选：放入 13 张源图（blush / carousel / loreve / icecream / pink / bun / glance / pop / daily / sunset / nap / swing / butterfly）后重新生成 39 张高清分镜 WebP（需 Pillow + NumPy）
python scripts/generate-manga-art.py --source-dir ./raw-sources

# 构建独立单包 lib/client.js 并执行全部校验
node scripts/build.mjs
node scripts/check-contrast.mjs
node scripts/verify-plugin.mjs
```

独立浏览器调试页：直接打开 `tools/preview-bench.html` 即可预览首页、对话态、插件页与明暗切换效果。

---

## 许可与素材声明 / License

- 代码与样式框架采用 **MIT + NO CLAUDE License (MITNC-1.0)** 许可，详见 [LICENSE](LICENSE)。
- 角色形象与插画素材说明详见 [docs/ASSETS-CREDITS.md](docs/ASSETS-CREDITS.md)。
