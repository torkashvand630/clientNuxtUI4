<script setup lang="ts">
import { computed, ref } from 'vue'
import { REACTION_PALETTE } from '@/room/types'
import { useChatMStore } from '@/room/stores/chat.store.ts'
import { useAttendeeStore } from '@/room/stores/attendee.store.ts'
import { useMeetingStore } from '@/room/stores/meeting.store.ts'

const chat = useChatMStore()
const attendees = useAttendeeStore()
const meeting = useMeetingStore()

const emit = defineEmits<{ (e: 'sent'): void }>()

const field = ref<{ textareaRef?: HTMLTextAreaElement } | null>(null)

const replyTarget = computed(() => (chat.replyToId ? chat.byId(chat.replyToId) : null))

const disabledReason = computed(() => {
  if (chat.canPostInActive) return null
  if (meeting.phase !== 'live') return 'The meeting is not live.'
  if (chat.activeChannel.kind === 'private') return 'Private chat has been disabled by the host.'
  return 'The host has disabled chat for participants.'
})

const placeholder = computed(() =>
  chat.activeChannel.kind === 'private'
    ? `Message ${chat.activeChannel.label} privately…`
    : 'Message everyone…'
)

function send() {
  if (!chat.send()) return
  emit('sent')
  field.value?.textareaRef?.focus()
}

function insertEmoji(emoji: string) {
  chat.draft = `${chat.draft}${chat.draft.endsWith(' ') || !chat.draft ? '' : ' '}${emoji} `
  field.value?.textareaRef?.focus()
}
</script>

<template>
  <div class="shrink-0     px-1.5 pb-1.5 pt-1">
    <!-- reply context -->
    <div
      v-if="replyTarget"
      class="mb-1 flex items-center gap-1.5 rounded-md   px-2 py-1 text-xs"
    >
      <UIcon name="i-lucide-reply" class="size-3 shrink-0 text-primary" />
      <span class="shrink-0 font-medium">{{ replyTarget.authorName }}</span>
      <span class="min-w-0 flex-1 truncate text-muted">{{ replyTarget.body }}</span>
      <UButton
        icon="i-lucide-x"
        size="xs"
        variant="ghost"
        color="neutral"
        aria-label="Cancel reply"
        @click="chat.setReplyTo(null)"
      />
    </div>

    <div v-if="disabledReason" class="rounded-md bg-elevated/60 px-2 py-2 text-center text-xs text-muted">
      <UIcon name="i-lucide-lock" class="mr-1 inline size-3" />
      {{ disabledReason }}
    </div>

    <div v-else class="flex items-end gap-1">
      <UPopover>
        <UButton icon="i-lucide-smile" size="xs" variant="ghost" color="neutral" aria-label="Insert emoji" />
        <template #content>
          <div class="flex flex-wrap gap-0.5 p-1.5" style="max-width: 12rem">
            <button
              v-for="emoji in REACTION_PALETTE"
              :key="emoji"
              type="button"
              class="rounded p-1 text-base leading-none hover:bg-elevated"
              @click="insertEmoji(emoji)"
            >
              {{ emoji }}
            </button>
          </div>
        </template>
      </UPopover>

      <UTextarea
        ref="field"
        v-model="chat.draft"
        :rows="1"
        :maxrows="5"
        autoresize
        size="sm"
        :placeholder="placeholder"
        class="min-w-0 flex-1"
        :ui="{ base: 'w-full resize-none' }"
        @keydown.enter.exact.prevent="send"
      />

      <UButton
        icon="i-lucide-send"
        size="sm"
        :disabled="!chat.draft.trim()"
        aria-label="Send message"
        @click="send"
      />
    </div>

    <p class="flex items-center justify-between gap-2 px-1 pt-1 text-[11px] text-dimmed">
      <span v-if="chat.typingInActive.length" class="truncate">
        {{ chat.typingInActive.join(', ') }} {{ chat.typingInActive.length > 1 ? 'are' : 'is' }} typing…
      </span>
      <span v-else class="truncate">
        {{ attendees.isHost ? 'Host: you can edit, pin and delete any message.' : 'Enter sends · Shift + Enter adds a line' }}
      </span>
      <span class="shrink-0 tabular-nums">{{ chat.messageCount }} msg</span>
    </p>
  </div>
</template>
