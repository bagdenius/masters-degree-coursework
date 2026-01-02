import { ResponsiveBar } from '@nivo/bar';
import { useDataset } from '../../../lib/useDataset';
import { axisLabels } from '../../../utils/axisLabelMapping';
import { formatDate, isValidDateString } from '../../../utils/helpers';
import { transformTaxiBar } from '../../../utils/taxiTransforms';
import NivoTooltip from '../NivoTooltip';
import { RenderTimeMeter } from '../../../utils/performance/meters/renderTimeMeter';
import { useEffect } from 'react';

export default function TaxiBarNivo({ config }) {
  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);

  // render time test
  useEffect(() => {
    const timer = new RenderTimeMeter('TaxiBarNivo');
    if (!data) return;
    const token = timer.startMeasure();
    timer.endAfterStableFrame(token);
  }, [data]);

  if (loading || !data) return 'Loading...';

  const processed = transformTaxiBar(data, config.chartSubType);
  const labels = axisLabels[config.chartSubType] || {
    x: 'Category',
    y: 'Value',
  };

  /* ---------- detect real date axis ---------- */
  const isDateX = processed.length && isValidDateString(processed[0].x);

  /* ---------- format X if needed ---------- */
  const chartData = processed.map((d) => ({
    x: isDateX ? formatDate(d.x) : d.x.toString(),
    y: d.y,
  }));

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minHeight: '400px',
        display: 'flex',
      }}
    >
      <div style={{ width: '100%', height: '100%' }}>
        <ResponsiveBar
          data={chartData}
          keys={['y']}
          indexBy='x'
          margin={{ top: 40, right: 40, bottom: 80, left: 70 }}
          padding={0.25}
          colors='#ff6f56'
          gridYValues={6}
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
          axisBottom={{
            legend: labels.x,
            legendPosition: 'middle',
            legendOffset: 50,
          }}
          axisLeft={{
            legend: labels.y,
            legendPosition: 'middle',
            legendOffset: -55,
            tickValues: 6,
          }}
          animate={!config.benchmarkMode}
          enableLabel={false}
          tooltip={({ indexValue, value }) => (
            <NivoTooltip
              fields={[
                { label: labels.x, value: indexValue },
                {
                  label: labels.y,
                  value:
                    Number(value) % 1 === 0
                      ? Number(value).toString()
                      : Number(value).toFixed(2),
                },
              ]}
            />
          )}
        />
      </div>
    </div>
  );
}
