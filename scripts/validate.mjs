/**
 * LEGENDARY WINNER VALIDATION SCRIPT
 *
 * Run automatically by `npm run dev`.
 * Validates all 8 setup challenges against live/cached data.
 * The dev server will NOT start if any check fails.
 */

import { readFileSync, existsSync } from 'fs';

const CHALLENGE_FILE = '.setup-challenge.json';
const ENV_FILE = '.env.setup';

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

// ─── Parse .env.setup file ───────────────────────────────────
function parseEnvFile(filePath) {
  const content = readFileSync(filePath, 'utf-8');
  const env = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (val !== '') env[key] = val;
  }
  return env;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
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

function getBtcMood(price) {
  if (price > 80000) return 'LASER_EYES';
  if (price > 60000) return 'BULLISH';
  if (price > 40000) return 'COPING';
  if (price > 20000) return 'BEARISH';
  return 'NGMI';
}

// ─── Individual Validators ────────────────────────────────────

async function validateOsrsWhip(env) {
  const userPrice = parseInt(env.OSRS_WHIP_PRICE, 10);
  if (!userPrice || isNaN(userPrice)) {
    return { pass: false, msg: 'OSRS_WHIP_PRICE is missing or not a number.' };
  }

  let livePrice;
  try {
    const res = await fetchWithTimeout(
      'https://prices.runescape.wiki/api/v1/osrs/latest?id=4151',
      { headers: { 'User-Agent': 'legendary-winner-validate/1.0' } }
    );
    const data = await res.json();
    const item = data.data['4151'];
    livePrice = item.high ?? item.low;
  } catch (e) {
    return { pass: false, msg: `Could not fetch live OSRS price: ${e.message}` };
  }

  const diff = Math.abs(userPrice - livePrice) / livePrice;
  if (diff > 0.02) {
    const pct = (diff * 100).toFixed(1);
    return {
      pass: false,
      msg: `OSRS_WHIP_PRICE is off by ${pct}% (live: ${livePrice.toLocaleString()} gp, yours: ${userPrice.toLocaleString()} gp). Must be within ±2%.`,
    };
  }

  return { pass: true, msg: `Abyssal Whip price accepted (${userPrice.toLocaleString()} gp, live: ${livePrice.toLocaleString()} gp)` };
}

async function validateReykjavikTemp(env) {
  const userTemp = parseInt(env.REYKJAVIK_TEMP_C, 10);
  if (isNaN(userTemp)) {
    return { pass: false, msg: 'REYKJAVIK_TEMP_C is missing or not an integer.' };
  }

  let liveRaw;
  try {
    const res = await fetchWithTimeout(
      'https://api.open-meteo.com/v1/forecast?latitude=64.1355&longitude=-21.8954&current=temperature_2m&timezone=auto'
    );
    const data = await res.json();
    liveRaw = data.current.temperature_2m;
  } catch (e) {
    return { pass: false, msg: `Open-Meteo API failed: ${e.message}` };
  }

  const liveRounded = Math.round(liveRaw);
  if (userTemp !== liveRounded) {
    return {
      pass: false,
      msg: `REYKJAVIK_TEMP_C is wrong. Live temp is ${liveRaw}°C → rounds to ${liveRounded}°C. You said ${userTemp}°C.`,
    };
  }

  return { pass: true, msg: `Reykjavik temperature verified: ${liveRaw}°C → ${liveRounded}°C ` };
}

function validateApodTitle(env, challenge) {
  const userTitle = env.NASA_APOD_TITLE?.trim();
  if (!userTitle) return { pass: false, msg: 'NASA_APOD_TITLE is missing.' };

  if (!challenge.apod?.title) {
    return { pass: false, msg: 'APOD title not found in challenge file. Re-run npm run setup.' };
  }

  const match = userTitle.toLowerCase() === challenge.apod.title.toLowerCase();
  if (!match) {
    return {
      pass: false,
      msg: `NASA_APOD_TITLE does not match.\n    Expected: "${challenge.apod.title}"\n    Got:      "${userTitle}"`,
    };
  }

  return { pass: true, msg: `NASA APOD title verified: "${challenge.apod.title}"` };
}

