export class MemoryUsageMeter {
  constructor(label = 'chart') {
    this.label = label;
    this.supported =
      performance.memory &&
      typeof performance.memory.usedJSHeapSize === 'number';
  }

  read() {
    if (!this.supported) return null;

    const { jsHeapSizeLimit, totalJSHeapSize, usedJSHeapSize } =
      performance.memory;

    return { jsHeapSizeLimit, totalJSHeapSize, usedJSHeapSize };
  }
}
