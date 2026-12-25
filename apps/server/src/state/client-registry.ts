import { WebSocket } from 'ws';
import type { ServerMessage } from '../protocol/messages.js';

export interface ClientEntry {
  ws: WebSocket;
  name: string;
  isAlive: boolean;
}

export class ClientRegistry {
  private readonly clients = new Map<string, ClientEntry>();
  private readonly socketToId = new WeakMap<WebSocket, string>();

  register(id: string, name: string, ws: WebSocket): void {
    const existing = this.clients.get(id);
    if (existing && existing.ws !== ws) {
      this.socketToId.delete(existing.ws);
      if (existing.ws.readyState === WebSocket.OPEN) {
        existing.ws.close(1000, 'Replaced by new connection');
      }
    }

    this.clients.set(id, { ws, name, isAlive: true });
    this.socketToId.set(ws, id);
  }

  unregisterBySocket(ws: WebSocket): string | undefined {
    const id = this.socketToId.get(ws);
    if (!id) return undefined;

    this.socketToId.delete(ws);
    const current = this.clients.get(id);
    if (current?.ws === ws) {
      this.clients.delete(id);
    }
    return id;
  }

  getIdBySocket(ws: WebSocket): string | undefined {
    return this.socketToId.get(ws);
  }

  markAlive(ws: WebSocket): void {
    const id = this.socketToId.get(ws);
    if (!id) return;
    const entry = this.clients.get(id);
    if (entry && entry.ws === ws) {
      entry.isAlive = true;
    }
  }

  sweepDeadConnections(): boolean {
    let removedAny = false;
    for (const [id, entry] of this.clients.entries()) {
      if (!entry.isAlive) {
        this.socketToId.delete(entry.ws);
        this.clients.delete(id);
        entry.ws.terminate();
        removedAny = true;
        continue;
      }

      entry.isAlive = false;
      if (entry.ws.readyState === WebSocket.OPEN) {
        entry.ws.ping();
      }
    }
    return removedAny;
  }

  getUsersList(): Array<{ id: string; name: string }> {
    return Array.from(this.clients.entries()).map(([id, entry]) => ({
      id,
      name: entry.name,
    }));
  }

  sendTo(targetId: string, message: ServerMessage): void {
    const target = this.clients.get(targetId);
    if (!target || target.ws.readyState !== WebSocket.OPEN) return;
    target.ws.send(JSON.stringify(message));
  }

  broadcast(message: ServerMessage): void {
    const payload = JSON.stringify(message);
    for (const { ws } of this.clients.values()) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(payload);
      }
    }
  }

  broadcastExcept(excludeId: string, message: ServerMessage): void {
    const payload = JSON.stringify(message);
    for (const [id, { ws }] of this.clients.entries()) {
      if (id !== excludeId && ws.readyState === WebSocket.OPEN) {
        ws.send(payload);
      }
    }
  }
}
