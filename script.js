"use strict";

/* =========================================================
   MZZROC Music — script.js
   ---------------------------------------------------------
   Dos tipos de canciones:
   1) CATALOG: canciones de otros artistas. Se abren en YouTube
      (la web solo enlaza, no aloja ni copia la música).
   2) ORIGINALS: música ORIGINAL de MZZROC generada en el navegador
      con Web Audio API (sin mp3 ni copyright). Suena en la propia web.

   Cada canción se define con mk(estilo, nota, modo, acordes, bpm, compases, opciones)
   Estilos: edm, lofi, chip, ambient, sleep, synthwave

   ¿Quieres usar tus propios mp3? Cambia "synth: mk(...)" por:
       src: "music/mi-cancion.mp3"
   ========================================================= */

/* ---------- Teoría musical ---------- */
const SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
};
const PENTATONIC = {
    major: [0, 1, 2, 4, 5],
    minor: [0, 2, 3, 4, 6],
};

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

const buildChord = (root, mode, degree, sevenths) =>
    (sevenths ? [0, 2, 4, 6] : [0, 2, 4]).map((k) => {
        const idx = degree + k;
        return root + SCALES[mode][idx % 7] + 12 * Math.floor(idx / 7);
    });

/* ---------- Catálogo de canciones ---------- */
const mk = (style, root, mode, prog, bpm, bars, o = {}) => ({
    style, root, mode, prog, bpm, bars,
    sevenths: !!o.sevenths,
    swing: o.swing || 0,
    wet: o.wet ?? 0.3,
    seed: o.seed || 1,
});

const ARTIST = "MZZROC";

/* ---------------------------------------------------------
   CATÁLOGO DE ARTISTAS (se abren en YouTube)
   Formato: [categoría, estilo, [[título, artista], ...]]
   --------------------------------------------------------- */
const yt = (title, artist, cat, style) => ({
    title, artist, cat, style,
    url: "https://www.youtube.com/results?search_query=" + encodeURIComponent(`${title} ${artist}`),
});

const CATALOG = [
    ["frances", "Pop / Hits Français", [
        ["17", "Louane"], ["mode avion", "Louane"], ["sous influence", "Eddy de Pretto"]]],
    ["frances", "Rap / R&B Urbain", [
        ["Mélo Décalé", "Tiakola"], ["Jet Lag", "Tiakola & Jorja Smith"], ["Bantu Mentalité", "SDM & Ninho"]]],
    ["frances", "Afro-Pop / Dance", [
        ["Tchiki", "Aya Nakamura"], ["Sexy Nana", "Aya Nakamura & La Rvfleuze"], ["Ma Préférée", "Jul & J. Balvin"]]],

    ["khaliji", "Khaliji Tarab & Sessions", [
        ["يا غايبة", "راشد الماجد"], ["الاماكن", "محمد عبده"], ["سهرانين", "عبد المجيد عبدالله"]]],
    ["khaliji", "Khaliji Pop & Hajwala / Dabke", [
        ["Kether Akthar Kather", "Rabeh Saqer"], ["Labeh Wallah Ya Al Riyadh", "Rabeh Saqer"], ["Dabke Hajwala", "Meteb Al-Shalan"]]],

    ["rai", "Raï Classique & Oran", [
        ["Didi", "Cheb Khaled"], ["Wahran", "Cheb Hasni"], ["Ayama", "Cheb Mami"]]],
    ["rai", "Raï Moderne & Fusion", [
        ["C'est la vie", "Cheb Khaled"], ["Sidi H'bibi", "Cheb Bilal"], ["Ya Lalla", "Soolking ft. L'Algérino"]]],
    ["rai", "Raï Pop / Sentimental", [
        ["Aïcha", "Cheb Khaled"], ["Galbi", "Cheb Mami"]]],
    ["rai", "Raï Oujda / Reggada", [
        ["Sadma Kbira", "Cheb Mimoun El Oujdi"]]],

    ["maghribi", "Rap / Trap / Drill", [
        ["Nadi Canadi", "Tagne"], ["Maak", "Tagne ft. Manal"], ["Fratello", "Tagne ft. Stormy & Khtek"],
        ["36", "ElGrande Toto"], ["Foug l'ma", "Dizzy DROS"]]],
    ["maghribi", "Pop / R&B / Fusion", [
        ["Niya", "Manal"], ["Cabaret", "Manal"], ["Badadi", "Douaa Lahyaoui"],
        ["Casablanca", "Manal"], ["LM3ALLEM", "Saad Lamjarred"]]],
    ["maghribi", "Chaâbi / Nayda", [
        ["Nayda", "Zina Daoudia"], ["Twachi", "Saïd Senhaji"], ["Chwiya à droite", "Tahour"], ["Hobbek", "Daoudi"]]],
    ["maghribi", "Folk / Gnawa Classic", [
        ["La Ghbar Menek Ijini", "Mohamed Rouicha"], ["Lalla Fatima", "Nass El Ghiwane"]]],

    ["espanol", "Reggaeton / Urbano Hits", [
        ["BbY WOW", "KAROL G, Judeline & Rusowsky"], ["Tremendo Desastre", "Myke Towers & Rauw Alejandro"], ["MATADORA", "KAROL G"]]],
    ["espanol", "Latin Pop / Regional Mexican / Dance", [
        ["Bichote", "Anuel AA"], ["Suzuki", "Fuerza Regida"], ["Dai Dai", "Shakira & Burna Boy"]]],

    ["english", "Electronic / Indie / Alternative", [
        ["Flower In A Hurricane", "Justice ft. Tame Impala, SZA & King Gizzard"], ["Dracula", "Tame Impala"], ["Loser", "Tame Impala"]]],
    ["english", "Pop / R&B / Soul", [
        ["Housewife", "Tate McRae"], ["Babydoll", "Jamie Miller"], ["Get You", "Daniel Caesar ft. Kali Uchis"]]],

    ["chill", "Late Night / Moody Vibes", [
        ["After Dark", "Mr.Kitty"], ["Nightcall", "Kavinsky"], ["Location", "Khalid"]]],

    ["workout", "Gym / Adrenaline Rush", [
        ["Till I Collapse", "Eminem"], ["Titanium", "David Guetta ft. Sia"], ["Bangarang", "Skrillex ft. Sirah"]]],
];

