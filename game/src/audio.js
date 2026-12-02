const SONGS = {
  plant: [330, 440],
  water: [620, 490, 720],
  harvest: [392, 523, 659],
  night: [392, 330, 262],
  blocked: [165],
};

export function createAudio() {
  let context;
  return (kind, muted) => {
    if (muted || !SONGS[kind] || !window.AudioContext) return;
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    const start = context.currentTime;
    SONGS[kind].forEach((frequency, index) => {
      const at = start + index * .075;
      const voice = context.createOscillator();
      const volume = context.createGain();
      voice.type = kind === 'water' ? 'sine' : 'triangle';
      voice.frequency.setValueAtTime(frequency, at);
      voice.frequency.exponentialRampToValueAtTime(frequency * .94, at + .13);
      volume.gain.setValueAtTime(.0001, at);
      volume.gain.exponentialRampToValueAtTime(.085, at + .013);
      volume.gain.exponentialRampToValueAtTime(.0001, at + .16);
      voice.connect(volume).connect(context.destination);
      voice.start(at);
      voice.stop(at + .17);
    });
  };
}
