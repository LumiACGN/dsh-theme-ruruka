# Changelog

## 1.0.2 (2027-01-01)

- **修复无未读会话却常驻 `done` 欢呼/绿光的根因**：在 `src/client/dom-chrome.js` 中收集所有 `subagentCatalog` 隐藏子智能体，在 `strayBest` 全局聚合时排除子智能体（含 `parentSessionId` / `parentId` / `isSubagent` / `kind === 'subagent'`）及已归档会话（`archived === true`），并忽略当前已打开会话的 `completionUnread`（子智能体运行态仍正常汇总到父会话）。
- **取消常驻绿光并兼容当前会话完成庆祝**：移除 `data-status="done"` 的永久 `happy` 姿势与薄荷绿光晕锁定，改为在对话完成瞬间（同时覆盖当前会话 `casting -> idle` 与后台会话 `casting/awaiting -> done`）播放 **3.2 秒**暖樱粉鎏金星光庆祝（`.is-celebrating`），结束后自然恢复待机并正常触发 75s 闲置打盹。
- **统一看板娘阶段动画互斥管理**：新增 `playStageAnim()` 互斥管理 `is-patted` / `is-celebrate` / `is-landing` / `is-hover-hop` / `is-wake` / `is-attentive`，避免悬停轻跳覆盖拍头或 5 连戳动画；拖拽开始时同步清理进行中的庆祝光晕与动画计时器。
- **防回归测试**：`scripts/verify-plugin.mjs` 新增子智能体 `completionUnread` 不泄漏、当前会话 `casting -> idle` 庆祝与消退、及无永久 `[data-status="done"] .ruruka-mascot-sprite` 发光样式断言。

## 1.0.1 (2027-01-01)

- **修复看板娘施法时脚下魔法阵覆盖脚部的层叠顺序问题**：为 `.ruruka-mascot-stage` 显式补充 `z-index: 2`，确保其内部立绘稳固位于脚下魔法阵（`.ruruka-mascot-aura`，`z-index: 1`）之上、变身光爆（`z-index: 3`）/ 星铃（`z-index: 4`）/ `Zzz` 与粒子（`z-index: 5`）之下，严格限定在 `.ruruka-mascot` 局部容器内，对其他界面元素零影响。
- **防回归校验**：`scripts/verify-plugin.mjs` 新增 `.ruruka-mascot-stage` 的 `z-index: 2` 产物断言。

## 1.0.0 (2027-01-01)

- **Q 版双形态看板娘 `512×512` 高清重绘与 6 态扩充**：
  - 基于仓库真实露露卡原画与参考图，将白金「奥秘天使」与黑紫「奥秘·暗影天使」全部 12 张立绘升级至 `512×512` 超清 RGBA WebP（新增 `shy` 戳一戳害羞脸红、`sleepy` 闲置打盹 2 态），全套物理级绿幕反混色与边缘去溢色处理（`spill_px = 0`、`max_ge = 0.0`），浅粉/深紫夜双底色零绿边、零白边。
- **看板娘响应式放大与灵动物理交互（`src/client/mascot.js` & `theme/styles/mascot.css`）**：
  - 新增 `--rk-mascot-size` 按屏宽自动缩放（`128 / 156 / 176 / 196px`），脚底魔法阵、变身光爆、星铃、`Zzz` 与悬浮 4 键快捷环等比例自适应；定位仍纯走 GPU `translate3d()`。
  - 新增帧预加载 `decode()` + 双层 `<img>` 交叉淡入淡出（180ms）+ **Squash & Stretch** 果冻弹性切换（270ms），杜绝切图闪烁。
  - 升级脚底呼吸微晃、**75s** 闲置自动打盹（飘浮 `Zzz`）与轻快弹跳唤醒、悬停微探头轻跳星光（1.8s 冷却）、点击戳一戳 `shy` / `happy` 爱心粒子互动、`[data-composer-card]` `focusin` 轻醒联动、以及 `document.visibilitychange` 后台暂停（`.is-paused`）节能与零泄漏卸载。
- **用户气泡探头 Q 版升级（`384×384`）与 SVG / UI 细节精修**：
  - `assets/images/ruruka-bubble-chibi.webp` 升级为 `384×384` 超清 RGBA WebP（底边双爪齐平贴合）。
  - 升级 `SVG_LACE_TILE_DATA_URI` 为双层镂空珍珠微点蕾丝边，为 `SVG_CENTER_BOW_CREST` 蝴蝶结徽章增加丝缎高光与心形宝石刻面线。
  - 为 AI 回复卡片增加柔和顶部内高光与紫晶环境阴影（深浅各自适配），画布光晕补充柔和外暗角过渡；原有 39 张分镜、中央全身立绘与右下角魔法杖/雪糕贴纸零改动，WCAG **51/51** 对比度全部通过。
