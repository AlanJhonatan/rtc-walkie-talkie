import type { WebSocket } from 'ws';
import type { ClientMessage } from '../protocol/messages.js';
import type { ClientRegistry } from '../state/client-registry.js';

type RegisterMessage = Extract<ClientMessage, { type: 'register' }>;

export function handleRegister(
  msg: RegisterMessage,
  ws: WebSocket,
  registry: ClientRegistry,
): void {
  registry.register(msg.id, msg.name, ws);

  registry.sendTo(msg.id, {
    type: 'channels-list',
    channels: registry.getChannelsSummary(),
  });

  const currentChannelId = registry.getChannelByUser(msg.id);
  if (currentChannelId) {
    registry.broadcastToChannel(currentChannelId, {
      type: 'users-list',
      users: registry.getUsersInChannel(currentChannelId),
    });
  }
}

export function handleDisconnect(ws: WebSocket, registry: ClientRegistry): void {
  const removed = registry.unregisterBySocket(ws);
  if (!removed) return;

  if (removed.channelId) {
    registry.broadcastToChannel(removed.channelId, {
      type: 'users-list',
      users: registry.getUsersInChannel(removed.channelId),
    });
  }

  registry.broadcast({
    type: 'channels-list',
    channels: registry.getChannelsSummary(),
  });
}
