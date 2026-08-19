/**
 * CHAT POD STORE
 * --------------
 * Owns chat channels (public "Everyone" + private 1:1 conversations) and every
 * message operation: send, edit, delete (soft), react, pin / unpin, reply,
 * search, unread tracking and transcript export.
 *
 * Depends on the attendee store (identity + permissions) and the meeting store
 * (room options + activity log).
 */
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { ChatChannel, ChatMessage } from '@/room/types'
import { uid } from '@/room/utils/id.ts'
import { formatTime } from '@/room/utils/format.ts'
import { loadState } from '@/room/utils/storage.ts'
import { persist } from '@/room/utils/persist.ts'
import { useAttendeeStore } from './attendee.store.ts'
import { useMeetingStore } from './meeting.store.ts'

const KEY = 'chat'
export const EVERYONE_CHANNEL = 'everyone'

interface ChatSnapshot {
  channels: ChatChannel[]
  messages: ChatMessage[]
  activeChannelId: string
}

function everyoneChannel(): ChatChannel {
  return {
    id: EVERYONE_CHANNEL,
    kind: 'everyone',
    label: 'Everyone',
    withAttendeeId: null,
    createdAt: Date.now(),
    closable: false
  }
}

export const useChatMStore = defineStore('chatM', () => {
  const saved = loadState<Partial<ChatSnapshot>>(KEY, {})

  /* ------------------------------------------------------------- state */

  const channels = ref<ChatChannel[]>(
    saved.channels?.length ? saved.channels : [everyoneChannel()]
  )
  const messages = ref<ChatMessage[]>(saved.messages ?? [])
  const activeChannelId = ref<string>(saved.activeChannelId ?? EVERYONE_CHANNEL)

  /** pod-local UI state */
  const draft = ref('')
  const editingId = ref<string | null>(null)
  const replyToId = ref<string | null>(null)
  const search = ref('')
  const showPinnedOnly = ref(false)
  const timestampsVisible = ref(true)

  const lastReadAt = ref<Record<string, number>>({})
  const typing = ref<Record<string, string[]>>({})
  const typingTimers = new Map<string, ReturnType<typeof setTimeout>>()

  /* --------------------------------------------------------- computed */

  const activeChannel = computed(
    () => channels.value.find(c => c.id === activeChannelId.value) ?? channels.value[0]!
  )

  const channelMessages = computed(() =>
    messages.value
      .filter(m => m.channelId === activeChannelId.value)
      .sort((a, b) => a.createdAt - b.createdAt)
  )

  const visibleMessages = computed(() => {
    const q = search.value.trim().toLowerCase()
    return channelMessages.value.filter(m => {
      if (showPinnedOnly.value && !m.pinnedAt) return false
      if (!q) return true
      if (m.deletedAt) return false
      return m.body.toLowerCase().includes(q) || m.authorName.toLowerCase().includes(q)
    })
  })

  const pinnedMessages = computed(() =>
    messages.value
      .filter(m => m.channelId === activeChannelId.value && m.pinnedAt && !m.deletedAt)
      .sort((a, b) => (b.pinnedAt ?? 0) - (a.pinnedAt ?? 0))
  )

  const messageCount = computed(
    () => channelMessages.value.filter(m => m.kind === 'message' && !m.deletedAt).length
  )

  const unreadByChannel = computed<Record<string, number>>(() => {
    const attendees = useAttendeeStore()
    const map: Record<string, number> = {}
    channels.value.forEach(channel => {
      const since = lastReadAt.value[channel.id] ?? 0
      map[channel.id] = messages.value.filter(
        m =>
          m.channelId === channel.id &&
          m.createdAt > since &&
          m.authorId !== attendees.selfId &&
          !m.deletedAt &&
          m.kind === 'message'
      ).length
    })
    return map
  })

  const totalUnread = computed(() =>
    Object.entries(unreadByChannel.value)
      .filter(([id]) => id !== activeChannelId.value)
      .reduce((sum, [, n]) => sum + n, 0)
  )

  const typingInActive = computed(() => typing.value[activeChannelId.value] ?? [])

  function byId(id: string): ChatMessage | undefined {
    return messages.value.find(m => m.id === id)
  }

  /* ------------------------------------------------------- permissions */

  const canPostInActive = computed(() => {
    const attendees = useAttendeeStore()
    const meeting = useMeetingStore()
    if (!attendees.self) return false
    if (meeting.phase !== 'live') return false
    if (attendees.isHost) return true
    if (activeChannel.value.kind === 'private') return meeting.options.privateChatEnabled
    return meeting.options.chatEnabled
  })

  function canEdit(message: ChatMessage): boolean {
    const attendees = useAttendeeStore()
    if (message.kind !== 'message' || message.deletedAt) return false
    return message.authorId === attendees.selfId
  }

  function canDelete(message: ChatMessage): boolean {
    const attendees = useAttendeeStore()
    if (message.kind !== 'message' || message.deletedAt) return false
    return message.authorId === attendees.selfId || attendees.isHost
  }

  function canPin(message: ChatMessage): boolean {
    const attendees = useAttendeeStore()
    if (message.kind !== 'message' || message.deletedAt) return false
    return attendees.isHost || attendees.isPresenter
  }

  function canReact(): boolean {
    const attendees = useAttendeeStore()
    return !!attendees.self && useMeetingStore().phase === 'live'
  }

  /* -------------------------------------------------------- channels */

  function setActiveChannel(id: string): void {
    if (!channels.value.some(c => c.id === id)) return
    activeChannelId.value = id
    markRead(id)
    editingId.value = null
    replyToId.value = null
  }

  function openPrivateChannel(attendeeId: string): ChatChannel | null {
    const attendees = useAttendeeStore()
    const meeting = useMeetingStore()
    const person = attendees.byId(attendeeId)
    if (!person || person.isSelf) return null
    if (!attendees.isHost && !meeting.options.privateChatEnabled) return null

    const existing = channels.value.find(c => c.kind === 'private' && c.withAttendeeId === attendeeId)
    if (existing) {
      setActiveChannel(existing.id)
      return existing
    }

    const channel: ChatChannel = {
      id: uid('ch'),
      kind: 'private',
      label: person.name,
      withAttendeeId: attendeeId,
      createdAt: Date.now(),
      closable: true
    }
    channels.value.push(channel)
    system(channel.id, `Private conversation with ${person.name}. Only the two of you can see it.`)
    setActiveChannel(channel.id)
    return channel
  }

  function closeChannel(id: string): void {
    const channel = channels.value.find(c => c.id === id)
    if (!channel?.closable) return
    channels.value = channels.value.filter(c => c.id !== id)
    messages.value = messages.value.filter(m => m.channelId !== id)
    if (activeChannelId.value === id) activeChannelId.value = EVERYONE_CHANNEL
  }

  function markRead(id = activeChannelId.value): void {
    lastReadAt.value[id] = Date.now()
  }

  /* -------------------------------------------------------- messages */

  function pushMessage(input: Partial<ChatMessage> & { authorId: string; authorName: string; body: string }): ChatMessage {
    const message: ChatMessage = {
      id: uid('msg'),
      channelId: input.channelId ?? activeChannelId.value,
      authorId: input.authorId,
      authorName: input.authorName,
      body: input.body,
      kind: input.kind ?? 'message',
      createdAt: input.createdAt ?? Date.now(),
      editedAt: null,
      deletedAt: null,
      pinnedAt: null,
      pinnedBy: null,
      reactions: [],
      replyToId: input.replyToId ?? null
    }
    messages.value.push(message)
    if (messages.value.length > 500) messages.value.splice(0, messages.value.length - 500)
    return message
  }

  function system(channelId: string, body: string): ChatMessage {
    return pushMessage({ channelId, authorId: 'system', authorName: 'Room', body, kind: 'system' })
  }

  /** Send the current draft (or an explicit body) as the signed-in attendee. */
  function send(body?: string): ChatMessage | null {
    const attendees = useAttendeeStore()
    const me = attendees.self
    const text = (body ?? draft.value).trim()
    if (!me || !text || !canPostInActive.value) return null

    const message = pushMessage({
      channelId: activeChannelId.value,
      authorId: me.id,
      authorName: me.name,
      body: text,
      replyToId: replyToId.value
    })

    draft.value = ''
    replyToId.value = null
    markRead()
    return message
  }

  /** Message from a simulated remote attendee. */
  function receive(authorId: string, body: string, channelId = EVERYONE_CHANNEL): ChatMessage | null {
    const attendees = useAttendeeStore()
    const author = attendees.byId(authorId)
    if (!author) return null
    return pushMessage({ channelId, authorId: author.id, authorName: author.name, body })
  }

  function beginEdit(id: string): void {
    const message = byId(id)
    if (!message || !canEdit(message)) return
    editingId.value = id
    replyToId.value = null
  }

  function cancelEdit(): void {
    editingId.value = null
  }

  function applyEdit(id: string, body: string): void {
    const message = byId(id)
    const text = body.trim()
    if (!message || !canEdit(message)) return
    if (!text) {
      remove(id)
      editingId.value = null
      return
    }
    if (text !== message.body) {
      message.body = text
      message.editedAt = Date.now()
    }
    editingId.value = null
  }

  /** Soft delete: the bubble stays as a tombstone, exactly like Connect Pro. */
  function remove(id: string): void {
    const message = byId(id)
    if (!message || !canDelete(message)) return
    const attendees = useAttendeeStore()
    message.deletedAt = Date.now()
    message.pinnedAt = null
    message.pinnedBy = null
    message.reactions = []
    if (message.authorId !== attendees.selfId) {
      useMeetingStore().log(`A message from ${message.authorName} was removed`, 'warning', 'i-lucide-trash-2')
    }
    if (editingId.value === id) editingId.value = null
    if (replyToId.value === id) replyToId.value = null
  }

  /** Permanently drop a tombstone (host only). */
  function purge(id: string): void {
    const attendees = useAttendeeStore()
    if (!attendees.isHost) return
    messages.value = messages.value.filter(m => m.id !== id)
  }

  function toggleReaction(id: string, emoji: string): void {
    const attendees = useAttendeeStore()
    const me = attendees.self
    const message = byId(id)
    if (!me || !message || message.deletedAt || !canReact()) return

    const reaction = message.reactions.find(r => r.emoji === emoji)
    if (!reaction) {
      message.reactions.push({ emoji, by: [me.id] })
      return
    }
    if (reaction.by.includes(me.id)) {
      reaction.by = reaction.by.filter(x => x !== me.id)
      if (!reaction.by.length) message.reactions = message.reactions.filter(r => r.emoji !== emoji)
    } else {
      reaction.by.push(me.id)
    }
  }

  function hasReacted(message: ChatMessage, emoji: string): boolean {
    const attendees = useAttendeeStore()
    if (!attendees.selfId) return false
    return message.reactions.some(r => r.emoji === emoji && r.by.includes(attendees.selfId!))
  }

  function pin(id: string): void {
    const attendees = useAttendeeStore()
    const message = byId(id)
    if (!message || !canPin(message)) return
    message.pinnedAt = Date.now()
    message.pinnedBy = attendees.selfId
    useMeetingStore().log(`Message from ${message.authorName} pinned`, 'info', 'i-lucide-pin')
  }

  function unpin(id: string): void {
    const message = byId(id)
    if (!message || !canPin(message)) return
    message.pinnedAt = null
    message.pinnedBy = null
    useMeetingStore().log(`Message from ${message.authorName} unpinned`, 'info', 'i-lucide-pin-off')
  }

  function togglePin(id: string): void {
    const message = byId(id)
    if (!message) return
    message.pinnedAt ? unpin(id) : pin(id)
  }

  function unpinAll(): void {
    const attendees = useAttendeeStore()
    if (!attendees.isHost && !attendees.isPresenter) return
    messages.value
      .filter(m => m.channelId === activeChannelId.value && m.pinnedAt)
      .forEach(m => {
        m.pinnedAt = null
        m.pinnedBy = null
      })
  }

  function setReplyTo(id: string | null): void {
    replyToId.value = id
    editingId.value = null
  }

  function clearChannel(id = activeChannelId.value): void {
    const attendees = useAttendeeStore()
    if (!attendees.isHost) return
    messages.value = messages.value.filter(m => m.channelId !== id)
    system(id, `Chat history cleared by ${attendees.self?.name ?? 'a host'}.`)
    useMeetingStore().log('Chat history cleared', 'warning', 'i-lucide-eraser')
  }

  function setTyping(attendeeId: string, channelId = EVERYONE_CHANNEL): void {
    const attendees = useAttendeeStore()
    const name = attendees.nameOf(attendeeId)
    const list = typing.value[channelId] ?? []
    if (!list.includes(name)) typing.value[channelId] = [...list, name]

    const key = `${channelId}:${attendeeId}`
    const previous = typingTimers.get(key)
    if (previous) clearTimeout(previous)
    typingTimers.set(
      key,
      setTimeout(() => {
        typing.value[channelId] = (typing.value[channelId] ?? []).filter(n => n !== name)
        typingTimers.delete(key)
      }, 2600)
    )
  }

  /** Plain-text transcript of the active channel. */
  function transcript(channelId = activeChannelId.value): string {
    const channel = channels.value.find(c => c.id === channelId)
    const lines = messages.value
      .filter(m => m.channelId === channelId)
      .sort((a, b) => a.createdAt - b.createdAt)
      .map(m => {
        if (m.deletedAt) return `[${formatTime(m.createdAt)}] ${m.authorName}: (message removed)`
        const flags = [m.editedAt ? '(edited)' : '', m.pinnedAt ? '(pinned)' : ''].filter(Boolean).join(' ')
        const reactions = m.reactions.map(r => `${r.emoji}${r.by.length}`).join(' ')
        return `[${formatTime(m.createdAt)}] ${m.authorName}: ${m.body} ${flags} ${reactions}`.trimEnd()
      })
    return [`Transcript — ${channel?.label ?? 'Chat'}`, ''.padEnd(32, '-'), ...lines].join('\n')
  }

  function seedWelcome(): void {
    if (messages.value.length) return
    const attendees = useAttendeeStore()
    const base = Date.now() - 1000 * 60 * 9
    const find = (name: string) => attendees.attendees.find(a => a.name.startsWith(name))

    const script: Array<[string, string, number]> = [
      ['Dana', 'Welcome everyone 👋 We will start in two minutes.', 0],
      ['Marcus', 'Slides are ready on my side.', 45],
      ['Priya', 'Can we cover the onboarding metrics today?', 120],
      ['Dana', 'Yes — added to the agenda right after the sprint review.', 180],
      ['Yuki', 'Audio is crystal clear for me 👍', 240]
    ]

    script.forEach(([who, body, offset]) => {
      const author = find(who)
      if (author) {
        pushMessage({
          channelId: EVERYONE_CHANNEL,
          authorId: author.id,
          authorName: author.name,
          body,
          createdAt: base + offset * 1000
        })
      }
    })

    const dana = find('Dana')
    const pinned = messages.value.find(m => m.authorId === dana?.id)
    if (pinned) {
      pinned.pinnedAt = Date.now() - 1000 * 60 * 8
      pinned.pinnedBy = dana?.id ?? null
    }
    const reacted = messages.value.find(m => m.body.includes('Slides'))
    if (reacted && dana) reacted.reactions = [{ emoji: '👍', by: [dana.id] }]
  }

  function reset(): void {
    typingTimers.forEach(clearTimeout)
    typingTimers.clear()
    channels.value = [everyoneChannel()]
    messages.value = []
    activeChannelId.value = EVERYONE_CHANNEL
    draft.value = ''
    editingId.value = null
    replyToId.value = null
    search.value = ''
    showPinnedOnly.value = false
    lastReadAt.value = {}
    typing.value = {}
  }

  /* ------------------------------------------------------ persistence */

  persist<ChatSnapshot>(KEY, () => ({
    channels: channels.value,
    messages: messages.value,
    activeChannelId: activeChannelId.value
  }))

  return {
    // state
    channels,
    messages,
    activeChannelId,
    draft,
    editingId,
    replyToId,
    search,
    showPinnedOnly,
    timestampsVisible,
    typing,
    // computed
    activeChannel,
    channelMessages,
    visibleMessages,
    pinnedMessages,
    messageCount,
    unreadByChannel,
    totalUnread,
    typingInActive,
    canPostInActive,
    // helpers
    byId,
    canEdit,
    canDelete,
    canPin,
    canReact,
    hasReacted,
    // actions
    setActiveChannel,
    openPrivateChannel,
    closeChannel,
    markRead,
    send,
    receive,
    system,
    beginEdit,
    cancelEdit,
    applyEdit,
    remove,
    purge,
    toggleReaction,
    pin,
    unpin,
    togglePin,
    unpinAll,
    setReplyTo,
    clearChannel,
    setTyping,
    transcript,
    seedWelcome,
    reset
  }
})
