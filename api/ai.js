import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({ apiKey: process.env.HACKDAY_API_KEY })

const MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite']

async function generate(prompt) {
  let lastError
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const result = await ai.models.generateContent({ model, contents: prompt })
        return result.text
      } catch (e) {
        lastError = e
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
      }
    }
  }
  throw lastError
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  try {
    const { prompt } = req.body || {}
    if (!prompt) return res.status(400).json({ error: 'Prompt is required' })
    const text = await generate(prompt)
    return res.status(200).json({ text })
  } catch (e) {
    return res.status(500).json({ error: e.message })
  }
}