/** How loud it is, 0 to 1, and how loud each of 16 pitch bands is, low to high. */
export type Sound = { level: number; bands: Float32Array };

/**
 * What the orb's hearing is doing. `blocked`: the microphone was refused. `missing`: there is no
 * microphone, it was unplugged, or the stream has no live sound. `unsupported`: this browser or
 * page can't offer one, for example without HTTPS.
 */
export type OrbVoiceState = "off" | "starting" | "on" | "blocked" | "missing" | "unsupported";

export type Hearing = { sensitivity: number; attack: number; release: number };

const BANDS = 16;
const LOWEST_HZ = 90;
const HIGHEST_HZ = 6000;

/**
 * Listens to the microphone or a stream and measures it. `read` is called once a frame: it rises
 * over `attack` and falls over `release` milliseconds, and eases to rest once stopped.
 */
export function createVoice(onState: (state: OrbVoiceState) => void) {
  const sound: Sound = { level: 0, bands: new Float32Array(BANDS) };
  let analyser: AnalyserNode | null = null;
  let release: (() => void) | null = null;
  let turn = 0;
  let wave = new Float32Array(0);
  let spectrum = new Float32Array(0);
  // The loudest it has been lately. Levels are measured down from here, so a soft voice or a quiet
  // microphone moves an orb as much as a loud one. Never low enough for room noise to count as speech.
  let ceiling = -30;
  let bandCeiling = -50;

  const end = () => {
    turn++;
    release?.();
    release = null;
    analyser = null;
  };

  const start = async (voice: true | MediaStream) => {
    end();
    const mine = turn;
    const mic = voice === true;
    if (typeof AudioContext === "undefined" || (mic && !navigator.mediaDevices?.getUserMedia)) return onState("unsupported");
    let stream = voice as MediaStream;
    if (mic) {
      // Lets `stop` report "off" while the browser is still asking.
      release = () => {};
      onState("starting");
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      } catch (error) {
        if (mine !== turn) return;
        end();
        return onState(["NotAllowedError", "SecurityError"].includes((error as DOMException).name) ? "blocked" : "missing");
      }
      // Switched off while the browser was still asking: let the microphone go straight away.
      if (mine !== turn) return stream.getTracks().forEach((track) => track.stop());
    }
    const live = stream.getAudioTracks().filter((track) => track.readyState === "live");
    if (!live.length) return onState("missing");
    if (!mic) onState("starting");

    const audio = new AudioContext();
    const listening = audio.createAnalyser();
    listening.fftSize = 2048;
    listening.smoothingTimeConstant = 0.5;
    wave = new Float32Array(listening.fftSize);
    spectrum = new Float32Array(listening.frequencyBinCount);
    const node = audio.createMediaStreamSource(stream);
    node.connect(listening);

    let on = false;
    const running = () => {
      if (on || audio.state !== "running") return;
      on = true;
      analyser = listening;
      onState("on");
    };
    // Without a click or key press first, browsers hold audio back until there is one.
    const wake = () => {
      if (audio.state !== "running") void audio.resume();
    };
    const ended = new Set<EventTarget>();
    const onEnded = (event: Event) => {
      ended.add(event.currentTarget!);
      if (ended.size < live.length) return;
      end();
      onState("missing");
    };
    audio.addEventListener("statechange", running);
    document.addEventListener("click", wake);
    document.addEventListener("keydown", wake);
    for (const track of live) track.addEventListener("ended", onEnded);
    release = () => {
      audio.removeEventListener("statechange", running);
      document.removeEventListener("click", wake);
      document.removeEventListener("keydown", wake);
      for (const track of live) track.removeEventListener("ended", onEnded);
      node.disconnect();
      // A stream passed in belongs to the app; only our own microphone is ours to stop.
      if (mic) stream.getTracks().forEach((track) => track.stop());
      void audio.close();
    };
    wake();
    running();
  };

  const stop = () => {
    const listening = release !== null;
    end();
    // After "blocked" or "missing" there is nothing to switch off, and "off" would hide the reason.
    if (listening) onState("off");
  };

  const read = (dt: number, { sensitivity, attack, release: fall }: Hearing) => {
    let level = 0;
    const toward = new Float32Array(BANDS);
    if (analyser) {
      analyser.getFloatTimeDomainData(wave);
      let sum = 0;
      for (const x of wave) sum += x * x;
      const db = 20 * Math.log10(Math.sqrt(sum / wave.length) + 1e-7);
      ceiling = Math.max(-36, db, ceiling - 3 * dt);
      level = Math.min(1, Math.max(0, (db - ceiling + 26) / 26) ** 1.5 * sensitivity);
      analyser.getFloatFrequencyData(spectrum);
      const hz = analyser.context.sampleRate / analyser.fftSize;
      const peaks = new Float32Array(BANDS);
      for (let b = 0; b < BANDS; b++) {
        const from = LOWEST_HZ * (HIGHEST_HZ / LOWEST_HZ) ** (b / BANDS);
        const to = LOWEST_HZ * (HIGHEST_HZ / LOWEST_HZ) ** ((b + 1) / BANDS);
        let peak = -200;
        for (let i = Math.floor(from / hz); i <= Math.ceil(to / hz); i++) peak = Math.max(peak, spectrum[i] ?? -200);
        // Speech falls off toward the highs, so they get a lift to keep up with the lows.
        peaks[b] = peak + b * 1.6;
      }
      bandCeiling = Math.max(-62, ...peaks, bandCeiling - 6 * dt);
      for (let b = 0; b < BANDS; b++) toward[b] = Math.min(1, Math.max(0, (peaks[b] - bandCeiling + 34) / 34) ** 2.2 * sensitivity);
    }
    const ease = (from: number, to: number) => from + (to - from) * (1 - Math.exp((-dt * 1000) / Math.max(1, to > from ? attack : fall)));
    sound.level = ease(sound.level, level);
    for (let b = 0; b < BANDS; b++) sound.bands[b] = ease(sound.bands[b], toward[b] * Math.min(1, level * 1.8));
    return sound;
  };

  return { start, stop, read, /** Not listening, and settled. */ resting: () => !release && sound.level < 0.004 };
}

/** How loud the pitch at `x` is, from 0 (low) to 1 (high), eased between bands. */
export function bandAt(bands: Float32Array, x: number) {
  const at = Math.min(1, Math.max(0, x)) * (BANDS - 1);
  const i = Math.floor(at);
  const k = at - i;
  return bands[i] + ((bands[i + 1] ?? bands[i]) - bands[i]) * k * k * (3 - 2 * k);
}
