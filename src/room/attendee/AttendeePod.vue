<script setup lang="ts">
import {computed} from 'vue'
import type {DropdownMenuItem} from '@nuxt/ui'
import type {AttendeeSort, RoleFilter} from '@/room/stores/attendee.store.ts'
import {ROLE_META} from '@/room/types'
import {useAttendeeStore} from '@/room/stores/attendee.store.ts'
import {useMeetingStore} from '@/room/stores/meeting.store.ts'
import AttendeeRow from '@/room/attendee/AttendeeRow.vue'
import type {PodInstance, PodZone} from "@/room/types/pod.ts";
import MyFrame from "@/room/components/myFrame.vue";

const props = defineProps<{
  pod: PodInstance;
  zone: PodZone;
}>();
const attendees = useAttendeeStore()
const meeting = useMeetingStore()

const filterItems = computed<DropdownMenuItem[][]>(() => [
  (['all', 'host', 'presenter', 'participant'] as RoleFilter[]).map(value => ({
    label: value === 'all' ? 'Everyone' : ROLE_META[value].plural,
    icon: value === 'all' ? 'i-lucide-users' : ROLE_META[value].icon,
    type: 'checkbox' as const,
    checked: attendees.roleFilter === value,
    onSelect: () => (attendees.roleFilter = value)
  })),
  (
      [
        ['role', 'Sort by role', 'i-lucide-crown'],
        ['name', 'Sort by name', 'i-lucide-arrow-down-a-z'],
        ['status', 'Sort by status', 'i-lucide-hand'],
        ['joined', 'Sort by join time', 'i-lucide-clock']
      ] as [AttendeeSort, string, string][]
  ).map(([value, label, icon]) => ({
    label,
    icon,
    type: 'checkbox' as const,
    checked: attendees.sortBy === value,
    onSelect: () => (attendees.sortBy = value)
  })),
  [
    {
      label: attendees.groupByRole ? 'Ungroup roles' : 'Group by role',
      icon: 'i-lucide-layers',
      onSelect: () => (attendees.groupByRole = !attendees.groupByRole)
    }
  ]
])

const hostItems = computed<DropdownMenuItem[][]>(() => [
  [
    {label: 'Mute everyone', icon: 'i-lucide-mic-off', onSelect: () => attendees.muteEveryone()},
    {label: 'Lower all hands', icon: 'i-lucide-hand', onSelect: () => attendees.lowerAllHands()},
    {label: 'Clear all statuses', icon: 'i-lucide-eraser', onSelect: () => attendees.clearAllStatuses()}
  ],
  [
    {
      label: meeting.options.statusEnabled ? 'Disable attendee statuses' : 'Enable attendee statuses',
      icon: 'i-lucide-smile-plus',
      onSelect: () => meeting.toggleOption('statusEnabled')
    },
    {
      label: meeting.options.privateChatEnabled ? 'Disable private chat' : 'Enable private chat',
      icon: 'i-lucide-message-square-dot',
      onSelect: () => meeting.toggleOption('privateChatEnabled')
    }
  ],
  [{label: 'Invite a demo attendee', icon: 'i-lucide-user-plus', onSelect: () => attendees.inviteRandom()}]
])
</script>

<template>
  <my-frame :pod="pod" :zone="zone">

    <template v-slot:toolbar>
      aa
    </template>
    <template v-slot:default>
      <div class="flex h-full min-h-0 flex-col">
        <!-- toolbar -->
        <div class="flex shrink-0 items-center gap-1   border-default px-1.5 py-1.5">
          <UInput
              v-model="attendees.query"
              size="xs"
              icon="i-lucide-search"
              placeholder="Find attendee"
              class="min-w-0 flex-1"
              :ui="{ base: 'w-full' }"
          >
            <template v-if="attendees.query" #trailing>
              <UButton
                  icon="i-lucide-x"
                  size="xs"
                  variant="link"
                  color="neutral"
                  aria-label="Clear search"
                  @click="attendees.query = ''"
              />
            </template>
          </UInput>

          <UDropdownMenu :items="filterItems" :content="{ align: 'end' }">
            <UButton icon="i-lucide-filter" size="xs" variant="ghost" color="neutral" aria-label="Filter and sort"/>
          </UDropdownMenu>

          <UDropdownMenu v-if="attendees.isHost" :items="hostItems" :content="{ align: 'end' }">
            <UButton icon="i-lucide-shield-check" size="xs" variant="ghost" color="neutral" aria-label="Host controls"/>
          </UDropdownMenu>
        </div>

        <!-- raised hands queue -->
        <div
            v-if="attendees.raisedHands.length"
            class="flex shrink-0 items-center gap-1.5   border-default bg-warning/10 px-2 py-1.5"
        >
          <UIcon name="i-lucide-hand" class="size-3.5 shrink-0 text-warning"/>
          <p class="min-w-0 flex-1 truncate text-xs text-warning">
            {{ attendees.raisedHands.length }} raised hand{{ attendees.raisedHands.length > 1 ? 's' : '' }}:
            {{ attendees.raisedHands.map(a => a.name.split(' ')[0]).join(', ') }}
          </p>
          <UButton
              v-if="attendees.isHost"
              size="xs"
              variant="ghost"
              color="warning"
              label="Lower all"
              @click="attendees.lowerAllHands()"
          />
        </div>

        <!-- roster -->
        <div class="pod-scroll min-h-0 flex-1 overflow-y-auto px-1 py-1">
          <template v-if="attendees.groupByRole">
            <section v-for="group in attendees.grouped" :key="group.role" class="pb-1.5">
              <h3 class="flex items-center gap-1.5 px-1.5 py-1 text-xs font-medium uppercase tracking-wide text-dimmed">
                <UIcon :name="group.meta.icon" class="size-3"/>
                {{ group.meta.plural }}
                <span class="text-dimmed">({{ group.people.length }})</span>
              </h3>
              <AttendeeRow v-for="person in group.people" :key="person.id" :attendee="person"/>
            </section>
          </template>

          <template v-else>
            <AttendeeRow v-for="person in attendees.filtered" :key="person.id" :attendee="person"/>
          </template>

          <p v-if="!attendees.filtered.length" class="px-2 py-6 text-center text-sm text-muted">
            No attendee matches your filters.
          </p>
        </div>

        <!-- footer -->
        <div class="flex shrink-0 items-center gap-2   border-default px-2 py-1.5 text-xs text-muted">
      <span class="flex items-center gap-1">
        <UIcon name="i-lucide-users" class="size-3.5"/>
        {{ attendees.total }}
      </span>
          <span class="text-dimmed">·</span>
          <span>{{ attendees.counts.host }} host · {{
              attendees.counts.presenter
            }} pres · {{ attendees.counts.participant }} part</span>
          <UButton
              v-if="attendees.isHost"
              class="ml-auto"
              icon="i-lucide-user-plus"
              size="xs"
              variant="ghost"
              color="neutral"
              label="Invite"
              @click="attendees.inviteRandom()"
          />
        </div>
      </div>
    </template>
  </my-frame>
</template>