const LINKED = CATALOG.flatMap(([cat, style, songs]) =>
    songs.map(([title, artist]) => yt(title, artist, cat, style)));

/* ---------------------------------------------------------
   ORIGINALES MZZROC (se generan y suenan en la propia web)
   --------------------------------------------------------- */
const orig = (title, style, synthCfg) => ({ title, artist: ARTIST, cat: "originals", style, synth: synthCfg });

const ORIGINALS = [
    orig("Top Motivation", "Motivación · EDM",       mk("edm", 57, "minor", [0, 5, 2, 6], 128, 48, { seed: 1 })),
    orig("Beast Mode",     "Motivación · EDM",       mk("edm", 50, "minor", [0, 3, 5, 4], 140, 48, { seed: 2 })),
    orig("Rise Up",        "Motivación · EDM",       mk("edm", 55, "minor", [0, 5, 2, 6], 124, 48, { seed: 3 })),

    orig("Chill Waves",    "Relax · Lo-fi",          mk("lofi", 60, "major", [0, 5, 1, 4], 76, 32, { sevenths: true, swing: 0.18, seed: 4 })),
    orig("Sunset Calm",    "Relax · Lo-fi",          mk("lofi", 53, "major", [1, 4, 0, 5], 70, 32, { sevenths: true, swing: 0.2, seed: 5 })),
    orig("Rainy Window",   "Relax · Lo-fi",          mk("lofi", 57, "minor", [0, 3, 6, 2], 82, 32, { sevenths: true, swing: 0.15, seed: 6 })),

    orig("Gaming Vibes",   "Gaming · Chiptune",      mk("chip", 52, "minor", [0, 5, 2, 6], 150, 48, { wet: 0.15, seed: 7 })),
    orig("Boss Fight",     "Gaming · Chiptune",      mk("chip", 50, "minor", [0, 5, 3, 4], 168, 48, { wet: 0.15, seed: 8 })),
    orig("Level Up",       "Gaming · Chiptune",      mk("chip", 60, "major", [0, 4, 5, 3], 140, 48, { wet: 0.15, seed: 9 })),

    orig("Deep Focus",     "Estudio · Ambient",      mk("ambient", 53, "major", [0, 5, 2, 4], 70, 32, { sevenths: true, wet: 0.5, seed: 10 })),
    orig("Study Flow",     "Estudio · Ambient",      mk("ambient", 50, "minor", [0, 5, 3, 6], 64, 32, { sevenths: true, wet: 0.5, seed: 11 })),
    orig("Library Rain",   "Estudio · Ambient",      mk("ambient", 55, "major", [0, 4, 5, 3], 60, 32, { sevenths: true, wet: 0.55, seed: 12 })),

    orig("Night Sleep",    "Dormir · Pads",          mk("sleep", 53, "major", [0, 5, 3, 4], 48, 24, { sevenths: true, wet: 0.6, seed: 13 })),
    orig("Moonlight",      "Dormir · Pads",          mk("sleep", 57, "minor", [0, 5, 2, 6], 44, 24, { sevenths: true, wet: 0.6, seed: 14 })),
    orig("Dream Waves",    "Dormir · Pads",          mk("sleep", 60, "major", [0, 3, 4, 0], 50, 24, { sevenths: true, wet: 0.6, seed: 15 })),

    orig("Night Drive",    "Viajes · Synthwave",     mk("synthwave", 50, "minor", [0, 5, 2, 6], 100, 40, { wet: 0.4, seed: 16 })),
    orig("Neon Highway",   "Viajes · Synthwave",     mk("synthwave", 57, "minor", [0, 3, 5, 4], 108, 40, { wet: 0.4, seed: 17 })),
    orig("Sunrise Road",   "Viajes · Synthwave",     mk("synthwave", 52, "major", [0, 4, 5, 3], 96, 40, { wet: 0.4, seed: 18 })),
];

