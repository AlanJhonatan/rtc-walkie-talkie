import { WebSocket } from 'ws';
import type { ChannelSummary, ServerMessage } from '../protocol/messages.js';

export interface ClientEntry {
  ws: WebSocket;
  name: string;
  isAlive: boolean;
  channelId?: string;
}

interface ChannelDefinition {
  id: string;
  code: string;
  name: string;
  description: string;
  locked: boolean;
}

export class ClientRegistry {
  private readonly clients = new Map<string, ClientEntry>();
  private readonly socketToId = new WeakMap<WebSocket, string>();
  private readonly channels = new Map<string, ChannelDefinition>();

  register(id: string, name: string, ws: WebSocket): void {
    const existing = this.clients.get(id);
    const previousChannelId = existing?.channelId;

    if (existing && existing.ws !== ws) {
      this.socketToId.delete(existing.ws);
      if (existing.ws.readyState === WebSocket.OPEN) {
        existing.ws.close(1000, 'Replaced by new connection');
      }
    }

    this.clients.set(id, { ws, name, isAlive: true, channelId: previousChannelId });
    this.socketToId.set(ws, id);
  }

  unregisterBySocket(ws: WebSocket): { id: string; channelId?: string } | undefined {
    const id = this.socketToId.get(ws);
    if (!id) return undefined;

    this.socketToId.delete(ws);
    const current = this.clients.get(id);
    const channelId = current?.channelId;
    if (current?.ws === ws) {
      this.clients.delete(id);
    }
    return { id, channelId };
  }

  getIdBySocket(ws: WebSocket): string | undefined {
    return this.socketToId.get(ws);
  }

  getChannelByUser(userId: string): string | undefined {
    return this.clients.get(userId)?.channelId;
  }

  joinChannel(
    userId: string,
    channelId: string,
    password?: string,
  ): { ok: true; previousChannelId?: string } | { ok: false; error: string } {
    const entry = this.clients.get(userId);
    if (!entry) return { ok: false, error: 'Client not registered' };

    let channel = this.channels.get(channelId);
    if (!channel) {
      channel = {
        id: channelId,
        code: channelId.toUpperCase(),
        name: channelId,
        description: '',
        locked: Boolean(password && password.trim().length > 0),
      };
      this.channels.set(channelId, channel);
    } else if (channel.locked && (!password || password.trim().length === 0)) {
      return { ok: false, error: 'Password required for private channel' };
    }

    const previousChannelId = entry.channelId;
    entry.channelId = channelId;
    return { ok: true, previousChannelId };
  }

  leaveChannel(userId: string): string | undefined {
    const entry = this.clients.get(userId);
    if (!entry) return undefined;
    const previousChannelId = entry.channelId;
    entry.channelId = undefined;
    if (previousChannelId && this.getUsersInChannel(previousChannelId).length === 0) {
      this.channels.delete(previousChannelId);
    }
    return previousChannelId;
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

  getUsersInChannel(channelId: string): Array<{ id: string; name: string }> {
    const users: Array<{ id: string; name: string }> = [];
    for (const [id, entry] of this.clients.entries()) {
      if (entry.channelId === channelId) {
        users.push({ id, name: entry.name });
      }
    }
    return users;
  }

  getChannelsSummary(): ChannelSummary[] {
    const counts = new Map<string, number>();
    for (const entry of this.clients.values()) {
      if (entry.channelId) {
        counts.set(entry.channelId, (counts.get(entry.channelId) ?? 0) + 1);
      }
    }

    return Array.from(this.channels.values()).map((ch) => ({
      ...ch,
      participantCount: counts.get(ch.id) ?? 0,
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

  broadcastToChannel(
    channelId: string,
    message: ServerMessage,
    excludeId?: string,
  ): void {
    const payload = JSON.stringify(message);
    for (const [id, entry] of this.clients.entries()) {
      if (
        entry.channelId === channelId &&
        id !== excludeId &&
        entry.ws.readyState === WebSocket.OPEN
      ) {
        entry.ws.send(payload);
      }
    }
  }
}
