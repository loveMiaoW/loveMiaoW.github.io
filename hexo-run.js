/* Hexo 8 + hexo-cli 4 兼容包装：正确加载配置后执行 generate / server
   用法：node hexo-run.js generate | node hexo-run.js server */
'use strict';
const Hexo = require('hexo');
const args = process.argv.slice(2);
let command = args[0] || 'generate';
if (command === 'g') command = 'generate';
if (command === 's') command = 'server';

const hexo = new Hexo(process.cwd(), {});
hexo.env.init = true; // 关键：让 Hexo 8 加载 _config.yml

(async () => {
  await hexo.init();
  if (command === 'generate') {
    await hexo.load();
    await hexo.call('generate', { watch: false });
    console.log('构建完成：public/ 目录已生成');
  } else if (command === 'server') {
    await hexo.load();
    const port = 4000;
    await hexo.call('server', { port, open: false });
    console.log('服务已启动：http://localhost:' + port);
  } else {
    // 透传其他命令（如 new），把剩余参数作为位置参数
    const rest = args.slice(1);
    await hexo.call(command, { _: rest });
  }
})().catch((err) => {
  console.error('执行失败：', err.message);
  process.exitCode = 2;
});
