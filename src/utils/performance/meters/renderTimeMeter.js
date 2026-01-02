import { RenderTimeStore } from '../stores/renderTimeStore';

export class RenderTimeMeter {
  constructor(label = 'chart') {
    this.label = label;
    this.startTimes = new Map();
  }

  startMeasure() {
    const token = Symbol();
    this.startTimes.set(token, performance.now());
    return token;
  }

  endAfterStableFrame(token) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const start = this.startTimes.get(token);
        if (!start) return;

        const end = performance.now();
        const duration = end - start;

        RenderTimeStore.set(duration);

        this.startTimes.delete(token);
      });
    });
  }
}
