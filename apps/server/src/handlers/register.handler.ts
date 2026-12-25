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
  registry.broadcast({
    type: 'users-list',
    users: registry.getUsersList(),
  });
}

export function handleDisconnect(ws: WebSocket, registry: ClientRegistry): void {
  const removedId = registry.unregisterBySocket(ws);
  if (removedId) {
    registry.broadcast({
      type: 'users-list',
      users: registry.getUsersList(),
    });
  }
}
