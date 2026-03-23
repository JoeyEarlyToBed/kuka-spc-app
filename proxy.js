// 需要 Node.js 环境
const express = require('express');
const proxy = require('express-http-proxy');
const app = express();

const liveServerPort = 5500; // Live Server 默认端口，或者你实际使用的端口

app.use('/', proxy(`http://localhost:${liveServerPort}`, {
  userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
    userRes.setHeader('Content-Security-Policy', "frame-ancestors 'self' https://*.midea.com https://aigc.midea.com http://*.midea.com:* https://*.midea.com:*;");
    return proxyResData;
  }
}));

app.listen(3000, () => {
  console.log('代理服务器运行在 http://localhost:3000');
});