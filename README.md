# 魏海雪的博客

一个简洁的个人博客，托管在 GitHub Pages，访问地址：<https://weihaixue.github.io>

## 📚 这个仓库里有什么

| 目录 / 页面 | 内容 | 线上地址 |
| --- | --- | --- |
| `index.html` | 博客首页（个人介绍 + 项目入口 + 文章列表） | <https://weihaixue.github.io/> |
| `about.html` | 关于我 | <https://weihaixue.github.io/about.html> |
| `space/` | **我的小宇宙**：3D 沉浸式入口（宇宙星空 → 花园小屋 → 房间书桌） | <https://weihaixue.github.io/space/> |
| `museum/` | **可能的收藏馆**：作品集（视频、写作、交互、视觉四件藏品） | <https://weihaixue.github.io/museum/> |
| `xique/` | **被撕掉的最后一页**：从《喜鹊谋杀案》看信息迷雾 | <https://weihaixue.github.io/xique/> |
| `posts/` | 博客文章 | <https://weihaixue.github.io/posts/> |

> 「我的小宇宙」的完整源代码就在本仓库的 [`source/3d-space/`](source/3d-space/) 目录（React + Three.js + TypeScript），`space/` 是它构建后的发布版本。

## 目录结构

```
weihaixue.github.io/
├── index.html          # 首页（个人介绍 + 项目入口 + 文章列表）
├── about.html          # 关于我
├── css/
│   └── style.css       # 全站样式
├── js/
│   ├── posts.js        # 文章列表数据（写新文章要改这里）
│   └── main.js         # 渲染逻辑，一般不用动
├── space/              # 我的小宇宙（构建产物）
├── source/
│   └── 3d-space/       # 我的小宇宙·源代码
├── museum/             # 可能的收藏馆
├── xique/              # 被撕掉的最后一页
├── posts/
│   ├── 2026-11-18-todo-tool.html
│   ├── 2026-11-22-weekend-cafe.html
│   ├── 2026-11-26-learning-habits.html
│   ├── 2026-11-29-hello-world.html
│   └── _template.html  # 新文章模板
└── README.md
```

---

## 🖥️ 本地预览

在项目文件夹里运行（需要 Python）：

```bash
python -m http.server 8000
```

然后浏览器打开 <http://localho8000st:>。

> 没有 Python 也没关系，直接双击 `index.html` 用浏览器打开也能看（部分浏览器会拦截本地 JS，建议用上面的方式）。

---

## ✍️ 如何写一篇新文章（两步）

### 第一步：新建文章文件

1. 复制 `posts/_template.html`，粘贴到 `posts/` 文件夹里。
2. 重命名为 `年-月-日-英文标题.html`，例如 `2026-12-01-my-first-post.html`。
3. 用编辑器（VS Code、记事本都行）打开，按文件里的注释提示改：标题、日期、正文内容。

### 第二步：把文章加到首页列表

打开 `js/posts.js`，在数组最上面加一行：

```js
{
  title: "我的新文章",
  date: "2026-12-01",
  slug: "2026-12-01-my-first-post",   // 和文件名一致，不带 .html
  excerpt: "一句话摘要，显示在首页列表里。",
},
```

保存后刷新首页就能看到新文章了。**新文章放最上面，越新越靠前。**

---

## 🎨 如何修改个人信息

| 想改的地方 | 改哪个文件 |
| --- | --- |
| 博客名字 / 首页自我介绍 / 社交链接 | `index.html` |
| 头像字母（那个 W 圆圈） | `index.html` 里 `<div class="hero-avatar">W</div>` |
| 关于我页面的介绍 | `about.html` |
| 配色 / 字体 / 整体样式 | `css/style.css`（顶部 `:root` 里改颜色变量） |

---

## 🚀 如何发布到 GitHub Pages

你的仓库是 `weihaixue.github.io`，推送到 `main` 分支后会自动发布，**不需要额外配置**。

### 方法一：网页上传（最简单，不用装软件）

1. 打开 <https://github.com/weihaixue/weihaixue.github.io>
2. 点击 **Add file** → **Upload files**
3. 把项目里的所有文件（`index.html`、`about.html`、`css/`、`js/`、`posts/`）拖进去
4. 拉到底点 **Commit changes**
5. 等 1～2 分钟，访问 <https://weihaixue.github.io> 就能看到了

以后每次改完，重复上传覆盖即可。

### 方法二：用 Git（适合熟悉命令行的情况）

```bash
git add .
git commit -m "更新博客"
git push origin main
```

---

## 📝 小提示

- 文章正文支持的排版标签，都在 `posts/_template.html` 的注释里写了，复制即用。
- 首页的文章列表是 `js/posts.js` 控制的，**别忘了每篇文章都要在这里登记一行**，否则首页不显示。
- 文件名、`slug`、`date` 三者要对应，别写错。
