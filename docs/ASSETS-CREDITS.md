# 素材版权归属与替换说明 / Assets Attribution & Replacement

## 版权归属说明

1. **代码与矢量装饰资产（MITNC-1.0）**：`src/`、`theme/`、`scripts/`、`tools/`、`docs/` 及内嵌的全部 SVG 矢量资产（紫晶新月魔法杖、薄荷草莓双球雪糕、哥特蝴蝶结心石徽章、交叉魔杖徽章、扇贝蕾丝边、巴洛克侧栏角标、集中线、魔法阵与漫画音效字）均按 [MIT + NO CLAUDE License (MITNC-1.0)](../LICENSE) 许可协议发布。
2. **角色与插画素材**：
   - 角色形象「森亚露露卡（Moria Ruruka）」及相关插画原图版权归各自原作者所有。
   - 本项目**不主张**对第三方角色或原画的版权，仅用于个人非商业界面美化与展示。

## 替换为你自己的插画素材

1. 准备 4 张源图放入任意目录（如 `./raw-sources/`），命名为：`blush.jpg`、`carousel.jpg`、`loreve.jpg`、`icecream.jpg`。
2. 运行 4K 分镜管线脚本（需 Python + Pillow + NumPy）：
   ```bash
   python scripts/generate-manga-art.py --source-dir ./raw-sources
   ```
3. 重新打包并执行自检：
   ```bash
   node scripts/build.mjs
   node scripts/check-contrast.mjs
   node scripts/verify-plugin.mjs
   ```
4. （可选）在 `assets/fonts/` 中放入自定义 `.woff2` 字体并在 `theme/styles/base.css` 启用 `@font-face`。
