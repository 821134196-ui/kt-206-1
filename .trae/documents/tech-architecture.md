## 1. 架构设计

```mermaid
graph TB
    subgraph "前端展示层"
        UI["React UI 组件"]
        Canvas["SVG/Canvas 拓扑渲染"]
        Animate["动画系统"]
    end
    subgraph "状态管理层"
        Store["Zustand 全局状态"]
        FSM["操作状态机"]
    end
    subgraph "核心引擎层"
        GraphModel["Git 图数据模型"]
        SimEngine["操作模拟引擎"]
        ConflictEngine["冲突检测引擎"]
    end
    subgraph "数据层"
        Templates["策略模板库"]
        QuizDB["测验题库"]
        ExportUtil["导出工具"]
    end
    
    UI --> Store
    Canvas --> Store
    Animate --> Store
    Store --> FSM
    FSM --> SimEngine
    SimEngine --> GraphModel
    SimEngine --> ConflictEngine
    GraphModel --> Templates
    Store --> QuizDB
    Store --> ExportUtil
```

## 2. 技术说明
- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 初始化工具：vite-init（react-ts 模板）
- 状态管理：Zustand
- 拓扑渲染：SVG（D3.js 辅助布局计算）
- 动画：CSS Transitions + requestAnimationFrame
- 导出 PNG：html2canvas
- 后端：无（纯前端）

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 模拟器主页（分支画布 + 操作工具栏 + 时间轴） |
| /templates | 策略模板对比与选择 |
| /conflict | 冲突演示页面 |
| /quiz | 测验页面 |

## 4. 数据模型

### 4.1 Git 图数据模型

```mermaid
erDiagram
    GitGraph ||--o{ Commit : contains
    GitGraph ||--o{ Branch : contains
    GitGraph ||--o{ Tag : contains
    Commit ||--o{ Commit : parents
    Branch }o--|| Commit : points_to
    Tag }o--|| Commit : points_to

    GitGraph {
        string id
        string name
        array commits
        array branches
        array tags
        string HEAD
    }
    Commit {
        string id
        string hash
        string message
        string author
        number timestamp
        array parentIds
        string branchId
    }
    Branch {
        string id
        string name
        string type
        string targetCommitId
        boolean isActive
    }
    Tag {
        string id
        string name
        string targetCommitId
        number timestamp
    }
```

### 4.2 操作状态机

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Committing: commit()
    Idle --> Branching: branch()
    Idle --> Merging: merge()
    Idle --> Rebasing: rebase()
    Idle --> CherryPicking: cherryPick()
    Idle --> Tagging: tag()
    
    Committing --> Idle: success
    Branching --> Idle: success
    Tagging --> Idle: success
    
    Merging --> ConflictDetected: hasConflicts
    Merging --> Idle: success
    Rebasing --> ConflictDetected: hasConflicts
    Rebasing --> Idle: success
    CherryPicking --> ConflictDetected: hasConflicts
    CherryPicking --> Idle: success
    
    ConflictDetected --> Resolving: startResolve
    Resolving --> Idle: resolved
    Resolving --> Aborting: abort
    Aborting --> Idle: aborted
```

### 4.3 操作模拟引擎扩展点

新增一种分支策略的扩展流程：
1. 在 `src/engine/templates/` 下创建新策略文件，实现 `BranchStrategy` 接口
2. 接口定义：`{ id, name, description, initialGraph, rules, allowedOperations }`
3. 在策略注册表 `templateRegistry.ts` 中注册新策略
4. UI 自动从注册表获取策略列表，无需修改组件代码

## 5. 工程文件组织

```
src/
├── engine/                    # 核心引擎层
│   ├── model/                 # Git 图数据模型
│   │   ├── GitGraph.ts        # 图结构定义与操作
│   │   ├── Commit.ts          # 提交节点
│   │   ├── Branch.ts          # 分支定义
│   │   └── Tag.ts             # 标签定义
│   ├── simulator/             # 操作模拟引擎
│   │   ├── Simulator.ts       # 模拟器主控（状态机）
│   │   ├── operations/        # 各操作实现
│   │   │   ├── commit.ts
│   │   │   ├── branch.ts
│   │   │   ├── merge.ts
│   │   │   ├── rebase.ts
│   │   │   ├── cherryPick.ts
│   │   │   └── tag.ts
│   │   └── ConflictEngine.ts  # 冲突检测与解决
│   └── templates/             # 策略模板库
│       ├── types.ts           # BranchStrategy 接口
│       ├── templateRegistry.ts # 策略注册表
│       ├── gitFlow.ts
│       ├── githubFlow.ts
│       ├── gitlabFlow.ts
│       └── trunkBased.ts
├── renderer/                  # 拓扑渲染层
│   ├── TopologyRenderer.tsx   # SVG 拓扑渲染器
│   ├── LayoutEngine.ts        # 节点布局算法
│   ├── BranchLine.tsx         # 分支线渲染（贝塞尔曲线）
│   ├── CommitNode.tsx         # 提交节点渲染
│   └── AnimationController.ts # 动画控制器
├── store/                     # Zustand 状态管理
│   ├── useGraphStore.ts       # 图状态
│   ├── useSimulatorStore.ts   # 模拟器状态
│   └── useQuizStore.ts        # 测验状态
├── components/                # UI 组件
│   ├── Canvas/                # 画布组件
│   │   ├── BranchCanvas.tsx
│   │   ├── Timeline.tsx
│   │   └── OperationLog.tsx
│   ├── Toolbar/               # 工具栏
│   │   ├── OperationToolbar.tsx
│   │   └── StrategySelector.tsx
│   ├── Conflict/              # 冲突演示
│   │   ├── ConflictView.tsx
│   │   └── ConflictResolver.tsx
│   ├── Quiz/                  # 测验组件
│   │   ├── QuizCard.tsx
│   │   └── QuizFeedback.tsx
│   ├── Export/                # 导出组件
│   │   └── ExportPanel.tsx
│   └── Layout/                # 布局组件
│       ├── AppLayout.tsx
│       └── Sidebar.tsx
├── pages/                     # 页面
│   ├── SimulatorPage.tsx
│   ├── TemplatesPage.tsx
│   ├── ConflictPage.tsx
│   └── QuizPage.tsx
├── utils/                     # 工具函数
│   ├── hashGenerator.ts       # 模拟 Git hash
│   ├── exportJSON.ts          # JSON 导出
│   └── exportPNG.ts           # PNG 导出
├── App.tsx
└── main.tsx
```
