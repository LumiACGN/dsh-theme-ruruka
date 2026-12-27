# 安装与调试指南 / Install & Debug Guide

## 1. 通过 GitHub 直接安装（推荐）

在 DeepSeek Harness **插件 → 添加插件** 中输入：

```text
github:LumiACGN/dsh-theme-ruruka
```

或使用 CLI 安装：

```sh
dsh plugin add github:LumiACGN/dsh-theme-ruruka
```

## 2. Windows 桌面端本地脚本安装

执行仓库自带的安全安装脚本（会自动备份原 `cordis.patch.yml` 并通过暂存目录替换，绝不修改 `app.asar`）：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-windows.ps1
```

如果使用非默认 profile 路径，可传入 `-ProfilePath`：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-windows.ps1 -ProfilePath "C:\Users\<you>\.dsh\profiles\web"
```

安装完成后重启或刷新 DSH 窗口。点击右下角 **`露露卡`** 按钮（或按 **`Ctrl+Alt+R`**）即可切换主题预设、分镜场景、输入框模式，或一键**还原 DSH 官方默认**。

## 3. 控制台重播开机动画

```js
window.dispatchEvent(new CustomEvent('dsh-theme-ruruka:replay'))
```

## 4. 独立浏览器预览（无需启动 DSH）

直接用 Chrome / Edge 打开 [../tools/preview-bench.html](../tools/preview-bench.html)，即可测试：
- 明暗双主题即时切换
- 首页 Hero / 对话态 Chat / 插件页 Plugins
- 侧边栏装饰与输入框魔法杖/雪糕装饰
- 完整卸载清理

## 5. 卸载与回滚

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\uninstall-windows.ps1
```

如遇任何异常，可直接删除 profile 中 `node_modules\@lumiacgn\dsh-theme-ruruka` 及 `cordis.patch.yml` 中的 `ui-skin-ruruka` 条目并重启 DSH。
