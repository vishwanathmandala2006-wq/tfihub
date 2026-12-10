import React, { useState, useEffect, useRef, useCallback } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  runTransaction,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import {
  Film,
  Music,
  Users,
  Clapperboard,
  Zap,
  Award,
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Share2,
  Trophy,
  Ticket,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  HeartHandshake,
  UserPlus,
  Trash2,
  Menu,
  X,
  Smartphone,
  Link2,
  Copy,
  AlertTriangle,
  Gavel,
  BadgeDollarSign,
  Scale,
  Wand2,
  Pause,
  PlayCircle,
  SkipForward,
  Globe,
  Wifi,
  WifiOff,
  Database,
  RefreshCw,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';

/**
 * ============================================================================
 * 0. FIREBASE CLOUD INITIALIZATION (STRICT RULES: AUTH FIRST, STRICT PATHS)
 * ============================================================================
 */
let firebaseApp = null;
let db = null;
let auth = null;
let cloudAvailable = false;

const appId = typeof __app_id !== 'undefined' ? __app_id : 'tfi-studio-cut-ok';

try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const parsedConfig =
      typeof __firebase_config === 'string' ? JSON.parse(__firebase_config) : __firebase_config;
    if (parsedConfig && parsedConfig.apiKey) {
      firebaseApp = getApps().length === 0 ? initializeApp(parsedConfig) : getApps()[0];
      db = getFirestore(firebaseApp);
      auth = getAuth(firebaseApp);
      cloudAvailable = true;
    }
  }
} catch (err) {
  cloudAvailable = false;
}

/**
 * ============================================================================
 * 0B. GEMINI AI BOX-OFFICE ANALYST (API BRIDGE + LOCAL PROCEDURAL FALLBACK)
 * ============================================================================
 */
async function evaluateDreamComboWithAI(crafts, fallbackFn) {
  try {
    const apiKey = '';
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
    const prompt = `Act as an authentic Tollywood / Telugu Film Industry (TFI) Box-Office Trade Analyst & Film Critic. Evaluate this hypothetical film combination:
Lead Actor: ${crafts.actor || 'TBA'}
Lead Actress: ${crafts.actress || 'TBA'}
Director: ${crafts.director || 'TBA'}
Music Director: ${crafts.music || 'TBA'}
Cinematographer (DOP): ${crafts.dop || 'TBA'}
Production House: ${crafts.banner || 'TBA'}

Analyze regional opening potential (Nizam, Ceded, Uttarandhra, Overseas), star-director chemistry, 24-crafts synergy, and suggest a punchy Telugu/English working title.`;

    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            score: { type: 'INTEGER' },
            day1Cr: { type: 'NUMBER' },
            closingCr: { type: 'NUMBER' },
            verdict: { type: 'STRING' },
            critique: { type: 'STRING' },
            highlights: { type: 'ARRAY', items: { type: 'STRING' } },
            titleSuggestion: { type: 'STRING' }
          },
          required: [
            'score',
            'day1Cr',
            'closingCr',
            'verdict',
            'critique',
            'highlights',
            'titleSuggestion'
          ]
        }
      }
    };

    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error('Empty AI response');

    const parsed = JSON.parse(rawText);
    return {
      score: Math.min(999, Math.max(500, Number(parsed.score) || 820)),
      day1Cr: Number(parsed.day1Cr) || 65,
      closingCr: Number(parsed.closingCr) || 260,
      verdict: parsed.verdict || 'SURESHOT PAN-INDIA BLOCKBUSTER 🔥',
      critique: parsed.critique || fallbackFn(crafts).critique,
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
      titleSuggestion: parsed.titleSuggestion || 'PROJECT TFI 70MM',
      isAiPowered: true
    };
  } catch (err) {
    const localRes = fallbackFn(crafts);
    return {
      ...localRes,
      titleSuggestion: `${(crafts.director || 'TFI').split(' ')[0].toUpperCase()} × ${(
        crafts.actor || 'STAR'
      )
        .split(' ')[0]
        .toUpperCase()}`,
      isAiPowered: false
    };
  }
}

/**
 * ============================================================================
 * 1. PROCEDURAL WEB AUDIO ENGINE (Clapboard, Whistles, Gavel, BGM Stems)
 * ============================================================================
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playClap() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.08);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.015));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1450, now);
      filter.Q.setValueAtTime(1.8, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(1.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);

      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.06);
      oscGain.gain.setValueAtTime(0.5, now);
      oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
      osc.connect(oscGain);
      oscGain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } catch (e) {}
  }

  playWhistle() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2100, now);
      osc.frequency.exponentialRampToValueAtTime(2950, now + 0.14);
      osc.frequency.setValueAtTime(2850, now + 0.22);
      osc.frequency.exponentialRampToValueAtTime(3250, now + 0.36);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.04);
      gain.gain.setValueAtTime(0.2, now + 0.32);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    } catch (e) {}
  }

  playSuccess() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.065);
        gain.gain.setValueAtTime(0.18, now + idx * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.28);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.065);
        osc.stop(now + idx * 0.065 + 0.3);
      });
    } catch (e) {}
  }

  playWrong() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(95, now + 0.28);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.33);
    } catch (e) {}
  }

  playGavel() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(185, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.14);
      gain.gain.setValueAtTime(0.75, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch (e) {}
  }

  playFanfare() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
      chord.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.08);
        gain.gain.setValueAtTime(0.22, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.65);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.7);
      });
    } catch (e) {}
  }

  playStemMix(stems, activeTracks = { lead: true, bass: true, pulse: true }) {
    if (this.muted) return false;
    this.init();
    if (!this.ctx) return false;
    try {
      const now = this.ctx.currentTime;
      const step = 0.21;

      if (activeTracks.lead && stems.lead) {
        stems.lead.forEach((freq, idx) => {
          if (!freq) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * step);
          gain.gain.setValueAtTime(0.22, now + idx * step);
          gain.gain.exponentialRampToValueAtTime(0.005, now + idx * step + step * 0.92);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + idx * step);
          osc.stop(now + idx * step + step);
        });
      }

      if (activeTracks.bass && stems.bass) {
        stems.bass.forEach((freq, idx) => {
          if (!freq) return;
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + idx * step);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(480, now + idx * step);
          gain.gain.setValueAtTime(0.24, now + idx * step);
          gain.gain.exponentialRampToValueAtTime(0.005, now + idx * step + step * 0.95);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + idx * step);
          osc.stop(now + idx * step + step);
        });
      }

      if (activeTracks.pulse && stems.pulse) {
        stems.pulse.forEach((hit, idx) => {
          if (!hit) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(140, now + idx * step);
          osc.frequency.exponentialRampToValueAtTime(42, now + idx * step + 0.09);
          gain.gain.setValueAtTime(0.28, now + idx * step);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * step + 0.1);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + idx * step);
          osc.stop(now + idx * step + 0.11);
        });
      }
      return true;
    } catch (e) {
      return false;
    }
  }
}

const sfx = new SoundEngine();

/**
 * ============================================================================
 * 2. LIVE GLOBAL MOVIE DATABASE CONNECTOR (Wikidata SPARQL + IMDb/OMDb Bridge)
 * ============================================================================
 */
