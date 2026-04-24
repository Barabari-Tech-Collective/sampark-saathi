import express from 'express'
import { handleInterviewResult } from '../controllers/webhookController.js'

const router = express.Router()

router.post('/interview-result', handleInterviewResult)

export default router