<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import type { DropdownMenuItem } from '@nuxt/ui'
import { useChatMStore } from '@/room/stores/chat.store.ts'
import { useAttendeeStore } from '@/room/stores/attendee.store.ts'
import { useMeetingStore } from '@/room/stores/meeting.store.ts'
import ChatMessageItem from '@/room/components/chat/ChatMessageItem.vue'
import ChatComposer from '@/room/components/chat/ChatComposer.vue'
import { formatTime } from '@/room/utils/format.ts'
import type {PodInstance, PodZone} from "@/room/types/pod.ts";
import MyFrame from "@/room/components/myFrame.vue";
const props = defineProps<{
  pod: PodInstance;
  zone: PodZone;
}>();
console.log(props);
const chat = useChatMStore()
const attendees = useAttendeeStore()
const meeting = useMeetingStore()
//const toast = useToast()

const scroller = ref<HTMLElement | null>(null)
const pinnedOpen = ref(false)
const stickToBottom = ref(true)

function onScroll() {
  const el = scroller.value
  if (!el) return
  stickToBottom.value = el.scrollHeight - el.scrollTop - el.clientHeight < 60
}

async function scrollToBottom(force = false) {
  if (!force && !stickToBottom.value) return
  await nextTick()
  const el = scroller.value
  if (el) el.scrollTop = el.scrollHeight
}

onMounted(() => scrollToBottom(true))

watch(() => chat.channelMessages.length, () => scrollToBottom())
watch(() => chat.activeChannelId, () => scrollToBottom(true))

