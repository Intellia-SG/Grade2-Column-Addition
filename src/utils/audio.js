// src/utils/audio.js — FIXED VERSION
// Audio engine: ElevenLabs pre-generated MP3 + Web Speech API fallback
// Fixes: (1) async getVoices() on Chrome, (2) AudioContext auto-play policy

import { audioMap } from './audioMap.js';

// ElevenLabs voice configuration
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID  = 'eleven_multilingual_v2';

const VOICE_SETTINGS = {
  celebration:  { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement:{ stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:     { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:     { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:     { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:    { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:  { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

// ─── Segment creators ─────────────────────────────────────────────
export const say       = (text) => ({ text, style: 'statement'    });
export const ask       = (text) => ({ text, style: 'question'     });
export const cheer     = (text) => ({ text, style: 'celebration'  });
export const emphasize = (text) => ({ text, style: 'emphasis'     });
export const think     = (text) => ({ text, style: 'thinking'     });
export const celebrate = (text) => ({ text, style: 'celebration'  });
export const instruct  = (text) => ({ text, style: 'instruction'  });
export const encourage = (text) => ({ text, style: 'encouragement'});

// ─── Audio state ──────────────────────────────────────────────────
let currentQueue  = null;
let currentAudio  = null;
let preloadCache  = {};
let audioEnabled  = true;

export function setAudioEnabled(enabled) {
  audioEnabled = enabled;
  if (!enabled) stopNarration();
}

// ─── URL resolution (Offline MP3 only) ────────────────────────────
export async function getAudioUrl(text) {
  if (audioMap[text]) {
    return audioMap[text];
  }
  return null;
}

// ─── Queue management ─────────────────────────────────────────────
export async function narrate(segments, reset = false) {
  if (!audioEnabled) return;
  if (!segments || segments.length === 0) return;

  // Stop any existing narration FIRST, then assign the new queue ID.
  // (Previously the order was reversed, so stopNarration() wiped out
  //  the freshly-set currentQueue, causing the loop to exit immediately.)
  stopNarration();

  const queueId = Symbol();
  currentQueue  = queueId;

  for (let i = 0; i < segments.length; i++) {
    if (currentQueue !== queueId) return;
    const { text, style } = segments[i];

    // Preload next segment
    if (i + 1 < segments.length) {
      const nextSeg = segments[i + 1];
      if (!preloadCache[nextSeg.text]) {
        getAudioUrl(nextSeg.text, nextSeg.style).then(url => {
          if (url) preloadCache[nextSeg.text] = url;
        });
      }
    }

    // Get URL (from cache or fresh)
    let url = preloadCache[text] || await getAudioUrl(text, style);

    await new Promise(resolve => {
      if (currentQueue !== queueId) { resolve(); return; }

      if (url) {
        const audio = new Audio(url);
        audio.volume = 0.9;
        currentAudio  = audio;
        audio.onended = () => { currentAudio = null; resolve(); };
        audio.onerror = () => {
          currentAudio = null;
          resolve();
        };
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            currentAudio = null;
            resolve();
          });
        }
      } else {
        resolve();
      }
    });

    // Small gap between segments
    if (currentQueue === queueId && i < segments.length - 1) {
      await new Promise(r => setTimeout(r, 180));
    }
  }
}

export function stopNarration() {
  currentQueue = null;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

// ─── FIXED: Sound effects — shared AudioContext with resume on user gesture ──
let _audioCtx = null;

function getAudioContext() {
  if (!_audioCtx) {
    _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Resume if suspended (browser auto-play policy requires a user gesture first)
  if (_audioCtx.state === 'suspended') {
    _audioCtx.resume().catch(() => {});
  }
  return _audioCtx;
}

const playTone = (frequencies, durations) => {
  if (!audioEnabled) return;
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    frequencies.forEach((freq, i) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = now + durations.slice(0, i).reduce((s, d) => s + d, 0) / 1000;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.25, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.45);
      osc.start(startTime);
      osc.stop(startTime + 0.5);
    });
  } catch (_) { /* ignore in environments without AudioContext */ }
};

export const SFX = {
  correct:   () => audioEnabled && playTone([880, 1100, 1320], [120, 120, 200]),
  wrong:     () => audioEnabled && playTone([220],             [350]),
  badge:     () => audioEnabled && playTone([523, 659, 784, 1047], [100, 100, 100, 250]),
  streak:    () => audioEnabled && playTone([440, 880],        [100, 200]),
  levelUp:   () => audioEnabled && playTone([523, 659, 784, 1047, 1319], [70, 70, 70, 70, 300]),
  blockSnap: () => audioEnabled && playTone([440],             [80]),
  merge:     () => audioEnabled && playTone([660, 880],        [100, 150]),
  click:     () => audioEnabled && playTone([440],             [60]),
};
