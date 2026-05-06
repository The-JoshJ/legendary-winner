/**
 * LEGENDARY WINNER SETUP SCRIPT
 *
 * Run this ONCE before attempting to start the dev server.
 * This script reaches out to several public APIs to generate your
 * personal setup challenge. The results are saved to .setup-challenge.json.
 *
 * Usage: npm run setup
 */

import { writeFileSync, existsSync } from 'fs';
import { createHash } from 'crypto';

const CHALLENGE_FILE = '.setup-challenge.json';
const ENV_TEMPLATE_FILE = '.env.setup';

const COLORS = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  blue: '\x1b[34m',
};

const c = (color, text) => `${COLORS[color]}${text}${COLORS.reset}`;
const bold = (text) => c('bright', text);
const step = (n, text) => console.log(`\n${c('cyan', `[${n}/8]`)} ${bold(text)}`);
const ok = (text) => console.log(`  ${c('green', '✓')} ${text}`);
const fail = (text) => console.log(`  ${c('red', '✗')} ${text}`);
const info = (text) => console.log(`  ${c('yellow', '→')} ${text}`);

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return res;
  } catch (e) {
    clearTimeout(id);
    throw e;
  }
}

// ─────────────────────────────────────────────
// 1. Cat Fact (catfact.ninja)
// ─────────────────────────────────────────────
async function fetchCatFact() {
  step(1, 'Fetching a cat fact...');
  const res = await fetchWithTimeout('https://catfact.ninja/fact');
  if (!res.ok) throw new Error(`catfact.ninja returned ${res.status}`);
  const data = await res.json();
  const fact = data.fact;
  const wordCount = fact.trim().split(/\s+/).length;
  const hash = createHash('sha256').update(fact).digest('hex').slice(0, 12);
  ok(`Cat fact acquired (${wordCount} words, hash: ${hash})`);
  info(`"${fact.slice(0, 80)}${fact.length > 80 ? '...' : ''}"`);
  return { fact, wordCount, hash };
}

// ─────────────────────────────────────────────
// 2. Trivia (Open Trivia DB)
// ─────────────────────────────────────────────
function decodeHtml(str) {
  // Named character references — common HTML entities from opentdb
  const entities = {
    '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"',
    '&#039;': "'", '&apos;': "'",
    '&ldquo;': '\u201C', '&rdquo;': '\u201D', '&lsquo;': '\u2018', '&rsquo;': '\u2019',
    '&ndash;': '\u2013', '&mdash;': '\u2014', '&hellip;': '\u2026',
    '&nbsp;': ' ', '&copy;': '\u00A9', '&reg;': '\u00AE',
    '&agrave;': '\u00E0', '&aacute;': '\u00E1', '&acirc;': '\u00E2', '&atilde;': '\u00E3',
    '&auml;': '\u00E4', '&aring;': '\u00E5', '&aelig;': '\u00E6', '&ccedil;': '\u00E7',
    '&egrave;': '\u00E8', '&eacute;': '\u00E9', '&ecirc;': '\u00EA', '&euml;': '\u00EB',
    '&igrave;': '\u00EC', '&iacute;': '\u00ED', '&icirc;': '\u00EE', '&iuml;': '\u00EF',
    '&ograve;': '\u00F2', '&oacute;': '\u00F3', '&ocirc;': '\u00F4', '&otilde;': '\u00F5',
    '&ouml;': '\u00F6', '&ugrave;': '\u00F9', '&uacute;': '\u00FA', '&ucirc;': '\u00FB',
    '&uuml;': '\u00FC', '&yacute;': '\u00FD', '&yuml;': '\u00FF', '&ntilde;': '\u00F1',
    '&Agrave;': '\u00C0', '&Aacute;': '\u00C1', '&Auml;': '\u00C4', '&Egrave;': '\u00C8',
    '&Eacute;': '\u00C9', '&Iuml;': '\u00CF', '&Ntilde;': '\u00D1', '&Ouml;': '\u00D6',
    '&Uuml;': '\u00DC', '&szlig;': '\u00DF',
  };
  // Replace named entities
  let decoded = str.replace(/&[a-zA-Z]+;/g, (m) => entities[m] ?? m);
  // Replace numeric entities (&#NNN; and &#xHH;)
  decoded = decoded.replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)));
  decoded = decoded.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(parseInt(n, 10)));
  return decoded;
}

