import { addNotificationJob } from './services/notificationService.js'

const test = async () => {
  await addNotificationJob({
    userId: "123",
    type: "progress_update",
    payload: {
      name: "Asiya",
      progress: 65
    }
  })
}

test()