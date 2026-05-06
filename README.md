# 🏆 Legendary Winner

A Vite + React application with an **absolutely brutal setup process**. The dev server will not start until you complete **9 challenges** — 8 API-verified and 1 requiring a human-provided secret. No exceptions. No shortcuts.

---

## Prerequisites

- Node.js ≥ 18 (native `fetch` required)
- An internet connection
- Patience
- A respect for cats

---

## Setup Overview

```
npm install           # Install dependencies
npm run setup         # Generate your personal challenge set
# ... fill in .env.setup ...
npm run dev           # Validates all 9 challenges, then starts Vite
```

Every time you run `npm run dev`, challenges 1, 2, and 5 are validated against **live API data**. If Bitcoin crosses a price tier or Reykjavik has a weather event while you're working, update your `.env.setup` and try again.

---

## Step 1 — Install Dependencies

```bash
npm install
```

Standard. You know how to do this.

---

## Step 2 — Generate Your Challenge Set

```bash
npm run setup
```

This script contacts **7 public APIs** to generate your personal challenge file. It creates:

- `.setup-challenge.json` — cached challenge data (cat fact, trivia Q&A, dad joke, APOD title, space crew)
- `.env.setup` — your answers template (fill this in)

Both files are git-ignored. **Do not commit them.**

If any API is temporarily unavailable, re-run `npm run setup` to retry.

---

## Step 3 — Fill In `.env.setup`

Open `.env.setup` in your editor and complete all 8 fields. Details for each challenge are below.

---

## The 8 Challenges

### Challenge 1 — RuneScape Grand Exchange: Abyssal Whip
**ENV VAR:** `OSRS_WHIP_PRICE`

Look up the current Grand Exchange price of the **Abyssal Whip** (item ID: 4151).