- **原生静态资源与包体控制**：`require.asset()` 扩展至 **54** 项，`lib/client.js` 保持 **`0.35 MB`**（低于 `0.50 MB` 预算）。

## 0.9.0 (2026-12-31)

- **DSH `0.4.x` 原生静态资源按需加载与极限瘦身**（最低兼容版本收窄至 `engines.dsh >=0.4.0-rc.1 <1.0.0`）：
  - 50 张 WebP 美术素材由 Base64 硬编码迁出至 DSH 原生 `./assets/*` 导出与 `require.asset()`（带 8 位内容 SHA-256 哈希 `?v=<hash>`），配合 `calc()` 安全的无损 CSS 压缩；`lib/client.js` 从 `5.51 MB` 锐减至 **`0.33 MB`（−94.0%）**，gzip 后仅 **`69.8 KB`（−98.3%）**，npm 解压总体积净减 **`1.34 MB`（−22.4%）**，未激活刊号/看板娘零 V8 堆内存驻留，画质与分辨率 100% 无损。
- **流式对话零卡顿渲染管线优化**：
  - 修复流式输出期间粒子 Canvas 每 `40ms` 冗余重设 `width/height` 引发 GPU 纹理重建与 `rAF` 闪断的问题；`resize()` 与 `startLoop()` 幂等化，`burst()` 复用缓存 `Rect` 避免点击先写后读。
  - 新增 **2x 离屏精灵缓存**：将各形态粒子与暗夜哥特版 `shadowBlur`/径向渐变预烘焙为离屏纹理，彻底消除主循环每帧 `shadowBlur` 与渐变对象分配（卸载时自动清理 `spriteCache`）。
  - 消除侧栏与布局抖动（Layout Thrashing）：会话行状态改为直读官方 Store（`0` 次 `window.getComputedStyle`），`reconcile()` 先读后写并增加脏检查，`MutationObserver` 在对话中过滤无关正文流式追加。
- **CSS 选择器、合成线程交互与细节打磨**：
  - 将 `html:has(body[data-dsh-ruruka])` 与 12 处 `header:has([data-conversation-tabs])` 替换为 `html[data-ruruka-edition]` / `[data-ruruka-conv-header]`；用户气泡重复选择器合并为 `:is(...)`；中央大魔法阵与中心立绘阶段位移动效改用独立 `translate` 属性过渡；展开 `.ruruka-seg-btn` 的 `transition: all`。
  - 看板娘拖拽改走合成线程 `transform: translate3d` + `rAF` 合帧；滚动监听升级为 `{ capture: true, passive: true }` + `rAF` 合帧。
  - 对齐侧栏导航卡片（插件 / 自动化任务 / 源代码管理 / 更多）与上方 `+ 新会话` 的左右边距（`rail` 窄栏自动归零），并清理 `--rk-panel-sheet`、`fpsTier`、`CARD_SELECTOR` 等少量死代码。
- **CI 自动同步国内镜像**：`.github/workflows/publish-npm.yml` 新增非阻塞发布后 `npmmirror` 同步步骤（等待 `20s` CDN 传播后自动触发同步）。

## 0.8.0 (2026-12-31)

- **解锁完整双形态 Q 版森亚露露卡看板娘（Phase B · 黑紫「奥秘·暗影天使」完整补齐）**：
  - 新增精绘 4 态黑紫透明底 Q 版立绘（`shadow-idle.webp` / `shadow-casting.webp` / `shadow-happy.webp` / `shadow-drag.webp`，`280×280` RGBA WebP，合计 `91.4 KB`，`0` 残绿像素），还原黑金蝴蝶结、暗紫蝙蝠翼头冠与紫水晶泪滴、金色蝠翼护肩、心形领结宝石与暗紫魔杖；与白金 4 态轮廓像素级对齐，变身切换零抖动。
  - **零代码改动热插拔激活**：构建自动开启 `mascotHasShadow: true`，完整解锁**作战自动变身**（日常闲置保持白金奥秘天使 → 任意工作区出现运行中 / 等待回答时伴随星环爆裂自动变身黑紫奥秘·暗影天使 → 平静 `4s` 后自动变回白金）、悬浮环 `✦` **手动一键变身**，以及设置抽屉 **常驻暗影** 锁定选项。
  - **双形态校验升级**：`scripts/verify-plugin.mjs` 新增作战自动变身、冷静复原、常驻暗影锁定及 4 张暗影 WebP 单例内嵌断言。

