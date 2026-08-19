import { defineStore } from 'pinia';
import type { PodInstanceState, PodType } from '@/room/types/pod.ts';

export interface PodStoreState<TExtra extends object> {
  type: PodType;
  instances: Record<string, PodInstanceState & TExtra>;
  lastTouchedId: string | null;
}

/**
 * Factory used by every pod store file.
 *
 * One Pinia store per pod TYPE (own file), one entry per pod INSTANCE.
 * The layout store only knows about placement — never about pod content.
 */
export function definePodStore<TExtra extends object>(type: PodType, makeState: () => TExtra) {
  return defineStore(`pod:${type}`, {
    state: (): PodStoreState<TExtra> => ({
      type,
      instances: {},
      lastTouchedId: null
    }),

    getters: {
      ids: (state): string[] => Object.keys(state.instances),
      count: (state): number => Object.keys(state.instances).length,
      byId: (state) => (id: string): (PodInstanceState & TExtra) | null => state.instances[id] ?? null
    },

    actions: {
      ensure(id: string): PodInstanceState & TExtra {
        if (!this.instances[id]) {
          this.instances[id] = {
            id,
            type,
            createdAt: Date.now(),
            status: 'idle',
            ...makeState()
          } as PodInstanceState & TExtra;
        }
        this.lastTouchedId = id;
        return this.instances[id]!;
      },

      patch(id: string, patch: Partial<PodInstanceState & TExtra>): void {
        const instance = this.instances[id];
        if (!instance) return;
        Object.assign(instance, patch);
        this.lastTouchedId = id;
      },

      destroy(id: string): void {
        delete this.instances[id];
        if (this.lastTouchedId === id) this.lastTouchedId = null;
      },

      reset(): void {
        this.instances = {};
        this.lastTouchedId = null;
      }
    }
  });
}
