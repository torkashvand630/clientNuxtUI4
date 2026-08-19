/**
 * MEETING POD STORE
 * -----------------
 * Owns everything about the meeting itself: identity of the room, its lifecycle
 * (prejoin → live → ended), the running clock, recording state, agenda,
 * room options (host controls) and the room activity log.
 *
 * This store has no dependency on the other pod stores, so it is safe for every
 * other store to import it.
 */
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useNow } from '@vueuse/core'
import type { ActivityEntry, ActivityLevel, AgendaItem, MeetingPhase, RoomOptions } from '@/room/types'
import { uid } from '@/room/utils/id.ts'
import { loadState } from '@/room/utils/storage.ts'
import { persist } from '@/room/utils/persist.ts'
import { formatDuration } from '@/room/utils/format.ts'

const KEY = 'meeting'

interface LobbyRequest {
  id: string
  name: string
  at: number
}

interface MeetingSnapshot {
  title: string
  description: string
  roomCode: string
  phase: MeetingPhase
  startedAt: number | null
  endedAt: number | null
  recording: boolean
  recordingStartedAt: number | null
  agenda: AgendaItem[]
  options: RoomOptions
  activity: ActivityEntry[]
}

const DEFAULT_OPTIONS: RoomOptions = {
  chatEnabled: true,
  privateChatEnabled: true,
  statusEnabled: true,
  lobbyEnabled: false,
  allowLayoutEditing: false,
  simulateActivity: true
}

function defaultAgenda(): AgendaItem[] {
  return [
    { id: uid('ag'), title: 'Welcome & introductions', minutes: 5, done: false },
    { id: uid('ag'), title: 'Sprint 24 review', minutes: 15, done: false },
    { id: uid('ag'), title: 'Open discussion', minutes: 10, done: false },
    { id: uid('ag'), title: 'Next steps & owners', minutes: 5, done: false }
  ]
}

