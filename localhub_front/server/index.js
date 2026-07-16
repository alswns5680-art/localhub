import express from 'express'
import dotenv from 'dotenv'
import { resolve } from 'node:path'

dotenv.config({ path: resolve(process.cwd(), '.env.local') })

const app = express()
const port = process.env.PORT || 3000
const OPENAI_KEY = process.env.VITE_OPENAI_KEY || process.env.OPENAI_KEY
// Default model. Change via env `OPENAI_MODEL` if your project has access to another model.
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-5-mini'

if (!OPENAI_KEY) {
  console.warn('Warning: OPENAI_KEY or VITE_OPENAI_KEY is not set in environment variables.')
}

app.use(express.json())

app.post('/api/chat', async (req, res) => {
  if (!OPENAI_KEY) {
    return res.status(500).json({ error: 'OpenAI API key is missing on the server.' })
  }
  // Validate incoming messages
  if (!req.body || !Array.isArray(req.body.messages)) {
    return res.status(400).json({ error: 'Invalid request: expected { messages: Array } in JSON body' })
  }

  // Prepend a server-side system prompt unless the client already provided one.
  const systemPrompt = process.env.CHAT_SYSTEM_PROMPT || '항상 읽기 쉬운 문단(각 문단마다 한 줄을 비워 구분)을 사용하고, 목록·번호·강조를 사용해 가독성 좋게 응답하라.'
  let messages = req.body.messages
  if (!messages.length || messages[0].role !== 'system') {
    messages = [{ role: 'system', content: systemPrompt }, ...messages]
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
        messages,
      }),
    })

    let data
    try {
      data = await response.json()
    } catch (parseErr) {
      console.error('Failed to parse OpenAI response as JSON', parseErr)
      const text = await response.text().catch(() => '')
      console.error('OpenAI response text:', text)
      return res.status(502).json({ error: 'Invalid response from OpenAI', status: response.status, text })
    }

    if (!response.ok) {
      console.error('OpenAI API returned error', response.status, data)
      // If model is not available for this project, provide a clearer hint
      if (data && data.error && data.error.code === 'model_not_found') {
        return res.status(400).json({
          error: 'model_not_found',
          message: 'The configured model is not available for this OpenAI project. Set OPENAI_MODEL to a model your project can access (or remove it to use the default).',
          original: data,
        })
      }
      return res.status(response.status).json(data)
    }

    res.status(response.status).json(data)
  } catch (error) {
    console.error('Proxy server error:', error && (error.stack || error))
    // If underlying error is connection refused, include a helpful hint
    const detail = error && error.message ? error.message : String(error)
    res.status(500).json({ error: 'OpenAI proxy error', detail })
  }
})

// Simple health endpoint to verify the proxy server is running and has a key
app.get('/api/health', (req, res) => {
  res.json({ ok: true, openaiKeyPresent: !!OPENAI_KEY, model: OPENAI_MODEL })
})

app.listen(port, () => {
  console.log(`OpenAI proxy server running on http://localhost:${port}`)
})