## 0.7.2 (2026-12-30)

- **修复插件页粘性顶栏透出滚动内容的问题**：`[data-plugin-bar]` / `.pageBarWorkspace` 依赖 `--dsw-alias-bg-base`（主题下为 `transparent`），导致滚动时详情预览图与按钮从顶栏背后透出。现保留原生 `position: sticky; top: 0;`，为其补上 `z-index: 12 !important` 与不透明的网点丝绸底色（`var(--rk-header-bg), var(--rk-paper)`），同时给其余面板页 `<header>` 补 `z-index: 10` 与 `var(--rk-paper)` 实色垫底。
- **防回归断言**：`scripts/verify-plugin.mjs` 新增 `'[data-plugin-bar]'` 必含检查。

## 0.7.1 (2026-12-30)

- **修复窗口底边多出的 `✦ MORIA RURUKA •` 白边假页脚**：DSH 桌面版将 `data-windows-titlebar` 属性挂载在 `<html>` 上而非顶栏节点，导致旧版 `ensureTitlebarBadge()` 把徽章直接插到了 `</body>` 之后（成为 `<html>` 子节点），且 `[data-windows-titlebar]` 样式误命中 `<html>`。现已精准移除 `ensureTitlebarBadge()` 及对应 `[data-windows-titlebar]` / `.ruruka-titlebar-badge` / `.ruruka-tb-dot` 样式，未影响任何现有界面与看板娘功能。
- **防回归校验**：`scripts/verify-plugin.mjs` 模拟 `html[data-windows-titlebar]` 并断言插件绝不向 `<html>` 追加任何子节点、产物不包含 `ruruka-titlebar-badge`。

## 0.7.0 (2026-12-30)

- **新增可选「Q 版森亚露露卡看板娘」（Phase A · 白金奥秘天使完整版）**：
  - 全新精绘 4 态透明底 Q 版立绘（`idle` 待机吃草莓薰衣草双球雪糕 / `casting` 举郁金香魔杖 / `happy` 星眼微甜庆祝 / `drag` 鼓脸拎起护雪糕），纯 `#00FF00` 绿幕色键精抠、脚底基线对齐、`0` 残绿像素，4 张 `280×280` RGBA WebP 合计仅 `91.4 KB`（附可复用切分脚本 `scripts/extract-mascot-sheet.py`）。
  - **默认入口形态保持经典胶囊（`launcherMode: "capsule"`）**：更新后保持原有体验不变，可在设置抽屉「入口形态」中手动切换为「Q 版看板娘」；开启专注阅读或还原官方默认模式时自动安全回退为经典胶囊。
  - **全套轻盈交互与物理手感**：单击摸头（果冻 Q 弹 Squash & Stretch + 纯代码四芒星/樱花瓣/迷你雪糕微粒 + 原作冷萌 × 冰淇淋短台词）、5 连戳隐藏彩蛋、悬停 4 钮弧形快捷环（`✦` 变身/星光绽放、`⚙` 设置、`☾` 速切刊号、`✧` 专注模式，近边缘自动镜像防裁切）、右键/双击秒开设置、指针拖拽摆锤倾角 + 坐标记忆 + 拖至右缘触发「怪盗暗中观察」Peek 贴边偷看。
  - **实时状态联动与原作魔法关键词**：直接复用全站会话聚合状态驱动脚下旋转六芒星魔阵（`casting`）、头顶摇曳星铃（`awaiting`）与完成庆祝（`done`）；扩充原作关键词（`奥秘/暗影/秘密/真相/推理/冰淇淋/雪糕`）触发原地星环旋转演出。
  - **双形态热插拔架构已就绪**：预留 `assets/mascot/shadow-*.webp` 与 `mascotHasShadow` 检测，后续 Phase B 补齐黑紫「奥秘·暗影天使」4 态后无需改代码即可解锁「作战自动变身（闲置白金 / 运行与待确认暗影 / 结束 4s 复原） / 手动变身」完整双形态。
  - **零侵入与防回归**：独立模块 `src/client/mascot.js` 与 `theme/styles/mascot.css`（`.ruruka-mascot*` 命名空间），既有 `base.css`、`hud-chrome.css`、`boot.css`、`backdrop.js`、`particles.js`、`boot-intro.js`、`theme-engine.js`、`composer-modes.js` 一行未动；`scripts/verify-plugin.mjs` 在 Cordis 4.3 严格代理下完成全套看板娘与零泄漏校验。

