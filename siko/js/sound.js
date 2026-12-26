// All sounds are synthesized. The microphone is only used while talking, and nothing leaves the device.
import { s } from './state.js';

let audio, master, musicGain, noise;
export function unlock() {
  if (!audio) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    audio = new Audio();
    master = audio.createGain(); master.gain.value = .5; master.connect(audio.destination);
    musicGain = audio.createGain(); musicGain.gain.value = .16; musicGain.connect(master);
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    noise.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });
    setInterval(schedule, 120);
  }
  if (audio.state === 'suspended' && !document.hidden) audio.resume();
}
document.addEventListener('visibilitychange', () => { if (audio) document.hidden ? audio.suspend() : audio.resume(); });

function tone(from, to, length, { type = 'sine', volume = .3, at = 0, out = master } = {}) {
  const start = audio.currentTime + at, osc = audio.createOscillator(), gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + .008);
  gain.gain.exponentialRampToValueAtTime(.001, start + length);
  osc.connect(gain).connect(out);
  osc.start(start); osc.stop(start + length + .02);
}
function hiss(length, frequency, volume = .25, at = 0) {
  const start = audio.currentTime + at, source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
  source.buffer = noise; source.loop = true;
  filter.type = 'bandpass'; filter.frequency.value = frequency; filter.Q.value = .8;
  gain.gain.setValueAtTime(volume, start); gain.gain.exponentialRampToValueAtTime(.001, start + length);
  source.connect(filter).connect(gain).connect(master);
  source.start(start, Math.random() * .5); source.stop(start + length);
}

const EFFECTS = {
  tap: () => tone(520, 720, .07, { volume: .15 }),
  pop: () => tone(300, 900, .09, { volume: .25 }),
  eat: () => { for (let i = 0; i < 4; i++) { hiss(.07, 1400 + i * 120, .3, i * .16); tone(200, 120, .06, { type: 'square', volume: .05, at: i * .16 }); } },
  drink: () => { for (let i = 0; i < 4; i++) tone(260 + i * 60, 460 + i * 60, .1, { at: i * .14, volume: .2 }); },
  no: () => { tone(220, 170, .13, { type: 'triangle', volume: .3 }); tone(190, 130, .18, { type: 'triangle', volume: .3, at: .15 }); },
  coin: () => { tone(988, 988, .07, { type: 'square', volume: .08 }); tone(1319, 1319, .22, { type: 'square', volume: .08, at: .07 }); },
  level: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .28, { type: 'triangle', volume: .25, at: i * .1 })),
  happy: () => { tone(620, 940, .1, { volume: .2 }); tone(760, 1180, .14, { volume: .2, at: .1 }); },
  laugh: () => { for (let i = 0; i < 6; i++) tone(700 - i * 30, 520 - i * 20, .08, { type: 'triangle', volume: .22, at: i * .11 }); },
  cry: () => { for (let i = 0; i < 3; i++) tone(620, 380, .26, { type: 'triangle', volume: .2, at: i * .3 }); },
  foam: () => hiss(.05, 3200, .1),
  water: () => hiss(.12, 2200, .1),
  splat: () => { hiss(.16, 500, .5); tone(180, 60, .16, { volume: .35 }); },
  fart: () => { tone(120, 70, .4, { type: 'sawtooth', volume: .22 }); tone(95, 60, .36, { type: 'square', volume: .1, at: .04 }); },
  bounce: () => tone(240, 130, .1, { volume: .35 }),
  jump: () => tone(300, 620, .13, { type: 'triangle', volume: .22 }),
  bad: () => { tone(300, 90, .4, { type: 'sawtooth', volume: .15 }); },
  shutter: () => { hiss(.04, 4000, .4); hiss(.05, 2600, .4, .09); },
  lamp: () => tone(900, 500, .04, { type: 'square', volume: .1 }),
};
export function play(name) { if (audio && s.sound) EFFECTS[name](); }
export function note(frequency, length = .3) { if (audio && s.sound) tone(frequency, frequency, length, { type: 'triangle', volume: .3 }); }

