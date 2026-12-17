/* ==========================================================================
   生成 Docute 风格的侧边栏目录树
   按文章发布日期年份分组：2026 -> 2025 -> 2024 -> 2023 ...
   年份内按发布日期倒序，直接显示文章标题，不显示月份或文件名时间前缀。
   ========================================================================== */

hexo.extend.helper.register('docuteSidebar', function () {
  var posts = hexo.locals.get('posts').sort('-date');
  var groups = Object.create(null);

  posts.forEach(function (post) {
    var year = '未分类';
    if (post.date && typeof post.date.format === 'function') {
      year = post.date.format('YYYY');
    } else if (post.date) {
      year = String(new Date(post.date).getFullYear());
    }

    if (!groups[year]) groups[year] = [];
    var monthDay = '';
    if (post.date && typeof post.date.format === 'function') {
      monthDay = post.date.format('MMDD');
    } else if (post.date) {
      var d = new Date(post.date);
      monthDay = String(d.getMonth() + 1).padStart(2, '0') +
        String(d.getDate()).padStart(2, '0');
    }

    groups[year].push({
      title: (monthDay ? monthDay + '_' : '') + post.title,
      link: '/' + String(post.path || '').replace(/^\//, ''),
      isPost: true
    });
  });

  return Object.keys(groups).sort().reverse().map(function (year) {
    return {
      title: year,
      children: groups[year]
    };
  });
});
