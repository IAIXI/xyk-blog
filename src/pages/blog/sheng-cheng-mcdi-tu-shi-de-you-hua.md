---
layout: ../../layouts/BlogPost.astro
title: '生成MC地图时的优化'
pubDate: '2025-08-10'
description: ''
tags: ["Three.js", "性能优化", "实例化", "地图生成"]
---

# 合批

### **合批的工作原理：**

1.  **几何体共享**：所有相同类型的方块（如草方块、石头方块）共享同一个 BoxGeometry(1, 1, 1)

2.  **材质共享**：相同类型的方块使用相同的材质

3.  **实例化矩阵**：通过 instanceMatrix 存储每个方块的位置信息

4.  **单次渲染调用**：GPU只需要一次渲染调用就能绘制所有相同类型的方块


```typescript
private createMultiTextureInstancedMesh(
    positions: THREE.Vector3[],
    materials: THREE.Material[],
    blockType: BlockType
): THREE.InstancedMesh {
    // 使用 BoxGeometry 和材质数组，Three.js 会自动处理多材质
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const mesh = new THREE.InstancedMesh(geometry, materials, positions.length);

    mesh.name = `${blockType}_Multi_${positions.length}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // 设置实例位置
    const matrix = new THREE.Matrix4();
    positions.forEach((pos, index) => {
        matrix.setPosition(pos);
        mesh.setMatrixAt(index, matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();

    return mesh;
}
```

# **LOD（Level of Detail）实现**

### **LOD的优势：**

1.  **内存管理**：只加载玩家附近的区块，远处区块自动卸载

2.  **渲染优化**：只渲染可见区块，减少GPU负担

3.  **无限世界**：支持无限大的地图，而不占用无限内存

4.  **性能分级**：近处区块高精度，远处区块低精度


### 基本参数

```typescript
private blockSize: number = 1; // 方块大小
private chunkSize: number = 32; // 区块大小
private drawDistance: number = 3; // 绘制距离
```

#### 距离分级

```
// (playerChunkX,playerChunkZ) 玩家所在位置坐标
private getVisibleChunks(playerChunkX: number, playerChunkZ: number): Array<{x: number, z: number}> {
    const visibleChunks: Array<{x: number, z: number}> = [];

    for (let x = playerChunkX - this.drawDistance; x <= playerChunkX + this.drawDistance; x++) {
        for (let z = playerChunkZ - this.drawDistance; z <= playerChunkZ + this.drawDistance; z++) {
            visibleChunks.push({ x, z });
        }
    }

    return visibleChunks;
}
```

### 动态加载/卸载

```typescript
private updateChunkVisibility(): void {
    if (!this.isInfiniteWorld) return;

    const playerChunkX = Math.floor(this.playerPosition.x / this.chunkSize);
    const playerChunkZ = Math.floor(this.playerPosition.z / this.chunkSize);

    // 计算应该可见的区块
    const visibleChunks = this.getVisibleChunks(playerChunkX, playerChunkZ);

    // 找出需要加载的新区块
    const chunksToAdd = this.getChunksToAdd(visibleChunks);

    // 找出需要卸载的区块
    const chunksToRemove = this.getChunksToRemove(visibleChunks);

    // 添加到加载队列
    chunksToAdd.forEach(chunk => {
        if (!this.chunkLoadingQueue.some(c => c.x === chunk.x && c.z === chunk.z)) {
            this.chunkLoadingQueue.push(chunk);
        }
    });

    // 添加到卸载队列
    chunksToRemove.forEach(chunkKey => {
        if (!this.chunkUnloadingQueue.includes(chunkKey)) {
            this.chunkUnloadingQueue.push(chunkKey);
        }
    });

    // 异步处理区块加载和卸载
    this.processChunkQueue();
}
```
