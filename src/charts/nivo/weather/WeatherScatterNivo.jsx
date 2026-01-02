import { ResponsiveScatterPlot } from '@nivo/scatterplot';
import { useRef } from 'react';
import { useDataset } from '../../../lib/useDataset';
import { axisLabels } from '../../../utils/axisLabelMapping';
import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';
import { transformWeatherScatter } from '../../../utils/weatherTransforms';
import NivoTooltip from '../NivoTooltip';

export default function WeatherScatterNivo({ config }) {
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

  const processed = transformWeatherScatter(data, config.chartSubType);

  const labels = axisLabels[config.chartSubType] || {
    x: 'Category',
    y: 'Value',
  };

  const nivoData = [
    {
      id: config.chartSubType,
      data: processed.map((p) => ({
        x: p.x,
        y: p.y,
      })),
    },
  ];

  const minX = Math.min(...processed.map((p) => p.x));
  const maxX = Math.max(...processed.map((p) => p.x));
  const minY = Math.min(...processed.map((p) => p.y));
  const maxY = Math.max(...processed.map((p) => p.y));

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minHeight: 400,
        display: 'flex',
      }}
    >
      <div style={{ width: '100%' }}>
        <ResponsiveScatterPlot
          onMouseMove={() => {
            hoverTester.measureOnce();
          }}
          data={nivoData}
          margin={{ top: 40, right: 40, bottom: 80, left: 70 }}
          xScale={{ type: 'linear', min: minX - 1, max: maxX + 1 }}
          yScale={{ type: 'linear', min: minY - 1, max: maxY + 1 }}
          colors={() => '#ff6f56'}
          blendMode='normal'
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
                background: 'rgba(15,23,42,0.95)',
                border: '1px solid #475569',
                borderRadius: 6,
                padding: '8px 10px',
                color: '#e2e8f0',
                fontSize: 13,
              },
            },
          }}
          gridXValues={8}
          gridYValues={8}
          axisBottom={{
            legend: labels.x,
            legendPosition: 'middle',
            legendOffset: 50,
          }}
          axisLeft={{
            legend: labels.y,
            legendPosition: 'middle',
            legendOffset: -50,
            tickValues: 8,
          }}
          nodeSize={7}
          nodeBorderWidth={2}
          nodeBorderColor={{ from: 'color', modifiers: [['darker', 0.2]] }}
          nodeOpacity={0.85}
          activeNodeSize={10}
          activeNodeBorderWidth={2}
          activeNodeBorderColor={{
            from: 'color',
            modifiers: [['brighter', 1]],
          }}
          tooltip={({ node }) => (
            <NivoTooltip
              fields={[
                { label: labels.x, value: Number(node.data.x).toFixed(1) },
                {
                  label: labels.y,
                  value: Number(node.data.y).toFixed(1),
                },
              ]}
            />
          )}
          animate={!config.benchmarkMode}
        />
      </div>
    </div>
  );
}
