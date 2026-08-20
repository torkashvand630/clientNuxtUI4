<script setup lang="ts">
import { computed } from 'vue';
import type { DropdownMenuItem } from '@nuxt/ui';

import { useLayoutMStore } from '@/room/stores/layout.store.ts';
import { podRegistry, podTypes } from '@/room/stores/podRegistry.ts';
import { useViewport } from '@/room/composables/useViewport.ts';
import type { PodZone } from '@/room/types/pod.ts';
import { HugeiconsIcon } from '@hugeicons/vue'
 import { icons} from '@iconify-json/uil'
import {CloudUploadIcon, PencilEdit02Icon} from "@hugeicons/core-free-icons";
import { useDark, useToggle } from '@vueuse/core'
import { STATUS_LIST, STATUS_MAP } from '@/room/types'
import { useRoom } from '@/room/composables/useRoom.ts'
import {useUsersStore} from "@/room/users/usersStore.ts";
import UserAndChatBtn from "@/room/component/userAndChatBtn.vue";
import ActionMenu from "@/room/component/actionMenu.vue";
import MainToolbar from "@/room/component/mainToolbar.vue";
import RtcToolbar from "@/room/webrtc/rtcToolbar.vue";
import StageMenuBtn from "@/room/components/stageMenuBtn.vue";
//import Config from "@/room/components/config.vue";
const { meeting, attendees, chat, layout, leave, endMeeting } = useRoom()

// const isDark = useDark()
// const toggleDark = useToggle(isDark)

//const layout = useLayoutStore();
const { isCompact, isMobile } = useViewport();

/** Dropdown 1 — select / focus an open pod. */
const selectPodItems = computed<DropdownMenuItem[][]>(() => [
  layout.allPods.map((pod) => ({
    label: pod.title,
    icon: podRegistry[pod.type].icon,
    kbds: undefined,
    trailingIcon: layout.activePodId === pod.id ? 'i-lucide-check' : undefined,
    onSelect: () => layout.setActivePod(pod.id)
  }))
]);

/** Dropdowns 2 & 3 — add a pod to the stage / to the side pods. */
const addItems = (zone: PodZone): DropdownMenuItem[][] => [
  podTypes.map((type) => {
    const meta = podRegistry[type];
    const used = layout.typeUsage[type] ?? 0;
    return {
      label: used ? `${meta.label} (${used})` : meta.label,
      icon: meta.icon,
      disabled: zone === 'stage' ? layout.isStageFull : layout.isSideFull,
      onSelect: () => {
        if(zone === 'drawer') {
          layout.addMobilePod(type)
          layout.drawer=true
        }
        else  layout.addPod(type, zone)
      }
    };
  })
];

const stageItems = computed(() => addItems('stage'));
const sideItems = computed(() => addItems('side'));
const drawerItems = computed(() => addItems('drawer'));
/** Dropdown 4 — layout actions. */
const layoutItems = computed<DropdownMenuItem[][]>(() => [
  [
    {
      label: layout.sideVisible ? 'Hide side pods' : 'Show side pods',
      icon: 'i-lucide-panel-right',
      onSelect: () => layout.toggleSide()
    },
    {
      label: layout.stageHorizontal ? 'Stage: side by side' : 'Stage: stacked',
      icon: layout.stageHorizontal ? 'i-lucide-columns-2' : 'i-lucide-rows-2',
      disabled: layout.compact,
      onSelect: () => layout.toggleStageDirection()
    }
  ],
  [
    {
      label: 'Restore maximized pod',
      icon: 'i-lucide-minimize-2',
      disabled: !layout.maximizedPodId,
      onSelect: () => layout.maximizedPodId && layout.toggleMaximize(layout.maximizedPodId)
    },
    {
      label: 'Reset layout',
      icon: 'i-lucide-rotate-ccw',
      color: 'error' as const,
      onSelect: () => layout.resetLayout()
    }
  ]
]);
const me = computed(() => attendees.self!)
const statusMeta = computed(() => (me.value?.status !== 'none' ? STATUS_MAP[me.value.status] : null))
const statusItems = computed<DropdownMenuItem[][]>(() => [
  STATUS_LIST.filter(s => !s.transient).map(s => ({
    label: s.label,
    icon: s.icon,
    type: 'checkbox' as const,
    checked: me.value?.status === s.value,
    onSelect: () => attendees.toggleStatus(me.value.id, s.value)
  })),
  STATUS_LIST.filter(s => s.transient).map(s => ({
    label: s.label,
    icon: s.icon,
    onSelect: () => attendees.setStatus(me.value.id, s.value)
  })),
  [{ label: 'Clear my status', icon: 'i-lucide-eraser', onSelect: () => attendees.clearStatus(me.value.id) }]
])
</script>

