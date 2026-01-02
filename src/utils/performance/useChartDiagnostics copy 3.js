// useChartDiagnostics.js
import { useEffect, useState } from 'react';

import { FPSMeter } from './meters/fpsMeter';
import { EventLoopLagMeter } from './meters/eventLoopLagMeter';
import { HoverLatencyMeter } from './meters/hoverLatencyMeter';
import { MemoryUsageMeter } from './meters/memoryUsageMeter';
import { AnimationJitterMeter } from './meters/animationJitterMeter';
import { DomNodesMeter } from './meters/domNodesMeter';

import { PerformanceStore } from './stores/performanceStore';
import { HoverLatencyStore } from './stores/hoverLatencyStore';

export function useChartDiagnostics(chartId, wrapperRef, data, config) {
  const [hoverTester] = useState(
    () => new HoverLatencyMeter(chartId, { windowSize: 50 })
  );

  // Reset metrics on chart/data change
  useEffect(() => {
    PerformanceStore.reset(chartId);
    HoverLatencyStore.reset();
  }, [chartId, data, config]);

  // ----------------------------------------------------
  // Helpers для середніх/мін/макс + округлення
  // ----------------------------------------------------
  const round2 = (value) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) return value;
    return Math.round(value * 100) / 100;
  };

  const avgNumber = (arr) => {
    const nums = arr.filter((v) => typeof v === 'number' && Number.isFinite(v));
    if (!nums.length) return null;
    const mean = nums.reduce((s, v) => s + v, 0) / nums.length;
    return round2(mean);
  };

  const avgBy = (arr, pick) => {
    const nums = [];
    for (const item of arr) {
      const v = pick(item);
      if (typeof v === 'number' && Number.isFinite(v)) {
        nums.push(v);
      }
    }
    if (!nums.length) return null;
    const mean = nums.reduce((s, v) => s + v, 0) / nums.length;
    return round2(mean);
  };

  const minBy = (arr, pick) => {
    const nums = [];
    for (const item of arr) {
      const v = pick(item);
      if (typeof v === 'number' && Number.isFinite(v)) {
        nums.push(v);
      }
    }
    if (!nums.length) return null;
    return round2(Math.min(...nums));
  };

  const maxBy = (arr, pick) => {
    const nums = [];
    for (const item of arr) {
      const v = pick(item);
      if (typeof v === 'number' && Number.isFinite(v)) {
        nums.push(v);
      }
    }
    if (!nums.length) return null;
    return round2(Math.max(...nums));
  };

  // ----------------------------------------------------
  // Render time (first paint + after animations)
  // ----------------------------------------------------
  useEffect(() => {
    if (!data) return;

    let cancelled = false;
    const start = performance.now();

    // FIRST PAINT
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (cancelled) return;

        const firstPaint = performance.now() - start;

        PerformanceStore.update(chartId, {
          renderTime: {
            firstPaint,
            afterAnimations: null,
          },
        });
      });
    });

    // AFTER ANIMATIONS
    window.__chartAnimationEndHandlers ??= {};

    window.__chartAnimationEndHandlers[chartId] = () => {
      if (cancelled) return;

      const afterAnimations = performance.now() - start;

      PerformanceStore.updateField(chartId, 'renderTime', (prev) => ({
        ...prev,
        afterAnimations,
      }));
    };

    return () => {
      cancelled = true;
      delete window.__chartAnimationEndHandlers[chartId];
    };
  }, [chartId, data, config, wrapperRef]);

  // ----------------------------------------------------
  // FPS + Memory + Loop Lag + Jitter + DOM + Hover
  // + накопичення 100 замірів та середні значення
  // ----------------------------------------------------
  useEffect(() => {
    if (!data) return;

    const fps = new FPSMeter(chartId);
    const mem = new MemoryUsageMeter(chartId);
    const jitter = new AnimationJitterMeter(chartId);
    const loopLag = new EventLoopLagMeter(chartId);
    const dom = new DomNodesMeter(chartId);

    fps.start();
    jitter.start();

    const MAX_ITERATIONS = 100;
    let iterations = 0;
    let hasLoggedAverages = false;

    const samples = {
      fps: [],
      memory: [],
      jitter: [],
      eventLoopLag: [],
      domNodes: [],
      hoverLast: [],
      hoverAvg: [],
      hoverMin: [],
      hoverMax: [],
    };

    const interval = setInterval(async () => {
      const root = wrapperRef.current || document;

      const fpsVal = fps.read();
      const memVal = mem.read(); // об'єкт або 0
      const jitterVal = jitter.read(); // об'єкт
      const eventLoopLagVal = await loopLag.read(); // об'єкт
      const domNodesVal = dom.read(root);

      const hover = {
        last: HoverLatencyStore.last,
        avg: HoverLatencyStore.avg,
        min: HoverLatencyStore.min,
        max: HoverLatencyStore.max,
      };

      // Поточні значення – як і раніше
      PerformanceStore.update(chartId, {
        fps: fpsVal,
        memory: memVal,
        jitter: jitterVal,
        eventLoopLag: eventLoopLagVal,
        domNodes: domNodesVal,
        hoverLatency: {
          last: hover.last,
          avg: hover.avg,
          min: hover.min,
          max: hover.max,
        },
      });

      // Запис у samples
      if (iterations < MAX_ITERATIONS) {
        samples.fps.push(fpsVal);
        samples.domNodes.push(domNodesVal);

        if (memVal) samples.memory.push(memVal);
        if (jitterVal) samples.jitter.push(jitterVal);
        if (eventLoopLagVal) samples.eventLoopLag.push(eventLoopLagVal);

        samples.hoverLast.push(hover.last ?? 0);
        samples.hoverAvg.push(hover.avg ?? 0);
        samples.hoverMin.push(hover.min ?? 0);
        samples.hoverMax.push(hover.max ?? 0);

        iterations += 1;

        if (iterations === MAX_ITERATIONS && !hasLoggedAverages) {
          hasLoggedAverages = true;

          // окремо порахуємо min/max для hover, ігноруючи нулі (немає ховеру)
          const hoverMinNums = samples.hoverMin.filter(
            (v) => typeof v === 'number' && Number.isFinite(v) && v !== 0
          );
          const hoverMaxNums = samples.hoverMax.filter(
            (v) => typeof v === 'number' && Number.isFinite(v) && v !== 0
          );

          const averages = {
            fps: avgNumber(samples.fps),
            domNodes: avgNumber(samples.domNodes),

            // усереднюємо поля об'єкта memory
            memory: {
              jsHeapSizeLimit: avgBy(samples.memory, (m) => m?.jsHeapSizeLimit),
              totalJSHeapSize: avgBy(samples.memory, (m) => m?.totalJSHeapSize),
              usedJSHeapSize: avgBy(samples.memory, (m) => m?.usedJSHeapSize),
            },

            // усереднюємо потрібні поля jitter
            jitter: {
              avgDelta: avgBy(samples.jitter, (j) => j?.avgDelta),
              jitterAvg: avgBy(samples.jitter, (j) => j?.jitterAvg),
              jitterStdDev: avgBy(samples.jitter, (j) => j?.jitterStdDev),
              jankPercent: avgBy(samples.jitter, (j) => j?.jankPercent),
            },

            // avg – середнє, min/max – глобальні min/max за 100 ітерацій
            eventLoopLag: {
              avg: avgBy(samples.eventLoopLag, (e) => e?.avg),
              min: minBy(samples.eventLoopLag, (e) => e?.min),
              max: maxBy(samples.eventLoopLag, (e) => e?.max),
            },

            hoverLatency: {
              // тут last/avg – середні, а min/max – реальні мін/макс
              last: avgNumber(samples.hoverLast),
              avg: avgNumber(samples.hoverAvg),
              min:
                hoverMinNums.length > 0
                  ? round2(Math.min(...hoverMinNums))
                  : null,
              max:
                hoverMaxNums.length > 0
                  ? round2(Math.max(...hoverMaxNums))
                  : null,
            },
          };

          // зберігаємо середні в PerformanceStore
          PerformanceStore.updateField(chartId, 'averages', () => averages);

          console.log(`[Diagnostics] [All samples]:`, samples);
          console.log(
            `[Diagnostics][${chartId}] Average metrics over ${MAX_ITERATIONS} samples:`,
            averages
          );
        }
      }
    }, 100);

    return () => {
      clearInterval(interval);
      fps.stop();
      jitter.stop();
    };
  }, [chartId, data, wrapperRef]);

  return { hoverTester };
}
