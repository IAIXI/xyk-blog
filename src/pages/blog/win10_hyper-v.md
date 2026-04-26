---
layout: ../../layouts/BlogPost.astro
title: 'Win10家庭中文版安装虚拟机教程'
pubDate: '2021-03-11'
description: ''
tags: ["Windows", "虚拟机"]
---

# Win10家庭中文版安装虚拟机教程

dir /b %SystemRoot%\\servicing\\Packages\\\*Hyper-V\*.mum >hyper-v.txt

若安装虚拟机出现下图错误，也可解决。

for /f %%i in ('findstr /i . hyper-v.txt 2^>nul') do dism /online /norestart /add-package:"%SystemRoot%\\servicing\\Packages\\%%i"

-   新建文件 `Hyper-V.txt` ，写入如下内容

-   将上述`Hyper.txt`文件名修改为`Hyper.bat` 注意在这一步记得打开，如下图所示
    
    ![image-20210311111854597](/upload/gitee/image-20210311111854597.png)
    
    -   最终结果如下
        
        ![image-20210311112005038](/upload/gitee/image-20210311112005038.png)
        
-   右键该文件，以管理员身份运行
    
    ![image-20210311112204546](/upload/gitee/image-20210311112152047.png)
