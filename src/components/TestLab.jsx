import { useMemo } from 'react'
import { Check, X } from 'lucide-react'
import { analyze } from '../engine/analyze.js'
import { DATASET } from '../testlab/dataset.js'
import en from '../i18n/en.js'

const pct = (x) => (x * 100).toFixed(1) + '%'

function Stat({ label, value, hint }) {
  return (
    <div className="rounded-lg border border-slate-300 bg-white p-4">
      <p className="text-sm font-medium text-slate-700">{label}</p>
      <p className="text-3xl font-bold text-indigo-900">{value}</p>
      <p className="text-sm text-slate-700">{hint}</p>
    </div>
  )
}

export default function TestLab() {
  const { rows, tp, fp, tn, fn, ms } = useMemo(() => {
    // eslint-disable-next-line react-hooks/purity
    const t0 = performance.now()
    const rows = DATASET.map((item) => {
      const r = analyze(item.text)
      const flagged = r.level !== 'low'
      return {
        ...item,
        level: r.level,
        score: r.score,
        flagged,
        correct: flagged === (item.label === 'scam'),
        flags: r.findings.filter((f) => f.weight > 0).map((f) => en.findings[f.id].title),
      }
    })

    // eslint-disable-next-line react-hooks/purity
    const ms = performance.now() - t0
    const count = (label, flagged) => rows.filter((r) => r.label === label && r.flagged === flagged).length
    return { rows, tp: count('scam', true), fp: count('genuine', true), tn: count('genuine', false), fn: count('scam', false), ms }
  }, [])

  const total = rows.length
  const mistakes = rows.filter((r) => !r.correct)

  return (
    <div className="space-y-6">
      <p className="rounded-lg border border-amber-700 bg-amber-50 p-3 text-base text-amber-900">
        These {total} messages are made-up examples written by the developer. The rules were adjusted after a first run on this same set, so
        these numbers show how the checker behaves, not how accurate it would be on real messages.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Accuracy" value={pct((tp + tn) / total)} hint={`${tp + tn} of ${total} correct`} />
        <Stat label="Precision" value={pct(tp / (tp + fp || 1))} hint="Of messages we flagged, how many were real scams" />
        <Stat label="Recall" value={pct(tp / (tp + fn || 1))} hint="Of real scams, how many we caught" />
        <Stat label="Speed" value={`${(ms / total).toFixed(2)} ms`} hint="Per message, on this device" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-base">
          <caption className="pb-2 text-left text-lg font-semibold">Results at a glance</caption>
          <thead>
            <tr className="bg-slate-100">
              <th scope="col" className="border border-slate-300 p-2 text-left"></th>
              <th scope="col" className="border border-slate-300 p-2 text-left">Flagged</th>
              <th scope="col" className="border border-slate-300 p-2 text-left">Not flagged</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className="border border-slate-300 p-2 text-left">Real scams</th>
              <td className="border border-slate-300 p-2">{tp} caught</td>
              <td className="border border-slate-300 p-2">{fn} missed</td>
            </tr>
            <tr>
              <th scope="row" className="border border-slate-300 p-2 text-left">Genuine messages</th>
              <td className="border border-slate-300 p-2">{fp} false alarms</td>
              <td className="border border-slate-300 p-2">{tn} correctly left alone</td>
            </tr>
          </tbody>
        </table>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Where it gets things wrong</h2>
        <ul className="space-y-3">
          {mistakes.map((r) => (
            <li key={r.id} className="rounded-lg border border-slate-300 bg-white p-4">
              <p className="font-semibold text-red-800">
                {r.label === 'scam' ? 'Missed scam' : 'False alarm'} ({r.id}): shown as "{en.levels[r.level]}"
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words text-base">{r.text}</p>
              <p className="mt-1 text-sm text-slate-700">
                {r.flags.length ? 'Signs found: ' + r.flags.join('; ') : 'No warning signs found in the text.'}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <details className="rounded-lg border border-slate-300 bg-white p-4">
        <summary className="min-h-11 cursor-pointer text-base font-semibold">All {total} results</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100">
                <th scope="col" className="border border-slate-300 p-2 text-left">ID</th>
                <th scope="col" className="border border-slate-300 p-2 text-left">Truth</th>
                <th scope="col" className="border border-slate-300 p-2 text-left">Verdict</th>
                <th scope="col" className="border border-slate-300 p-2 text-left">Score</th>
                <th scope="col" className="border border-slate-300 p-2 text-left">Result</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="border border-slate-300 p-2">{r.id}</td>
                  <td className="border border-slate-300 p-2">{r.label}</td>
                  <td className="border border-slate-300 p-2">{en.levels[r.level]}</td>
                  <td className="border border-slate-300 p-2">{r.score}</td>
                  <td className="border border-slate-300 p-2">
                    <span className="inline-flex items-center gap-1 font-medium">
                      {r.correct ? <Check aria-hidden="true" className="h-4 w-4" /> : <X aria-hidden="true" className="h-4 w-4" />}
                      {r.correct ? 'Correct' : 'Wrong'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}