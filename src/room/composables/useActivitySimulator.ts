/**
 * Client-side "server": makes the demo room feel alive.
 * Remote attendees type, chat, react, change status, join and leave — all driven
 * from a single timer, and fully switchable from the Meeting pod options.
 */
import { onScopeDispose, watch } from 'vue'
import type { AttendeeStatus } from '@/room/types'
import { EXTRA_NAMES, useAttendeeStore } from '@/room/stores/attendee.store.ts'
import { useChatMStore, EVERYONE_CHANNEL } from '@/room/stores/chat.store.ts'
import { useMeetingStore } from '@/room/stores/meeting.store.ts'

const LINES = [
  'Good point — let me note that down.',
  'Can you share that link again?',
  'I lost audio for a second, all good now.',
  'Agreed, that matches what we saw last sprint.',
  '+1 to shipping behind a flag first.',
  'Do we have numbers for last week?',
  'I can take that action item.',
  'Let’s park this and follow up offline.',
  'Sounds good to me 👍',
  'Quick question: does this affect onboarding?',
  'I will post the summary in chat afterwards.',
  'My camera is misbehaving, staying on audio.',
  'That deadline feels tight but doable.',
  'Nice work on the dashboard rewrite!'
]

const STATUSES: AttendeeStatus[] = [
  'raise-hand', 'agree', 'agree', 'applause', 'laughter', 'speak-louder', 'stepped-away', 'disagree'
]

const REACTIONS = ['👍', '❤️', '😂', '🎉', '👏', '🔥']

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)]!
}

export function useActivitySimulator() {
  const meeting = useMeetingStore()
  const attendees = useAttendeeStore()
  const chat = useChatMStore()

  let timer: ReturnType<typeof setInterval> | undefined
  let speakingTimer: ReturnType<typeof setInterval> | undefined

  function bots() {
    return attendees.attendees.filter(a => a.isBot)
  }

  function tick(): void {
    const pool = bots()
    if (!pool.length) return
    const actor = pick(pool)
    const roll = Math.random()

    if (roll < 0.42) {
      // typing → message
      chat.setTyping(actor.id, EVERYONE_CHANNEL)
      window.setTimeout(() => {
        if (meeting.isLive && meeting.options.simulateActivity) {
          chat.receive(actor.id, pick(LINES), EVERYONE_CHANNEL)
        }
      }, 1400 + Math.random() * 1200)
      return
    }

    if (roll < 0.62) {
      if (!meeting.options.statusEnabled) return
      attendees.setStatus(actor.id, pick(STATUSES))
      return
    }

    if (roll < 0.76) {
      // react to one of the last public messages
      const recent = chat.messages
        .filter(m => m.channelId === EVERYONE_CHANNEL && !m.deletedAt && m.kind === 'message')
        .slice(-6)
      if (!recent.length) return
      const message = pick(recent)
      const emoji = pick(REACTIONS)
      const reaction = message.reactions.find(r => r.emoji === emoji)
      if (reaction) {
        if (!reaction.by.includes(actor.id)) reaction.by.push(actor.id)
      } else {
        message.reactions.push({ emoji, by: [actor.id] })
      }
      return
    }

    if (roll < 0.86) {
      attendees.setConnection(actor.id, pick(['good', 'good', 'fair', 'poor']))
      return
    }

    if (roll < 0.94) {
      const taken = new Set(attendees.attendees.map(a => a.name))
      const candidate = EXTRA_NAMES.filter(n => !taken.has(n))
      if (!candidate.length) return
      const name = pick(candidate)
      if (meeting.options.lobbyEnabled) meeting.knock(name)
      else attendees.addAttendee({ name, role: 'participant', isBot: true })
      return
    }

    // someone drops off
    const leavers = pool.filter(a => a.role === 'participant')
    if (leavers.length > 4) {
      const leaver = pick(leavers)
      attendees.removeAttendee(leaver.id)
    }
  }

  function speakingTick(): void {
    const pool = bots().filter(a => a.micOn)
    attendees.attendees.forEach(a => {
      if (a.isBot && a.speaking) attendees.setSpeaking(a.id, false)
    })
    if (pool.length && Math.random() < 0.75) attendees.setSpeaking(pick(pool).id, true)
  }

  function start(): void {
    stop()
    timer = setInterval(tick, 5200)
    speakingTimer = setInterval(speakingTick, 2600)
  }

  function stop(): void {
    if (timer) clearInterval(timer)
    if (speakingTimer) clearInterval(speakingTimer)
    timer = undefined
    speakingTimer = undefined
    attendees.attendees.forEach(a => {
      if (a.isBot && a.speaking) attendees.setSpeaking(a.id, false)
    })
  }

  watch(
    () => meeting.isLive && meeting.options.simulateActivity,
    active => (active ? start() : stop()),
    { immediate: true }
  )

  onScopeDispose(stop)

  return { start, stop }
}
