/* ============================================================
   EVOLA — WEATHER SOUNDTRACK
   Шесть маленьких песен и живые звуки погоды.
   Всё синтезируется прямо в браузере через Web Audio API:
   никаких внешних mp3, всё работает без лишних загрузок.
   ============================================================ */

(() => {

  'use strict';

  const AudioCtor = window.AudioContext || window.webkitAudioContext;

  if (!AudioCtor) return;

  const MASTER_LEVEL = 0.9;

  /* ========================================================
     НОТЫ
     ======================================================== */

  const SEMITONES = {
    C: 0, 'C#': 1, Db: 1,
    D: 2, 'D#': 3, Eb: 3,
    E: 4, F: 5, 'F#': 6, Gb: 6,
    G: 7, 'G#': 8, Ab: 8,
    A: 9, 'A#': 10, Bb: 10, B: 11
  };

  function noteHz(name) {

    const m = /^([A-G][#b]?)(-?\d)$/.exec(String(name));

    if (!m) return 440;

    const midi =
      (Number(m[2]) + 1) * 12 + SEMITONES[m[1]];

    return 440 * Math.pow(2, (midi - 69) / 12);

  }

  // Мелодия задаётся в долях (1 = четверть), шаг сетки = 1/16.
  function melodyToMap(events) {

    const map = new Map();
    let step = 0;

    for (const [note, beats] of events) {

      const len = Math.max(1, Math.round(beats * 4));

      if (note) {

        if (!map.has(step)) map.set(step, []);

        map.get(step).push({ note, len });

      }

      step += len;

    }

    return map;

  }

  /* ========================================================
     ПЕСНИ ПОГОДЫ
     ======================================================== */

  const THEMES = {

    /* ☀ ЯСНО — тёплый утренний вальс-перебор */
    clear: {

      key: 'clear',
      title: 'Солнечная поляна',
      ambienceName: 'Ветерок и птицы',
      bpm: 94,
      barBeats: 4,

      chords: [
        { bass: 'C2', pad: ['C4', 'E4', 'G4'], arp: ['C5', 'E5', 'G5', 'C6'] },
        { bass: 'G2', pad: ['B3', 'D4', 'G4'], arp: ['B4', 'D5', 'G5', 'B5'] },
        { bass: 'A2', pad: ['A3', 'C4', 'E4'], arp: ['A4', 'C5', 'E5', 'A5'] },
        { bass: 'F2', pad: ['F3', 'A3', 'C4'], arp: ['F4', 'A4', 'C5', 'F5'] },
        { bass: 'C2', pad: ['C4', 'E4', 'G4'], arp: ['C5', 'E5', 'G5', 'C6'] },
        { bass: 'G2', pad: ['B3', 'D4', 'G4'], arp: ['B4', 'D5', 'G5', 'B5'] },
        { bass: 'F2', pad: ['F3', 'A3', 'C4'], arp: ['F4', 'A4', 'C5', 'F5'] },
        { bass: 'G2', pad: ['B3', 'D4', 'G4'], arp: ['B4', 'D5', 'G5', 'B5'] }
      ],

      melody: [
        ['E5', 1], ['G5', 1], ['C6', 1.5], ['B5', .5],
        ['D6', 1], ['B5', 1], ['G5', 2],
        ['C6', 1], ['A5', 1], ['E5', 1.5], ['G5', .5],
        ['F5', 1], ['A5', 1], ['C6', 2],
        ['E6', 1], ['D6', .5], ['C6', .5], ['G5', 1], ['E5', 1],
        ['D6', 1], ['E6', .5], ['D6', .5], ['B5', 1], ['G5', 1],
        ['A5', 1], ['C6', 1], ['A5', 1], ['F5', 1],
        ['G5', 1.5], ['A5', .5], ['B5', 1], ['D6', 1]
      ],

      lead: { inst: 'pluck', gain: .135, cutoff: 3600, ring: 2.0 },
      arp: {
        inst: 'pluck', gain: .042, cutoff: 4200, ring: 1.6,
        pattern: [0, null, 1, 2, null, 1, null, 3, 0, null, 1, 2, null, 3, 2, 1]
      },
      pad: { gain: .052, cutoff: 1400, attack: 1.0, release: 1.5, type: 'triangle' },
      bass: { gain: .105, offsets: [0, 8], gate: 7, cutoff: 480 },
      sparkles: null,
      ambience: 'clear'

    },

    /* ☂ ДОЖДИК — уютный неспешный lo-fi для дождливого вечера */
    rain: {

      key: 'rain',
      title: 'Дождь за окном',
      ambienceName: 'Шум дождя и далёкий гром',
      bpm: 72,
      barBeats: 4,

      chords: [
        { bass: 'A2', pad: ['A3', 'C4', 'E4'], arp: ['A4', 'C5', 'E5', 'A5'] },
        { bass: 'F2', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'A4', 'C5', 'F5'] },
        { bass: 'C2', pad: ['C4', 'E4', 'G4'], arp: ['C5', 'E5', 'G5', 'C6'] },
        { bass: 'G2', pad: ['G3', 'B3', 'D4'], arp: ['G4', 'B4', 'D5', 'G5'] },
        { bass: 'A2', pad: ['A3', 'C4', 'E4'], arp: ['A4', 'C5', 'E5', 'A5'] },
        { bass: 'F2', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'A4', 'C5', 'F5'] },
        { bass: 'D2', pad: ['D3', 'F3', 'A3', 'C4'], arp: ['D4', 'F4', 'A4', 'D5'] },
        { bass: 'E2', pad: ['E3', 'G3', 'B3'], arp: ['E4', 'G4', 'B4', 'E5'] }
      ],

      melody: [
        ['E5', 1.5], ['D5', .5], ['C5', 1], ['A4', 1],
        ['C5', 1], ['A4', 1], ['F4', 1.5], ['G4', .5],
        ['G4', 1], ['C5', 1], ['E5', 1.5], ['D5', .5],
        ['D5', 1], ['B4', 1], ['G4', 2],
        ['E5', 1.5], ['D5', .5], ['C5', 1], ['E5', 1],
        ['F5', 1], ['E5', 1], ['C5', 1], ['A4', 1],
        ['D5', 1], ['F5', 1], ['E5', 1], ['D5', 1],
        ['E5', 1], ['B4', 1], ['G4', 1.5], ['B4', .5]
      ],

      lead: { inst: 'keys', gain: .15, cutoff: 2100, ring: 2.4 },
      arp: {
        inst: 'bell', gain: .034, ratio: 2.5, index: 1.0, ring: 2.2,
        pattern: [0, null, null, 1, null, null, 2, null, null, 1, null, null, 3, null, 2, null]
      },
      pad: { gain: .062, cutoff: 1100, attack: 1.2, release: 1.8, type: 'triangle' },
      bass: { gain: .115, offsets: [0, 8], gate: 7, cutoff: 420 },
      sparkles: null,
      ambience: 'rain'

    },

    /* ❄ СНЕГ — хрустальная музыкальная шкатулка, вальс */
    snow: {

      key: 'snow',
      title: 'Зимняя сказка',
      ambienceName: 'Зимний ветер',
      bpm: 84,
      barBeats: 3,

      chords: [
        { bass: 'D2', pad: ['D4', 'F#4', 'A4'], arp: ['D5', 'F#5', 'A5', 'D6'] },
        { bass: 'B2', pad: ['B3', 'D4', 'F#4'], arp: ['B4', 'D5', 'F#5', 'B5'] },
        { bass: 'G2', pad: ['G3', 'B3', 'D4'], arp: ['G4', 'B4', 'D5', 'G5'] },
        { bass: 'A2', pad: ['A3', 'C#4', 'E4'], arp: ['A4', 'C#5', 'E5', 'A5'] },
        { bass: 'D2', pad: ['D4', 'F#4', 'A4'], arp: ['D5', 'F#5', 'A5', 'D6'] },
        { bass: 'F#2', pad: ['F#3', 'A3', 'C#4'], arp: ['F#4', 'A4', 'C#5', 'F#5'] },
        { bass: 'G2', pad: ['G3', 'B3', 'D4'], arp: ['G4', 'B4', 'D5', 'G5'] },
        { bass: 'A2', pad: ['A3', 'C#4', 'E4'], arp: ['A4', 'C#5', 'E5', 'A5'] }
      ],

      melody: [
        ['F#5', 2], ['A5', 1],
        ['B5', 1.5], ['A5', .5], ['F#5', 1],
        ['G5', 2], ['B5', 1],
        ['A5', 1.5], ['E5', .5], ['C#5', 1],
        ['D6', 2], ['A5', 1],
        ['F#5', 1], ['A5', 1], ['C#6', 1],
        ['B5', 2], ['G5', 1],
        ['A5', 1], ['E5', 1], ['C#5', 1]
      ],

      lead: { inst: 'bell', gain: .12, ratio: 3.5, index: 1.5, ring: 2.1 },
      arp: {
        inst: 'bell', gain: .036, ratio: 3.2, index: 1.0, ring: 1.8,
        pattern: [0, null, 1, 2, null, 3, 2, null, 1, null, 2, null]
      },
      pad: { gain: .05, cutoff: 1500, attack: 1.0, release: 1.5, type: 'triangle' },
      bass: { gain: .095, offsets: [0], gate: 9, cutoff: 420 },
      sparkles: {
        density: .28, gain: .022,
        notes: ['D6', 'E6', 'F#6', 'A6', 'B6', 'D7']
      },
      ambience: 'snow'

    },

    /* ✿ ЛЕПЕСТКИ — весёлый весенний вальс */
    petals: {

      key: 'petals',
      title: 'Цветущая весна',
      ambienceName: 'Весенний ветер и птицы',
      bpm: 106,
      barBeats: 3,

      chords: [
        { bass: 'G2', pad: ['G3', 'B3', 'D4'], arp: ['G4', 'B4', 'D5', 'G5'] },
        { bass: 'E2', pad: ['E3', 'G3', 'B3'], arp: ['E4', 'G4', 'B4', 'E5'] },
        { bass: 'C2', pad: ['C4', 'E4', 'G4'], arp: ['C5', 'E5', 'G5', 'C6'] },
        { bass: 'D2', pad: ['D4', 'F#4', 'A4'], arp: ['D5', 'F#5', 'A5', 'D6'] },
        { bass: 'G2', pad: ['G3', 'B3', 'D4'], arp: ['G4', 'B4', 'D5', 'G5'] },
        { bass: 'B1', pad: ['B3', 'D4', 'F#4'], arp: ['B4', 'D5', 'F#5', 'B5'] },
        { bass: 'C2', pad: ['C4', 'E4', 'G4'], arp: ['C5', 'E5', 'G5', 'C6'] },
        { bass: 'D2', pad: ['D4', 'F#4', 'A4'], arp: ['D5', 'F#5', 'A5', 'D6'] }
      ],

      melody: [
        ['D6', 1.5], ['B5', .5], ['G5', 1],
        ['B5', 1], ['G5', 1], ['E5', 1],
        ['G5', 1.5], ['E5', .5], ['C5', 1],
        ['D5', 1], ['F#5', 1], ['A5', 1],
        ['B5', 1], ['D6', 1], ['B5', 1],
        ['A5', 1.5], ['F#5', .5], ['D5', 1],
        ['E5', 1], ['G5', 1], ['C6', 1],
        ['B5', 1], ['A5', 1], ['F#5', 1]
      ],

      lead: { inst: 'flute', gain: .095 },
      arp: {
        inst: 'pluck', gain: .05, cutoff: 4000, ring: 1.6,
        pattern: [0, null, 1, 2, 3, 2, 1, null, 2, 3, 2, 1]
      },
      pad: { gain: .052, cutoff: 1500, attack: .9, release: 1.4, type: 'triangle' },
      bass: { gain: .1, offsets: [0], gate: 8, cutoff: 450 },
      sparkles: null,
      ambience: 'petals'

    },

    /* ✧ ВОЛШЕБСТВО — мерцающие арпеджио и хрустальные колокольчики */
    magic: {

      key: 'magic',
      title: 'Золотые искорки',
      ambienceName: 'Волшебное сияние',
      bpm: 90,
      barBeats: 4,

      chords: [
        { bass: 'E2', pad: ['E3', 'G#3', 'B3'], arp: ['E4', 'G#4', 'B4', 'E5'] },
        { bass: 'C#2', pad: ['C#3', 'E3', 'G#3'], arp: ['C#4', 'E4', 'G#4', 'C#5'] },
        { bass: 'A2', pad: ['A3', 'C#4', 'E4'], arp: ['A4', 'C#5', 'E5', 'A5'] },
        { bass: 'B2', pad: ['B3', 'D#4', 'F#4'], arp: ['B4', 'D#5', 'F#5', 'B5'] },
        { bass: 'E2', pad: ['E3', 'G#3', 'B3'], arp: ['E4', 'G#4', 'B4', 'E5'] },
        { bass: 'G#2', pad: ['G#3', 'B3', 'D#4'], arp: ['G#4', 'B4', 'D#5', 'G#5'] },
        { bass: 'A2', pad: ['A3', 'C#4', 'E4'], arp: ['A4', 'C#5', 'E5', 'A5'] },
        { bass: 'B2', pad: ['B3', 'D#4', 'F#4'], arp: ['B4', 'D#5', 'F#5', 'B5'] }
      ],

      melody: [
        ['G#5', 1], ['B5', 1], ['E6', 2],
        ['D#6', 1], ['C#6', 1], ['G#5', 2],
        ['C#6', 1], ['E6', 1], ['A5', 1.5], ['B5', .5],
        ['F#5', 1], ['B5', 1], ['D#6', 2],
        ['E6', 1.5], ['D#6', .5], ['B5', 1], ['G#5', 1],
        ['B5', 1], ['D#6', 1], ['G#5', 2],
        ['A5', 1], ['C#6', 1], ['E6', 1], ['C#6', 1],
        ['B5', 2], ['D#6', 1], ['F#5', 1]
      ],

      lead: { inst: 'bell', gain: .115, ratio: 3.0, index: 1.15, ring: 2.0 },
      arp: {
        inst: 'pluck', gain: .044, cutoff: 4400, ring: 1.5,
        pattern: [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 3, 2, 1]
      },
      pad: { gain: .058, cutoff: 1600, attack: 1.3, release: 1.8, type: 'triangle' },
      bass: { gain: .1, offsets: [0, 8], gate: 7, cutoff: 460 },
      sparkles: {
        density: .45, gain: .02,
        notes: ['E6', 'F#6', 'G#6', 'B6', 'D#7', 'E7']
      },
      ambience: 'magic'

    },

    /* ☆ ЗВЕЗДОПАД — медленная ночная колыбельная */
    stars: {

      key: 'stars',
      title: 'Звездопад',
      ambienceName: 'Ночной ветер и падающие звёзды',
      bpm: 68,
      barBeats: 4,

      chords: [
        { bass: 'D2', pad: ['D3', 'F#3', 'A3'], arp: ['D4', 'F#4', 'A4', 'D5'] },
        { bass: 'B2', pad: ['B3', 'D4', 'F#4'], arp: ['B4', 'D5', 'F#5', 'B5'] },
        { bass: 'G2', pad: ['G3', 'B3', 'D4'], arp: ['G4', 'B4', 'D5', 'G5'] },
        { bass: 'A2', pad: ['A3', 'C#4', 'E4'], arp: ['A4', 'C#5', 'E5', 'A5'] },
        { bass: 'D2', pad: ['D3', 'F#3', 'A3'], arp: ['D4', 'F#4', 'A4', 'D5'] },
        { bass: 'F#2', pad: ['F#3', 'A3', 'C#4'], arp: ['F#4', 'A4', 'C#5', 'F#5'] },
        { bass: 'G2', pad: ['G3', 'B3', 'D4'], arp: ['G4', 'B4', 'D5', 'G5'] },
        { bass: 'A2', pad: ['A3', 'C#4', 'E4'], arp: ['A4', 'C#5', 'E5', 'A5'] }
      ],

      melody: [
        ['F#5', 2], ['A5', 1], ['D6', 1],
        ['C#6', 1.5], ['B5', .5], ['F#5', 2],
        ['B5', 2], ['D6', 1], ['B5', 1],
        ['C#6', 1], ['B5', 1], ['A5', 2],
        ['D6', 2], ['A5', 1], ['F#5', 1],
        ['F#5', 1], ['A5', 1], ['C#6', 2],
        ['B5', 2], ['D6', 1], ['G5', 1],
        ['A5', 2], ['E5', 1], ['C#5', 1]
      ],

      lead: { inst: 'flute', gain: .085 },
      arp: {
        inst: 'bell', gain: .045, ratio: 2.4, index: 1.0, ring: 2.6,
        pattern: [0, null, null, 1, null, 2, null, 3, null, 1, null, 2, null, 3, null, null]
      },
      pad: { gain: .06, cutoff: 1250, attack: 1.4, release: 2.0, type: 'triangle' },
      bass: { gain: .1, offsets: [0, 8], gate: 7, cutoff: 420 },
      sparkles: {
        density: .22, gain: .018,
        notes: ['D6', 'E6', 'F#6', 'A6', 'B6', 'D7']
      },
      ambience: 'stars'

    }

  };

  /* ========================================================
     ЗВУКОВОЙ ДВИЖОК
     ======================================================== */

  let ctx = null;
  let master = null;
  let analyser = null;
  let noiseBuffer = null;
  let active = null;
  let isPlaying = false;
  let schedulerId = null;
  let currentWeather = 'clear';
  let musicOutput = null;
  let natureOutput = null;
  let effectsOutput = null;

  const volumes = Object.assign(
    { music: 0.78, nature: 0.62, interactions: 0.7 },
    window.EVOLA ? EVOLA.storage.get('soundVolumes', {}) : {}
  );

  function limitedVolume(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.min(1, number)) : fallback;
  }

  volumes.music = limitedVolume(volumes.music, 0.78);
  volumes.nature = limitedVolume(volumes.nature, 0.62);
  volumes.interactions = limitedVolume(volumes.interactions, 0.7);

  function applyVolumes() {
    if (!ctx) return;
    const now = ctx.currentTime;
    if (musicOutput) musicOutput.gain.setTargetAtTime(volumes.music, now, 0.04);
    if (natureOutput) natureOutput.gain.setTargetAtTime(volumes.nature, now, 0.04);
    if (effectsOutput) effectsOutput.gain.setTargetAtTime(document.hidden ? 0.0001 : volumes.interactions, now, 0.04);
  }

  function setVolume(channel, value) {
    if (!['music', 'nature', 'interactions'].includes(channel)) return false;
    volumes[channel] = limitedVolume(value, volumes[channel]);
    if (window.EVOLA) EVOLA.storage.set('soundVolumes', volumes);
    applyVolumes();
    return volumes[channel];
  }

  function ensureContext() {

    if (ctx) return ctx;

    ctx = new AudioCtor();

    master = ctx.createGain();
    master.gain.value = 0.0001;

    musicOutput = ctx.createGain();
    natureOutput = ctx.createGain();
    effectsOutput = ctx.createGain();
    musicOutput.connect(master);
    natureOutput.connect(master);

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.22;

    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;

    master.connect(compressor);
    effectsOutput.connect(compressor);
    compressor.connect(analyser);
    analyser.connect(ctx.destination);

    noiseBuffer = null;
    applyVolumes();

    return ctx;

  }

  function getNoise() {

    if (noiseBuffer) return noiseBuffer;

    const len = Math.floor(ctx.sampleRate * 2);

    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);

    const data = noiseBuffer.getChannelData(0);

    for (let i = 0; i < len; i++) {

      data[i] = Math.random() * 2 - 1;

    }

    return noiseBuffer;

  }

  /* ========================================================
     ИНСТРУМЕНТЫ
     ======================================================== */

  // Щипковый инструмент: калимба / арфа / музыкальная шкатулка
  function playPluck(f, t, dur, vol, bus, o = {}) {

    const decay = Math.min(
      Math.max(dur * (o.ring || 1.8), 0.35),
      3.2
    );

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + decay);

    const out = ctx.createBiquadFilter();
    out.type = 'lowpass';
    out.frequency.value = o.cutoff || 3400;
    out.Q.value = 0.4;

    env.connect(out);
    out.connect(bus);

    const a = ctx.createOscillator();
    a.type = 'triangle';
    a.frequency.value = f;

    const b = ctx.createOscillator();
    b.type = 'sine';
    b.frequency.value = f * 2.001;

    const bGain = ctx.createGain();
    bGain.gain.value = 0.24;

    a.connect(env);
    b.connect(bGain);
    bGain.connect(env);

    a.start(t);
    b.start(t);
    a.stop(t + decay + 0.06);
    b.stop(t + decay + 0.06);

  }

  // Колокольчик / челеста: FM-синтез с негармоничным обертоном
  function playBell(f, t, dur, vol, bus, o = {}) {

    const decay = Math.min(
      Math.max(dur * (o.ring || 2.2), 0.5),
      3.6
    );

    const carrier = ctx.createOscillator();
    carrier.type = 'sine';
    carrier.frequency.value = f;

    const mod = ctx.createOscillator();
    mod.type = 'sine';
    mod.frequency.value = f * (o.ratio || 3.5);

    const depth = Math.min(
      f * (o.index == null ? 1.3 : o.index),
      6000
    );

    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(Math.max(depth, 0.01), t);
    modGain.gain.exponentialRampToValueAtTime(
      0.01,
      t + Math.max(decay * 0.55, 0.08)
    );

    mod.connect(modGain);
    modGain.connect(carrier.frequency);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + decay);

    carrier.connect(env);
    env.connect(bus);

    carrier.start(t);
    mod.start(t);
    carrier.stop(t + decay + 0.06);
    mod.stop(t + decay + 0.06);

  }

  // Мягкое электропиано с «тиновой» атакой
  function playKeys(f, t, dur, vol, bus, o = {}) {

    const decay = Math.min(
      Math.max(dur * (o.ring || 2.4), 0.7),
      3.6
    );

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.012);
    env.gain.exponentialRampToValueAtTime(
      Math.max(vol * 0.34, 0.0002),
      t + Math.min(0.45, decay * 0.4)
    );
    env.gain.exponentialRampToValueAtTime(0.0001, t + decay);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = o.cutoff || 2100;
    filter.Q.value = 0.5;

    env.connect(filter);
    filter.connect(bus);

    const a = ctx.createOscillator();
    a.type = 'sine';
    a.frequency.value = f;

    const b = ctx.createOscillator();
    b.type = 'triangle';
    b.frequency.value = f * 1.002;

    const bGain = ctx.createGain();
    bGain.gain.value = 0.22;

    const mod = ctx.createOscillator();
    mod.type = 'sine';
    mod.frequency.value = f * 4;

    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(Math.min(f * 0.9, 2800), t);
    modGain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);

    mod.connect(modGain);
    modGain.connect(a.frequency);

    a.connect(env);
    b.connect(bGain);
    bGain.connect(env);

    a.start(t);
    b.start(t);
    mod.start(t);
    a.stop(t + decay + 0.06);
    b.stop(t + decay + 0.06);
    mod.stop(t + decay + 0.06);

  }

  // Нежный духовой тембр (свирель / флейта) с лёгким вибрато
  function playFlute(f, t, dur, vol, bus, o = {}) {

    const attack = o.attack == null ? 0.085 : o.attack;
    const release = o.release == null ? 0.3 : o.release;
    const hold = Math.max(dur, attack + 0.06);
    const end = t + hold + release;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + attack);
    env.gain.setValueAtTime(vol * 0.86, t + hold);
    env.gain.exponentialRampToValueAtTime(0.0001, t + end);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.min(f * 5, 3600);
    filter.Q.value = 0.5;

    env.connect(filter);
    filter.connect(bus);

    const a = ctx.createOscillator();
    a.type = 'sine';
    a.frequency.value = f;

    const b = ctx.createOscillator();
    b.type = 'triangle';
    b.frequency.value = f * 1.003;

    const bGain = ctx.createGain();
    bGain.gain.value = 0.16;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.1;

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = f * 0.0055;

    lfo.connect(lfoGain);
    lfoGain.connect(a.frequency);
    lfoGain.connect(b.frequency);

    a.connect(env);
    b.connect(bGain);
    bGain.connect(env);

    lfo.start(t);
    a.start(t);
    b.start(t);
    lfo.stop(end + 0.06);
    a.stop(end + 0.06);
    b.stop(end + 0.06);

  }

  // Тёплый бас
  function playBass(f, t, dur, vol, bus, o = {}) {

    const gate = Math.max(dur, 0.2);
    const release = 0.32;
    const hold = Math.max(gate - release, 0.12);
    const end = t + hold + release;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.028);
    env.gain.setValueAtTime(vol * 0.82, t + hold);
    env.gain.exponentialRampToValueAtTime(0.0001, t + end);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = o.cutoff || 440;
    filter.Q.value = 0.4;

    env.connect(filter);
    filter.connect(bus);

    const a = ctx.createOscillator();
    a.type = 'sine';
    a.frequency.value = f;

    const b = ctx.createOscillator();
    b.type = 'triangle';
    b.frequency.value = f;

    const bGain = ctx.createGain();
    bGain.gain.value = 0.3;

    a.connect(env);
    b.connect(bGain);
    bGain.connect(env);

    a.start(t);
    b.start(t);
    a.stop(end + 0.06);
    b.stop(end + 0.06);

  }

  // Мягкая подложка-пэд: несколько расстроенных голосов
  function playPad(names, t, dur, o, bus) {

    if (!names || !names.length) return;

    const attack = o.attack || 1.1;
    const release = o.release || 1.6;
    const hold = Math.max(dur, attack + 0.12);
    const end = t + hold + release;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(1, t + attack);
    env.gain.setValueAtTime(1, t + hold);
    env.gain.linearRampToValueAtTime(0.0001, t + end);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = o.cutoff || 1300;
    filter.Q.value = 0.5;

    filter.connect(env);
    env.connect(bus);

    const per = (o.gain || 0.05) / names.length;

    names.forEach(name => {

      const f = noteHz(name);

      [-6, 6].forEach(cents => {

        const osc = ctx.createOscillator();
        osc.type = o.type || 'triangle';
        osc.frequency.value = f;
        osc.detune.value = cents;

        const g = ctx.createGain();
        g.gain.value = per / 2;

        osc.connect(g);
        g.connect(filter);

        osc.start(t);
        osc.stop(end + 0.08);

      });

    });

  }

  function playInstrument(inst, f, t, dur, vol, bus, o = {}) {

    switch (inst) {

      case 'bell':
        playBell(f, t, dur, vol, bus, o);
        break;

      case 'keys':
        playKeys(f, t, dur, vol, bus, o);
        break;

      case 'flute':
        playFlute(f, t, dur, vol, bus, o);
        break;

      case 'chime':
        playBell(
          f, t, Math.max(dur, 0.6), vol, bus,
          Object.assign({ ratio: 4.2, index: 1.6, ring: 2.4 }, o)
        );
        break;

      case 'pluck':
      default:
        playPluck(f, t, dur, vol, bus, o);
        break;

    }

  }

  /* ========================================================
     ЗВУКИ ПОГОДЫ
     ======================================================== */

  function addNoiseLayer(state, o) {

    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = getNoise();
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = o.type || 'bandpass';
    filter.frequency.value = o.freq || 1000;
    filter.Q.value = o.q == null ? 0.7 : o.q;

    const g = ctx.createGain();
    g.gain.value = o.gain || 0.04;

    src.connect(filter);
    filter.connect(g);
    g.connect(state.natureBus);

    const stoppable = [];

    if (o.lfo) {

      const lfo = ctx.createOscillator();
      lfo.frequency.value = o.lfo.freq || 0.15;

      const lg = ctx.createGain();
      lg.gain.value = Math.min(
        o.lfo.depth || 0,
        (o.gain || 0.04) * 0.85
      );

      lfo.connect(lg);
      lg.connect(g.gain);

      lfo.start(t);
      stoppable.push(lfo);

    }

    if (o.sweep) {

      const sl = ctx.createOscillator();
      sl.frequency.value = o.sweep.freq || 0.09;

      const sg = ctx.createGain();
      sg.gain.value = o.sweep.depth || 200;

      sl.connect(sg);
      sg.connect(filter.frequency);

      sl.start(t);
      stoppable.push(sl);

    }

    src.start(t);

    state.cleanup.push(() => {

      try { src.stop(); } catch (e) {}

      stoppable.forEach(node => {
        try { node.stop(); } catch (e) {}
      });

    });

  }

  function startAmbience(state) {

    const kind = state.theme.ambience;

    if (kind === 'clear') {

      // лёгкий ветерок
      addNoiseLayer(state, {
        type: 'bandpass', freq: 760, q: 0.55, gain: 0.024,
        lfo: { freq: 0.13, depth: 0.012 },
        sweep: { freq: 0.09, depth: 190 }
      });
      // шелест листвы
      addNoiseLayer(state, {
        type: 'highpass', freq: 4200, q: 0.4, gain: 0.004,
        lfo: { freq: 0.21, depth: 0.002 }
      });

    } else if (kind === 'rain') {

      // основной шум дождя
      addNoiseLayer(state, {
        type: 'bandpass', freq: 2500, q: 0.35, gain: 0.06,
        lfo: { freq: 0.19, depth: 0.01 }
      });
      // мягкий гул по крыше
      addNoiseLayer(state, {
        type: 'lowpass', freq: 520, q: 0.5, gain: 0.042,
        lfo: { freq: 0.11, depth: 0.012 }
      });
      // мелкая морось
      addNoiseLayer(state, {
        type: 'highpass', freq: 5600, q: 0.5, gain: 0.009,
        lfo: { freq: 0.27, depth: 0.003 }
      });

    } else if (kind === 'snow') {

      // зимний ветер
      addNoiseLayer(state, {
        type: 'bandpass', freq: 520, q: 0.9, gain: 0.052,
        lfo: { freq: 0.11, depth: 0.03 },
        sweep: { freq: 0.07, depth: 220 }
      });
      // высокий свист вьюги
      addNoiseLayer(state, {
        type: 'bandpass', freq: 1500, q: 0.5, gain: 0.017,
        lfo: { freq: 0.17, depth: 0.01 },
        sweep: { freq: 0.05, depth: 350 }
      });

    } else if (kind === 'petals') {

      // весенний ветер
      addNoiseLayer(state, {
        type: 'lowpass', freq: 950, q: 0.4, gain: 0.022,
        lfo: { freq: 0.16, depth: 0.011 }
      });
      // шорох лепестков
      addNoiseLayer(state, {
        type: 'highpass', freq: 4500, q: 0.4, gain: 0.0045,
        lfo: { freq: 0.23, depth: 0.0025 }
      });

    } else if (kind === 'magic') {

      // сияние звёздной пыли
      addNoiseLayer(state, {
        type: 'bandpass', freq: 4600, q: 0.8, gain: 0.016,
        lfo: { freq: 0.31, depth: 0.01 }
      });
      addNoiseLayer(state, {
        type: 'bandpass', freq: 2100, q: 1.1, gain: 0.012,
        lfo: { freq: 0.19, depth: 0.008 },
        sweep: { freq: 0.13, depth: 420 }
      });

    } else if (kind === 'stars') {

      // ночной ветер
      addNoiseLayer(state, {
        type: 'lowpass', freq: 430, q: 0.5, gain: 0.034,
        lfo: { freq: 0.08, depth: 0.02 }
      });
      addNoiseLayer(state, {
        type: 'bandpass', freq: 820, q: 0.5, gain: 0.014,
        lfo: { freq: 0.12, depth: 0.008 },
        sweep: { freq: 0.06, depth: 180 }
      });

    }

  }

  // Пение птиц: несколько коротких переливов
  function scheduleChirp(state, t, vol) {

    if (state.stopped) return;

    let dest = state.natureBus;
    let pan = null;

    if (ctx.createStereoPanner) {

      pan = ctx.createStereoPanner();
      pan.pan.value = Math.random() * 1.5 - 0.75;
      pan.connect(state.natureBus);
      dest = pan;

    }

    const count = 2 + Math.floor(Math.random() * 3);
    const base = 2100 + Math.random() * 1300;
    let last = t;

    for (let i = 0; i < count; i++) {

      const start = t + i * (0.105 + Math.random() * 0.055);

      const osc = ctx.createOscillator();
      osc.type = 'sine';

      const f0 = base * (0.92 + Math.random() * 0.16);

      osc.frequency.setValueAtTime(f0, start);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.42, start + 0.042);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.9, start + 0.105);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(vol, start + 0.016);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);

      osc.connect(g);
      g.connect(dest);

      osc.start(start);
      osc.stop(start + 0.16);

      last = start + 0.16;

    }

    if (pan) {

      const delay = Math.max(0, (last - ctx.currentTime + 0.4) * 1000);

      setTimeout(() => {
        try { pan.disconnect(); } catch (e) {}
      }, delay);

    }

  }

  // Далёкий гром: низкий рокот с медленной волной
  function scheduleThunder(state, t, strength) {

    if (state.stopped) return;

    const src = ctx.createBufferSource();
    src.buffer = getNoise();
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(190, t);
    filter.frequency.exponentialRampToValueAtTime(55, t + 3.4);
    filter.Q.value = 0.7;

    const peak = 0.26 * strength;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.25);
    g.gain.exponentialRampToValueAtTime(peak * 0.55, t + 1.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 4.4);

    src.connect(filter);
    filter.connect(g);
    g.connect(state.natureBus);

    src.start(t);
    src.stop(t + 4.6);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(62, t);
    osc.frequency.exponentialRampToValueAtTime(36, t + 3.2);

    const og = ctx.createGain();
    og.gain.setValueAtTime(0.0001, t);
    og.gain.linearRampToValueAtTime(peak * 0.5, t + 0.35);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);

    osc.connect(og);
    og.connect(state.natureBus);

    osc.start(t);
    osc.stop(t + 3.8);

  }

  // Волшебное сияние: мягкий воздушный «вжух» и искорки
  function scheduleShimmer(state, t, strength) {

    if (state.stopped) return;

    const src = ctx.createBufferSource();
    src.buffer = getNoise();
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(1400, t);
    filter.frequency.exponentialRampToValueAtTime(5200, t + 0.9);
    filter.frequency.exponentialRampToValueAtTime(2600, t + 1.8);

    const g = ctx.createGain();
    const peak = 0.055 * strength;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.75);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);

    src.connect(filter);
    filter.connect(g);
    g.connect(state.natureBus);

    src.start(t);
    src.stop(t + 2.1);

    ['E6', 'B6', 'G#7'].forEach((name, i) => {

      playBell(
        noteHz(name), t + 0.35 + i * 0.18, 0.8,
        0.018 * strength, state.natureBus,
        { ratio: 3.2, index: 1.2, ring: 2.2 }
      );

    });

  }

  // Падающая звезда: шуршащий полёт справа налево и тихий звон
  function scheduleWhoosh(state, t, strength) {

    if (state.stopped) return;

    const src = ctx.createBufferSource();
    src.buffer = getNoise();
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.3;
    filter.frequency.setValueAtTime(1900, t);
    filter.frequency.exponentialRampToValueAtTime(420, t + 1.3);

    const g = ctx.createGain();
    const peak = 0.065 * strength;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.22);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.45);

    src.connect(filter);
    filter.connect(g);

    if (ctx.createStereoPanner) {

      const p = ctx.createStereoPanner();
      const width = 0.6 * strength;
      p.pan.setValueAtTime(-width, t);
      p.pan.linearRampToValueAtTime(width, t + 1.25);
      g.connect(p);
      p.connect(state.natureBus);

    } else {

      g.connect(state.natureBus);

    }

    src.start(t);
    src.stop(t + 1.6);

    const names = ['D6', 'E6', 'A6', 'B6'];

    playBell(
      noteHz(names[Math.floor(Math.random() * names.length)]),
      t + 0.95, 0.7, 0.016 * strength, state.natureBus,
      { ratio: 3.3, index: 1.1, ring: 2.2 }
    );

  }

  // Случайные события погоды в начале каждого такта
  function scheduleAmbienceBar(state, time, barDur) {

    const kind = state.theme.ambience;
    const barCount = state.barCount++;

    const spread = (max, min = 0.2) =>
      Math.max(min, max - min) * Math.random() + min;

    if (kind === 'clear') {

      const bursts =
        barCount === 0 || Math.random() < 0.62
          ? (Math.random() < 0.3 ? 2 : 1)
          : 0;

      for (let i = 0; i < bursts; i++) {

        scheduleChirp(
          state,
          time + spread(barDur, 0.25),
          0.028 + Math.random() * 0.02
        );

      }

    } else if (kind === 'petals') {

      scheduleChirp(
        state, time + spread(barDur, 0.2),
        0.03 + Math.random() * 0.022
      );

      if (Math.random() < 0.6) {

        scheduleChirp(
          state, time + spread(barDur, 0.5),
          0.024 + Math.random() * 0.016
        );

      }

    } else if (kind === 'rain') {

      if (barCount === 1 || Math.random() < 0.27) {

        scheduleThunder(
          state,
          time + 0.35 + Math.random() * barDur * 0.6,
          0.5 + Math.random() * 0.5
        );

      }

    } else if (kind === 'magic') {

      if (barCount === 1 || Math.random() < 0.4) {

        scheduleShimmer(
          state,
          time + 0.3 + Math.random() * barDur * 0.55,
          0.7 + Math.random() * 0.3
        );

      }

    } else if (kind === 'stars') {

      if (barCount === 1 || Math.random() < 0.52) {

        scheduleWhoosh(
          state,
          time + 0.3 + Math.random() * barDur * 0.55,
          0.45 + Math.random() * 0.4
        );

      }

    }

  }

  /* ========================================================
     ПЛАНИРОВЩИК ПЕСНИ
     ======================================================== */

  function startTheme(key) {

    const theme = THEMES[key] || THEMES.clear;

    stopTheme(0.5);

    const now = ctx.currentTime;

    const bus = ctx.createGain();
    const natureBus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    natureBus.gain.setValueAtTime(0.0001, now);
    bus.gain.exponentialRampToValueAtTime(1, now + 1.1);
    natureBus.gain.exponentialRampToValueAtTime(1, now + 1.1);
    bus.connect(musicOutput);
    natureBus.connect(natureOutput);

    const barSteps = theme.barBeats * 4;
    const stepDur = 60 / theme.bpm / 4;

    const state = {
      key,
      theme,
      bus,
      natureBus,
      stepDur,
      barSteps,
      barDur: barSteps * stepDur,
      totalSteps: theme.chords.length * barSteps,
      nextTime: now + 0.12,
      step: 0,
      events: melodyToMap(theme.melody),
      barCount: 0,
      stopped: false,
      cleanup: []
    };

    active = state;

    startAmbience(state);
    scheduleTick();

  }

  function stopTheme(fade = 0.5) {

    const st = active;

    if (!st) return;

    active = null;
    st.stopped = true;

    if (ctx) {

      const now = ctx.currentTime;
      [st.bus, st.natureBus].forEach(output => {
        if (!output) return;
        const g = output.gain;
        const current = Math.max(g.value, 0.0001);
        try {
          g.cancelScheduledValues(now);
          g.setValueAtTime(current, now);
          g.exponentialRampToValueAtTime(0.0001, now + Math.max(fade, 0.05));
        } catch (e) {}
      });

    }

    setTimeout(() => {

      st.cleanup.forEach(fn => {
        try { fn(); } catch (e) {}
      });

      try { st.bus.disconnect(); } catch (e) {}
      try { st.natureBus.disconnect(); } catch (e) {}

    }, Math.max(fade, 0.05) * 1000 + 160);

  }

  function scheduleStep(state, step, time) {

    const theme = state.theme;
    const barSteps = state.barSteps;
    const bar = Math.floor(step / barSteps);
    const s = step - bar * barSteps;
    const chord = theme.chords[bar % theme.chords.length];

    if (s === 0) {

      if (theme.pad) {

        playPad(chord.pad, time, state.barDur, theme.pad, state.bus);

      }

      scheduleAmbienceBar(state, time, state.barDur);

    }

    // Мелодия
    const hits = state.events.get(step);

    if (hits && theme.lead) {

      for (const ev of hits) {

        playInstrument(
          theme.lead.inst, noteHz(ev.note), time,
          ev.len * state.stepDur, theme.lead.gain,
          state.bus, theme.lead
        );

      }

    }

    // Бас
    if (theme.bass && theme.bass.offsets.indexOf(s) !== -1) {

      playBass(
        noteHz(chord.bass), time,
        theme.bass.gate * state.stepDur,
        theme.bass.gain, state.bus, theme.bass
      );

    }

    // Арпеджио
    if (theme.arp) {

      const idx = theme.arp.pattern[s % theme.arp.pattern.length];

      if (idx != null && idx >= 0) {

        const name = chord.arp[idx % chord.arp.length];

        playInstrument(
          theme.arp.inst, noteHz(name), time,
          state.stepDur * (theme.arp.gate || 2),
          theme.arp.gain, state.bus, theme.arp
        );

      }

    }

    // Искорки между долями
    const sp = theme.sparkles;

    if (
      sp && sp.density > 0 && sp.notes.length &&
      (s & 1) === 1 && Math.random() < sp.density
    ) {

      const name = sp.notes[Math.floor(Math.random() * sp.notes.length)];

      playInstrument(
        'chime', noteHz(name), time + 0.01,
        Math.max(state.stepDur * 2, 0.5),
        sp.gain, state.bus, {}
      );

    }

  }

  function scheduleTick() {

    if (!isPlaying || !active || !ctx) return;

    if (document.hidden) {

      if (active.nextTime < ctx.currentTime) {

        active.nextTime = ctx.currentTime + 0.06;

      }

      return;

    }

    const now = ctx.currentTime;

    // Если вкладка «спала», пропускаем пропущенные шаги без пачки нот
    if (active.nextTime < now - 0.35) {

      const missed = Math.ceil((now - active.nextTime) / active.stepDur);

      active.step = (active.step + missed) % active.totalSteps;
      active.nextTime += missed * active.stepDur;

    }

    const horizon = now + 0.2;
    let guard = 0;

    while (
      active && active.nextTime < horizon && guard++ < 64
    ) {

      scheduleStep(active, active.step, active.nextTime);

      active.step = (active.step + 1) % active.totalSteps;
      active.nextTime += active.stepDur;

    }

  }

  function startScheduler() {

    if (!schedulerId) schedulerId = setInterval(scheduleTick, 25);

  }

  function stopScheduler() {

    if (schedulerId) {

      clearInterval(schedulerId);
      schedulerId = null;

    }

  }

  /* ========================================================
     ПОГОДА, КНОПКА И ИНТЕРФЕЙС
     ======================================================== */

  function readStoredWeather() {

    try {

      const opts =
        typeof read === 'function'
          ? read('definitiveOptions', null)
          : null;

      if (opts && typeof opts === 'object' && THEMES[opts.weather]) {

        return opts.weather;

      }

    } catch (e) {}

    try {

      const raw = JSON.parse(
        localStorage.getItem('evola_definitiveOptions')
      );

      if (raw && THEMES[raw.weather]) return raw.weather;

    } catch (e) {}

    return 'clear';

  }

  currentWeather = readStoredWeather();

  function setWeather(key) {

    if (!THEMES[key] || key === currentWeather) return;

    currentWeather = key;

    if (isPlaying) startTheme(key);

  }

  function syncRoomButton() {

    const rbtn = document.getElementById('roomMusicButton');

    if (rbtn) {

      rbtn.textContent = isPlaying
        ? 'Музыка вкл'
        : 'Музыка';

    }

  }

  function syncMusicUI() {

    const btn = document.getElementById('music');

    if (btn) {

      btn.classList.toggle('active', isPlaying);
      btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l10-2v13M9 8l10-2"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/></svg>';
      btn.setAttribute('aria-pressed', String(isPlaying));
      btn.title = isPlaying
        ? 'Играет: «' + THEMES[currentWeather].title + '»'
        : 'Включить музыку и звуки погоды';

    }

    syncRoomButton();

    const modal = document.getElementById('modal');
    if (modal && modal.classList.contains('open')) {
      decorateWeatherModal();
    }

  }

  async function toggleMusic() {

    try {

      ensureContext();

      await ctx.resume();

      if (!isPlaying) {

        isPlaying = true;

        const now = ctx.currentTime;
        const mg = master.gain;

        mg.cancelScheduledValues(now);
        mg.setValueAtTime(Math.max(mg.value, 0.0001), now);
        mg.exponentialRampToValueAtTime(MASTER_LEVEL, now + 0.45);

        startTheme(currentWeather);
        startScheduler();
        syncMusicUI();

        const meta = THEMES[currentWeather];

        if (typeof toast === 'function') {

          toast(
            '«' + meta.title + '» · ' + meta.ambienceName,
            3000
          );

        }

      } else {

        isPlaying = false;

        const now = ctx.currentTime;
        const mg = master.gain;

        mg.cancelScheduledValues(now);
        mg.setValueAtTime(Math.max(mg.value, 0.0001), now);
        mg.exponentialRampToValueAtTime(0.0001, now + 0.38);

        stopTheme(0.4);
        stopScheduler();
        syncMusicUI();

        if (typeof toast === 'function') {

          toast('Музыкальная шкатулка спит', 1600);

        }

      }

    } catch (e) {

      if (typeof toast === 'function') {

        toast('Не получилось включить музыку в этом браузере.');

      }

    }

  }

  async function playInteraction(kind = 'heart') {
    try {
      ensureContext();
      await ctx.resume();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const frequencies = { heart: 660, flower: 783.99, pet: 523.25, photo: 880, secret: 987.77 };
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequencies[kind] || 660, now);
      osc.frequency.exponentialRampToValueAtTime((frequencies[kind] || 660) * 1.25, now + 0.12);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      osc.connect(gain);
      gain.connect(effectsOutput);
      osc.start(now);
      osc.stop(now + 0.34);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    } catch (e) {}
  }

  async function playNote(frequency = 440, duration = 0.42) {
    try {
      ensureContext();
      await ctx.resume();
      const hz = Math.max(110, Math.min(1760, Number(frequency) || 440));
      const length = Math.max(0.12, Math.min(1.5, Number(duration) || 0.42));
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
      osc.connect(gain);
      gain.connect(effectsOutput);
      osc.start(now);
      osc.stop(now + length + 0.03);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      return true;
    } catch (e) { return false; }
  }

  window.toggleMusic = toggleMusic;

  // Стили для подсказок в окне погоды
  const style = document.createElement('style');
  style.id = 'evoSoundtrackStyles';
  style.textContent = `

    .evo-card small.evo-song-hint {
      display: block;
      width: 100%;
      margin-top: 2px;
      padding-top: 6px;
      border-top: 1px dashed rgba(168, 43, 84, .2);
      font-size: 9.5px;
      line-height: 1.35;
      letter-spacing: .1px;
      opacity: .82;
      color: #9a4160;
    }

    .paper .evo-sound-tip {
      margin: 14px 0 0;
      padding: 11px 14px;
      border-radius: 14px;
      background: rgba(168, 43, 84, .06);
      color: #6a4a5a;
      font-size: 11.5px;
      line-height: 1.6;
      text-align: left;
      white-space: normal;
    }

  `;
  document.head.appendChild(style);

  function decorateWeatherModal() {

    const cards = document.querySelectorAll('[data-weather]');

    if (!cards.length) return;

    cards.forEach(card => {

      const meta = THEMES[card.dataset.weather];

      if (!meta) return;

      let hint = card.querySelector('.evo-song-hint');

      if (!hint) {

        hint = document.createElement('small');
        hint.className = 'evo-song-hint';
        card.appendChild(hint);

      }

      hint.textContent = '«' + meta.title + '»';

    });

    const paper = cards[0].closest('.paper') || document;

    const hand = paper.querySelector('.hand');

    let tip = document.getElementById('evoSoundTip');

    if (!tip) {

      tip = document.createElement('p');
      tip.id = 'evoSoundTip';
      tip.className = 'evo-sound-tip';

      if (hand && hand.parentElement) {

        hand.parentElement.insertBefore(tip, hand);

      } else {

        paper.appendChild(tip);

      }

    }

    const meta = THEMES[currentWeather];

    tip.textContent = isPlaying

      ? 'Сейчас играет «' + meta.title + '», а за окном — ' +
        meta.ambienceName.toLowerCase() +
        '. Выбери другую погоду, и мелодия со звуками сменится.'

      : 'У каждой погоды своя песенка и свои звуки: дождь и гром, ' +
        'зимний ветер, птицы или звёздный шёпот. Нажми ♫ вверху, ' +
        'чтобы их услышать.';

  }

  function decorateSettings() {
    const anchor = document.getElementById('toggleRotation');
    if (!anchor || document.getElementById('soundVolumeSettings')) return;
    const paper = anchor.closest('.paper');
    if (!paper) return;

    const section = document.createElement('div');
    section.id = 'soundVolumeSettings';
    section.innerHTML = `
      <div class="evo-section-title">Громкость</div>
      <div class="evo-row sound-volume-row">
        <label for="volumeMusic">Музыка</label>
        <input id="volumeMusic" class="evo-range" data-volume="music" type="range" min="0" max="100" step="1">
        <output for="volumeMusic"></output>
      </div>
      <div class="evo-row sound-volume-row">
        <label for="volumeNature">Природа</label>
        <input id="volumeNature" class="evo-range" data-volume="nature" type="range" min="0" max="100" step="1">
        <output for="volumeNature"></output>
      </div>
      <div class="evo-row sound-volume-row">
        <label for="volumeInteractions">Взаимодействия</label>
        <input id="volumeInteractions" class="evo-range" data-volume="interactions" type="range" min="0" max="100" step="1">
        <output for="volumeInteractions"></output>
      </div>`;
    const hand = paper.querySelector('.hand');
    paper.insertBefore(section, hand || null);

    section.querySelectorAll('[data-volume]').forEach(input => {
      const channel = input.dataset.volume;
      const output = input.parentElement.querySelector('output');
      const refresh = () => {
        input.value = Math.round(volumes[channel] * 100);
        output.textContent = input.value + '%';
      };
      refresh();
      input.oninput = () => {
        setVolume(channel, Number(input.value) / 100);
        output.textContent = input.value + '%';
      };
    });
  }

  function decorateModal() {
    decorateWeatherModal();
    decorateSettings();
    syncRoomButton();
  }

  window.addEventListener('evola:weather-change', event => {
    const key = event.detail && event.detail.key;
    if (!THEMES[key]) return;
    setWeather(key);
    decorateWeatherModal();
  });

  window.addEventListener('evola:modal-open', decorateModal);

  document.addEventListener('visibilitychange', () => {
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    [[master, MASTER_LEVEL], [effectsOutput, volumes.interactions]].forEach(([output, level]) => {
      if (!output) return;
      const gain = output.gain;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(Math.max(gain.value, 0.0001), now);
      gain.exponentialRampToValueAtTime(document.hidden ? 0.0001 : Math.max(0.0001, level), now + 0.35);
    });
    if (document.hidden) {
      if (isPlaying) stopScheduler();
    } else if (isPlaying) {
      if (active) active.nextTime = now + 0.1;
      startScheduler();
      scheduleTick();
    }
  });

  const mainMusicButton = document.getElementById('music');

  if (mainMusicButton) {

    mainMusicButton.onclick = window.toggleMusic;

  }

  syncMusicUI();

  // Небольшой публичный интерфейс — пригодится для проверки и отладки
  window.evoSoundtrack = {

    toggle: toggleMusic,
    setWeather,
    setVolume,
    playInteraction,
    playNote,
    get volumes() { return Object.assign({}, volumes); },

    get playing() { return isPlaying; },
    get weather() { return currentWeather; },
    get song() {
      return THEMES[currentWeather]
        ? THEMES[currentWeather].title
        : '';
    },
    get ambience() {
      return THEMES[currentWeather]
        ? THEMES[currentWeather].ambienceName
        : '';
    },
    get contextState() {
      return ctx ? ctx.state : 'none';
    },

    level() {

      if (!analyser) return { rms: 0, peak: 0 };

      const buf = new Float32Array(analyser.fftSize);
      analyser.getFloatTimeDomainData(buf);

      let sum = 0;
      let peak = 0;

      for (let i = 0; i < buf.length; i++) {

        sum += buf[i] * buf[i];

        const a = Math.abs(buf[i]);

        if (a > peak) peak = a;

      }

      return {
        rms: Math.sqrt(sum / buf.length),
        peak
      };

    },

    themes: Object.keys(THEMES).map(key => ({
      key,
      title: THEMES[key].title,
      ambience: THEMES[key].ambienceName
    }))

  };

  if (window.EVOLA) {
    EVOLA.audio = window.evoSoundtrack;
    EVOLA.weather = Object.assign(EVOLA.weather || {}, {
      set(key) {
        window.dispatchEvent(new CustomEvent('evola:weather-request', {
          detail: { key }
        }));
      },
      get current() { return currentWeather; },
      themes: window.evoSoundtrack.themes
    });
  }

})();
