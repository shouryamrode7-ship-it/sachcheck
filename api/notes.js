import { connectDB } from '../lib/db.js'
import Note from '../models/note.js'

export default async function handler(req, res) {
  try {
    await connectDB()
    if (req.method === 'GET') {
      const notes = await Note.find().sort({ createdAt: -1 }).limit(50)
      return res.status(200).json(notes)
    }
    if (req.method === 'POST') {
      const { text } = req.body || {}
      if (!text || !text.trim()) return res.status(400).json({ error: 'Text is required' })
      const note = await Note.create({ text: text.trim() })
      return res.status(201).json(note)
    }
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (e) {
    return res.status(500).json({ error: e.message })
  }
}