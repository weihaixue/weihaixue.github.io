/**
 * 渲染文章列表 + 一些小工具
 */
(function () {
  // 格式化日期：2026-11-29 -> 2026年11月29日
  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日";
  }

  // 渲染首页文章列表
  var list = document.getElementById("post-list");
  if (list && window.POSTS) {
    if (!window.POSTS.length) {
      list.innerHTML = '<li class="post-empty">还没有文章，敬请期待～</li>';
    } else {
      list.innerHTML = window.POSTS.map(function (p) {
        return (
          '<a class="post-item" href="posts/' + p.slug + '.html">' +
          '<div class="post-meta"><time>' + formatDate(p.date) + "</time></div>" +
          '<h2 class="post-title">' + p.title + "</h2>" +
          '<p class="post-excerpt">' + (p.excerpt || "") + "</p>" +
          "</a>"
        );
      }).join("");
    }
  }

  // 高亮当前导航
  var path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".site-nav a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === path) a.classList.add("active");
  });

  // 页脚年份
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
