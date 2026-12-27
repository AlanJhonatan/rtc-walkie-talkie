# SERVER-ARCH.md — WebSocket Server Architecture (Node.js + TypeScript)

## 1. Stack & Philosophy
- **Runtime:** Node.js + TypeScript (ESM).
- **Transport:** `node:https` + raw `ws` (no heavy frameworks like Socket.IO to keep latency minimal for WebRTC / PTT signaling).
- **Contract Validation:** `zod` (`z.discriminatedUnion`) enforced at the entry boundary to guarantee runtime type safety.

---

## 2. Folder Structure

```text
server/
├── server.ts                 # Entrypoint: starts HTTPS, WebSocketServer, Heartbeat, and attaches the router
├── protocol/
│   └── messages.ts           # Zod schemas (ClientMessage) and outgoing types (ServerMessage)
├── state/
│   └── client-registry.ts    # Manages active connections (O(1) Map + WeakMap) and broadcasts
└── handlers/                 # Each feature isolated by message domain
    ├── register.handler.ts   # Join, presence updates, and operator list
    ├── signaling.handler.ts  # Relay for Offer, Answer, and ICE Candidates (WebRTC)
    └── ptt.handler.ts        # Push-to-Talk radio events (ptt-start, ptt-stop)
```

---

## 3. Implementation Rules

### 3.1 Protocol & Validation (`protocol/messages.ts`)
- **No type casting (`as ClientMessage`)** on incoming network payloads.
- Every incoming message from a client must be validated using `clientMessageSchema.safeParse(json)`. Invalid or malformed payloads are silently dropped before reaching any handler.
- Always add new events by extending `z.discriminatedUnion('type', [...])` so the router `switch` automatically narrows down payload fields.

```typescript
import { z } from 'zod';

export const clientMessageSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('register'),
    id: z.string().min(1).max(64),
    name: z.string().trim().min(1).max(40),
  }),
  z.object({
    type: z.literal('offer'),
    to: z.string().min(1),
    payload: z.unknown(),
  }),
  z.object({
    type: z.literal('answer'),
    to: z.string().min(1),
    payload: z.unknown(),
  }),
  z.object({
    type: z.literal('ice-candidate'),
    to: z.string().min(1),
    payload: z.unknown(),
  }),
  z.object({
    type: z.literal('ptt-start'),
    to: z.string().min(1).optional(),
  }),
  z.object({
    type: z.literal('ptt-stop'),
    to: z.string().min(1).optional(),
  }),
]);

export type ClientMessage = z.infer<typeof clientMessageSchema>;

export type ServerMessage =
  | { type: 'users-list'; users: Array<{ id: string; name: string }> }

  | { type: 'offer' | 'answer' | 'ice-candidate'; from: string; payload: unknown }
  | { type: 'ptt-start' | 'ptt-stop'; from: string };
```

### 3.2 State Management (`state/client-registry.ts`)
- **$O(1)$ Lookups:** Maintain a `Map<string, ClientEntry>` (lookup by `id`) synchronized with a `WeakMap<WebSocket, string>` (reverse lookup by socket) to avoid linear iterations on every signaling or audio packet.
- **Sender Authentication:** Never trust a `from` field sent in the client payload; always inject it server-side using `registry.getIdBySocket(ws)`.
- **Zombie Connection Protection (Mobile):** Because 4G/5G mobile connections frequently drop without triggering a `close` event, the registry must run a `ping/pong` (`isAlive`) heartbeat loop and terminate unresponsive sockets.

### 3.3 Feature Handlers (`handlers/*.handler.ts`)
- **Single Responsibility:** Each file in `handlers/` exports focused functions receiving only `(msg, senderId, registry)`.
- **Pre-Registration Guard:** The router in `server.ts` only dispatches to feature handlers if `registry.getIdBySocket(ws)` returns a valid `senderId` (requiring `register` as the first message on a connection).
- **Adding New Features:** To add a new feature (e.g., rooms/channels, battery status, audio), strictly follow this order:
  1. Add incoming and outgoing schemas to `protocol/messages.ts`.
  2. Add any required state methods to `state/client-registry.ts`.
  3. Create `handlers/<feature>.handler.ts` and register the `case` in the `server.ts` `switch`.