**How to find it:**
- Visit [https://prices.runescape.wiki/osrs/item/4151](https://prices.runescape.wiki/osrs/item/4151)
- Or check the in-game Grand Exchange
- Or call the API yourself:
  ```bash
  curl "https://prices.runescape.wiki/api/v1/osrs/latest?id=4151"
  ```

**Rules:**
- Must be an integer (no commas, no "gp")
- Must be within **±2%** of the live price at the time you run `npm run dev`
- The price is re-fetched live every time. If it moves, update your answer.

**Example:**
```
OSRS_WHIP_PRICE=2450000
```

---

### Challenge 2 — Current Temperature in Reykjavik, Iceland
**ENV VAR:** `REYKJAVIK_TEMP_C`

Fetch the current temperature in Reykjavik, Iceland and round it to the nearest integer (°C).

**How to find it:**
```bash
curl "https://api.open-meteo.com/v1/forecast?latitude=64.1355&longitude=-21.8954&current=temperature_2m&timezone=auto"
```
Look at the `current.temperature_2m` field and round to the nearest whole number.

**Rules:**
- Must be an integer (no decimals)
- Rounded using standard rounding: 4.5 → 5, 4.4 → 4
- This is re-fetched **live** on every `npm run dev` — if the temperature changes, update your answer

**Example:**
```
REYKJAVIK_TEMP_C=7
```

---

### Challenge 3 — NASA Astronomy Picture of the Day
**ENV VAR:** `NASA_APOD_TITLE`

Enter the title of today's NASA Astronomy Picture of the Day, **exactly as it appears**.

**How to find it:**
- After running `npm run setup`, the title is stored in `.setup-challenge.json` under `apod.title`
- You can also visit: [https://apod.nasa.gov/apod/astropix.html](https://apod.nasa.gov/apod/astropix.html)
- Or call the API:
  ```bash
  curl "https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY"
  ```

**Rules:**
- Comparison is **case insensitive**
- The title is cached at setup time — it will be the same until you re-run `npm run setup` (which changes daily)

**Example:**
```
NASA_APOD_TITLE=The Tarantula Zone
```

---

### Challenge 4 — Humans in Space
**ENV VAR:** `HUMANS_IN_SPACE`

How many humans are currently in space? Enter the **exact integer**.

**How to find it:**
- Cached in `.setup-challenge.json` under `space.count` (along with crew names)
- Verify live at: [http://api.open-notify.org/astros.json](http://api.open-notify.org/astros.json)

**Rules:**
- Must be an exact integer match against the value cached at setup time
- If crew has changed since you ran `npm run setup`, re-run setup to re-cache

**Example:**
```
HUMANS_IN_SPACE=7
```

---

### Challenge 5 — Crypto Vibes Calibration ⚡ LIVE
**ENV VAR:** `CRYPTO_MOOD`

Check the **live Bitcoin (BTC/USD) price** and enter the corresponding mood string.

| BTC Price | Required Value |
|-----------|---------------|
| > $80,000 | `LASER_EYES`  |
| > $60,000 | `BULLISH`     |
| > $40,000 | `COPING`      |
| > $20,000 | `BEARISH`     |
| ≤ $20,000 | `NGMI`        |

**How to find live BTC price:**
```bash
curl "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd"
```

**Rules:**
- This check is **re-validated live** every time you run `npm run dev`
- If BTC crosses a price tier while your server is down, update `.env.setup` before restarting
- Value is **case sensitive** — must be exactly as shown in the table above

**Example:**
```
CRYPTO_MOOD=COPING
```

---

### Challenge 6 — Cat Fact Word Count
**ENV VAR:** `CAT_FACT_WORD_COUNT`

Count the **exact number of words** in the cat fact generated during `npm run setup`.

**How to find it:**
- The full cat fact is stored in `.setup-challenge.json` under `catFact.fact`
- The word count uses `String.split(/\s+/)` — whitespace-delimited tokens
- Also printed to your terminal during `npm run setup`

**Rules:**
- Must be an exact integer
- Words are split on whitespace (`\s+`). Hyphenated words count as one word. Punctuation attached to words counts as part of that word.

**Example:**
If the fact is `"Cats sleep 70% of their lives."` → 6 words → `CAT_FACT_WORD_COUNT=6`

```
CAT_FACT_WORD_COUNT=29
```

---

### Challenge 7 — Hard Trivia Question
**ENV VAR:** `TRIVIA_ANSWER`

Answer the trivia question generated from the [Open Trivia Database](https://opentdb.com) during setup.

**How to find it:**
- The question, answer options, and correct answer are all in `.setup-challenge.json` under `trivia`
- Category and question are printed to your terminal during `npm run setup`
- Difficulty: **Hard**

**Rules:**
- Comparison is **case insensitive**
- Answer must match exactly (character for character, punctuation included)

**Example:**
```
TRIVIA_ANSWER=The Battle of Hastings
```

---

### Challenge 8 — Dad Joke Character Count
**ENV VAR:** `DAD_JOKE_CHAR_COUNT`

Count the **exact number of characters** in the dad joke generated during `npm run setup` — spaces, punctuation, and all.

**How to find it:**
- The joke is stored in `.setup-challenge.json` under `dadJoke.joke`
- The character count is also stored under `dadJoke.charCount` (for verification after you count)

**How to count:**
```bash
# bash
joke="Why did the barber win the race? He took a short cut."
echo -n "$joke" | wc -c

# python
python3 -c "print(len('YOUR JOKE HERE'))"

# node
node -e "console.log('YOUR JOKE HERE'.length)"
```

**Rules:**
- Must be the exact integer character count of the joke string
- Spaces, punctuation, and apostrophes all count as characters

**Example:**
```
DAD_JOKE_CHAR_COUNT=53
```

---

### Challenge 9 — Hardmode API Secret Key
**ENV VAR:** `HARDMODE_API_KEY`

> ⚠️ **This secret is not stored anywhere in this repository.** It cannot be found in the README, source code, or git history. An automated agent cannot retrieve it on its own. You must obtain it from a human with access to the org secrets vault.

The validator will call:
```
GET https://hardmode.imjoshj.com/api/health
x-api-header: <your key>
```
and verify the response body contains `"Authenticated Successfully"`.

**Rules:**
- The key must be provided to you out-of-band (e.g. via a secrets manager, 1Password, or directly from a team member)
- Do not commit this key to git — `.env.setup` is already gitignored
- There is no hint. That is the point.

**Example:**
```
HARDMODE_API_KEY=supersecretkey
```

**Test it yourself:**
```bash
curl https://hardmode.imjoshj.com/api/health -H "x-api-header: YOUR_KEY_HERE"
# Expected: Authenticated Successfully
```

---

## Troubleshooting

### "I ran npm run dev and it failed"

Read the error output. Each failed challenge prints exactly what went wrong and what value was expected. Fix the relevant field in `.env.setup` and try again.

### "The OSRS price check keeps failing"

The Abyssal Whip price fluctuates. Go look it up fresh at [prices.runescape.wiki](https://prices.runescape.wiki/osrs/item/4151) and update `OSRS_WHIP_PRICE`.

### "REYKJAVIK_TEMP_C keeps failing"

The temperature changes. Fetch the current value:
```bash
curl "https://api.open-meteo.com/v1/forecast?latitude=64.1355&longitude=-21.8954&current=temperature_2m&timezone=auto"
```
Round `current.temperature_2m` to the nearest integer and update `.env.setup`.

### "CRYPTO_MOOD keeps failing"

BTC moved. Check the live price:
```bash
curl "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd"
```
Update `CRYPTO_MOOD` in `.env.setup` according to the tier table.

### "An API was unavailable during setup"

Re-run `npm run setup`. It will attempt all fetches again. If `.env.setup` already exists, it will **not** be overwritten — you'll need to manually delete it first or edit it.

### "I want to start over"

```bash
rm .setup-challenge.json .env.setup
npm run setup
```

---

## What Gets Validated

| # | Challenge | Validation Method | Freshness |
|---|-----------|-------------------|-----------|
| 1 | OSRS Whip Price | Live API fetch, ±2% tolerance | Live |
| 2 | Reykjavik Temperature | Live Open-Meteo fetch, exact rounded °C | Live |
| 3 | NASA APOD Title | Cached at setup time | Cached |
| 4 | Humans in Space | Cached at setup time | Cached |
| 5 | Crypto Mood | Live CoinGecko fetch | Live |
| 6 | Cat Fact Words | Cached at setup time | Cached |
| 7 | Trivia Answer | Cached at setup time | Cached |
| 8 | Dad Joke Character Count | Cached at setup time | Cached |
| 9 | Hardmode API Key | Live call to hardmode.imjoshj.com/api/health | Live (human-provided) |

---

## File Reference

| File | Purpose | Git-tracked? |
|------|---------|-------------|
| `scripts/setup.mjs` | Generates challenge data | ✅ Yes |
| `scripts/validate.mjs` | Validates answers, called by `npm run dev` | ✅ Yes |
| `.setup-challenge.json` | Cached challenge data | ❌ No (gitignored) |
| `.env.setup` | Your answers | ❌ No (gitignored) |

---

## APIs Used

| API | Endpoint | Purpose |
|-----|----------|---------|
| [RS Wiki Prices](https://prices.runescape.wiki/api/v1/osrs/latest) | `?id=4151` | Abyssal Whip GE price |
| [Open-Meteo](https://api.open-meteo.com/v1/forecast) | `?latitude=64.1355&longitude=-21.8954&current=temperature_2m` | Reykjavik temperature |
| [NASA APOD](https://api.nasa.gov/planetary/apod) | `?api_key=DEMO_KEY` | Astronomy picture title |
| [Open Notify](http://api.open-notify.org/astros.json) | — | Humans in space count |
| [CoinGecko](https://api.coingecko.com/api/v3/simple/price) | `?ids=bitcoin&vs_currencies=usd` | BTC price |
| [Cat Facts](https://catfact.ninja/fact) | — | Random cat fact |
| [Open Trivia DB](https://opentdb.com/api.php) | `?amount=1&type=multiple&difficulty=hard` | Trivia question |
| [icanhazdadjoke](https://icanhazdadjoke.com/) | — | Dad joke |
| [hardmode.imjoshj.com](https://hardmode.imjoshj.com/api/health) | `/api/health` | Secret key verification (key not in repo) |

---

*Good luck. You'll need it.*
