import '../config/env.js'
import twilio from 'twilio'

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
)

console.log("SID:", process.env.TWILIO_ACCOUNT_SID)

export const sendWhatsAppMessage = async ({ to, message }) => {
  try {
    const res = await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: `whatsapp:+91${to}`,
      body: message
    })

    console.log("Message sent:", res.sid)
    return res
  } catch (error) {
    console.error("Error sending message:", error.message)
    throw error
  }
}