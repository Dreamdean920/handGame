const express = require('express');
const {Server} = require('socket.io');
const {randomInt} = require('crypto');
const fs = require('fs');
const path = require('path');
async function start() {
  const {SKILLS} = await import('../client/arena/rules.mjs');
  const app = express();
  app.use(express.static(path.join(__dirname,process.env.DEMO2_PUBLIC ? '../../demo2/dist' : '../client/arena')));
  const tls = process.env.TLS_CERT || process.env.TLS_KEY;
  const server = tls ? require('https').createServer({
    cert: fs.readFileSync(process.env.TLS_CERT), key: fs.readFileSync(process.env.TLS_KEY)
  }, app) : require('http').createServer(app);
  require('./battle.cjs')(server,SKILLS);
  server.listen(Number(process.env.PORT||5000),process.env.DEMO2_PUBLIC ? '127.0.0.1' : '0.0.0.0',()=>console.log('HandGame listening',server.address()));
}
start();


