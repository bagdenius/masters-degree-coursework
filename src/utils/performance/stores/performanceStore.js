export const PerformanceStore = {
  data: {},

  update(id, fields) {
    this.data[id] = {
      ...(this.data[id] || {}),
      ...fields,
    };
    this.emit(id);
    // console.log(this.data);
  },

  updateField(id, field, mapper) {
    const prev = this.data[id]?.[field] || {};
    this.data[id] = {
      ...(this.data[id] || {}),
      [field]: mapper(prev),
    };
    this.emit(id);
  },

  reset(id) {
    this.data[id] = {};
    this.emit(id);
  },

  emit(id) {
    window.dispatchEvent(
      new CustomEvent('performance-hud-update', {
        detail: { id, data: this.data[id] },
      })
    );
  },
};
