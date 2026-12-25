# 鲸饮 React · 新标签页（jingyin-react-newtab）

基于 **React 19 + Vite + Tailwind CSS v4 + TypeScript** 的液态玻璃新标签页，玻璃界面组件来自 [Liquid Glass UI](https://liquidglass.onemorethink.dev)（WebGL2 引擎，行为层基于 `@ui-sdk/core` / `@ui-sdk/react`）。产物全部打包为自托管的 JS/CSS，可直接作为静态网页部署，也可套一层 MV3 扩展清单加载（满足 `script-src 'self'`）。

## 功能

- **时钟 / 日期**：24/12 小时制、可选秒数，跟随系统或手动选择中/英语言。
- **实时天气**：Open-Meteo 免费接口，可手动填城市或浏览器定位；天气图标为内联 SVG（非 emoji），天气模块略放大。
- **分组快捷方式**：常用 / 工作 / 学习 / 娱乐，可在代码默认值中增删；新标签页打开开关。
- **可自定义问候语**：胶囊文字可在设置中修改，留空显示默认问候。
- **中 / 英 i18n**：界面文案、日期、天气描述均随语言切换。
- **ICS 日历面板（左上区域）**：填入 Outlook 日历公开分享链接或任意 `.ics` 地址，自动解析近期日程并在左侧玻璃卡片中按开始时间排序展示；日程文字颜色可在设置中自定义，可恢复默认。
- **外观**：跟随系统 / 浅色 / 深色主题，内置 6 张壁纸，液态玻璃质感。
- **开屏动画**：每次打开先播放 Apple 式 hello 逐笔书写 + 玻璃折射动画，写完缩小、常驻问候胶囊淡入承接。

## 使用的玻璃组件

- 日程卡片 → `GlassCard`；分组标签 → `GlassTabs`；头部与快捷方式 → `GlassButton`；
- 设置弹窗 → `GlassDialog`（Content / Title / Close）；文本输入 → `GlassInput`；开关 → `controls/Switch`。

组件源码在 `src/components/liquid-glass/`，按注册表原样拷贝，不改引擎常量；外观通过 props 与 class 名调整。

## 本地运行

```bash
npm install
npm run dev      # 开发预览
npm run build    # 构建到 dist/
npm run preview  # 本地预览构建产物
```

## 在线预览

推送 `main` 后由 GitHub Actions（`.github/workflows/pages.yml`）自动构建并发布到 GitHub Pages：

https://zhx-111111.github.io/jingyin-react-newtab/

## 配置项（设置面板内）

| 项目 | 说明 |
|---|---|
| 语言 | 中文 / English |
| 颜色模式 | 跟随系统 / 浅色 / 深色 |
| 壁纸 | 内置 6 张 |
| 问候语 | 胶囊文本，留空用默认 |
| 天气城市 | 留空则浏览器定位 |
| 日历 ICS 链接 | Outlook 公开分享链接或任意 `.ics` |
| 日程文字颜色 | 色盘选择，可恢复默认 |
| 时间 / 日期 / 天气 / 快捷方式 | 各模块显示开关 |

## 目录结构

```
src/
  App.jsx                 # 页面装配、状态、天气/日历数据加载
  state.js                # 默认状态与 localStorage 持久化
  i18n.js                 # 中/英文案
  styles.css              # 布局、主题与少量自定义样式
  components/
    Clock.jsx Weather.jsx Search.jsx Shortcuts.jsx
    CalendarPanel.jsx SettingsPanel.jsx GreetingStage.jsx
    WeatherIcon.jsx       # 内联 SVG 天气图标
    liquid-glass/          # Liquid Glass UI 原样拷贝的玻璃组件（TSX/TS）
  lib/
    weather.js            # Open-Meteo 地理编码 + 预报
    ics.js                # .ics 解析（VEVENT / 全天 / 取消过滤）
    time.js               # 时间与日程格式化
    hello.js              # hello 手写单笔路径
public/assets/
  wallpapers/ icons/ fonts/  sample.ics
```

## 说明与限制

- **WebGL2**：玻璃折射由 WebGL2 引擎绘制；浏览器不支持 WebGL2 时自动退化为普通毛玻璃样式，功能不受影响。
- **ICS 跨域**：浏览器直接 `fetch` `.ics` 受 CORS 限制；部分 Outlook / 日历服务不返回允许跨域的响应头，此时需服务端代理或选择允许 CORS 的日历源。
- **重复事件**：当前版本不展开 `RRULE` 重复日程，仅展示单次事件与全天事件。
- 天气与日历数据来自第三方公开接口，离线或无定位时对应模块自动隐藏。

## 致谢

界面与交互复刻自「岚栖 / 鲸饮」新标签页扩展；玻璃组件来自 Liquid Glass UI（MIT）。
