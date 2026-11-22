
class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;

  constructor() {
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.gainNode = this.ctx.createGain();
      this.compressor = this.ctx.createDynamicsCompressor();
      
      this.gainNode.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);
    } catch (e) {
      console.warn("Web Audio API not supported");
    }
  }

  private ensureContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public playFireSound() {
    this.ensureContext();
    if (!this.ctx || !this.gainNode) return;
    const t = this.ctx.currentTime;
    
    // Roaring flame
    const oscLow = this.ctx.createOscillator();
    const gainLow = this.ctx.createGain();
    oscLow.type = 'sawtooth';
    oscLow.frequency.setValueAtTime(80, t);
    oscLow.frequency.exponentialRampToValueAtTime(10, t + 1);
    gainLow.gain.setValueAtTime(0.8, t);
    gainLow.gain.exponentialRampToValueAtTime(0.01, t + 1);
    
    oscLow.connect(gainLow);
    gainLow.connect(this.gainNode);
    oscLow.start(t);
    oscLow.stop(t + 1);
  }

  public playLightningSound() {
    this.ensureContext();
    if (!this.ctx || !this.gainNode) return;
    const t = this.ctx.currentTime;

    // High pitch zap
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2000, t);
    osc.frequency.exponentialRampToValueAtTime(100, t + 0.3);
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.3);
    
    osc.connect(gain);
    gain.connect(this.gainNode);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  public playThunderFallSound() {
    this.ensureContext();
    if (!this.ctx || !this.gainNode) return;
    const t = this.ctx.currentTime;

    // Extremely loud crack + rumble
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(800, t);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.1);
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(1.0, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 1.5);

    osc.connect(gain);
    gain.connect(this.gainNode);
    osc.start(t);
    osc.stop(t + 1.5);
  }

  public playVoidSound() {
    this.ensureContext();
    if (!this.ctx || !this.gainNode) return;
    const t = this.ctx.currentTime;
    // Ominous drone
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(50, t);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 2);
    osc.connect(gain);
    gain.connect(this.gainNode);
    osc.start(t);
    osc.stop(t + 2);
  }

  public playWindSound() {
    this.ensureContext();
    if (!this.ctx || !this.gainNode) return;
    const t = this.ctx.currentTime;
    
    // Whoosh
    const bufferSize = this.ctx.sampleRate * 0.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(400, t);
    filter.frequency.linearRampToValueAtTime(1500, t + 0.3);
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.8, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.5);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.gainNode);
    noise.start(t);
  }

  public playEarthSound() {
    this.ensureContext();
    if (!this.ctx || !this.gainNode) return;
    const t = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(100, t);
    osc.frequency.exponentialRampToValueAtTime(20, t + 0.5);
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(1, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
    
    osc.connect(gain);
    gain.connect(this.gainNode);
    osc.start(t);
    osc.stop(t + 0.5);
  }

  public playChargeSound() {
     this.ensureContext();
    if (!this.ctx || !this.gainNode) return;
    const t = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, t);
    osc.frequency.exponentialRampToValueAtTime(660, t + 0.1);
    gain.gain.setValueAtTime(0.05, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.1);
    osc.connect(gain);
    gain.connect(this.gainNode);
    osc.start(t);
    osc.stop(t + 0.1);
  }
}

export const audioService = new AudioSynthesizer();