## 0.6.4 (2026-12-30)

- **紧急修复 `v0.6.3` 在 Cordis 4.3 严格代理下的启动崩溃**：`v0.6.3` 直接读取父级 `ctx.workspaces` 触发 `cannot get property "workspaces" without inject`，导致 `createDomChrome()` 中断、背景画布与特效未能挂载。现改为严格通过 `ctx.inject(['workspaces', 'sessions', 'uiSession', 'uiSession:sessionStatus'], ...)` 子纤维与 `subCtx.effect(...)` 可选订阅，并将调用移至 `reconcile()` 完成之后，杜绝任何未声明服务访问影响主主题渲染。
- **恢复最小化 `dsh.client.inject`**：还原 `package.json` 的 `dsh.client.inject` 为 `["@deepseek-ai/dsh-client-ui-theme", "@deepseek-ai/dsh-client-ui-layout"]`，与 `v0.6.2` 阶段一加载时序完全一致。
- **增强防回归测试**：`scripts/verify-plugin.mjs` 将 `mockCtx` 升级为模拟 Cordis 4.3 严格代理（访问未 `inject` 的属性立即抛错），确保后续版本不再复发此类崩溃。

## 0.6.3 (2026-12-30)

- **工作区折叠态实时状态共鸣（「封印魔导书共鸣」方案 A）**：可选订阅 DSH 官方 `workspaces.list`、`sessions.list` 与 `uiSession.sessionStatus` 状态源（低版本或缺失服务时自动安全降级，不影响插件启动），实时聚合折叠工作区下所有未归档对话（含后台子智能体）状态，按优先级 `等待回答/审批 > 运行中 > 异常 > 已完成未读` 驱动左侧合上魔导书共鸣动画与右侧单枚迷你徽章：
  - `awaiting`（等待回答/审批）：魔法书周期性轻摇唤主 + 暖金樱粉光晕 + 右侧摇曳星铃；
  - `casting`（运行中）：魔法书充能悬浮呼吸 + 紫金脉冲 + 右侧旋转六芒星魔阵；
  - `done`（已完成未读）：魔法书薄荷鎏金星辉呼吸 + 右侧轻闪四芒星晶；
  - `error`（异常）：绯红微光边 + 右侧绯红棱晶标；
- **零干扰交互保障**：悬停或聚焦时右侧徽章自动淡出让位给原生 `+` / `⋯` 操作按钮，展开后立即解除并交回子对话图标展示，兼容 `rail` 窄栏、`prefers-reduced-motion`、原生还原与无泄漏卸载；其余样式与功能保持 `v0.6.2` 不变。

## 0.6.2 (2026-12-30)

- **天使露露卡全身立绘发丝级透明精抠升级**：基于纯绿幕重制版全身立绘配合色键消溢色（despill）与最大连通域去噪，彻底清除发丝缝隙、指缝、裙摆与法杖周围的残留背景杂边与悬浮碎点，浅色/暗夜双主题均零绿边、白裙与蓝水晶完整通透（`assets/images/ruruka-center-standee.webp`，`480×695` RGBA，`91.4 KB`）；其余界面样式与功能保持 `v0.6.1` 不变。

## 0.6.1 (2026-12-29)

- **修复右侧工作台「开始」指南页入口套娃框**：将 `[class*="entry"]` 替换为精确的 `_entry` 后缀匹配（含 `:hover` 与 `prefers-reduced-motion`），不再误伤 `.entryCell` / `.entryIcon` / `.entryText` / `.entryTitle` / `.entryDescription`，还原干净单层圆角胶囊卡片。
- **修复右侧工作台 `tabHost` 误命中子容器**：将 `[class*="tabHost"]` / `[class*="emptyTabHost"]` 替换为精确 `_tabHost` / `_emptyTabHost` 匹配，避免误染 `tabHostHeader` 与 `tabHostBody`。
- **修复插件「我的」详情页重复套框**：移除宽泛的 `[class*="components"] > *` 与 `[class*="railSection"]` 外框，仅给 `[data-plugin-rows] ul > li` 与 `[class*="versionPanel"]` 添加单层卡片边框。
- **优化自动化任务推荐卡片间距与防回归校验**：为 `[class*="recommendationGrid"]` 补 `gap: 10px 16px`，并在 `scripts/verify-plugin.mjs` 新增禁止宽泛 `[class*="entry"]` 与 `[class*="tabHost"]` 的防回归断言。

