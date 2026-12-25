import type { ClientMessage } from '../protocol/messages.js';
import type { ClientRegistry } from '../state/client-registry.js';

type SignalingMessage = Extract<
  ClientMessage,
  { type: 'offer' | 'answer' | 'ice-candidate' }
>;

export function handleSignaling(
  msg: SignalingMessage,
  senderId: string,
  registry: ClientRegistry,
): void {
  registry.sendTo(msg.to, {
    type: msg.type,
    from: senderId,
    payload: msg.payload,
  });
}
