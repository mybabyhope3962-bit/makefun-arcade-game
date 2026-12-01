// All sound is synthesised with WebAudio: no audio files, nothing to load.
// Short bright blips for catches (rising with the streak), a little arpeggio
// when a star is forged, a low thud for a bomb, and a slow pentatonic pluck
// loop under play. The context is created lazily on the first user gesture.

export function createSound() {
  let context = null;
  let master = null;
  let muted = false;
  let musicTimer = 0;
  let musicStep = 0;

  function ensureContext() {
    if (context !== null) return true;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    context = new AudioCtor();
    master = context.createGain();
    master.gain.value = 0.5;
    master.connect(context.destination);
    return true;
  }

  // One oscillator note with a quick attack and an exponential fade.
  function note(frequency, start, duration, type, volume) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  // The scale the pluck loop wanders: a warm major pentatonic around A3.
  const PLUCK_NOTES = [220, 261.63, 329.63, 392, 523.25, 392, 329.63, 261.63];

  return {
    // Called on the first confirm press: browsers only allow audio after one.
    unlock() {
      if (ensureContext() && context.state === 'suspended') context.resume();
    },
    toggleMute() {
      muted = !muted;
      if (master !== null) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted() {
      return muted;
    },
    catchShard(streak) {
      if (context === null || muted) return;
      const base = 520 + Math.min(streak, 3) * 90;
      note(base, context.currentTime, 0.14, 'triangle', 0.22);
    },
    forgeStar() {
      if (context === null || muted) return;
      const now = context.currentTime;
      note(659.25, now, 0.22, 'triangle', 0.2);
      note(783.99, now + 0.07, 0.22, 'triangle', 0.2);
      note(1046.5, now + 0.14, 0.34, 'triangle', 0.22);
    },
    goldShard() {
      if (context === null || muted) return;
      const now = context.currentTime;
      note(880, now, 0.16, 'sine', 0.22);
      note(1318.5, now + 0.06, 0.26, 'sine', 0.2);
    },
    bombHit() {
      if (context === null || muted) return;
      const now = context.currentTime;
      note(96, now, 0.32, 'sawtooth', 0.3);
      note(58, now + 0.03, 0.4, 'square', 0.22);
    },
    shardLost() {
      if (context === null || muted) return;
      note(190, context.currentTime, 0.12, 'sine', 0.1);
    },
    waveStart(wave) {
      if (context === null || muted) return;
      const now = context.currentTime;
      note(392, now, 0.16, 'triangle', 0.16);
      note(523.25, now + 0.09, 0.24, 'triangle', 0.16);
    },
    gameOver() {
      if (context === null || muted) return;
      const now = context.currentTime;
      note(392, now, 0.3, 'triangle', 0.2);
      note(329.63, now + 0.18, 0.3, 'triangle', 0.2);
      note(261.63, now + 0.36, 0.55, 'triangle', 0.22);
    },
    // Advance the background pluck loop; call once a frame while playing.
    tickMusic(dt) {
      if (context === null || muted) return;
      musicTimer -= dt;
      if (musicTimer > 0) return;
      musicTimer = 0.42;
      const pitch = PLUCK_NOTES[musicStep % PLUCK_NOTES.length];
      musicStep += 1;
      note(pitch, context.currentTime, 0.5, 'sine', 0.05);
      if (musicStep % 4 === 0) note(pitch / 2, context.currentTime, 0.8, 'sine', 0.045);
    },
  };
}
