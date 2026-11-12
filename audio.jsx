// audio.jsx — generative Web Audio score, fully synced to the timeline.
//
// Nothing here is a recorded/sampled track: everything is synthesized live so it
// is copyright-clean and stays in sync with play / pause / scrub. A warm evolving
// pad bed (A/D-major family, to match the optimistic olive brand) shifts harmony
// by section, a sub bass anchors the root, and one-shot synth cues fire on the key
// beats (chevron whooshes, title chimes, the brand reveal, chat-bubble pops,
// chapter swooshes, the money-payoff sparkle, the end-card resolve).
//
// Exposes <AudioScore/> to window — drop it inside the Stage so it can read the
// timeline via useTimeline().

const AUDIO_OLIVE = '#272B00';

// ── tiny DSP helpers ─────────────────────────────────────────────────────────
function makeIR(ctx, seconds = 2.6, decay = 2.4) {
  const rate = ctx.sampleRate, len = Math.floor(rate * seconds);
  const buf = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}
function makeNoise(ctx, seconds = 0.7) {
  const rate = ctx.sampleRate, len = Math.floor(rate * seconds);
  const buf = ctx.createBuffer(1, len, rate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  return src;
}

// note frequencies (A4 = 440, equal temperament)
const F = {
  D2: 73.42, F2: 87.31, Fs2: 92.50, A2: 110.0, B2: 123.47, Cs3: 138.59,
  D3: 146.83, E3: 164.81, Fs3: 185.0, A3: 220.0, B3: 246.94, Cs4: 277.18,
  D4: 293.66, E4: 329.63, Fs4: 369.99, A4: 440.0, B4: 493.88, Cs5: 554.37,
  D5: 587.33, E5: 659.25, Fs5: 739.99, A5: 880.0, B5: 987.77, Cs6: 1108.73,
};

// ── the synth engine (plain object, built lazily on first gesture) ────────────
function createEngine() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctx();

  // global gate — everything passes through here; ramped by play/pause/mute
  const master = ctx.createGain();
  master.gain.value = 0.0001;
  master.connect(ctx.destination);

  // reverb send/return around a shared bus
  const bus = ctx.createGain();
  const dry = ctx.createGain(); dry.gain.value = 0.78;
  const wet = ctx.createGain(); wet.gain.value = 0.5;
  const conv = ctx.createConvolver(); conv.buffer = makeIR(ctx, 3.4, 2.8);
  bus.connect(dry).connect(master);
  bus.connect(conv).connect(wet).connect(master);

  // ── pad: 4 voices, each two slightly-detuned oscillators (chorus) ──
  // kept low — it's a bed under the rhythm, not the lead
  const padGain = ctx.createGain(); padGain.gain.value = 0.15;
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = 'lowpass'; padFilter.frequency.value = 520; padFilter.Q.value = 0.4;
  padGain.connect(padFilter).connect(bus);

  // slow filter LFO for gentle movement
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 220;
  lfo.connect(lfoGain).connect(padFilter.frequency); lfo.start();

  const voices = [];
  for (let i = 0; i < 4; i++) {
    const vg = ctx.createGain(); vg.gain.value = 0.2; vg.connect(padGain);
    const o1 = ctx.createOscillator(); o1.type = 'triangle'; o1.detune.value = -5;
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.detune.value = 6;
    o1.connect(vg); o2.connect(vg); o1.start(); o2.start();
    voices.push({ o1, o2 });
  }

  // ── sub bass ──
  const bassGain = ctx.createGain(); bassGain.gain.value = 0.0;
  bassGain.connect(bus);
  const bassOsc = ctx.createOscillator(); bassOsc.type = 'sine';
  bassOsc.connect(bassGain); bassOsc.start();

  // ── "air" shimmer voice (high sine), faded in for reveal/payoff ──
  const airGain = ctx.createGain(); airGain.gain.value = 0.0;
  airGain.connect(bus);
  const airOsc = ctx.createOscillator(); airOsc.type = 'sine';
  airOsc.connect(airGain); airOsc.start();

  // ── SFX bus ──
  const sfxBus = ctx.createGain(); sfxBus.gain.value = 0.5;
  sfxBus.connect(bus);

  // ── percussion bus — drier than the pads, just a touch of room ──
  const percBus = ctx.createGain(); percBus.gain.value = 0.9;
  percBus.connect(master);
  const percSend = ctx.createGain(); percSend.gain.value = 0.12;
  percBus.connect(percSend).connect(conv);

  // ── melody (pluck) bus — runs through the reverb for a little shimmer ──
  const melBus = ctx.createGain(); melBus.gain.value = 0.5;
  melBus.connect(bus);

  function setChord(freqs, bass, air = 0) {
    const t = ctx.currentTime, tau = 0.7;
    voices.forEach((v, i) => {
      const f = freqs[i % freqs.length];
      v.o1.frequency.setTargetAtTime(f, t, tau);
      v.o2.frequency.setTargetAtTime(f, t, tau);
    });
    bassOsc.frequency.setTargetAtTime(bass, t, tau);
    bassGain.gain.setTargetAtTime(0.18, t, 0.6);
    airOsc.frequency.setTargetAtTime(freqs[freqs.length - 1] * 2, t, tau);
    airGain.gain.setTargetAtTime(air * 0.022, t, 1.2);
  }

  return { ctx, master, bus, sfxBus, percBus, melBus, setChord };
}

