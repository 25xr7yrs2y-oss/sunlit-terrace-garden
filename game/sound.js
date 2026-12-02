(() => {
  const phrases = {
    water: [620, 520, 410, 330],
    plant: [330, 392, 494],
    harvest: [392, 523.25, 659.25, 784],
    compost: [174.61, 220, 261.63],
    bee: [493.88, 587.33, 659.25],
    ladybird: [523.25, 392, 523.25],
    glass: [659.25, 987.77],
    bell: [392, 493.88, 587.33, 784, 987.77],
    dawn: [293.66, 392, 440, 587.33],
    miss: [329.63, 261.63, 196]
  };
  let context;
  let muted = false;

  function chime(name) {
    if (muted) return;
    const notes = phrases[name];
    if (!notes || !globalThis.AudioContext) return;
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    const start = context.currentTime + .02;
    notes.forEach((frequency, index) => {
      const when = start + index * (name === 'water' ? .028 : .069);
      const voice = context.createOscillator();
      const envelope = context.createGain();
      voice.type = name === 'water' ? 'sine' : 'triangle';
      voice.frequency.setValueAtTime(frequency, when);
      envelope.gain.setValueAtTime(.001, when);
      envelope.gain.exponentialRampToValueAtTime(.045 / (1 + .26 * index), when + .018);
      envelope.gain.exponentialRampToValueAtTime(.001, when + .34);
      voice.connect(envelope).connect(context.destination);
      voice.start(when);
      voice.stop(when + .35);
    });
  }

  function toggleSound() {
    muted = !muted;
    if (!muted) chime('plant');
    return muted;
  }

  Object.assign(globalThis.terrace, { chime, toggleSound });
})();
