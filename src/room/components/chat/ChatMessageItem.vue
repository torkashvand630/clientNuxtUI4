<script setup lang="ts">
import {useToast} from "@nuxt/ui/composables/useToast";
import { computed, nextTick, ref, watch } from 'vue'
import type { DropdownMenuItem } from '@nuxt/ui'
import type { ChatMessage } from '@/room/types'
import { REACTION_PALETTE, ROLE_META } from '@/room/types'
import { useChatMStore } from '@/room/stores/chat.store.ts'
import { useAttendeeStore } from '@/room/stores/attendee.store.ts'
import { useLayoutMStore } from '@/room/stores/layout.store.ts'
import { formatTime } from '@/room/utils/format.ts'

const props = defineProps<{ message: ChatMessage }>()

const chat = useChatMStore()
const attendees = useAttendeeStore()
const layout = useLayoutMStore()
const toast = useToast()

const editDraft = ref(props.message.body)
const editRef = ref<{ textareaRef?: HTMLTextAreaElement } | null>(null)

const author = computed(() => attendees.byId(props.message.authorId))
const isMine = computed(() => props.message.authorId === attendees.selfId)
const isEditing = computed(() => chat.editingId === props.message.id)
const isDeleted = computed(() => !!props.message.deletedAt)
const isPinned = computed(() => !!props.message.pinnedAt)
const alwaysShowActions = computed(() => layout.isCompact)

const replyTo = computed(() => (props.message.replyToId ? chat.byId(props.message.replyToId) : null))

const initials = computed(() => author.value?.initials ?? props.message.authorName.slice(0, 2).toUpperCase())
const color = computed(() => author.value?.color ?? '#64748b')

watch(isEditing, async value => {
  if (!value) return
  editDraft.value = props.message.body
  await nextTick()
  const field = editRef.value?.textareaRef
  field?.focus()
  field?.setSelectionRange(editDraft.value.length, editDraft.value.length)
})

