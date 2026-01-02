function calcualteAnimationJitter(samples, expectedFrameMs = 16.7) {
  if (!samples.length) {
    return {
      frames: 0,
      avgDelta: 0,
      minDelta: 0,
      maxDelta: 0,
      jitterAvg: 0,
      jitterStdDev: 0,
      jankFrames: 0,
      jankPercent: 0,
    };
  }

  const frames = samples.length;
  let sum = 0;
  let minDelta = Infinity;
  let maxDelta = -Infinity;

  for (const dt of samples) {
    sum += dt;
    if (dt < minDelta) minDelta = dt;
    if (dt > maxDelta) maxDelta = dt;
  }

  const avgDelta = sum / frames;

  const devs = samples.map((dt) => dt - expectedFrameMs);
  const absDevs = devs.map((d) => Math.abs(d));
  const jitterAvg = absDevs.reduce((a, b) => a + b, 0) / frames;

  const jitterStdDev = Math.sqrt(
    devs.reduce((acc, d) => acc + d * d, 0) / frames
  );

  const jankFrames = samples.filter((dt) => dt > expectedFrameMs * 2).length;

  const jankPercent = (jankFrames / frames) * 100;

  return {
    frames,
    avgDelta,
    minDelta,
    maxDelta,
    jitterAvg,
    jitterStdDev,
    jankFrames,
    jankPercent,
  };
}

export class AnimationJitterMeter {
  constructor(label = 'chart', expectedFrameMs = 16.7) {
    this.label = label;
    this.expectedFrameMs = expectedFrameMs;
    this.samples = [];
    this.running = false;
    this.lastTime = performance.now();
  }

  start() {
    this.running = true;

    const loop = (now) => {
      if (!this.running) return;

      const delta = now - this.lastTime;
      this.samples.push(delta);
      this.lastTime = now;

      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
  }

  read() {
    const stats = calcualteAnimationJitter(this.samples, this.expectedFrameMs);
    this.samples = [];
    return stats;
  }
}
