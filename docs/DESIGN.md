# 森亚露露卡（Moria Ruruka）DSH 主题设计规范

> 包名：`@lumiacgn/dsh-theme-ruruka` · 版本：`0.6.1`

## 1. 架构与安全设计原则

- **零外部运行时依赖**：纯前端原生 ES/DOM/CSS/SVG/Canvas2D + 零依赖 Node 构建脚本，单包输出 `lib/client.js`。
- **DSH 底层注入安全**：仅通过 `overrideTokens` 叠加 `{ light, dark }` 双值令牌层，配合 `theme/change` 自触发重入守卫；绝不调用 `setTheme()`、不篡改 `ui-theme.preference`、不修改 `app.asar`。
- **即时可逆（`native` 模式）**：CSS 拆分为皮肤层（`SKIN_CSS_TEXT`）与控制面板 UI 层（`UI_CSS_TEXT`），切到「还原 DSH 官方默认」即完整卸载全部皮肤样式、令牌与 DOM 节点，保留低干扰切换入口供随时恢复。
- **零碰撞分层**：舞台、粒子与顶部花边严格挂载在 `[class*='centerCol']`（`overflow: clip`）内，外层 `html / body / sidebar` 锁定防溢出；侧栏装饰挂载在真实盒容器 `[data-ruruka-sidebar]` 上；非对话页、子标签页与右侧 Dockkit 工作台统一铺设柔光网点阅读纸与低存在感角落信纸压纹水印（`--rk-sheet-watermark`）。

## 2. 色彩系统与对比度（由 `scripts/check-contrast.mjs` 自动验收）

三套配色各覆盖 **205** 项 DSH 令牌，在极端纯白 `#FFFFFF` 与纯黑 `#0A0810` 背衬下分别做 Alpha 合成校验，**51/51** 全部通过 WCAG 2.1 AA/AAA：

- **`duotone`（紫晶樱粉 · 双色漫，浅色默认）**：清透丁香白底 `#FAF7FD` + 紫晶 `#7432CC` + 樱粉 `#C83E80` + 细柔紫灰漫线。
- **`manuscript`（彩漫绘本 · 全彩刊，浅色）**：暖象牙底 `#FAF6F2` + 暖紫边框 `#6B5272` + 绯红点缀 `#C23874`。
- **`gothic`（暗夜星晶 · 哥特彩漫，深色默认）**：黑曜紫夜 `#14111E` + 鎏金 `#D9A74A` + 绯红 `#E03074`。

## 3. 模块结构

| 模块 | 职责 |
| :--- | :--- |
| `src/client/index.js` | Cordis 插件入口与 `mountSkin()` / `unmountSkin()` 即时切换生命周期 |
| `src/client/prefs.js` | 版本化 `localStorage` 配置存储（`v4`）与旧配置平滑迁移（含 `subTab` 运行态） |
| `src/client/theme-engine.js` | `overrideTokens` 双值叠层与版式/蕾丝/气泡挂件/状态徽章 CSS 变量投影 |
| `src/client/backdrop.js` | `centerCol` 内全高自适应分镜列、网点、集中线、柔光光晕、双层反向旋转大魔法阵、全身天使立绘与彩虹极光 |
| `src/client/dom-chrome.js` | `panelInfo` 非对话页/子标签识别、隐藏新会话原生背景动画、侧栏魔导书背景/花纹/翻页动画与递归状态探测、输入框与顶栏装饰及点击/关键词施法反馈 |
| `src/client/composer-modes.js` | 输入框「常驻 / 胶囊 / 滚隐」交互模式控制器 |
| `src/client/particles.js` | 52 枚三层景深 Canvas2D 粒子引擎（上升光斑 / 樱花瓣 / 天使白羽 / 爱心 / 宝石菱晶 / 丝带 / 虚化近景 + 点击爆发池与施法加速） |
| `src/client/boot-intro.js` | 4K 自适应「魔导书启封」4 幕 WAAPI 可跳过开机动画（网点/集中线/蕾丝蝴蝶结/双环魔法阵） |
| `src/client/audio-sfx.js` | 轻量 Web Audio API 交互音效合成器 |
| `src/client/svg-assets.js` | 原创矢量魔杖、双球雪糕、蝴蝶结徽章、蕾丝花边、巴洛克角标、三态魔导书与星尘光晕、侧栏与信纸压纹水印、状态徽章与漫画音效字 |
| `src/client/settings-panel.js` | 右下角胶囊入口与 presets / scenes / composerModes / switches 控制抽屉（版本号随 `package.json` 自动注入） |
