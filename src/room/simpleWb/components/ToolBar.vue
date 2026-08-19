<script setup lang="ts">
import { computed } from 'vue'
import ToolButton from './ToolButton.vue'
import type { ToolId } from '@/room/simpleWb/types'
import {
  BrushIcon,
  CursorIcon,
  EllipseIcon,
  EraserIcon,
  HandIcon,
  LineIcon,
  PencilIcon,
  RectangleIcon,
  TextIcon
} from '../icons.ts'
import type { IconArray } from '@hugeicons/vue'
import {useSimpleWbStore} from "@/room/simpleWb/simpleWbStore.ts";

const props = defineProps<{ tool: ToolId }>()
const emit = defineEmits<{ 'update:tool': [ToolId] }>()

interface ToolSpec {
  id: ToolId
  label: string
  icon: IconArray
  shortcut: string
}

/** Grouped so the toolbar can render separators between logical clusters. */
const groups: ToolSpec[][] = [
  [
    { id: 'select', label: 'Select', icon: CursorIcon as IconArray, shortcut: 'V' },
    { id: 'pan', label: 'Pan', icon: HandIcon as IconArray, shortcut: 'H' }
  ],
  [
    { id: 'freehand', label: 'Freehand', icon: PencilIcon as IconArray, shortcut: 'P' },
    { id: 'brush', label: 'Brush', icon: BrushIcon as IconArray, shortcut: 'B' }
  ],
  [
    { id: 'line', label: 'Line', icon: LineIcon as IconArray, shortcut: 'L' },
    { id: 'rect', label: 'Rectangle', icon: RectangleIcon as IconArray, shortcut: 'R' },
    { id: 'ellipse', label: 'Ellipse', icon: EllipseIcon as IconArray, shortcut: 'O' }
  ],
  [
    { id: 'text', label: 'Text', icon: TextIcon as IconArray, shortcut: 'T' },
    { id: 'eraser', label: 'Eraser', icon: EraserIcon as IconArray, shortcut: 'E' }
  ]
]

const activeTool = computed(() => useSimpleWbStore().toolId)
</script>

<template>
  <nav class="toolbar surface-panel" aria-label="Drawing tools">
    <template v-for="(group, groupIndex) in groups" :key="groupIndex">
      <div class="toolbar-group" role="group">
        <ToolButton
          v-for="spec in group"
          :key="spec.id"
          :icon="spec.icon"
          :label="spec.label"
          :shortcut="spec.shortcut"
          :active="useSimpleWbStore().toolId === spec.id"
          @click="emit('update:tool', spec.id)"
        />
      </div>
      <span v-if="groupIndex < groups.length - 1" class="toolbar-divider" aria-hidden="true" />
    </template>
  </nav>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.3rem;
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: 0.125rem;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  margin: 0 0.2rem;
  background: var(--app-border);
}

/* On phones the toolbar becomes a horizontal strip that scrolls. */
@media (max-width: 720px) {
  .toolbar {
    max-width: calc(100vw - 1.5rem);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .toolbar::-webkit-scrollbar {
    display: none;
  }
}
</style>