## 0.6.0 (2026-12-29)

- **对话顶栏下垂蕾丝收贴与内容区防遮挡**：收轻顶栏悬垂蕾丝与中央蝴蝶结（高度 `10px`、`bottom: -9px`），并为对话正文、轨迹工具栏与统计表头补齐 `12px–14px` 顶部呼吸安全距，彻底消除切边遮挡。
- **右侧工作台面板全面适配**：将 `[data-dockkit-column]` 透明限定在 `centerCol` 内，给右侧 Dockkit 分栏铺设统一的柔光网点丝绸底纸与淡紫分隔线（不叠加立绘与粒子保持清爽）；修复三套主题 `--dsw-specific-guide-hero` 令牌让「开始」指南针清晰显形，入口按钮改为磨砂粉白胶囊卡并补右下压纹水印。
- **侧边栏间距与底栏避让精修**：工作区魔导书图标微调至 `20px`（`left: 7px`），仅给工作区标题容器 `projectText` 补 `6px` 左缩进留白；底部 `footArea` 补 `margin-bottom: 6px` 与 `padding-inline: 3px`，避让巴洛克底框与角标。
- **中央双层大魔法阵中心柔化遮罩与立绘比例微调**：为外/内两层旋转魔法阵添加径向中心淡出 `mask-image`，外环符文清晰旋转、中心面部与胸口零线条划过；微调 Hero（`70vh` / `0.38`）与 Active（`82vh` / `0.40`）立绘比例与通透度。
- **4K「魔导书启封」开机动画升级**：铺设三段柔光网点底纸、极淡放射集中线、中央柔光晕与顶部蕾丝蝴蝶结，双环魔法阵、头像徽章、魔杖/双球雪糕、四角花纹与星尘流光进度条按视口自适应 4K 比例，保留 `2.2s` 节奏与秒跳。
- **全站信纸压纹水印与边角控件统一**：在轨迹/统计/插件/自动化页面右下角新增低存在感新月星环樱花瓣压纹水印（`--rk-sheet-watermark`，专注模式隐藏）；统一自动化胶囊筛选标签与推荐委托卡、插件「我的」左侧底衬与「发现」列表胶囊安装键、Hero 输入框上方微胶囊及统计页底栏切换胶囊。

## 0.5.9 (2026-12-29)

- **工作区文件夹升级为三态 3D 翻页魔法书**：彻底替换原生文件夹图标与悬停灰色小三角，合上态为紫晶鎏金心钻合书与樱粉书签，悬停态微掀透出金光，展开态为双页符文羊皮纸与悬浮星晶，并在展开/合拢时播放 3D 翻书与星尘光晕爆发动画（支持 `prefers-reduced-motion` 与 `rail` 折叠模式自动退让）。
- **侧栏分层柔光网点背景与魔导书压纹水印**：修复原生侧栏内层容器不透明遮挡底层装饰的问题（严格限定在 `[data-ruruka-sidebar]` 内，绝不触碰全局 `[class$="_root"]`），升级三段式渐变网点底纸并新增 `sidebar-backdrop` 新月星环樱花瓣压纹水印与柔和径向魔力晕染。
- **侧栏全元素视觉统一精修**：新增品牌行金粉流光细线与悬停微光、双星芒「+ 新会话」魔法卡按钮、磨砂全局导航卡与微徽章图标（「插件 / 自动化任务 / 更多」）、带 `✦` 前缀的「工作区」分栏头、底部贴纸拍立得蝴蝶结装饰以及半透用户底栏胶囊卡与鎏金头像光环；同步更新 `tools/preview-bench.html` 互动预览与 `verify-plugin.mjs` 断言。

## 0.5.8 (2026-12-29)

- **全身天使露露卡透明立绘像素级精修**：进一步清除左上郁金香蓝水晶上方残丝、右上发丝旁竖向玻璃细线与右下法杖尾端彩窗残片，`assets/images/ruruka-center-standee.webp` 优化至 `480×776` RGBA（`85.3 KB`）。
- **设置面板版本号自动同步**：构建脚本注入 `PLUGIN_VERSION` 并透传至设置抽屉底栏，自动跟随 `package.json` 版本显示，并新增 `verify-plugin.mjs` 断言。
- **文档与调试页全量同步**：更新 `README.md`、`docs/DESIGN.md`、`tools/preview-bench.html`，并补齐 `0.5.4`～`0.5.8` 完整更新日志。

