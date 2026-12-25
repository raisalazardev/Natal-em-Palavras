import type { Message } from '../types';

export function pickMessage(
  messages: readonly Message[],
  currentId?: string | null,
  random?: () => number,
): Message;
