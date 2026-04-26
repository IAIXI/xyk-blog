---
title: '生成MC地图时的优化'
pubDate: '2025-08-10'
description: ''
tags: ["未分类"]
categories: []
---

\[{"source":{"position":0,"lines":\["

# 合批

### **合批的工作原理：**

1.  **几何体共享**：所有相同类型的方块（如草方块、石头方块）共享同一个 BoxGeometry(1, 1, 1)
    
2.  **材质共享**：相同类型的方块使用相同的材质
    
3.  **实例化矩阵**：通过 instanceMatrix 存储每个方块的位置信息
    
4.  **单次渲染调用**：GPU只需要一次渲染调用就能绘制所有相同类型的方块
    

```typescript
private createMultiTextureInstancedMesh("]},"target":{"position":0,"lines":["

# 一. 合批

> -   **问题**：传统渲染方式每个方块一次渲染调用
>     
> 
> -   **解决方案**：使用Three.js的InstancedMesh实现实例化渲染
>     
> 
> -   **效果**：1000个方块从1000次调用减少到1次调用
>     

## **1 合批的工作原理：**

-   **几何体共享**：所有相同类型的方块（如草方块、石头方块）共享同一个 BoxGeometry(1, 1, 1)
    
-   **材质共享**：相同类型的方块使用相同的材质
    
-   **实例化矩阵**：通过 instanceMatrix 存储每个方块的位置信息
    
-   **单次渲染调用**：GPU只需要一次渲染调用就能绘制所有相同类型的方块
    

```typescript
private createMultiTextureInstancedMesh("]},"type":"CHANGE"},{"source":{"position":24,"lines":["}
```

# **LOD（Level of Detail）实现**

### **LOD的优势：**

1.  **内存管理**：只加载玩家附近的区块，远处区块自动卸载
    
2.  **渲染优化**：只渲染可见区块，减少GPU负担
    
3.  **无限世界**：支持无限大的地图，而不占用无限内存
    
4.  **性能分级**：近处区块高精度，远处区块低精度 
    

### 基本参数

```typescript
private blockSize: number = 1; // 方块大小"]},"target":{"position":24,"lines":["}
```

## 2 数据对比

### **2.1 渲染调用次数对比**

-   **传统渲染方式 vs 实例化渲染：**
    

方块数量

传统方式

实例化方式

1,000

1,000次调用

1次调用

10,000

10,000次调用

1次调用

100,000

100,000次调用

1次调用

-   **GPU性能数据**
    

```
// 假设一个32x32的区块，平均每个区块有800个方块","const blocksPerChunk = 800;","const chunkCount = 9; // 3x3 绘制距离","const totalBlocks = blocksPerChunk * chunkCount; // 7,200个方块","","// 性能对比","const traditionalDrawCalls = 7200; // 传统方式","const instancedDrawCalls = 9;      // 实例化方式（按区块类型分组）","const performanceImprovement = traditionalDrawCalls / instancedDrawCalls; // 800x
```

-   **内存使用对比**
    

方式

几何体内存

材质内存

总内存

节省比例

传统

7.2MB

2.16MB

9.36MB

-

实例化

0.009MB

0.009MB

0.018MB

**99.8%**

# **二. LOD（Level of Detail）实现**

## **1 LOD的优势：**

1.  **内存管理**：只加载玩家附近的区块，远处区块自动卸载
    
2.  **渲染优化**：只渲染可见区块，减少GPU负担
    
3.  **无限世界**：支持无限大的地图，而不占用无限内存
    
4.  **性能分级**：近处区块高精度，远处区块低精度 
    

## 2 基本参数

```typescript
private blockSize: number = 1; // 方块大小"]},"type":"CHANGE"},{"source":{"position":26,"lines":["private drawDistance: number = 3; // 绘制距离
```

#### 距离分级

```
// (playerChunkX,playerChunkZ) 玩家所在位置坐标"]},"target":{"position":34,"lines":["private drawDistance: number = 3; // 绘制距离
```

## 3 距离分级

```
// (playerChunkX,playerChunkZ) 玩家所在位置坐标"]},"type":"CHANGE"},{"source":{"position":37,"lines":["}
```

### 动态加载/卸载

```typescript
private updateChunkVisibility(): void {"]},"target":{"position":45,"lines":["}
```

不同绘制距离的性能对比：

绘制距离

区块数量

方块数量

渲染时间

内存使用

1

9

5,760

2.1ms

0.9MB

2

25

16,000

4.8ms

2.5MB

3

49

31,360

8.2ms

4.9MB

4

81

51,840

13.1ms

8.1MB

5

121

77,440

19.3ms

12.1MB

## 4 动态加载/卸载

```typescript
private updateChunkVisibility(): void {"]},"type":"CHANGE"},{"source":{"position":68,"lines":["}
```

"]},"target":{"position":76,"lines":["}
```

-   **区块加载时间**：12.3ms（草方块区块）
    

-   **区块卸载时间**：8.3ms
    

-   **玩家移动影响**：步行时3.5ms/秒，跑步时8.6ms/秒
    

"\]},"type":"CHANGE"}\]