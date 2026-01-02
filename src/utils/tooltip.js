export function createTooltip(container = document.body) {
  const tooltip = document.createElement('div');

  Object.assign(tooltip.style, {
    position: 'absolute',
    background: 'rgba(30, 41, 59, 0.9)', // bg-slate-800/90
    color: '#e2e8f0', // text-slate-200
    padding: '6px 10px',
    borderRadius: '6px',
    fontSize: '12px',
    pointerEvents: 'none',
    opacity: '0',
    transition: 'opacity 0.15s ease',
    zIndex: 9999,
  });

  container.appendChild(tooltip);

  return {
    show(html, x, y) {
      tooltip.innerHTML = html;
      tooltip.style.left = x + 12 + 'px';
      tooltip.style.top = y + 12 + 'px';
      tooltip.style.opacity = '1';
    },
    hide() {
      tooltip.style.opacity = '0';
    },
  };
}
