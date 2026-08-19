/**
 * ATTENDEE POD STORE
 * ------------------
 * Owns the roster: who is in the room, their role, status, audio/video state and
 * every host moderation action (promote, demote, mute, remove, admit).
 *
 * Depends on the meeting store only (activity log + room options).
 */
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Attendee, AttendeeStatus, Connection, Role } from '@/room/types'
import { ROLE_META, ROLE_ORDER, STATUS_MAP } from '@/room/types'
import { uid } from '@/room/utils/id.ts'
import { colorFor, initialsOf } from '@/room/utils/format.ts'
import { loadState } from '@/room/utils/storage.ts'
import { persist } from '@/room/utils/persist.ts'
import { useMeetingStore } from './meeting.store.ts'

const KEY = 'attendees'

export type RoleFilter = 'all' | Role
export type AttendeeSort = 'role' | 'name' | 'status' | 'joined'

interface AttendeeSnapshot {
  attendees: Attendee[]
  selfId: string | null
}

interface NewAttendee {
  name: string
  role?: Role
  micOn?: boolean
  cameraOn?: boolean
  isSelf?: boolean
  isBot?: boolean
  connection?: Connection
}

const BOTS: NewAttendee[] = [
  { name: 'Dana Whitfield', role: 'host', micOn: true, cameraOn: true, connection: 'good' },
  { name: 'Marcus Lee', role: 'presenter', micOn: true, cameraOn: false, connection: 'good' },
  { name: 'Priya Raman', role: 'presenter', micOn: false, cameraOn: true, connection: 'fair' },
  { name: 'Tomás Alvarez', role: 'participant', micOn: false, cameraOn: false, connection: 'good' },
  { name: 'Ingrid Sørensen', role: 'participant', micOn: false, cameraOn: false, connection: 'poor' },
  { name: 'Kwame Mensah', role: 'participant', micOn: false, cameraOn: false, connection: 'good' },
  { name: 'Yuki Tanaka', role: 'participant', micOn: false, cameraOn: true, connection: 'fair' },
  { name: 'Sofia Bianchi', role: 'participant', micOn: false, cameraOn: false, connection: 'good' }
]

export const EXTRA_NAMES = [
  'Noah Bergström', 'Amara Okafor', 'Liam Doherty', 'Chen Wei', 'Fatima Zahra',
  'Oliver Novak', 'Hannah Meyer', 'Rafael Costa', 'Elena Petrova', 'Jonas Keller'
]

function makeAttendee(input: NewAttendee): Attendee {
  const id = uid('att')
  return {
    id,
    name: input.name,
    role: input.role ?? 'participant',
    status: 'none',
    statusAt: null,
    micOn: input.micOn ?? false,
    cameraOn: input.cameraOn ?? false,
    micBlocked: false,
    speaking: false,
    connection: input.connection ?? 'good',
    joinedAt: Date.now(),
    isSelf: input.isSelf ?? false,
    isBot: input.isBot ?? true,
    color: colorFor(input.name + id),
    initials: initialsOf(input.name)
  }
}

function seedRoster(): Attendee[] {
  const base = Date.now() - 1000 * 60 * 12
  return BOTS.map((bot, index) => ({
    ...makeAttendee(bot),
    joinedAt: base + index * 1000 * 42
  }))
}

