export class FPSMeter {
  constructor(label = 'chart') {
    this.label = label;
    this.frames = 0;
    this.lastTime = performance.now();
    this.running = false;
  }

  start() {
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      this.frames++;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
  }

  read() {
    const now = performance.now();
    const delta = now - this.lastTime;

    const fps = (this.frames / delta) * 1000;

    this.frames = 0;
    this.lastTime = now;

    return fps;
  }
}
