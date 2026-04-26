---
title: 'InstancedMesh合批'
pubDate: '2025-08-06'
description: ''
tags: ["未分类"]
categories: []
---

\[{"source":{"position":0,"lines":\["

普通mesh

```typescript
private addTestObjects(): void {"]},"target":{"position":0,"lines":["

50000个随机长方体

普通mesh

```typescript
private addTestObjects(): void {"]},"type":"CHANGE"},{"source":{"position":21,"lines":["    }
```

```typescript
private addInstanceMeshObjects(): void {"]},"target":{"position":21,"lines":["    }
```

帧率在20以下

InstancedMesh

```typescript
private addInstanceMeshObjects(): void {"]},"type":"CHANGE"},{"source":{"position":41,"lines":["    }
```

帧率在20以下

InstancedMesh

```typescript
private addInstanceMeshObjects(): void {","        const geometry = new BoxGeometry();","        const material = new MeshPhongMaterial({","            color: 0xeeeeee,","            flatShading: true,","        })","        const meshs = new InstancedMesh(geometry, material, 50000);","        for ( let i = 0; i < 50000; i ++ ) {","            const mesh = new Mesh(geometry, material);","            mesh.position.x = Math.random() * 1600 - 800;","            mesh.position.y = 0;","            mesh.position.z = Math.random() * 1600 - 800;","            mesh.scale.x = 20;","            mesh.scale.y = Math.random() * 80 + 10;","            mesh.scale.z = 20;","            mesh.updateMatrix();","            mesh.matrixAutoUpdate = false;","            meshs.setMatrixAt(i, mesh.matrix);","        }","        this.scene.add(meshs);"]},"target":{"position":41,"lines":[]},"type":"DELETE"}]
```
```