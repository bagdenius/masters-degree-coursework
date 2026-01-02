export class EventLoopLagMeter {
  constructor(label = 'chart', samples = 5) {
    this.label = label;
    this.samples = samples;
  }

  async read() {
    const lags = [];

    for (let i = 0; i < this.samples; i++) {
      const start = performance.now();
      await new Promise((r) => setTimeout(r, 0));
      const end = performance.now();
      lags.push(end - start);
    }

    return {
      samples: lags.length,
      avg: lags.reduce((a, b) => a + b, 0) / lags.length,
      min: Math.min(...lags),
      max: Math.max(...lags),
    };
  }
}
