# 微博热搜分析项目

## 项目概述

- **项目类型**: Next.js Web 应用
- **核心功能**: 抓取微博热搜榜单，进行 AI 深度分析（情绪分析 + 需求挖掘），生成可视化 HTML 报告
- **目标用户**: 关注大众情绪和创业机会的用户

## 技术栈

- **框架**: Next.js 16 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS + 自定义 CSS
- **API**: 天行 API (weibohot)
- **AI**: Anthropic Claude API (可选)

## 目录结构

```
src/
├── app/
│   ├── api/hot/route.ts    # 热搜数据 API
│   ├── globals.css          # 全局样式
│   ├── layout.tsx           # 根布局
│   ├── page.tsx             # 首页
│   └── HotList.tsx         # 热搜列表组件
└── lib/
    ├── data.ts              # 数据获取和 AI 分析
    └── types.ts             # 类型定义
```

## 环境变量配置 (.env.local)

```bash
# 天行 API (热搜数据) - 默认已配置
TIANAPI_KEY=bf682b01658bc4ad407dca68c9887f2d

# Anthropic Claude API (AI 分析) - 可选，需要申请
# 获取地址: https://console.anthropic.com/
ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

## 关键约定

### 遵循 weibo-hot skill 流程

必须严格按照 skill 文档执行：

1. **Step 1**: 获取热搜数据 - 调用天行 API ✅
2. **Step 2**: 搜索背景信息 - 对每个热点词使用 DuckDuckGo 搜索 ✅
3. **Step 3**: AI 深度分析
   - 3.1 情绪维度分析 - 基于搜索结果实时分析 ✅
   - 3.2 需求挖掘分析 - 基于搜索结果实时分析 ✅
4. **Step 4**: 生成 HTML 报告（已实现）✅
5. **Step 5**: 输出报告（已实现）✅

### 功能说明

- **无 Claude API 时**: 使用关键词匹配降级方案
- **有 Claude API 时**: 进行真正的 AI 深度分析
- **缓存机制**: 30 分钟缓存，避免重复 API 调用
- **搜索限制**: 只分析前 10 条热搜（控制 API 成本）

## 开发命令

```bash
npm run dev    # 启动开发服务器 (http://localhost:3000)
npm run build  # 构建生产版本
npm run start  # 启动生产服务器
```
