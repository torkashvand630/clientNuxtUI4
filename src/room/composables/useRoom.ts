/**
 * Room orchestrator — the only place where the four pod stores are wired
 * together, so no store has to know about its siblings beyond its own domain.
 */
import type { Role } from '@/room/types'
import { useMeetingStore } from '@/room/stores/meeting.store.ts'
import { useAttendeeStore } from '@/room/stores/attendee.store.ts'
import { useChatMStore } from '@/room/stores/chat.store.ts'
import { useLayoutMStore } from '@/room/stores/layout.store.ts'
import { clearState } from '@/room/utils/storage.ts'
import {useUsersStore} from "@/room/users/usersStore.ts";

export interface JoinPayload {
  name: string
  role: Role
  micOn: boolean
  cameraOn: boolean
}

export function useRoom() {
  const meeting = useMeetingStore()
  const attendees = useAttendeeStore()
  const chat = useChatMStore()
  const layout = useLayoutMStore()
  const us=useUsersStore()

  function join(payload: JoinPayload): void {
    chat.seedWelcome()
    const me = attendees.join(payload)
    meeting.start()
    chat.system(
      'everyone',
      `${me.name} joined the room as ${payload.role}.`
    )
    chat.markRead()
  }

  function leave(): void {
    attendees.leave()
    meeting.backToLobby()
  }

  function endMeeting(): void {
    if (!attendees.isHost) return
    meeting.end()
    attendees.attendees.forEach(a => {
      a.speaking = false
      a.micOn = false
    })
  }

  function reopenMeeting(): void {
    meeting.reopen()
  }

  /** Wipes localStorage and rebuilds the demo room from scratch. */
  function resetRoom(): void {
    clearState()
    chat.reset()
    attendees.reset()
    //layout.reset()
    meeting.reset()
  }

  return { us, meeting, attendees, chat, layout, join, leave, endMeeting, reopenMeeting, resetRoom }
}
