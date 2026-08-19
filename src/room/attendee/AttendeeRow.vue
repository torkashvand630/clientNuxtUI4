<script setup lang="ts">
import { computed } from 'vue'
import type { DropdownMenuItem } from '@nuxt/ui'
import type { Attendee, Role } from '@/room/types'
import { ROLE_META, STATUS_MAP } from '@/room/types'
import { useAttendeeStore } from '@/room/stores/attendee.store.ts'
import { useChatMStore } from '@/room/stores/chat.store.ts'
import { useMeetingStore } from '@/room/stores/meeting.store.ts'
import { formatRelative } from '@/room/utils/format.ts'

const props = defineProps<{ attendee: Attendee; dense?: boolean }>()

const attendees = useAttendeeStore()
const chat = useChatMStore()
const meeting = useMeetingStore()

const status = computed(() => (props.attendee.status !== 'none' ? STATUS_MAP[props.attendee.status] : null))
const isMe = computed(() => props.attendee.isSelf)
const canPrivateChat = computed(
  () => !isMe.value && (attendees.isHost || meeting.options.privateChatEnabled)
)

const connectionMeta = {
  good: { icon: 'i-lucide-signal', class: 'text-success', label: 'Good connection' },
  fair: { icon: 'i-lucide-signal-medium', class: 'text-warning', label: 'Fair connection' },
  poor: { icon: 'i-lucide-signal-low', class: 'text-error', label: 'Poor connection' }
} as const

const items = computed<DropdownMenuItem[][]>(() => {
  const groups: DropdownMenuItem[][] = []

  groups.push([
    {
      label: isMe.value ? 'You' : props.attendee.name,
      type: 'label' as const
    }
  ])

  if (canPrivateChat.value) {
    groups.push([
      {
        label: 'Start private chat',
        icon: 'i-lucide-message-square-dot',
        onSelect: () => chat.openPrivateChannel(props.attendee.id)
      }
    ])
  }

  if (isMe.value) {
    groups.push([
      {
        label: props.attendee.micOn ? 'Mute myself' : 'Unmute myself',
        icon: props.attendee.micOn ? 'i-lucide-mic-off' : 'i-lucide-mic',
        onSelect: () => attendees.toggleMic(props.attendee.id)
      },
      {
        label: props.attendee.cameraOn ? 'Stop my camera' : 'Start my camera',
        icon: props.attendee.cameraOn ? 'i-lucide-video-off' : 'i-lucide-video',
        onSelect: () => attendees.toggleCamera(props.attendee.id)
      }
    ])
  }

  if (attendees.isHost) {
    groups.push(
      (['host', 'presenter', 'participant'] as Role[]).map(role => ({
        label: `Make ${ROLE_META[role].label}`,
        icon: ROLE_META[role].icon,
        type: 'checkbox' as const,
        checked: props.attendee.role === role,
        onSelect: () => attendees.setRole(props.attendee.id, role)
      }))
    )

    groups.push([
      {
        label: props.attendee.micOn ? 'Mute microphone' : 'Request to unmute',
        icon: props.attendee.micOn ? 'i-lucide-mic-off' : 'i-lucide-mic',
        onSelect: () => attendees.toggleMic(props.attendee.id)
      },
      {
        label: props.attendee.micBlocked ? 'Restore microphone rights' : 'Revoke microphone rights',
        icon: props.attendee.micBlocked ? 'i-lucide-unlock' : 'i-lucide-lock',
        onSelect: () => attendees.setMicBlocked(props.attendee.id, !props.attendee.micBlocked)
      },
      {
        label: 'Clear status',
        icon: 'i-lucide-eraser',
        disabled: props.attendee.status === 'none',
        onSelect: () => attendees.clearStatus(props.attendee.id)
      }
    ])

    if (!isMe.value) {
      groups.push([
        {
          label: 'Remove from room',
          icon: 'i-lucide-user-minus',
          color: 'error' as const,
          onSelect: () => attendees.removeAttendee(props.attendee.id)
        }
      ])
    }
  }

  return groups
})
</script>

<template>
  <div
    class="group flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-elevated/70"
    :class="{ 'bg-primary/5': isMe }"
  >
    <div class="relative shrink-0">
      <UAvatar
        :text="attendee.initials"
        :size="dense ? 'xs' : 'sm'"
        :class="attendee.speaking ? 'speaking-ring' : ''"
        :style="{ backgroundColor: `${attendee.color}26`, color: attendee.color }"
      />
      <span
        v-if="attendee.status === 'raise-hand'"
        class="absolute -right-1 -top-1 rounded-full bg-warning px-0.5 text-[10px] leading-4 text-inverted"
        aria-hidden="true"
      >✋</span>
    </div>

    <div class="min-w-0 flex-1">
      <p class="flex items-center gap-1 truncate text-sm leading-tight">
        <span class="truncate" :class="{ 'font-semibold': isMe }">{{ attendee.name }}</span>
        <span v-if="isMe" class="text-xs text-muted">(you)</span>
        <UIcon
          v-if="attendee.role !== 'participant'"
          :name="ROLE_META[attendee.role].icon"
          class="size-3 shrink-0"
          :class="attendee.role === 'host' ? 'text-warning' : 'text-primary'"
        />
      </p>
      <p class="flex items-center gap-1.5 truncate text-xs text-dimmed">
        <template v-if="status">
          <span>{{ status.emoji }}</span>
          <span class="truncate">{{ status.label }}</span>
          <span v-if="attendee.statusAt" class="hidden sm:inline">·</span>
          <span v-if="attendee.statusAt" class="hidden sm:inline">
            {{ formatRelative(attendee.statusAt, meeting.now.getTime()) }}
          </span>
        </template>
        <template v-else>
          <span>{{ ROLE_META[attendee.role].label }}</span>
          <span v-if="attendee.speaking" class="text-success">· speaking</span>
        </template>
      </p>
    </div>

    <div class="flex shrink-0 items-center gap-0.5 text-muted">
      <UTooltip :text="connectionMeta[attendee.connection].label">
        <UIcon
          :name="connectionMeta[attendee.connection].icon"
          class="size-3.5"
          :class="connectionMeta[attendee.connection].class"
        />
      </UTooltip>

      <UTooltip :text="attendee.micBlocked ? 'Microphone revoked' : attendee.micOn ? 'Microphone on' : 'Muted'">
        <UIcon
          :name="attendee.micBlocked ? 'i-lucide-mic-off' : attendee.micOn ? 'i-lucide-mic' : 'i-lucide-mic-off'"
          class="size-3.5"
          :class="attendee.micBlocked ? 'text-error' : attendee.micOn ? 'text-success' : 'text-dimmed'"
        />
      </UTooltip>

      <UIcon
        v-if="attendee.cameraOn"
        name="i-lucide-video"
        class="size-3.5 text-success"
        aria-label="Camera on"
      />

      <UDropdownMenu :items="items" :content="{ align: 'end' }">
        <UButton
          icon="i-lucide-ellipsis-vertical"
          size="xs"
          variant="ghost"
          color="neutral"
          class="opacity-0 focus-visible:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100"
          :aria-label="`Actions for ${attendee.name}`"
        />
      </UDropdownMenu>
    </div>
  </div>
</template>
