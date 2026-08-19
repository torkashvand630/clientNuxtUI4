import { definePodStore } from './definePodStore.ts';

export interface PollPodState {
  question: string;
  options: string[];
  votes: Record<string, number>;
  open: boolean;
  resultsVisible: boolean;
}

/** Poll pod store — the panel itself is intentionally empty. */
export const usePollPodStore = definePodStore<PollPodState>('poll', () => ({
  question: '',
  options: [],
  votes: {},
  open: false,
  resultsVisible: false
}));
