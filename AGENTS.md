# Ink Battles 项目开发规范 (2025)

## 项目概述

**Ink Battles** 是一个基于 AI 技术的专业文本分析工具，采用 **Monorepo** 架构，包含前端（Next.js 16）和后端（Elysia）两个独立服务。

### 技术栈

**前端 (Frontend)**

- Next.js 16.2.3 (App Router) + React 19.2.5
- TypeScript (严格模式)
- Tailwind CSS v4 + UnoCSS
- Radix UI + shadcn/ui
- Zustand (状态管理)

**后端 (Backend)**

- Elysia + Bun 运行时
- TypeScript (严格模式)
- MongoDB (数据库)
- OpenAI API (AI 服务)

**开发工具**

- pnpm 10+ (包管理器)
- ESLint + Prettier (代码质量和格式)
- Concurrently (并发运行前后端)
- Bun 1.0+ (后端运行时)
- TypeScript 6.0+ (类型检查)

---

## 1. Monorepo 项目结构

```
ink_battles/
├── frontend/              # Next.js 16 前端应用 (App Router)
│   ├── src/
│   │   ├── app/           # 页面路由与布局
│   │   │   ├── analysis/  # 分析页面
│   │   │   ├── dashboard/ # 用户仪表盘
│   │   │   ├── signin/    # 登录页面
│   │   │   ├── oauth/     # OAuth 回调处理
│   │   │   └── api/       # API Routes (前端服务端点)
│   │   ├── components/    # React 组件库
│   │   │   ├── ui/        # ShadCN UI 基础组件
│   │   │   ├── common/    # 通用组件
│   │   │   ├── layouts/   # 页面级布局组件
│   │   │   ├── dashboard/ # 仪表盘业务组件
│   │   │   ├── analysis/  # 分析相关业务组件
│   │   │   └── marketing/ # 营销页面组件
│   │   ├── lib/           # 核心库函数
│   │   │   ├── db.ts      # 数据库统一接口
│   │   │   └── constants.ts # 全局常量
│   │   ├── utils/         # 业务逻辑工具（按功能域组织）
│   │   │   ├── auth/      # 认证工具 (client/server/common)
│   │   │   ├── api/       # API 调用工具
│   │   │   ├── analysis/  # 分析工具
│   │   │   ├── dashboard/ # 仪表盘工具
│   │   │   ├── billing/   # 计费相关工具
│   │   │   ├── common/    # 通用工具函数
│   │   │   └── status/    # 状态查询工具
│   │   ├── types/         # TypeScript 类型定义
│   │   │   ├── auth/      # 认证相关类型
│   │   │   ├── database/  # 数据库模型类型
│   │   │   ├── ai/        # AI 服务类型
│   │   │   ├── users/     # 用户类型
│   │   │   └── common/    # 通用类型
│   │   ├── store/         # Zustand 状态管理
│   │   ├── hooks/         # 自定义 React Hooks
│   │   └── public/        # 静态资源
│   ├── package.json
│   └── tsconfig.json
├── backend/               # Elysia 后端服务
│   ├── src/
│   │   ├── index.ts       # 应用入口与服务器启动
│   │   ├── modules/       # 业务模块（核心业务逻辑）
│   │   │   ├── auth.ts    # 认证模块
│   │   │   ├── analysis.ts # 分析模块
│   │   │   ├── analysis-worker.ts # 分析工作流程
│   │   │   ├── dashboard.ts # 仪表盘模块
│   │   │   ├── billing.ts # 计费模块
│   │   │   ├── accounts.ts # 账户模块
│   │   │   ├── oauth.ts   # OAuth 模块
│   │   │   └── ...        # 其他模块
│   │   ├── integrations/  # 第三方服务集成
│   │   │   ├── ai.ts      # OpenAI/AI 服务
│   │   │   ├── afdian.ts  # 爱发电支付集成
│   │   │   ├── mail.ts    # 邮件服务
│   │   │   ├── validator.ts # 数据验证器
│   │   │   └── external-status.ts # 外部服务状态监控
│   │   ├── middleware/    # Elysia 中间件
│   │   ├── db/            # 数据库层
│   │   ├── constants/     # 常量定义
│   │   │   ├── prompts/   # AI 系统提示词
│   │   │   └── other/     # 其他常量
│   │   └── utils/         # 工具函数
│   ├── package.json
│   └── tsconfig.json
├── shared/                # 前后端共享代码
│   ├── constants/         # 共享常量
│   └── package.json
├── scripts/               # 构建与工具脚本
├── config.toml            # 应用配置文件（核心配置）
├── config.example.toml    # 配置文件模板
├── docker-compose.yml     # Docker 编排
├── package.json           # Monorepo 根配置
└── pnpm-workspace.yaml    # pnpm workspace 配置
```