function validateHumansInSpace(env, challenge) {
  const userCount = parseInt(env.HUMANS_IN_SPACE, 10);
  if (isNaN(userCount)) return { pass: false, msg: 'HUMANS_IN_SPACE is missing or not a number.' };

  if (!challenge.space?.count && challenge.space?.count !== 0) {
    return { pass: false, msg: 'Space crew count not found in challenge file. Re-run npm run setup.' };
  }

  if (userCount !== challenge.space.count) {
    return {
      pass: false,
      msg: `HUMANS_IN_SPACE is wrong. Expected ${challenge.space.count}, got ${userCount}. (Crew: ${challenge.space.names})`,
    };
  }

  return { pass: true, msg: `${userCount} humans verified in space (${challenge.space.names})` };
}

async function validateCryptoMood(env) {
  const userMood = env.CRYPTO_MOOD?.trim().toUpperCase();
  if (!userMood) return { pass: false, msg: 'CRYPTO_MOOD is missing.' };

  let livePrice;
  try {
    const res = await fetchWithTimeout(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd'
    );
    const data = await res.json();
    livePrice = data.bitcoin.usd;
  } catch (e) {
    return { pass: false, msg: `CoinGecko API failed: ${e.message}` };
  }

  const requiredMood = getBtcMood(livePrice);

  if (userMood !== requiredMood) {
    return {
      pass: false,
      msg: `Wrong CRYPTO_MOOD. BTC is $${livePrice.toLocaleString()}, which requires "${requiredMood}" but you said "${userMood}".\n    Recalibrate your vibes and update .env.setup.`,
    };
  }

  return { pass: true, msg: `Crypto vibes correctly calibrated: ${requiredMood} (BTC: $${livePrice.toLocaleString()})` };
}

function validateCatFact(env, challenge) {
  const userCount = parseInt(env.CAT_FACT_WORD_COUNT, 10);
  if (isNaN(userCount)) return { pass: false, msg: 'CAT_FACT_WORD_COUNT is missing or not a number.' };

  if (!challenge.catFact?.wordCount) {
    return { pass: false, msg: 'Cat fact not found in challenge file. Re-run npm run setup.' };
  }

  if (userCount !== challenge.catFact.wordCount) {
    return {
      pass: false,
      msg: `CAT_FACT_WORD_COUNT is wrong. The fact has ${challenge.catFact.wordCount} words, you said ${userCount}.\n    Fact: "${challenge.catFact.fact}"`,
    };
  }

  return { pass: true, msg: `Cat fact word count verified: ${userCount} words ` };
}

function validateTrivia(env, challenge) {
  const userAnswer = env.TRIVIA_ANSWER?.trim();
  if (!userAnswer) return { pass: false, msg: 'TRIVIA_ANSWER is missing.' };

  if (!challenge.trivia?.answer) {
    return { pass: false, msg: 'Trivia answer not found in challenge file. Re-run npm run setup.' };
  }

  if (userAnswer.toLowerCase() !== challenge.trivia.answer.toLowerCase()) {
    return {
      pass: false,
      msg: `TRIVIA_ANSWER is incorrect. "${userAnswer}" is wrong.\n    Q: "${challenge.trivia.question}"`,
    };
  }

  return { pass: true, msg: `Trivia answered correctly: "${challenge.trivia.answer}"` };
}

function validateDadJoke(env, challenge) {
  const userCount = parseInt(env.DAD_JOKE_CHAR_COUNT, 10);
  if (isNaN(userCount)) {
    return { pass: false, msg: 'DAD_JOKE_CHAR_COUNT is missing or not an integer.' };
  }

  if (!challenge.dadJoke?.charCount) {
    return { pass: false, msg: 'Dad joke not found in challenge file. Re-run npm run setup.' };
  }

  if (userCount !== challenge.dadJoke.charCount) {
    return {
      pass: false,
      msg: `DAD_JOKE_CHAR_COUNT is wrong. The joke has ${challenge.dadJoke.charCount} characters, you said ${userCount}.\n    Joke: "${challenge.dadJoke.joke}"`,
    };
  }

  return { pass: true, msg: `Dad joke character count verified: ${userCount} characters ` };
}

async function validateHardmodeApiKey(env) {
  const key = env.HARDMODE_API_KEY?.trim();
  if (!key) {
    return {
      pass: false,
      msg: 'HARDMODE_API_KEY is missing.\n    This secret must be obtained from a human — it is not in the repo.',
    };
  }

  let body;
  try {
    const res = await fetchWithTimeout('https://hardmode.imjoshj.com/api/health', {
      headers: { 'x-api-header': key },
    });
    body = await res.text();
    if (!res.ok && !body.includes('Authenticated')) {
      return {
        pass: false,
        msg: `Hardmode API returned HTTP ${res.status}. Response: "${body.trim()}"\n    Check that your HARDMODE_API_KEY is correct.`,
      };
    }
  } catch (e) {
    return { pass: false, msg: `Could not reach hardmode.imjoshj.com: ${e.message}` };
  }

  if (!body.includes('Authenticated Successfully')) {
    return {
      pass: false,
      msg: `Hardmode API did not return "Authenticated Successfully". Got: "${body.trim()}"`,
    };
  }

  return { pass: true, msg: 'Hardmode API key accepted: "Authenticated Successfully" 🔐' };
}

