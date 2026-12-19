import { useEffect, useMemo, useState } from 'react'
import { Lock, Search, Trash2 } from 'lucide-react'
import { analyze } from './engine/analyze.js'
import { SAMPLES } from './samples.js'
import en from './i18n/en.js'
import hi from './i18n/hi.js'
import Result from './components/Result.jsx'
import TestLab from './components/TestLab.jsx'

export default function App() {
  const [lang, setLang] = useState('en')
  const [view, setView] = useState('check')
  const [text, setText] = useState('')
  const [submitted, setSubmitted] = useState(null)
  const t = lang === 'hi' ? hi : en

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const result = useMemo(() => (submitted === null ? null : analyze(submitted)), [submitted])

  function check(value = text) {
    window.speechSynthesis?.cancel()
    setSubmitted(value.trim())
  }

  function clear() {
    window.speechSynthesis?.cancel()
    setText('')
    setSubmitted(null)
  }

  return (
    <div className="mx-auto min-h-screen max-w-2xl space-y-6 px-4 py-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-indigo-900">{t.appName}</h1>
          <p className="mt-1 text-base text-slate-700">{t.tagline}</p>
        </div>
        <div role="group" aria-label="Language" className="flex shrink-0 gap-1 rounded-lg border border-slate-300 bg-white p-1">
          {[['en', 'English'], ['hi', 'हिन्दी']].map(([code, label]) => (
            <button
              key={code}
              type="button"
              aria-pressed={lang === code}
              onClick={() => setLang(code)}
              className={`min-h-11 min-w-11 cursor-pointer rounded-md px-3 text-base font-medium ${lang === code ? 'bg-indigo-700 text-white' : 'text-slate-800 hover:bg-slate-100'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <p className="flex items-start gap-2 rounded-lg border border-teal-700 bg-teal-50 p-3 text-base text-teal-900">
        <Lock aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
        {t.privacy}
      </p>

      <nav aria-label="Views" className="flex gap-2 border-b border-slate-300 pb-2">
        {[['check', t.tabCheck], ['lab', t.tabLab]].map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className={`min-h-11 cursor-pointer rounded-lg px-4 text-base font-semibold ${view === id ? 'bg-indigo-700 text-white' : 'text-slate-800 hover:bg-slate-100'}`}
          >
            {label}
          </button>
        ))}
      </nav>

      <main className="space-y-6">
        {view === 'lab' ? (
          <TestLab />
        ) : (
          <>
            <div className="space-y-3">
              <label htmlFor="msg" className="block text-lg font-semibold">{t.pasteLabel}</label>
              <textarea
                id="msg"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={6}
                placeholder={t.placeholder}
                className="w-full rounded-lg border border-slate-400 bg-white p-3 text-base"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => check()}
                  className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-700 px-5 text-lg font-semibold text-white hover:bg-indigo-800"
                >
                  <Search aria-hidden="true" className="h-5 w-5" />
                  {t.check}
                </button>
                <button
                  type="button"
                  onClick={clear}
                  className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border border-slate-400 bg-white px-4 text-base font-medium hover:bg-slate-100"
                >
                  <Trash2 aria-hidden="true" className="h-5 w-5" />
                  {t.clear}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-semibold text-slate-700">{t.trySamples}</h2>
              <div className="flex flex-wrap gap-2">
                {SAMPLES.map((s) => (
                  <button
                    key={s.label.en}
                    type="button"
                    onClick={() => { setText(s.text); check(s.text) }}
                    className="min-h-11 cursor-pointer rounded-full border border-indigo-700 bg-white px-4 text-base text-indigo-900 hover:bg-indigo-50"
                  >
                    {s.label[lang]}
                  </button>
                ))}
              </div>
            </div>

            {result && result.level === 'empty' && <p role="alert" className="text-base text-red-800">{t.emptyHint}</p>}
            {result && result.level !== 'empty' && <Result t={t} lang={lang} result={result} text={submitted} />}
          </>
        )}
      </main>

      <footer className="border-t border-slate-300 pt-4 text-sm text-slate-700">{t.simulation}</footer>
    </div>
  )
}