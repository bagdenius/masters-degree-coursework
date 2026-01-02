import { ResponsiveScatterPlot } from '@nivo/scatterplot';
import { useDataset } from '../../../lib/useDataset';
import { transformTaxiScatter } from '../../../utils/taxiTransforms';
import { axisLabels } from '../../../utils/axisLabelMapping';
import NivoTooltip from '../NivoTooltip';
import { useEffect } from 'react';
import { RenderTimeMeter } from '../../../utils/performance/meters/renderTimeMeter';

export default function TaxiScatterNivo({ config }) {
  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);

  // render time test
  useEffect(() => {
    const timer = new RenderTimeMeter('TaxiScatterNivo');
    if (!data) return;
    const token = timer.startMeasure();
    timer.endAfterStableFrame(token);
  }, [data]);

  if (loading || !data) return 'Loading...';

  const processed = transformTaxiScatter(data, config.chartSubType);
  const labels = axisLabels[config.chartSubType] || {
    x: 'Category',
    y: 'Value',
  };

  const nivoData = [
    {
      id: config.chartSubType,
      data: processed.map((p) => ({ x: p.x, y: p.y })),
    },
  ];

  // ---- domain with padding (Recharts-like)
  const xs = processed.map((d) => d.x);
  const ys = processed.map((d) => d.y);
  const domainX = [Math.min(...xs) - 1, Math.max(...xs) + 1];
  const domainY = [Math.min(...ys) - 1, Math.max(...ys) + 1];

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div style={{ width: '100%', height: '100%' }}>
        <ResponsiveScatterPlot
          data={nivoData}
          margin={{ top: 40, right: 40, bottom: 80, left: 70 }}
          colors={['#ff6f56']}
          nodeSize={8}
          blendMode='normal'
          nodeBorderWidth={2}
          nodeBorderColor='#0f172a'
          animate={!config.benchmarkMode}
          xScale={{
            type: 'linear',
            min: domainX[0],
            max: domainX[1],
          }}
          yScale={{ type: 'linear', min: domainY[0], max: domainY[1] }}
          enableGridX={true}
          enableGridY={true}
          gridXValues={10}
          gridYValues={6}
          axisBottom={{
            legend: labels.x,
            legendPosition: 'middle',
            legendOffset: 50,
          }}
          axisLeft={{
            legend: labels.y,
            legendPosition: 'middle',
            legendOffset: -50,
            tickValues: 6,
          }}
          theme={{
            axis: {
              domain: { line: { stroke: '#475569' } },
              ticks: {
                line: { stroke: '#475569' },
                text: { fill: '#cbd5e1', fontSize: 12 },
              },
              legend: {
                text: { fill: '#94a3b8', fontSize: 16 },
              },
            },
            grid: {
              line: { stroke: '#334155', strokeDasharray: '3 3' },
            },
            tooltip: {
              container: {
                background: 'rgba(15,23,42,0.95)',
                border: '1px solid #475569',
                borderRadius: 6,
                padding: '8px 10px',
                color: '#e2e8f0',
                fontSize: 13,
              },
            },
          }}
          tooltip={({ node }) => (
            <NivoTooltip
              fields={[
                { label: labels.x, value: Number(node.data.x).toFixed(1) },
                { label: labels.y, value: Number(node.data.y).toFixed(1) },
              ]}
            />
          )}
        />
      </div>
    </div>
  );
}
