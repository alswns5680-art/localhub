import express from 'express'
import dotenv from 'dotenv'
import { resolve } from 'node:path'

dotenv.config({ path: resolve(process.cwd(), '.env.local') })

const app = express()
const port = process.env.PORT || 3000
const OPENAI_KEY = process.env.VITE_OPENAI_KEY || process.env.OPENAI_KEY
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-5-mini'

if (!OPENAI_KEY) {
  console.warn('Warning: OPENAI_KEY or VITE_OPENAI_KEY is not set in environment variables.')
}

app.use(express.json())

app.post('/api/chat', async (req, res) => {
  if (!OPENAI_KEY) {
    return res.status(500).json({ error: 'OpenAI API key is missing on the server.' })
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: req.body.messages,
      }),
    })

    const data = await response.json()
    res.status(response.status).json(data)
  } catch (error) {
    console.error('Proxy server error:', error)
    res.status(500).json({ error: 'OpenAI proxy error', detail: error.message })
  }
})

app.listen(port, () => {
  console.log(`OpenAI proxy server running on http://localhost:${port}`)
})
