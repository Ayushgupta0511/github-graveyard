import type { GhErrorKind } from './githubClient'

export type StatusKind = GhErrorKind | 'empty'

export interface StatusMessage {
  title: string
  detail: string
  tone: 'danger' | 'calm'
}

export function statusMessage(kind: StatusKind, username: string, thresholdDays = 90): StatusMessage {
  switch (kind) {
    case 'not_found':
      return {
        title: 'No grave by that name...',
        detail: `We searched everywhere for "${username}" and found only dust.`,
        tone: 'danger',
      }
    case 'rate_limit':
      return {
        title: 'The spirits are tired. Come back later.',
        detail: 'GitHub has asked us to stop knocking for a while. Try again in a bit.',
        tone: 'danger',
      }
    case 'network':
      return {
        title: 'The ghost lines are down.',
        detail: 'We could not reach GitHub. Check your connection and try again.',
        tone: 'danger',
      }
    case 'empty':
      return {
        title: 'Your graveyard is empty... suspiciously alive.',
        detail: `${username} has no repos untouched for ${thresholdDays}+ days.`,
        tone: 'calm',
      }
  }
}
