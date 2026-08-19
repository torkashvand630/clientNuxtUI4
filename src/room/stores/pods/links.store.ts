import { definePodStore } from './definePodStore.ts';

export interface LinksPodState {
  links: unknown[];
  openInNewTab: boolean;
  selectedLinkId: string | null;
}

/** Web links pod store — the panel itself is intentionally empty. */
export const useLinksPodStore = definePodStore<LinksPodState>('links', () => ({
  links: [],
  openInNewTab: true,
  selectedLinkId: null
}));
