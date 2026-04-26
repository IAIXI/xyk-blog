---
title: 'Win10家庭中文版安装虚拟机教程'
pubDate: '2021-03-11'
description: ''
tags: ["tag-qxmevwp7"]
categories: ["Windows"]
---

\[{"source":{"position":0,"lines":\[\]},"target":{"position":0,"lines":\["

# Win10家庭中文版安装虚拟机教程

","

> ","
> 
> 若安装虚拟机出现下图错误，也可解决。
> 
> ","
> 
> ![\\"image-20210311193138347\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311193138347.png\")
> 
> ","

","

### 一、为电脑安装Hyper-V

","

","-   新建文件 `Hyper-V.txt` ，写入如下内容
","

","

```
pushd "%~dp0""]},"type":"INSERT"},{"source":{"position":1,"lines":["#  Win10家庭中文版安装虚拟机教程"]},"target":{"position":11,"lines":["dir /b %SystemRoot%\\servicing\\Packages\\*Hyper-V*.mum >hyper-v.txt"]},"type":"CHANGE"},{"source":{"position":3,"lines":[">若安装虚拟机出现下图错误，也可解决。",">",">![image-20210311193138347](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311193138347.png)"]},"target":{"position":13,"lines":["for /f %%i in ('findstr /i . hyper-v.txt 2^>nul') do dism /online /norestart /add-package:"%SystemRoot%\\servicing\\Packages\\%%i""]},"type":"CHANGE"},{"source":{"position":7,"lines":["### 一、为电脑安装Hyper-V","","* 新建文件 ` Hyper-V.txt` ，写入如下内容","","```","pushd \"%~dp0\"","","dir /b %SystemRoot%\\servicing\\Packages\\*Hyper-V*.mum >hyper-v.txt","","for /f %%i in ('findstr /i . hyper-v.txt 2^>nul') do dism /online /norestart /add-package:\"%SystemRoot%\\servicing\\Packages\\%%i\"",""]},"target":{"position":15,"lines":[]},"type":"DELETE"},{"source":{"position":21,"lines":["```"]},"target":{"position":18,"lines":["
```

","

","-   ","
    
    将上述`Hyper.txt`文件名修改为`Hyper.bat` 注意在这一步记得打开，如下图所示
    
    ","
    
    ![\\"image-20210311111854597\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311111854597.png\")
    
    ","
    ","-   ","
        
        最终结果如下
        
        ","
        
        ![\\"image-20210311112005038\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311112005038.png\")
        
        ","
    ","","
","-   ","
    
    右键该文件，以管理员身份运行
    
    ","
    
    ![\\"image-20210311112204546\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311112152047.png\")
    
    ","
","-   ","
    
    运行之后系统自动进入控制台，进行下载
    
    ","
    
    ![\\"image-20210311112356126\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311112356126.png\")
    
    ","
","-   ","
    
    下载至提示是否立即重启电脑，输入 `y`，然后等待重启。
    
    ","
","-   ","
    
    重启后，查看是否有 `Hyper-V管理器、Hyper-V快速创建`，有则安装成功。
    
    ","
    
    ![\\"image-20210311112805252\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311112805252.png\")
    
    ","
","

","

### 二、虚拟机的创建

","

","-   ","
    
    打开`Hyper-V管理器`，打开页面如下
    
    ","
    
    ![\\"image-20210311152814141\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311152814141.png\")
    
    ","
","-   ","
    
    点击上图中右上角`新建`中的`虚拟机`，出现下图画面，点击下一步。
    
    ","
    
    ![\\"image-20210311152931200\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311152931200.png\")
    
    ","
","-   ","
    
    对红框中信息进行填写，点击下一步。
    
    ","
    
    ![\\"image-20210311153029230\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153029230.png\")
    
    ","
","-   ","
    
    下一步
    
    ","
    
    ![\\"image-20210311153207247\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153207247.png\")
    
    ","
","-   ","
    
    填写需要的启动内存数
    
    ","
    
    ![\\"image-20210311153257364\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153257364.png\")
    
    ","
","-   ","
    
    下一步
    
    ","
    
    ![\\"image-20210311153336055\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153336055.png\")
    
    ","
","-   ","
    
    填写需要的硬盘大小数
    
    ","
    
    ![\\"image-20210311153415265\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153415265.png\")
    
    ","
","-   ","
    
    选择从可启动CD/DVD-ROM安装操作系统
    
    ","
    
    ![\\"image-20210311153639824\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153639824.png\")
    
    ","
","-   ","
    
    选择提前下载好的 操作系统 iso映像文件`ubuntu-18.04.4-desktop-amd64.iso`（这里以Ubuntu系统为例）,然后点击下一步
    
    ","
","

","

![\\"image-20210311153844808\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153844808.png\")

","

","-   ","
    
    点击完成
    
    ","
    
    ![\\"image-20210311153928308\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153928308.png\")
    
    ","
","-   ","
    
    等待进度条跑完，即可看见列表中出现刚才创建的虚拟机
    
    ","
    
    ![\\"image-20210311162011073\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311162011073.png\")
    
    ","
","

","

### 三、虚拟机系统的安装

","

","-   ","
    
    双击虚拟机进入，在如下图所示界面中，选择语言并点击`install`![\\"image-20210311162316145\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311162316145.png\")
    
    ","
","-   ","
    
    接下来，一路`continue`到下图界面，选择`shanghai`
    
    ","
    
    ![\\"image-20210311162532854\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311162532854.png\")
    
    ","
","-   ","
    
    填写相关信息及密码，继续`continue`
    
    ","
    
    ![\\"image-20210311162633501\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311162633501.png\")
    
    ","
","-   ","
    
    然后只需要等待即可
    
    ","
    
    ![\\"image-20210311162842150\\"](\"https://gitee.com/xykkyx/img/raw/master/pic/image-20210311162842150.png\")
    
    ","
","

"\]},"type":"CHANGE"},{"source":{"position":23,"lines":\["\* 将上述\`Hyper.txt\`文件名修改为\`Hyper.bat\` 注意在这一步记得打开，如下图所示",""," !\[image-20210311111854597\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311111854597.png)",""," \* 最终结果如下",""," !\[image-20210311112005038\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311112005038.png)","","\* 右键该文件，以管理员身份运行",""," !\[image-20210311112204546\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311112152047.png)","","\* 运行之后系统自动进入控制台，进行下载",""," !\[image-20210311112356126\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311112356126.png)","","\* 下载至提示是否立即重启电脑，输入 \`y\`，然后等待重启。","","\* 重启后，查看是否有 \`Hyper-V管理器、Hyper-V快速创建\`，有则安装成功。",""," !\[image-20210311112805252\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311112805252.png)","","### 二、虚拟机的创建","","\* 打开\`Hyper-V管理器\`，打开页面如下",""," !\[image-20210311152814141\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311152814141.png)","","\* 点击上图中右上角\`新建\`中的\`虚拟机\`，出现下图画面，点击下一步。",""," !\[image-20210311152931200\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311152931200.png)","","\* 对红框中信息进行填写，点击下一步。",""," !\[image-20210311153029230\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153029230.png)","","\* 下一步",""," !\[image-20210311153207247\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153207247.png)","","\* 填写需要的启动内存数",""," !\[image-20210311153257364\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153257364.png)","","\* 下一步",""," !\[image-20210311153336055\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153336055.png)","","\* 填写需要的硬盘大小数",""," !\[image-20210311153415265\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153415265.png)","","\* 选择从可启动CD/DVD-ROM安装操作系统",""," !\[image-20210311153639824\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153639824.png)","","\* 选择提前下载好的 操作系统 iso映像文件\`ubuntu-18.04.4-desktop-amd64.iso\`（这里以Ubuntu系统为例）,然后点击下一步","","!\[image-20210311153844808\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153844808.png)","","\* 点击完成",""," !\[image-20210311153928308\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311153928308.png)","","\* 等待进度条跑完，即可看见列表中出现刚才创建的虚拟机",""," !\[image-20210311162011073\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311162011073.png)","","### 三、虚拟机系统的安装","","\* 双击虚拟机进入，在如下图所示界面中，选择语言并点击\`install\`!\[image-20210311162316145\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311162316145.png)","","\* 接下来，一路\`continue\`到下图界面，选择\`shanghai\`",""," !\[image-20210311162532854\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311162532854.png)","","\* 填写相关信息及密码，继续\`continue\`",""," !\[image-20210311162633501\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311162633501.png)","","\* 然后只需要等待即可",""," !\[image-20210311162842150\](https://gitee.com/xykkyx/img/raw/master/pic/image-20210311162842150.png)"\]},"target":{"position":114,"lines":\[\]},"type":"DELETE"}\]