// ── one-shot synth cues (all route through sfxBus → master gate) ──────────────
function sfxBell(eng, base, { gain = 0.28, dur = 1.5, when = null } = {}) {
  const { ctx, sfxBus } = eng;
  const t = when == null ? ctx.currentTime : when;
  const partials = [1, 2.01, 3.0, 4.18], amps = [1, 0.5, 0.28, 0.14];
  partials.forEach((p, i) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = base * p;
    const g = ctx.createGain();
    o.connect(g).connect(sfxBus);
    const d = dur * (1 - i * 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain * amps[i], t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.start(t); o.stop(t + d + 0.1);
  });
}

function sfxWhoosh(eng, dir = 1, { gain = 0.42 } = {}) {
  const { ctx, sfxBus } = eng, t = ctx.currentTime;
  const noise = makeNoise(ctx, 0.7);
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9;
  const g = ctx.createGain();
  noise.connect(bp).connect(g).connect(sfxBus);
  bp.frequency.setValueAtTime(dir > 0 ? 380 : 1900, t);
  bp.frequency.exponentialRampToValueAtTime(dir > 0 ? 2300 : 460, t + 0.42);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.09);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
  noise.start(t); noise.stop(t + 0.7);
}

function sfxPop(eng, freq = 520, { gain = 0.32 } = {}) {
  const { ctx, sfxBus } = eng, t = ctx.currentTime;
  const o = ctx.createOscillator(); o.type = 'sine';
  const g = ctx.createGain();
  o.connect(g).connect(sfxBus);
  o.frequency.setValueAtTime(freq * 1.6, t);
  o.frequency.exponentialRampToValueAtTime(freq, t + 0.07);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
  o.start(t); o.stop(t + 0.24);
  // tiny click body so it reads like a UI bubble
  const c = makeNoise(ctx, 0.04), cf = ctx.createBiquadFilter(), cg = ctx.createGain();
  cf.type = 'highpass'; cf.frequency.value = 1600;
  c.connect(cf).connect(cg).connect(sfxBus);
  cg.gain.setValueAtTime(gain * 0.4, t);
  cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  c.start(t); c.stop(t + 0.05);
}

function sfxTick(eng, { gain = 0.16 } = {}) {
  const { ctx, sfxBus } = eng, t = ctx.currentTime;
  const n = makeNoise(ctx, 0.05), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 1.2;
  n.connect(f).connect(g).connect(sfxBus);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  n.start(t); n.stop(t + 0.06);
}

function sfxSparkle(eng) {
  const { ctx } = eng, t0 = ctx.currentTime;
  // soft, unhurried — stays low so the payoff feels warm rather than triumphant
  const notes = [F.A3, F.Cs4, F.E4, F.A4];
  notes.forEach((f, i) => sfxBell(eng, f, { gain: 0.13, dur: 1.8, when: t0 + i * 0.16 }));
}

function sfxChimeChord(eng, freqs, { gain = 0.24, dur = 1.8 } = {}) {
  freqs.forEach((f, i) => sfxBell(eng, f, { gain, dur, when: eng.ctx.currentTime + i * 0.03 }));
}

// ── rhythm section: drum / melody / bass voices ───────────────────────────────
function hitKick(eng, t, gain = 0.9) {
  const { ctx, percBus } = eng;
  const o = ctx.createOscillator(); o.type = 'sine';
  const g = ctx.createGain();
  o.connect(g).connect(percBus);
  o.frequency.setValueAtTime(135, t);
  o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
  o.start(t); o.stop(t + 0.3);
}

