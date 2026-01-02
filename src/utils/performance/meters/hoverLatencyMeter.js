import { HoverLatencyStore } from '../stores/hoverLatencyStore';

export class HoverLatencyMeter {
  constructor(label = 'chart', options = {}) {
    const { windowSize = 50, onUpdate = null } = options;

    this.label = label;
    this.windowSize = windowSize;
    this.onUpdate = onUpdate;
    this.samples = [];
  }

  measureOnce() {
    const start = performance.now();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const latency = performance.now() - start;

        this.samples.push(latency);
        if (this.samples.length > this.windowSize) {
          this.samples.shift();
        }

        const min = Math.min(...this.samples);
        const max = Math.max(...this.samples);
        const avg =
          this.samples.reduce((a, b) => a + b, 0) / this.samples.length;

        const stats = {
          last: latency,
          avg,
          min,
          max,
          samples: [...this.samples],
        };

        HoverLatencyStore.set(stats);

        // console.log(`[${this.label}] hover latency:`, {
        //   last: latency.toFixed(2) + ' ms',
        //   avg: avg.toFixed(2) + ' ms',
        //   min: min.toFixed(2) + ' ms',
        //   max: max.toFixed(2) + ' ms',
        // });

        if (typeof this.onUpdate === 'function') {
          this.onUpdate(stats);
        }
      });
    });
  }

  reset() {
    this.samples = [];
  }
}
