import { RULES } from './rules.js'
import { findLinks, analyzeUrl, LINK_WEIGHTS } from './url.js'

// "Never share your OTP" is a safety warning, not a scam, so we skip matches near these words.
const NEGATION = /\b(do not|don'?t|dont|never|not to|avoid|nahi|mat|kabhi na|na karein)\b|मत|कभी नहीं|न करें|नहीं करें|ना करें/i

const BREAK = /[.,!?;।\n]/

function isNegated(text, start, end) {
  const before = text.slice(0, start).split(BREAK).at(-1)
  const after = text.slice(end).split(BREAK)[0]
  return NEGATION.test(before + text.slice(start, end) + after)
}

function levelFor(score) {
  if (score >= 60) return 'high'
  if (score >= 25) return 'suspicious'
  return 'low'
}

export function analyze(input) {
  const text = (input || '').trim()
  if (!text) return { level: 'empty', score: 0, findings: [], links: [], ranges: [] }

  const findings = []
  const ranges = []

  for (const rule of RULES) {
    const matches = []
    for (const p of rule.patterns) {
      const re = new RegExp(p.source, p.flags.includes('g') ? p.flags : p.flags + 'g')
      for (const m of text.matchAll(re)) {
        const start = m.index
        const end = m.index + m[0].length
        if (rule.negatable && isNegated(text, start, end)) continue
        if (rule.safeContext && rule.safeContext.test(text.slice(Math.max(0, start - 40), Math.min(text.length, end + 40)))) continue
        matches.push({ text: m[0], start, end })
      }
    }
    if (matches.length) {
      findings.push({ id: rule.id, weight: rule.weight, matches })
      matches.forEach((m) => ranges.push({ start: m.start, end: m.end, id: rule.id }))
    }
  }

  const links = findLinks(text).map((l) => ({ ...l, ...analyzeUrl(l.raw) }))
  for (const link of links) {
    for (const flag of link.flags) {
      const m = { text: link.raw, start: link.start, end: link.end }
      const existing = findings.find((f) => f.id === flag)
      if (existing) existing.matches.push(m)
      else findings.push({ id: flag, weight: LINK_WEIGHTS[flag], matches: [m] })
      if (LINK_WEIGHTS[flag] > 0) ranges.push({ start: link.start, end: link.end, id: flag })
    }
  }

  const score = Math.max(0, Math.min(100, findings.reduce((sum, f) => sum + f.weight, 0)))
  return { level: levelFor(score), score, findings, links, ranges }
}