function hitHat(eng, t, gain = 0.12) {
  const { ctx, percBus } = eng;
  const n = makeNoise(ctx, 0.05);
  const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7200;
  const g = ctx.createGain();
  n.connect(f).connect(g).connect(percBus);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  n.start(t); n.stop(t + 0.06);
}

function hitClap(eng, t, gain = 0.42) {
  const { ctx, percBus } = eng;
  const n = makeNoise(ctx, 0.22);
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 0.7;
  const g = ctx.createGain();
  n.connect(f).connect(g).connect(percBus);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
  n.start(t); n.stop(t + 0.2);
}

function hitPluck(eng, t, freq, gain = 0.16, dur = 0.45) {
  const { ctx, melBus } = eng;
  const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq;
  const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq * 2;
  const g2 = ctx.createGain(); g2.gain.value = 0.28;
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2800; f.Q.value = 0.5;
  o.connect(g); o2.connect(g2).connect(g);
  g.connect(f).connect(melBus);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
}

function hitBass(eng, t, freq, gain = 0.3) {
  const { ctx, percBus } = eng;
  const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq;
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 620;
  o.connect(g).connect(f).connect(percBus);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  o.start(t); o.stop(t + 0.42);
}

// ── groove config ─────────────────────────────────────────────────────────────
// A laid-back ~90 BPM beat that runs under the chat section, fading in/out.
const BPM = 90;
const STEP = (60 / BPM) / 4;        // sixteenth-note length in seconds (~0.167s)
const RHYTHM_START = 26.2;          // beat drops as the chat begins
const RHYTHM_END = 67.0;            // beat lifts before the resolve / end card
const RHYTHM_FADE = 3.0;            // seconds of fade-in and fade-out

// 16-step (one-bar) drum patterns
const KICK = [0, 6, 8, 11];         // a little syncopation so it bounces
const CLAP = [4, 12];               // backbeat
const HAT  = [0, 2, 4, 6, 8, 10, 12, 14];
const HAT_ACCENT = [2, 6, 10, 14];  // offbeat hats sit louder
const BASS = [0, 8, 11];            // follows the kick's downbeats

// 32-step (two-bar) pentatonic riff — null = rest. Works over both the A and D chords.
const MELODY = [
  'A4', null, null, 'E4',  null, 'Fs4', null, null,  'A4', null, 'Cs5', null,  null, 'B4', null, null,
  'A4', null, null, 'Cs5', null, 'B4', null, null,   'Fs4', null, 'E4', null,   null, null, 'A4', null,
];

function scheduleStep(eng, k, when, env, rootBass) {
  const s16 = ((k % 16) + 16) % 16;
  const s32 = ((k % 32) + 32) % 32;
  if (KICK.includes(s16)) hitKick(eng, when, 0.85 * env);
  if (CLAP.includes(s16)) hitClap(eng, when, 0.34 * env);
  if (HAT.includes(s16)) hitHat(eng, when, (HAT_ACCENT.includes(s16) ? 0.13 : 0.07) * env);
  if (BASS.includes(s16)) hitBass(eng, when, rootBass * 2, 0.26 * env);
  const mn = MELODY[s32];
  if (mn) hitPluck(eng, when, F[mn], 0.15 * env, STEP * 3.2);
}


// ── harmony per timeline section ──────────────────────────────────────────────
// Returns { key, chord:[4 freqs], bass, air } — key is the change-detection token.
function harmonyFor(time) {
  if (time < 9.2)  return { key: 'intro',   chord: [F.Fs3, F.A3, F.Cs4, F.E4], bass: F.Fs2, air: 0 };
  if (time < 20.4) return { key: 'tension', chord: [F.B3, F.D4, F.Fs4, F.A4],  bass: F.B2,  air: 0 };
  if (time < 26.2) return { key: 'reveal',  chord: [F.A3, F.Cs4, F.Fs4, F.A4],  bass: F.D2,  air: 0.6 };
  if (time < 60.4) {
    // steady warm onboarding — alternate two close chords every 8s for gentle motion
    const phase = Math.floor((time - 26.2) / 8) % 2;
    return phase === 0
      ? { key: 'chatA', chord: [F.A3, F.Cs4, F.E4, F.B4],  bass: F.A2, air: 0.18 }
      : { key: 'chatD', chord: [F.A3, F.D4, F.Fs4, F.B4],  bass: F.D3, air: 0.18 };
  }
  if (time < 68.4) return { key: 'money',   chord: [F.D4, F.Fs4, F.A4, F.D5],  bass: F.D2,  air: 0.7 };
  return { key: 'resolve', chord: [F.E3, F.A3, F.Cs4, F.E4], bass: F.A2, air: 0.3 };
}

