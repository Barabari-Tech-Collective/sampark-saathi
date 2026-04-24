import express from 'express'
import adminRoutes from './routes/adminRoutes.js'
import webhookRoutes from "./routes/webhookRoutes.js"
const app = express()

// Middleware
app.use(express.json())

// Routes
app.use('/admin', adminRoutes)
app.use('/webhook', webhookRoutes)

// Health check (optional but useful)
app.get('/', (req, res) => {
  res.send('Sampark Saathi API running 🚀')
})

const PORT = 3000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})