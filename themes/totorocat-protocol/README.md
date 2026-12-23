# TotoroCat Protocol — Hexo 复古主题

融合 2006 年中文独立博客定宽骨架与 Neocities 手工挂件风格的纯静态 Hexo 主题，内置「月之亮面」（2006 白天）与「月之暗面」（阴雨黑夜）双模式平滑切换，正文锁定 `14px` 宋体排版。

## 快速安装

1. 将解压后的 `totorocat-protocol` 文件夹放到你的 Hexo 博客 `themes/` 目录下。
2. 修改 Hexo 根目录的 `_config.yml`：
   ```yaml
   title: TotoroCat Protocol
   subtitle: 面向猫科动物的可靠传输节点
   theme: totorocat-protocol
   ```
3. （可选）创建导航栏对应的独立页面：
   ```bash
   hexo new page guestbook
   hexo new page links
   hexo new page shrine
   ```
   如需开启 RSS 按钮对应的订阅源，可安装插件：
   ```bash
   npm install hexo-generator-feed --save
   ```
4. 本地预览与生成：
   ```bash
   hexo clean && hexo g && hexo s
   ```

## 自定义说明

- **更换图片**：直接替换 `source/images/banner-day.jpg`、`banner-night.jpg` 与 `avatar.jpg` 即可。
- **88×31 友链墙**：在主题 `_config.yml` 的 `buttons_88x31` 下增删条目；若填入 `img: /images/xxx.gif` 会优先渲染真实像素图片，否则自动渲染内置复古像素徽章。
- **评论系统**：可在 `layout/post.ejs` 底部的 `<!-- 评论区挂载点 -->` 处填入 Waline、Twikoo 或 Giscus 代码。