<template>
  <div v-if="!useUsersStore().me.IsRecorder" class="topbar   !ps-2.5">
    <div class="topbar-container">

<!--      <user-and-chat-btn />-->

      <main-toolbar />
      <stage-menu-btn />
      <rtc-toolbar />
      <action-menu />


    </div>
  </div>
  <div v-else style="display: none"
    class="z-40 flex shrink-0 flex-wrap items-center gap-2   box-header  px-2 py-2 backdrop-blur sm:px-3"
  >
    <div class="flex min-w-0 items-center gap-2 pr-1">
      <span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-600 text-white">
        <UIcon name="i-lucide-radio-tower" class="size-4" />
      </span>
      <div class="min-w-0 leading-tight">
        <p class="truncate text-sm font-semibold  ">ConnectLite</p>
        <p class="hidden truncate text-[11px]  sm:block">{{ layout.meetingName }}</p>
      </div>
    </div>

    <div class="mx-1 hidden h-6 w-px  sm:block" />

    <nav class="flex flex-1 flex-wrap items-center gap-1.5" aria-label="Pod controls">
<!--      <UserMenu collapsed="true" />-->
<!--      <u-icon :name="icons.icons['0-plus']"></u-icon>-->
      <UIcon name="uil:github" />
      cc
<!--      <config/>-->
      <UDropdownMenu :items="statusItems" :content="{ align: 'start', side: 'top' }">
        <UButton color="neutral" variant="subtle" size="md"   trailing-icon="i-lucide-chevron-up">
          <span v-if="statusMeta" class="text-base leading-none">{{ statusMeta.emoji }}</span>
          <UIcon v-else name="i-lucide-smile-plus" class="size-4" />
          <span class="hidden text-xs lg:inline">{{ statusMeta?.label ?? 'Status' }}</span>
        </UButton>
      </UDropdownMenu>
      <!-- select pod -->
      <UDropdownMenu :items="selectPodItems" :content="{ align: 'start' }">
        <UButton
            color="neutral" variant="subtle"
          icon="i-lucide-layers"

          :label="isMobile ? undefined : 'Pods'"
        />
      </UDropdownMenu>

      <!-- add pod to stage -->
      <UDropdownMenu :items="stageItems" :content="{ align: 'start' }">
        <UButton
          icon="i-lucide-plus"
          variant="outline"
          trailing-icon="i-lucide-chevron-down"
          :label="isCompact ? undefined : 'Add to Stage'"
        />
      </UDropdownMenu>

      <!-- add pod to side pods -->
      <UDropdownMenu :items="sideItems" :content="{ align: 'start' }">
        <UButton
          icon="i-lucide-panel-right-open"
          variant="outline"
          trailing-icon="i-lucide-chevron-down"
          :label="isCompact ? undefined : 'Add to Side'"
        >

        </UButton>
      </UDropdownMenu>
      <UDropdownMenu :items="drawerItems" :content="{ align: 'start' }">
        <UButton
            icon="i-lucide-panel-right-open"
            variant="outline"
            trailing-icon="i-lucide-chevron-down"
            :label="isCompact ? undefined : 'Add to drawer'"
        >
        </UButton>
      </UDropdownMenu>
<!--      <UButton-->
<!--          color="neutral"-->
<!--          size="md"-->
<!--          variant="outline"-->
<!--          :label="isCompact ? undefined : 'Add to Side'"-->
<!--          @click="toggleDark()"-->
<!--      >-->
<!--        <HugeiconsIcon :icon="CloudUploadIcon" :size="20"   />-->
<!--      </UButton>-->
      <HugeiconsIcon :icon="CloudUploadIcon" :size="24" color="currentColor" :strokeWidth="1.5" />
      <HugeiconsIcon :icon="CloudUploadIcon" :size="22"   />
      jjj
      <HugeiconsIcon :icon="PencilEdit02Icon" :size="22" />
      <!-- layout -->
      <UDropdownMenu :items="layoutItems" :content="{ align: 'start' }">
        <UButton
          icon="i-lucide-sliders-horizontal"
          color="neutral"
          variant="outline"
          trailing-icon="i-lucide-chevron-down"
          :label="isCompact ? undefined : 'Layout'"
        />
      </UDropdownMenu>
    </nav>

    <div class="flex items-center gap-1.5">
      <UBadge color="neutral" variant="subtle" class="hidden md:inline-flex">
        {{ layout.podCount }} pods
      </UBadge>
      <UButton
        icon="i-lucide-panel-right"
        color="neutral"
        variant="outline"
        :aria-pressed="layout.sideVisible"
        aria-label="Toggle side pods"
        @click="layout.toggleSide()"
      />
      <UButton icon="i-lucide-log-out" color="error" :label="isCompact ? undefined : 'Leave'" />
    </div>
  </div>
</template>