// ── cue list: { t (timeline seconds), fn } ────────────────────────────────────
const PITCH_USER = F.B4;     // crisp, higher — outgoing user bubbles
const PITCH_MAYORA = F.E4;   // warmer, lower — Mayora replies
const CUES = [
  // chevron flights
  { t: 4.6,   fn: (e) => sfxWhoosh(e, 1) },
  { t: 20.4,  fn: (e) => { sfxWhoosh(e, 1, { gain: 0.3 }); sfxChimeChord(e, [F.A3, F.Cs4, F.Fs4], { gain: 0.15, dur: 2.4 }); } }, // brand reveal
  { t: 24.4,  fn: (e) => sfxWhoosh(e, -1, { gain: 0.34 }) },
  { t: 47.15, fn: (e) => sfxWhoosh(e, 1, { gain: 0.3 }) },
  { t: 50.55, fn: (e) => sfxWhoosh(e, 1, { gain: 0.3 }) },
  { t: 54.15, fn: (e) => sfxWhoosh(e, 1, { gain: 0.3 }) },
  // title chimes
  { t: 9.2,   fn: (e) => sfxBell(e, F.A4, { gain: 0.16, dur: 1.6 }) },
  { t: 14.5,  fn: (e) => sfxBell(e, F.Fs4, { gain: 0.16, dur: 1.6 }) },
  // chat bubbles (appear times already include the +6.6 SHIFT)
  { t: 26.2,  fn: (e) => sfxPop(e, PITCH_USER) },   // u_hola
  { t: 27.6,  fn: (e) => sfxPop(e, PITCH_MAYORA) }, // m_intro
  { t: 31.8,  fn: (e) => sfxPop(e, PITCH_USER) },   // u_name
  { t: 37.9,  fn: (e) => sfxPop(e, PITCH_MAYORA) }, // m_tellme
  { t: 41.0,  fn: (e) => sfxPop(e, PITCH_USER) },   // u_flow
  { t: 44.2,  fn: (e) => sfxPop(e, PITCH_MAYORA) }, // m_under
  { t: 48.0,  fn: (e) => sfxPop(e, PITCH_MAYORA) }, // m_oauth
  { t: 51.4,  fn: (e) => sfxPop(e, PITCH_MAYORA) }, // m_learn
  { t: 55.0,  fn: (e) => sfxPop(e, PITCH_MAYORA) }, // m_ready
  { t: 58.2,  fn: (e) => sfxPop(e, PITCH_USER) },   // u_profit
  // chapter dividers — soft ticks
  { t: 47.4,  fn: (e) => sfxTick(e) },
  { t: 50.8,  fn: (e) => sfxTick(e) },
  { t: 54.4,  fn: (e) => sfxTick(e) },
  // money payoff — sparkle instead of a plain pop
  { t: 60.4,  fn: (e) => sfxSparkle(e) },
  // end card — gentle resolve chime
  { t: 71.9,  fn: (e) => sfxChimeChord(e, [F.A3, F.Cs4, F.E4], { gain: 0.13, dur: 2.6 }) },
];

// ── React glue ────────────────────────────────────────────────────────────────
const RENDER_MODE = /[?&]render=1/.test(location.search);

function SpeakerIcon({ muted }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
      {muted ? (
        <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      ) : (
        <React.Fragment>
          <path d="M16.5 8.5a5 5 0 0 1 0 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M19 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </React.Fragment>
      )}
    </svg>
  );
}

function MuteButton({ muted, armed, onClick }) {
  const [hover, setHover] = React.useState(false);
  const showHint = !muted && !armed; // sound on, but waiting for a gesture to start
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      title={muted ? 'Sound off — click to enable' : (armed ? 'Sound on — click to mute' : 'Click to start sound')}
      style={{
        position: 'fixed', top: 16, right: 16, zIndex: 2147483000,
        display: 'flex', alignItems: 'center', gap: 8,
        height: 40, padding: showHint ? '0 14px 0 12px' : '0 10px',
        borderRadius: 20,
        border: '1px solid rgba(39,43,0,0.16)',
        background: hover ? '#fff' : 'rgba(255,255,255,0.86)',
        color: AUDIO_OLIVE,
        cursor: 'pointer',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 13, fontWeight: 560, letterSpacing: '-0.01em',
        boxShadow: '0 4px 14px rgba(39,43,0,0.12)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        transition: 'background 140ms, padding 200ms',
      }}
    >
      <SpeakerIcon muted={muted} />
      {showHint && <span style={{ whiteSpace: 'nowrap' }}>Tap for sound</span>}
    </button>
  );
}