### 关键目录说明

**前端 (`frontend/src/`)**

- `app/` - Next.js App Router，页面仅作编排者角色
- `components/` - 按功能域分类的 React 组件库
- `utils/` - 按功能域分类的工具函数（含 client/server/common 分离）
- `lib/` - 核心基础设施（数据库接口、配置、常量）
- `types/` - 按域分类的 TypeScript 类型定义
- `store/` - Zustand 全局状态管理
- `hooks/` - 自定义 React Hooks

**后端 (`backend/src/`)**

- `modules/` - 业务模块（包含业务逻辑、数据处理）
- `integrations/` - 第三方 API 集成（AI 服务、支付、邮件等）
- `db/` - MongoDB 数据库操作封装
- `middleware/` - Elysia 中间件（认证、错误处理等）
- `constants/` - 系统常量（特别是 AI 提示词）
- `utils/` - 后端专用工具函数

---

## 2. 后端开发规范 (Elysia)

### 2.1 项目结构

**modules/** - 核心业务模块

- 每个模块对应一个业务功能（auth, analysis, dashboard 等）
- 模块内包含业务逻辑、数据处理和控制器
- 模块间通过明确的接口进行调用

**integrations/** - 第三方服务集成

- `ai.ts` - OpenAI API 调用封装
- `afdian.ts` - 爱发电支付系统集成
- `mail.ts` - 邮件服务
- `validator.ts` - 数据验证和格式检查
- `external-status.ts` - 外部服务状态监控

**db/** - 数据库层

- MongoDB 连接和操作封装
- 统一的 CRUD 接口
- 数据模型定义

**middleware/** - Elysia 中间件

- 认证中间件（JWT 验证）
- 错误处理中间件
- 日志中间件
- CORS 中间件

**constants/** - 系统常量

- `prompts/` - AI 系统提示词和用户提示词配置
- `other/` - 其他常量定义

### 2.2 代码规范

- **TypeScript 严格模式：** 所有代码必须启用 TypeScript 严格模式
- **函数返回类型：** 必须明确标注所有函数的返回类型，严禁使用 `any`
- **错误处理：** 统一的错误响应格式，包含 code、message、data
- **数据验证：** 使用 validator 集成进行输入数据验证
- **异步处理：** 统一使用 `async/await`，避免使用 Promise 链

### 2.3 模块开发流程

1. **定义接口** - 在模块顶部定义输入/输出类型
2. **实现业务逻辑** - 核心业务函数
3. **错误处理** - 统一的 try-catch 和错误响应
4. **数据库操作** - 通过 db 层进行数据操作
5. **第三方集成** - 通过 integrations 进行外部服务调用
6. **导出路由** - 导出 Elysia 路由定义

### 2.4 最佳实践

- **单一职责：** 每个模块只负责一个业务域
- **复用性：** 通用逻辑提取到 utils 或 integrations
- **性能：** 合理使用数据库查询优化和缓存
- **安全性：** 验证所有用户输入，防止注入攻击
- **可维护性：** 清晰的代码结构，充分的代码注释

---

## 3. 前端开发规范 (Next.js 16)

## 3. 前端开发规范 (Next.js 16)

### 3.1 混合数据流架构（核心）

**组件分为两类：**

1. **首屏必须数据**（SSR 首屏性能关键）
   - 服务器组件在 `page.tsx` 中 fetch 数据
   - 通过 Provider Client Component 传递数据
   - Provider 内部初始化 Zustand store
   - 子组件通过 store hooks 消费数据

2. **交互驱动数据**（用户交互后获取）
   - 纯客户端组件
   - 通过 Eden Treaty 客户端调用 API
   - 直接更新 Zustand store
   - 无需 loading 骨架屏（使用乐观更新）

**实现示例：**

```typescript
// page.tsx (Server Component)
export default async function DashboardPage() {
  const initialData = await fetchInitialData();
  return <DashboardProvider data={initialData} />;
}

// DashboardProvider.tsx (Client Component)
'use client';
export function DashboardProvider({ data }: Props) {
  const store = useDashboardStore(data); // 初始化 store
  return (
    <DashboardStoreProvider value={store}>
      <DashboardContent />
    </DashboardStoreProvider>
  );
}

// 子组件 (Client Component)
function DashboardContent() {
  const { data, loading, refetch } = useDashboardStore();
  // 直接使用数据，无需重复请求
}
```

### 3.2 分页优化（SWR + SSR 混合）

**首屏分页数据处理：**

- 服务器端 fetch 首页数据（page 0）
- 通过 store 初始化 `fallbackData`
- SWR 在后台验证数据新鲜度
- 用户切页时通过 SWR 加载新数据

**实现步骤：**

1. Server Component 获取首页数据：`const page0 = await fetchPage(0)`
2. 传给 Provider，store 初始化：`pages: { 0: page0 }`
3. 后续分页通过 SWR 调用 Eden Treaty
4. 移除客户端 `useEffect` 首屏请求
5. 移除 loading 骨架屏，用现有数据立即渲染

### 3.3 数据获取与 API 通信 (Eden Treaty)

**架构概述：** 前端通过 **Eden Treaty** 客户端进行类型安全的 API 调用，所有数据交互都通过后端 Elysia API 进行。

- **Eden Treaty 客户端：** 使用 `@/utils/api/eden-client.ts` 提供的 `createClientEden()` 创建 API 实例
- **类型安全：** Eden Treaty 会自动从后端 API 类型定义生成前端客户端类型
- **调用方式：** 在客户端组件中直接使用 Eden 客户端调用 API：
  ```typescript
  const eden = createClientEden();
  const response = await eden.api.analysis.submit.post({
    text: "..."
  });
  ```
- **错误处理：** 统一处理 API 响应和错误，响应格式为 `{ code, message, data }`
- **数据加载状态：** 使用 React Hooks 管理加载、成功、错误状态
- **取消请求：** 使用 AbortController 支持请求超时和取消

### 3.2 App Router 架构

- **页面角色明确：** `page.tsx` **仅作为"编排者" (Orchestrator)**
  - 职责：1. 获取数据；2. 定义元数据；3. 导入并组装组件
  - **严禁**在 `page.tsx` 中编写复杂 UI 标记或业务逻辑
- **共置原则：** 路由处理程序、加载/错误状态与路由紧密关联
- **路由组：** 使用 `()` 组织路由，实现逻辑分组而不影响 URL
- **复杂布局：** 通过并行路由/拦截路由实现模态框等高级 UI

### 3.3 组件分类组织

```
frontend/src/components/
├── ui/             # ShadCN UI 基础组件 (Button, Card, Dialog...)
├── common/         # 通用组件 (Header, Footer, ThemeToggle...)
├── layouts/        # 页面级布局组件 (WriterPage, DashboardLayout...)
├── dashboard/      # 仪表盘业务组件
├── analysis/       # 分析相关业务组件
├── marketing/      # 营销页面组件
└── seo/            # SEO 相关组件
```

**组件设计原则：**

- **原子化构建：** 避免创建巨大的单一组件，拆分为职责单一的小组件
- **组合模式：** 优先使用 `children` 或 Slot 模式组合组件
- **单一职责：** 当组件逻辑复杂时，立即拆分为子组件或 Hooks

### 3.4 工具函数组织 (`src/utils/`)

**按功能域分类，客户端/服务器分离：**

```
src/utils/
├── auth/           # 认证功能域
│   ├── client.ts   # 客户端专用 ("use client")
│   ├── server.ts   # 服务器专用 ("use server" + "server-only")
│   └── index.ts    # 统一导出
├── api/            # API 调用封装
├── billing/        # 计费逻辑
├── dashboard/      # 仪表盘工具
├── analysis/       # 分析工具
└── common/         # 通用工具
```

**文件命名约定：**

- `client.ts` - 客户端专用，标记 `"use client"`
- `server.ts` - 服务器专用，标记 `"use server"` + `import "server-only"`
- `common.ts` / `index.ts` - 客户端/服务器共享

**导入规范：**

- ✅ 优先：`import { functionName } from "@/utils/auth"`
- ❌ 避免：`import { functionName } from "@/utils/auth/client"`

### 3.5 核心库函数 (`src/lib/`)

**仅用于核心基础设施：**

- `lib/constants.ts` - 全局常量
- `lib/seo.ts` - SEO 工具
- 其他核心框架函数

**与 `utils/` 的分工：**

- `lib/` - 框架基础设施
- `utils/` - 业务功能域工具

### 3.6 类型定义 (`src/types/`)

```
src/types/
├── auth/           # 认证相关类型
├── common/         # 通用类型
├── database/       # 数据库模型类型
├── users/          # 用户类型
└── ai/             # AI 相关类型
```

### 3.8 代码风格与TypeScript

- **TypeScript 强制：** 始终使用 TypeScript，并启用严格模式 (`strict: true`)。明确定义类型，**严禁使用 `any`**，优先使用 `unknown` 或更具体的类型。
- **组件类型：** 优先使用 React 19 函数式组件、Hooks 和 Next.js 16 服务器组件。避免使用 `React.FC`。
- **命名约定：**
  - 组件、类、类型 (Type)、接口 (Interface)：`PascalCase` (例如 `UserCard`, `IUserData`)。
  - 变量、函数、Hooks：`camelCase` (例如 `userName`, `fetchPosts`, `useActionState`, `useOptimistic`)。
  - 常量：`SCREAMING_SNAKE_CASE` (例如 `MAX_RETRIES`)。
  - 描述性名称：使用具有描述性的名称，避免无意义的缩写。
- **Props 定义：** 通过接口 (`interface`) 或类型别名 (`type`) 明确定义 props 类型，并在函数签名中进行类型化。明确包含 `children`（如果组件接收子元素）。
- **Ref 处理 (React 19)：** 在函数组件中，将 `ref` 作为常规 prop 进行接收和处理，**避免使用 `forwardRef`**。
- **函数风格：** 优先使用箭头函数 (`=>`)，特别是在回调函数和短函数体场景。
- **括号风格：** 采用 K&R 风格 (左括号不换行)。
- **缩进风格：** 强制使用 2 个空格进行缩进，保持全局一致性。
- **工具链：** 强制使用 ESLint 和 Prettier 进行代码风格和质量检查，并在提交前自动格式化。

### 3.9 注释与代码组织

- **函数注释：** 每个函数都必须有明确的 JSDoc 风格注释，说明其功能、参数和返回值。
- **逻辑注释：** 复杂或非直观的逻辑部分需要添加适当的行内注释，解释代码意图和实现方式。
- **分组注释：** 不同功能或逻辑块的代码应使用注释进行适当分组和分隔。
- **结构清晰：** 代码文件的组织结构应该清晰，便于快速理解和维护。
- **封装原则：** 避免使用全局变量。尽量将数据和操作封装在函数或组件内部，遵循单一职责原则。
- **简洁性：** 循环和条件语句保持逻辑简洁，避免嵌套过深（建议不超过三层）。
- **单一职责原则与拆分：** 当组件的逻辑变得复杂或功能过多时，应立即将其拆分为更小、职责单一的子组件或Hooks，以增强可读性和复用性。

### 3.10 导入规范

- **导入顺序：**
  1.  Node.js 内置模块 (例如 `path`, `fs`)。
  2.  第三方库 (例如 `react`, `next`, `lodash`)。
  3.  `@/` 绝对路径导入。
  4.  `../` 相对路径导入 (从上级目录)。
  5.  `./` 相对路径导入 (当前目录或子目录)。
  6.  样式文件。
- **路径格式：**
  - **当前目录及子目录：** 只能使用 `./文件名` 或 `./子目录/文件名` 的相对导入。
  - **同一层级或下级目录：** 统一使用 `./` 开头的相对路径，不允许出现 `../`。
  - **层数不高的上级目录：** 统一使用 `../` 开头的相对路径，**避免出现 `../../../` 这类超过两层以上的相对路径**。
  - **跨目录/公共模块：** 统一使用 `@/路径/路径` 绝对路径导入，用于公共模块、全局工具、核心组件等。
- **导入格式：** 优先使用命名导入 `import { Component } from "library"`，避免使用默认导入 `import Component from "library"`，以利于 Tree Shaking 和代码一致性。
- **禁止通配符导入：** 严禁使用 `import * as Library from "library"`，除非特殊场景（如导入大型库的所有内容）。
- **await import：** 尽量避免使用动态导入 (`await import(...)`)，除非用于代码分割或按需加载脚本。

### 3.11 客户端优先架构

**当前架构特点：** 项目采用客户端优先的设计，通过 Eden Treaty 进行 API 通信。

- **客户端组件为主：** 页面主要由客户端组件组成，通过 Eden Treaty 调用后端 API
- **最小化服务器逻辑：** 避免在服务器组件中复杂处理，保持页面简洁
- **元数据管理：** 使用 `generateMetadata` 在 `layout.tsx` 或 `page.tsx` 中进行 SEO 配置
- **客户端状态管理：** 使用 Zustand 或 React Hooks 管理应用状态
- **数据流：** 用户交互 → 客户端组件 → Eden Treaty API 调用 → 后端处理 → 响应更新 UI

### 3.12 客户端组件 (Client Components)

- **明确标记：** 必须在文件顶部明确标记 `"use client"`。
- **职责：** 处理用户交互、状态管理和浏览器 API 等客户端逻辑。
- **导航：** 使用 `next/navigation` 提供的 `useRouter`、`usePathname` 等 Hooks，**严禁使用 `next/router`**。
- **数据交互：** 通过 Eden Treaty 客户端调用后端 API（详见 3.3）。
- **表单处理：** 使用 React Hooks 和 Eden Treaty 处理表单提交，管理加载和错误状态。
- **状态管理：** 可使用 Zustand 或 React Context 管理复杂状态。
- **性能优化：** 仅在必要时使用客户端组件，避免过度，最小化客户端包体积。

### 3.13 中间件与 Edge Runtime

- **中间件：** 使用 `middleware.ts` 进行路由拦截、认证、重定向、重写和国际化处理。
- **Edge Runtime：** 优先选择 Edge Runtime (`export const runtime = 'edge'`) 以获得更快的启动时间和更低的延迟，适用于轻量级、I/O 密集型任务。
- **处理：** 在中间件中高效处理 cookies、headers 和动态重写。
- **注意：** 留意 Edge Runtime 的约束，避免使用 Node.js 特有的 API。

### 3.14 样式与资产

- **主要样式方案：** **优先且主要使用 Tailwind CSS 工具类** 进行一致性样式设计。
- **自定义 CSS：** 仅在特殊、复杂或 Tailwind 无法直接实现的场景下，才使用自定义 CSS（例如 CSS Modules）。
- **类组织：** 逻辑地组织 Tailwind 类（例如：布局、间距、颜色、排版），遵循原子化设计原则。
- **响应式与状态变体：** 在标记中广泛使用响应式 (`sm:`, `md:`, `lg:`) 和状态变体 (`hover:`, `focus:`, `dark:`)。
- **指针交互反馈：** **所有交互元素（如按钮、链接、可点击的卡片/图标）必须显式设置 `cursor-pointer`**，确保鼠标悬停时指针变为手型，提供清晰的视觉反馈。
- **统一设计语言：** **强烈依赖 Tailwind 类**，而非内联样式或独立的外部 CSS 文件，以维护统一的设计语言和可维护性。
- **图片优化：** 统一使用内置的 `<Image />` 组件进行图片优化、懒加载和响应式处理。
- **字体优化：** 使用 `@next/font` 或 React 19 新的字体 API 进行字体优化，自动处理字体加载和性能。
- **ShadCN UI：**
  - 组件放置在 `@/components/ui/` 目录下。
  - 其样式完全依赖 Tailwind CSS，确保正确配置并清除未使用的 CSS。
  - 使用 `npx shadcn@latest add <component>` 命令添加组件。

### 3.16 UI/UX 与 ShadCN UI 风格推荐 (核心)

- **ShadCN UI 体系：** 严格遵循 `shadcn/ui` 组件体系进行构建。所有新功能界面都应优先复用或组合 `shadcn/ui` 提供的基础组件（如 `Card`, `Button`, `Switch`, `Progress` 等），**避免从零开始造轮子**，以确保整个应用在视觉风格、交互行为和代码结构上保持高度一致性和可维护性。
- **原子化构建与组合 (Composition)：**
  - **不要创建巨大的单一组件**。例如，不要创建一个包含所有逻辑的 `UserDashboard`。
  - **应当创建** `UserProfile`, `UserSettings`, `UserStats` 等独立的小组件，然后在页面中**组合**它们。这能极大降低耦合度。
- **卡片式布局与视觉一体性：**
  - 统一使用卡片式布局作为核心内容承载。所有独立的功能区块都必须使用 `Card` 组件包裹，并统一应用相似的样式。
  - **卡片一体性：** 在 `Card` 组件内部，尽量使用**统一的背景色调**。除非有必要的分割需求，否则**避免在卡片内部使用过多差异化的背景色块**切割视觉，以防止破坏卡片的整体感和一体性。
- **语义化色彩与按钮对比度：**
  - 建立语义化的色彩应用规范（蓝/绿/红/品牌色）。
  - **按钮对比度与可见性：** 除非有特殊的无障碍设计要求或特定风格（如 `variant="ghost"`），否则**必须保证按钮颜色与背景色有鲜明的对比**。**严禁**按钮颜色与所在的卡片或页面背景色融合（Blend in），确保按钮作为交互入口清晰可见。
- **图标规范：** 规范化图标的使用，确保图标与文本配对。应用内的所有图标必须来源于 `lucide-react` 库。图标不应单独作为功能入口，而是作为文本标签的视觉辅助，放置在文本左侧，并使用 `flex` 和 `items-center` 确保对齐，例如，`<Gauge className="..."/> 评分模式`。
- **间距与布局：** 采用原子化的间距和布局原则。组件内部元素的间距应遵循 `tailwindcss` 的间距尺度（如 `space-y-4`, `gap-2`），形成有韵律的垂直和水平间距。对于多列布局，应使用 `grid` 系统（如 `md:grid-cols-3`），以实现清晰且具备响应式能力的布局结构。
- **组件内部状态：** 优先封装组件内部状态，谨慎处理跨组件状态。组件应优先管理自身的状态（如 `WriterAnalysisModes` 中的 `isModesExpanded`）。对于必须在父子组件间传递的状态和方法（如 `articleText` 和 `setArticleText`），props 命名应清晰明了。当状态传递超过两层时，应考虑使用 React Context 或 Zustand 等轻量级状态管理方案，以避免过深的属性钻取（Prop Drilling）。
- **即时反馈：** 为所有交互行为提供即时、明确的反馈。用户的任何操作都应获得视觉响应，这包括：按钮的 `disabled` 禁用状态，输入框的 `focus` 状态边框高亮，使用 `HoverCard` 为复杂选项提供非侵入式的解释说明，以及在执行异步操作时（如校验 Token）提供明确的加载中提示。
- **指针状态 (Cursor States)：** **强制要求**所有可交互元素（`Button`, `Link`, `Switch`, `Select` 以及自定义的可点击 `div`）在 `hover` 状态下必须表现出正确的鼠标指针样式（通常是 `cursor-pointer`），而在禁用状态下必须表现为 `cursor-not-allowed`。禁止出现用户可点击但鼠标指针仍为默认箭头的情况。
- **信息层级结构：** 固化信息层级结构，统一卡片内容组织。在 `Card` 组件内部，必须严格遵循 `CardHeader` > `CardTitle` + `CardDescription`，以及 `CardContent` 的内容组织范式，这确保了用户在浏览不同功能卡片时，能以相同的心理模型快速定位标题、说明和主体内容。
- **可访问性 (A11y)：** 将可访问性（A11y）作为组件开发的基本要求。确保所有交互元素（`Button`, `Link`, `Switch`, `input`）都能通过键盘完全访问和操作。对于 `HoverCard` 等组件，要确保其触发和内容对屏幕阅读器友好。在设计点击区域时，要保证其尺寸足够大，便于移动端用户和特殊需求用户操作。
- **文本内容：** 除内容外，组件硬编码的文本应尽量避免使用 emoji 表情，以保持专业性和跨平台一致性。
- **文档元数据 (React 19)：** 利用 React 19 原生支持的 `<head>` 管理方式，统一管理 `title`、`link`、`meta` 标签，改善 SEO 和页面元数据控制。
- **样式表管理：** 控制加载顺序，确保关键样式优先加载，并利用构建工具自动去重。
- **脚本加载：** 使用 `script async` 后台加载非关键脚本，利用构建工具自动去重，确保关键资源优先加载。

### 3.17 性能优化

- **渲染优化：** 使用流式传输 (Streaming) 和 Suspense 加快初始渲染时间。
- **代码分割：** 在客户端组件中动态导入大型依赖 (`React.lazy` 和 `next/dynamic`)，减少初始加载包体积。
- **重渲染优化：** 在客户端组件中，谨慎使用 `React.useMemo` 和 `React.useCallback` 避免不必要的重渲染。
- **数据缓存：** 在 Eden Treaty 客户端中合理利用请求缓存，避免重复 API 调用。
- **客户端包体积：** 避免阻塞主线程，利用代码分割或将逻辑迁移到服务器组件。
- **图像/字体优化：** 使用 Next.js 内置的 `<Image />` 和 `@next/font` 进行优化。

### 3.18 工具函数组织架构 (`@/utils/`)

- **功能域优先原则：** 所有工具函数按业务功能域组织在 `@/utils/` 目录下，而非按运行环境分离。
- **标准目录结构：**
  ```
  @/utils/
  ├── auth/           # 认证功能域
  │   ├── client.ts   # 客户端专用 (use client)
  │   ├── server.ts   # 服务器专用 (use server + server-only)
  │   ├── common.ts   # 共享工具函数
  │   └── index.ts    # 统一导出
  ├── common/         # 通用功能域
  │   ├── mail.ts     # 邮件相关 (use server + server-only)
  │   └── index.ts
  └── afdian/         # 第三方服务集成
      └── sponsors.ts
  ```
- **文件命名约定：**
  - `client.ts` - 客户端专用函数，必须标记 `"use client"`
  - `server.ts` - 服务器专用函数，必须标记 `"use server"` 和 `import "server-only"`
  - `common.ts` - 客户端/服务器共享的安全函数
  - `index.ts` - 功能域的统一导出入口
- **导入规范：**
  - 优先从功能域统一导入：`import { functionName } from "@/utils/auth"`
  - 避免直接导入具体文件：`import { functionName } from "@/utils/auth/client"`
- **与 `@/lib/` 的分工：**
  - `@/utils/` - 业务功能域的工具函数
  - `@/lib/` - 框架基础设施（数据库、配置、常量等）

### 3.19 SEO

- **元数据管理：** 统一使用 `generateMetadata` 函数在 `layout.tsx` 或 `page.tsx` 中进行 SEO 元数据管理，包括 `title`、`description`、`og:image` 等。
- **React 19 Head API：** 结合 React 19 的新特性，更灵活地管理 `<head>` 中的 `link` 和 `meta` 标签。
- **SSR/SSG 优势：** 充分利用 Next.js 的 SSR/SSG 能力，确保搜索引擎能抓取到完整的页面内容。
- **语义化 HTML：** 使用语义化 HTML 结构，提高内容可理解性。

### 3.20 部署与开发设置

- **部署平台：** 优先考虑 Vercel 进行部署，或自托管 (Node/Docker)。
- **测试：** 彻底测试 SSR 和静态输出，确保在生产环境下的表现一致。
- **环境变量：** 区分客户端 (`NEXT_PUBLIC_`) 和服务器端环境变量，绝不在客户端代码中暴露私有值。
- **静态资产：** 所有静态资源放在 `public/` 目录。
- **工具：** 强制使用 TypeScript、ESLint、Prettier。
- **Monorepo：** 对于大型项目，考虑使用 Pnpm workspaces 或 Turborepo 进行 Monorepo 管理。

### 3.21 测试与Linting

- **Linting：** 使用 `next lint` (ESLint) 并紧密集成 Prettier，确保代码质量和风格一致性。
- **测试框架：** 优先选择 Jest 结合 React Testing Library 进行单元和集成测试，或 Cypress 进行端到端测试。
- **文件位置：** 测试文件应靠近相关组件或模块，遵循 `*.test.tsx` 或 `*.spec.tsx` 命名约定。
- **覆盖率：** 争取达到高代码覆盖率，特别是核心业务逻辑。

### 3.22 最佳实践 (Dos & Don'ts)

- **Do：**
  - 在 `app` 目录组织路由和组件，遵循共置原则。
  - 使用**首屏必须 + 交互驱动**的混合数据流模式（详见 3.1）。
  - Server Component 中 fetch 首屏必须数据，通过 Provider 模式初始化 Zustand store。
  - 交互驱动的数据更新通过 Eden Treaty 客户端进行。
  - **使用组合模式（Composition）来构建页面，组件职责单一且可复用。**
  - 使用 `next/link` 进行内部路由和预取。
  - 为首屏数据建立 Provider 模式，避免客户端 useEffect 首屏请求。
  - 仔细分离服务器和客户端逻辑，并使用 `server-only`/`client-only` 包进行强制检查。
  - 按功能域组织工具函数到 `@/utils/` 目录，通过明确的文件命名区分客户端/服务器专用函数。
  - 广泛使用 Tailwind 工具类和 ShadCN UI 组件。
  - **确保所有交互元素（按钮、链接等）在悬停时显示正确的手型指针 (`cursor-pointer`)。**
  - **保持卡片内部背景统一，确保按钮与背景色有足够对比度，不产生视觉融合。**
  - 最小化依赖，并保持依赖更新。
  - 使用 TypeScript 严格模式和高级特性。
  - 在服务器 Actions 内部使用 `React.use` Hook 读取 Promise 或 Context。
  - 为所有用户交互提供即时、明确的反馈。

- **Don't：**
  - 混用 `pages` 和 `app` 目录进行路由。
  - **严禁生成“上帝组件”：即一个组件包含几百行代码并处理多种业务逻辑。**
  - **在客户端组件中直接使用 `fetch` 进行数据获取；所有数据交互都应通过 Eden Treaty 客户端进行。**
  - 混用不同的数据获取方式，保持数据流清晰单一。
  - 在客户端代码中暴露敏感环境变量。
  - 将客户端专属模块导入服务器组件。
  - 在 App Router 项目中使用 `next/router`。
  - 滥用自定义 CSS 或内联样式，除非绝对必要且无 Tailwind 替代方案。
  - 混用过多状态管理模式，保持简单。
  - 过度使用客户端组件，最小化客户端包体积。
  - 硬编码环境变量或敏感信息。
  - 在组件硬编码文本中滥用 Emoji 表情。

### Git 提交规范

所有提交必须遵循以下格式：

```
<type>(<scope>): <description>

[可选的详细描述]
```

#### 类型 (Type)

- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更改
- `style`: 代码格式化（不影响代码运行的变动）
- `refactor`: 重构（既不是新增功能，也不是修改bug的代码变动）
- `perf`: 性能优化
- `test`: 增加测试
- `chore`: 构建过程或辅助工具的变动

#### 范围 (Scope)

范围指明本次提交影响的范围，例如：

- `auth`: 认证相关
- `db`: 数据库相关
- `ui`: 用户界面
- `api`: API接口
- `deps`: 依赖项

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->