function randomRoomCode(): string {
  return `${Math.random().toString(36).slice(2, 5)}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase()
}

export const useMeetingStore = defineStore('meeting', () => {
  const saved = loadState<Partial<MeetingSnapshot>>(KEY, {})

  /* ------------------------------------------------------------- state */

  const title = ref(saved.title ?? 'Product Sync — Sprint 24 Review')
  const description = ref(
    saved.description ?? 'Weekly product & engineering alignment. Cameras optional, chat encouraged.'
  )
  const roomCode = ref(saved.roomCode ?? randomRoomCode())
  const phase = ref<MeetingPhase>(saved.phase === 'live' ? 'live' : saved.phase ?? 'live')
  const startedAt = ref<number | null>(saved.startedAt ?? null)
  const endedAt = ref<number | null>(saved.endedAt ?? null)
  const recording = ref(saved.recording ?? false)
  const recordingStartedAt = ref<number | null>(saved.recordingStartedAt ?? null)
  const agenda = ref<AgendaItem[]>(saved.agenda?.length ? saved.agenda : defaultAgenda())
  const options = ref<RoomOptions>({ ...DEFAULT_OPTIONS, ...(saved.options ?? {}) })
  const activity = ref<ActivityEntry[]>(saved.activity ?? [])

  /** shared 1s ticker — drives every elapsed-time display in the UI */
  const now = useNow({ interval: 1000 })
  const lobby = ref<LobbyRequest[]>([])

  /* --------------------------------------------------------- computed */

  const isLive = computed(() => phase.value === 'live')
  const isEnded = computed(() => phase.value === 'ended')

  const elapsedMs = computed(() => {
    if (!startedAt.value) return 0
    const end = endedAt.value ?? now.value.getTime()
    return Math.max(0, end - startedAt.value)
  })

  const elapsedLabel = computed(() => formatDuration(elapsedMs.value))

  const recordingElapsedLabel = computed(() =>
    recordingStartedAt.value ? formatDuration(now.value.getTime() - recordingStartedAt.value) : '00:00'
  )

  const plannedMinutes = computed(() => agenda.value.reduce((sum, item) => sum + item.minutes, 0))

  const agendaProgress = computed(() => {
    if (!agenda.value.length) return 0
    return Math.round((agenda.value.filter(i => i.done).length / agenda.value.length) * 100)
  })

  const currentAgendaItem = computed(() => agenda.value.find(i => !i.done) ?? null)

  const recentActivity = computed(() => activity.value.slice(0, 40))

  /* ---------------------------------------------------------- actions */

  function log(message: string, level: ActivityLevel = 'info', icon = 'i-lucide-info'): void {
    activity.value.unshift({ id: uid('act'), at: Date.now(), message, level, icon })
    if (activity.value.length > 120) activity.value.length = 120
  }

  function clearLog(): void {
    activity.value = []
    log('Activity log cleared', 'info', 'i-lucide-eraser')
  }

  function setTitle(value: string): void {
    const next = value.trim()
    if (!next || next === title.value) return
    title.value = next
    log(`Meeting renamed to “${next}”`, 'info', 'i-lucide-pencil')
  }

  function setDescription(value: string): void {
    description.value = value.trim()
  }

  function start(): void {
    phase.value = 'live'
    endedAt.value = null
    if (!startedAt.value) startedAt.value = Date.now()
    log('Meeting started', 'success', 'i-lucide-play')
  }

  function end(): void {
    phase.value = 'ended'
    endedAt.value = Date.now()
    if (recording.value) stopRecording()
    log('Meeting ended', 'warning', 'i-lucide-square')
  }

  function reopen(): void {
    phase.value = 'live'
    endedAt.value = null
    startedAt.value = Date.now()
    log('Meeting reopened', 'success', 'i-lucide-rotate-ccw')
  }

  function backToLobby(): void {
    phase.value = 'prejoin'
  }

  function startRecording(): void {
    recording.value = true
    recordingStartedAt.value = Date.now()
    log('Recording started', 'error', 'i-lucide-circle-dot')
  }

  function stopRecording(): void {
    recording.value = false
    recordingStartedAt.value = null
    log('Recording stopped', 'info', 'i-lucide-circle-stop')
  }

  function toggleRecording(): void {
    recording.value ? stopRecording() : startRecording()
  }

  function setOption<K extends keyof RoomOptions>(key: K, value: RoomOptions[K]): void {
    if (options.value[key] === value) return
    options.value[key] = value
    const labels: Record<keyof RoomOptions, string> = {
      chatEnabled: 'Participant chat',
      privateChatEnabled: 'Private chat',
      statusEnabled: 'Status & raise hand',
      lobbyEnabled: 'Waiting room',
      allowLayoutEditing: 'Participant layout editing',
      simulateActivity: 'Simulated activity'
    }
    log(`${labels[key]} ${value ? 'enabled' : 'disabled'}`, value ? 'success' : 'warning', 'i-lucide-settings-2')
  }

  function toggleOption(key: keyof RoomOptions): void {
    setOption(key, !options.value[key])
  }

  /* ---- agenda ---- */

  function addAgendaItem(title: string, minutes = 5): AgendaItem | null {
    const value = title.trim()
    if (!value) return null
    const item: AgendaItem = { id: uid('ag'), title: value, minutes, done: false }
    agenda.value.push(item)
    log(`Agenda item added: ${value}`, 'info', 'i-lucide-list-plus')
    return item
  }

  function updateAgendaItem(id: string, patch: Partial<Omit<AgendaItem, 'id'>>): void {
    const item = agenda.value.find(i => i.id === id)
    if (item) Object.assign(item, patch)
  }

  function toggleAgendaItem(id: string): void {
    const item = agenda.value.find(i => i.id === id)
    if (!item) return
    item.done = !item.done
    if (item.done) log(`Agenda item completed: ${item.title}`, 'success', 'i-lucide-check')
  }

  function removeAgendaItem(id: string): void {
    agenda.value = agenda.value.filter(i => i.id !== id)
  }

  function moveAgendaItem(id: string, direction: -1 | 1): void {
    const index = agenda.value.findIndex(i => i.id === id)
    const target = index + direction
    if (index < 0 || target < 0 || target >= agenda.value.length) return
    const list = agenda.value
    ;[list[index], list[target]] = [list[target]!, list[index]!]
  }

  /* ---- waiting room ---- */

  function knock(name: string): LobbyRequest {
    const request: LobbyRequest = { id: uid('knock'), name, at: Date.now() }
    lobby.value.push(request)
    log(`${name} is waiting to be admitted`, 'warning', 'i-lucide-bell-ring')
    return request
  }

  function takeLobbyRequest(id: string): LobbyRequest | undefined {
    const request = lobby.value.find(r => r.id === id)
    lobby.value = lobby.value.filter(r => r.id !== id)
    return request
  }

  function reset(): void {
    title.value = 'Product Sync — Sprint 24 Review'
    description.value = 'Weekly product & engineering alignment. Cameras optional, chat encouraged.'
    roomCode.value = randomRoomCode()
    phase.value = 'prejoin'
    startedAt.value = null
    endedAt.value = null
    recording.value = false
    recordingStartedAt.value = null
    agenda.value = defaultAgenda()
    options.value = { ...DEFAULT_OPTIONS }
    activity.value = []
    lobby.value = []
  }

  /* ------------------------------------------------------ persistence */

  persist<MeetingSnapshot>(KEY, () => ({
    title: title.value,
    description: description.value,
    roomCode: roomCode.value,
    phase: phase.value,
    startedAt: startedAt.value,
    endedAt: endedAt.value,
    recording: recording.value,
    recordingStartedAt: recordingStartedAt.value,
    agenda: agenda.value,
    options: options.value,
    activity: activity.value
  }))

  return {
    // state
    title,
    description,
    roomCode,
    phase,
    startedAt,
    endedAt,
    recording,
    recordingStartedAt,
    agenda,
    options,
    activity,
    lobby,
    now,
    // computed
    isLive,
    isEnded,
    elapsedMs,
    elapsedLabel,
    recordingElapsedLabel,
    plannedMinutes,
    agendaProgress,
    currentAgendaItem,
    recentActivity,
    // actions
    log,
    clearLog,
    setTitle,
    setDescription,
    start,
    end,
    reopen,
    backToLobby,
    startRecording,
    stopRecording,
    toggleRecording,
    setOption,
    toggleOption,
    addAgendaItem,
    updateAgendaItem,
    toggleAgendaItem,
    removeAgendaItem,
    moveAgendaItem,
    knock,
    takeLobbyRequest,
    reset
  }
})
