import { useEffect } from 'react';

export function useScatterAnimationWatcher(
  chartId,
  wrapperRef,
  isActive,
  chartType,
  chartSubType
) {
  useEffect(() => {
    if (!isActive) return;

    // Скидаємо previous handlers
    window.__chartAnimationEndHandlers ??= {};
    delete window.__chartAnimationEndHandlers[chartId];

    let cancelled = false;

    const MAX_ATTEMPTS = 20; // ~300ms
    let attempts = 0;

    function waitForWrapper() {
      const root = wrapperRef.current;

      if (!root) {
        if (!cancelled) requestAnimationFrame(waitForWrapper);
        return;
      }
      waitForSvg(root);
    }

    function waitForSvg(root) {
      const svg = root.querySelector('svg');

      if (!svg) {
        if (!cancelled) requestAnimationFrame(() => waitForSvg(root));
        return;
      }

      waitForPoints(svg);
    }

    function waitForPoints(svg) {
      const circles = svg.querySelectorAll('.recharts-scatter-symbol');

      // ✔ Якщо точок ще нема — повторюємо, але з лімітом
      if (circles.length === 0) {
        attempts++;
        if (attempts > MAX_ATTEMPTS) {
          // ❗ Точок немає → немає анімації → завершуємо
          const handler = window.__chartAnimationEndHandlers?.[chartId];
          handler && handler();
          return;
        }

        if (!cancelled) requestAnimationFrame(() => waitForPoints(svg));

        return;
      }

      // ✔ Точки зʼявилися → слухаємо анімацію
      watchAnimation(svg, circles);
    }

    function watchAnimation(svg, circles) {
      let ended = false;

      function triggerEnd() {
        if (ended || cancelled) return;
        ended = true;

        const handler = window.__chartAnimationEndHandlers?.[chartId];
        handler && handler();
      }

      let maxDuration = 0;

      circles.forEach((c) => {
        const cs = getComputedStyle(c);
        console.log(cs.animationDuration);

        const dur = parseFloat(cs.animationDuration) || 0;
        if (dur > maxDuration) maxDuration = dur;
      });

      // Якщо у точок немає CSS-анімації → завершуємо одразу
      if (maxDuration === 0) {
        triggerEnd();
        return;
      }

      svg.addEventListener('animationend', triggerEnd, { once: true });

      // Фолбек на випадок, якщо animationend не спрацює
      setTimeout(triggerEnd, maxDuration * 1000 + 50);
    }

    waitForWrapper();

    return () => {
      cancelled = true;
    };
  }, [chartId, chartType, chartSubType, isActive, wrapperRef]);
}