function scrollToMessage(id: string) {
  document.getElementById(`msg-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function saveEdit() {
  chat.applyEdit(props.message.id, editDraft.value)
}

async function copyBody() {
  try {
    await navigator.clipboard.writeText(props.message.body)
    toast.add({ title: 'Message copied', icon: 'i-lucide-clipboard-check' })
  } catch {
    toast.add({ title: 'Copy is not available', color: 'warning' })
  }
}

const menuItems = computed<DropdownMenuItem[][]>(() => {
  const groups: DropdownMenuItem[][] = []

  groups.push([
    {
      label: 'Reply',
      icon: 'i-lucide-reply',
      disabled: !chat.canPostInActive || isDeleted.value,
      onSelect: () => chat.setReplyTo(props.message.id)
    },
    { label: 'Copy text', icon: 'i-lucide-copy', disabled: isDeleted.value, onSelect: copyBody }
  ])

  const moderation: DropdownMenuItem[] = []
  if (chat.canEdit(props.message)) {
    moderation.push({ label: 'Edit message', icon: 'i-lucide-pencil', onSelect: () => chat.beginEdit(props.message.id) })
  }
  if (chat.canPin(props.message)) {
    moderation.push({
      label: isPinned.value ? 'Unpin message' : 'Pin message',
      icon: isPinned.value ? 'i-lucide-pin-off' : 'i-lucide-pin',
      onSelect: () => chat.togglePin(props.message.id)
    })
  }
  if (moderation.length) groups.push(moderation)

  const destructive: DropdownMenuItem[] = []
  if (chat.canDelete(props.message)) {
    destructive.push({
      label: 'Delete message',
      icon: 'i-lucide-trash-2',
      color: 'error' as const,
      onSelect: () => chat.remove(props.message.id)
    })
  }
  if (isDeleted.value && attendees.isHost) {
    destructive.push({
      label: 'Remove permanently',
      icon: 'i-lucide-eraser',
      color: 'error' as const,
      onSelect: () => chat.purge(props.message.id)
    })
  }
  if (destructive.length) groups.push(destructive)

  return groups
})

function reactionTitle(emoji: string, by: string[]): string {
  return by.map(id => (id === attendees.selfId ? 'You' : attendees.nameOf(id))).join(', ') + ` reacted with ${emoji}`
}
</script>

<template>
  <!-- system notice -->
  <div v-if="message.kind === 'system'" class="px-2 py-1 text-center">
    <span class="text-xs italic text-dimmed">{{ message.body }}</span>
  </div>

  <!-- regular message -->
  <article
    v-else
    :id="`msg-${message.id}`"
    class="group relative flex gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-elevated/50"
    :class="{ 'bg-warning/5': isPinned }"
  >
    <UAvatar
      :text="initials"
      size="2xs"
      class="mt-0.5 shrink-0"
      :style="{ backgroundColor: `${color}26`, color }"
    />

    <div class="min-w-0 flex-1">
      <!-- meta -->
      <div class="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 leading-tight">
        <span class="truncate text-xs font-semibold" :class="isMine ? 'text-primary' : 'text-default'">
          {{ isMine ? 'You' : message.authorName }}
        </span>
        <UIcon
          v-if="author && author.role !== 'participant'"
          :name="ROLE_META[author.role].icon"
          class="size-3 shrink-0"
          :class="author.role === 'host' ? 'text-warning' : 'text-primary'"
        />
        <time v-if="chat.timestampsVisible" class="text-[11px] text-dimmed">{{ formatTime(message.createdAt) }}</time>
        <UBadge v-if="isPinned" size="sm" color="warning" variant="subtle" icon="i-lucide-pin">pinned</UBadge>
        <span v-if="message.editedAt && !isDeleted" class="text-[11px] text-dimmed">(edited)</span>
      </div>

      <!-- reply quote -->
      <button
        v-if="replyTo"
        type="button"
        class="mt-1 flex w-full items-center gap-1 truncate rounded border-l-2 border-primary/50 bg-elevated/60 px-1.5 py-0.5 text-left text-[11px] text-muted hover:bg-elevated"
        @click="scrollToMessage(replyTo.id)"
      >
        <UIcon name="i-lucide-reply" class="size-3 shrink-0" />
        <span class="font-medium">{{ replyTo.authorName }}:</span>
        <span class="truncate">{{ replyTo.deletedAt ? 'message removed' : replyTo.body }}</span>
      </button>

      <!-- body / editor / tombstone -->
      <p v-if="isDeleted" class="pt-0.5 text-sm italic text-dimmed">
        <UIcon name="i-lucide-trash-2" class="mr-1 inline size-3" />
        This message was removed.
      </p>

      <div v-else-if="isEditing" class="space-y-1.5 pt-1">
        <UTextarea
          ref="editRef"
          v-model="editDraft"
          :rows="2"
          autoresize
          size="sm"
          class="w-full"
          :ui="{ base: 'w-full' }"
          @keydown.enter.exact.prevent="saveEdit"
          @keydown.esc="chat.cancelEdit()"
        />
        <div class="flex items-center gap-1.5">
          <UButton size="xs" icon="i-lucide-check" label="Save" @click="saveEdit" />
          <UButton size="xs" variant="ghost" color="neutral" label="Cancel" @click="chat.cancelEdit()" />
          <span class="text-[11px] text-dimmed">Enter saves · Esc cancels</span>
        </div>
      </div>

      <p v-else class="whitespace-pre-wrap break-words pt-0.5 text-sm text-toned">{{ message.body }}</p>

      <!-- reactions -->
      <div v-if="message.reactions.length && !isDeleted" class="flex flex-wrap items-center gap-1 pt-1.5">
        <UTooltip v-for="reaction in message.reactions" :key="reaction.emoji" :text="reactionTitle(reaction.emoji, reaction.by)">
          <button
            type="button"
            class="flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-xs transition-colors"
            :class="chat.hasReacted(message, reaction.emoji)
              ? 'border-primary/50 bg-primary/10 text-primary'
              : 'border-default bg-elevated/60 text-muted hover:bg-elevated'"
            :disabled="!chat.canReact()"
            @click="chat.toggleReaction(message.id, reaction.emoji)"
          >
            <span>{{ reaction.emoji }}</span>
            <span class="tabular-nums">{{ reaction.by.length }}</span>
          </button>
        </UTooltip>
      </div>
    </div>

    <!-- hover actions -->
    <div
      v-if="!isEditing"
      class="absolute right-1.5 top-1 flex items-center gap-0.5 rounded-md border border-default  p-0.5 shadow-sm transition-opacity"
      :class="alwaysShowActions ? 'opacity-100' : 'opacity-0 focus-within:opacity-100 group-hover:opacity-100'"
    >
      <UPopover v-if="!isDeleted && chat.canReact()">
        <UButton icon="i-lucide-smile-plus" size="xs" variant="ghost" color="neutral" aria-label="Add reaction" />
        <template #content>
          <div class="flex flex-wrap gap-0.5 p-1.5" style="max-width: 12rem">
            <button
              v-for="emoji in REACTION_PALETTE"
              :key="emoji"
              type="button"
              class="rounded p-1 text-base leading-none transition-colors hover:bg-elevated"
              :class="chat.hasReacted(message, emoji) ? 'bg-primary/10' : ''"
              @click="chat.toggleReaction(message.id, emoji)"
            >
              {{ emoji }}
            </button>
          </div>
        </template>
      </UPopover>

      <UTooltip v-if="chat.canPin(message)" :text="isPinned ? 'Unpin' : 'Pin'">
        <UButton
          :icon="isPinned ? 'i-lucide-pin-off' : 'i-lucide-pin'"
          size="xs"
          variant="ghost"
          :color="isPinned ? 'warning' : 'neutral'"
          :aria-label="isPinned ? 'Unpin message' : 'Pin message'"
          @click="chat.togglePin(message.id)"
        />
      </UTooltip>

      <UTooltip v-if="chat.canEdit(message)" text="Edit">
        <UButton
          icon="i-lucide-pencil"
          size="xs"
          variant="ghost"
          color="neutral"
          aria-label="Edit message"
          @click="chat.beginEdit(message.id)"
        />
      </UTooltip>

      <UTooltip v-if="chat.canDelete(message)" text="Delete">
        <UButton
          icon="i-lucide-trash-2"
          size="xs"
          variant="ghost"
          color="error"
          aria-label="Delete message"
          @click="chat.remove(message.id)"
        />
      </UTooltip>

      <UDropdownMenu :items="menuItems" :content="{ align: 'end' }">
        <UButton icon="i-lucide-ellipsis" size="xs" variant="ghost" color="neutral" aria-label="More actions" />
      </UDropdownMenu>
    </div>
  </article>
</template>
