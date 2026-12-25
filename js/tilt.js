// Turning the phone like a steering wheel. The angle comes from where "up" lies on the screen, so it works in any grip.
import { clamp } from './geo.js';

const RAD = Math.PI / 180;
export class Tilt {
  constructor() { this.on = false; this.value = 0; this.seen = 0; this.read = e => this.onRead(e); }
  onRead({ beta, gamma }) {
    if (beta === null || gamma === null) return;
    this.seen = performance.now();
    const b = beta * RAD, g = gamma * RAD, a = (screen.orientation?.angle ?? window.orientation ?? 0) * RAD;
    const x = -Math.cos(b) * Math.sin(g) * Math.cos(a) - Math.sin(b) * Math.sin(a), angle = Math.asin(clamp(-x, -1, 1));
    if (this.zero === undefined || this.angle !== a) { this.zero = clamp(angle, -0.35, 0.35); this.angle = a; }   // how it is held now means straight on
    const v = angle - this.zero, rest = 0.05;
    this.value = clamp((Math.abs(v) - rest) / 0.42, 0, 1) * Math.sign(v);
  }
  // Must run inside a tap: iPhones ask for permission. False when the phone or browser gives no readings.
  async start() {
    const E = window.DeviceOrientationEvent; if (!E) return false;
    try { if (E.requestPermission && await E.requestPermission() !== 'granted') return false; } catch { return false; }
    this.seen = 0; this.zero = undefined; this.on = true; addEventListener('deviceorientation', this.read);
    for (let i = 0; i < 12 && !this.seen; i++) await new Promise(r => setTimeout(r, 100));
    if (!this.seen) this.stop();
    return this.on;
  }
  stop() { this.on = false; this.value = 0; removeEventListener('deviceorientation', this.read); }
}
