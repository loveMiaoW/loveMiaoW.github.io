/* noteServer (Docute) 风格交互：目录折叠 / 深色切换 / 移动端侧边栏 */
(function () {
  'use strict';

  /* 将 Obsidian 提示块标记转换为带标题的提示块，不改变原始 Markdown */
  var calloutNames = {
    NOTE: '笔记', TIP: '提示', IMPORTANT: '重要', WARNING: '注意',
    CAUTION: '小心', DANGER: '危险', ERROR: '错误',
    SUCCESS: '成功', QUESTION: '疑问', INFO: '信息', TODO: '待办'
  };
  document.querySelectorAll('.Content blockquote').forEach(function (quote) {
    var first = quote.firstElementChild;
    if (!first) return;
    var node = first.firstChild;
    var match = null;
    while (node) {
      if (node.nodeType === 3) {
        match = node.nodeValue.match(/^(\s*)\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|DANGER|ERROR|SUCCESS|QUESTION|INFO|TODO)\]([+-]?)[ \t]*([^\n\r]*)/i);
        if (match) break;
      }
      node = node.nextSibling;
    }
    if (!match) return;
    var type = match[2].toLowerCase();
    var titleText = match[4].trim() || calloutNames[match[2].toUpperCase()];
    node.nodeValue = node.nodeValue.slice(match[0].length);
    if (first.textContent.trim() === '') first.remove();
    quote.classList.add('callout', 'callout-' + type);
    if (match[3]) quote.setAttribute('data-fold', match[3]);
    var title = document.createElement('div');
    title.className = 'callout-title ' + type;
    title.textContent = titleText;
    quote.insertBefore(title, quote.firstChild);
  });

  /* 目录项折叠：点击 ItemTitle 切换 open 状态 */
  document.querySelectorAll('.ItemTitle.collapsable').forEach(function (title) {
    title.addEventListener('click', function () {
      var item = title.closest('.SidebarItem');
      var arrow = title.querySelector('.arrow');
      var children = item && item.querySelector(':scope > .ItemChildren');
      if (!children) return;
      var collapsed = children.style.display === 'none';
      children.style.display = collapsed ? '' : 'none';
      if (arrow) arrow.classList.toggle('open', collapsed);
    });
  });

  /* 深色模式切换 */
  var toggler = document.getElementById('theme-toggler');
  if (toggler) {
    toggler.addEventListener('click', function () {
      var isDark = document.documentElement.classList.toggle('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
      var icon = toggler.querySelector('.icon');
      if (icon) icon.textContent = isDark ? '☀' : '☾';
    });
    // 初始化图标
    if (document.documentElement.classList.contains('dark')) {
      var icon = toggler.querySelector('.icon');
      if (icon) icon.textContent = '☀';
    }
  }

  /* 移动端侧边栏开关 */
  var menuBtn = document.getElementById('mobile-menu-btn');
  var sidebar = document.querySelector('.Sidebar');
  var mask = document.getElementById('sidebar-mask');
  function closeSidebar() {
    if (sidebar) sidebar.classList.remove('isShown');
    if (mask) mask.style.display = 'none';
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      if (!sidebar) return;
      var shown = sidebar.classList.toggle('isShown');
      if (mask) mask.style.display = shown ? 'block' : 'none';
    });
  }
  if (mask) mask.addEventListener('click', closeSidebar);

  /* 关闭所有未选中分组（对齐 noteServer：默认折叠无 active 的目录） */
  document.querySelectorAll('.SidebarItem').forEach(function (item) {
    var children = item.querySelector(':scope > .ItemChildren');
    if (!children) return;
    var hasActive = children.querySelector('.ItemChildLink.active');
    if (!hasActive) {
      children.style.display = 'none';
      var arrow = item.querySelector(':scope > .ItemTitle .arrow');
      if (arrow) arrow.classList.remove('open');
    }
  });

  /* 滚动到 active 项 */
  var active = document.querySelector('.ItemChildLink.active');
  if (active && sidebar) {
    try { active.scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ }
  }
})();