export const useAttendeeStore = defineStore('attendee', () => {
  const saved = loadState<Partial<AttendeeSnapshot>>(KEY, {})

  /* ------------------------------------------------------------- state */

  const attendees = ref<Attendee[]>(saved.attendees?.length ? saved.attendees : seedRoster())
  const selfId = ref<string | null>(saved.selfId ?? null)

  /** pod-local UI state */
  const query = ref('')
  const roleFilter = ref<RoleFilter>('all')
  const sortBy = ref<AttendeeSort>('role')
  const groupByRole = ref(true)

  const transientTimers = new Map<string, ReturnType<typeof setTimeout>>()

  /* --------------------------------------------------------- computed */

  const self = computed(() => attendees.value.find(a => a.id === selfId.value) ?? null)
  const myRole = computed<Role>(() => self.value?.role ?? 'participant')
  const isHost = computed(() => myRole.value === 'host')
  const isPresenter = computed(() => myRole.value === 'presenter')
  const canModerate = computed(() => isHost.value)
  const canPresent = computed(() => isHost.value || isPresenter.value)

  const total = computed(() => attendees.value.length)

  const counts = computed(() => ({
    host: attendees.value.filter(a => a.role === 'host').length,
    presenter: attendees.value.filter(a => a.role === 'presenter').length,
    participant: attendees.value.filter(a => a.role === 'participant').length
  }))

  const raisedHands = computed(() =>
    attendees.value
      .filter(a => a.status === 'raise-hand')
      .sort((a, b) => (a.statusAt ?? 0) - (b.statusAt ?? 0))
  )

  const activeStatuses = computed(() => attendees.value.filter(a => a.status !== 'none'))

  const speakers = computed(() => attendees.value.filter(a => a.speaking))

  const filtered = computed(() => {
    const q = query.value.trim().toLowerCase()
    let list = attendees.value.filter(a => {
      if (roleFilter.value !== 'all' && a.role !== roleFilter.value) return false
      if (q && !a.name.toLowerCase().includes(q)) return false
      return true
    })

    list = [...list].sort((a, b) => {
      switch (sortBy.value) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'joined':
          return a.joinedAt - b.joinedAt
        case 'status': {
          const rank = (x: Attendee) => (x.status === 'none' ? 1 : 0)
          return rank(a) - rank(b) || (a.statusAt ?? 0) - (b.statusAt ?? 0) || a.name.localeCompare(b.name)
        }
        default:
          return ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || a.name.localeCompare(b.name)
      }
    })

    return list
  })

  const grouped = computed(() => {
    const roles: Role[] = ['host', 'presenter', 'participant']
    return roles
      .map(role => ({
        role,
        meta: ROLE_META[role],
        people: filtered.value.filter(a => a.role === role)
      }))
      .filter(group => group.people.length > 0)
  })

  function byId(id: string): Attendee | undefined {
    return attendees.value.find(a => a.id === id)
  }

  function nameOf(id: string): string {
    return byId(id)?.name ?? 'Unknown'
  }

  /* ---------------------------------------------------------- actions */

  function join(payload: { name: string; role: Role; micOn: boolean; cameraOn: boolean }): Attendee {
    const meeting = useMeetingStore()
    const existing = self.value
    if (existing) {
      existing.name = payload.name
      existing.initials = initialsOf(payload.name)
      existing.role = payload.role
      existing.micOn = payload.micOn
      existing.cameraOn = payload.cameraOn
      meeting.log(`${payload.name} rejoined as ${ROLE_META[payload.role].label}`, 'success', 'i-lucide-log-in')
      return existing
    }
    const me = makeAttendee({ ...payload, isSelf: true, isBot: false })
    attendees.value.push(me)
    selfId.value = me.id
    meeting.log(`${me.name} joined as ${ROLE_META[me.role].label}`, 'success', 'i-lucide-log-in')
    return me
  }

  function leave(): void {
    const meeting = useMeetingStore()
    const me = self.value
    if (!me) return
    meeting.log(`${me.name} left the room`, 'warning', 'i-lucide-log-out')
    attendees.value = attendees.value.filter(a => a.id !== me.id)
    selfId.value = null
  }

  function renameSelf(name: string): void {
    const me = self.value
    const next = name.trim()
    if (!me || !next || next === me.name) return
    useMeetingStore().log(`${me.name} is now known as ${next}`, 'info', 'i-lucide-pencil')
    me.name = next
    me.initials = initialsOf(next)
  }

  function addAttendee(input: NewAttendee): Attendee {
    const attendee = makeAttendee(input)
    attendees.value.push(attendee)
    useMeetingStore().log(`${attendee.name} joined the room`, 'success', 'i-lucide-user-plus')
    return attendee
  }

  /** Adds one of the demo attendees that is not in the room yet. */
  function inviteRandom(): Attendee | null {
    const taken = new Set(attendees.value.map(a => a.name))
    const pool = EXTRA_NAMES.filter(n => !taken.has(n))
    if (!pool.length) return null
    const name = pool[Math.floor(Math.random() * pool.length)]!
    return addAttendee({ name, role: 'participant', isBot: true })
  }

  function admitFromLobby(requestId: string): Attendee | null {
    const meeting = useMeetingStore()
    const request = meeting.takeLobbyRequest(requestId)
    if (!request) return null
    return addAttendee({ name: request.name, role: 'participant', isBot: true })
  }

  function denyFromLobby(requestId: string): void {
    const meeting = useMeetingStore()
    const request = meeting.takeLobbyRequest(requestId)
    if (request) meeting.log(`${request.name} was denied entry`, 'error', 'i-lucide-user-x')
  }

  function removeAttendee(id: string): void {
    const attendee = byId(id)
    if (!attendee) return
    attendees.value = attendees.value.filter(a => a.id !== id)
    if (selfId.value === id) selfId.value = null
    useMeetingStore().log(`${attendee.name} was removed from the room`, 'error', 'i-lucide-user-minus')
  }

  function setRole(id: string, role: Role): void {
    const attendee = byId(id)
    if (!attendee || attendee.role === role) return
    const previous = attendee.role
    attendee.role = role
    if (role === 'participant') {
      attendee.micOn = false
      attendee.cameraOn = false
    }
    const verb = ROLE_ORDER[role] < ROLE_ORDER[previous] ? 'promoted to' : 'changed to'
    useMeetingStore().log(
      `${attendee.name} ${verb} ${ROLE_META[role].label}`,
      'info',
      ROLE_META[role].icon
    )
  }

  function setStatus(id: string, status: AttendeeStatus): void {
    const attendee = byId(id)
    if (!attendee) return

    const meeting = useMeetingStore()
    if (attendee.isSelf && !meeting.options.statusEnabled && !isHost.value) return

    const timer = transientTimers.get(id)
    if (timer) {
      clearTimeout(timer)
      transientTimers.delete(id)
    }

    attendee.status = status
    attendee.statusAt = status === 'none' ? null : Date.now()

    const meta = STATUS_MAP[status]
    if (meta) {
      meeting.log(`${attendee.name}: ${meta.label}`, status === 'raise-hand' ? 'warning' : 'info', meta.icon)
      if (meta.transient) {
        transientTimers.set(
          id,
          setTimeout(() => {
            const current = byId(id)
            if (current && current.status === status) {
              current.status = 'none'
              current.statusAt = null
            }
            transientTimers.delete(id)
          }, 6000)
        )
      }
    }
  }

  function toggleStatus(id: string, status: AttendeeStatus): void {
    const attendee = byId(id)
    if (!attendee) return
    setStatus(id, attendee.status === status ? 'none' : status)
  }

  function clearStatus(id: string): void {
    setStatus(id, 'none')
  }

  function clearAllStatuses(): void {
    attendees.value.forEach(a => {
      a.status = 'none'
      a.statusAt = null
    })
    useMeetingStore().log('All statuses cleared', 'info', 'i-lucide-eraser')
  }

  function lowerAllHands(): void {
    attendees.value
      .filter(a => a.status === 'raise-hand')
      .forEach(a => {
        a.status = 'none'
        a.statusAt = null
      })
    useMeetingStore().log('All raised hands lowered', 'info', 'i-lucide-hand')
  }

  function toggleMic(id: string): void {
    const attendee = byId(id)
    if (!attendee) return
    if (attendee.micBlocked && !isHost.value) return
    attendee.micOn = !attendee.micOn
    if (!attendee.micOn) attendee.speaking = false
    if (attendee.isSelf) {
      useMeetingStore().log(
        `You ${attendee.micOn ? 'unmuted' : 'muted'} your microphone`,
        'info',
        attendee.micOn ? 'i-lucide-mic' : 'i-lucide-mic-off'
      )
    }
  }

  function toggleCamera(id: string): void {
    const attendee = byId(id)
    if (!attendee) return
    attendee.cameraOn = !attendee.cameraOn
  }

  function setMicBlocked(id: string, blocked: boolean): void {
    const attendee = byId(id)
    if (!attendee) return
    attendee.micBlocked = blocked
    if (blocked) {
      attendee.micOn = false
      attendee.speaking = false
    }
    useMeetingStore().log(
      `${attendee.name}'s microphone ${blocked ? 'revoked' : 'restored'}`,
      blocked ? 'warning' : 'success',
      blocked ? 'i-lucide-mic-off' : 'i-lucide-mic'
    )
  }

  function muteEveryone(): void {
    attendees.value.forEach(a => {
      if (!a.isSelf) {
        a.micOn = false
        a.speaking = false
      }
    })
    useMeetingStore().log('All attendees muted', 'warning', 'i-lucide-mic-off')
  }

  function setSpeaking(id: string, speaking: boolean): void {
    const attendee = byId(id)
    if (attendee) attendee.speaking = speaking && attendee.micOn
  }

  function setConnection(id: string, connection: Connection): void {
    const attendee = byId(id)
    if (attendee) attendee.connection = connection
  }

  function resetFilters(): void {
    query.value = ''
    roleFilter.value = 'all'
    sortBy.value = 'role'
  }

  function reset(): void {
    transientTimers.forEach(clearTimeout)
    transientTimers.clear()
    attendees.value = seedRoster()
    selfId.value = null
    resetFilters()
  }

  /* ------------------------------------------------------ persistence */

  persist<AttendeeSnapshot>(KEY, () => ({
    attendees: attendees.value,
    selfId: selfId.value
  }))

  return {
    // state
    attendees,
    selfId,
    query,
    roleFilter,
    sortBy,
    groupByRole,
    // computed
    self,
    myRole,
    isHost,
    isPresenter,
    canModerate,
    canPresent,
    total,
    counts,
    raisedHands,
    activeStatuses,
    speakers,
    filtered,
    grouped,
    // helpers
    byId,
    nameOf,
    // actions
    join,
    leave,
    renameSelf,
    addAttendee,
    inviteRandom,
    admitFromLobby,
    denyFromLobby,
    removeAttendee,
    setRole,
    setStatus,
    toggleStatus,
    clearStatus,
    clearAllStatuses,
    lowerAllHands,
    toggleMic,
    toggleCamera,
    setMicBlocked,
    muteEveryone,
    setSpeaking,
    setConnection,
    resetFilters,
    reset
  }
})
