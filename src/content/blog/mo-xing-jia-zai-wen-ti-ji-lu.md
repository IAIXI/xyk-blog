---
title: '模型加载问题记录'
pubDate: '2025-08-08'
description: ''
tags: ["未分类"]
categories: []
---

\[{"source":{"position":0,"lines":\["

-   Blender 里显示正常（左：渲染图，右：线框图）
    

![](\"/upload/image-BMbW.png\")

-   我的模型展示页面中加载该模型后如下图所示
    

![](\"/upload/image-AlFS.png\")

初步分析是模型的某些零件坐标和大小加载时出问题了

"\]},"target":{"position":0,"lines":\["

-   Blender 里显示正常（左：渲染图，右：线框图）
    

![](\"/upload/image-BMbW.png\")

### 问题表象

-   我的模型展示页面中加载该模型后如下图所示
    

![](\"/upload/image-AlFS.png\")

-   初步分析是模型的某些零件坐标和大小加载时出问题了
    

.....

OK已解决，nice！

![](\"/upload/image-KKxn.png\")

## 原因分析：

#### 1\. **变换矩阵问题**

**错误做法**：只复制位置、旋转、缩放属性

```typescript
//只单独复制变换属性","wireframe.position.copy(child.position);","wireframe.rotation.copy(child.rotation);","wireframe.scale.copy(child.scale);
```

**问题**：这种方式忽略了父级对象的变换影响，导致位置不准确。

**正确做法**：使用完整的变换矩阵

```typescript
// 复制完整的变换矩阵","wireframe.matrix.copy(child.matrix);","wireframe.matrixWorld.copy(child.matrixWorld);","wireframe.matrixAutoUpdate = false; // 禁用自动更新
```

#### 2\. **层级关系丢失**

**错误做法：**将所有线框对象直接添加到根容器中

```typescript
// 错误：丢失层级关系","this.modelContainer.add(wireframe);
```

**正确做法**：保持原始层级结构

```typescript
// 正确：保持层级关系","if (child.parent) {","    child.parent.add(wireframe);","} else {","    this.modelContainer.add(wireframe);","}
```

"\]},"type":"CHANGE"}\]