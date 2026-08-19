import { definePodStore } from './definePodStore.ts';

export interface WhiteboardPodState {
  tool: 'pointer' | 'pen' | 'shape' | 'text';
  strokeColor: string;
  strokeWidth: number;
  shapes: unknown[];
  drawingEnabledFor: 'hosts' | 'presenters' | 'everyone';
}

/** Whiteboard pod store — the panel itself is intentionally empty. */
export const useWhiteboardPodStore = definePodStore<WhiteboardPodState>('whiteboard', () => ({
  tool: 'pointer',
  strokeColor: '#38bdf8',
  strokeWidth: 3,
  shapes: [],
  drawingEnabledFor: 'hosts'
}));