const TRACKS = [...LINKED, ...ORIGINALS];

const CATEGORY_META = {
    frances:   { label: "Français",    icon: "i-mic" },
    khaliji:   { label: "Khaliji",     icon: "i-star" },
    rai:       { label: "Raï",         icon: "i-wind" },
    maghribi:  { label: "Maghribi",    icon: "i-trend" },
    espanol:   { label: "Español",     icon: "i-heart" },
    english:   { label: "English",     icon: "i-nav" },
    chill:     { label: "Night Drive", icon: "i-moon" },
    workout:   { label: "Workout",     icon: "i-zap" },
    originals: { label: "Originales",  icon: "i-music" },
};

/* =========================================================
   MOTOR DE SÍNTESIS
   ========================================================= */
class SynthEngine {
    constructor() {
        this.ctx = null;
        this.volume = 0.8;
        this.cfg = null;
        this.timer = null;
        this.playing = false;
        this.bus = null;
        this.zero = 0;
        this.step = 0;
        this.stepTime = 0;
        this.stepDur = 0.1;
        this.total = 0;
    }

    /* --- Inicialización del contexto de audio --- */
    _init() {
        if (this.ctx) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) throw new Error("Web Audio no soportado");
        const ctx = (this.ctx = new AC());

        this.master = ctx.createGain();
        this.master.gain.value = this.volume * 0.8;
        const comp = ctx.createDynamicsCompressor();
        this.master.connect(comp);
        comp.connect(ctx.destination);

        /* Eco / ambiente */
        this.fxIn = ctx.createGain();
        this.delay = ctx.createDelay(2);
        const feedback = ctx.createGain();
        const tone = ctx.createBiquadFilter();
        tone.type = "lowpass";
        tone.frequency.value = 2400;
        feedback.gain.value = 0.42;
        this.fxIn.connect(this.delay);
        this.delay.connect(tone);
        tone.connect(feedback);
        feedback.connect(this.delay);
        tone.connect(this.master);