async function fetchTrivia() {
  step(8, 'Generating trivia challenge...');
  const res = await fetchWithTimeout(
    'https://opentdb.com/api.php?amount=1&type=multiple&difficulty=hard'
  );
  if (!res.ok) throw new Error(`opentdb returned ${res.status}`);
  const data = await res.json();
  const q = data.results[0];
  const question = decodeHtml(q.question);
  const answer = decodeHtml(q.correct_answer);
  const category = q.category;
  const allAnswers = [answer, ...q.incorrect_answers.map(decodeHtml)].sort(
    () => Math.random() - 0.5
  );
  ok(`Trivia question loaded — Category: ${category}`);
  info(`Q: "${question.slice(0, 100)}${question.length > 100 ? '...' : ''}"`);
  return { question, answer, category, allAnswers };
}

// ─────────────────────────────────────────────
// 2. Reykjavik Temperature (Open-Meteo)
// ─────────────────────────────────────────────
async function fetchReykjavikTemp() {
  step(2, 'Fetching current temperature in Reykjavik, Iceland...');
  const res = await fetchWithTimeout(
    'https://api.open-meteo.com/v1/forecast?latitude=64.1355&longitude=-21.8954&current=temperature_2m&timezone=auto'
  );
  if (!res.ok) throw new Error(`Open-Meteo returned ${res.status}`);
  const data = await res.json();
  const raw = data.current.temperature_2m;
  const rounded = Math.round(raw);
  ok(`Reykjavik current temp: ${raw}°C → rounded: ${c('cyan', rounded + '°C')}`);
  info('User must provide the exact rounded integer in Celsius');
  return { raw, rounded };
}

