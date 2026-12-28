import type { ClientMessage } from '../protocol/messages.js';
import type { ClientRegistry } from '../state/client-registry.js';

type PttMessage = Extract<ClientMessage, { type: 'ptt-start' | 'ptt-stop' }>;

export function handlePtt(
  msg: PttMessage,
  senderId: string,
  registry: ClientRegistry,
): void {
  const channelId = registry.getChannelByUser(senderId);
  if (!channelId) return;

  registry.broadcastToChannel(
    channelId,
    {
      type: msg.type,
      from: senderId,
    },
    senderId,
  );
}
