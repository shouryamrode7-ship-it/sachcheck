import { useState } from 'react'
import { ShieldAlert, ShieldCheck, TriangleAlert, Volume2, Square } from 'lucide-react'

const TONES = {
  high: { Icon: ShieldAlert, stamp: 'border-red-800 text-red-800' },
  suspicious: { Icon: TriangleAlert, stamp: 'border-amber-800 text-amber-800' },
  low: { Icon: ShieldCheck, stamp: 'border-green-800 text-green-800' },
}

// Merge overlapping highlights and remember which note numbers belong to each one.
function mergeRanges(ranges, numberOf) {
  const sorted = [...ranges].sort((a, b) => a.start - b.start)
  const out = []
  for (const r of sorted) {
    const n = numberOf[r.id]
    const last = out[out.length - 1]
    if (last && r.start <= last.end) {
      last.end = Math.max(last.end, r.end)
      last.nums.add(n)
    } else {
      out.push({ start: r.start, end: r.end, nums: new Set([n]) })
    }
  }
  return out
}

function noteLabel(nums) {
  const list = [...nums].sort((a, b) => a - b)
  return list.length > 2 ? `${list[0]},${list[1]}+${list.length - 2}` : list.join(',')
}

function Slip({ text, ranges, numberOf }) {
  const parts = []
  let pos = 0
  mergeRanges(ranges, numberOf).forEach((r, i) => {
    if (r.start > pos) parts.push(text.slice(pos, r.start))
    parts.push(
      <span key={i}>
        <mark className="bg-[#FFE45C] px-0.5 text-slate-900 underline decoration-slate-900 decoration-2 underline-offset-4">
          {text.slice(r.start, r.end)}
        </mark>
        <span className="ml-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-red-800 px-1.5 align-middle text-sm font-bold leading-none text-white">
        {noteLabel(r.nums)}
        </span>
      </span>
    )
    pos = r.end
  })
  if (pos < text.length) parts.push(text.slice(pos))
  return (
    <p className="whitespace-pre-wrap break-words border border-slate-400 border-t-2 [border-top-style:dashed] bg-white px-4 py-5 text-lg leading-8">
      {parts}
    </p>
  )
}

export default function Result({ t, lang, result, text }) {
  const [speaking, setSpeaking] = useState(false)
  const { Icon, stamp } = TONES[result.level]
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window
  const warnings = result.findings.filter((f) => f.weight > 0).sort((a, b) => b.weight - a.weight)
  const reassuring = result.findings.filter((f) => f.weight < 0)
  const numberOf = Object.fromEntries(warnings.map((f, i) => [f.id, i + 1]))

  function speak() {
    window.speechSynthesis.cancel()
    const lines = [t.levels[result.level], t.summary[result.level], ...warnings.map((f) => t.findings[f.id].title), ...t.next[result.level]]
    const u = new SpeechSynthesisUtterance(lines.join('. '))
    u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    u.onend = () => setSpeaking(false)
    u.onerror = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(u)
  }

  function stop() {
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }

  return (
    <section aria-live="polite" className="space-y-8">
      <div className="space-y-4">
        <div
          key={`${result.level}-${result.score}-${text.length}`}
          className={`stamp inline-flex max-w-full items-center gap-3 border-4 border-double bg-white px-4 py-3 ${stamp}`}
        >
          <Icon aria-hidden="true" className="h-9 w-9 shrink-0" />
          <h2 className="text-2xl leading-tight">{t.levels[result.level]}</h2>
        </div>
        <p className="text-lg leading-7">{t.summary[result.level]}</p>
        <p className="text-sm font-semibold text-slate-700">{t.score}: {result.score}/100</p>
        {canSpeak && (
          <button
            type="button"
            onClick={speaking ? stop : speak}
            className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border-2 border-slate-900 bg-white px-4 text-base font-semibold hover:bg-slate-100"
          >
            {speaking ? <Square aria-hidden="true" className="h-5 w-5" /> : <Volume2 aria-hidden="true" className="h-5 w-5" />}
            {speaking ? t.stop : t.readAloud}
          </button>
        )}
      </div>

      {result.ranges.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">{t.markedTitle}</h2>
          <Slip text={text} ranges={result.ranges} numberOf={numberOf} />
        </div>
      )}

      {warnings.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">{t.whyTitle}</h2>
          <ol className="divide-y divide-slate-300 border-y border-slate-300">
            {warnings.map((f, i) => (
              <li key={f.id} className="flex gap-3 py-4">
               <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-800 text-sm font-bold leading-none text-white">{i + 1}</span>
                <div>
                  <h3 className="text-base font-semibold">{t.findings[f.id].title}</h3>
                  <p className="mt-1 text-base text-slate-700">{t.findings[f.id].text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {reassuring.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">{t.goodTitle}</h2>
          {reassuring.map((f) => (
            <div key={f.id} className="border-l-4 border-green-800 bg-white py-3 pl-4 pr-3">
              <h3 className="text-base font-semibold text-green-900">{t.findings[f.id].title}</h3>
              <p className="mt-1 text-base text-slate-700">{t.findings[f.id].text}</p>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">{t.nextTitle}</h2>
        <ol className="list-decimal space-y-2 pl-6 text-lg leading-7">
          {t.next[result.level].map((step) => <li key={step}>{step}</li>)}
        </ol>
        <p className="border-l-4 border-slate-900 bg-white py-3 pl-4 pr-3 text-base">{t.report}</p>
      </div>

      <p className="text-sm text-slate-700">{t.indicatorNote}</p>
    </section>
  )
}