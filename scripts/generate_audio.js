// scripts/generate_audio.js
// Offline audio pre-generation script — runs with Node.js, not in the browser.
// Usage: node scripts/generate_audio.js
//
// What it does:
//   1. Reads the `phrases` array below (text + style pairs).
//   2. Calls the ElevenLabs TTS API for each phrase using per-style voice settings.
//   3. Saves each .mp3 to public/assets/audio/ with a slugified filename.
//   4. Writes/overwrites src/utils/audioMap.js with the updated text→path mapping.
//
// Requirements:
//   - VITE_ELEVENLABS_API_KEY must be set in your .env.local file.
//   - Run from the project root: node scripts/generate_audio.js

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT      = path.resolve(__dirname, '..');

// ─── Load API key from env or .env.local ─────────────────────────
function loadEnv() {
  if (process.env.VITE_ELEVENLABS_API_KEY) {
    return process.env.VITE_ELEVENLABS_API_KEY.trim();
  }
  const envPath = path.join(ROOT, '.env.local');
  if (!fs.existsSync(envPath)) {
    console.error('❌  .env.local not found. Create it with VITE_ELEVENLABS_API_KEY=your_key');
    process.exit(1);
  }
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const [key, ...rest] = line.split('=');
    if (key && key.trim() === 'VITE_ELEVENLABS_API_KEY') {
      return rest.join('=').trim().replace(/^['"]|['"]$/g, '');
    }
  }
  console.error('❌  VITE_ELEVENLABS_API_KEY not found in .env.local');
  process.exit(1);
}

// ─── ElevenLabs config ────────────────────────────────────────────
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice — Clear, Engaging Educator
const MODEL_ID = 'eleven_multilingual_v2';

const VOICE_SETTINGS = {
  celebration:  { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement:{ stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:     { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:     { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:     { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:    { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:  { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

// ─── Phrases to generate ─────────────────────────────────────────
// CONTENT POLICY: Only paragraph text and questions — NEVER titles/headings.
// Each entry must exactly match the text shown in the corresponding UI component.
const phrases = [
  // Wonder phase
  { text: "Are you ready for a counting adventure with Wei Ming?", style: 'question' },
  { text: "Today we will learn how to add and subtract numbers all the way up to one thousand!", style: 'statement' },
  { text: "Wei Ming baked three hundred and forty-seven muffins. He sold one hundred and eighty-five. How many are still in the shop?", style: 'question' },
  { text: "That is a BIG number challenge! Can you crack the column code with Wei Ming?", style: 'emphasis' },

  // Story panels 1–7
  { text: "Wei Ming has two hundred and thirty-four books. His friend has one hundred and fifty-eight books.", style: 'statement' },
  { text: "How many books does Wei Ming have altogether? Let's use the column method to find out!", style: 'question' },
  { text: "First, we line up the numbers in columns. Hundreds under hundreds, Tens under tens, Ones under ones.", style: 'instruction' },
  { text: "We always start with the ones column first. Four ones plus eight ones equals twelve ones. That is more than nine!", style: 'emphasis' },
  { text: "When we have ten or more ones, we regroup! Ten ones become one ten. We write two in the ones column and carry one to the tens.", style: 'emphasis' },
  { text: "Now add the tens. One carried, plus three, plus five equals nine. Write nine in the tens column.", style: 'statement' },
  { text: "Finally the hundreds. Two plus one equals three hundred. Two hundred and thirty-four plus one hundred and fifty-eight equals three hundred and ninety-two. Amazing job, Wei Ming!", style: 'statement' },

  // Simulate stations 1–3
  { text: "Let us help Wei Ming build the numbers using base-ten blocks. Drag the hundreds flats, tens rods, and ones cubes into the correct columns.", style: 'instruction' },
  { text: "Now let us add the columns one at a time. Start with the ones! The ones add up to more than nine. Time to regroup! Press the regroup button.", style: 'instruction' },
  { text: "Well done! Now let us try subtraction with Wei Ming. When the top digit is smaller, we need to borrow. Press borrow to take one ten from the tens column!", style: 'instruction' },

  // Practice feedback
  { text: "Can you solve this question?", style: 'question' },
  { text: "Fantastic Work! That's correct!", style: 'celebration' },
  { text: "Brilliant! Your column method is perfect!", style: 'celebration' },
  { text: "Hmm, not quite! Let us check our columns again.", style: 'encouragement' },
  { text: "Remember, always add the ones first, then the tens, then the hundreds.", style: 'thinking' },

  // Reflect phase
  { text: "You and Wei Ming have done something incredible today. You learned to add and subtract hundreds!", style: 'celebration' },
  { text: "Can you explain how regrouping works in your own words?", style: 'question' },
];

// ─── Helpers ─────────────────────────────────────────────────────
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 60);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── Main ─────────────────────────────────────────────────────────
async function main() {
  const apiKey   = loadEnv();
  const audioDir = path.join(ROOT, 'public', 'assets', 'audio');
  const mapPath  = path.join(ROOT, 'src', 'utils', 'audioMap.js');

  fs.mkdirSync(audioDir, { recursive: true });

  const audioMap = {};
  let generated  = 0;
  let skipped    = 0;
  let failed     = 0;

  // De-duplicate by text (keep last occurrence)
  const unique = [];
  const seen   = new Set();
  for (const phrase of [...phrases].reverse()) {
    if (!seen.has(phrase.text)) {
      seen.add(phrase.text);
      unique.unshift(phrase);
    }
  }

  console.log(`\n🎙  Generating ${unique.length} audio files via ElevenLabs…\n`);

  for (let i = 0; i < unique.length; i++) {
    const { text, style } = unique[i];
    const slug     = slugify(text);
    const filename = `audio_${slug}_0.mp3`;
    const filePath = path.join(audioDir, filename);
    const assetUrl = `/assets/audio/${filename}`;

    process.stdout.write(`  [${String(i + 1).padStart(2)}/${unique.length}] ${text.slice(0, 60)}… `);

    // Skip if already exists
    if (fs.existsSync(filePath)) {
      audioMap[text] = assetUrl;
      console.log('⏭  skipped (exists)');
      skipped++;
      continue;
    }

    try {
      const settings = VOICE_SETTINGS[style] || VOICE_SETTINGS.statement;
      const res = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'xi-api-key': apiKey,
          },
          body: JSON.stringify({
            text,
            model_id: MODEL_ID,
            voice_settings: settings,
          }),
        }
      );

      if (!res.ok) {
        const err = await res.text();
        throw new Error(`HTTP ${res.status}: ${err}`);
      }

      const buffer = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(filePath, buffer);
      audioMap[text] = assetUrl;
      console.log('✅');
      generated++;
    } catch (err) {
      console.log(`❌  ${err.message}`);
      failed++;
    }

    // Rate-limit: 500ms between calls
    if (i < unique.length - 1) await sleep(500);
  }

  // Write audioMap.js
  const lines = Object.entries(audioMap)
    .map(([text, url]) => `  ${JSON.stringify(text)}: ${JSON.stringify(url)},`);

  const mapContent = `// src/utils/audioMap.js
// Auto-generated by scripts/generate_audio.js — DO NOT edit manually.
// Re-run \`node scripts/generate_audio.js\` to update.

export const audioMap = {
${lines.join('\n')}
};
`;

  fs.writeFileSync(mapPath, mapContent, 'utf-8');

  console.log(`\n──────────────────────────────────────────`);
  console.log(`✅  Generated : ${generated}`);
  console.log(`⏭  Skipped   : ${skipped}`);
  if (failed) console.log(`❌  Failed    : ${failed}`);
  console.log(`📝  audioMap  : src/utils/audioMap.js updated`);
  console.log(`──────────────────────────────────────────\n`);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
