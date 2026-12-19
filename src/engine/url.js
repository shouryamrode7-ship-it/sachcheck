const SHORTENERS = ['bit.ly', 'tinyurl.com', 'cutt.ly', 'rb.gy', 'is.gd', 'shorturl.at', 'tiny.cc', 'goo.gl', 't.co']
const RISKY_TLDS = ['xyz', 'top', 'click', 'loan', 'loans', 'work', 'online', 'site', 'icu', 'buzz', 'live', 'cfd', 'vip', 'shop', 'tk', 'ml', 'cc']
const OFFICIAL = {
  sbi: ['sbi.co.in', 'onlinesbi.sbi', 'sbi.bank.in'],
  hdfc: ['hdfcbank.com'],
  icici: ['icicibank.com'],
  axis: ['axisbank.com'],
  kotak: ['kotak.com'],
  rbi: ['rbi.org.in'],
  paytm: ['paytm.com'],
  phonepe: ['phonepe.com'],
  npci: ['npci.org.in'],
}

export const LINK_WEIGHTS = {
  link_apk: 35,
  link_ip: 30,
  link_lookalike: 30,
  link_punycode: 25,
  link_shortener: 20,
  link_risky_tld: 15,
  link_no_https: 10,
  link_many_hyphens: 10,
  link_official: -20,
}

const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"']+|\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:com|in|co\.in|net|org|xyz|top|click|loan|loans|work|online|site|icu|buzz|live|cfd|vip|shop|app|link|info|ly|gl|gd|gy|cc|tk|ml)\b(?:\/[^\s<>"']*)?/gi

export function findLinks(text) {
  const links = []
  for (const m of text.matchAll(URL_RE)) {
    if (text[m.index - 1] === '@') continue // email address, not a link
    const raw = m[0].replace(/[.,;:!?)\]]+$/, '')
    links.push({ raw, start: m.index, end: m.index + raw.length })
  }
  return links
}

export function analyzeUrl(raw) {
  const flags = []
  const href = /^https?:\/\//i.test(raw) ? raw : 'http://' + raw
  let url
  try {
    url = new URL(href)
  } catch {
    return { host: raw, flags: [] }
  }
  const host = url.hostname.toLowerCase()
  const path = url.pathname.toLowerCase()

  if (/^http:\/\//i.test(raw)) flags.push('link_no_https')
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) flags.push('link_ip')
  if (SHORTENERS.includes(host)) flags.push('link_shortener')
  if (/\.apk$/.test(path)) flags.push('link_apk')
  if (RISKY_TLDS.includes(host.split('.').pop())) flags.push('link_risky_tld')
  if ((host.match(/-/g) || []).length >= 2) flags.push('link_many_hyphens')
  if (host.includes('xn--')) flags.push('link_punycode')

  const isOfficial = Object.values(OFFICIAL).flat().some((d) => host === d || host.endsWith('.' + d))
  if (isOfficial) {
    flags.push('link_official')
  } else if (Object.keys(OFFICIAL).some((brand) => host.includes(brand))) {
    flags.push('link_lookalike')
  }
  return { host, flags }
}