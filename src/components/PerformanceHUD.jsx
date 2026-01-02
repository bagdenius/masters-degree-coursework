import { useEffect, useState } from 'react';

export default function PerformanceHUD({ activeChartId }) {
  const [metricsById, setMetricsById] = useState({});
  const metrics = metricsById[activeChartId] || {};

  useEffect(() => {
    const handler = (e) => {
      const { id, data } = e.detail;
      setMetricsById((prev) => ({ ...prev, [id]: data }));
    };

    window.addEventListener('performance-hud-update', handler);
    return () => window.removeEventListener('performance-hud-update', handler);
  }, []);

  const get = (value, fmt = (v) => v) =>
    value == null ? 'waiting...' : fmt(value);

  return (
    <div className='w-full flex justify-end'>
      <div
        className='
          inline-flex flex-row flex-wrap 
          gap-8 items-start
          px-4 py-2
          text-[11px] text-slate-200
          bg-slate-900/40 backdrop-blur-sm
          rounded-lg border border-slate-700/40
          shadow-lg
        '
      >
        {/* FPS */}
        <MetricInline
          label='FPS'
          value={get(metrics.fps, (v) => v.toFixed(1))}
        />

        {/* DOM nodes */}
        <MetricInline label='DOM nodes' value={get(metrics.domNodes)} />

        {/* Render time */}
        <MetricGroup title='Render time'>
          <MetricValue>
            First paint:{' '}
            {get(metrics.renderTime?.firstPaint, (v) => `${v.toFixed(2)} ms`)}
          </MetricValue>

          <MetricValue>
            After animations:{' '}
            {get(
              metrics.renderTime?.afterAnimations,
              (v) => `${v.toFixed(2)} ms`
            )}
          </MetricValue>
        </MetricGroup>

        {/* Memory */}
        <MetricGroup title='Memory usage'>
          <MetricValue>
            Used:{' '}
            {get(
              metrics.memory?.usedJSHeapSize,
              (v) => `${(v / 1e6).toFixed(1)} MB`
            )}
          </MetricValue>

          <MetricValue>
            Total:{' '}
            {get(
              metrics.memory?.totalJSHeapSize,
              (v) => `${(v / 1e6).toFixed(1)} MB`
            )}
          </MetricValue>

          <MetricValue>
            Limit:{' '}
            {get(
              metrics.memory?.jsHeapSizeLimit,
              (v) => `${(v / 1e6).toFixed(0)} MB`
            )}
          </MetricValue>
        </MetricGroup>

        {/* Loop lag */}
        <MetricGroup title='Loop lag'>
          <MetricValue>
            Avg: {get(metrics.eventLoopLag?.avg, (v) => `${v.toFixed(2)} ms`)}
          </MetricValue>
          <MetricValue>
            Min: {get(metrics.eventLoopLag?.min, (v) => `${v.toFixed(2)} ms`)}
          </MetricValue>
          <MetricValue>
            Max: {get(metrics.eventLoopLag?.max, (v) => `${v.toFixed(2)} ms`)}
          </MetricValue>
        </MetricGroup>

        {/* Jitter */}
        <MetricGroup title='Animation jitter'>
          <MetricValue>
            Min: {get(metrics.jitter?.minDelta, (v) => `${v.toFixed(2)} ms`)}
          </MetricValue>
          <MetricValue>
            Max: {get(metrics.jitter?.maxDelta, (v) => `${v.toFixed(2)} ms`)}
          </MetricValue>
          <MetricValue>
            Avg: {get(metrics.jitter?.jitterAvg, (v) => `${v.toFixed(2)} ms`)}
          </MetricValue>
        </MetricGroup>

        {/* Hover latency */}
        <MetricGroup title='Hover latency'>
          <MetricValue>
            Avg: {get(metrics.hoverLatency?.avg, (v) => `${v.toFixed(1)} ms`)}
          </MetricValue>
          <MetricValue>
            Min: {get(metrics.hoverLatency?.min, (v) => `${v.toFixed(1)} ms`)}
          </MetricValue>
          <MetricValue>
            Max: {get(metrics.hoverLatency?.max, (v) => `${v.toFixed(1)} ms`)}
          </MetricValue>
        </MetricGroup>
      </div>
    </div>
  );
}

function MetricInline({ label, value }) {
  return (
    <div className='flex flex-row gap-1'>
      <span className='font-semibold text-sky-300'>{label}:</span>
      <span className='text-slate-200'>{value}</span>
    </div>
  );
}

function MetricGroup({ title, children }) {
  return (
    <div className='flex flex-col'>
      <span className='font-semibold text-sky-300 mb-1'>{title}:</span>
      <div className='flex flex-col gap-0.5'>{children}</div>
    </div>
  );
}

function MetricValue({ children }) {
  return <div className='text-slate-300'>{children}</div>;
}
