import prisma from '../config/db.js'
import { notificationQueue } from '../queue/queue.js'

export const handleInterviewResult = async (req, res) => {
  try {
    const { phone, score, domain } = req.body

    if (!phone || score === undefined) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    // Normalize phone
    const cleanPhone = phone.replace(/\D/g, '')

    // Find user
    const user = await prisma.user.findUnique({
      where: { phone: cleanPhone }
    })

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    // Store event (for tracking + idempotency later)
    await prisma.event.create({
      data: {
        userId: user.id,
        source: "samvaad_saathi",
        type: "interview_result",
        payload: { score, domain }
      }
    })

    // Decide next action
    let type = ""

    if (score >= 6) {
      type = "interview_passed"
    } else {
      type = "interview_retry"
    }

    // Push to queue
    await notificationQueue.add('send-notification', {
      userId: user.id,
      type,
      payload: { score, domain }
    })

    res.json({ message: "Webhook processed successfully" })

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Webhook failed" })
  }
}