# SachCheck

**Hackday 2.0 | Challenge FIN07: Regional-Language Fake-Loan Message and Link Checker (On-Device)**

SachCheck lets a person paste a loan message they received and get a calm, plain-language verdict: is this likely a scam, why, and what to do next. It works in English and Hindi, understands Hinglish, and **runs entirely in the browser. The message never leaves the device.**

Live demo: https://sachcheck-india.vercel.app

> Educational demo. All sample messages, lender names and links are fictional. SachCheck gives guidance only; it does not file reports, contact anyone or recover money.

## The problem

Fake loan offers reach people by SMS and WhatsApp: "pre-approved loan, pay a small processing fee", "install this app to get your money", "share the OTP to verify". People often receive them in a calm moment, with time to think, but have no quick way to check. Sending the message to a server for checking is itself a privacy risk, because these messages contain personal details.

## What it does

- **Paste a message, get a verdict.** A stamp shows High risk, Suspicious or Low risk, with a 0 to 100 score.
- **See exactly why.** Warning signs are highlighted in the message, and each carries a number that matches a plain-language explanation underneath.
- **Safe next steps.** Simple advice for each level, including the national cyber fraud helpline **1930** and **cybercrime.gov.in** for reporting.
- **English and Hindi**, with Hinglish scam patterns detected.
- **Links are never opened.** URLs are only analysed as text: missing HTTPS, IP addresses, link shorteners, `.apk` downloads, risky domains, look-alike domains.
- **Read aloud** in Hindi or English for people who find reading hard.
- **Works offline** as an installable web app (PWA).
- **Test Lab** runs 40 synthetic messages (20 scam, 20 genuine) in the browser and shows accuracy, precision, recall, false alarms and speed.

## How it works

A rule engine of weighted checks, with no network call and no AI service at runtime:

1. Weighted patterns in English, Hindi and Hinglish (advance fees, OTP and PIN requests, remote-access apps, threats, urgency, "too good to be true" offers, fake authority, app installs, document requests).
2. URL analysis of any links found in the text.
3. Negation handling, so "never share your OTP" is not treated as a request for the OTP.
4. Context handling, so a mention of the official Play Store is not treated as a risky app install.
5. Each rule counts once. The weights add up to a score from 0 to 100: 60 or more is High risk, 25 to 59 is Suspicious, below 25 is Low risk.

Every verdict can be explained, because it is built only from the findings shown on screen.

## Privacy

- No backend, no database, no analytics, no accounts.
- The message is processed in memory in the browser. Open the Network tab while checking a message: nothing is sent.
- Fonts and code are bundled, so it works with no connection once loaded.

## Honest limits

- The Test Lab reports about 90% accuracy on its 40 synthetic messages. **The rules were tuned on that same set, so this is optimistic and not a real-world accuracy figure.** The screen says so.
- Known gaps: a polite scam with no warning keywords can be missed, and a genuine "pre-approved" bank offer can be over-flagged.
- Only English, Hindi and Hinglish so far.
- It is guidance, not proof. When unsure, contact the lender through its official app or number.

## Tech stack

React, Vite, Tailwind CSS, lucide-react icons, vite-plugin-pwa for offline use, `@fontsource` fonts (Hind and Rozha One, with Devanagari), Web Speech API for read-aloud. Deployed on Vercel.

## Run it locally

```
npm install
npm run dev
```

Production build with offline support (service workers work only in a production build):

```
npm run build
npm run preview
```

## Project structure

```
src/engine/    rules.js, url.js, analyze.js: the on-device checker
src/i18n/      en.js, hi.js: all user-facing text
src/components/ Result.jsx, TestLab.jsx
src/testlab/   dataset.js: 40 synthetic test messages
src/samples.js five fictional example messages
```

## Roadmap

- More regional languages (Tamil, Telugu, Marathi, Bengali) through the same text dictionaries.
- A browser extension and a share-to-SachCheck action on phones.
- A larger, independently labelled synthetic test set.
- A tested on-device language model to catch polite scams that rules miss.

## Ownership

Built solo for Hackday 2.0 by the participant, who retains ownership.
