# 森亚露露卡（Moria Ruruka）DSH 主题设计规范

> 包名：`@lumiacgn/dsh-theme-ruruka` · 版本：`0.4.2`

## 1. 架构与安全设计原则

- **零外部运行时依赖**：纯前端原生 ES/DOM/CSS/SVG/Canvas2D + 零依赖 Node 构建脚本，单包输出 `lib/client.js`。
- **DSH 底层注入安全**：仅通过 `overrideTokens` 叠加 `{ light, dark }` 双值令牌层，配合 `theme/change` 自触发重入守卫；绝不调用 `setTheme()`、不篡改 `ui-theme.preference`、不修改 `app.asar`。
- **即时可逆（`native` 模式）**：CSS 拆分为皮肤层（`SKIN_CSS_TEXT`）与控制面板 UI 层（`UI_CSS_TEXT`），切到「还原 DSH 官方默认」即完整卸载全部皮肤样式、令牌与 DOM 节点，保留低干扰切换入口供随时恢复。
- **零碰撞分层**：舞台、粒子与上下花边严格挂载在 `[class*='centerCol']`（`overflow: clip`）内；侧栏装饰挂载在真实盒容器 `[data-ruruka-sidebar]` 上；非对话页通过 `ctx.layout.panelInfo` 切换磨砂阅读纸。

## 2. 色彩系统与对比度（由 `scripts/check-contrast.mjs` 自动验收）

三套配色各覆盖 **205** 项 DSH 令牌，在极端纯白 `#FFFFFF` 与纯黑 `#0A0810` 背衬下分别做 Alpha 合成校验，**51/51** 全部通过 WCAG 2.1 AA/AAA：

- **`duotone`（紫晶樱粉 · 双色漫，浅色默认）**：清透丁香白底 `#FAF7FD` + 紫晶 `#7432CC` + 樱粉 `#C83E80` + 细柔紫灰漫线。
- **`manuscript`（彩漫绘本 · 全彩刊，浅色）**：暖象牙底 `#FAF6F2` + 暖紫边框 `#6B5272` + 绯红点缀 `#C23874`。
- **`gothic`（暗夜星晶 · 哥特彩漫，深色默认）**：黑曜紫夜 `#14111E` + 鎏金 `#D9A74A` + 绯红 `#E03074`。

## 3. 模块结构

| 模块 | 职责 |
| :--- | :--- |
| `src/client/index.js` | Cordis 插件入口与 `mountSkin()` / `unmountSkin()` 即时切换生命周期 |
| `src/client/prefs.js` | 版本化 `localStorage` 配置存储（`v4`）与旧配置平滑迁移 |
| `src/client/theme-engine.js` | `overrideTokens` 双值叠层与版式/蕾丝 CSS 变量投影 |
| `src/client/backdrop.js` | `centerCol` 内全高自适应分镜列、网点、集中线、旋转魔法阵与道具贴纸 |
| `src/client/dom-chrome.js` | `panelInfo` 非对话页识别、侧栏花纹/贴纸小景、输入框装饰 rail 与栏宽防碰撞守卫 |
| `src/client/composer-modes.js` | 输入框「常驻 / 胶囊 / 滚隐」交互模式控制器 |
| `src/client/particles.js` | 主画布内 Canvas2D 星心/菱晶/光尘粒子对象池（自动降级与非对话页休眠） |
| `src/client/boot-intro.js` | 4 幕 WAAPI 可跳过开机动画 |
| `src/client/audio-sfx.js` | 轻量 Web Audio API 交互音效合成器 |
| `src/client/svg-assets.js` | 原创矢量魔杖、双球雪糕、蝴蝶结徽章、蕾丝花边、巴洛克角标与漫画音效字 |
| `src/client/settings-panel.js` | 右下角胶囊入口与 presets / scenes / composerModes / switches 控制抽屉 |