        /* Ruido blanco para percusión */
        this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }

    _newBus() {
        const old = this.bus;
        if (old) {
            if (this.ctx.state === "running") {
                old.gain.cancelScheduledValues(this.ctx.currentTime);
                old.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
                setTimeout(() => old.disconnect(), 500);
            } else {
                old.disconnect();
            }
        }
        const bus = this.ctx.createGain();
        bus.connect(this.master);
        bus.connect(this.fxIn);
        this.bus = bus;
    }

    /* --- Control --- */
    load(cfg) {
        this._init();
        this.cfg = cfg;
        this.stepDur = 60 / cfg.bpm / 4;
        this.total = cfg.bars * 16;
        this.chords = cfg.prog.map((d) => buildChord(cfg.root, cfg.mode, d, cfg.sevenths));
        this.pent = [0, 12].flatMap((o) => PENTATONIC[cfg.mode].map((i) => cfg.root + o + SCALES[cfg.mode][i]));
        this.fxIn.gain.value = cfg.wet;
        this.delay.delayTime.value = (60 / cfg.bpm) * 0.75;
        this._newBus();
        this._restartAt(0);
    }

    _restartAt(step) {
        this.step = step;
        this.stepTime = this.ctx.currentTime + 0.06;
        this.zero = this.stepTime - step * this.stepDur;
    }

    play() {
        this._init();
        this.ctx.resume();
        this.playing = true;
        if (!this.timer) this.timer = setInterval(() => this._tick(), 25);
    }

    pause() {
        this.playing = false;
        clearInterval(this.timer);
        this.timer = null;
        if (this.ctx) this.ctx.suspend();
    }

    seek(seconds) {
        if (!this.cfg) return;
        const step = Math.max(0, Math.min(this.total - 1, Math.floor(seconds / this.stepDur)));
        this._newBus();
        this._restartAt(step);
    }

    setVolume(v) {
        this.volume = v;
        if (this.master) this.master.gain.setTargetAtTime(v * 0.8, this.ctx.currentTime, 0.02);
    }

    get paused() { return !this.playing; }
    get duration() { return this.cfg ? this.total * this.stepDur : 0; }
    get currentTime() {
        if (!this.ctx || !this.cfg) return 0;
        return Math.max(0, Math.min(this.duration, this.ctx.currentTime - this.zero));
    }
    get finished() { return !!this.cfg && this.playing && this.step >= this.total && this.currentTime >= this.duration - 0.05; }

    /* --- Secuenciador --- */
    _tick() {
        while (this.step < this.total && this.stepTime < this.ctx.currentTime + 0.6) {
            this._playStep(this.step, this.stepTime);
            this.stepTime += this.stepDur;
            this.step++;
        }
    }

    _playStep(step, time) {
        const cfg = this.cfg;
        const sd = this.stepDur;
        const s = step % 16;
        const bar = Math.floor(step / 16);
        const t = time + (s % 2 === 1 ? cfg.swing * sd : 0);
        const sec = bar < 4 ? "intro" : bar >= cfg.bars - 2 ? "outro" : "main";
        const chord = this.chords[bar % this.chords.length];
        const bass = 33 + (((chord[0] - 33) % 12) + 12) % 12;
        const rnd = (n) => {
            const x = Math.sin(n * 12.9898 + cfg.seed * 78.233) * 43758.5453;
            return x - Math.floor(x);
        };
        STYLES[cfg.style](this, { s, t, sd, bar, sec, chord, bass, rnd, pent: this.pent });
    }

    /* --- Instrumentos --- */
    _noise(t, dur, type, freq, vol) {
        const ctx = this.ctx;
        const src = ctx.createBufferSource();
        const f = ctx.createBiquadFilter();
        const g = ctx.createGain();
        src.buffer = this.noiseBuf;
        f.type = type;
        f.frequency.value = freq;
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        src.connect(f); f.connect(g); g.connect(this.bus);
        src.start(t, Math.random());
        src.stop(t + dur + 0.02);
    }

    kick(t, v = 1) {
        const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(150, t);
        o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
        g.gain.setValueAtTime(v, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
        o.connect(g); g.connect(this.bus);
        o.start(t); o.stop(t + 0.4);
    }

    snare(t, v = 1) {
        this._noise(t, 0.18, "highpass", 1200, v * 0.5);
        const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(200, t);
        o.frequency.exponentialRampToValueAtTime(120, t + 0.1);
        g.gain.setValueAtTime(v * 0.3, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        o.connect(g); g.connect(this.bus);
        o.start(t); o.stop(t + 0.14);
    }

    clap(t, v = 1) {
        [0, 0.012, 0.024].forEach((d) => this._noise(t + d, 0.03, "bandpass", 1600, v * 0.35));
        this._noise(t + 0.03, 0.16, "bandpass", 1500, v * 0.3);
    }

    hat(t, v = 0.4, open = false) {
        this._noise(t, open ? 0.25 : 0.05, "highpass", 7500, v * 0.35);
    }

    bass(t, midi, dur, type = "sawtooth", cut = 500, v = 0.5) {
        const ctx = this.ctx;
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = type;
        o.frequency.value = mtof(midi);
        f.type = "lowpass";
        f.frequency.setValueAtTime(cut * 3, t);
        f.frequency.exponentialRampToValueAtTime(cut, t + 0.12);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(v, t + 0.01);
        g.gain.setValueAtTime(v, t + Math.max(0.02, dur - 0.05));
        g.gain.linearRampToValueAtTime(0.0001, t + dur);
        o.connect(f); f.connect(g); g.connect(this.bus);
        o.start(t); o.stop(t + dur + 0.05);
    }

    lead(t, midi, dur, type = "square", v = 0.12, cut = 4000) {
        const ctx = this.ctx;
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = type;
        o.frequency.value = mtof(midi);
        f.type = "lowpass";
        f.frequency.value = cut;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(v, t + 0.008);
        g.gain.linearRampToValueAtTime(0.0001, t + dur);
        o.connect(f); f.connect(g); g.connect(this.bus);
        o.start(t); o.stop(t + dur + 0.05);
    }

    pad(t, midis, dur, v = 0.35, type = "sawtooth", att = 0.05) {
        const ctx = this.ctx;
        const f = ctx.createBiquadFilter(), g = ctx.createGain();
        f.type = "lowpass";
        f.frequency.value = type === "sine" ? 2000 : 1100;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(v, t + att);
        g.gain.setValueAtTime(v, t + Math.max(att, dur - att));
        g.gain.linearRampToValueAtTime(0.0001, t + dur);
        f.connect(g); g.connect(this.bus);
        const per = 1 / (midis.length * 2);
        midis.forEach((m) => {
            [-7, 7].forEach((detune) => {
                const o = ctx.createOscillator(), og = ctx.createGain();
                o.type = type;
                o.frequency.value = mtof(m);
                o.detune.value = detune;
                og.gain.value = per;
                o.connect(og); og.connect(f);
                o.start(t); o.stop(t + dur + 0.05);
            });
        });
    }

    keys(t, midi, dur, v = 0.2) {
        const ctx = this.ctx;
        const f = ctx.createBiquadFilter(), g = ctx.createGain();
        f.type = "lowpass";
        f.frequency.value = 2800;
        g.gain.setValueAtTime(v, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        f.connect(g); g.connect(this.bus);
        [[1, 1], [2, 0.3]].forEach(([mult, amp]) => {
            const o = ctx.createOscillator(), og = ctx.createGain();
            o.type = "sine";
            o.frequency.value = mtof(midi) * mult;
            og.gain.value = amp;
            o.connect(og); og.connect(f);
            o.start(t); o.stop(t + dur + 0.05);
        });
    }

    bell(t, midi, dur, v = 0.12) {
        const ctx = this.ctx;
        const g = ctx.createGain();
        g.gain.setValueAtTime(v, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        g.connect(this.bus);
        [[1, 1], [2.76, 0.3], [5.4, 0.1]].forEach(([mult, amp]) => {
            const o = ctx.createOscillator(), og = ctx.createGain();
            o.type = "sine";
            o.frequency.value = mtof(midi) * mult;
            og.gain.value = amp;
            o.connect(og); og.connect(g);
            o.start(t); o.stop(t + dur + 0.05);
        });
    }
}

/* =========================================================
   ESTILOS MUSICALES (cada uno define qué suena en cada paso)
   s = paso 0-15 dentro del compás · sd = duración de un paso
   ========================================================= */
const STYLES = {
    /* Motivación: EDM potente */
    edm(E, { s, t, sd, bar, sec, chord, bass, rnd, pent }) {
        if (s === 0) E.pad(t, chord.map((n) => n + 12), sd * 16, 0.32, "sawtooth");
        if (sec === "outro") { if (s % 4 === 2) E.hat(t, 0.4, true); return; }
        if (s % 4 === 2) E.hat(t, 0.5, true);
        if (sec === "intro") { if (s % 2 === 0) E.hat(t, 0.25); return; }

        if (s % 4 === 0) E.kick(t, 1);
        if (s === 4 || s === 12) E.clap(t, 0.8);
        if (s % 2 === 0 && s % 4 !== 0) E.bass(t, bass, sd * 1.7, "sawtooth", 700, 0.5);

        const seq = [0, 2, 1, 2, 0, 2, 1, 2];
        E.lead(t, chord[seq[s % 8] % chord.length] + 12, sd * 0.85, "square", 0.07, 2600);

        if (bar >= 8 && s % 4 === 0 && rnd(bar * 16 + s) > 0.35) {
            E.lead(t, pent[Math.floor(rnd(bar * 16 + s + 3) * pent.length)], sd * 3, "sawtooth", 0.1, 3500);
        }
    },

    /* Relax: lo-fi hip hop */
    lofi(E, { s, t, sd, bar, sec, chord, bass, rnd, pent }) {
        if (s === 0 || s === 7 || s === 10) {
            chord.forEach((n, i) => E.keys(t + i * 0.012, n, sd * (s === 0 ? 7 : 4), 0.2));
        }
        if (s === 0) E.bass(t, bass, sd * 6, "sine", 300, 0.8);
        if (s === 10) E.bass(t, bass + (rnd(bar) > 0.5 ? 7 : 0), sd * 4, "sine", 300, 0.7);
        if (sec === "outro") return;
        if (s % 2 === 0) E.hat(t, 0.15 + rnd(bar * 16 + s) * 0.2);
        if (sec === "main") {
            if (s === 0 || s === 10) E.kick(t, 0.75);
            if (s === 4 || s === 12) E.snare(t, 0.45);
            if (s % 2 === 0 && rnd(bar * 16 + s + 20) > 0.7) {
                E.keys(t, pent[Math.floor(rnd(bar * 16 + s + 5) * pent.length)] + 12, sd * 3, 0.13);
            }
        }
    },

    /* Gaming: chiptune 8-bit */
    chip(E, { s, t, sd, bar, sec, chord, bass, rnd, pent }) {
        if (sec === "outro") { if (s % 4 === 0) E.lead(t, chord[0] + 12, sd * 3, "square", 0.1, 3000); return; }
        E.lead(t, bass + (s % 4 === 0 ? 12 : 24), sd * 1.8, "triangle", 0.35, 1500);
        const seq = [0, 1, 2, 1, 0, 2, 1, 2];
        E.lead(t, chord[seq[s % 8] % chord.length] + 12, sd * 0.8, "square", 0.08, 5000);
        if (s % 2 === 1) E.hat(t, 0.25);
        if (sec === "intro") return;
        if (s % 8 === 0 || s === 10) E.kick(t, 0.6);
        if (s === 4 || s === 12) E.snare(t, 0.4);
        if (s % 2 === 0 && rnd(bar * 16 + s) > 0.45) {
            E.lead(t, pent[Math.floor(rnd(bar * 16 + s + 7) * pent.length)] + 12, sd * 1.8, "square", 0.1, 6000);
        }
    },

    /* Estudio: ambient suave */
    ambient(E, { s, t, sd, bar, sec, chord, bass, rnd, pent }) {
        if (s === 0) {
            E.pad(t, chord, sd * 16.5, 0.38, "sine", 1.2);
            E.pad(t, chord.map((n) => n + 12), sd * 16.5, 0.2, "triangle", 1.2);
            E.bass(t, bass, sd * 16, "sine", 200, 0.5);
        }
        if (sec !== "outro" && s % 2 === 0 && rnd(bar * 16 + s) > 0.78) {
            E.lead(t, pent[Math.floor(rnd(bar * 16 + s + 11) * pent.length)] + 12, sd * 5, "sine", 0.1, 2500);
        }
        if (sec === "main" && s % 8 === 0) E.kick(t, 0.18);
    },

    /* Dormir: pads lentos y campanas */
    sleep(E, { s, t, sd, bar, sec, chord, bass, rnd, pent }) {
        if (s === 0) {
            E.pad(t, chord, sd * 16.5, 0.4, "sine", 2.0);
            E.pad(t, chord.map((n) => n + 12), sd * 16.5, 0.15, "triangle", 2.0);
            E.bass(t, bass, sd * 16, "sine", 180, 0.45);
        }
        if (sec !== "outro" && (s === 0 || s === 8) && rnd(bar * 16 + s) > 0.4) {
            E.bell(t, pent[Math.floor(rnd(bar * 16 + s + 2) * pent.length)] + 12, sd * 10, 0.13);
        }
    },

    /* Viajes: synthwave nocturno */
    synthwave(E, { s, t, sd, bar, sec, chord, bass, rnd, pent }) {
        if (s === 0) E.pad(t, chord.map((n) => n + 12), sd * 16, 0.28, "sawtooth", 0.15);
        if (sec === "outro") { if (s % 4 === 0) E.hat(t, 0.25); return; }
        if (s % 2 === 0) E.hat(t, s % 4 === 2 ? 0.45 : 0.25);
        if (sec === "intro") return;

        if (s === 0 || s === 8) E.kick(t, 0.95);
        if (s === 10 && bar % 2) E.kick(t, 0.7);
        if (s === 4 || s === 12) { E.snare(t, 0.7); E.clap(t, 0.45); }
        if (s % 2 === 0) E.bass(t, bass, sd * 1.8, "sawtooth", 450, 0.45);

        E.lead(t, chord[[0, 1, 2, 1][s % 4] % chord.length] + 12, sd * 0.9, "sawtooth", 0.07, 2200);

        if (bar >= 8 && s % 8 === 0 && rnd(bar * 16 + s) > 0.3) {
            E.lead(t, pent[Math.floor(rnd(bar * 16 + s + 9) * pent.length)] + 12, sd * 6, "sawtooth", 0.09, 2800);
        }
    },
};

/* =========================================================
   INTERFAZ
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    const $ = (id) => document.getElementById(id);

    const audio = $("audio");          // solo para canciones con "src" (mp3)
    const synth = new SynthEngine();   // canciones generadas
    const grid = $("trackGrid");
    const player = $("player");
    const playIcon = $("playIcon");
    const btnPlay = $("btnPlay");
    const progress = $("progress");
    const volume = $("volume");
    const toast = $("toast");

    let currentId = -1;
    let activeCat = null;
    let seeking = false;
    let toastTimer;

    const esc = (s) =>
        String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    const fmt = (s) => {
        if (!Number.isFinite(s)) return "0:00";
        return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    };

    const setFill = (input) => {
        const pct = ((input.value - input.min) / (input.max - input.min)) * 100;
        input.style.setProperty("--p", `${pct}%`);
    };

    const showToast = (msg) => {
        toast.textContent = msg;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
    };

    /* ---------- Menú móvil ---------- */
    const sidebar = $("sidebar");
    const menuToggle = $("menuToggle");
    const setMenu = (open) => {
        sidebar.classList.toggle("open", open);
        menuToggle.setAttribute("aria-expanded", String(open));
    };
    menuToggle.addEventListener("click", () => setMenu(!sidebar.classList.contains("open")));
    sidebar.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

    $("year").textContent = new Date().getFullYear();

    /* ---------- Ecualizador decorativo del hero ---------- */
    const heroEq = $("heroEq");
    for (let i = 0; i < 28; i++) {
        const bar = document.createElement("span");
        bar.style.setProperty("--i", i);
        bar.style.height = `${35 + Math.round(Math.abs(Math.sin(i * 0.7)) * 65)}%`;
        heroEq.appendChild(bar);
    }

    /* ---------- Aparición al hacer scroll ---------- */
    const revealObserver = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
            if (e.isIntersecting) { e.target.classList.add("visible"); revealObserver.unobserve(e.target); }
        }),
        { threshold: 0.12 }
    );
    const observeReveals = (root = document) =>
        root.querySelectorAll(".reveal:not(.visible)").forEach((el) => revealObserver.observe(el));

    /* ---------- Enlace activo según scroll ---------- */
    const links = document.querySelectorAll(".menu a");
    const sections = [...links].map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    const navObserver = new IntersectionObserver(
        (entries) => entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
        }),
        { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => navObserver.observe(s));

    /* ---------- Favoritos ---------- */
    const STORAGE_KEY = "mzzroc:favoritos";
    const favList = $("favoritosLista");
    const favEmpty = $("favoritosVacio");

    const loadFavs = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; } };
    const saveFavs = (items) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* sin almacenamiento */ } };
    let favorites = loadFavs();

    const renderFavs = () => {
        favList.innerHTML = "";
        favorites.forEach((name) => {
            const li = document.createElement("li");
            li.textContent = name;
            favList.appendChild(li);
        });
        favEmpty.hidden = favorites.length > 0;
        grid.querySelectorAll(".fav-btn").forEach((btn) => {
            const title = TRACKS[btn.closest(".card-track").dataset.id].title;
            btn.setAttribute("aria-pressed", String(favorites.includes(title)));
        });
    };

    /* ---------- Canciones ---------- */
    const showMore = $("showMore");
    let showAll = false;

    const isPlayable = (id) => !TRACKS[id].url;
    const visibleIds = () =>
        TRACKS.map((t, id) => id).filter((id) => !activeCat || TRACKS[id].cat === activeCat);

    /* Canciones que suenan en la web (para siguiente / anterior) */
    const playableIds = () => {
        const list = visibleIds().filter(isPlayable);
        return list.length ? list : TRACKS.map((t, id) => id).filter(isPlayable);
    };

    /* Sin filtro: muestra 2 canciones por categoría hasta pulsar "Ver todas" */
    const shownIds = () => {
        const all = visibleIds();
        if (activeCat || showAll) return all;
        const seen = {};
        return all.filter((id) => {
            const cat = TRACKS[id].cat;
            seen[cat] = (seen[cat] || 0) + 1;
            return seen[cat] <= 2;
        });
    };

    const renderTracks = () => {
        const all = visibleIds();
        const ids = shownIds();
        showMore.hidden = !!activeCat || showAll || ids.length >= all.length;
        if (!ids.length) {
            grid.innerHTML = '<p class="empty-state">No hay canciones en esta categoría todavía.</p>';
            return;
        }

        grid.innerHTML = ids.map((id, n) => {
            const t = TRACKS[id];
            const meta = CATEGORY_META[t.cat] || { label: "", icon: "i-music" };
            const link = !!t.url;
            return `
            <article class="card card-track reveal${link ? " card-link" : ""}" data-id="${id}" style="--d:${(n % 6) * 0.07}s">
                <div class="cover cover-${(id % 6) + 1}">
                    <svg class="icon icon-xl"><use href="#${meta.icon}"/></svg>
                    <span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                    <button type="button" class="play-overlay" aria-label="${link ? "Abrir" : "Reproducir"} ${esc(t.title)}${link ? " en YouTube" : ""}">
                        <svg class="icon${link ? "" : " icon-fill"}"><use href="#${link ? "i-ext" : "i-play"}"/></svg>
                    </button>
                </div>
                <h3>${esc(t.title)}</h3>
                <p>${esc(t.artist)} · ${esc(t.style)}</p>
                <button type="button" class="fav-btn" aria-pressed="false" aria-label="Añadir ${esc(t.title)} a favoritos">
                    <svg class="icon"><use href="#i-heart"/></svg>
                </button>
            </article>`;
        }).join("");

        observeReveals(grid);
        renderFavs();
        updateUI();
    };

    /* ---------- Filtro por categoría ---------- */
    const catButtons = document.querySelectorAll(".card-category");
    const filterClear = $("filterClear");

    const setCategory = (cat) => {
        activeCat = cat;
        catButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === cat)));
        filterClear.hidden = !cat;
        if (cat) filterClear.textContent = `${CATEGORY_META[cat].label} ✕ Quitar filtro`;
        renderTracks();
    };

    catButtons.forEach((btn) =>
        btn.addEventListener("click", () => {
            setCategory(activeCat === btn.dataset.cat ? null : btn.dataset.cat);
            $("tendencias").scrollIntoView({ behavior: "smooth" });
        })
    );
    filterClear.addEventListener("click", () => setCategory(null));
    showMore.addEventListener("click", () => { showAll = true; renderTracks(); });

    /* ---------- Reproductor ---------- */
    const isSynth = () => currentId !== -1 && !!TRACKS[currentId].synth;
    const curTime = () => (isSynth() ? synth.currentTime : audio.currentTime || 0);
    const curDur = () => (isSynth() ? synth.duration : audio.duration);
    const isPaused = () => currentId === -1 || (isSynth() ? synth.paused : audio.paused);

    function updateUI() {
        const playing = !isPaused();
        player.classList.toggle("playing", playing);
        playIcon.setAttribute("href", playing ? "#i-pause" : "#i-play");
        btnPlay.setAttribute("aria-label", playing ? "Pausar" : "Reproducir");

        grid.querySelectorAll(".card-track").forEach((card) => {
            const current = Number(card.dataset.id) === currentId;
            card.classList.toggle("is-playing", current && playing);
            if (!card.classList.contains("card-link")) {
                card.querySelector(".play-overlay use").setAttribute("href", current && playing ? "#i-pause" : "#i-play");
            }
        });
    }

    const loadTrack = (id) => {
        const t = TRACKS[id];
        if (currentId !== -1) { synth.pause(); audio.pause(); }
        currentId = id;

        if (t.synth) synth.load(t.synth);
        else audio.src = t.src;

        $("playerTitle").textContent = t.title;
        $("playerArtist").textContent = `${t.artist} · ${t.style}`;
        progress.value = 0;
        setFill(progress);
        $("timeCurrent").textContent = "0:00";
        $("timeTotal").textContent = t.synth ? fmt(synth.duration) : "0:00";

        if ("mediaSession" in navigator) {
            navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist, album: "MZZROC Music" });
        }
    };

    const startPlayback = () => {
        if (isSynth()) {
            try { synth.play(); } catch { showToast("Tu navegador no soporta la síntesis de audio."); }
            updateUI();
        } else {
            audio.play().catch(() => { showToast(`No se pudo reproducir ${TRACKS[currentId].src}`); updateUI(); });
        }
    };

    const playTrack = (id) => {
        if (id !== currentId) loadTrack(id);
        startPlayback();
    };

    const togglePlay = () => {
        if (currentId === -1) {
            const first = playableIds()[0];
            if (first !== undefined) playTrack(first);
            return;
        }
        if (isPaused()) startPlayback();
        else { (isSynth() ? synth : audio).pause(); updateUI(); }
    };

    const step = (dir) => {
        const ids = playableIds();
        if (!ids.length) return;
        const pos = ids.indexOf(currentId);
        const next = pos === -1 ? ids[0] : ids[(pos + dir + ids.length) % ids.length];
        playTrack(next);
    };

    /* Progreso (sondeo cada 200 ms: sirve para mp3 y canciones sintetizadas) */
    setInterval(() => {
        if (currentId === -1) return;
        const d = curDur();
        if (d && Number.isFinite(d)) {
            if (!seeking) progress.value = (curTime() / d) * 1000;
            setFill(progress);
            $("timeCurrent").textContent = fmt(curTime());
            $("timeTotal").textContent = fmt(d);
        }
        if (isSynth() && synth.finished) step(1);
    }, 200);

    /* Eventos del <audio> (mp3) */
    audio.addEventListener("play", updateUI);
    audio.addEventListener("pause", updateUI);
    audio.addEventListener("ended", () => step(1));
    audio.addEventListener("error", () => {
        if (currentId !== -1 && !isSynth()) showToast(`No se encontró ${TRACKS[currentId].src}`);
        updateUI();
    });

    /* Controles */
    btnPlay.addEventListener("click", togglePlay);
    $("btnPrev").addEventListener("click", () => step(-1));
    $("btnNext").addEventListener("click", () => step(1));
    $("heroPlay").addEventListener("click", togglePlay);

    progress.addEventListener("pointerdown", () => { seeking = true; });
    progress.addEventListener("pointerup", () => { seeking = false; });
    progress.addEventListener("input", () => {
        const d = curDur();
        if (d && Number.isFinite(d)) {
            const t = (progress.value / 1000) * d;
            if (isSynth()) synth.seek(t);
            else audio.currentTime = t;
        }
        setFill(progress);
    });

    volume.addEventListener("input", () => {
        const v = Number(volume.value);
        audio.volume = v;
        synth.setVolume(v);
        setFill(volume);
    });
    audio.volume = synth.volume = Number(volume.value);
    setFill(volume);
    setFill(progress);

    /* Teclas multimedia */
    if ("mediaSession" in navigator) {
        navigator.mediaSession.setActionHandler("play", togglePlay);
        navigator.mediaSession.setActionHandler("pause", togglePlay);
        navigator.mediaSession.setActionHandler("previoustrack", () => step(-1));
        navigator.mediaSession.setActionHandler("nexttrack", () => step(1));
    }

    /* Clicks en tarjetas (delegación de eventos) */
    grid.addEventListener("click", (e) => {
        const card = e.target.closest(".card-track");
        if (!card) return;
        const id = Number(card.dataset.id);

        if (e.target.closest(".fav-btn")) {
            const title = TRACKS[id].title;
            favorites = favorites.includes(title) ? favorites.filter((f) => f !== title) : [...favorites, title];
            saveFavs(favorites);
            renderFavs();
            return;
        }

        if (e.target.closest(".cover")) {
            if (TRACKS[id].url) {
                window.open(TRACKS[id].url, "_blank", "noopener,noreferrer");
                return;
            }
            if (id === currentId) togglePlay();
            else playTrack(id);
        }
    });

    /* ---------- Inicio ---------- */
    observeReveals();
    renderTracks();
});