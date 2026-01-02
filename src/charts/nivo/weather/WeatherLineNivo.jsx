import { ResponsiveLine } from '@nivo/line';

import NivoTooltip from '../NivoTooltip';

import { useRef } from 'react';
import { useDataset } from '../../../lib/useDataset';
import { axisLabels } from '../../../utils/axisLabelMapping';
import { formatDate } from '../../../utils/helpers';
import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';
import { transformWeatherLine } from '../../../utils/weatherTransforms';
import AnimatedLinesLayer from '../layers/animatedLinesLayer';
import AnimatedPointsLayer from '../layers/animatedPointsLayer';

export default function WeatherLineNivo({ config }) {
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

  const processed = transformWeatherLine(data, config.chartSubType);
  const ys = processed.map((d) => d.y);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const padding = (maxY - minY) * 0.1;

  const labels = axisLabels[config.chartSubType] || {
    x: 'Category',
    y: 'Value',
  };

  const nivoData = [
    {
      id: config.chartSubType,
      color: '#ff6f56',
      data: processed.map((d) => ({
        x: new Date(d.x),
        y: d.y,
      })),
    },
  ];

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
        <ResponsiveLine
          data={nivoData}
          onMouseMove={() => {
            hoverTester.measureOnce();
          }}
          animate={true}
          motionConfig='gentle'
          layers={[
            'grid',
            'axes',
            (props) => (
              <AnimatedLinesLayer {...props} chartId={config.library} />
            ),
            (props) => (
              <AnimatedPointsLayer {...props} chartId={config.library} />
            ),
            'mesh',
            'legends',
          ]}
          margin={{ top: 40, right: 40, bottom: 80, left: 70 }}
          xScale={{
            type: 'time',
            useUTC: false, // важливо
          }}
          yScale={{
            type: 'linear',
            min: minY - padding,
            max: maxY + padding,
          }}
          curve='monotoneX' // 🔥 аналог Реcharts type="monotone"
          /* ---------------- GRID як у Recharts ---------------- */
          gridXValues={10}
          gridYValues={5}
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
          /* ---------------- AXES ---------------- */
          axisBottom={{
            format: '%d.%m.%Y',
            legend: labels.x,
            legendOffset: 50,
          }}
          axisLeft={{
            legend: labels.y,
            legendPosition: 'middle',
            legendOffset: -55,
            tickValues: 5,
          }}
          /* ---------------- ЛІНІЯ ---------------- */
          colors={['#ff6f56']}
          lineWidth={2} // товщина лінії як у Recharts
          /* ---------------- ТОЧКИ ---------------- */
          pointSize={8}
          pointBorderWidth={2}
          pointColor='#ff6f56'
          pointBorderColor='#0f172a'
          enablePointLabel={false}
          pointHoverRadius={8} // збільшується як activeDot у Recharts
          /* ---------------- TOOLTIP ---------------- */
          tooltip={({ point }) => (
            <NivoTooltip
              fields={[
                {
                  label: 'Date',
                  value: formatDate(
                    point.data.x instanceof Date
                      ? point.data.x.toISOString()
                      : point.data.x
                  ),
                },
                {
                  label: labels.y,
                  value: point.data.y,
                },
              ]}
            />
          )}
          useMesh={true}
        />
      </div>
    </div>
  );
}
