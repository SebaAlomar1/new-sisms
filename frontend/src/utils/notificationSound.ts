const STORAGE_KEY = "sisms_sound_alerts";
const MUTE_STORAGE_KEY = "sisms_mute_mode";
const SOUND_URL = "/sounds/notification.mp3";
const SOUND_VOLUME = 0.3;

let audio: HTMLAudioElement | null = null;
let audioUnlocked = false;
let audioContext: AudioContext | null = null;

function readMuted(): boolean {
  try {
    if (localStorage.getItem(MUTE_STORAGE_KEY) === "1") return true;
    return localStorage.getItem(STORAGE_KEY) === "0";
  } catch {
    return false;
  }
}

/** Returns false when the user has muted notification sounds. */
export function isSoundAlertsEnabled(): boolean {
  return !readMuted();
}

export function isMuteMode(): boolean {
  return readMuted();
}

export function setSoundAlertsEnabled(enabled: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
    localStorage.setItem(MUTE_STORAGE_KEY, enabled ? "0" : "1");
  } catch {
    /* ignore */
  }
}

export function setMuteMode(muted: boolean) {
  setSoundAlertsEnabled(!muted);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    const Ctx = window.AudioContext
      ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioContext = new Ctx();
  }
  return audioContext;
}

function getAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!audio) {
    audio = new Audio(SOUND_URL);
    audio.preload = "auto";
  }
  return audio;
}

/** Unlocks audio after a user gesture (required by browser autoplay policies). */
export function unlockNotificationAudio(): void {
  if (audioUnlocked || typeof window === "undefined") return;
  audioUnlocked = true;

  const ctx = getAudioContext();
  if (ctx) {
    void ctx.resume();
  }

  const clip = getAudio();
  if (!clip) return;

  try {
    const prevVolume = clip.volume;
    clip.volume = 0.001;
    const playPromise = clip.play();
    if (playPromise) {
      void playPromise
        .then(() => {
          clip.pause();
          clip.currentTime = 0;
          clip.volume = prevVolume;
        })
        .catch(() => {
          clip.volume = prevVolume;
        });
    }
  } catch {
    /* ignore */
  }
}

/** Register one-time listeners to unlock audio on first user interaction. */
export function registerNotificationSoundUnlock(): () => void {
  if (typeof window === "undefined") return () => {};

  const unlock = () => {
    unlockNotificationAudio();
    window.removeEventListener("pointerdown", unlock, true);
    window.removeEventListener("keydown", unlock, true);
  };

  window.addEventListener("pointerdown", unlock, true);
  window.addEventListener("keydown", unlock, true);

  return () => {
    window.removeEventListener("pointerdown", unlock, true);
    window.removeEventListener("keydown", unlock, true);
  };
}

function playChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(SOUND_VOLUME * 0.45, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    gain.connect(ctx.destination);

    const playTone = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      osc.connect(gain);
      osc.start(start);
      osc.stop(start + duration);
    };

    playTone(880, now, 0.12);
    playTone(1174.66, now + 0.1, 0.16);
    void ctx.resume();
  } catch {
    /* unsupported */
  }
}

function tryPlayMp3(): void {
  const clip = getAudio();
  if (!clip) return;

  try {
    clip.volume = SOUND_VOLUME;
    clip.currentTime = 0;
    const playPromise = clip.play();
    if (playPromise) {
      void playPromise.catch(() => {
        /* mp3 missing or blocked — chime already played */
      });
    }
  } catch {
    /* ignore */
  }
}

/** Plays the global notification chime (respects mute mode). */
export function playNotificationSound(): void {
  if (!isSoundAlertsEnabled()) return;
  if (typeof window === "undefined") return;

  if (!audioUnlocked) {
    unlockNotificationAudio();
  }

  playChime();

  if (audioUnlocked) {
    tryPlayMp3();
  }
}