function scrollToMessage(id: string) {
  document.getElementById(`msg-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const privateTargets = computed<DropdownMenuItem[]>(() => {
  const others = attendees.attendees.filter(a => !a.isSelf)
  if (!others.length) return [{ label: 'Nobody else is in the room', disabled: true }]
  return others.map(person => ({
    label: person.name,
    avatar: { text: person.initials },
    onSelect: () => chat.openPrivateChannel(person.id)
  }))
})

const menuItems = computed<DropdownMenuItem[][]>(() => [
  [
    {
      label: chat.timestampsVisible ? 'Hide timestamps' : 'Show timestamps',
      icon: 'i-lucide-clock',
      onSelect: () => (chat.timestampsVisible = !chat.timestampsVisible)
    },
    {
      label: chat.showPinnedOnly ? 'Show all messages' : 'Show pinned only',
      icon: 'i-lucide-pin',
      onSelect: () => (chat.showPinnedOnly = !chat.showPinnedOnly)
    }
  ],
  [
    {
      label: 'Copy transcript',
      icon: 'i-lucide-clipboard-copy',
      onSelect: async () => {
        try {
          await navigator.clipboard.writeText(chat.transcript())
          //toast.add({ title: 'Transcript copied', icon: 'i-lucide-clipboard-check', color: 'success' })
        } catch {
          //toast.add({ title: 'Clipboard unavailable', color: 'warning' })
        }
      }
    },
    {
      label: 'Unpin everything',
      icon: 'i-lucide-pin-off',
      disabled: !chat.pinnedMessages.length,
      onSelect: () => chat.unpinAll()
    }
  ],
  [
    {
      label: meeting.options.chatEnabled ? 'Disable participant chat' : 'Enable participant chat',
      icon: 'i-lucide-message-square-off',
      disabled: !attendees.isHost,
      onSelect: () => meeting.toggleOption('chatEnabled')
    },
    {
      label: 'Clear chat history',
      icon: 'i-lucide-eraser',
      color: 'error' as const,
      disabled: !attendees.isHost,
      onSelect: () => chat.clearChannel()
    }
  ]
])
</script>

<template>
  <my-frame :pod="pod" :zone="zone" >

    <template v-slot:toolbar>
      tt
    </template>
    <template v-slot:default>
      <div class="flex h-full min-h-0 flex-col">
        <!-- channels -->
        <div class="pod-scroll flex shrink-0 items-center gap-1 overflow-x-auto   px-1.5 py-1">
          <button
              v-for="channel in chat.channels"
              :key="channel.id"
              type="button"
              class="group flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors"
              :class="chat.activeChannelId === channel.id
          ? 'bg-primary/10 text-primary'
          : 'text-muted hover:bg-elevated'"
              @click="chat.setActiveChannel(channel.id)"
          >
            <UIcon :name="channel.kind === 'everyone' ? 'i-lucide-users' : 'i-lucide-lock'" class="size-3.5" />
            <span class="max-w-24 truncate">{{ channel.label }}</span>
            <UBadge
                v-if="chat.unreadByChannel[channel.id] && chat.activeChannelId !== channel.id"
                size="sm"
                color="primary"
                variant="solid"
            >
              {{ chat.unreadByChannel[channel.id] }}
            </UBadge>
            <UIcon
                v-if="channel.closable"
                name="i-lucide-x"
                class="size-3 opacity-50 hover:opacity-100"
                @click.stop="chat.closeChannel(channel.id)"
            />
          </button>

          <UDropdownMenu :items="privateTargets" :content="{ align: 'start' }">
            <UButton
                icon="i-lucide-plus"
                size="xs"
                variant="ghost"
                color="neutral"
                :disabled="!attendees.isHost && !meeting.options.privateChatEnabled"
                aria-label="Start a private chat"
            />
          </UDropdownMenu>

          <div class="ml-auto flex shrink-0 items-center gap-1">
            <UPopover>
              <UButton icon="i-lucide-search" size="xs" variant="ghost" color="neutral" aria-label="Search chat" />
              <template #content>
                <div class="w-56 p-1.5">
                  <UInput
                      v-model="chat.search"
                      size="xs"
                      icon="i-lucide-search"
                      placeholder="Search this conversation"
                      class="w-full"
                      autofocus
                  />
                </div>
              </template>
            </UPopover>

            <UDropdownMenu :items="menuItems" :content="{ align: 'end' }">
              <UButton icon="i-lucide-ellipsis-vertical" size="xs" variant="ghost" color="neutral" aria-label="Chat options" />
            </UDropdownMenu>
          </div>
        </div>

        <!-- pinned bar -->
        <div v-if="chat.pinnedMessages.length" class="shrink-0   bg-warning/10">
          <button
              type="button"
              class="flex w-full items-center gap-1.5 px-2 py-1.5 text-left"
              :aria-expanded="pinnedOpen"
              @click="pinnedOpen = !pinnedOpen"
          >
            <UIcon name="i-lucide-pin" class="size-3.5 shrink-0 text-warning" />
            <span class="min-w-0 flex-1 truncate text-xs text-warning">
          <template v-if="!pinnedOpen">
            {{ chat.pinnedMessages[0]?.authorName }}: {{ chat.pinnedMessages[0]?.body }}
          </template>
          <template v-else>
            {{ chat.pinnedMessages.length }} pinned message{{ chat.pinnedMessages.length > 1 ? 's' : '' }}
          </template>
        </span>
            <UBadge size="sm" color="warning" variant="subtle">{{ chat.pinnedMessages.length }}</UBadge>
            <UIcon :name="pinnedOpen ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'" class="size-3.5 text-warning" />
          </button>

          <ul v-if="pinnedOpen" class="max-h-32 space-y-0.5 overflow-y-auto px-2 pb-2 pod-scroll">
            <li
                v-for="message in chat.pinnedMessages"
                :key="message.id"
                class="flex items-start gap-1.5 rounded   px-1.5 py-1"
            >
              <button type="button" class="min-w-0 flex-1 text-left" @click="scrollToMessage(message.id)">
                <p class="text-[11px] font-medium text-toned">
                  {{ message.authorName }}
                  <span class="font-normal text-dimmed">· {{ formatTime(message.createdAt) }}</span>
                </p>
                <p class="truncate text-xs text-muted">{{ message.body }}</p>
              </button>
              <UButton
                  v-if="chat.canPin(message)"
                  icon="i-lucide-pin-off"
                  size="xs"
                  variant="ghost"
                  color="warning"
                  aria-label="Unpin message"
                  @click="chat.unpin(message.id)"
              />
            </li>
          </ul>
        </div>

        <!-- search / filter notice -->
        <div
            v-if="chat.search || chat.showPinnedOnly"
            class="flex shrink-0 items-center gap-1.5   px-2 py-1 text-xs text-muted"
        >
          <UIcon name="i-lucide-filter" class="size-3" />
          <span class="min-w-0 flex-1 truncate">
        {{ chat.showPinnedOnly ? 'Pinned messages only' : `Results for “${chat.search}”` }}
        · {{ chat.visibleMessages.length }} shown
      </span>
          <UButton
              size="xs"
              variant="link"
              color="neutral"
              label="Clear"
              @click="chat.search = ''; chat.showPinnedOnly = false"
          />
        </div>

        <!-- messages -->
        <div ref="scroller" class="pod-scroll min-h-0 flex-1 space-y-0.5 overflow-y-auto py-1" @scroll="onScroll">
          <ChatMessageItem v-for="message in chat.visibleMessages" :key="message.id" :message="message" />

          <div v-if="!chat.visibleMessages.length" class="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
            <UIcon name="i-lucide-message-square-dashed" class="size-8 text-dimmed" />
            <p class="text-sm text-muted">
              {{ chat.search || chat.showPinnedOnly ? 'Nothing matches this filter.' : 'No messages yet — say hello!' }}
            </p>
          </div>
        </div>

        <UButton
            v-if="!stickToBottom"
            class="mx-auto -mt-8 mb-1 shadow-lg"
            size="xs"
            icon="i-lucide-arrow-down"
            label="Jump to latest"
            @click="scrollToBottom(true)"
        />

        <ChatComposer @sent="scrollToBottom(true)" />
      </div>
    </template>
  </my-frame>


</template>