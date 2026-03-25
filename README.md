# FocusTodo - 专注待办

一款基于 Tauri + React 构建的跨平台桌面待办事项应用，融合番茄工作法帮助你提升专注力和工作效率。

## 功能特性

### 任务管理

- **多种视图模式** - 支持列表视图和看板视图，满足不同使用习惯
- **任务分组** - 默认提供"待办"、"进行中"、"已完成"三个分组，支持自定义分组
- **拖拽排序** - 使用 dnd-kit 实现流畅的任务拖拽体验
- **子任务** - 将大任务拆分为可执行的子任务
- **优先级** - 高、中、低三级优先级设置
- **搜索过滤** - 快速检索任务

### 番茄钟计时器

- **专注计时** - 默认 25 分钟工作时长，可自定义
- **短休息** - 默认 5 分钟短休息
- **长休息** - 每 4 个番茄后进行 15 分钟长休息
- **任务关联** - 将番茄钟与具体任务绑定
- **专注统计** - 记录每个任务的番茄数量和专注时长

### 数据存储

- **本地持久化** - 使用 IndexedDB 存储所有数据，无需联网
- **隐私保护** - 数据完全存储在本地，保护你的隐私

## 技术栈

| 技术 | 说明 |
|------|------|
| [Tauri 2.x](https://tauri.app/) | 跨平台桌面应用框架 |
| [React 19](https://react.dev/) | 前端 UI 框架 |
| [TypeScript](https://www.typescriptlang.org/) | 类型安全 |
| [Vite](https://vitejs.dev/) | 构建工具 |
| [Tailwind CSS](https://tailwindcss.com/) | 原子化 CSS 框架 |
| [Zustand](https://github.com/pmndrs/zustand) | 轻量级状态管理 |
| [Radix UI](https://www.radix-ui.com/) | 无障碍 UI 组件库 |
| [dnd-kit](https://dndkit.com/) | 拖拽功能库 |
| [Recharts](https://recharts.org/) | 图表库 |
| [Lucide React](https://lucide.dev/) | 图标库 |

## 快速开始

### 环境要求

- Node.js 18+
- Rust (Tauri 依赖)
- pnpm / npm / yarn

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run tauri:dev
```

### 构建应用

```bash
npm run tauri:build
```

## 项目结构

```
FocusTodo/
├── src/                    # 前端源码
│   ├── components/         # React 组件
│   │   ├── ui/            # 基础 UI 组件
│   │   ├── TaskListPage.tsx
│   │   ├── BoardPage.tsx
│   │   ├── TimerPage.tsx
│   │   └── ...
│   ├── store/             # Zustand 状态管理
│   ├── types/             # TypeScript 类型定义
│   ├── lib/               # 工具函数
│   └── App.tsx            # 应用入口
├── src-tauri/             # Tauri 后端
│   ├── src/               # Rust 源码
│   └── tauri.conf.json     # Tauri 配置
└── public/                # 静态资源
```

## 截图预览

> 待补充

## 开发路线

- [ ] 日历视图
- [ ] 数据导出/导入
- [ ] 主题切换（深色/浅色模式）
- [ ] 番茄钟统计数据可视化
- [ ] 系统托盘支持
- [ ] 任务提醒通知
- [ ] 快捷键支持

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License