// A slow, quiet tune: a chord pattern with a wandering pentatonic melody.
const BEAT = .3, CHORDS = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]], SCALE = [523.3, 587.3, 659.3, 784, 880, 1046.5];
const TUNE = [4, -1, 2, 3, -1, 2, 0, -1, 1, -1, 2, 1, 0, -1, -1, -1, 3, -1, 4, 5, -1, 4, 3, -1, 2, -1, 1, 2, 1, -1, -1, -1];
let step = 0, next = 0, resting = false;
export const hushMusic = (value) => { resting = value; };
function schedule() {
  if (!s.music || !s.sound || resting || audio.state !== 'running') { next = 0; return; }
  if (next < audio.currentTime) next = audio.currentTime + .05;
  while (next < audio.currentTime + .3) {
    const at = next - audio.currentTime, chord = CHORDS[(step >> 3) % 4], pitch = TUNE[step % 32];
    if (step % 4 === 0) tone(chord[0] / 2, chord[0] / 2, .5, { type: 'triangle', volume: .5, at, out: musicGain });
    if (step % 2 === 1) tone(chord[(step >> 1) % 3], chord[(step >> 1) % 3], .22, { volume: .28, at, out: musicGain });
    if (pitch >= 0) tone(SCALE[pitch], SCALE[pitch], .34, { type: 'triangle', volume: .3, at, out: musicGain });
    next += BEAT; step++;
  }
}

/** Listen, wait for a pause, then repeat everything in Siko's voice. */
export class Parrot {
  constructor(onChange) { this.onChange = onChange; this.active = false; }
  async start() {
    unlock();
    this.active = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!this.active) { stream.getTracks().forEach((track) => track.stop()); return; }
      this.stream = stream;
    } catch (error) { this.active = false; throw error; }
    this.analyser = audio.createAnalyser(); this.analyser.fftSize = 1024;
    this.input = audio.createMediaStreamSource(this.stream); this.input.connect(this.analyser);
    hushMusic(true);
    this.listen();
  }
  listen() {
    if (!this.active) return;
    this.onChange('listening');
    const chunks = [], recorder = this.recorder = new MediaRecorder(this.stream);
    const data = new Uint8Array(this.analyser.fftSize), began = performance.now();
    let first = 0, latest = 0;
    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = async () => {
      if (!this.active) return;
      if (!first) { this.listen(); return; }
      try { await this.repeat(await audio.decodeAudioData(await new Blob(chunks, { type: recorder.mimeType }).arrayBuffer()), Math.max(0, (first - began) / 1000 - .25)); } catch { /* An unreadable clip is skipped. */ }
      this.listen();
    };
    recorder.start();
    const watch = () => {
      if (!this.active || recorder.state !== 'recording') return;
      this.analyser.getByteTimeDomainData(data);
      const level = Math.max(...data) - 128, time = performance.now();
      if (level > 14 && time - began > 150) { first ||= time; latest = time; }
      if ((first && (time - latest > 650 || time - first > 9000)) || (!first && time - began > 6000)) recorder.stop();
      else setTimeout(watch, 40);
    };
    watch();
  }
  repeat(buffer, offset) {
    return new Promise((resolve) => {
      if (!this.active) return resolve();
      const source = audio.createBufferSource(), gain = audio.createGain();
      source.buffer = buffer; source.playbackRate.value = 1.55; gain.gain.value = 1.8;
      source.connect(gain).connect(master);
      source.onended = resolve;
      this.source = source;
      this.onChange('speaking');
      source.start(0, Math.min(offset, buffer.duration));
    });
  }
  stop() {
    this.active = false;
    if (this.recorder?.state === 'recording') this.recorder.stop();
    this.source?.stop();
    this.input?.disconnect();
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = this.source = null;
    hushMusic(false);
    this.onChange('off');
  }
}
