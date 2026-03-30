import express from 'express'
import cors from 'cors'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001
const DATA_FILE = path.join(__dirname, 'data', 'feedback.json')

app.use(cors())
app.use(express.json({ limit: '10mb' }))

// Serve built React app (production)
app.use(express.static(path.join(__dirname, 'build')))

// ── Ensure data directory & file exist ────────────────────────────────────────
function ensureDataFile() {
  const dir = path.join(__dirname, 'data')
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8')
}

function readFeedbacks() {
  ensureDataFile()
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
  } catch {
    return []
  }
}

function writeFeedbacks(data) {
  ensureDataFile()
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8')
}

// ── GET /api/feedback — return all saved feedbacks ────────────────────────────
app.get('/api/feedback', (req, res) => {
  try {
    const data = readFeedbacks()
    res.json(data)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// ── POST /api/feedback — save a single feedback record ───────────────────────
app.post('/api/feedback', (req, res) => {
  try {
    const record = req.body
    if (!record || !record.id) {
      return res.status(400).json({ error: 'Missing record or id' })
    }
    const data = readFeedbacks()
    const existingIndex = data.findIndex((r) => r.id === record.id)
    if (existingIndex >= 0) {
      // Update existing
      data[existingIndex] = { ...record, serverUpdatedAt: new Date().toISOString() }
    } else {
      // Add new
      data.push({ ...record, serverSavedAt: new Date().toISOString() })
    }
    writeFeedbacks(data)
    res.json({ success: true, total: data.length })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// ── DELETE /api/feedback/:id — delete a single record ────────────────────────
app.delete('/api/feedback/:id', (req, res) => {
  try {
    const { id } = req.params
    const data = readFeedbacks()
    const filtered = data.filter((r) => r.id !== id)
    writeFeedbacks(filtered)
    res.json({ success: true, total: filtered.length })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// ── GET /api/feedback/export — download as JSON file ─────────────────────────
app.get('/api/feedback/export', (req, res) => {
  try {
    const data = readFeedbacks()
    const filename = `feedback-export-${new Date().toISOString().slice(0, 10)}.json`
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.setHeader('Content-Type', 'application/json')
    res.send(JSON.stringify(data, null, 2))
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// ── Fallback: serve React app for all other routes ────────────────────────────
app.get('/{*path}', (req, res) => {
  const indexPath = path.join(__dirname, 'build', 'index.html')
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath)
  } else {
    res.status(404).send('Build not found. Run: npm run build')
  }
})

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`)
  console.log(`📁 Feedback data: ${DATA_FILE}`)
})
