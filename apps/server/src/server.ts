import { readFileSync } from 'node:fs';
import { createServer } from 'node:https';
import { WebSocket, WebSocketServer } from 'ws';

const key = readFileSync('key.pem')
const cert = readFileSync('cert.pem')

const server = createServer({ key, cert }, (req, res) => {
  if (req.method === 'GET' && (req.url === '/status' || req.url === '/health')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  res.writeHead(404);
  res.end();
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws: WebSocket) => {
  // console.log('CONNECTION', ws);
  
  ws.on('message', (data) => {
    const payload = data.toString();

    wss.clients.forEach((client) => {
      if (client !== ws && client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
    
  });
});

server.listen({ port: 8080, host: '0.0.0.0' }, () => {
  console.log('Sinalização TS rodando na porta 8080');
});

// netsh interface portproxy add v4tov4 listenport=8080 listenaddress=0.0.0.0 connectport=8080 connectaddress=172.22.84.186