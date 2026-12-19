/* =========================================================================
   AUDIO ENGINE:
   - Automatically plays assets/music.mp3 (e.g. Баста — «Там, где нас нет»)
     with smooth fade-in & loop if the file exists!
   - Falls back to cozy 8-bit winter music-box melody if music.mp3 is absent.
   - Keeps crisp 8-bit SFX for clicks, chests, steps, and letter typing.
   ========================================================================= */

window.SoundFX = (function () {
  let ctx = null;
  let muted = false;
  let bgmTimer = null;
  let bgmIndex = 0;
  let mp3Audio = null;
  let mp3Ready = false;
  let mp3Checked = false;
  let unlocked = false;

  const MUSIC_PATH = 'assets/music.mp3';
  const TARGET_VOL = 0.42;

  const MELODY = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.00, 698.46,
    523.25, 659.25, 783.99, 1046.5,
    987.77, 783.99, 659.25, 587.33,
    440.00, 523.25, 659.25, 523.25,
    493.88, 587.33, 783.99, 587.33,
    523.25, 659.25, 783.99, 659.25,
    523.25, 0,      392.00, 0
  ];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'triangle', volume = 0.08, delay = 0) {
    if (muted || !freq) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function startChiptuneBgm() {
    if (bgmTimer || mp3Ready) return;
    bgmTimer = setInterval(() => {
      if (muted || mp3Ready) return;
      const note = MELODY[bgmIndex % MELODY.length];
      bgmIndex++;
      if (note > 0) {
        playTone(note, 0.36, 'triangle', 0.032);
        if ((bgmIndex - 1) % 4 === 0) {
          playTone(note / 2, 0.55, 'sine', 0.022);
        }
      }
    }, 390);
  }

  function stopChiptuneBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function fadeInMp3() {
    if (!mp3Audio) return;
    mp3Audio.volume = 0.02;
    const step = setInterval(() => {
      if (!mp3Audio || muted) {
        clearInterval(step);
        return;
      }
      if (mp3Audio.volume < TARGET_VOL) {
        mp3Audio.volume = Math.min(TARGET_VOL, mp3Audio.volume + 0.03);
      } else {
        clearInterval(step);
      }
    }, 80);
  }

  function initMp3OrFallback() {
    if (mp3Checked) {
      if (mp3Ready && mp3Audio && !muted && mp3Audio.paused) {
        mp3Audio.play().catch(() => {});
      }
      return;
    }
    mp3Checked = true;

    fetch(MUSIC_PATH, { method: 'HEAD' })
      .then((res) => {
        if (res.ok) {
          mp3Ready = true;
          stopChiptuneBgm();
          mp3Audio = new Audio(MUSIC_PATH);
          mp3Audio.loop = true;
          mp3Audio.volume = muted ? 0 : 0.02;
          if (!muted) {
            mp3Audio.play().then(fadeInMp3).catch(() => {});
          }
        } else {
          startChiptuneBgm();
        }
      })
      .catch(() => {
        startChiptuneBgm();
      });
  }

  function toggleMute() {
    muted = !muted;
    if (mp3Audio) {
      if (muted) {
        mp3Audio.pause();
      } else {
        mp3Audio.volume = TARGET_VOL;
        mp3Audio.play().catch(() => {});
      }
    }
    return muted;
  }

  return {
    unlock() {
      ensureCtx();
      unlocked = true;
      initMp3OrFallback();
    },
    toggleMute,
    isMuted: () => muted,
    click() {
      playTone(660, 0.07, 'square', 0.045);
    },
    error() {
      playTone(220, 0.14, 'sawtooth', 0.05);
      playTone(175, 0.2, 'sawtooth', 0.05, 0.12);
    },
    success() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(f, 0.18, 'triangle', 0.07, i * 0.08);
      });
    },
    chestOpen() {
      [440, 554.37, 659.25, 880].forEach((f, i) => {
        playTone(f, 0.2, 'square', 0.045, i * 0.07);
      });
    },
    step() {
      playTone(280 + Math.random() * 40, 0.04, 'triangle', 0.025);
    },
    typeTick() {
      playTone(720 + Math.random() * 140, 0.025, 'triangle', 0.015);
    },
    stopBgm() {
      stopChiptuneBgm();
      if (mp3Audio) mp3Audio.pause();
    }
  };
})();