## 0.5.7 (2026-12-29)

- **完整全身透明底天使露露卡立绘**：将中央悬浮立绘升级为完整未裁切的全身精抠透明底版本（`assets/images/ruruka-center-standee.webp`，`480×789` RGBA），呆毛、双白金蝴蝶结、郁金香魔法杖顶端、两侧长发与双脚玛丽珍高跟鞋完整呈现，并恢复浅色紫光 / 深色紫粉柔和轮廓发光。
- **底部死代码彻底清理与外层防溢出**：删除未使用的 `SVG_BOTTOM_WAND_CREST`（`verify-plugin.mjs` 新增防回归断言），为 `html:has(body[data-dsh-ruruka])`、`body[data-dsh-ruruka]` 与 `[data-ruruka-sidebar]` 补齐防溢出裁剪。
- **细节精修**：侧边栏状态探测改为递归扫描后代节点并统一隐藏原生指示器；轨迹/统计子标签页补全 `--dsw-alias-bg-elevated` 与 `--dsw-static-neutral-00` 表面令牌；补全 `prefs.runtime.subTab` 初始字段，粒子开关文案更新为「樱羽魔力飘浮特效」。

## 0.5.6 (2026-12-28)

- **大幅放大中央双层反向旋转大魔法阵与居中立绘**：外环放大至 `min(940px, 78vh, 64vw)`、内环放大至 `min(670px, 56vh, 46vw)`，同步放大居中天使露露卡立绘（Hero `74vh` / Active `86vh`）与柔光光晕范围，适配 4K 全屏办公视野。
- **三层景深飘浮粒子全面加密与增晰**：同屏常驻粒子扩至 **52 枚**（远景上升光斑 `16` + 中景花瓣/羽毛/爱心/宝石/丝带 `28` + 近景虚化大花瓣/羽毛/光晕 `8`），爆发池扩至 `36`；72% 远/中景粒子集中于左右漫画分镜之间的开阔区域，区分 Hero / Active 阅读区遮罩并增强浅色模式描边对比度。

## 0.5.5 (2026-12-28)

- **移除静态星空流星 SVG 层**：删除 `SVG_CENTER_CONSTELLATION` / `.ruruka-stage-constellation`，替换为柔和中央魔力光晕 `.ruruka-stage-aura`，保留中央双层反向旋转大魔法阵与天使露露卡立绘。
- **三层景深魔法少女飘浮粒子引擎与互动彩蛋**：重构 `particles.js` 为远景上升光斑 / 中景樱花瓣、纯白天使羽毛、爱心、宝石菱晶、丝带 / 近景虚化边缘花瓣三层结构（浅色粉白金 / 深色蓝紫银微发光）；点击背景绽放粒子，发送魔法关键词（如「变身」「奇迹」「魔法」等）触发短暂加速与底部彩虹极光 `.ruruka-magic-aurora` 升起。

## 0.5.4 (2026-12-28)

- **隐藏新会话原生背景动画**：在 Hero 阶段自动标记并隐藏原生背景 `<canvas>` 及大型 ASCII 鲸鱼/代码雨容器，离开 Hero 或卸载时自动恢复。
- **中央双层反向旋转魔法阵与居中立绘**：新增反向旋转内环 `.ruruka-ring.is-center-inner`，并接入白金粉天使露露卡悬浮立绘（`ruruka-center-standee.webp`，轻柔 `7.5s` 悬浮动画，支持 `prefers-reduced-motion`）。

## 0.5.3 (2026-12-28)

- **全新定制 Q 版双爪扒框露露卡贴纸**：将用户气泡顶部的裁切图替换为完整未裁切的 Q 版透明底贴纸（`ruruka-bubble-chibi.webp`，`240×244` RGBA），呆毛、双侧黑金蝴蝶结、蝙蝠星芒王冠与两只白蕾丝小手自然扒住气泡上沿，浅/暗主题均零绿边、零违和感，并同步微调用户行顶部留白与对齐坐标。
- `scripts/generate-manga-art.py` 改为自动保留已有定制贴纸，防止后续重生成分镜时误覆盖。

## 0.5.2 (2026-12-28)

