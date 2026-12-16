# Yuhang Xie — Personal Academic Homepage

谢宇航的个人学术主页源码，部署于 GitHub Pages：[https://xieeix-code.github.io/](https://xieeix-code.github.io/)。

项目采用纯静态 **HTML + CSS + 原生 JavaScript（ES Module）** 构建，无前端打包步骤，根目录通过 `.nojekyll` 跳过 Jekyll 处理，推送到 `master` 分支即由 GitHub Actions 自动发布。

## 核心特性

- **双外观模式**：支持 `Minimal`（极简排版）与 `Liquid`（WebGL2 径向折射液态玻璃）一键及拖拽切换；`Liquid` 覆盖亮色/暗色双主题全部 18 块核心卡片（资料卡、简介、研究概述、论文、项目与荣誉条），搭配 `SweepPage` 圆形波浪扫幕切主题与 `GlassTabs` 可拖拽分段控件；环境不支持 WebGL2 时自动回退至 CSS 毛玻璃。
- **中英文双语**：默认英文，顶栏支持点击或左右拖拽切换 `English / 中文`。
- **论文交互**：`Detail` 支持悬停 Top-Layer 毛玻璃预览与点击内联固定展开；点击左侧论文海报可打开居中弹窗，支持 `Ctrl + 滚轮` 缩放与拖拽平移。
- **站内搜索与阅读进度条**：纯前端按当前语言检索页面内容，自动跳转高亮并展开折叠摘要。

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `index.html` | 页面结构、个人简介、论文/项目/荣誉内容、中英文文案及资源缓存版本号（`?v=`） |
| `assets/css/` | `style.css`（基础与 Minimal 样式）、`appearance.css`（分段控件与搜索）、`liquid.css`（Liquid 主题与弹窗）、`theme-transition.css`（Minimal 明暗过渡） |
| `assets/js/` | `theme.js`、`appearance.js`、`intro-language.js`、`publication-details.js`、`poster-lightbox.js`、`site-search.js`、`scroll-progress.js`、`site-meta.js`、`liquid-glass-cards.js`、`liquid-glass-engine.js` |
| `images/` | 头像、`favicon.svg`、论文海报缩略图及 `themes/` 壁纸 |
| `files/` | 简历 PDF、论文 PDF 与海报 PDF |
| `tests/` | 8 组零依赖 Node.js 单元测试（`*.test.cjs`） |
| `.github/workflows/deploy.yml` | 推送 `master` 分支自动部署至 GitHub Pages |

## 常见维护入口

- **更新内容与链接**：编辑 `index.html`（资料栏、简介、论文、项目、荣誉与邮箱）。
- **调整 Liquid 玻璃光学与扫幕参数**：编辑 `assets/js/liquid-glass-cards.js` 中的 `CARD_CONFIG`（亮色）、`DARK_CARD_CONFIG`（暗色）和 `SWEEP_CONFIG`（扫幕）。
- **调整 Poster 弹窗最大缩放倍率**：编辑 `assets/js/poster-lightbox.js` 中的 `MAX_SCALE`。
- **发布前刷新浏览器缓存**：修改任意 CSS / JS 后，同步递增 `index.html` 对应资源的 `?v=` 参数。

## 本地预览与测试

### 1. 运行单元测试（需 Node.js 18+）

Windows PowerShell：

```powershell
Get-ChildItem tests\*.test.cjs | Sort-Object Name | ForEach-Object { node $_.FullName; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
```

macOS / Linux：

```bash
for f in tests/*.test.cjs; do node "$f" || exit 1; done
```

### 2. 本地静态预览

使用任意静态文件服务器在仓库根目录启动后访问 `http://127.0.0.1:4179/`（需通过 HTTP 访问以加载 ES Module）：

```bash
python -m http.server 4179
```

## 许可与致谢

- 本仓库采用 MIT 协议开源，详见 `LICENSE`。
- 页面结构参考 [academicpages](https://github.com/academicpages/academicpages.github.io)；独立 WebGL2 液态玻璃渲染与扫幕引擎提取自 `@thegw/liquidglass-vue@0.5.3`（MIT）。
