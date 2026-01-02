export const HoverLatencyStore = {
  last: null,
  avg: null,
  min: null,
  max: null,

  set(stats) {
    this.last = stats.last;
    this.avg = stats.avg;
    this.min = stats.min;
    this.max = stats.max;
  },
  reset() {
    this.last = null;
    this.avg = null;
    this.min = null;
    this.max = null;
  },
};
