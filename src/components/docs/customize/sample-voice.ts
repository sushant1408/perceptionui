/**
 * A silent stand-in for someone talking, for visitors who won't allow a microphone: a buzz through
 * two moving formants, gated into syllables, words and pauses. It is only ever measured, never
 * played. Call it from a click, since browsers hold audio back until there has been one.
 */
export function startSampleVoice(): { stream: MediaStream; stop: () => void } {
  const audio = new AudioContext();
  void audio.resume();
  const out = audio.createMediaStreamDestination();
  const buzz = audio.createOscillator();
  buzz.type = "sawtooth";
  const mouth = audio.createGain();
  mouth.gain.value = 0;
  const formants = [
    [600, 5, 1],
    [1500, 8, 0.7],
    [3200, 6, 0.35],
  ].map(([frequency, q, loudness]) => {
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const gain = audio.createGain();
    gain.gain.value = loudness;
    buzz.connect(filter).connect(gain).connect(mouth);
    return filter;
  });
  const buffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = audio.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const high = audio.createBiquadFilter();
  high.type = "highpass";
  high.frequency.value = 3000;
  const hiss = audio.createGain();
  hiss.gain.value = 0;
  noise.connect(high).connect(hiss).connect(out);
  mouth.connect(out);
  buzz.start();
  noise.start();

  const pick = (from: number, to: number) => from + Math.random() * (to - from);
  let at = audio.currentTime + 0.05;
  let syllables = 5;
  // Schedules a little ahead of the clock, so a busy page doesn't leave gaps.
  const speak = () => {
    while (at < audio.currentTime + 0.6) {
      const long = pick(0.11, 0.24);
      buzz.frequency.setTargetAtTime(pick(105, 175), at, 0.04);
      formants[0].frequency.setTargetAtTime(pick(300, 850), at, 0.03);
      formants[1].frequency.setTargetAtTime(pick(900, 2300), at, 0.03);
      mouth.gain.setTargetAtTime(pick(0.55, 1.6), at, 0.025);
      mouth.gain.setTargetAtTime(0, at + long * 0.7, 0.05);
      if (Math.random() < 0.3) {
        hiss.gain.setTargetAtTime(0.12, at + long * 0.8, 0.015);
        hiss.gain.setTargetAtTime(0, at + long * 0.8 + 0.07, 0.02);
      }
      at += long + pick(0.01, 0.06);
      if (--syllables <= 0) {
        syllables = Math.round(pick(4, 11));
        at += pick(0.35, 1.1);
      }
    }
  };
  speak();
  const timer = setInterval(speak, 200);
  return {
    stream: out.stream,
    stop() {
      clearInterval(timer);
      buzz.stop();
      noise.stop();
      void audio.close();
    },
  };
}
