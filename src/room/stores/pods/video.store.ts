import { definePodStore } from './definePodStore.ts';

export interface VideoPodState {
  streams: unknown[];
  layout: 'grid' | 'spotlight' | 'filmstrip';
  cameraOn: boolean;
  micOn: boolean;
  pinnedStreamId: string | null;
}

/** Video pod store — the panel itself is intentionally empty. */
export const useVideoPodStore = definePodStore<VideoPodState>('video', () => ({
  streams: [],
  layout: 'grid',
  cameraOn: false,
  micOn: false,
  pinnedStreamId: null
}));
