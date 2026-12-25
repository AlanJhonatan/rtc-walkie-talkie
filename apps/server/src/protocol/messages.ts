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