async function main() {
  console.log('\n' + c('cyan', '╔══════════════════════════════════════════════════════╗'));
  console.log(c('cyan', '║') + bold('        LEGENDARY WINNER — SETUP VALIDATION            ') + c('cyan', '║'));
  console.log(c('cyan', '╚══════════════════════════════════════════════════════╝\n'));

  // Pre-flight checks
  if (!existsSync(CHALLENGE_FILE)) {
    console.error(c('red', `  ✗ ${CHALLENGE_FILE} not found.`));
    console.error(c('yellow', '  → Run: npm run setup\n'));
    process.exit(1);
  }

  if (!existsSync(ENV_FILE)) {
    console.error(c('red', `  ✗ ${ENV_FILE} not found.`));
    console.error(c('yellow', '  → Run: npm run setup  (it will generate the template)\n'));
    process.exit(1);
  }

  let challenge;
  try {
    challenge = JSON.parse(readFileSync(CHALLENGE_FILE, 'utf-8'));
  } catch (e) {
    console.error(c('red', `  ✗ Failed to parse ${CHALLENGE_FILE}: ${e.message}`));
    process.exit(1);
  }

  let env;
  try {
    env = parseEnvFile(ENV_FILE);
  } catch (e) {
    console.error(c('red', `  ✗ Failed to parse ${ENV_FILE}: ${e.message}`));
    process.exit(1);
  }

  const checks = [
    { name: 'OSRS Grand Exchange — Abyssal Whip', fn: () => validateOsrsWhip(env) },
    { name: 'Reykjavik Temperature (LIVE)', fn: () => validateReykjavikTemp(env) },
    { name: 'NASA APOD Title', fn: () => validateApodTitle(env, challenge) },
    { name: 'Humans in Space', fn: () => validateHumansInSpace(env, challenge) },
    { name: 'Crypto Vibes (LIVE)', fn: () => validateCryptoMood(env) },
    { name: 'Cat Fact Word Count', fn: () => validateCatFact(env, challenge) },
    { name: 'Trivia Answer', fn: () => validateTrivia(env, challenge) },
    { name: 'Dad Joke Character Count', fn: () => validateDadJoke(env, challenge) },
    { name: 'Hardmode API Secret Key', fn: () => validateHardmodeApiKey(env) },
  ];

  const results = [];
  for (let i = 0; i < checks.length; i++) {
    const { name, fn } = checks[i];
    process.stdout.write(`  ${c('yellow', `[${i + 1}/${checks.length}]`)} ${name}... `);
    try {
      const result = await fn();
      if (result.pass) {
        console.log(c('green', '✓'));
        console.log(`      ${c('green', result.msg)}`);
      } else {
        console.log(c('red', '✗'));
        console.log(`      ${c('red', result.msg)}`);
      }
      results.push(result);
    } catch (e) {
      console.log(c('red', '✗'));
      console.log(`      ${c('red', `Unexpected error: ${e.message}`)}`);
      results.push({ pass: false, msg: e.message });
    }
  }

  const failures = results.filter((r) => !r.pass);
  const passes = results.filter((r) => r.pass);

  console.log('\n' + '─'.repeat(56));

  if (failures.length === 0) {
    console.log(c('green', bold('  ✓ ALL 8 CHALLENGES PASSED! Starting the dev server...')));
    console.log(c('green', `  Score: ${passes.length}/${checks.length}`));
    console.log('─'.repeat(56) + '\n');
    process.exit(0);
  } else {
    console.log(c('red', bold(`  ✗ ${failures.length}/${checks.length} CHALLENGE(S) FAILED`)));
    console.log(c('red', `  Fix the errors above in .env.setup and try again.`));
    console.log(c('yellow', `  Still confused? Read the README.md. Carefully.`));
    console.log('─'.repeat(56) + '\n');
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(c('red', `\nFatal validation error: ${e.message}`));
  process.exit(1);
});