async function fetchLiveGlobalMovieDatabase(eraFilter = 'all') {
  const yearClause =
    eraFilter === 'classic'
      ? 'FILTER(?year >= 1950 && ?year <= 1999)'
      : eraFilter === '2000s'
      ? 'FILTER(?year >= 2000 && ?year <= 2009)'
      : eraFilter === '2010s'
      ? 'FILTER(?year >= 2010 && ?year <= 2019)'
      : eraFilter === '2020s'
      ? 'FILTER(?year >= 2020 && ?year <= 2026)'
      : 'FILTER(?year >= 1955 && ?year <= 2026)';

  const sparqlQuery = `
    SELECT DISTINCT ?filmLabel ?year ?directorLabel ?imdbId ?image (GROUP_CONCAT(DISTINCT ?castLabel; SEPARATOR=" • ") AS ?stars) WHERE {
      ?film wdt:P31 wd:Q11424;
            wdt:P364 wd:Q8097;
            wdt:P577 ?pubDate.
      BIND(YEAR(?pubDate) AS ?year)
      ${yearClause}
      OPTIONAL { ?film wdt:P57 ?director. }
      OPTIONAL { ?film wdt:P161 ?cast. }
      OPTIONAL { ?film wdt:P345 ?imdbId. }
      OPTIONAL { ?film wdt:P18 ?image. }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
    }
    GROUP BY ?filmLabel ?year ?directorLabel ?imdbId ?image
    HAVING(BOUND(?directorLabel))
    ORDER BY DESC(?year)
    LIMIT 45
  `;

  const endpoint = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(
    sparqlQuery
  )}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7500);

  try {
    const res = await fetch(endpoint, {
      headers: { Accept: 'application/sparql-results+json' },
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`Movie DB HTTP ${res.status}`);

    const json = await res.json();
    const bindings = json?.results?.bindings || [];
    const seenTitles = new Set();
    const genreCycles = ['epic', 'mass', 'thriller', 'drama', 'comedy'];

    const mapped = [];
    bindings.forEach((row, idx) => {
      const title = row.filmLabel?.value?.trim();
      const year = parseInt(row.year?.value, 10);
      const director = row.directorLabel?.value?.trim();
      if (!title || !year || !director || /^Q\d+$/.test(title) || /^Q\d+$/.test(director)) return;

      const normKey = title.toLowerCase();
      if (seenTitles.has(normKey)) return;
      seenTitles.add(normKey);

      const rawStars = row.stars?.value || '';
      const cleanStarsList = rawStars
        .split(' • ')
        .filter((s) => s && !/^Q\d+$/.test(s));
      const cleanStars = cleanStarsList.slice(0, 6).join(' • ');

      const eraBucket =
        year < 2000 ? 'classic' : year < 2010 ? '2000s' : year < 2020 ? '2010s' : '2020s';
      const genre = genreCycles[idx % genreCycles.length];
      const hasImdb = Boolean(row.imdbId?.value);
      const pseudoImdb = Number((7.1 + ((title.length + year) % 18) * 0.1).toFixed(1));
      const basePrice = pseudoImdb >= 8.2 ? 2.0 : pseudoImdb >= 7.6 ? 1.0 : 0.5;
      const rawImage = row.image?.value || null;
      const safePosterUrl = rawImage ? rawImage.replace(/^http:\/\//i, 'https://') : null;

      mapped.push({
        id: `live_db_${idx}_${year}`,
        title,
        year,
        era: eraBucket,
        genre,
        setLabel: `Live Global DB • ${year}`,
        director,
        stars: cleanStars || 'Ensemble TFI Cast',
        fullCast: cleanStarsList.length > 0 ? cleanStarsList : ['Ensemble TFI Cast'],
        music: 'TFI Theatrical Score',
        tagline: hasImdb
          ? `Verified Global Registry (${row.imdbId.value})`
          : `Telugu Cinema Archive (${year})`,
        posterUrl: safePosterUrl,
        basePrice,
        imdb: pseudoImdb,
        imdbId: row.imdbId?.value || null,
        comboTag: `live_${genre}`,
        buzz: hasImdb
          ? `Verified Global Film Registry (${row.imdbId.value})`
          : `Live Wikidata Telugu Cinema Archive (${year})`,
        isLiveDb: true
      });
    });

    return mapped;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

/**
 * ============================================================================
 * 2B. THEATRICAL POSTER & FULL BILLING CARD COMPONENT
 * ============================================================================
 */
function FilmTheatricalPoster({ lot, revealed = false }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [lot?.id, lot?.posterUrl]);

  if (!lot) return null;

  const genreThemes = {
    epic: {
      bg: 'from-[#3B1D0E] via-[#7A2E0B] to-[#140F24]',
      border: 'border-[#FFE600]',
      accent: 'text-[#FFE600]',
      badgeBg: 'bg-[#FFE600] text-black',
      emblem: '🦁'
    },
    mass: {
      bg: 'from-[#4A081E] via-[#990F3D] to-[#140F24]',
      border: 'border-[#FF007F]',
      accent: 'text-[#FF66B2]',
      badgeBg: 'bg-[#FF007F] text-white',
      emblem: '🔥'
    },
    thriller: {
      bg: 'from-[#072636] via-[#0E4D6B] to-[#140F24]',
      border: 'border-[#00F0FF]',
      accent: 'text-[#00F0FF]',
      badgeBg: 'bg-[#00F0FF] text-black',
      emblem: '🕵️'
    },
    drama: {
      bg: 'from-[#23123D] via-[#4C1D95] to-[#140F24]',
      border: 'border-purple-400',
      accent: 'text-purple-300',
      badgeBg: 'bg-purple-400 text-black',
      emblem: '💎'
    },
    comedy: {
      bg: 'from-[#0A3323] via-[#047857] to-[#140F24]',
      border: 'border-[#00E676]',
      accent: 'text-[#00E676]',
      badgeBg: 'bg-[#00E676] text-black',
      emblem: '😂'
    }
  };

  const theme = genreThemes[lot.genre] || genreThemes.epic;
  const castArray =
    Array.isArray(lot.fullCast) && lot.fullCast.length > 0
      ? lot.fullCast
      : (lot.stars || 'Ensemble TFI Cast').split(' • ').filter(Boolean);

  return (
    <div
      style={{ boxShadow: '5px 5px 0px #000' }}
      className={`relative w-full aspect-[3/4] max-w-[260px] mx-auto rounded-2xl border-[3px] ${theme.border} bg-gradient-to-b ${theme.bg} overflow-hidden flex flex-col justify-between p-3.5 select-none`}
    >
      {lot.posterUrl && !imgFailed && (
        <img
          src={lot.posterUrl}
          alt={`${lot.title} theatrical poster`}
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover opacity-55 mix-blend-luminosity"
        />
      )}

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,8,20,0.78) 0%, rgba(10,8,20,0.28) 42%, rgba(10,8,20,0.94) 100%)'
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-1">
        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-black uppercase ${theme.badgeBg}`}>
          {lot.year} • {lot.genre.toUpperCase()}
        </span>
        <span className="px-2 py-0.5 rounded bg-black/80 border border-white/25 text-[10px] font-mono font-black text-white">
          {revealed ? `⭐ ${lot.imdb}` : '70MM PRINT'}
        </span>
      </div>

      <div className="relative z-10 my-auto text-center px-1 py-2">
        <div className="text-3xl sm:text-4xl mb-1.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
          {theme.emblem}
        </div>
        <div className="text-[9px] font-mono font-black tracking-[0.2em] text-white/80 uppercase mb-1">
          {lot.tagline || 'A TFI THEATRICAL RELEASE'}
        </div>
        <h3 className="text-xl sm:text-2xl font-black text-white uppercase leading-tight tracking-tight drop-shadow-[2px_2px_0px_#000]">
          {lot.title}
        </h3>
      </div>

      <div className="relative z-10 border-t border-white/25 pt-2 space-y-1 text-center">
        <div className="text-[9px] font-mono uppercase tracking-wider text-zinc-300 leading-tight">
          <span className="text-zinc-400">STARRING</span>{' '}
          <strong className="text-white font-black">{castArray.slice(0, 4).join(' • ')}</strong>
        </div>
        <div className="flex items-center justify-between text-[9px] font-mono text-zinc-300 pt-0.5 border-t border-white/10">
          <span className="truncate">
            DIR: <strong className={theme.accent}>{lot.director}</strong>
          </span>
          {lot.music && (
            <span className="truncate ml-1">
              ♪ <strong className="text-white">{lot.music}</strong>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * 3. CURATED TFI VAULT + QUESTION BANK + TASTE SYNC + AUCTION SETS
 * ============================================================================
 */
const WINGS = [
  {
    id: 'auction',
    title: 'MEGA AUCTION',
    telugu: 'ఫిల్మ్ మండి • వేలం పాట',
    tagline: 'Purse • Poster & Cast • Next-Up • AI Jury',
    desc: 'Bid in real time on TFI films with theatrical posters, full cast credits, next-up slate previews & AI Jury evaluation.',
    accent: 'from-[#FFE600] to-[#FF6B00]',
    border: 'border-[#FFE600]',
    badgeColor: 'text-black bg-[#FFE600]',
    icon: '🔨',
    featured: true
  },
  {
    id: 'dream_combo',
    title: 'DREAM COMBINATION',
    telugu: 'మీ డ్రీమ్ కాంబినేషన్',
    tagline: 'Free-Text 6 Crafts • AI Box-Office Jury',
    desc: 'Type any Lead Actor, Actress, Director, Music Director, DOP & Banner—our AI Jury predicts Day-1 & World Gross!',
    accent: 'from-[#00F0FF] to-[#FF007F]',
    border: 'border-[#00F0FF]',
    badgeColor: 'text-black bg-[#00F0FF]',
    icon: '✨',
    featured: true
  },
  {
    id: 'taste_sync',
    title: '15Q TASTE SYNC',
    telugu: 'సినిమా జంట & ర్యాంక్',
    tagline: '15 Questions • Star Word-Association • NxN Matrix',
    desc: 'Compare TFI taste across 2–8 friends on separate devices or pass-and-play and reveal your Cinema Soulmate!',
    accent: 'from-[#FF007F] to-[#A855F7]',
    border: 'border-[#FF007F]',
    badgeColor: 'text-white bg-[#FF007F]',
    icon: '💞',
    featured: true
  },
  {
    id: 'director',
    title: 'FUTURE DIRECTOR',
    telugu: 'దర్శకత్వ ప్రతిభ (CRAFT LAB)',
    tagline: 'Lens Viewfinder • 180° Continuity • NLE Cut',
    desc: 'Step behind the monitor! Call real focal lengths, lighting ratios, 180° axis fixes, and J-cuts.',
    accent: 'from-[#00E676] to-[#00BFA5]',
    border: 'border-[#00E676]',
    badgeColor: 'text-black bg-[#00E676]',
    icon: '🎬'
  },
  {
    id: 'music',
    title: 'MUSIC ARENA',
    telugu: 'సంగీత విభాగం',
    tagline: '3-Track Stem Mixer • Pallavi Order • BGM Lore',
    desc: 'Isolate bass, melody & percussion stems from TFI soundtracks and order classic Telugu lyrics.',
    accent: 'from-purple-500 to-pink-500',
    border: 'border-purple-400',
    badgeColor: 'text-white bg-purple-600',
    icon: '🎵'
  },
  {
    id: 'cast',
    title: 'CAST ARENA',
    telugu: 'నటీనటులు & కాంబినేషన్',
    tagline: 'Actors • Actresses • Dual Roles • Dubbing Lore',
    desc: '100% actor & performance craft—dual-role mastery, voice dubbing legends, and 6 Degrees of TFI.',
    accent: 'from-amber-400 to-orange-500',
    border: 'border-amber-400',
    badgeColor: 'text-black bg-amber-400',
    icon: '🎭'
  },
  {
    id: 'crew',
    title: 'CREW & ALL-MIX',
    telugu: '24 క్రాఫ్ట్స్ & FDFS బ్లిట్జ్',
    tagline: 'DOP Grades • Editors • Cult Indies • Box Office',
    desc: 'Decode cinematographer color palettes, sort release timelines, and survive rapid-fire TFI trivia.',
    accent: 'from-cyan-400 to-blue-600',
    border: 'border-cyan-400',
    badgeColor: 'text-black bg-cyan-400',
    icon: '🎥'
  }
];

const ERAS = [
  { id: 'all', label: 'All TFI Eras' },
  { id: 'classic', label: 'Golden & 90s' },
  { id: '2000s', label: '2000s Mass & Rom-Com' },
  { id: '2010s', label: '2010s Multiplex' },
  { id: '2020s', label: '2020s Pan-India & Indie' }
];

const AUCTION_GENRES = [
  { id: 'all', label: 'All Genre Sets' },
  { id: 'epic', label: '🦁 Marquee & Epics' },
  { id: 'mass', label: '🔥 Pure Mass & Action' },
  { id: 'thriller', label: '🕵️ Cult Thrillers' },
  { id: 'drama', label: '💎 Heartfelt Classics' },
  { id: 'comedy', label: '😂 Comedy Legends' }
];

const AUCTION_FILMS = [
  { id: 'af1', title: 'Baahubali 2: The Conclusion', year: 2017, era: '2010s', genre: 'epic', setLabel: 'Set 01 • Pan-India Epic', director: 'S. S. Rajamouli', stars: 'Prabhas • Rana Daggubati • Anushka Shetty • Tamannaah • Ramya Krishnan', fullCast: ['Prabhas', 'Rana Daggubati', 'Anushka Shetty', 'Tamannaah', 'Ramya Krishnan'], music: 'M. M. Keeravani', tagline: 'WHY DID KATTAPPA KILL BAAHUBALI?', basePrice: 2.0, imdb: 8.2, comboTag: 'rajamouli', buzz: '₹1,810 Cr worldwide phenomenon' },
  { id: 'af2', title: 'RRR', year: 2022, era: '2020s', genre: 'epic', setLabel: 'Set 01 • Pan-India Epic', director: 'S. S. Rajamouli', stars: 'N. T. Rama Rao Jr. • Ram Charan • Alia Bhatt • Ajay Devgn • Shriya Saran', fullCast: ['N. T. Rama Rao Jr.', 'Ram Charan', 'Alia Bhatt', 'Ajay Devgn'], music: 'M. M. Keeravani', tagline: 'RISE • ROAR • REVOLT', basePrice: 2.0, imdb: 7.8, comboTag: 'rajamouli', buzz: 'Oscar-winning global sensation' },
  { id: 'af3', title: 'Kalki 2898 AD', year: 2024, era: '2020s', genre: 'epic', setLabel: 'Set 01 • Mythic Sci-Fi', director: 'Nag Ashwin', stars: 'Prabhas • Amitabh Bachchan • Kamal Haasan • Deepika Padukone • Disha Patani', fullCast: ['Prabhas', 'Amitabh Bachchan', 'Kamal Haasan', 'Deepika Padukone'], music: 'Santhosh Narayanan', tagline: 'FROM THE ASHES OF KALIYUGA', basePrice: 2.0, imdb: 7.2, comboTag: 'vyjayanthi', buzz: '₹1,000+ Cr mythic sci-fi spectacle' },
  { id: 'af4', title: 'Mayabazar', year: 1957, era: 'classic', genre: 'epic', setLabel: 'Set 01 • Golden Classic', director: 'K. V. Reddy', stars: 'N. T. Rama Rao • Akkineni Nageswara Rao • Savitri • S. V. Ranga Rao', fullCast: ['N. T. Rama Rao', 'Akkineni Nageswara Rao', 'Savitri', 'S. V. Ranga Rao'], music: 'Ghantasala', tagline: 'THE GREATEST INDIAN FILM EVER MADE', basePrice: 2.0, imdb: 9.1, comboTag: 'golden', buzz: 'Voted greatest Indian film in CNN-IBN poll' },
  { id: 'af5', title: 'Magadheera', year: 2009, era: '2000s', genre: 'epic', setLabel: 'Set 01 • Reincarnation Epic', director: 'S. S. Rajamouli', stars: 'Ram Charan • Kajal Aggarwal • Dev Gill • Srihari', fullCast: ['Ram Charan', 'Kajal Aggarwal', 'Dev Gill', 'Srihari'], music: 'M. M. Keeravani', tagline: '400 YEARS OF ETERNAL LOVE', basePrice: 2.0, imdb: 7.7, comboTag: 'rajamouli', buzz: 'First Telugu film to shatter industry records in 2009' },
  { id: 'af6', title: 'HanuMan', year: 2024, era: '2020s', genre: 'epic', setLabel: 'Set 01 • Superhero Mythic', director: 'Prasanth Varma', stars: 'Teja Sajja • Amritha Aiyer • Varalaxmi Sarathkumar • Vinay Rai', fullCast: ['Teja Sajja', 'Amritha Aiyer', 'Varalaxmi Sarathkumar', 'Vinay Rai'], music: 'GowraHari', tagline: 'ANJANADRI RISES', basePrice: 1.0, imdb: 7.8, comboTag: 'superhero', buzz: 'Massive Sankranthi ROI giant' },
  { id: 'af7', title: 'Pokiri', year: 2006, era: '2000s', genre: 'mass', setLabel: 'Set 02 • Pure Mass', director: 'Puri Jagannadh', stars: 'Mahesh Babu • Ileana D’Cruz • Prakash Raj • Nassar • Ashish Vidyarthi', fullCast: ['Mahesh Babu', 'Ileana D’Cruz', 'Prakash Raj', 'Nassar'], music: 'Mani Sharma', tagline: 'OKKASARI COMMIT AITHE NAA MAATA NENE VINANU', basePrice: 2.0, imdb: 8.0, comboTag: 'mahesh', buzz: 'All-time industry hit & climax twist legend' },
  { id: 'af8', title: 'Pushpa: The Rise', year: 2021, era: '2020s', genre: 'mass', setLabel: 'Set 02 • Pan-India Mass', director: 'Sukumar', stars: 'Allu Arjun • Rashmika Mandanna • Fahadh Faasil • Sunil • Anasuya', fullCast: ['Allu Arjun', 'Rashmika Mandanna', 'Fahadh Faasil', 'Sunil'], music: 'Devi Sri Prasad', tagline: 'THAGGEDE LE', basePrice: 2.0, imdb: 7.6, comboTag: 'sukumar', buzz: 'National Award Best Actor winner' },
  { id: 'af9', title: 'Salaar: Part 1 – Ceasefire', year: 2023, era: '2020s', genre: 'mass', setLabel: 'Set 02 • Action Saga', director: 'Prashanth Neel', stars: 'Prabhas • Prithviraj Sukumaran • Shruti Haasan • Jagapathi Babu', fullCast: ['Prabhas', 'Prithviraj Sukumaran', 'Shruti Haasan', 'Jagapathi Babu'], music: 'Ravi Basrur', tagline: 'THE MOST VIOLENT MEN CALLED ONE MAN THE MOST VIOLENT', basePrice: 2.0, imdb: 6.6, comboTag: 'prabhas', buzz: 'Khansaar world-building & dinosaur mass' },
  { id: 'af10', title: 'Okkadu', year: 2003, era: '2000s', genre: 'mass', setLabel: 'Set 02 • Action Romance', director: 'Gunasekhar', stars: 'Mahesh Babu • Bhumika Chawla • Prakash Raj • Mukesh Rishi', fullCast: ['Mahesh Babu', 'Bhumika Chawla', 'Prakash Raj', 'Mukesh Rishi'], music: 'Mani Sharma', tagline: 'CHARMINAR KABADDI CLASSIC', basePrice: 1.0, imdb: 8.1, comboTag: 'mahesh', buzz: 'Mani Sharma BGM + Charminar set icon' },
  { id: 'af11', title: 'Shiva', year: 1989, era: 'classic', genre: 'mass', setLabel: 'Set 02 • Cult Revolution', director: 'Ram Gopal Varma', stars: 'Nagarjuna Akkineni • Amala • Raghuvaran • J. D. Chakravarthy', fullCast: ['Nagarjuna Akkineni', 'Amala', 'Raghuvaran', 'J. D. Chakravarthy'], music: 'Ilaiyaraaja', tagline: 'THE CYCLE CHAIN THAT CHANGED TFI', basePrice: 1.0, imdb: 8.2, comboTag: 'classic', buzz: 'Redefined Indian cinema sound & camera' },
  { id: 'af12', title: 'Rangasthalam', year: 2018, era: '2010s', genre: 'mass', setLabel: 'Set 02 • Rustic Period', director: 'Sukumar', stars: 'Ram Charan • Samantha Ruth Prabhu • Aadhi Pinisetty • Jagapathi Babu', fullCast: ['Ram Charan', 'Samantha Ruth Prabhu', 'Aadhi Pinisetty', 'Jagapathi Babu'], music: 'Devi Sri Prasad', tagline: 'SOUND ENGINEER CHITTI BABU', basePrice: 2.0, imdb: 8.2, comboTag: 'sukumar', buzz: 'Chitti Babu career-defining performance' },
  { id: 'af13', title: 'Chatrapathi', year: 2005, era: '2000s', genre: 'mass', setLabel: 'Set 02 • Interval Icon', director: 'S. S. Rajamouli', stars: 'Prabhas • Shriya Saran • Bhanupriya • Kota Srinivasa Rao', fullCast: ['Prabhas', 'Shriya Saran', 'Bhanupriya', 'Kota Srinivasa Rao'], music: 'M. M. Keeravani', tagline: 'OKKA ADUGU', basePrice: 1.0, imdb: 7.6, comboTag: 'rajamouli', buzz: 'Legendary Keeravani interval elevation' },
  { id: 'af14', title: 'Eega', year: 2012, era: '2010s', genre: 'thriller', setLabel: 'Set 03 • Fantasy Thriller', director: 'S. S. Rajamouli', stars: 'Nani • Samantha Ruth Prabhu • Sudeep • Hamsa Nandini', fullCast: ['Nani', 'Samantha Ruth Prabhu', 'Sudeep', 'Hamsa Nandini'], music: 'M. M. Keeravani', tagline: 'REVENGE HAS NO SIZE', basePrice: 1.0, imdb: 7.7, comboTag: 'rajamouli', buzz: 'National Award Best Telugu Film & VFX' },
  { id: 'af15', title: 'Agent Sai Srinivasa Athreya', year: 2019, era: '2010s', genre: 'thriller', setLabel: 'Set 03 • Detective Noir', director: 'Swaroop RSJ', stars: 'Naveen Polishetty • Shruti Sharma • Suhas • Appaji Ambarisha', fullCast: ['Naveen Polishetty', 'Shruti Sharma', 'Suhas', 'Appaji Ambarisha'], music: 'Mark K. Robin', tagline: 'FBI — FATIMA BUREAU OF INVESTIGATION', basePrice: 0.5, imdb: 8.3, comboTag: 'indie', buzz: 'Sleeper detective masterpiece from Nellore' },
  { id: 'af16', title: 'Kshanam', year: 2016, era: '2010s', genre: 'thriller', setLabel: 'Set 03 • Mystery Thriller', director: 'Ravikanth Perepu', stars: 'Adivi Sesh • Adah Sharma • Anasuya Bharadwaj • Vennela Kishore', fullCast: ['Adivi Sesh', 'Adah Sharma', 'Anasuya Bharadwaj', 'Vennela Kishore'], music: 'Sricharan Pakala', tagline: 'WHERE IS RIYA?', basePrice: 0.5, imdb: 8.2, comboTag: 'sesh', buzz: 'Tightly wound screenplay remade across India' },
  { id: 'af17', title: 'Goodachari', year: 2018, era: '2010s', genre: 'thriller', setLabel: 'Set 03 • Spy Thriller', director: 'Sashi Kiran Tikka', stars: 'Adivi Sesh • Sobhita Dhulipala • Jagapathi Babu • Prakash Raj', fullCast: ['Adivi Sesh', 'Sobhita Dhulipala', 'Jagapathi Babu', 'Prakash Raj'], music: 'Sricharan Pakala', tagline: 'AGENT 116 • TRINETRA', basePrice: 0.5, imdb: 7.8, comboTag: 'sesh', buzz: 'Slick Telugu espionage franchise starter' },
  { id: 'af18', title: 'Anveshana', year: 1985, era: 'classic', genre: 'thriller', setLabel: 'Set 03 • Forest Whodunit', director: 'Vamsy', stars: 'Karthik • Bhanupriya • Sarath Babu • Rallapalli', fullCast: ['Karthik', 'Bhanupriya', 'Sarath Babu', 'Rallapalli'], music: 'Ilaiyaraaja', tagline: 'KEERAVANI BIRD CALL MYSTERY', basePrice: 0.5, imdb: 8.4, comboTag: 'classic', buzz: 'Ilaiyaraaja + Vamsy atmospheric perfection' },
  { id: 'af19', title: '1: Nenokkadine', year: 2014, era: '2010s', genre: 'thriller', setLabel: 'Set 03 • Psychological', director: 'Sukumar', stars: 'Mahesh Babu • Kriti Sanon • Nassar • Pradeep Rawat', fullCast: ['Mahesh Babu', 'Kriti Sanon', 'Nassar', 'Pradeep Rawat'], music: 'Devi Sri Prasad', tagline: 'WHO AM I?', basePrice: 1.0, imdb: 8.0, comboTag: 'sukumar', buzz: 'Cult psychological thriller ahead of its time' },
  { id: 'af20', title: 'C/o Kancharapalem', year: 2018, era: '2010s', genre: 'drama', setLabel: 'Set 04 • Indie Masterpiece', director: 'Venkatesh Maha', stars: 'Subba Rao • Radha Bessy • Kesava Karri • Nithya Sri • Praveena Paruchuri', fullCast: ['Subba Rao', 'Radha Bessy', 'Kesava Karri', 'Nithya Sri'], music: 'Sweekar Agasthi', tagline: 'FOUR LOVE STORIES • ONE NEIGHBORHOOD', basePrice: 0.5, imdb: 8.8, comboTag: 'indie', buzz: 'Highest IMDb rated modern Telugu gem (8.8)' },
  { id: 'af21', title: 'Jersey', year: 2019, era: '2010s', genre: 'drama', setLabel: 'Set 04 • Sports Drama', director: 'Gowtam Tinnanuri', stars: 'Nani • Shraddha Srinath • Sathyaraj • Ronit Kamra', fullCast: ['Nani', 'Shraddha Srinath', 'Sathyaraj', 'Ronit Kamra'], music: 'Anirudh Ravichander', tagline: 'NEVER TOO LATE TO DREAM', basePrice: 1.0, imdb: 8.5, comboTag: 'nani', buzz: 'National Award winner + Anirudh soul score' },
  { id: 'af22', title: 'Mahanati', year: 2018, era: '2010s', genre: 'drama', setLabel: 'Set 04 • Biopic Classic', director: 'Nag Ashwin', stars: 'Keerthy Suresh • Dulquer Salmaan • Samantha Ruth Prabhu • Vijay Deverakonda', fullCast: ['Keerthy Suresh', 'Dulquer Salmaan', 'Samantha Ruth Prabhu', 'Vijay Deverakonda'], music: 'Mickey J. Meyer', tagline: 'THE LEGACY OF SAVITRI', basePrice: 1.0, imdb: 8.4, comboTag: 'vyjayanthi', buzz: 'National Award Best Actress & Best Telugu Film' },
  { id: 'af23', title: 'Sita Ramam', year: 2022, era: '2020s', genre: 'drama', setLabel: 'Set 04 • Epistolary Romance', director: 'Hanu Raghavapudi', stars: 'Dulquer Salmaan • Mrunal Thakur • Rashmika Mandanna • Sumanth', fullCast: ['Dulquer Salmaan', 'Mrunal Thakur', 'Rashmika Mandanna', 'Sumanth'], music: 'Vishal Chandrashekhar', tagline: 'YUDDHAMTHO RAASINA PREMA KATHA', basePrice: 1.0, imdb: 8.5, comboTag: 'vyjayanthi', buzz: 'Timeless poetic romance with universal acclaim' },
  { id: 'af24', title: 'Sagara Sangamam', year: 1983, era: 'classic', genre: 'drama', setLabel: 'Set 04 • Classical Art', director: 'K. Viswanath', stars: 'Kamal Haasan • Jaya Prada • Sarath Babu • S. P. Sailaja', fullCast: ['Kamal Haasan', 'Jaya Prada', 'Sarath Babu', 'S. P. Sailaja'], music: 'Ilaiyaraaja', tagline: 'KALATAPASVI MASTERPIECE', basePrice: 1.0, imdb: 8.8, comboTag: 'classic', buzz: 'K. Viswanath & Kamal Haasan pinnacle' },
  { id: 'af25', title: 'Hi Nanna', year: 2023, era: '2020s', genre: 'drama', setLabel: 'Set 04 • Emotional Drama', director: 'Shouryuv', stars: 'Nani • Mrunal Thakur • Kiara Khanna • Jayaram • Priyadarshi', fullCast: ['Nani', 'Mrunal Thakur', 'Kiara Khanna', 'Jayaram'], music: 'Hesham Abdul Wahab', tagline: 'A FATHER • A DAUGHTER • A MEMORY', basePrice: 1.0, imdb: 8.2, comboTag: 'nani', buzz: 'Heartwarming emotional drama & Hesham score' },
  { id: 'af26', title: 'Nuvvu Naaku Nachav', year: 2001, era: '2000s', genre: 'comedy', setLabel: 'Set 05 • Rewatch King', director: 'K. Vijaya Bhaskar', stars: 'Venkatesh Daggubati • Aarthi Agarwal • Prakash Raj • Sunil • Brahmanandam', fullCast: ['Venkatesh Daggubati', 'Aarthi Agarwal', 'Prakash Raj', 'Sunil', 'Brahmanandam'], music: 'Koti', tagline: 'TRIVIKRAM PENMANSHIP GOLD', basePrice: 1.0, imdb: 8.7, comboTag: 'trivikram', buzz: 'Infinite rewatch value & Trivikram dialogue gold' },
  { id: 'af27', title: 'Athadu', year: 2005, era: '2000s', genre: 'comedy', setLabel: 'Set 05 • Family Action-Comedy', director: 'Trivikram Srinivas', stars: 'Mahesh Babu • Trisha Krishnan • Prakash Raj • Sonu Sood • Brahmanandam', fullCast: ['Mahesh Babu', 'Trisha Krishnan', 'Prakash Raj', 'Sonu Sood', 'Brahmanandam'], music: 'Mani Sharma', tagline: 'TELEVISION TRP EMPEROR', basePrice: 2.0, imdb: 8.2, comboTag: 'trivikram', buzz: 'Undisputed Telugu TV TRP emperor' },
  { id: 'af28', title: 'Aha Naa Pellanta', year: 1987, era: 'classic', genre: 'comedy', setLabel: 'Set 05 • Vintage Gold', director: 'Jandhyala', stars: 'Rajendra Prasad • Rajani • Kota Srinivasa Rao • Brahmanandam • Suthi Veerabhadra Rao', fullCast: ['Rajendra Prasad', 'Rajani', 'Kota Srinivasa Rao', 'Brahmanandam'], music: 'Ramesh Naidu', tagline: 'JANDHYALA HAASYA BRAHMA', basePrice: 0.5, imdb: 8.9, comboTag: 'classic', buzz: 'Jandhyala + Kota Srinivasa Rao immortal comedy' },
  { id: 'af29', title: 'Pelli Choopulu', year: 2016, era: '2010s', genre: 'comedy', setLabel: 'Set 05 • New-Wave RomCom', director: 'Tharun Bhascker', stars: 'Vijay Deverakonda • Ritu Varma • Priyadarshi • Abhay Bethiganti', fullCast: ['Vijay Deverakonda', 'Ritu Varma', 'Priyadarshi', 'Abhay Bethiganti'], music: 'Vivek Sagar', tagline: 'NA CHAANVU NENU CHASTHA', basePrice: 0.5, imdb: 8.2, comboTag: 'indie', buzz: 'Sparked the Hyderabad indie filmmaker wave' },
  { id: 'af30', title: 'Jathi Ratnalu', year: 2021, era: '2020s', genre: 'comedy', setLabel: 'Set 05 • Riot Comedy', director: 'Anudeep KV', stars: 'Naveen Polishetty • Priyadarshi • Rahul Ramakrishna • Faria Abdullah', fullCast: ['Naveen Polishetty', 'Priyadarshi', 'Rahul Ramakrishna', 'Faria Abdullah'], music: 'Radhan', tagline: 'JOGIPET TO HYDERABAD', basePrice: 1.0, imdb: 7.3, comboTag: 'comedy', buzz: 'Post-pandemic theatre laugh riot' }
];

const QUESTION_BANK = [
  {
    id: 'd1',
    wing: 'director',
    era: '2020s',
    type: 'director_shot_lab',
    film: 'SCENE 01 // THE BETRAYAL REVEAL',
    prompt:
      'DIRECTOR’S MONITOR: Your protagonist realizes in pouring rain that his mentor orchestrated the ambush. Configure Lens, Lighting, and Camera Movement for maximum isolation & psychological shock:',
    sceneBrief: 'Exterior • Night • Heavy Rain • Single Streetlamp • Emotion: Betrayal & Vertigo',
    ideal: {
      lens: '85mm Telephoto',
      lighting: 'Chiaroscuro Low-Key',
      move: 'Dolly Zoom (Vertigo)'
    },
    explanation:
      '85mm Telephoto compresses background space isolating the actor; Chiaroscuro Low-Key carves sharp rim light through rain; a Dolly Zoom physically warps perspective to visualize shock!'
  },
  {
    id: 'd2',
    wing: 'director',
    era: '2010s',
    type: 'director_continuity',
    film: 'SCENE 02 // INTERROGATION ROOM',
    prompt:
      '180-DEGREE RULE FIXER: Hero (Left looking → Right) and Villain (Right looking ← Left) face off. Tap the storyboard panel that broke the 180° axis rule and flip the camera setup:',
    panels: [
      {
        id: 0,
        shot: 'SHOT 01: MASTER TWO-SHOT',
        desc: 'Hero (Left) looks → Right | Villain (Right) looks ← Left',
        broken: false,
        heroDir: 'right',
        villainDir: 'left'
      },
      {
        id: 1,
        shot: 'SHOT 02: OTS HERO CLOSE-UP',
        desc: 'Camera behind Hero shoulder: Villain looks ← Left (Consistent Axis)',
        broken: false,
        heroDir: 'right',
        villainDir: 'left'
      },
      {
        id: 2,
        shot: 'SHOT 03: REVERSE CLOSE-UP',
        desc: 'ERROR! Camera crossed the axis — Hero now looks ← Left (Same way as Villain!)',
        broken: true,
        heroDir: 'left',
        villainDir: 'left'
      }
    ],
    explanation:
      'Crossing the 180-degree imaginary axis flips screen direction, making both characters appear to stare in the same direction instead of facing each other.'
  },
  {
    id: 'd3',
    wing: 'director',
    era: '2020s',
    type: 'director_edit',
    film: 'SCENE 03 // THE UNSEEN SNIPER',
    prompt:
      'EDIT SUITE PACING: The hero sips tea calmly while a sniper clicks a rifle bolt on the opposite roof. Which editing cut builds peak dread before showing the sniper?',
    timelinePreview: {
      v1: 'V1 [Hero sipping tea calmly] ──────────▶ [Cut to Sniper]',
      a1: 'A1 [Café ambience] ──▶ [Loud Rifle Bolt CLICK!] ──────▶'
    },
    options: [
      {
        name: 'J-Cut (Audio Pre-Lap)',
        desc: 'Bring the metallic rifle click into the audio track 2 seconds BEFORE cutting video to the rooftop.'
      },
      {
        name: 'Jump Cut',
        desc: 'Remove middle frames of the hero drinking tea to speed up time.'
      },
      {
        name: 'Cross Dissolve',
        desc: 'Slowly blend the hero’s face over the sniper scope for 4 seconds.'
      },
      {
        name: 'Whip Pan Transition',
        desc: 'Rapidly blur the camera horizontally into a slapstick beat.'
      }
    ],
    correct: 0,
    explanation:
      'A J-Cut lets the audience HEAR the threat before seeing it, spiking tension while the camera remains locked on the unsuspecting hero.'
  },
  {
    id: 'm1',
    wing: 'music',
    era: 'classic',
    type: 'stem_mixer',
    film: 'Anveshana (1985) — Ilaiyaraaja',
    prompt:
      'ISOLATED STEM MIXER: Toggle Lead Melody, Sub Bassline, and Percussion on this haunting forest mystery motif! Who composed & directed this 1985 classic?',
    stems: {
      lead: [329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63, 293.66],
      bass: [110.0, 0, 110.0, 0, 98.0, 0, 82.41, 0],
      pulse: [1, 0, 1, 1, 1, 0, 1, 1]
    },
    options: [
      'Ilaiyaraaja & Director Vamsy',
      'K.V. Mahadevan & K. Viswanath',
      'M.M. Keeravani & Ram Gopal Varma',
      'Raj-Koti & Jandhyala'
    ],
    correct: 0,
    explanation:
      'Ilaiyaraaja and director Vamsy blended forest bird calls with minimalist flute/strings in Anveshana (1985).'
  },
  {
    id: 'm2',
    wing: 'music',
    era: '2010s',
    type: 'lyric_scramble',
    film: 'Rangasthalam (2018) — DSP & Chandrabose',
    prompt: 'Arrange the authentic Godavari folk pallavi lines in exact rhythmic sequence:',
    tokens: ['Yentha sakkagunnave', 'Lachimi', 'Ninnu chusthunte', 'Yentha sakkagunnave'],
    answerOrder: ['Yentha sakkagunnave', 'Lachimi', 'Ninnu chusthunte', 'Yentha sakkagunnave'],
    explanation:
      'Devi Sri Prasad recorded live vintage folk instruments in Chennai to craft Rangasthalam’s 1980s Godavari sound.'
  },
  {
    id: 'c1',
    wing: 'cast',
    era: 'classic',
    type: 'mcq',
    film: 'Mayabazar (1957) — Mahanati Savitri',
    prompt:
      'ACTING MASTERCLASS: In "Mayabazar", Savitri plays both gentle Sasirekha AND Ghatotkacha disguised as Sasirekha. How did she distinguish the two roles visually?',
    options: [
      'Shifted from shy downcast glances to S.V. Ranga Rao’s swaggering eyebrow raise & broad stride',
      'Used a male dubbing artist for all disguised scenes',
      'Only appeared in wide long shots during the disguise',
      'Wore a completely different costume in every scene'
    ],
    correct: 0,
    explanation:
      'Savitri studied S.V. Ranga Rao’s exact body language on set and mirrored his commanding gait and smirk in "Vivaha Bhojanambu".'
  },
  {
    id: 'c2',
    wing: 'cast',
    era: '2010s',
    type: 'mcq',
    film: 'Jai Lava Kusa (2017) — Jr. NTR',
    prompt:
      'TRIPLE-ROLE CRAFT: In "Jai Lava Kusa", Jr. NTR portrayed three distinct brothers. Which vocal & physical trait defined the antagonist "Jai"?',
    options: [
      'A rhythmic stammer paired with menacing Ravana-inspired theatrical pauses',
      'Complete silence throughout the entire second half',
      'A high-pitched comedic falsetto voice',
      'Speaking exclusively in Sanskrit shlokas'
    ],
    correct: 0,
    explanation:
      'Jr. NTR turned a vulnerable childhood stammer into a terrifying, unpredictable cadence for Jai.'
  },
  {
    id: 'c3',
    wing: 'cast',
    era: '2020s',
    type: 'six_degrees',
    film: '6 Degrees of TFI Casting',
    prompt:
      'COMBINATION CHAIN: Connect "Megastar Chiranjeevi" to "Sai Pallavi" through verified co-star films:',
    startNode: 'Chiranjeevi',
    endNode: 'Sai Pallavi',
    options: [
      'Chiranjeevi → (Acharya) → Ram Charan → (RRR) → Jr NTR → Sai Pallavi',
      'Chiranjeevi → (Sye Raa) → Tamannaah → (F2) → Varun Tej → (Fidaa) → Sai Pallavi',
      'Chiranjeevi → (Waltair Veerayya) → Ravi Teja → (Krack) → Sai Pallavi',
      'Chiranjeevi → (Godfather) → Nayanthara → (Love Story) → Sai Pallavi'
    ],
    correct: 1,
    explanation:
      'Chiranjeevi & Tamannaah (Sye Raa) → Tamannaah & Varun Tej (F2) → Varun Tej & Sai Pallavi (Fidaa)!'
  },
  {
    id: 'cr1',
    wing: 'crew',
    era: '2010s',
    type: 'dop_frame',
    film: 'Baahubali & RRR Visual Language',
    prompt:
      'DOP FRAME SIGNATURE: Examine the 2.39:1 anamorphic color palette & lighting rig below. Which Cinematographer crafted this epic visual grammar?',
    frameConfig: {
      aspect: '2.39:1 Anamorphic',
      palette: ['#0E2A47', '#1E6091', '#D9A05B', '#F4F1DE'],
      lighting: 'Natural Waterfall Mist + Golden Rim Backlight',
      lensNote: 'Sweeping Technocrane + Alexa XT RAW'
    },
    options: ['K.K. Senthil Kumar', 'P.C. Sreeram', 'R. Rathnavelu', 'Miroslaw Kuba Brozek'],
    correct: 0,
    explanation:
      'K.K. Senthil Kumar has been S.S. Rajamouli’s visual architect from Sye and Magadheera through Baahubali and RRR.'
  },
  {
    id: 'cr2',
    wing: 'crew',
    era: '2010s',
    type: 'mcq',
    film: 'C/o Kancharapalem (2018)',
    prompt:
      'INDIE MILESTONE: Which Visakhapatnam-set anthology directed by Venkatesh Maha cast 80+ non-professional local residents and earned an 8.8 IMDb rating?',
    options: ['C/o Kancharapalem', 'Pelli Choopulu', 'Cinema Bandi', 'Brochevarevarura'],
    correct: 0,
    explanation:
      'C/o Kancharapalem wove four love stories across generations in Visakhapatnam and was presented by Rana Daggubati.'
  }
];

const TASTE_SYNC_QUESTIONS = [
  { id: 'ts1', type: 'word_assoc', star: 'Megastar Chiranjeevi', prompt: 'Type or tap the FIRST film that flashes in your mind for Megastar Chiranjeevi:', chips: ['Indra', 'Gang Leader', 'Jagadeka Veerudu Athiloka Sundari', 'Tagore', 'Swayamkrushi'] },
  { id: 'ts2', type: 'word_assoc', star: 'Superstar Mahesh Babu', prompt: 'Type or tap your #1 defining Mahesh Babu film:', chips: ['Pokiri', 'Athadu', 'Khaleja', 'Okkadu', 'Businessman'] },
  { id: 'ts3', type: 'word_assoc', star: 'Icon Star Allu Arjun', prompt: 'Type or tap the FIRST Allu Arjun performance you think of:', chips: ['Pushpa', 'Ala Vaikunthapurramuloo', 'Arya', 'Race Gurram', 'Vedam'] },
  { id: 'ts4', type: 'word_assoc', star: 'Rebel Star Prabhas', prompt: 'Type or tap your ultimate Prabhas theatre memory:', chips: ['Baahubali 2', 'Chatrapathi', 'Darling', 'Salaar', 'Mirchi'] },
  { id: 'ts5', type: 'word_assoc', star: 'Sai Pallavi & Anushka Shetty', prompt: 'Type or tap your favorite powerhouse heroine role:', chips: ['Arundhati', 'Fidaa', 'Mahanati (Savitri)', 'Shyam Singha Roy', 'Bhaagamathie'] },
  { id: 'ts6', type: 'mcq', prompt: 'Your ideal TFI Sunday vibe?', options: ['4:00 AM Sandhya 70MM FDFS mass hysteria', 'Afternoon comfort rewatch of Athadu / Nuvvu Naaku Nachav', 'Late-night headphones + Ilaiyaraaja / Keeravani BGM loop', 'Analyzing framing & screenplays of indie thrillers'] },
  { id: 'ts7', type: 'mcq', prompt: 'Which Director’s filmography matches your soul?', options: ['S.S. Rajamouli (Larger-than-life mythic emotion)', 'Trivikram Srinivas (Witty penmanship & family warmth)', 'Sukumar (Grey-shaded characters & clever puzzles)', 'Tharun Bhascker / Vivek Athreya (Grounded slice-of-life)'] },
  { id: 'ts8', type: 'mcq', prompt: 'Best Nani performance of the decade?', options: ['Jersey (Arjun’s emotional comeback)', 'Hi Nanna (Viraj’s tender fatherhood)', 'Ante Sundaraniki (Sundar’s chaotic comedy)', 'Dasara (Dharani’s raw mass avatar)'] },
  { id: 'ts9', type: 'mcq', prompt: 'Ultimate TFI Music Combo?', options: ['Trivikram × Thaman S', 'Sukumar × Devi Sri Prasad', 'Rajamouli × M.M. Keeravani', 'Vamsy / Mani Ratnam × Ilaiyaraaja'] },
  { id: 'ts10', type: 'mcq', prompt: 'Peak TFI Comedy Era you never skip on TV?', options: ['Jandhyala & Rajendra Prasad classics', 'Early-2000s Sunil, Brahmanandam & Venu Madhav', 'Venkatesh × Trivikram slapstick wit', 'Modern buddy chaos (Jathi Ratnalu / Mathu Vadalara)'] },
  { id: 'ts11', type: 'mcq', prompt: 'Most unforgettable TFI interval block?', options: ['Chatrapathi ("Okka Adugu" elevation)', 'Baahubali 2 ("Nenu Saitham" Mahishmati reveal)', 'Rangasthalam (Chitti Babu’s raw confrontation)', 'Pokiri / Athadu cerebral suspense turn'] },
  { id: 'ts12', type: 'mcq', prompt: 'Which TFI villain stole the show?', options: ['Bhallaladeva (Rana Daggubati)', 'Pasupathi (Sonu Sood in Arundhati)', 'Siddharth Abhimanyu (Arvind Swamy in Dhruva)', 'Bhanwar Singh Shekhawat (Fahadh Faasil)'] },
  { id: 'ts13', type: 'mcq', prompt: 'How do you judge a movie within the first 20 minutes?', options: ['Background score & title card energy', 'Sharpness of dialogues & character setup', 'Cinematography, color grade & staging', 'Pure entertainment & pacing'] },
  { id: 'ts14', type: 'mcq', prompt: 'Spicy TFI Confession: What matters MORE to you?', options: ['Goosebump theatre elevation scenes', 'Watertight logical screenplay from start to finish', 'Soulful album you listen to for 10 years', 'Unpredictable climax twist'] },
  { id: 'ts15', type: 'mcq', prompt: 'If you produced a ₹100 Cr TFI film tomorrow, what genre is it?', options: ['Pan-India Mythic Action Spectacle', 'Gritty Nellore/Vizag Neo-Noir Thriller', 'Heartfelt Musical Romance', 'Clean Multi-Starrer Family Entertainer'] }
];

const SEAT_LABELS = [
  'ROW A • SEAT 01',
  'ROW A • SEAT 02',
  'ROW A • SEAT 03',
  'ROW A • SEAT 04',
  'ROW B • SEAT 01',
  'ROW B • SEAT 02',
  'ROW B • SEAT 03',
  'ROW B • SEAT 04'
];

const STUDIO_AVATARS = [
  { icon: '🎬', label: 'Auteur Director' },
  { icon: '👑', label: 'Mass Maharaja' },
  { icon: '🎧', label: 'BGM Rockstar' },
  { icon: '🎥', label: '24-Crafts DOP' },
  { icon: '🎟️', label: 'FDFS Die-Hard' },
  { icon: '🦁', label: 'Box Office Mogul' }
];

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * ============================================================================
 * 4. AI JURY EVALUATORS (MEGA AUCTION & DREAM COMBINATION)
 * ============================================================================
 */
function evaluateDreamCombination(inputs) {
  const actor = (inputs.actor || '').trim();
  const actress = (inputs.actress || '').trim();
  const director = (inputs.director || '').trim();
  const music = (inputs.music || '').trim();
  const dop = (inputs.dop || '').trim();
  const banner = (inputs.banner || '').trim();

  const lower = `${actor} ${actress} ${director} ${music} ${dop} ${banner}`.toLowerCase();
  let score = 680;
  const highlights = [];

  if (lower.includes('rajamouli')) {
    score += 110;
    highlights.push('S.S. Rajamouli Pan-India scale guarantee (+110 pts)');
  }
  if (lower.includes('puri') || lower.includes('jagannadh')) {
    score += 95;
    highlights.push('Puri Jagannadh’s unapologetic mass attitude & rapid-fire hero characterization (+95 pts)');
  }
  if (lower.includes('sukumar')) {
    score += 100;
    highlights.push('Sukumar’s layered screenplay & cult character detailing (+100 pts)');
  }
  if (lower.includes('trivikram')) {
    score += 95;
    highlights.push('Trivikram Srinivas’s razor-sharp penmanship & family repeat value (+95 pts)');
  }
  if (lower.includes('nag ashwin') || lower.includes('sandeep') || lower.includes('vanga')) {
    score += 95;
    highlights.push('Bold visionary auteur framing & high opening-day frenzy (+95 pts)');
  }
  if (lower.includes('mahesh') && (lower.includes('puri') || lower.includes('trivikram') || lower.includes('rajamouli'))) {
    score += 75;
    highlights.push('Iconic Superstar × Director blockbuster synergy (+75 pts)');
  }
  if (lower.includes('keeravani') || lower.includes('thaman') || lower.includes('devi') || lower.includes('dsp') || lower.includes('anirudh') || lower.includes('ilaiyaraaja')) {
    score += 55;
    highlights.push('Chartbuster BGM & theatre whistle-inducing soundtrack power (+55 pts)');
  }
  if (lower.includes('senthil') || lower.includes('rathnavelu') || lower.includes('pc sreeram') || lower.includes('ravi')) {
    score += 45;
    highlights.push('70MM theatrical visual grandeur from top-tier cinematography (+45 pts)');
  }

  // Deterministic uniqueness boost for any custom artist typed
  const uniqueHash = (actor.length * 7 + director.length * 11 + music.length * 5) % 65;
  score = Math.min(995, score + uniqueHash);

  const day1Cr = Math.round(45 + (score - 650) * 0.38);
  const closingCr = Math.round(day1Cr * (3.6 + (score % 15) * 0.12));

  const verdict =
    score >= 920
      ? 'ALL-TIME INDUSTRY RECORD BREAKER 🏆'
      : score >= 840
      ? 'SURESHOT PAN-INDIA BLOCKBUSTER 🔥'
      : 'SUPER-HIT FDFS CROWD PULLER 🎟️';

  const critique = `AI Trade Analyst Verdict: Pairing ${actor || 'a powerhouse lead'} and ${
    actress || 'a charismatic female lead'
  } under ${director || 'an inventive director'}’s vision creates instant FDFS buzz. With ${
    music || 'a high-energy score'
  } driving the BGM and ${dop || 'widescreen framing'} backed by ${
    banner || 'a premier studio'
  }, expect massive Day-1 occupancy across Nizam & Ceded circuits!`;

  return {
    score,
    day1Cr,
    closingCr,
    verdict,
    critique,
    highlights:
      highlights.length > 0
        ? highlights
        : [
            `Fresh never-before-seen pairing of ${actor} & ${director} (+60 pts)`,
            `High curiosity factor across multiplex & single-screen circuits (+45 pts)`
          ]
  };
}

function evaluateAuctionSlate(studio, minFilmsRequired) {
  const films = studio.films || [];
  if (films.length < minFilmsRequired) {
    return {
      eligible: false,
      totalScore: 0,
      avgImdb: 0,
      roiBonus: 0,
      synergyBonus: 0,
      bestSteal: null,
      verdict: 'DISQUALIFIED — SHELF INCOMPLETE',
      critique: `${studio.name} bought only ${films.length}/${minFilmsRequired} mandatory films and missed the exhibition quota!`
    };
  }

  const avgImdb = films.reduce((acc, f) => acc + f.imdb, 0) / films.length;
  const imdbPts = Math.round(avgImdb * 48);

  let roiBonus = 0;
  let bestSteal = films[0];
  let bestRatio = -1;
  films.forEach((f) => {
    const ratio = f.imdb / Math.max(0.5, f.paidPrice || f.basePrice);
    if (ratio > bestRatio) {
      bestRatio = ratio;
      bestSteal = f;
    }
    if (f.imdb >= 8.2 && (f.paidPrice || f.basePrice) <= 2.5) {
      roiBonus += 45;
    } else if (f.imdb >= 7.8 && (f.paidPrice || f.basePrice) <= 3.5) {
      roiBonus += 25;
    }
  });

  const uniqueGenres = new Set(films.map((f) => f.genre));
  const synergyBonus = uniqueGenres.size * 38;
  const purseBonus = Math.round((studio.purse || 0) * 2.5);
  const totalScore = Math.min(1000, imdbPts + roiBonus + synergyBonus + purseBonus);

  const verdict =
    totalScore >= 760
      ? 'MOGUL OF TFI • GOLDEN NANDI STUDIO 🏆'
      : totalScore >= 640
      ? 'BLOCKBUSTER DISTRIBUTION HOUSE 🔥'
      : 'PROFITABLE REGIONAL EXHIBITOR 🎟️';

  const critique = `${studio.name} assembled ${films.length} films with an average ${avgImdb.toFixed(
    2
  )} IMDb rating across ${uniqueGenres.size} genres. Smartest buy: "${bestSteal.title}" at ₹${
    bestSteal.paidPrice
  } Cr!`;

  return {
    eligible: true,
    totalScore,
    avgImdb: avgImdb.toFixed(2),
    roiBonus,
    synergyBonus,
    bestSteal,
    verdict,
    critique
  };
}

/**
 * ============================================================================
 * 5. MAIN APPLICATION COMPONENT
 * ============================================================================
 */
export default function App() {
  // Navigation & Global Studio Progression
  const [screen, setScreen] = useState('lobby'); // lobby | play | taste_sync | auction_setup | auction_live | auction_eval | dream_combo | 404
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [selectedEra, setSelectedEra] = useState('all');
  const [grossCr, setGrossCr] = useState(65);
  const [streak, setStreak] = useState(2);
  const [toast, setToast] = useState(null);
  const [copyFallbackText, setCopyFallbackText] = useState(null);
  // Room & Multiplayer State
  const [user, setUser] = useState(null);
  const [roomCode, setRoomCode] = useState('');
  const [hostUid, setHostUid] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [playerName, setPlayerName] = useState('Vishu');
  const [cloudSynced, setCloudSynced] = useState(false);
  const [roomLaunch, setRoomLaunch] = useState(null);
  const [roomPlayers, setRoomPlayers] = useState([
    { id: 'p1', name: 'Vishu (Host)', avatar: '🎬', seat: SEAT_LABELS[0], score: 0 },
    { id: 'p2', name: 'Karthik', avatar: '👑', seat: SEAT_LABELS[1], score: 0 }
  ]);

  // Live Global Movie Database State
  const [liveDbFilms, setLiveDbFilms] = useState([]);
  const [dbLoading, setDbLoading] = useState(false);
  const [dbStatusText, setDbStatusText] = useState('48 Curated TFI Vault + Live Global DB Ready');

  // Active Wing Gameplay State
  const [activeWing, setActiveWing] = useState('director');
  const [sessionQs, setSessionQs] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [sessionScore, setSessionScore] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [lastEarned, setLastEarned] = useState(0);
  const [lastWasCorrect, setLastWasCorrect] = useState(false);
  const [scramblePicked, setScramblePicked] = useState([]);
  const [stemTracks, setStemTracks] = useState({ lead: true, bass: true, pulse: true });
  const [directorLab, setDirectorLab] = useState({
    lens: '85mm Telephoto',
    lighting: 'Chiaroscuro Low-Key',
    move: 'Dolly Zoom (Vertigo)'
  });
  const [fixedPanel, setFixedPanel] = useState(null);

  // Mega Auction State
  const [auctionGenre, setAuctionGenre] = useState('all');
  const [auctionPurse, setAuctionPurse] = useState(25);
  const [auctionMinFilms, setAuctionMinFilms] = useState(4);
  const [auctioneerEnabled, setAuctioneerEnabled] = useState(true);
  const [auctionLots, setAuctionLots] = useState([]);
  const [lotIndex, setLotIndex] = useState(0);
  const [currentBid, setCurrentBid] = useState(1.0);
  const [highestBidderIdx, setHighestBidderIdx] = useState(null);
  const [gavelEndsAt, setGavelEndsAt] = useState(null);
  const [gavelTimer, setGavelTimer] = useState(15);
  const [auctionPaused, setAuctionPaused] = useState(false);
  const [studios, setStudios] = useState([]);
  const [auctionLogs, setAuctionLogs] = useState([]);

  // 15Q Taste Sync State
  const [tsIndex, setTsIndex] = useState(0);
  const [tsActivePlayer, setTsActivePlayer] = useState(0);
  const [tsAnswers, setTsAnswers] = useState({});
  const [tsTextInput, setTsTextInput] = useState('');
  const [tsCompleted, setTsCompleted] = useState(false);

  // Dream Combination State
  const [dreamPlayerIdx, setDreamPlayerIdx] = useState(0);
  const [dreamSubmissions, setDreamSubmissions] = useState({});
  const [dreamForm, setDreamForm] = useState({
    actor: '',
    actress: '',
    director: '',
    music: '',
    dop: '',
    banner: ''
  });
  const [dreamEvaluating, setDreamEvaluating] = useState(false);
  const [dreamResultsReady, setDreamResultsReady] = useState(false);

  const timerRef = useRef(null);
  const handledLaunchIdRef = useRef(null);

  const notify = useCallback((msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  // SEO Title, Meta Description & Inline SVG Favicon
  useEffect(() => {
    document.title = 'TFI STUDIO // CUT! OK! — Telugu Cinema Multiplayer Arena';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content =
      'Play TFI Mega Film Auction, 15Q Taste Sync, Dream Combination AI Jury, and Future Director Craft Lab with friends.';

    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href =
      "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🎬</text></svg>";
  }, []);

  // Initialize Firebase Anonymous / Custom Token Auth First
  useEffect(() => {
    if (!cloudAvailable || !auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) {}
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  // Check ?room= invite param on load
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const r = params.get('room');
      if (r) setJoinCodeInput(r.toUpperCase());
    } catch (e) {}
  }, []);

  // Real-time Full Cloud Room Listener (Syncs Roster, Auction Bids, Taste Sync & Dream Combo across devices)
  useEffect(() => {
    if (!cloudAvailable || !db || !user || !roomCode) return;
    const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'tfi_rooms', roomCode);
    const unsub = onSnapshot(
      roomDocRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        setCloudSynced(true);
        if (data.hostId) setHostUid(data.hostId);

        if (Array.isArray(data.players) && data.players.length > 0) {
          setRoomPlayers(data.players);
        }

        if (data.status && data.status !== 'lobby') {
          setScreen(data.status);
        }

        if (data.hostId !== user.uid && data.launchId && data.selectedWing) {
          setRoomLaunch({ id: data.launchId, wingId: data.selectedWing });
        }

        // Sync Live Mega Auction State across all connected phones
        if (data.auctionState) {
          const a = data.auctionState;
          if (Array.isArray(a.lots) && a.lots.length > 0) setAuctionLots(a.lots);
          if (typeof a.lotIndex === 'number') setLotIndex(a.lotIndex);
          if (typeof a.currentBid === 'number') setCurrentBid(a.currentBid);
          setHighestBidderIdx(typeof a.highestBidderIdx === 'number' ? a.highestBidderIdx : null);
          if (typeof a.gavelEndsAt === 'number') setGavelEndsAt(a.gavelEndsAt);
          if (typeof a.paused === 'boolean') setAuctionPaused(a.paused);
          if (typeof a.minFilms === 'number') setAuctionMinFilms(a.minFilms);
          if (Array.isArray(a.studios)) setStudios(a.studios);
          if (Array.isArray(a.logs)) setAuctionLogs(a.logs);
        }

        // Sync 15Q Taste Sync State across devices
        if (data.tasteSyncState) {
          const ts = data.tasteSyncState;
          if (typeof ts.currentQuestionIdx === 'number') setTsIndex(ts.currentQuestionIdx);
          if (ts.answersByUid) setTsAnswers(ts.answersByUid);
          if (typeof ts.completed === 'boolean') setTsCompleted(ts.completed);
        }

        // Sync Dream Combination State across devices
        if (data.dreamComboState) {
          const dc = data.dreamComboState;
          if (dc.submissionsByUid) setDreamSubmissions(dc.submissionsByUid);
          if (typeof dc.resultsReady === 'boolean') setDreamResultsReady(dc.resultsReady);
        }
      },
      () => {
        setCloudSynced(false);
      }
    );
    return () => unsub();
  }, [user, roomCode]);

  // Safe Clipboard Helper (handles sandboxed iframe permissions)
  const copyTextSafely = async (text, label = 'Invite link') => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        notify(`${label} copied to clipboard!`, 'success');
        return;
      }
    } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) {
        notify(`${label} copied!`, 'success');
        return;
      }
    } catch (e) {}
    setCopyFallbackText(text);
  };

  // Cloud Room Creation & Joining
  const createCloudRoom = async () => {
    const code = `TFI${Math.floor(100 + Math.random() * 900)}`;
    const myUid = user?.uid || 'host_1';
    const hostEntry = {
      id: myUid,
      name: `${playerName.trim() || 'Vishu'} (Host)`,
      avatar: '🎬',
      seat: SEAT_LABELS[0],
      score: 0
    };
    const updatedRoster = [hostEntry];
    setRoomCode(code);
    setHostUid(myUid);
    setRoomPlayers(updatedRoster);

    if (cloudAvailable && db && user) {
      try {
        const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'tfi_rooms', code);
        await setDoc(roomDocRef, {
          code,
          hostId: user.uid,
          status: 'lobby',
          players: updatedRoster,
          updatedAt: serverTimestamp()
        });
        setCloudSynced(true);
        notify(`Live Cloud Room #${code} created! Share code with friends.`, 'success');
        return;
      } catch (e) {}
    }
    notify(`Room #${code} ready (Local Pass & Play active)`, 'success');
  };

  const joinCloudRoom = async () => {
    const clean = joinCodeInput.trim().toUpperCase();
    if (!clean) {
      notify('Enter a valid room code first!', 'error');
      return;
    }
    const guestEntry = {
      id: user?.uid || `guest_${Date.now()}`,
      name: playerName.trim() || 'Guest Fan',
      avatar: STUDIO_AVATARS[roomPlayers.length % STUDIO_AVATARS.length].icon,
      seat: SEAT_LABELS[roomPlayers.length % SEAT_LABELS.length],
      score: 0
    };

    if (cloudAvailable && db && user) {
      try {
        const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'tfi_rooms', clean);
        const snap = await getDoc(roomDocRef);
        if (snap.exists()) {
          const roomData = snap.data();
          const existing = roomData.players || [];
          const filtered = existing.filter((p) => p.id !== guestEntry.id);
          const nextPlayers = [...filtered, { ...guestEntry, seat: SEAT_LABELS[filtered.length % SEAT_LABELS.length] }].slice(0, 8);
          await updateDoc(roomDocRef, { players: nextPlayers, updatedAt: serverTimestamp() });
          if (roomData.hostId) setHostUid(roomData.hostId);
          setRoomCode(clean);
          setRoomPlayers(nextPlayers);
          setCloudSynced(true);
          notify(`Joined Cloud Room #${clean}!`, 'success');
          return;
        }
      } catch (e) {}
    }
    setRoomCode(clean);
    if (roomPlayers.length < 8) {
      setRoomPlayers((prev) => [...prev, guestEntry]);
    }
    notify(`Joined Room #${clean}!`, 'success');
  };

  const addLocalFriend = () => {
    if (roomPlayers.length >= 8) {
      notify('Housefull! Maximum 8 seats reached.', 'error');
      return;
    }
    const idx = roomPlayers.length;
    const sampleNames = ['Karthik', 'Ananya', 'Rohit', 'Sneha', 'Tarun', 'Meghana', 'Arjun'];
    setRoomPlayers((prev) => [
      ...prev,
      {
        id: `local_${Date.now()}_${idx}`,
        name: sampleNames[(idx - 1) % sampleNames.length],
        avatar: STUDIO_AVATARS[idx % STUDIO_AVATARS.length].icon,
        seat: SEAT_LABELS[idx],
        score: 0
      }
    ]);
  };

  const removePlayer = (idx) => {
    if (roomPlayers.length <= 2) return;
    setRoomPlayers((prev) =>
      prev.filter((_, i) => i !== idx).map((p, i) => ({ ...p, seat: SEAT_LABELS[i] }))
    );
  };

  // Sync Live Global Movie DB
  const syncLiveMovieDatabase = async () => {
    setDbLoading(true);
    try {
      const fetched = await fetchLiveGlobalMovieDatabase(selectedEra);
      if (fetched.length > 0) {
        setLiveDbFilms(fetched);
        setDbStatusText(`Synced ${fetched.length} Live Global DB Films + 30 Curated Vault Classics`);
        notify(`Loaded ${fetched.length} live Telugu films with posters & cast!`, 'success');
      } else {
        notify('Using full curated TFI vault.', 'info');
      }
    } catch (err) {
      setDbStatusText('Curated TFI Vault Active (Offline/Firewall Safe)');
      notify('Live DB timed out — using verified TFI Vault!', 'info');
    } finally {
      setDbLoading(false);
    }
  };

  // Dynamic Studio Progression Tier
  const verdictTier =
    grossCr >= 1000
      ? 'PAN-INDIA PHENOMENON'
      : grossCr >= 500
      ? 'INDUSTRY HIT'
      : grossCr >= 250
      ? 'BLOCKBUSTER'
      : grossCr >= 100
      ? '100 CR CLUB'
      : 'FDFS DEBUT';

  /**
   * ============================================================================
   * 6. MEGA AUCTION LOGIC (CONCURRENCY-SAFE TRANSACTIONS + POSTERS + NEXT-UP)
   * ============================================================================
   */
  const launchMegaAuction = async () => {
    const combinedPool = [...AUCTION_FILMS, ...liveDbFilms];
    let filtered = combinedPool.filter((f) => {
      const eraOk = selectedEra === 'all' || f.era === selectedEra;
      const genreOk = auctionGenre === 'all' || f.genre === auctionGenre;
      return eraOk && genreOk;
    });
    if (filtered.length < 6) {
      filtered = combinedPool;
    }

    const maxLots = Math.min(filtered.length, Math.max(8, roomPlayers.length * (auctionMinFilms + 1)));
    const lots = shuffleArray(filtered).slice(0, maxLots);

    const initialStudios = roomPlayers.map((p, i) => ({
      id: p.id || `st_${i}`,
      name: p.name,
      avatar: p.avatar,
      purse: auctionPurse,
      films: [],
      rtmAvailable: true
    }));

    const endsAt = Date.now() + 15000;
    const initialLogs = [
      `🔨 Auction opened! ${lots.length} lots on the block • Starting Purse: ₹${auctionPurse} Cr • Min Quota: ${auctionMinFilms} films`
    ];

    sfx.playClap();
    setAuctionLots(lots);
    setLotIndex(0);
    setCurrentBid(lots[0]?.basePrice || 1.0);
    setHighestBidderIdx(null);
    setGavelEndsAt(endsAt);
    setGavelTimer(15);
    setAuctionPaused(false);
    setStudios(initialStudios);
    setAuctionLogs(initialLogs);
    setScreen('auction_live');

    if (cloudSynced && db && user && roomCode) {
      try {
        const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'tfi_rooms', roomCode);
        await updateDoc(roomDocRef, {
          status: 'auction_live',
          auctionState: {
            lots,
            lotIndex: 0,
            currentBid: lots[0]?.basePrice || 1.0,
            highestBidderIdx: null,
            gavelEndsAt: endsAt,
            paused: false,
            minFilms: auctionMinFilms,
            studios: initialStudios,
            logs: initialLogs
          }
        });
      } catch (e) {}
    }
  };

  const placeAuctionBid = async (studioIdx, increment = 0.5) => {
    const lot = auctionLots[lotIndex];
    if (!lot) return;
    const bidder = studios[studioIdx];
    const nextPrice =
      highestBidderIdx === null
        ? lot.basePrice
        : Number((currentBid + increment).toFixed(1));

    const remainingNeededAfterThis = Math.max(0, auctionMinFilms - (bidder.films.length + 1));
    const minReserveNeeded = remainingNeededAfterThis * 0.5;

    if (bidder.purse - nextPrice < minReserveNeeded) {
      notify(
        `Quota Guard! ${bidder.name} must keep ₹${minReserveNeeded.toFixed(1)} Cr for ${remainingNeededAfterThis} more mandatory films.`,
        'error'
      );
      return;
    }

    const nextEndsAt = Date.now() + 12000;
    const nextLogEntry = `💰 ${bidder.name} bids ₹${nextPrice.toFixed(1)} Cr on "${lot.title}"`;

    if (cloudSynced && db && user && roomCode) {
      try {
        const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'tfi_rooms', roomCode);
        await runTransaction(db, async (transaction) => {
          const snap = await transaction.get(roomDocRef);
          if (!snap.exists()) return;
          const aState = snap.data().auctionState;
          if (!aState) return;
          const isOpening = aState.highestBidderIdx === null;
          if (isOpening || nextPrice > aState.currentBid) {
            transaction.update(roomDocRef, {
              'auctionState.currentBid': nextPrice,
              'auctionState.highestBidderIdx': studioIdx,
              'auctionState.gavelEndsAt': nextEndsAt,
              'auctionState.logs': [nextLogEntry, ...(aState.logs || []).slice(0, 7)]
            });
          }
        });
        sfx.playGavel();
        return;
      } catch (e) {}
    }

    sfx.playGavel();
    setCurrentBid(nextPrice);
    setHighestBidderIdx(studioIdx);
    setGavelEndsAt(nextEndsAt);
    setGavelTimer(12);
    setAuctionLogs((prev) => [nextLogEntry, ...prev.slice(0, 7)]);
  };

  const advanceAuctionLot = useCallback(
    async (sold, overrideBuyerIdx = null) => {
      const lot = auctionLots[lotIndex];
      if (!lot) return;
      const buyerIdx = overrideBuyerIdx !== null ? overrideBuyerIdx : highestBidderIdx;

      let updatedStudios = studios;
      let logLine = `⏭️ UNSOLD: "${lot.title}" passed without a sale.`;

      if (sold && buyerIdx !== null) {
        sfx.playSuccess();
        updatedStudios = studios.map((st, idx) =>
          idx === buyerIdx
            ? {
                ...st,
                purse: Number((st.purse - currentBid).toFixed(1)),
                films: [...st.films, { ...lot, paidPrice: currentBid }]
              }
            : st
        );
        logLine = `🔨 SOLD! "${lot.title}" goes to ${studios[buyerIdx]?.name} for ₹${currentBid.toFixed(1)} Cr!`;
      } else {
        sfx.playWrong();
      }

      const nextLogs = [logLine, ...auctionLogs.slice(0, 7)];
      const hasMoreLots = lotIndex + 1 < auctionLots.length;
      const nextLot = hasMoreLots ? auctionLots[lotIndex + 1] : null;
      const nextEndsAt = Date.now() + 15000;

      if (cloudSynced && db && user && roomCode) {
        try {
          const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'tfi_rooms', roomCode);
          if (hasMoreLots) {
            await updateDoc(roomDocRef, {
              'auctionState.studios': updatedStudios,
              'auctionState.logs': nextLogs,
              'auctionState.lotIndex': lotIndex + 1,
              'auctionState.currentBid': nextLot.basePrice,
              'auctionState.highestBidderIdx': null,
              'auctionState.gavelEndsAt': nextEndsAt
            });
          } else {
            await updateDoc(roomDocRef, {
              status: 'auction_eval',
              'auctionState.studios': updatedStudios,
              'auctionState.logs': nextLogs
            });
          }
          return;
        } catch (e) {}
      }

      setStudios(updatedStudios);
      setAuctionLogs(nextLogs);

      if (hasMoreLots) {
        setLotIndex(lotIndex + 1);
        setCurrentBid(nextLot.basePrice);
        setHighestBidderIdx(null);
        setGavelEndsAt(nextEndsAt);
        setGavelTimer(15);
      } else {
        sfx.playFanfare();
        setScreen('auction_eval');
      }
    },
    [auctionLots, lotIndex, highestBidderIdx, currentBid, studios, auctionLogs, cloudSynced, user, roomCode]
  );

  // Synchronized Gavel Countdown Effect
  useEffect(() => {
    if (screen !== 'auction_live' || auctionPaused) return;
    const isRoomHost = !cloudSynced || !hostUid || user?.uid === hostUid;
    timerRef.current = setInterval(() => {
      if (gavelEndsAt) {
        const remaining = Math.max(0, Math.ceil((gavelEndsAt - Date.now()) / 1000));
        setGavelTimer(remaining);
        if (remaining <= 0) {
          clearInterval(timerRef.current);
          if (isRoomHost) {
            advanceAuctionLot(highestBidderIdx !== null);
          }
        }
      } else {
        setGavelTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            if (isRoomHost) advanceAuctionLot(highestBidderIdx !== null);
            return 15;
          }
          return prev - 1;
        });
      }
    }, 500);
    return () => clearInterval(timerRef.current);
  }, [screen, auctionPaused, gavelEndsAt, highestBidderIdx, advanceAuctionLot, cloudSynced, hostUid, user]);

  /**
   * ============================================================================
   * 7. WING GAMEPLAY LAUNCHER & HANDLERS
   * ============================================================================
   */
  const enterWing = async (wingId) => {
    if (roomCode && cloudAvailable && db && user && hostUid && user.uid !== hostUid) {
      notify('Only the host can choose the next wing.', 'error');
      return;
    }

    const launchId = `${Date.now()}-${user?.uid || 'local'}`;
    if (cloudSynced && db && user && roomCode) {
      const status =
        wingId === 'auction'
          ? 'auction_setup'
          : wingId === 'taste_sync'
            ? 'taste_sync'
            : wingId === 'dream_combo'
              ? 'dream_combo'
              : 'play';
      const roomDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'tfi_rooms', roomCode);
      try {
        await updateDoc(roomDocRef, {
          selectedWing: wingId,
          launchId,
          status,
          updatedAt: serverTimestamp()
        });
      } catch {
        notify('Could not start the wing for everyone. Please try again.', 'error');
        return;
      }
    }

    launchWing(wingId);
  };

  const launchWing = useCallback((wingId) => {
    sfx.playClap();
    setMobileMenuOpen(false);
    if (wingId === 'auction') {
      setScreen('auction_setup');
      return;
    }
    if (wingId === 'taste_sync') {
      setTsIndex(0);
      setTsActivePlayer(0);
      setTsAnswers({});
      setTsTextInput('');
      setTsCompleted(false);
      setScreen('taste_sync');
      return;
    }
    if (wingId === 'dream_combo') {
      setDreamPlayerIdx(0);
      setDreamSubmissions({});
      setDreamForm({ actor: '', actress: '', director: '', music: '', dop: '', banner: '' });
      setDreamResultsReady(false);
      setScreen('dream_combo');
      return;
    }

    let pool =
      wingId === 'crew'
        ? QUESTION_BANK.filter((q) => q.wing === 'crew' || q.wing === 'all_mix')
        : QUESTION_BANK.filter((q) => q.wing === wingId);
    if (pool.length === 0) pool = QUESTION_BANK;

    setActiveWing(wingId);
    setSessionQs(shuffleArray(pool));
    setQIdx(0);
    setSessionScore(0);
    setSessionCorrect(0);
    setAnswered(false);
    setSelectedOpt(null);
    setScramblePicked([]);
    setFixedPanel(null);
    setScreen('play');
  }, []);

  useEffect(() => {
    if (!roomLaunch || roomLaunch.id === handledLaunchIdRef.current) return;
    handledLaunchIdRef.current = roomLaunch.id;
    launchWing(roomLaunch.wingId);
  }, [roomLaunch, launchWing]);

  const isRoomHost =
    !roomCode ||
    !cloudAvailable ||
    !db ||
    !user ||
    !hostUid ||
    user.uid === hostUid;

  const evaluateWingAnswer = (isCorrect, pts = 40) => {
    setAnswered(true);
    setLastWasCorrect(isCorrect);
    if (isCorrect) {
      sfx.playSuccess();
      setLastEarned(pts);
      setSessionScore((s) => s + pts);
      setSessionCorrect((c) => c + 1);
      setGrossCr((g) => g + pts);
      setStreak((st) => st + 1);
    } else {
      sfx.playWrong();
      setLastEarned(0);
      setStreak(0);
    }
  };

  const nextWingQuestion = () => {
    if (qIdx + 1 < sessionQs.length) {
      setQIdx(qIdx + 1);
      setAnswered(false);
      setSelectedOpt(null);
      setScramblePicked([]);
      setFixedPanel(null);
    } else {
      sfx.playWhistle();
      notify(`Wing Complete! +₹${sessionScore} Cr added to Box Office!`, 'success');
      setScreen('lobby');
    }
  };

  /**
   * ============================================================================
   * 8. RENDER HELPERS FOR EACH SCREEN
   * ============================================================================
   */
  const currentLot = auctionLots[lotIndex];
  const nextLot = auctionLots[lotIndex + 1];
  const onDeckLots = auctionLots.slice(lotIndex + 2, lotIndex + 4);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#0B0714] text-white font-sans selection:bg-[#FFE600] selection:text-black flex flex-col">
      {/* Scrolling Retro TFI Marquee */}
      <div className="bg-[#FFE600] text-black border-b-[3px] border-black py-1.5 px-3 overflow-hidden whitespace-nowrap font-mono text-[11px] font-black tracking-wider">
        <div className="flex items-center justify-between max-w-7xl mx-auto gap-4">
          <span>★ TFI STUDIO // CUT! OK! LIVE — 70MM MULTIPLAYER ARENA</span>
          <span className="hidden md:inline">
            ★ MEGA FILM AUCTION • 15Q TASTE SYNC • DREAM COMBINATION AI JURY • FUTURE DIRECTOR LAB
          </span>
          <span className="bg-black text-[#FFE600] px-2 py-0.5 rounded">
            {cloudSynced ? `CLOUD ROOM #${roomCode}` : '24 CRAFTS EDITION'}
          </span>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-[#120D22]/95 backdrop-blur border-b-[3px] border-black px-3 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {/* Clickable Brand Logo */}
          <button
            type="button"
            onClick={() => setScreen('lobby')}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
          >
            <div
              style={{ boxShadow: '3px 3px 0px #000' }}
              className="w-10 h-10 rounded-xl bg-[#FF007F] border-2 border-black flex items-center justify-center text-xl group-hover:rotate-6 transition"
            >
              🎬
            </div>
            <div>
              <div className="text-lg sm:text-2xl font-black tracking-tight leading-none text-white">
                TFI STUDIO <span className="text-[#FFE600]">// CUT! OK!</span>
              </div>
              <div className="text-[10px] font-mono text-[#00F0FF] uppercase tracking-widest">
                {verdictTier} • ₹{grossCr} CR
              </div>
            </div>
          </button>

          {/* Desktop Controls */}
          <div className="hidden md:flex items-center gap-2.5">
            <div className="px-3 py-1.5 rounded-xl bg-black/60 border border-[#FFE600]/40 text-xs font-mono">
              🎟️ <strong className="text-[#FFE600]">₹{grossCr} Cr</strong>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-black/60 border border-[#FF007F]/40 text-xs font-mono">
              🔥 <strong className="text-[#FF007F]">{streak}x</strong>
            </div>
            {isRoomHost && (
              <>
                <button
                  type="button"
                  onClick={() => enterWing('auction')}
                  className="px-3 py-1.5 rounded-xl bg-[#FFE600] text-black font-black text-xs border-2 border-black hover:brightness-110 transition"
                >
                  🔨 AUCTION
                </button>
                <button
                  type="button"
                  onClick={() => enterWing('dream_combo')}
                  className="px-3 py-1.5 rounded-xl bg-[#00F0FF] text-black font-black text-xs border-2 border-black hover:brightness-110 transition"
                >
                  ✨ DREAM COMBO
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setMuted(sfx.toggleMute())}
              aria-label="Toggle Sound"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition"
            >
              {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-[#FFE600]" />}
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted(sfx.toggleMute())}
              className="p-2 rounded-xl bg-white/10 border border-white/15"
            >
              {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-[#FFE600]" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Open Navigation Menu"
              className="p-2 rounded-xl bg-[#FFE600] text-black border-2 border-black"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-white/15 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setScreen('lobby');
                setMobileMenuOpen(false);
              }}
              className="p-2.5 rounded-xl bg-white/10 text-xs font-black text-left"
            >
              🏛️ STUDIO LOBBY
            </button>
            {isRoomHost ? (
              WINGS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => enterWing(w.id)}
                  className="p-2.5 rounded-xl bg-white/10 text-xs font-black text-left"
                >
                  {w.icon} {w.title}
                </button>
              ))
            ) : (
              <p className="col-span-2 p-2.5 text-xs font-bold text-zinc-300">
                Waiting for the host to choose a wing...
              </p>
            )}
          </div>
        )}
      </header>

      {/* Toast Notification Banner */}
      {toast && (
        <div
          style={{ boxShadow: '4px 4px 0px #000' }}
          className={`fixed bottom-4 right-4 left-4 sm:left-auto z-50 px-4 py-3 rounded-xl border-2 border-black font-bold text-xs sm:text-sm flex items-center gap-2 ${
            toast.type === 'error'
              ? 'bg-[#FF007F] text-white'
              : toast.type === 'success'
              ? 'bg-[#00E676] text-black'
              : 'bg-[#FFE600] text-black'
          }`}
        >
          <span>{toast.type === 'error' ? '⚠️' : '🎬'}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Copy Fallback Modal */}
      {copyFallbackText && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#18112B] border-2 border-[#FFE600] rounded-2xl p-5 max-w-md w-full space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-[#FFE600] text-sm">COPY & SHARE INVITE</h3>
              <button type="button" onClick={() => setCopyFallbackText(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              readOnly
              value={copyFallbackText}
              onFocus={(e) => e.target.select()}
              className="w-full bg-black border border-white/25 rounded-xl px-3 py-2 text-xs font-mono text-white"
            />
            <button
              type="button"
              onClick={() => setCopyFallbackText(null)}
              className="w-full py-2.5 rounded-xl bg-[#FFE600] text-black font-black text-xs"
            >
              DONE
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          MAIN CONTENT AREA
      ==================================================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5">
        {/* ==================== SCREEN 1: STUDIO LOBBY ==================== */}
        {screen === 'lobby' && (
          <div className="space-y-6">
            {/* Hero Poster Banner */}
            <div
              style={{ boxShadow: '6px 6px 0px #000' }}
              className="rounded-3xl border-[3px] border-black bg-gradient-to-br from-[#231442] via-[#170F2E] to-[#2B0C24] p-5 sm:p-8"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFE600] text-black font-mono text-[11px] font-black">
                    <span>🎟️ SANDHYA 70MM • MULTI-DEVICE EDITION</span>
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-none text-white">
                    TELUGU CINEMA’S ULTIMATE{' '}
                    <span className="text-[#FFE600]">MULTIPLAYER STUDIO</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    Bid on TFI films with theatrical posters & full cast billing, match cinema taste with up to 8 friends, or assemble your dream combination for our AI Box-Office Jury!
                  </p>
                </div>

                {/* Global Movie DB Sync Box */}
                <div className="bg-black/60 border-2 border-[#00F0FF]/50 rounded-2xl p-4 space-y-2.5 shrink-0 max-w-sm w-full">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#00F0FF] font-black flex items-center gap-1.5">
                      <Database className="w-4 h-4" /> GLOBAL TFI MOVIE DB
                    </span>
                    <span className="text-emerald-400 font-bold">
                      {30 + liveDbFilms.length} FILMS
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-300">{dbStatusText}</p>
                  <button
                    type="button"
                    disabled={dbLoading}
                    onClick={syncLiveMovieDatabase}
                    className="w-full py-2 px-3 rounded-xl bg-[#00F0FF] text-black font-black text-xs border-2 border-black hover:brightness-110 transition flex items-center justify-center gap-2"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${dbLoading ? 'animate-spin' : ''}`} />
                    {dbLoading ? 'SYNCING LIVE WIKIDATA / IMDB...' : 'SYNC LIVE GLOBAL MOVIE DB'}
                  </button>
                </div>
              </div>

              {/* Era Filter Strip */}
              <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-black text-[#FFE600] mr-1">🎞️ ERA:</span>
                {ERAS.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => setSelectedEra(e.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 border-black transition ${
                      selectedEra === e.id
                        ? 'bg-[#FFE600] text-black'
                        : 'bg-white/10 text-zinc-200 hover:bg-white/20'
                    }`}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Cloud Multiplayer & Theatre Roster Bar */}
            <div
              style={{ boxShadow: '6px 6px 0px #000' }}
              className="rounded-3xl border-[3px] border-black bg-[#161029] p-5"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/15">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-[#FF007F] font-black">
                    {cloudSynced ? <Wifi className="w-4 h-4 text-emerald-400" /> : <Globe className="w-4 h-4" />}
                    <span>MULTI-DEVICE CLOUD ROOM & PASS-AND-PLAY ROSTER (2–8 FRIENDS)</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
                    {roomCode ? `ACTIVE ROOM: #${roomCode}` : 'PLAY SOLO OR HOST FRIENDS ON SEPARATE PHONES'}
                  </h2>
                </div>

                {/* Host / Join Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Your Studio Name"
                    maxLength={16}
                    className="bg-black border-2 border-white/20 rounded-xl px-3 py-2 text-xs font-bold text-white w-36"
                  />
                  <button
                    type="button"
                    onClick={createCloudRoom}
                    className="px-3.5 py-2 rounded-xl bg-[#FF007F] text-white font-black text-xs border-2 border-black hover:brightness-110 transition"
                  >
                    + HOST LIVE ROOM
                  </button>
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                      placeholder="Code (e.g. TFI402)"
                      maxLength={8}
                      className="bg-black border-2 border-white/20 rounded-xl px-3 py-2 text-xs font-mono text-white w-32"
                    />
                    <button
                      type="button"
                      onClick={joinCloudRoom}
                      className="px-3 py-2 rounded-xl bg-[#00E676] text-black font-black text-xs border-2 border-black hover:brightness-110 transition"
                    >
                      JOIN
                    </button>
                  </div>
                  {roomCode && (
                    <button
                      type="button"
                      onClick={() =>
                        copyTextSafely(
                          `${window.location.origin}${window.location.pathname}?room=${roomCode}`,
                          `Room #${roomCode} invite link`
                        )
                      }
                      className="px-3 py-2 rounded-xl bg-[#FFE600] text-black font-black text-xs border-2 border-black flex items-center gap-1"
                    >
                      <Share2 className="w-3.5 h-3.5" /> INVITE
                    </button>
                  )}
                </div>
              </div>

              {/* Player Tickets Row */}
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                {roomPlayers.map((pl, idx) => (
                  <div
                    key={pl.id}
                    className="p-2.5 rounded-xl bg-black/60 border border-white/15 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg">{pl.avatar}</span>
                      {roomPlayers.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removePlayer(idx)}
                          className="text-zinc-500 hover:text-red-400 text-xs"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    <div className="text-xs font-black text-white truncate mt-1">{pl.name}</div>
                    <div className="text-[9px] font-mono text-[#FFE600]">{pl.seat}</div>
                  </div>
                ))}
                {roomPlayers.length < 8 && (
                  <button
                    type="button"
                    onClick={addLocalFriend}
                    className="p-2.5 rounded-xl border-2 border-dashed border-white/25 hover:border-[#FFE600] text-xs font-black text-zinc-300 hover:text-[#FFE600] flex flex-col items-center justify-center gap-1 transition"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>+ ADD SEAT</span>
                  </button>
                )}
              </div>
            </div>

            {isRoomHost ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {WINGS.map((w) => (
                  <div
                    key={w.id}
                    onClick={() => enterWing(w.id)}
                    style={{ boxShadow: '6px 6px 0px #000' }}
                    className={`group cursor-pointer rounded-3xl border-[3px] ${w.border} bg-[#150F26] hover:bg-[#1D1536] p-5 transition-all hover:-translate-y-1 flex flex-col justify-between relative overflow-hidden`}
                  >
                    <div className={`absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${w.accent}`} />
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="w-12 h-12 rounded-2xl bg-black/60 border-2 border-white/15 flex items-center justify-center text-2xl group-hover:scale-110 transition">
                          {w.icon}
                        </div>
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-black ${w.badgeColor}`}>
                          {w.telugu}
                        </span>
                      </div>
                      <h3 className="text-2xl font-black text-white tracking-tight group-hover:text-[#FFE600] transition">
                        {w.title}
                      </h3>
                      <div className="text-xs font-bold text-[#00F0FF] mt-0.5 mb-2">{w.tagline}</div>
                      <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mb-4">{w.desc}</p>
                    </div>
                    <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-zinc-400">
                        {roomPlayers.length} PLAYERS READY
                      </span>
                      <span className="px-3 py-1.5 rounded-xl bg-white/10 group-hover:bg-[#FFE600] group-hover:text-black text-xs font-black transition">
                        ENTER WING →
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border-2 border-[#00F0FF]/50 bg-[#161029] p-8 text-center">
                <h3 className="text-xl font-black text-[#00F0FF]">WAITING FOR THE HOST</h3>
                <p className="mt-2 text-sm text-zinc-300">
                  The host will choose a wing and everyone in the room will join automatically.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ==================== SCREEN 2: MEGA AUCTION SETUP ==================== */}
        {screen === 'auction_setup' && (
          <div
            style={{ boxShadow: '6px 6px 0px #000' }}
            className="max-w-3xl mx-auto rounded-3xl border-[3px] border-[#FFE600] bg-[#150F26] p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-4">
              <div>
                <span className="text-xs font-mono font-black text-[#FFE600]">
                  🔨 TFI DISTRIBUTION CHAMBER
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-white">
                  MEGA FILM AUCTION SETUP
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setScreen('lobby')}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-black flex items-center gap-1"
              >
                <ArrowLeft className="w-4 h-4" /> LOBBY
              </button>
            </div>

            {/* Genre Set Filter */}
            <div>
              <label className="block text-xs font-mono font-black text-[#00F0FF] mb-2">
                1. SELECT GENRE POOL
              </label>
              <div className="flex flex-wrap gap-2">
                {AUCTION_GENRES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setAuctionGenre(g.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-black border-2 border-black transition ${
                      auctionGenre === g.id ? 'bg-[#FFE600] text-black' : 'bg-white/10 text-zinc-200'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Purse & Min Films Quota */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-black text-[#00F0FF] mb-2">
                  2. STARTING STUDIO PURSE (BASE ₹0.5–2 CR)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[20, 25, 40].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setAuctionPurse(p)}
                      className={`py-2.5 rounded-xl text-xs font-black border-2 border-black ${
                        auctionPurse === p ? 'bg-[#00E676] text-black' : 'bg-white/10 text-white'
                      }`}
                    >
                      ₹{p} Cr
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-black text-[#00F0FF] mb-2">
                  3. MINIMUM FILMS QUOTA (ELIGIBILITY)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[3, 4, 5].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setAuctionMinFilms(m)}
                      className={`py-2.5 rounded-xl text-xs font-black border-2 border-black ${
                        auctionMinFilms === m ? 'bg-[#FF007F] text-white' : 'bg-white/10 text-white'
                      }`}
                    >
                      {m} Films
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Optional Auctioneer Controls Toggle */}
            <div className="p-4 rounded-2xl bg-black/50 border border-white/15 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-black text-white">
                  🎙️ Auctioneer / Manager Desk Controls
                </div>
                <div className="text-xs text-zinc-400">
                  Adds live controls to Mark Unsold & Skip immediately, Hammer Sold Now, or Pause Clock.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuctioneerEnabled(!auctioneerEnabled)}
                className={`px-4 py-2 rounded-xl text-xs font-black border-2 border-black shrink-0 ${
                  auctioneerEnabled ? 'bg-[#FFE600] text-black' : 'bg-white/10 text-zinc-400'
                }`}
              >
                {auctioneerEnabled ? 'ENABLED ✓' : 'OFF'}
              </button>
            </div>

            <button
              type="button"
              onClick={launchMegaAuction}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#FFE600] to-[#FF6B00] text-black font-black text-lg border-[3px] border-black hover:brightness-110 transition"
            >
              🔨 ENTER LIVE AUCTION HALL ({30 + liveDbFilms.length} FILMS IN VAULT)
            </button>
          </div>
        )}

        {/* ==================== SCREEN 3: LIVE MEGA AUCTION ==================== */}
        {screen === 'auction_live' && currentLot && (
          <div className="space-y-4">
            {/* Top Auction HUD + Coming Up Next Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              {/* Lot Counter & Gavel Clock */}
              <div className="lg:col-span-5 bg-[#150F26] border-2 border-black rounded-2xl p-3.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setScreen('lobby')}
                  className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-black"
                >
                  ← EXIT
                </button>
                <div className="text-center">
                  <div className="text-[10px] font-mono text-[#00F0FF] font-black">
                    LOT {lotIndex + 1} OF {auctionLots.length}
                  </div>
                  <div className="text-xs font-bold text-zinc-300">{currentLot.setLabel}</div>
                </div>
                <div
                  className={`px-3.5 py-1.5 rounded-xl font-mono font-black text-base border-2 border-black ${
                    gavelTimer <= 4 ? 'bg-[#FF007F] text-white animate-pulse' : 'bg-[#FFE600] text-black'
                  }`}
                >
                  ⏱️ {gavelTimer}s
                </div>
              </div>

              {/* COMING UP NEXT & ON DECK PREVIEW STRIP */}
              <div className="lg:col-span-7 bg-[#150F26] border-2 border-[#00F0FF]/50 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {nextLot ? (
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#00F0FF] text-black font-mono text-[10px] font-black">
                        COMING UP NEXT (#{lotIndex + 2})
                      </span>
                      <span className="text-[11px] font-mono text-[#FFE600] font-bold">
                        Base ₹{nextLot.basePrice} Cr • {nextLot.year}
                      </span>
                    </div>
                    <div className="text-sm sm:text-base font-black text-white truncate mt-1">
                      {nextLot.title}{' '}
                      <span className="text-xs font-normal text-zinc-400">
                        ({nextLot.director})
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-300 truncate">
                      Cast: {nextLot.stars}
                    </div>
                  </div>
                ) : (
                  <div className="text-xs font-mono font-black text-[#FFE600]">
                    🏁 FINAL LOT OF THE AUCTION — AI JURY EVALUATION NEXT!
                  </div>
                )}

                {onDeckLots.length > 0 && (
                  <div className="sm:border-l border-white/15 sm:pl-3 shrink-0">
                    <div className="text-[9px] font-mono text-zinc-400 uppercase font-black">
                      ON DECK
                    </div>
                    {onDeckLots.map((od, i) => (
                      <div key={od.id} className="text-[11px] text-zinc-300 truncate max-w-[180px]">
                        #{lotIndex + 3 + i} {od.title} (₹{od.basePrice}Cr)
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Main Lot Stage: Theatrical Poster + Full Cast & Bidding Console */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left: Theatrical Film Poster */}
              <div className="lg:col-span-4 flex flex-col justify-center">
                <FilmTheatricalPoster lot={currentLot} revealed={false} />
              </div>

              {/* Right: Complete Cast & Crew Billing + Bidding Controls */}
              <div
                style={{ boxShadow: '6px 6px 0px #000' }}
                className="lg:col-span-8 rounded-3xl border-[3px] border-black bg-[#150F26] p-5 sm:p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-lg bg-[#FF007F] text-white font-mono text-xs font-black">
                      BASE PRICE: ₹{currentLot.basePrice.toFixed(1)} CR
                    </span>
                    <span className="text-xs font-mono text-zinc-400">
                      IMDb Rating Hidden Until Jury Evaluation 🔒
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight">
                    {currentLot.title}{' '}
                    <span className="text-[#FFE600] text-xl">({currentLot.year})</span>
                  </h2>

                  <p className="text-xs sm:text-sm text-[#00F0FF] font-semibold">
                    “{currentLot.buzz}”
                  </p>

                  {/* Complete Cast & Crew Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    <div className="p-3 rounded-xl bg-black/50 border border-white/10">
                      <div className="text-[10px] font-mono text-zinc-400 uppercase">
                        DIRECTOR & MUSIC
                      </div>
                      <div className="text-xs sm:text-sm font-black text-white mt-0.5">
                        🎬 {currentLot.director}
                      </div>
                      <div className="text-xs text-[#FFE600] mt-0.5">
                        🎵 {currentLot.music || 'TFI Score'}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-black/50 border border-white/10">
                      <div className="text-[10px] font-mono text-zinc-400 uppercase">
                        COMPLETE STAR CAST
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(currentLot.fullCast || currentLot.stars.split(' • ')).map((actor, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded bg-white/10 text-[11px] font-bold text-white"
                          >
                            {actor}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Current Highest Bid Banner */}
                <div className="p-4 rounded-2xl bg-black/70 border-2 border-[#FFE600] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-mono text-zinc-400 uppercase">
                      CURRENT HIGHEST BID
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-[#FFE600]">
                      ₹{currentBid.toFixed(1)} Cr
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-mono text-zinc-400 uppercase">
                      HOLDING PADDLE
                    </div>
                    <div className="text-sm sm:text-base font-black text-[#00E676]">
                      {highestBidderIdx !== null
                        ? `${studios[highestBidderIdx]?.avatar} ${studios[highestBidderIdx]?.name}`
                        : 'NO BIDS YET — OPEN AT BASE!'}
                    </div>
                  </div>
                </div>

                {/* Studio Bidding Paddles (Own-Device Highlighted in Cloud Mode) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {studios.map((st, idx) => {
                    const isLeading = highestBidderIdx === idx;
                    const isMyDeviceSeat = cloudSynced && user?.uid && st.id === user.uid;
                    const canControlPaddle = !cloudSynced || isMyDeviceSeat;
                    const nextAmt =
                      highestBidderIdx === null
                        ? currentLot.basePrice
                        : Number((currentBid + 0.5).toFixed(1));
                    return (
                      <div
                        key={st.id}
                        className={`p-3 rounded-2xl border-2 flex items-center justify-between gap-2 ${
                          isLeading
                            ? 'bg-[#00E676]/15 border-[#00E676]'
                            : isMyDeviceSeat
                            ? 'bg-[#00F0FF]/10 border-[#00F0FF]'
                            : 'bg-black/50 border-white/15'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white truncate flex items-center gap-1.5">
                            <span>{st.avatar} {st.name}</span>
                            {isMyDeviceSeat && (
                              <span className="px-1.5 py-0.5 rounded bg-[#00F0FF] text-black text-[9px] font-mono">
                                YOU
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-[#FFE600]">
                            Purse: ₹{st.purse.toFixed(1)}Cr • Slate: {st.films.length}/{auctionMinFilms}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={isLeading || !canControlPaddle}
                            onClick={() => placeAuctionBid(idx, 0.5)}
                            className="px-2.5 py-2 rounded-xl bg-[#FFE600] disabled:opacity-40 text-black font-black text-xs border border-black"
                          >
                            {highestBidderIdx === null
                              ? `₹${nextAmt.toFixed(1)}Cr`
                              : '+0.5'}
                          </button>
                          {highestBidderIdx !== null && !isLeading && canControlPaddle && (
                            <button
                              type="button"
                              onClick={() => placeAuctionBid(idx, 1.5)}
                              className="px-2.5 py-2 rounded-xl bg-[#FF007F] text-white font-black text-xs border border-black"
                            >
                              +1.5
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Optional Auctioneer / Manager Controls */}
                {auctioneerEnabled && (
                  <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-black text-[#00F0FF]">
                      🎙️ AUCTIONEER DESK:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setAuctionPaused(!auctionPaused)}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-black flex items-center gap-1"
                      >
                        {auctionPaused ? <PlayCircle className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                        {auctionPaused ? 'RESUME' : 'PAUSE'}
                      </button>
                      <button
                        type="button"
                        disabled={highestBidderIdx === null}
                        onClick={() => advanceAuctionLot(true)}
                        className="px-3 py-1.5 rounded-xl bg-[#00E676] disabled:opacity-40 text-black text-xs font-black"
                      >
                        🔨 HAMMER SOLD NOW
                      </button>
                      <button
                        type="button"
                        onClick={() => advanceAuctionLot(false)}
                        className="px-3 py-1.5 rounded-xl bg-[#FF007F] text-white text-xs font-black flex items-center gap-1"
                      >
                        <SkipForward className="w-3.5 h-3.5" /> MARK UNSOLD & NEXT
                      </button>
                    </div>
                  </div>
                )}

                {/* Live Auction Ticker Log */}
                <div className="bg-black/60 rounded-xl p-2.5 border border-white/10 max-h-24 overflow-y-auto space-y-1">
                  {auctionLogs.map((log, i) => (
                    <div key={i} className="text-[11px] font-mono text-zinc-300">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== SCREEN 4: AUCTION AI EVALUATION ==================== */}
        {screen === 'auction_eval' && (
          <div className="space-y-6">
            <div
              style={{ boxShadow: '6px 6px 0px #000' }}
              className="rounded-3xl border-[3px] border-[#FFE600] bg-[#150F26] p-6 text-center"
            >
              <div className="inline-block px-3 py-1 rounded-full bg-[#FFE600] text-black font-mono text-xs font-black mb-2">
                🏆 AI BOX-OFFICE & CRITICAL JURY VERDICT
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-white">
                GRAND SLATE EVALUATION
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300 mt-1">
                Hidden IMDb ratings revealed! Studios evaluated on IMDb prestige, bargain ROI steals & genre synergy.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {studios
                .map((st) => ({ studio: st, evalData: evaluateAuctionSlate(st, auctionMinFilms) }))
                .sort((a, b) => b.evalData.totalScore - a.evalData.totalScore)
                .map(({ studio, evalData }, rankIdx) => (
                  <div
                    key={studio.id}
                    style={{ boxShadow: '6px 6px 0px #000' }}
                    className={`rounded-3xl border-[3px] p-5 space-y-4 ${
                      rankIdx === 0 && evalData.eligible
                        ? 'border-[#FFE600] bg-[#1D1536]'
                        : 'border-black bg-[#150F26]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl font-black text-[#FFE600]">#{rankIdx + 1}</span>
                        <span className="text-2xl">{studio.avatar}</span>
                        <div>
                          <div className="text-lg font-black text-white">{studio.name}</div>
                          <div className="text-xs font-mono text-[#00F0FF]">{evalData.verdict}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-black text-[#FFE600]">
                          {evalData.totalScore} <span className="text-xs">PTS</span>
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400">
                          Purse Left: ₹{studio.purse.toFixed(1)} Cr
                        </div>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-zinc-200 bg-black/40 p-3 rounded-xl border border-white/10">
                      {evalData.critique}
                    </p>

                    <div className="space-y-1.5">
                      <div className="text-[10px] font-mono text-zinc-400 uppercase">
                        ACQUIRED FILMS ({studio.films.length}/{auctionMinFilms} MIN)
                      </div>
                      {studio.films.map((f) => (
                        <div
                          key={f.id}
                          className="flex items-center justify-between text-xs bg-black/50 px-3 py-2 rounded-lg border border-white/10"
                        >
                          <span className="font-bold text-white truncate">
                            {f.title} ({f.year})
                          </span>
                          <span className="font-mono text-[#FFE600] shrink-0 ml-2">
                            ⭐ {f.imdb} • Paid ₹{f.paidPrice}Cr
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={launchMegaAuction}
                className="px-6 py-3 rounded-2xl bg-[#FFE600] text-black font-black text-sm border-2 border-black"
              >
                🔁 NEW AUCTION
              </button>
              <button
                type="button"
                onClick={() => setScreen('lobby')}
                className="px-6 py-3 rounded-2xl bg-white/10 text-white font-black text-sm border-2 border-black"
              >
                🏛️ BACK TO LOBBY
              </button>
            </div>
          </div>
        )}

        {/* ==================== SCREEN 5: CREATE YOUR OWN COMBINATION ==================== */}
        {screen === 'dream_combo' && (
          <div className="max-w-3xl mx-auto space-y-5">
            {!dreamResultsReady ? (
              <div
                style={{ boxShadow: '6px 6px 0px #000' }}
                className="rounded-3xl border-[3px] border-[#00F0FF] bg-[#150F26] p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <div>
                    <span className="text-xs font-mono font-black text-[#00F0FF]">
                      ✨ FREE-TEXT 6-CRAFT DREAM SLATE {cloudSynced ? '• LIVE CLOUD SYNC' : ''}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-white">
                      {cloudSynced
                        ? `${playerName}’S DREAM COMBINATION`
                        : `${roomPlayers[dreamPlayerIdx]?.avatar} ${roomPlayers[dreamPlayerIdx]?.name}’S COMBINATION`}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScreen('lobby')}
                    className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-black"
                  >
                    ← LOBBY
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: 'actor', label: '1. Main Lead Actor', ph: 'e.g. Mahesh Babu, Prabhas, Nani' },
                    { key: 'actress', label: '2. Lead Actress', ph: 'e.g. Sai Pallavi, Anushka, Mrunal' },
                    { key: 'director', label: '3. Director', ph: 'e.g. Puri Jagannadh, Rajamouli, Sukumar' },
                    { key: 'music', label: '4. Music Director', ph: 'e.g. Thaman S, DSP, Ilaiyaraaja' },
                    { key: 'dop', label: '5. Cinematographer (DOP)', ph: 'e.g. K.K. Senthil Kumar, PC Sreeram' },
                    { key: 'banner', label: '6. Production House', ph: 'e.g. Mythri Movie Makers, Geetha Arts' }
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs font-mono font-black text-[#FFE600] mb-1">
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={dreamForm[field.key]}
                        onChange={(e) =>
                          setDreamForm((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        placeholder={field.ph}
                        className="w-full bg-black border-2 border-white/20 focus:border-[#00F0FF] rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={dreamEvaluating}
                  onClick={async () => {
                    if (!dreamForm.actor.trim() || !dreamForm.director.trim()) {
                      notify('Enter at least a Lead Actor and Director!', 'error');
                      return;
                    }
                    setDreamEvaluating(true);
                    const myPlayerObj = cloudSynced
                      ? roomPlayers.find((p) => p.id === user?.uid) || {
                          id: user?.uid || 'me',
                          name: playerName,
                          avatar: '🎬'
                        }
                      : roomPlayers[dreamPlayerIdx];

                    const evaluation = await evaluateDreamComboWithAI(
                      dreamForm,
                      evaluateDreamCombination
                    );
                    const updated = {
                      ...dreamSubmissions,
                      [myPlayerObj.id]: {
                        player: myPlayerObj,
                        inputs: { ...dreamForm },
                        evaluation
                      }
                    };
                    setDreamSubmissions(updated);
                    setDreamEvaluating(false);
                    sfx.playSuccess();

                    if (cloudSynced && db && user && roomCode) {
                      try {
                        const allDone = Object.keys(updated).length >= roomPlayers.length;
                        const roomDocRef = doc(
                          db,
                          'artifacts',
                          appId,
                          'public',
                          'data',
                          'tfi_rooms',
                          roomCode
                        );
                        await updateDoc(roomDocRef, {
                          status: 'dream_combo',
                          'dreamComboState.submissionsByUid': updated,
                          'dreamComboState.resultsReady': allDone
                        });
                        if (allDone) {
                          sfx.playFanfare();
                          setDreamResultsReady(true);
                        } else {
                          notify(
                            `Submitted! Waiting for ${
                              roomPlayers.length - Object.keys(updated).length
                            } more friend(s)...`,
                            'info'
                          );
                        }
                        return;
                      } catch (e) {}
                    }

                    if (dreamPlayerIdx + 1 < roomPlayers.length) {
                      setDreamPlayerIdx(dreamPlayerIdx + 1);
                      setDreamForm({ actor: '', actress: '', director: '', music: '', dop: '', banner: '' });
                      notify(`Locked! Next up: ${roomPlayers[dreamPlayerIdx + 1].name}`, 'success');
                    } else {
                      sfx.playFanfare();
                      setDreamResultsReady(true);
                    }
                  }}
                  className="w-full py-4 rounded-2xl bg-[#00F0FF] disabled:opacity-60 text-black font-black text-base border-[3px] border-black hover:brightness-110 transition"
                >
                  {dreamEvaluating
                    ? '🤖 GEMINI TRADE ANALYST CALCULATING NIZAM & OVERSEAS PROJECTIONS...'
                    : !cloudSynced && dreamPlayerIdx + 1 < roomPlayers.length
                    ? `LOCK SLATE & PASS TO ${roomPlayers[dreamPlayerIdx + 1]?.name.toUpperCase()} →`
                    : '🤖 SUBMIT TO AI BOX-OFFICE & CRAFT JURY'}
                </button>

                {cloudSynced && Object.keys(dreamSubmissions).length > 0 && !dreamResultsReady && (
                  <div className="p-3 rounded-xl bg-black/60 border border-[#FFE600]/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[#FFE600]">
                      ✅ Submitted: {Object.keys(dreamSubmissions).length} / {roomPlayers.length} Studios
                    </span>
                    <button
                      type="button"
                      onClick={() => setDreamResultsReady(true)}
                      className="px-3 py-1 rounded-lg bg-[#FFE600] text-black font-black"
                    >
                      REVEAL JURY RESULTS NOW
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                <div
                  style={{ boxShadow: '6px 6px 0px #000' }}
                  className="rounded-3xl border-[3px] border-[#FFE600] bg-[#150F26] p-6 text-center"
                >
                  <h2 className="text-3xl sm:text-4xl font-black text-white">
                    🤖 AI GREENLIGHT & BOX-OFFICE RANKINGS
                  </h2>
                </div>

                {Object.values(dreamSubmissions)
                  .sort((a, b) => b.evaluation.score - a.evaluation.score)
                  .map((sub, idx) => (
                    <div
                      key={sub.player.id}
                      style={{ boxShadow: '6px 6px 0px #000' }}
                      className="rounded-3xl border-[3px] border-black bg-[#150F26] p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="text-xl font-black text-white">
                          #{idx + 1} {sub.player.avatar} {sub.player.name}
                        </div>
                        <div className="text-xl font-black text-[#FFE600]">
                          {sub.evaluation.score}/1000 PTS
                        </div>
                      </div>
                      <div className="text-xs font-mono text-[#00E676] font-black">
                        {sub.evaluation.titleSuggestion ? `🎬 "${sub.evaluation.titleSuggestion}" • ` : ''}
                        {sub.evaluation.verdict} • Est. Day 1: ₹{sub.evaluation.day1Cr} Cr • Worldwide: ₹
                        {sub.evaluation.closingCr} Cr
                      </div>
                      <div className="text-xs text-zinc-300 bg-black/50 p-3 rounded-xl">
                        <strong>Lineup:</strong> {sub.inputs.actor} • {sub.inputs.actress || 'TBA'} • Dir:{' '}
                        {sub.inputs.director} • Music: {sub.inputs.music || 'TBA'} • DOP:{' '}
                        {sub.inputs.dop || 'TBA'} • {sub.inputs.banner || 'Studio'}
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-200">{sub.evaluation.critique}</p>
                    </div>
                  ))}

                <button
                  type="button"
                  onClick={() => setScreen('lobby')}
                  className="w-full py-3.5 rounded-2xl bg-[#FFE600] text-black font-black text-sm border-2 border-black"
                >
                  🏛️ BACK TO STUDIO LOBBY
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==================== SCREEN 6: 15Q TASTE SYNC ==================== */}
        {screen === 'taste_sync' && (
          <div className="max-w-3xl mx-auto">
            {!tsCompleted ? (
              <div
                style={{ boxShadow: '6px 6px 0px #000' }}
                className="rounded-3xl border-[3px] border-[#FF007F] bg-[#150F26] p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-white/15 pb-3">
                  <div>
                    <span className="text-xs font-mono font-black text-[#FF007F]">
                      💞 QUESTION {tsIndex + 1} OF {TASTE_SYNC_QUESTIONS.length}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-white">
                      {roomPlayers[tsActivePlayer]?.avatar} {roomPlayers[tsActivePlayer]?.name}’S TURN
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScreen('lobby')}
                    className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-black"
                  >
                    ← LOBBY
                  </button>
                </div>

                {(() => {
                  const curQ = TASTE_SYNC_QUESTIONS[tsIndex];
                  const recordTsChoice = (val) => {
                    const pid = roomPlayers[tsActivePlayer].id;
                    setTsAnswers((prev) => ({
                      ...prev,
                      [pid]: { ...(prev[pid] || {}), [curQ.id]: val }
                    }));
                    setTsTextInput('');
                    sfx.playSuccess();
                    if (tsActivePlayer + 1 < roomPlayers.length) {
                      setTsActivePlayer(tsActivePlayer + 1);
                    } else if (tsIndex + 1 < TASTE_SYNC_QUESTIONS.length) {
                      setTsActivePlayer(0);
                      setTsIndex(tsIndex + 1);
                    } else {
                      sfx.playFanfare();
                      setTsCompleted(true);
                    }
                  };

                  return (
                    <div className="space-y-4">
                      <p className="text-base sm:text-lg font-black text-white">{curQ.prompt}</p>
                      {curQ.type === 'word_assoc' ? (
                        <div className="space-y-3">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={tsTextInput}
                              onChange={(e) => setTsTextInput(e.target.value)}
                              placeholder={`Type any ${curQ.star} movie...`}
                              className="flex-1 bg-black border-2 border-white/20 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                tsTextInput.trim() && recordTsChoice(tsTextInput.trim())
                              }
                              className="px-4 py-2.5 rounded-xl bg-[#FFE600] text-black font-black text-xs border-2 border-black"
                            >
                              LOCK
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {curQ.chips.map((chip) => (
                              <button
                                key={chip}
                                type="button"
                                onClick={() => recordTsChoice(chip)}
                                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-[#FF007F] text-xs font-bold transition"
                              >
                                🎬 {chip}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-2.5">
                          {curQ.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => recordTsChoice(opt)}
                              className="p-3.5 rounded-xl bg-black/50 hover:bg-[#FF007F]/30 border border-white/15 text-left text-xs sm:text-sm font-bold text-white transition"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div
                style={{ boxShadow: '6px 6px 0px #000' }}
                className="rounded-3xl border-[3px] border-[#FFE600] bg-[#150F26] p-6 sm:p-8 space-y-6"
              >
                <div className="text-center">
                  <div className="inline-block px-3 py-1 rounded-full bg-[#FF007F] text-white font-mono text-xs font-black mb-2">
                    🏆 GRAND NANDI TASTE COMPATIBILITY MATRIX
                  </div>
                  <h2 className="text-3xl font-black text-white">ROOM CINEMA BLEND RESULTS</h2>
                </div>

                <div className="space-y-3">
                  {roomPlayers.map((p1, i) =>
                    roomPlayers.slice(i + 1).map((p2) => {
                      const a1 = tsAnswers[p1.id] || {};
                      const a2 = tsAnswers[p2.id] || {};
                      let matches = 0;
                      TASTE_SYNC_QUESTIONS.forEach((q) => {
                        if (
                          a1[q.id] &&
                          a2[q.id] &&
                          a1[q.id].toLowerCase() === a2[q.id].toLowerCase()
                        ) {
                          matches++;
                        }
                      });
                      const pct = Math.min(99, Math.round(45 + (matches / TASTE_SYNC_QUESTIONS.length) * 55));
                      return (
                        <div
                          key={`${p1.id}_${p2.id}`}
                          className="p-4 rounded-2xl bg-black/60 border border-white/15 flex items-center justify-between"
                        >
                          <div className="text-sm font-black text-white">
                            {p1.avatar} {p1.name} × {p2.avatar} {p2.name}
                          </div>
                          <div className="text-xl font-black text-[#FFE600]">{pct}% SYNC</div>
                        </div>
                      );
                    })
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setScreen('lobby')}
                  className="w-full py-3.5 rounded-2xl bg-[#FFE600] text-black font-black text-sm border-2 border-black"
                >
                  🏛️ BACK TO STUDIO LOBBY
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==================== SCREEN 7: INTERACTIVE WING GAMEPLAY ==================== */}
        {screen === 'play' && sessionQs[qIdx] && (
          <div className="max-w-3xl mx-auto">
            {(() => {
              const q = sessionQs[qIdx];
              return (
                <div
                  style={{ boxShadow: '6px 6px 0px #000' }}
                  className="rounded-3xl border-[3px] border-black bg-[#150F26] p-5 sm:p-7 space-y-5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
                    <button
                      type="button"
                      onClick={() => setScreen('lobby')}
                      className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-black"
                    >
                      ← LOBBY
                    </button>
                    <span className="text-xs font-mono font-black text-[#FFE600]">
                      SCENE {qIdx + 1}/{sessionQs.length} • ₹{sessionScore} CR
                    </span>
                  </div>

                  <div className="text-xs font-mono text-[#00F0FF] font-black">🎞️ {q.film}</div>
                  <h2 className="text-lg sm:text-xl font-black text-white leading-snug">{q.prompt}</h2>

                  {/* Stem Mixer Mechanic */}
                  {q.type === 'stem_mixer' && (
                    <div className="p-4 rounded-2xl bg-black/60 border border-purple-400/40 space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {['lead', 'bass', 'pulse'].map((track) => (
                          <button
                            key={track}
                            type="button"
                            onClick={() =>
                              setStemTracks((prev) => ({ ...prev, [track]: !prev[track] }))
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-black uppercase ${
                              stemTracks[track]
                                ? 'bg-purple-500 text-white'
                                : 'bg-white/10 text-zinc-400'
                            }`}
                          >
                            {stemTracks[track] ? '🔊' : '🔇'} {track}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => sfx.playStemMix(q.stems, stemTracks)}
                          className="px-4 py-1.5 rounded-xl bg-[#FFE600] text-black font-black text-xs"
                        >
                          ▶ PLAY STEM MIX
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Lyric Scramble Mechanic */}
                  {q.type === 'lyric_scramble' && (
                    <div className="space-y-3">
                      <div className="p-3 rounded-xl bg-black/60 border-2 border-dashed border-purple-400 min-h-[56px] flex flex-wrap gap-2">
                        {scramblePicked.map((tokIdx, pos) => (
                          <button
                            key={pos}
                            type="button"
                            disabled={answered}
                            onClick={() =>
                              setScramblePicked((prev) => prev.filter((_, i) => i !== pos))
                            }
                            className="px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-bold"
                          >
                            {pos + 1}. {q.tokens[tokIdx]}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {q.tokens.map((tok, i) => (
                          <button
                            key={i}
                            type="button"
                            disabled={answered || scramblePicked.includes(i)}
                            onClick={() => setScramblePicked((prev) => [...prev, i])}
                            className="px-3 py-2 rounded-xl bg-white/10 disabled:opacity-30 text-xs font-bold"
                          >
                            🎵 {tok}
                          </button>
                        ))}
                      </div>
                      {!answered && scramblePicked.length === q.tokens.length && (
                        <button
                          type="button"
                          onClick={() => {
                            const built = scramblePicked.map((i) => q.tokens[i]);
                            evaluateWingAnswer(
                              JSON.stringify(built) === JSON.stringify(q.answerOrder),
                              45
                            );
                          }}
                          className="px-5 py-2.5 rounded-xl bg-[#00E676] text-black font-black text-xs"
                        >
                          LOCK LYRIC SYNC ✓
                        </button>
                      )}
                    </div>
                  )}

                  {/* Future Director Shot Lab Mechanic */}
                  {q.type === 'director_shot_lab' && (
                    <div className="space-y-3">
                      <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs font-mono text-emerald-300">
                        {q.sceneBrief}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {[
                          {
                            k: 'lens',
                            opts: ['24mm Wide Low-Angle', '50mm Standard Prime', '85mm Telephoto']
                          },
                          {
                            k: 'lighting',
                            opts: ['High-Key Flat', 'Chiaroscuro Low-Key', 'Backlit Golden']
                          },
                          {
                            k: 'move',
                            opts: ['Static Master', 'Dolly Zoom (Vertigo)', 'Slow Crane Rise']
                          }
                        ].map((group) => (
                          <div key={group.k} className="space-y-1">
                            <div className="text-[10px] font-mono uppercase text-zinc-400">
                              {group.k}
                            </div>
                            {group.opts.map((o) => (
                              <button
                                key={o}
                                type="button"
                                disabled={answered}
                                onClick={() =>
                                  setDirectorLab((prev) => ({ ...prev, [group.k]: o }))
                                }
                                className={`w-full p-2 rounded-lg text-left text-xs font-bold border ${
                                  directorLab[group.k] === o
                                    ? 'bg-[#00E676] text-black border-black'
                                    : 'bg-black/50 text-zinc-300 border-white/10'
                                }`}
                              >
                                {o}
                              </button>
                            ))}
                          </div>
                        ))}
                      </div>
                      {!answered && (
                        <button
                          type="button"
                          onClick={() => {
                            let m = 0;
                            if (directorLab.lens === q.ideal.lens) m++;
                            if (directorLab.lighting === q.ideal.lighting) m++;
                            if (directorLab.move === q.ideal.move) m++;
                            evaluateWingAnswer(m >= 2, m === 3 ? 60 : 40);
                          }}
                          className="px-5 py-2.5 rounded-xl bg-[#00E676] text-black font-black text-xs"
                        >
                          🎬 CALL ACTION & EVALUATE
                        </button>
                      )}
                    </div>
                  )}

                  {/* 180-Degree Continuity Fixer */}
                  {q.type === 'director_continuity' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {q.panels.map((p) => (
                          <div
                            key={p.id}
                            className={`p-3 rounded-xl border ${
                              fixedPanel === p.id
                                ? 'bg-emerald-500/20 border-emerald-400'
                                : 'bg-black/50 border-white/15'
                            }`}
                          >
                            <div className="text-[10px] font-mono text-[#FFE600]">{p.shot}</div>
                            <p className="text-xs text-zinc-200 my-2">{p.desc}</p>
                            {!answered && (
                              <button
                                type="button"
                                onClick={() => setFixedPanel(p.id)}
                                className="w-full py-1.5 rounded-lg bg-white/10 hover:bg-[#00E676] hover:text-black text-xs font-black"
                              >
                                {fixedPanel === p.id ? '✓ AXIS FLIPPED' : '🔄 FLIP CAMERA AXIS'}
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                      {!answered && fixedPanel !== null && (
                        <button
                          type="button"
                          onClick={() => {
                            const broken = q.panels.find((p) => p.broken);
                            evaluateWingAnswer(broken && fixedPanel === broken.id, 50);
                          }}
                          className="px-5 py-2.5 rounded-xl bg-[#00E676] text-black font-black text-xs"
                        >
                          APPROVE CONTINUITY ✓
                        </button>
                      )}
                    </div>
                  )}

                  {/* Standard & Edit Options */}
                  {Array.isArray(q.options) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt, idx) => {
                        const label = typeof opt === 'string' ? opt : opt.name;
                        const sub = typeof opt === 'object' ? opt.desc : null;
                        let style = 'bg-black/50 border-white/15 hover:border-[#FFE600]';
                        if (answered) {
                          if (idx === q.correct) style = 'bg-emerald-500/25 border-emerald-400';
                          else if (idx === selectedOpt) style = 'bg-red-500/25 border-red-400';
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={answered}
                            onClick={() => {
                              setSelectedOpt(idx);
                              evaluateWingAnswer(idx === q.correct, 40);
                            }}
                            className={`p-3.5 rounded-xl border text-left transition ${style}`}
                          >
                            <div className="text-xs sm:text-sm font-black text-white">{label}</div>
                            {sub && <div className="text-xs text-zinc-300 mt-1">{sub}</div>}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {answered && (
                    <div className="pt-4 border-t border-white/15 space-y-3">
                      <div
                        className={`p-3.5 rounded-xl border ${
                          lastWasCorrect
                            ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                            : 'bg-red-500/15 border-red-400 text-red-200'
                        }`}
                      >
                        <div className="font-black text-sm mb-1">
                          {lastWasCorrect
                            ? `🎬 CUT! OK! (+₹${lastEarned} Cr)`
                            : '❌ RESHOOT NEEDED!'}
                        </div>
                        <p className="text-xs text-zinc-200">{q.explanation}</p>
                      </div>
                      <button
                        type="button"
                        onClick={nextWingQuestion}
                        className="w-full py-3 rounded-xl bg-[#FFE600] text-black font-black text-sm border-2 border-black"
                      >
                        {qIdx + 1 < sessionQs.length ? 'NEXT SCENE →' : 'FINISH WING ✓'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t-2 border-black bg-[#120D22] px-4 py-4 mt-8 text-xs text-zinc-400">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <strong className="text-[#FFE600]">TFI STUDIO // CUT! OK!</strong> • © 2026 VISHU STUDIOS
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setScreen('lobby')} className="hover:text-white">
              Studio Lobby
            </button>
            {isRoomHost && (
              <>
                <button
                  type="button"
                  onClick={() => enterWing('auction')}
                  className="hover:text-white"
                >
                  Mega Auction
                </button>
                <button
                  type="button"
                  onClick={() => enterWing('dream_combo')}
                  className="hover:text-white"
                >
                  Dream Combo
                </button>
              </>
            )}
            <button type="button" onClick={() => sfx.playWhistle()} className="hover:text-[#FFE600]">
              📣 Theatre Whistle
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}