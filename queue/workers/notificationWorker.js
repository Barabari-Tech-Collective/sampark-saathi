import '../../config/env.js'
import { Worker } from 'bullmq'
import connection from '../../config/redis.js'
import prisma from '../../config/db.js'
import { sendWhatsAppMessage } from '../../services/whatsappService.js'

const worker = new Worker(
  'notification-queue',
  async (job) => {
    const { userId, type, payload } = job.data

    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user || !user.whatsappOptIn) {
      console.log("User not eligible")
      return
    }

    let message = ""

    //1. Welcome
    if (type === "welcome") {
      message = `Hi ${user.name || ""} 👋

Welcome to the program 🚀
We’ll guide you step by step towards placements.

Stay consistent and keep learning`
    }

    // 2. English Passed → Samvaad Saathi
    if (type === "english_passed") {
      message = `Great job ${user.name || ""}! 🎉

Your communication level looks strong

👉 Take your mock interview here:
https://samvaad-sathi.barabaricollective.org

Give your best shot 🚀`
    }

    // 3. Domain Interview
//     if (type === "domain_interview") {
//       message = `Awesome ${user.name || ""}! 🚀

// You're ready for your ${user.domain} interview 💻

// 👉 Attempt now:
// https://samvaad-sathi.barabaricollective.org

// All the best`
//     }
switch (type) {

  case "interview_passed":
    message = `Great job! 🎉

You performed well in your interview.

Now take the next step:
👉 Attempt a ${payload.domain} interview

Sharpen your skills and move closer to placement 🚀`
    break

  case "interview_retry":
    message = `Keep going 💪

Your last interview needs improvement.

👉 Practice again on Samvaad Saathi:
https://samvaad-sathi.barabaricollective.org

Consistency will get you there 🚀`
    break
}

    // Safety check
    if (!message) {
      console.log("No message template for type:", type)
      return
    }

    try {
      const res = await sendWhatsAppMessage({
        to: user.phone,
        message
      })

      console.log("Sent:", res.sid)

      await prisma.messageLog.create({
        data: {
          userId: user.id,
          templateName: type,
          status: "sent",
          payload,
          sentAt: new Date()
        }
      })

    } catch (error) {
      console.error("Error:", error.message)

      await prisma.messageLog.create({
        data: {
          userId: user.id,
          templateName: type,
          status: "failed",
          payload,
          errorMessage: error.message
        }
      })
    }
  },
  { connection }
)