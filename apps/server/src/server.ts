import { readFileSync } from 'node:fs';
import { createServer } from 'node:https';
import { WebSocket, WebSocketServer } from 'ws';

const key = readFileSync('key.pem');
const cert = readFileSync('cert.pem');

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

interface ClientEntry {
  ws: WebSocket;
  name: string;
}

const clients = new Map<string, ClientEntry>();

function broadcastUsersList(): void {
  const users = Array.from(clients.entries()).map(([id, entry]) => ({
    id,
    name: entry.name,
  }));
  const payload = JSON.stringify({ type: 'users-list', users });

  for (const { ws } of clients.values()) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    }
  }
}

function findUserIdBySocket(targetWs: WebSocket): string | undefined {
  for (const [id, entry] of clients.entries()) {
    if (entry.ws === targetWs) {
      return id;
    }
  }
  return undefined;
}

wss.on('connection', (ws: WebSocket) => {
  ws.on('message', (data) => {
    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(data.toString()) as Record<string, unknown>;
    } catch {
      return;
    }

    if (msg.type === 'register' && typeof msg.id === 'string' && typeof msg.name === 'string') {
      clients.set(msg.id, { ws, name: msg.name.trim() || 'Operador' });
      broadcastUsersList();
      return;
    }

    const to = typeof msg.to === 'string' ? msg.to : undefined;
    if (!to) return;

    const target = clients.get(to);
    if (!target || target.ws.readyState !== WebSocket.OPEN) return;

    const from = findUserIdBySocket(ws);
    target.ws.send(JSON.stringify({ ...msg, from }));
  });

  ws.on('close', () => {
    const id = findUserIdBySocket(ws);
    if (id) {
      clients.delete(id);
      broadcastUsersList();
    }
  });
});

server.listen({ port: 8080, host: '0.0.0.0' }, () => {
  console.log('Running on :8080');
});
