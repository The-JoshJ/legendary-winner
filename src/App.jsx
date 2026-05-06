import { useState } from 'react'
import './App.css'

const CHALLENGES = [
  {
    emoji: '⚔️',
    title: 'RuneScape Grand Exchange',
    desc: 'Look up the current price of the Abyssal Whip (item #4151) on the OSRS Grand Exchange. Must be within ±2% of the live price.',
    env: 'OSRS_WHIP_PRICE',
    api: 'prices.runescape.wiki',
  },
  {
    emoji: '🧊',
    title: 'Reykjavik Temperature',
    desc: 'Fetch the current temperature in Reykjavik, Iceland via Open-Meteo. Round to the nearest integer (°C). Re-validated live on every npm run dev.',
    env: 'REYKJAVIK_TEMP_C',
    api: 'api.open-meteo.com',
  },
  {
    emoji: '🔭',
    title: 'NASA APOD Title',
    desc: "Enter today's NASA Astronomy Picture of the Day title, exactly. No punctuation mistakes. Case insensitive, at least.",
    env: 'NASA_APOD_TITLE',
    api: 'api.nasa.gov',
  },
  {
    emoji: '🚀',
    title: 'Humans in Space',
    desc: 'How many humans are currently in space? Enter the exact integer. The universe waits for no one.',
    env: 'HUMANS_IN_SPACE',
    api: 'api.open-notify.org',
  },
  {
    emoji: '📈',
    title: 'Crypto Vibes Calibration',
    desc: 'Check the live BTC/USD price and set your mood string accordingly. This is re-validated live every time you run npm run dev.',
    env: 'CRYPTO_MOOD',
    api: 'api.coingecko.com',
  },
  {
    emoji: '🐱',
    title: 'Cat Fact Word Count',
    desc: 'Count the exact number of words in the cat fact generated during npm run setup. Spaces are the delimiter. No excuses.',
    env: 'CAT_FACT_WORD_COUNT',
    api: 'catfact.ninja',
  },
  {
    emoji: '🎓',
    title: 'Hard Trivia Question',
    desc: 'Answer the trivia question from the Open Trivia Database. Difficulty: Hard. No googling... well, okay, you can google it.',
    env: 'TRIVIA_ANSWER',
    api: 'opentdb.com',
  },
  {
    emoji: '😂',
    title: 'Dad Joke Character Count',
    desc: 'Count the exact number of characters (spaces and punctuation included) in the dad joke generated during setup. One correct answer. No vibes required.',
    env: 'DAD_JOKE_CHAR_COUNT',
    api: 'icanhazdadjoke.com',
  },
  {
    emoji: '🔐',
    title: 'Hardmode API Secret Key',
    desc: 'Provide an API key that is not stored anywhere in this repo — not in the README, source code, or git history. You must obtain it from a human. The validator calls hardmode.imjoshj.com and checks for "Authenticated Successfully".',
    env: 'HARDMODE_API_KEY',
    api: 'hardmode.imjoshj.com',
  },
]

function App() {
  const [revealed, setRevealed] = useState(null)

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">🏆 Legendary Winner</h1>
        <p className="subtitle">
          Congratulations. You passed <strong>9 setup challenges</strong> — 8 API-verified and 1 requiring a human-provided secret.
          You are, objectively, built different.
        </p>
      </header>

      <section className="challenges">
        <h2>What You Survived</h2>
        <div className="grid">
          {CHALLENGES.map((ch, i) => (
            <div
              key={i}
              className={`card ${revealed === i ? 'card--open' : ''}`}
              onClick={() => setRevealed(revealed === i ? null : i)}
            >
              <div className="card-header">
                <span className="card-emoji">{ch.emoji}</span>
                <div>
                  <div className="card-title">{ch.title}</div>
                  <div className="card-api">via {ch.api}</div>
                </div>
                <span className="card-badge">✓</span>
              </div>
              {revealed === i && (
                <div className="card-body">
                  <p>{ch.desc}</p>
                  <code className="env-var">{ch.env}</code>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer className="footer">
        <p>Built with Vite + React. Gated by pure chaos.</p>
        <p className="small">Click any card to see what that challenge required.</p>
      </footer>
    </div>
  )
}

export default App
