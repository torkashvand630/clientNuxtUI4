import { definePodStore } from './definePodStore.ts';

export interface QaPodState {
  questions: unknown[];
  filter: 'all' | 'open' | 'answered';
  moderated: boolean;
}

/** Q&A pod store — the panel itself is intentionally empty. */
export const useQaPodStore = definePodStore<QaPodState>('qa', () => ({
  questions: [],
  filter: 'open',
  moderated: true
}));
