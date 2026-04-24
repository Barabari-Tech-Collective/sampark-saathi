import fs from 'fs'
import csv from 'csv-parser'
import prisma from '../config/db.js'
import { notificationQueue } from '../queue/queue.js'

// define once (outside loop)
function extractEnglishScore(value) {
  if (!value) return 0
  const match = value.match(/\d+/)
  return match ? Number(match[0]) : 0
}

export const handleCSVUpload = async (req, res) => {
  try {
    const filePath = req.file.path
    const results = []

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', async () => {

        // 1. Create Batch
        const batch = await prisma.batch.create({
          data: {
            name: `batch-${Date.now()}`,
            totalCount: results.length
          }
        })

        // 2. Process rows
        for (const row of results) {

          // match exact CSV header
          const rawEnglish = row["English Communication Level"] || row.englishCommunicationLevel
          const englishScore = extractEnglishScore(rawEnglish)

          const name = row.name
          const phone = row.phone
          const domain = row.domain

          // skip invalid rows
          if (!phone) {
            console.log("Skipping row, no phone:", row)
            continue
          }

          const cleanPhone = phone.replace(/\D/g, '')

          // 3. Upsert user
          const user = await prisma.user.upsert({
            where: { phone: cleanPhone },
            update: {
              name,
              englishScore,
              domain,
              batchId: batch.id
            },
            create: {
              name,
              phone: cleanPhone,
              englishScore,
              domain,
              batchId: batch.id
            }
          })

          // 4. Welcome
          await notificationQueue.add('send-notification', {
            userId: user.id,
            type: "welcome",
            payload: {}
          })

          //5. English condition
          if (englishScore > 3) {
            await notificationQueue.add('send-notification', {
              userId: user.id,
              type: "english_passed",
              payload: {}
            })
          }
        }

        // cleanup
        fs.unlinkSync(filePath)

        res.json({
          message: "Batch processed successfully",
          batchId: batch.id,
          total: results.length
        })
      })

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Upload failed" })
  }
}