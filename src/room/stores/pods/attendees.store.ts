import { definePodStore } from './definePodStore.ts';

export interface AttendeesPodState {
  attendees: unknown[];
  groupBy: 'role' | 'status' | 'none';
  showStatusIcons: boolean;
}

/** Attendees pod store — the panel itself is intentionally empty. */
export const useAttendeesPodStore = definePodStore<AttendeesPodState>('attendees', () => ({
  attendees: [],
  groupBy: 'role',
  showStatusIcons: true
}));
