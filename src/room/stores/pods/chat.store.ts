import { definePodStore } from './definePodStore.ts';

export interface ChatPodState {
  messages: unknown[];
  draft: string;
  unread: number;
  privateChatEnabled: boolean;
}

/** Chat pod store — the panel itself is intentionally empty. */
export const useChatPodStore = definePodStore<ChatPodState>('chat', () => ({
  messages: [],
  draft: '',
  unread: 0,
  privateChatEnabled: true
}));
