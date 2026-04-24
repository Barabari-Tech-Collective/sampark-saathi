import express from 'express'
import multer from 'multer'
import { handleCSVUpload } from '../controllers/adminController.js'

const router = express.Router()

const upload = multer({ dest: 'uploads/' })

router.post('/upload', upload.single('file'), handleCSVUpload)

export default router;