- **托腮露露卡趴框魔法少女气泡**：彻底重做用户发送消息气泡（不再与侧栏图标重复）——左上角趴着透明白边模切托腮露露卡贴纸（`ruruka-bubble-chibi.webp`，悬停轻柔探头弹跳），气泡内部右下角铺设低透明「蝙蝠星芒王冠 + 紫晶水滴 + 蝴蝶」专属暗纹水印，右下角尾端外挂紫晶樱粉蝶翼丝带挂件，三套刊号明暗自适应。
- **轨迹页彻底去白底**：统一将子标签网点底纸改挂到真实盒模型宿主 `centerCol::before`，并重绑定全部 DSH 背景表面令牌（`bg-base/layer-1/2/3/overlay` 与 `neutral-bluish-00`），保留瀑布流彩条与角色徽章色彩。
- **插件页与自动化任务页全面美化**：统一柔光网点阅读纸与柔和角落魔法阵、顶栏导航微蕾丝丝带、胶囊标签页、圆角搜索框、彩漫悬停卡片、虚线表格与 `dshmarket` 粘性行无缝衔接。

## 0.5.1 (2026-12-28)

- **修复 `.md` 文件图标误套回复卡片边框**：移除宽泛的 `[class*="_markdown"]` 选择器，仅精准匹配真正的回复正文节点。
- **移除多余底部页脚并锁定外层溢出**：删除 `bottom-trim`，主列锁定 `overflow: clip`，对话态/子标签/插件页隐藏 `top-trim` 改为 `display: none`，彻底消除外层滚动条导致的顶栏上移错位。
- **轨迹页与统计页视觉统一 + 标签页防换行**：新增 `data-ruruka-subtab` 子标签页检测与磨砂网点阅读纸，隐藏立绘干扰并美化统计表头/行分隔/页脚；修复 `detectIsHero()` 误判以及标签内 `✦` 换行问题。
- **刊号框精简**：`.ruruka-chapter-card` 改为 `width: fit-content` 紧凑书签卡片，消除右侧多余空白。
- **侧边栏魔法少女状态徽章**：彻底隐藏原生状态点与加载图标避免重叠——加载中显示**旋转六芒魔法阵**（隐藏魔杖/雪糕）、思考完成显示**薄荷鎏金四芒星晶**、等待回答显示**轻摇魔法星铃**、异常显示**绯红棱晶星标**。

## 0.5.0 (2026-12-27)

- **十三图 · 39 张高清分镜母版（同屏 7 格 100% 零重复）**：新增 9 幅露露卡插画（含变身前日常双球雪糕、无痕精修樱粉侧仰、安全精裁黄昏肖像、去水印星空玫瑰秋千、星空紫蝶执杖、黑金回眸、托腮吃包子、亮彩星芒与 16:9 阳光午憩横幅），与原有 4 幅插画共同构成 13 幅 × 3 套刊号 = 39 张母版。
- **6 档零重复主分镜场景**：升级为 `七景全展` / `阳光午憩` / `星空紫蝶` / `变身日常` / `樱粉特辑` / `雪糕甜点`，且侧边栏底部贴纸与场景实时联动，保证主屏 6 格与侧栏贴纸零撞图。
- **预览图与暗夜刊精修**：3 张刊号预览图升级为 5 图零重复版；暗夜星晶哥特刊同步适配 `glance` 纯白背景替换。

## 0.4.4 (2026-12-27)

- **修复新对话（Hero）双层花边重叠**：将对话顶栏丝带样式与 `header-ornament` 严格限定在包含 `[data-conversation-tabs]` 的顶栏上，新对话空顶栏保持透明无边框，仅保留首页自带的一条 `top-trim` 蕾丝与蝴蝶结；进入对话态后 `top-trim` 完整收起，仅显示对话顶栏下沿蕾丝与胶囊标签。

## 0.4.3 (2026-12-27)

- **对话顶栏全面美化**：为三套主题（`duotone` / `manuscript` / `gothic`）新增专属顶栏网点底纹与毛玻璃、顶部鎏金细线、底部悬垂 SVG 扇贝蕾丝边、中央哥特蝴蝶结心石徽章及迷你魔法杖/双球雪糕点缀（窄窗、专注模式与插件页自动避让/收起，且不对顶栏施加持久 `transform`，保证弹出菜单与提示层定位准确）。
- **修复顶栏上方半截蕾丝**：进入对话态时 `top-trim` 蕾丝改为完整平滑收起（`translateY(-100%)`）。
- **胶囊标签页与按钮反馈**：`对话` / `轨迹` / `统计` 升级为立体胶囊浮雕标签与 `✦` 星标，非标签按钮补充悬停反馈与弹出层排除保护。
- **文档更新**：`README.md` 补充 npm 安装方式与版本徽章。

