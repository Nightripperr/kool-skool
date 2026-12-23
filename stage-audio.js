/* The same player stays audible from the footer through the stage door. */
window.createStageAudio = function () {
  const mixer = new Audio();
  mixer.preload = 'metadata';
  mixer.loop = true;
  mixer.src = 'assets/ntsg-pre-release.mp3';

  let context, highpass, lowpass, lowpass2, gain, analyser, bins;
  let opened = false;

  function setMix(inside, fade) {
    opened = inside;
    if (!context) return;
    const t = context.currentTime;
    for (const [param, value, duration] of [
      [highpass.frequency, inside ? 20 : 220, 1.2],
      [lowpass.frequency, inside ? 20000 : 900, 1.9],
      [lowpass2.frequency, inside ? 20000 : 900, 1.9]
    ]) {
      param.cancelScheduledValues(t);
      if (fade) {
        param.setValueAtTime(param.value, t);
        param.exponentialRampToValueAtTime(value, t + duration);
      } else param.setValueAtTime(value, t);
    }
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(inside ? 0.85 : 0.8, t);
  }

  function wire() {
    if (context) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      const audio = new AudioContext();
      highpass = audio.createBiquadFilter(); highpass.type = 'highpass'; highpass.Q.value = -3;
      lowpass = audio.createBiquadFilter(); lowpass.type = 'lowpass'; lowpass.Q.value = -3;
      lowpass2 = audio.createBiquadFilter(); lowpass2.type = 'lowpass'; lowpass2.Q.value = -3;
      gain = audio.createGain();
      analyser = audio.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = 0.5;
      bins = new Uint8Array(analyser.frequencyBinCount);
      highpass.connect(lowpass); lowpass.connect(lowpass2); lowpass2.connect(gain); gain.connect(audio.destination);
      const source = audio.createMediaElementSource(mixer);
      source.connect(analyser); source.connect(highpass);
      context = audio;
      setMix(opened, false);
    } catch (err) { /* The media element can still play if Web Audio is unavailable. */ }
  }

  function wake() {
    if (context && context.state !== 'running') context.resume().catch(() => {});
  }

  function play() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (err) { /* Optional on iOS. */ }
    wire();
    wake();
    if (mixer.paused) mixer.play().catch(() => {});
  }

  function thump(frequency, peak, delay = 0.01) {
    if (!context) return;
    const at = context.currentTime + delay;
    const tone = context.createOscillator(), level = context.createGain();
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(frequency * 2.2, at);
    tone.frequency.exponentialRampToValueAtTime(frequency * 0.7, at + 0.1);
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(peak, at + 0.007);
    level.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);
    tone.connect(level); level.connect(context.destination);
    tone.start(at); tone.stop(at + 0.2);
  }

  function bass() {
    if (!context || mixer.paused) return 0;
    analyser.getByteFrequencyData(bins);
    return (bins[0] + bins[1] + bins[2]) / 765;
  }

  // A read-only stereo tap for the two meters in Cameron’s room. The music
  // stays on its original output path, even if Web Audio is unavailable.
  function stereoMeters() {
    if (!context) return null;
    const split = context.createChannelSplitter(2);
    const channels = [0, 1].map(i => {
      const meter = context.createAnalyser();
      meter.fftSize = 1024;
      split.connect(meter, i);
      const samples = new Float32Array(meter.fftSize);
      return () => {
        meter.getFloatTimeDomainData(samples);
        let energy = 0;
        for (const v of samples) energy += v * v;
        return Math.sqrt(energy / samples.length);
      };
    });
    gain.connect(split);
    return { channels, disconnect() { gain.disconnect(split); split.disconnect(); } };
  }

  return { mixer, play, wake, thump, bass, stereoMeters, outside: () => setMix(false, false), open: () => setMix(true, true) };
};
