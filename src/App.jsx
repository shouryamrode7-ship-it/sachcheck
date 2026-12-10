import { useEffect, useState } from 'react'

export default function App() {
  const [notes, setNotes] = useState([])
  const [text, setText] = useState('')
  const [prompt, setPrompt] = useState('')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState('')
  const [error, setError] = useState('')

  async function api(url, options) {
    const res = await fetch(url, options)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Something went wrong')
    return data
  }

  async function loadNotes() {
    try { setNotes(await api('/api/notes')) } catch (e) { setError(e.message) }
  }
  useEffect(() => { loadNotes() }, [])

  async function addNote(e) {
    e.preventDefault()
    setLoading('note'); setError('')
    try {
      await api('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      setText('')
      await loadNotes()
    } catch (err) { setError(err.message) }
    setLoading('')
  }

  async function askAI(e) {
    e.preventDefault()
    setLoading('ai'); setError(''); setAnswer('')
    try {
      const data = await api('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      setAnswer(data.text)
    } catch (err) { setError(err.message) }
    setLoading('')
  }

  return (
    <main className="mx-auto max-w-2xl space-y-8 p-6">
      <h1 className="text-3xl font-bold">Hackday Starter Kit</h1>
      {error && <p role="alert" className="rounded bg-red-100 p-3 text-red-800">{error}</p>}

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Database test</h2>
        <form onSubmit={addNote} className="flex gap-2">
          <input aria-label="Note" value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Write a note" className="flex-1 rounded border p-2" />
          <button disabled={loading === 'note'} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
            {loading === 'note' ? 'Saving...' : 'Save'}
          </button>
        </form>
        {notes.length === 0 ? <p className="text-gray-600">No notes yet. Add your first one.</p> :
          <ul className="space-y-1">{notes.map((n) => <li key={n._id} className="rounded border p-2">{n.text}</li>)}</ul>}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">AI test</h2>
        <form onSubmit={askAI} className="flex gap-2">
          <input aria-label="Prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask Gemini anything" className="flex-1 rounded border p-2" />
          <button disabled={loading === 'ai'} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
            {loading === 'ai' ? 'Thinking...' : 'Ask'}
          </button>
        </form>
        {answer && <p className="whitespace-pre-wrap rounded bg-gray-100 p-3">{answer}</p>}
      </section>
    </main>
  )
}