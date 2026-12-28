import type { ClientMessage } from '../protocol/messages.js';
import type { ClientRegistry } from '../state/client-registry.js';

type JoinChannelMessage = Extract<ClientMessage, { type: 'join-channel' }>;

export function handleJoinChannel(
  msg: JoinChannelMessage,
  senderId: string,
  registry: ClientRegistry,
): void {
  const result = registry.joinChannel(senderId, msg.channelId, msg.password);
  if (!result.ok) {
    registry.sendTo(senderId, {
      type: 'channel-error',
      message: result.error,
    });
    return;
  }

  registry.sendTo(senderId, {
    type: 'channel-joined',
    channelId: msg.channelId,
  });

  if (result.previousChannelId && result.previousChannelId !== msg.channelId) {
    registry.broadcastToChannel(result.previousChannelId, {
      type: 'users-list',
      users: registry.getUsersInChannel(result.previousChannelId),
    });
  }

  registry.broadcastToChannel(msg.channelId, {
    type: 'users-list',
    users: registry.getUsersInChannel(msg.channelId),
  });

  registry.broadcast({
    type: 'channels-list',
    channels: registry.getChannelsSummary(),
  });
}

export function handleLeaveChannel(
  senderId: string,
  registry: ClientRegistry,
): void {
  const previousChannelId = registry.leaveChannel(senderId);
  if (!previousChannelId) return;

  registry.broadcastToChannel(previousChannelId, {
    type: 'users-list',
    users: registry.getUsersInChannel(previousChannelId),
  });

  registry.broadcast({
    type: 'channels-list',
    channels: registry.getChannelsSummary(),
  });
}
