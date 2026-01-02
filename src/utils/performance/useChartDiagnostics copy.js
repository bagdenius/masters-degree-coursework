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
  }, [chartId, data, config]);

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

    const interval = setInterval(async () => {
      const root = wrapperRef.current || document;

      PerformanceStore.update(chartId, {
        fps: fps.read(),
        memory: mem.read(),
        jitter: jitter.read(),
        eventLoopLag: await loopLag.read(),
        domNodes: dom.read(root),
        hoverLatency: {
          last: HoverLatencyStore.last,
          avg: HoverLatencyStore.avg,
          min: HoverLatencyStore.min,
          max: HoverLatencyStore.max,
        },
      });
    }, 1000);

    return () => {
      clearInterval(interval);
      fps.stop();
      jitter.stop();
    };
  }, [chartId, data, wrapperRef]);

  return { hoverTester };
}
