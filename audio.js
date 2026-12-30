// Subway Surf: Taha, Hilal, İrem & İki — Funky Web Audio API Synthesizer
(function () {
  class SurfAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.bgmPlaying = false;
      this.masterGain = null;
      this.bgmGain = null;
      this.sfxGain = null;

      try {
        if (localStorage.getItem('ss_muted') === '1') this.muted = true;
      } catch (_) {}
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.22;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.58;
      this.sfxGain.connect(this.masterGain);
    }

    toggleMute() {
      this.muted = !this.muted;
      try {
        localStorage.setItem('ss_muted', this.muted ? '1' : '0');
      } catch (_) {}
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.03);
      }
      return this.muted;
    }

    _tone(freq, dur, type = 'sine', vol = 0.3, delay = 0, dest = null, slideTo = null) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(25, slideTo), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.015, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(gain);
      gain.connect(dest || this.sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    _noise(dur, vol = 0.25, freq = 1400, delay = 0) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime + delay;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(freq, now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(this.sfxGain);
      src.start(now);
    }

    playClick() {
      this.init();
      this._tone(620, 0.055, 'triangle', 0.22, 0, null, 780);
    }

    playLane() {
      this.init();
      this._noise(0.08, 0.22, 2200);
      this._tone(340, 0.07, 'sine', 0.16, 0, null, 520);
    }

    playJump(superJump = false) {
      this.init();
      this._tone(superJump ? 360 : 280, superJump ? 0.22 : 0.15, 'sine', 0.3, 0, null, superJump ? 920 : 640);
      this._tone(superJump ? 540 : 420, 0.12, 'triangle', 0.16, 0.02, null, superJump ? 1150 : 780);
    }

    playRoll() {
      this.init();
      this._noise(0.11, 0.2, 700);
      this._tone(320, 0.12, 'triangle', 0.2, 0, null, 140);
    }

    playCoin(streak = 0) {
      this.init();
      const notes = [659.25, 739.99, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.5];
      const base = notes[streak % notes.length];
      this._tone(base, 0.09, 'sine', 0.26, 0);
      this._tone(base * 1.5, 0.11, 'triangle', 0.16, 0.04);
    }

    playPowerup() {
      this.init();
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        this._tone(n, 0.12, 'triangle', 0.25, i * 0.05);
      });
    }

    playMeow() {
      this.init();
      this._tone(680, 0.16, 'triangle', 0.22, 0, null, 980);
      this._tone(980, 0.18, 'sine', 0.2, 0.14, null, 620);
    }

    playStumble() {
      this.init();
      this._noise(0.16, 0.35, 500);
      this._tone(180, 0.2, 'sawtooth', 0.28, 0, null, 75);
      setTimeout(() => this.playMeow(), 120);
    }

    playCaught() {
      this.init();
      this._tone(392, 0.16, 'sawtooth', 0.24, 0, null, 349.23);
      this._tone(329.63, 0.18, 'sawtooth', 0.24, 0.16, null, 261.63);
      this._tone(246.94, 0.32, 'sawtooth', 0.26, 0.34, null, 146.83);
      setTimeout(() => this.playMeow(), 240);
    }

    playSmash() {
      this.init();
      this._noise(0.18, 0.38, 850);
      this._tone(200, 0.16, 'square', 0.22, 0, null, 85);
      this._tone(740, 0.12, 'triangle', 0.18, 0.03, null, 1080);
    }

    playFiestaTurbo() {
      this.init();
      // Engine rev + sporty Fiesta horn beep-beep!
      this._tone(95, 0.42, 'sawtooth', 0.32, 0, null, 260);
      this._noise(0.35, 0.26, 420, 0.02);
      this._tone(440, 0.11, 'square', 0.2, 0.12);
      this._tone(554.37, 0.11, 'square', 0.18, 0.12);
      this._tone(440, 0.14, 'square', 0.2, 0.27);
      this._tone(554.37, 0.14, 'square', 0.18, 0.27);
    }

    playGraduation() {
      this.init();
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const times = [0, 0.09, 0.18, 0.28, 0.42, 0.52];
      fanfare.forEach((n, i) => {
        this._tone(n, 0.24, 'triangle', 0.28, times[i]);
        this._tone(n * 0.5, 0.24, 'sine', 0.16, times[i]);
      });
    }

    playJokeBomb() {
      this.init();
      // Comedy rimshot ba-dum-tss + bubbly laugh notes!
      this._tone(160, 0.09, 'triangle', 0.34, 0, null, 90);
      this._tone(120, 0.11, 'triangle', 0.34, 0.12, null, 70);
      this._noise(0.24, 0.32, 4200, 0.25);
      [587.33, 739.99, 659.25, 880, 783.99].forEach((n, i) => {
        this._tone(n, 0.09, 'sine', 0.22, 0.32 + i * 0.07, null, n * 1.12);
      });
    }

    startBGM() {
      this.init();
      if (this.bgmPlaying) return;
      this.bgmPlaying = true;
      this.bgmStep = 0;

      // Upbeat funky Subway Surfers style 16-step groove
      const bass = [130.81, 0, 130.81, 155.56, 174.61, 0, 196.0, 0, 130.81, 0, 155.56, 174.61, 196.0, 0, 233.08, 196.0];
      const lead = [523.25, 0, 622.25, 0, 698.46, 622.25, 523.25, 0, 783.99, 0, 698.46, 622.25, 523.25, 587.33, 622.25, 0];

      const tick = () => {
        if (!this.bgmPlaying) return;
        const idx = this.bgmStep % 16;
        if (this.ctx && this.ctx.state === 'running' && !this.muted) {
          if (bass[idx] > 0) {
            this._tone(bass[idx], 0.16, 'sawtooth', 0.22, 0, this.bgmGain);
          }
          if (lead[idx] > 0) {
            this._tone(lead[idx], 0.14, 'triangle', 0.2, 0, this.bgmGain);
          }
          if (idx % 4 === 2) {
            this._noise(0.05, 0.08, 5000);
          }
        }
        this.bgmStep++;
        this.bgmTimer = setTimeout(tick, 148);
      };
      tick();
    }

    stopBGM() {
      this.bgmPlaying = false;
      if (this.bgmTimer) {
        clearTimeout(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  }

  window.SurfAudio = new SurfAudio();
})();