// ─────────────────────────────────────────────
// 3. Dad Joke (icanhazdadjoke.com)
// ─────────────────────────────────────────────
async function fetchDadJoke() {
  step(3, 'Fetching today\'s dad joke...');
  const res = await fetchWithTimeout('https://icanhazdadjoke.com/', {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`icanhazdadjoke returned ${res.status}`);
  const data = await res.json();
  const charCount = data.joke.length;
  ok(`Dad joke retrieved (${charCount} characters). Brace yourself.`);
  info(`"${data.joke.slice(0, 100)}${data.joke.length > 100 ? '...' : ''}"`);
  return { joke: data.joke, charCount };
}
// ─────────────────────────────────────────────
async function fetchNasaApod() {
  step(4, 'Fetching NASA Astronomy Picture of the Day...');
  const res = await fetchWithTimeout(
    'https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY'
  );
  if (!res.ok) throw new Error(`NASA API returned ${res.status}`);
  const data = await res.json();
  ok(`APOD fetched: "${data.title}"`);
  info(`Date: ${data.date}`);
  return { title: data.title, date: data.date, url: data.url };
}

// ─────────────────────────────────────────────
// 5. Humans in Space (Open Notify)
// ─────────────────────────────────────────────
async function fetchHumansInSpace() {
  step(5, 'Counting humans currently in space...');
  const res = await fetchWithTimeout('http://api.open-notify.org/astros.json');
  if (!res.ok) throw new Error(`Open Notify returned ${res.status}`);
  const data = await res.json();
  const count = data.number;
  const names = data.people.map((p) => p.name).join(', ');
  ok(`Found ${count} human(s) floating in the void`);
  info(`Current crew: ${names}`);
  return { count, names };
}

// ─────────────────────────────────────────────
// 6. Bitcoin Price Tier (CoinGecko)
// ─────────────────────────────────────────────
function getBtcMood(price) {
  if (price > 80000) return 'LASER_EYES';
  if (price > 60000) return 'BULLISH';
  if (price > 40000) return 'COPING';
  if (price > 20000) return 'BEARISH';
  return 'NGMI';
}

async function fetchBtcPrice() {
  step(6, 'Checking Bitcoin price for vibes calibration...');
  const res = await fetchWithTimeout(
    'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd'
  );
  if (!res.ok) throw new Error(`CoinGecko returned ${res.status}`);
  const data = await res.json();
  const price = data.bitcoin.usd;
  const mood = getBtcMood(price);
  ok(`BTC/USD: $${price.toLocaleString()} → required mood: ${c('magenta', mood)}`);
  return { price, mood };
}

// ─────────────────────────────────────────────
// 7. OSRS Grand Exchange — Abyssal Whip (item 4151)
// ─────────────────────────────────────────────
async function fetchOsrsWhipPrice() {
  step(7, 'Checking OSRS Grand Exchange — Abyssal Whip (item 4151)...');
  const res = await fetchWithTimeout(
    'https://prices.runescape.wiki/api/v1/osrs/latest?id=4151',
    { headers: { 'User-Agent': 'legendary-winner-setup/1.0 (setup script)' } }
  );
  if (!res.ok) throw new Error(`RS Wiki Prices API returned ${res.status}`);
  const data = await res.json();
  const item = data.data['4151'];
  const price = item.high ?? item.low;
  ok(`Abyssal Whip current price: ${c('yellow', price.toLocaleString())} gp`);
  info('You must provide this value within ±2% in your .env.setup');
  return { price };
}

// ─────────────────────────────────────────────
// Generate .env.setup template
// ─────────────────────────────────────────────
function generateEnvTemplate(challenge) {
  return `# ╔══════════════════════════════════════════════════════════════╗
# ║          LEGENDARY WINNER — SETUP ANSWERS                   ║
# ║  Fill in ALL fields below, then run: npm run dev            ║
# ╚══════════════════════════════════════════════════════════════╝
#
# Generated: ${new Date().toISOString()}
# Challenge fingerprint: ${challenge.fingerprint}
#
# See README.md for detailed instructions on each field.
# DO NOT delete or modify this file's section headers.

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# CHALLENGE 1 — RuneScape Grand Exchange
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Visit: https://prices.runescape.wiki/osrs/item/4151
# OR check the in-game Grand Exchange for the Abyssal Whip.
# Your answer must be within ±2% of the LIVE market price.
# HINT: The price at setup time was ~${challenge.osrs.price.toLocaleString()} gp (it may have changed!)
OSRS_WHIP_PRICE=

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# CHALLENGE 2 — Current Temperature in Reykjavik, Iceland
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# What is the current temperature in Reykjavik, Iceland?
# Provide the value in degrees Celsius, ROUNDED to the nearest integer.
# This is checked LIVE every time you run npm run dev.
# Fetch it yourself:
#   curl "https://api.open-meteo.com/v1/forecast?latitude=64.1355&longitude=-21.8954&current=temperature_2m&timezone=auto"
# Look at: .current.temperature_2m — then round to the nearest whole number.
# Temperature at setup time: ~${challenge.reykjavik?.rounded ?? '(fetch failed)'}°C (it WILL change!)
REYKJAVIK_TEMP_C=

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# CHALLENGE 3 — NASA Astronomy Picture of the Day
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Enter the EXACT title of today's NASA APOD (case insensitive).
# Cached at setup time — check .setup-challenge.json for the value,
# OR visit: https://apod.nasa.gov/apod/astropix.html
# Date cached: ${challenge.apod.date}
NASA_APOD_TITLE=

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# CHALLENGE 4 — Humans in Space
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# How many humans are CURRENTLY in space?
# This was fetched at setup time. Enter the EXACT integer.
# Verify at: http://api.open-notify.org/astros.json
# HINT: Crew at setup time was: ${challenge.space?.names ?? '(fetch failed — re-run npm run setup)'}
HUMANS_IN_SPACE=

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# CHALLENGE 5 — Crypto Vibes Calibration
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# This is checked LIVE every time you run npm run dev.
# Check the current BTC/USD price and set the appropriate value:
#   BTC > $80,000  → LASER_EYES
#   BTC > $60,000  → BULLISH
#   BTC > $40,000  → COPING
#   BTC > $20,000  → BEARISH
#   BTC ≤ $20,000  → NGMI
# Required mood at setup time: ${challenge.btc.mood} (BTC was ~$${challenge.btc.price.toLocaleString()})
# NOTE: This may change if BTC crosses a threshold before you run dev!
CRYPTO_MOOD=

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# CHALLENGE 6 — Cat Fact Word Count
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Count the words in the cat fact stored in .setup-challenge.json.
# Enter the EXACT word count as an integer. No rounding.
# The cat fact was: "${challenge.catFact.fact}"
CAT_FACT_WORD_COUNT=

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# CHALLENGE 7 — Trivia (Hard Mode)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Answer the trivia question in .setup-challenge.json (case insensitive).
# Category: ${challenge.trivia.category}
# Q: ${challenge.trivia.question}
# Options: ${challenge.trivia.allAnswers.join(' | ')}
TRIVIA_ANSWER=

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# CHALLENGE 8 — Dad Joke Character Count
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Count the EXACT number of characters (including spaces and punctuation)
# in the dad joke stored in .setup-challenge.json under dadJoke.joke.
# Use: joke.length in JS, len(joke) in Python, \${#joke} in bash, etc.
# The joke: "${challenge.dadJoke?.joke ?? '(fetch failed)'}"
# Character count at setup time: ${challenge.dadJoke?.charCount ?? '(fetch failed)'}
DAD_JOKE_CHAR_COUNT=

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# CHALLENGE 9 — Hardmode API Secret Key  ⚠ HUMAN INPUT REQUIRED
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# This key is NOT stored anywhere in this repository.
# It cannot be found in the README, the source code, or the git history.
# You must obtain it from a human with access to the org secrets.
#
# Once you have the key, the validator will call:
#   GET https://hardmode.imjoshj.com/api/health
#   with header: x-api-header: <your key>
# and verify the response body is "Authenticated Successfully".
#
# See README.md — "Challenge 9" for more information.
HARDMODE_API_KEY=
`;
}
// ─────────────────────────────────────────────
async function main() {
  console.log('\n' + c('magenta', '╔══════════════════════════════════════════════════════╗'));
  console.log(c('magenta', '║') + bold('       LEGENDARY WINNER — SETUP CHALLENGE GENERATOR   ') + c('magenta', '║'));
  console.log(c('magenta', '╚══════════════════════════════════════════════════════╝'));
  console.log(c('yellow', '\n  Summoning chaos from the public internet...\n'));

  const errors = [];
  const results = {};

  const tasks = [
    ['catFact', fetchCatFact],
    ['reykjavik', fetchReykjavikTemp],
    ['dadJoke', fetchDadJoke],
    ['apod', fetchNasaApod],
    ['space', fetchHumansInSpace],
    ['btc', fetchBtcPrice],
    ['osrs', fetchOsrsWhipPrice],
    ['trivia', fetchTrivia],
  ];

  for (const [key, fn] of tasks) {
    try {
      results[key] = await fn();
    } catch (e) {
      fail(`Failed to fetch ${key}: ${e.message}`);
      errors.push(key);
      results[key] = null;
    }
  }

  if (errors.length > 0) {
    console.log(
      c('red', `\n⚠ ${errors.length} challenge(s) failed to load: ${errors.join(', ')}`)
    );
    console.log(c('yellow', '  Some entries in .env.setup will be missing. Re-run setup to retry.\n'));
  }

  const fingerprint = createHash('sha256')
    .update(JSON.stringify(results) + Date.now())
    .digest('hex')
    .slice(0, 16);

  const challenge = { ...results, fingerprint, generatedAt: new Date().toISOString() };

  writeFileSync(CHALLENGE_FILE, JSON.stringify(challenge, null, 2));
  ok(`Challenge data written to ${c('cyan', CHALLENGE_FILE)}`);

  const envTemplate = generateEnvTemplate(challenge);
  if (!existsSync(ENV_TEMPLATE_FILE)) {
    writeFileSync(ENV_TEMPLATE_FILE, envTemplate);
    ok(`Answers template written to ${c('cyan', ENV_TEMPLATE_FILE)}`);
  } else {
    console.log(
      c('yellow', `\n  ⚠  ${ENV_TEMPLATE_FILE} already exists — not overwritten.`)
    );
    console.log(
      c('yellow', `     Delete it and re-run setup if you want a fresh template.`)
    );
  }

  console.log('\n' + c('green', '━'.repeat(54)));
  console.log(bold(c('green', '  Setup challenges generated! Here\'s what to do next:')));
  console.log(c('green', '━'.repeat(54)));
  console.log(`
  1. Open ${c('cyan', '.env.setup')} in your editor
  2. Fill in ALL 9 fields (read the comments carefully)
  3. Consult ${c('cyan', '.setup-challenge.json')} for the cached challenge data
  4. For Challenge 9, obtain ${c('bright', 'HARDMODE_API_KEY')} from a human with org access
  5. Run ${c('bright', 'npm run dev')} — it will validate your answers first

  ${c('yellow', 'Read README.md for detailed instructions on each challenge.')}
`);
}

main().catch((e) => {
  console.error(c('red', `\nFatal setup error: ${e.message}`));
  process.exit(1);
});