## 0.4.2 (2026-12-27)

- **用户发送消息胶囊气泡精修**：适配 DSH 真实气泡节点（`userRow` / `bubble`、`command-input`、`question-reply`，严格排除 `[role="tooltip"]` 与 `bubbleWidth` 包装层），升级为与输入框呼应的**魔法少女胶囊风格**——双层内描边、粉紫/薄荷微光底色、偏移柔硬阴影、左上角迷你**紫晶魔法杖**与底部内缘**微蕾丝星点花边**。
- 同步更新 `tools/preview-bench.html` 示例 DOM 结构。

## 0.4.1 (2026-12-27)

- 将 `package.json` 的 `license` 规范化为 `SEE LICENSE IN LICENSE` 并添加 `publishConfig.access: "public"`，完整兼容 npm 与 `dsh.so` 自动预检。
- 精简 `package.json` 的 `files` 发布白名单（仅包含运行时单包、图标、预览图与必要文档，移除已被 `lib/client.js` 内嵌的重复 `assets/panels/` 目录，大幅缩小 npm 包体积）。
- 清理无实际资源的占位目录 `assets/audio/` 与 `assets/fonts/`，保持仓库精简干净。

## 0.4.0 (2026-12-27)

- **全新 4K 级彩色/清透粉紫分镜管线**：使用纯 NumPy + Pillow 管线从四幅角色插画（绯红悸动 / 星光木马 / 紫晶魔杖 / 海滨雪糕）生成 **12 张 4K 清晰度母版 WebP**——紫晶 15° × 樱粉 75° 清透双色漫（`duotone`）、全彩绘本刊（`manuscript`）与暗夜星晶哥特彩漫（`gothic`），严格安全裁切且无文字残留。
- **全屏自适应 DSH 0.4.x 布局**：
  - 将舞台、粒子与顶部/底部蕾丝花边直接挂载到 `[class*='centerCol']` 内部（`overflow: clip`），两侧全高分镜列随窗口宽度动态伸展，全屏办公饱满不空旷，窄窗通过 `ResizeObserver` 自动避让。
  - 订阅官方 `ctx.layout.panelInfo`（含 DOM 回退），在插件页/自动化页自动挂载 `data-ruruka-panel-page`，收起分镜与装饰并铺设磨砂阅读纸，确保文字 100% 清晰可见。
  - 全面适配 DSH 真实消息流（`data-chat-flow-kind`）与头部流光分割线。
- **魔法少女花边与道具装饰补完**：
  - 顶部/底部可平铺 SVG 扇贝蕾丝边、中央哥特蝴蝶结心石徽章与交叉魔杖徽章。
  - 侧边栏四角巴洛克花纹边框、顶部网点、书签式会话高亮与底部带渐隐遮罩的雪糕贴纸小景（锚定在真实侧栏容器内，自动避让窄栏/折叠栏与弹出提示）。
  - 输入框顶部蕾丝边 + 蝴蝶结 + 左侧**紫晶新月魔法杖** + 右侧**薄荷草莓双球雪糕**（带悬浮动效与聚焦星辉）。
- **预设精简与一键还原官方模式**：
  - 去除重复项，精简为 4 张互不重叠的预设卡片：**紫晶樱粉 · 昼夜双生** / **彩漫绘本 · 全彩刊** / **暗夜星晶 · 哥特彩漫** / **还原 DSH 官方默认**（右下角同步提供快捷按钮，无需重启即可彻底卸载皮肤层并随时恢复）。
  - 修复设置面板在启用主题时误继承原生蓝色强调色的问题。
  - 新增 **5 档主分镜场景切换**、**3 种输入框形态**（常驻 / 胶囊 / 滚隐）及 6 个独立开关。

## 0.3.0 (2026-12-27)

- 重构为二次元魔法少女漫画编辑风，新增网点渲染脚本、独立单包构建与 51 项对比度门禁校验。

## 0.2.0 (2026-12-27)

- 适配 DSH `0.4.0-rc.1` 令牌表与侧栏折叠状态监听。

## 0.1.0 (2026-12-27)

- 初始版本框架与自动化校验脚本。