function AudioScore() {
  const { time, playing } = useTimeline();
  const engRef = React.useRef(null);
  const prevTimeRef = React.useRef(time);
  const sectionRef = React.useRef(null);
  const [muted, setMuted] = React.useState(() => {
    try { return localStorage.getItem('mayora-muted') === '1'; } catch { return false; }
  });
  const [armed, setArmed] = React.useState(false);

  const ensure = React.useCallback(() => {
    if (RENDER_MODE) return null;
    if (!engRef.current) engRef.current = createEngine();
    const eng = engRef.current;
    if (eng.ctx.state === 'suspended') eng.ctx.resume().then(() => setArmed(eng.ctx.state === 'running'));
    setArmed(eng.ctx.state === 'running');
    return eng;
  }, []);

  // resume audio on the first user gesture (autoplay policy)
  React.useEffect(() => {
    if (RENDER_MODE) return;
    const onGesture = () => ensure();
    window.addEventListener('pointerdown', onGesture);
    window.addEventListener('keydown', onGesture);
    return () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
  }, [ensure]);

  // make sure the engine exists once playback is running
  React.useEffect(() => { if (playing) ensure(); }, [playing, ensure]);

  // initialise chord when the engine becomes audible
  React.useEffect(() => {
    const eng = engRef.current;
    if (eng && armed) {
      const h = harmonyFor(prevTimeRef.current);
      sectionRef.current = h.key;
      eng.setChord(h.chord, h.bass, h.air);
    }
  }, [armed]);

  // global gate follows play/pause + mute
  React.useEffect(() => {
    const eng = engRef.current;
    if (!eng) return;
    const on = playing && !muted;
    const t = eng.ctx.currentTime;
    eng.master.gain.cancelScheduledValues(t);
    eng.master.gain.setTargetAtTime(on ? 0.42 : 0.0001, t, on ? 0.6 : 0.25);
  }, [playing, muted, armed]);

  // per-frame: drive harmony changes + fire cues on forward crossings
  React.useEffect(() => {
    const eng = engRef.current;
    if (eng && armed) {
      const h = harmonyFor(time);
      if (h.key !== sectionRef.current) {
        sectionRef.current = h.key;
        eng.setChord(h.chord, h.bass, h.air);
      }
      const prev = prevTimeRef.current;
      const dt = time - prev;
      if (playing && !muted && dt > 0 && dt < 0.5) {
        for (const c of CUES) if (c.t > prev && c.t <= time) { try { c.fn(eng); } catch (e) {} }

        // step sequencer — schedule any groove steps that fall in this frame window
        const fromT = Math.max(prev, RHYTHM_START);
        const toT = Math.min(time, RHYTHM_END);
        if (toT > fromT) {
          let k = Math.ceil((fromT - RHYTHM_START) / STEP);
          let stepTL = RHYTHM_START + k * STEP;
          while (stepTL <= toT) {
            const env = Math.max(0, Math.min(1,
              (stepTL - RHYTHM_START) / RHYTHM_FADE,
              (RHYTHM_END - stepTL) / RHYTHM_FADE));
            // schedule slightly ahead of now to smooth out frame jitter
            const when = eng.ctx.currentTime + 0.02 + (stepTL - time);
            try { scheduleStep(eng, k, Math.max(eng.ctx.currentTime, when), env, h.bass); } catch (e) {}
            k++; stepTL = RHYTHM_START + k * STEP;
          }
        }
      }
    }
    prevTimeRef.current = time;
  }, [time, playing, muted, armed]);

  React.useEffect(() => {
    try { localStorage.setItem('mayora-muted', muted ? '1' : '0'); } catch {}
  }, [muted]);

  if (RENDER_MODE) return null;

  return ReactDOM.createPortal(
    <MuteButton
      muted={muted}
      armed={armed}
      onClick={() => { const tapToStart = !armed && !muted; ensure(); if (!tapToStart) setMuted((m) => !m); }}
    />,
    document.body
  );
}

window.AudioScore = AudioScore;
