---
layout: ../../layouts/BlogPost.astro
title: 'Pascal Editor：一个用 React Three Fiber 构建的 3D 建筑编辑器'
pubDate: '2026-04-24'
description: '深度分析 Pascal Editor 开源项目的架构设计、核心概念和实现方案'
tags: ['Three.js', 'React', '3D', '开源项目', '架构分析']
---

## 项目概览

[Pascal Editor](https://github.com/pascalorg/editor) 是一个基于 Web 的 3D 建筑编辑器，用 React Three Fiber + WebGPU 构建。2025 年 10 月开源，至今已获得 14k+ Star，MIT 协议，TypeScript 编写。

一句话概括：**在浏览器里画建筑平面图，自动生成 3D 模型，还能分享。**

官网：[editor.pascal.app](https://editor.pascal.app)

---

## 仓库架构：Turborepo Monorepo

项目用 Turborepo 管理三个包，职责划分很清晰：

```
editor-v2/
├── apps/
│   └── editor/          # Next.js 应用（UI、工具、编辑器专属逻辑）
├── packages/
│   ├── core/            # Schema 定义、状态管理、系统
│   └── viewer/          # 3D 渲染组件
```

### 三层分离

| 包 | 职责 |
|---|---|
| **@pascal-app/core** | 节点 Schema、场景状态（Zustand）、几何生成系统、空间查询、事件总线 |
| **@pascal-app/viewer** | React Three Fiber 3D 渲染、默认相机/控制器、后处理 |
| **apps/editor** | UI 组件、工具栏、选择管理、编辑器专属功能 |

这个分层很讲究——**viewer 只管渲染，不管编辑**。Editor 在 viewer 基础上扩展交互工具。如果你只想展示 3D 建筑，单独用 `@pascal-app/viewer` 就够了。

技术栈：Next.js 16 + React 19 + Three.js 0.184 + R3F 9 + Zustand + TailwindCSS 4 + Bun

---

## 核心概念

### 1. Node——数据基元

所有 3D 场景元素都是 Node，继承自 `BaseNode`：

```typescript
BaseNode {
  id: string              // 自动生成，带类型前缀（如 "wall_abc123"）
  type: string            // 类型标识
  parentId: string | null // 父节点引用
  visible: boolean
  camera?: Camera         // 可选的相机位置
  metadata?: JSON         // 自定义元数据
}
```

**层级结构**：

```
Site
└── Building
    └── Level
        ├── Wall → Item (门、窗)
        ├── Slab
        ├── Ceiling → Item (灯具)
        ├── Roof
        ├── Zone
        ├── Scan (3D 扫描参考)
        └── Guide (2D 参考图)
```

关键设计：**Node 存储是扁平字典**（`Record<id, Node>`），不是嵌套树。父子关系通过 `parentId` 和 `children` 数组维护。这避免了深层嵌套的更新问题。

### 2. 状态管理——三层 Store

每个包有自己的 Zustand Store：

| Store | 包 | 职责 |
|-------|-----|------|
| `useScene` | core | 场景数据：nodes、root IDs、脏节点、CRUD。持久化到 IndexedDB，Zundo 实现 undo/redo（50 步） |
| `useViewer` | viewer | 查看状态：当前选择、楼层显示模式（叠加/展开/单独）、相机模式 |
| `useEditor` | editor | 编辑状态：活动工具、结构层可见性、面板状态 |

**访问模式**很干净：

```typescript
// React 组件内：订阅状态变化
const nodes = useScene((state) => state.nodes)
const activeTool = useEditor((state) => state.tool)

// React 外（回调、系统）：直接获取快照
const node = useScene.getState().nodes[id]
```

### 3. Scene Registry——ID → 3D 对象映射

```typescript
sceneRegistry = {
  nodes: Map<id, Object3D>,    // ID → Three.js 对象
  byType: {
    wall: Set<id>,
    item: Set<id>,
    zone: Set<id>,
  }
}
```

渲染器通过 `useRegistry` hook 注册：

```tsx
const ref = useRef<Mesh>(null!)
useRegistry(node.id, 'wall', ref)
```

这样系统可以直接访问 3D 对象，不用遍历场景图。**O(1) 查找，很高效。**

### 4. Node Renderer——渲染器派发

```
SceneRenderer
└── NodeRenderer（按 type 分发）
    ├── BuildingRenderer
    ├── LevelRenderer
    ├── WallRenderer
    ├── SlabRenderer
    ├── ZoneRenderer
    └── ItemRenderer
```

渲染器模式：
1. 创建占位 mesh/group
2. 注册到 Scene Registry
3. **System 负责更新几何体**

```tsx
const WallRenderer = ({ node }) => {
  const ref = useRef<Mesh>(null!)
  useRegistry(node.id, 'wall', ref)

  return (
    <mesh ref={ref}>
      <boxGeometry args={[0, 0, 0]} />  {/* 被 WallSystem 替换 */}
      <meshStandardMaterial />
      {node.children.map(id => <NodeRenderer key={id} nodeId={id} />)}
    </mesh>
  )
}
```

### 5. System——渲染循环中的几何生成

System 是在 `useFrame` 中运行的 React 组件，只处理**脏节点**：

| System | 职责 |
|--------|------|
| `WallSystem` | 生成墙体几何，含斜接和 CSG 开孔（门/窗） |
| `SlabSystem` | 从多边形生成地板 |
| `CeilingSystem` | 天花板几何 |
| `RoofSystem` | 屋顶几何 |
| `ItemSystem` | 在墙面/天花板/地板上定位门窗等 |

```typescript
useFrame(() => {
  for (const id of dirtyNodes) {
    const obj = sceneRegistry.nodes.get(id)
    const node = useScene.getState().nodes[id]
    updateGeometry(obj, node)
    dirtyNodes.delete(id)
  }
})
```

**脏节点机制**是性能关键——不是每帧重算所有几何，只更新有变化的。

### 6. Event Bus——组件间通信

用 [mitt](https://github.com/developit/mitt) 实现的类型安全事件总线：

```typescript
emitter.on('wall:click', (event) => { ... })
emitter.on('item:enter', (event) => { ... })
emitter.on('grid:click', (event) => { ... })

// 事件载荷
NodeEvent {
  node: AnyNode
  position: [x, y, z]
  localPosition: [x, y, z]
  normal?: [x, y, z]
  stopPropagation: () => void
}
```

### 7. Spatial Grid Manager——空间碰撞与放置验证

```typescript
spatialGridManager.canPlaceOnFloor(levelId, position, dimensions, rotation)
spatialGridManager.canPlaceOnWall(wallId, t, height, dimensions)
spatialGridManager.getSlabElevationAt(levelId, x, z)
```

用于门窗等物品的放置验证。

---

## 架构亮点总结

### 🎯 数据驱动 + 关注点分离

Core 只管数据，Viewer 只管渲染，Editor 只管交互。三层互不耦合，单独用 Viewer 做展示完全可行。

### ⚡ 脏节点 + 增量更新

不是每帧全量重算，而是只更新变化的节点。配合 Registry 的 O(1) 查找，性能很好。

### 📦 扁平数据 + 引用关系

Node 用扁平字典存储，通过 `parentId`/`children` 维护层级。避免了深度嵌套的不可变更新问题，Zustand 的 immutable update 更简洁。

### 🔄 Undo/Redo 内建

Zundo 中间件提供 50 步历史，IndexedDB 持久化，刷新不丢数据。

### 🧩 可扩展的 Schema

Node 基于 Zod Schema 定义，类型安全，新增节点类型只需扩展 Schema + 写对应 Renderer 和 System。

---

## 对 Web3D 开发的启示

1. **数据与渲染分离**：这是做复杂 3D 编辑器的正确姿势。数据层纯逻辑，渲染层纯视觉，中间通过 Registry 桥接。

2. **System 模式值得学习**：把几何生成逻辑从组件里抽出来，放在 useFrame 的 System 里统一处理，比每个组件自己算更高效、更好维护。

3. **事件总线解耦**：3D 场景中点击、悬停等事件需要跨组件通信，Event Bus 比 prop drilling 或 Context 更灵活。

4. **Zustand + 持久化**：比 Redux 轻量，中间件生态够用（persist、zundo），适合这种「本地优先」的编辑器应用。

5. **Monorepo 三包分离**：core 和 viewer 可以独立发布到 npm，别人可以直接用你的 3D 场景查看能力，这很利于生态建设。

---

## 不足与思考

- **WebGPU 兼容性**：目前 WebGPU 浏览器支持还不够广泛，可能需要 WebGL fallback
- **大体量场景**：14k star 说明关注度高，但建筑场景节点量大时的性能瓶颈没看到特殊优化（如 LOD、实例化）
- **协作功能**：目前是单机编辑，没有实时协作能力（CRDT/OT）
- **导出格式**：建筑行业常用 IFC 格式，目前不清楚是否支持

---

## 总结

Pascal Editor 是目前开源社区里**架构最清晰的 Web 3D 编辑器项目之一**。数据驱动 + 脏节点 + 三层分离的设计，对任何想做 Web 3D 编辑器的人都有参考价值。

如果你在做 Three.js / R3F 的编辑器类项目，这个仓库值得精读。特别是：
- `packages/core/src/store/use-scene.ts` — 状态管理
- `packages/core/src/hooks/scene-registry/` — 对象注册表
- `packages/core/src/systems/` — 几何生成系统
- `packages/viewer/src/components/renderers/` — 渲染器

14k Star 不是白来的，代码质量在线。🪐
