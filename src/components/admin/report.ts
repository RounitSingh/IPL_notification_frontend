import { toast } from 'sonner'
import { errorMessage } from '@/lib/api'
import { useChangeLogStore } from '@/store/changeLog'

/**
 * Run an admin write, then wait for the outbox event it produced and say how many fans heard about it.
 * The waiter is registered before the request so the socket event can never be missed.
 */
export async function saveAndReport<T>(teamId: string, action: () => Promise<T>, label = 'Saved'): Promise<T | undefined> {
  const wait = useChangeLogStore.getState().waitForChange(teamId)
  let result: T
  try {
    result = await action()
  } catch (err) {
    toast.error(errorMessage(err))
    return undefined
  }
  const entry = await wait
  if (!entry) {
    toast.success(`${label}.`)
  } else if (entry.notified > 0) {
    toast.success(`${label} · change #${entry.id}`, {
      description: `${entry.notified} fan${entry.notified > 1 ? 's' : ''} notified: ${entry.summary}`,
    })
  } else {
    toast.success(`${label} · change #${entry.id}`, {
      description: entry.summary.startsWith('draft')
        ? 'Draft saved quietly. Fans hear about it when you publish.'
        : 'No subscriber follows this here.',
    })
  }
  return result
}
