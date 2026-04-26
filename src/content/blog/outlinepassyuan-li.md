---
title: 'OutlinePass原理'
pubDate: '2025-08-23'
description: ''
tags: ["未分类"]
categories: []
---

\[{"source":{"position":0,"lines":\["

> 源码地址在three/examples/jsm/postprocessing/OutlinePass.js
> 
> ![](\"/upload/image-gJBp.png\")

OutlinePass 是一个后处理通道，用于在选中的3D对象周围渲染轮廓线。这就可以做**对象选择时的高亮**

### **1\. 核心算法****步骤如下：**

#### 步骤1：深度缓冲区渲染

```javascript
// 1. Draw Non Selected objects in the depth buffer"]},"target":{"position":0,"lines":["

> 源码地址在three/examples/jsm/postprocessing/OutlinePass.js
> 
> ![](\"/upload/image-gJBp.png\")

OutlinePass 是一个后处理通道，用于在选中的3D对象周围渲染轮廓线。这就可以做**对象选择时的高亮** 

### **1. 核心算法步骤如下：**

#### 步骤1：深度缓冲区渲染

```javascript
// 1. Draw Non Selected objects in the depth buffer"]},"type":"CHANGE"},{"source":{"position":4,"lines":["renderer.render( this.renderScene, this.renderCamera );
```

-   先隐藏选中的对象
    

-   使用 MeshDepthMaterial 渲染非选中对象到深度缓冲区
    

-   深度缓冲区存储了场景中所有非选中对象的深度信息
    

#### 步骤2：遮罩生成

```javascript
// Make non selected objects invisible, and draw only the selected objects, by comparing the depth buffer of non selected objects"]},"target":{"position":4,"lines":["renderer.render( this.renderScene, this.renderCamera );
```

-   先隐藏选中的对象
    

-   使用 MeshDepthMaterial 渲染非选中对象到深度缓冲区
    

-   深度缓冲区存储了场景中所有非选中对象的深度信息
    

#### 步骤2：遮罩生成

```javascript
// Make non selected objects invisible, and draw only the selected objects, by comparing the depth buffer of non selected objects"]},"type":"CHANGE"},{"source":{"position":7,"lines":["this.prepareMaskMaterial.uniforms[ 'depthTexture' ].value = this.renderTargetDepthBuffer.texture;
```

-   隐藏非选中对象，显示选中对象
    

-   使用 prepareMaskMaterial 比较选中对象与深度缓冲区
    

-   生成遮罩纹理，标识轮廓区域
    

#### 步骤3：边缘检测

```javascript
// 3. Apply Edge Detection Pass"]},"target":{"position":7,"lines":["this.prepareMaskMaterial.uniforms[ 'depthTexture' ].value = this.renderTargetDepthBuffer.texture;
```

-   隐藏非选中对象，显示选中对象
    

-   使用 prepareMaskMaterial 比较选中对象与深度缓冲区
    

-   生成遮罩纹理，标识轮廓区域
    

#### 步骤3：边缘检测

```javascript
// 3. Apply Edge Detection Pass"]},"type":"CHANGE"},{"source":{"position":21,"lines":["}
```

#### 步骤4：模糊处理

```javascript
// 4. Apply Blur on Half res"]},"target":{"position":21,"lines":["}
```

#### 步骤4：模糊处理

```javascript
// 4. Apply Blur on Half res"]},"type":"CHANGE"},{"source":{"position":25,"lines":["this.separableBlurMaterial1.uniforms[ 'kernelRadius' ].value = this.edgeThickness;
```

使用可分离高斯模糊来平滑轮廓线，支持不同分辨率的多级模糊。

### **2. 准备着色器材质**

#### 深度准备材质 (_getPrepareMaskMaterial)

```javascript
fragmentShader:"]},"target":{"position":25,"lines":["this.separableBlurMaterial1.uniforms[ 'kernelRadius' ].value = this.edgeThickness;
```

使用可分离高斯模糊来平滑轮廓线，支持不同分辨率的多级模糊。

### **2. 准备着色器材质**

#### 深度准备材质 (_getPrepareMaskMaterial)

```javascript
fragmentShader:"]},"type":"CHANGE"},{"source":{"position":37,"lines":["    }`
```

#### 可分离模糊材质 (_getSeparableBlurMaterial)

```javascript
fragmentShader:"]},"target":{"position":37,"lines":["    }`
```

#### 可分离模糊材质 (_getSeparableBlurMaterial)

```javascript
fragmentShader:"]},"type":"CHANGE"},{"source":{"position":46,"lines":["    }`
```

从中看到的一些表象问题的原因

### **1. 性能开销大**

-   需要多次渲染场景（深度缓冲区、遮罩生成、边缘检测、模糊处理）
    

-   多个渲染目标的内存占用
    

-   复杂的后处理管线，每帧都要执行
    

### **2. 内存消耗高**

```javascript
this.renderTargetMaskBuffer = new WebGLRenderTarget( this.resolution.x, this.resolution.y );"]},"target":{"position":46,"lines":["    }`
```

从中看到的一些表象问题的原因

### **1. 性能开销大**

-   需要多次渲染场景（深度缓冲区、遮罩生成、边缘检测、模糊处理）
    

-   多个渲染目标的内存占用
    

-   复杂的后处理管线，每帧都要执行
    

### **2. 内存消耗高**

```javascript
this.renderTargetMaskBuffer = new WebGLRenderTarget( this.resolution.x, this.resolution.y );"]},"type":"CHANGE"},{"source":{"position":50,"lines":["this.renderTargetBlurBuffer2 = new WebGLRenderTarget( Math.round( resx / 2 ), Math.round( resy / 2 ), { type: HalfFloatType } );
```

-   创建了6个渲染目标
    

-   使用 HalfFloatType 增加内存占用
    

-   分辨率越高，内存消耗越大
    

"]},"target":{"position":50,"lines":["this.renderTargetBlurBuffer2 = new WebGLRenderTarget( Math.round( resx / 2 ), Math.round( resy / 2 ), { type: HalfFloatType } );
```

-   创建了6个渲染目标
    

-   使用 HalfFloatType 增加内存占用
    

-   分辨率越高，内存消耗越大
    

"\]},"type":"CHANGE"}\]