import { Queue } from 'bullmq'
import connection from '../config/redis.js'

export const notificationQueue = new Queue('notification-queue', {
  connection
})