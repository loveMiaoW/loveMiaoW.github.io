/* ==========================================================================
   生成 Docute 风格的侧边栏目录树
   对齐 noteServer 的 mapDir：目录分组 + 文章叶子节点
   Hexo 中用「多级分类」表达目录层级：categories: [技术, 前端]
   ========================================================================== */

/**
 * 递归构建分类树
 * @param {Array} categories 当前层级的分类集合
 * @returns {Array} 树节点 [{ title, link, children }]
 */
function buildTree(categories) {
  return categories.map(function (cat) {
    var node = {
      title: cat.name,
      link: cat.path ? '/' + cat.path.replace(/^\//, '') : null,
      children: []
    };
    // 分类下的文章
    cat.posts.sort('-date').forEach(function (post) {
      node.children.push({ title: post.title, link: '/' + post.path.replace(/^\//, ''), isPost: true });
    });
    // 子分类（Hexo 多级分类：subcat.parent === cat）
    var subs = hexo.locals.get('categories').filter(function (c) {
      return c.parent && c.parent.name === cat.name;
    });
    if (subs.length) node.children = node.children.concat(buildTree(subs));
    return node;
  });
}

hexo.extend.helper.register('docuteSidebar', function () {
  var categories = hexo.locals.get('categories');
  // 顶层分类：没有父分类
  var roots = categories.filter(function (c) { return !c.parent; });
  return buildTree(roots.toArray());
});
