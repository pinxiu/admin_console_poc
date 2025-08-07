// mock_host_server.js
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

    admin.on('message', async (data) => {
      const msg = JSON.parse(data);
      console.log("From admin:", msg);

      if (msg.type === 'connect') {
        console.log("Admin requested connection");

        // Simulate sending answer back
        const fakeAnswer = {
          type: 'answer',
          sdp: 'v=0\r\no=mock 123 123 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\nc=IN IP4 127.0.0.1\r\nm=video 9 UDP/TLS/RTP/SAVPF 96\r\n'
        };
        admin.send(JSON.stringify(fakeAnswer));

      } else if (msg.candidate) {
        console.log("Admin sent ICE candidate");
        // echo back for simulation
        admin.send(JSON.stringify({ candidate: msg.candidate }));
      }
    });

    admin.on('close', () => {
      console.log("Admin disconnected");
      admin = null;
    });

  } else if (role === 'host') {
    console.log("Host connected");
    host = ws;
    // Can add logic to relay to/from admin here
  }
});
