// mock_signaling_server.js
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

let admin = null;
let host = null;

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const role = url.searchParams.get('role');

  if (role === 'admin') {
    console.log("Admin connected");
    admin = ws;
    ws.on('message', msg => host?.send(msg));
    ws.on('close', () => admin = null);
  }

  if (role === 'host') {
    console.log("Host connected");
    host = ws;
    ws.on('message', msg => admin?.send(msg));
    ws.on('close', () => host = null);
  }
});
