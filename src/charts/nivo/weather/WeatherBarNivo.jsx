import { ResponsiveBar } from '@nivo/bar';
import { useRef } from 'react';
import { useDataset } from '../../../lib/useDataset';
import { axisLabels } from '../../../utils/axisLabelMapping';
import { formatDate } from '../../../utils/helpers';
import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';
import { transformWeatherBar } from '../../../utils/weatherTransforms';
import NivoTooltip from '../NivoTooltip';

export default function WeatherBarNivo({ config }) {
  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);
  const wrapperRef = useRef(null);

  // diagnostics
  const { hoverTester } = useChartDiagnostics(
    config.library,
    wrapperRef,
    data,
    config
  );

  if (loading || !data) return 'Loading...';

  const processed = transformWeatherBar(data, config.chartSubType);
  const labels = axisLabels[config.chartSubType] || {
    x: 'Category',
    y: 'Value',
  };

  /* ------------------ АВТО-СКІП ТІКЕТІВ ------------------ */
  const isDateX = processed.length && !isNaN(Date.parse(processed[0].x));

  let tickValues = undefined;

  if (isDateX) {
    const skip = Math.ceil(processed.length / 10); // максимум ~10 дат
    tickValues = processed
      .map((d, i) => (i % skip === 0 ? formatDate(d.x) : null))
      .filter(Boolean);
  }

  /* ------------------ РЕНДЕР ------------------ */
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minHeight: '400px',
        display: 'flex',
      }}
      ref={wrapperRef}
    >
      <div style={{ width: '100%', height: '100%' }}>
        <ResponsiveBar
          data={processed.map((d) => ({
            ...d,
            xFormatted: isDateX ? formatDate(d.x) : d.x,
          }))}
          onMouseEnter={() => {
            hoverTester.measureOnce();
          }}
          keys={['y']}
          indexBy='xFormatted'
          margin={{ top: 40, right: 40, bottom: 80, left: 70 }}
          padding={0.25}
          colors='#ff6f56'
          gridYValues={6}
          /* ---------- AXES ---------- */
          axisBottom={{
            legend: labels.x,
            legendPosition: 'middle',
            legendOffset: 50,
            tickValues: tickValues,
          }}
          axisLeft={{
            legend: labels.y,
            legendPosition: 'middle',
            legendOffset: -55,
            tickValues: 5,
          }}
          theme={{
            background: 'transparent',
            axis: {
              domain: { line: { stroke: '#475569', strokeWidth: 1 } },
              ticks: {
                line: { stroke: '#475569', strokeWidth: 1 },
                text: { fill: '#cbd5e1', fontSize: 12 },
              },
              legend: { text: { fill: '#94a3b8', fontSize: 16 } },
            },
            grid: {
              line: {
                stroke: '#334155',
                strokeDasharray: '3 3',
                strokeWidth: 1,
              },
            },
            tooltip: {
              container: {
                background: '#1e293b',
                color: '#e2e8f0',
                fontSize: 13,
                borderRadius: 8,
                border: '1px solid #334155',
              },
            },
          }}
          animate={!config.benchmarkMode}
          enableLabel={false}
          /* ---------- TOOLTIP ---------- */
          tooltip={({ indexValue, value }) => {
            const xValue = indexValue;
            const yValue =
              typeof value === 'number' ? Number(value).toFixed(1) : value;

            return (
              <NivoTooltip
                fields={[
                  { label: labels.x, value: xValue },
                  { label: labels.y, value: yValue },
                ]}
              />
            );
          }}
        />
      </div>
    </div>
  );
}
