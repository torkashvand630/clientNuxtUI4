import { definePodStore } from './definePodStore.ts';

export interface NotesPodState {
  content: string;
  fontSize: number;
  editable: boolean;
  savedAt: number | null;
}

/** Notes pod store — the panel itself is intentionally empty. */
export const useNotesPodStore = definePodStore<NotesPodState>('notes', () => ({
  content: '',
  fontSize: 14,
  editable: true,
  savedAt: null
}));
