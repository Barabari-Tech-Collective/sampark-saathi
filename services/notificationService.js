import { notificationQueue } from '../queue/queue.js'

export const addNotificationJob = async (event) => {
  await notificationQueue.add('send-notification', event, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000
    }
  })
}