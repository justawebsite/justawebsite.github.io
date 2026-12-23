---
title: 欢迎接入 TotoroCat Protocol
date: 2026-12-23 20:25:00
categories:
  - 站点公告
tags:
  - Hexo
  - 建站记录
---

欢迎来到 **TotoroCat Protocol**（`tcp.ac.cn`）！

本站现已使用全新复古主题 **TotoroCat Protocol** 完成重构，并接入 GitHub Actions 自动化构建与部署流程。

<!-- more -->

### 主题特性一览

- **双模式切换**：点击顶部导航栏右上角按钮，可在「月之亮面（2006 白天）」与「月之暗面（阴雨黑夜）」之间平滑切换。
- **复古侧栏挂件**：内置 WebAudio 八音盒、动态日志日历、分类索引、88×31 像素按钮墙与网环模块。
- **自动部署流**：源码托管在 `hexo-source` 分支，每次推送新文章或修改配置后，GitHub Actions 会自动生成静态站点并发布至 `main` 分支，同时保留自定义域名 `tcp.ac.cn`。

### 日常写作流程

```bash
# 新建文章
hexo new "你的文章标题"

# 本地预览
hexo clean && hexo g && hexo s

# 提交并自动发布
git add .
git commit -m "post: 添加新文章"
git push origin hexo-source
```
