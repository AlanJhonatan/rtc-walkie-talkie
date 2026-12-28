import { readFileSync } from 'node:fs';
import { createServer } from 'node:https';
import { WebSocket, WebSocketServer } from 'ws';
import { handleJoinChannel, handleLeaveChannel } from './handlers/channel.handler.js';
import { handlePtt } from './handlers/ptt.handler.js';
import { handleDisconnect, handleRegister } from './handlers/register.handler.js';
import { handleSignaling } from './handlers/signaling.handler.js';
import { clientMessageSchema } from './protocol/messages.js';
import { ClientRegistry } from './state/client-registry.js';

const HEARTBEAT_INTERVAL_MS = 30_000;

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
const registry = new ClientRegistry();

const heartbeat = setInterval(() => {
  const removedAny = registry.sweepDeadConnections();
  if (removedAny) {
    registry.broadcast({
      type: 'channels-list',
      channels: registry.getChannelsSummary(),
    });
  }
}, HEARTBEAT_INTERVAL_MS);

wss.on('close', () => {
  clearInterval(heartbeat);
});

wss.on('connection', (ws: WebSocket) => {
  ws.on('pong', () => {
    registry.markAlive(ws);
  });

  ws.on('message', (data) => {
    let rawJson: unknown;
    try {
      rawJson = JSON.parse(data.toString());
    } catch {
      return;
    }

    const parsed = clientMessageSchema.safeParse(rawJson);
    if (!parsed.success) {
      console.warn('[ws] invalid payload:', rawJson);
      return;
    }

    const msg = parsed.data;
    const senderId = registry.getIdBySocket(ws);
    console.log(`[ws] <- ${msg.type}`, { from: senderId ?? 'unregistered', payload: msg });

    if (msg.type === 'register') {
      handleRegister(msg, ws, registry);
      return;
    }

    if (!senderId) return;

    switch (msg.type) {
      case 'offer':
      case 'answer':
      case 'ice-candidate':
        handleSignaling(msg, senderId, registry);
        break;
      case 'ptt-start':
      case 'ptt-stop':
        handlePtt(msg, senderId, registry);
        break;
      case 'join-channel':
        handleJoinChannel(msg, senderId, registry);
        break;
      case 'leave-channel':
        handleLeaveChannel(senderId, registry);
        break;
    }
  });

  ws.on('close', () => {
    handleDisconnect(ws, registry);
  });
});

server.listen({ port: 8080, host: '0.0.0.0' }, () => {
  console.log('Running on :8080');
});
