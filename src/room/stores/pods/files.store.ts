import { definePodStore } from './definePodStore.ts';

export interface FilesPodState {
  files: unknown[];
  uploading: boolean;
  selectedFileId: string | null;
}

/** Files pod store — the panel itself is intentionally empty. */
export const useFilesPodStore = definePodStore<FilesPodState>('files', () => ({
  files: [],
  uploading: false,
  selectedFileId: null
}));
