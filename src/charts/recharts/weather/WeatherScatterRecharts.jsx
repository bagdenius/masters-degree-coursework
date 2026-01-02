import { useRef } from 'react';
import {
  CartesianGrid,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDataset } from '../../../lib/useDataset';
import { axisLabels } from '../../../utils/axisLabelMapping';
import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';
import { transformWeatherScatter } from '../../../utils/weatherTransforms';
import AutoSizer from '../components/AutoSizer';
import CustomTooltip from '../components/CustomTooltip';

export default function WeatherScatterRecharts({ config }) {
  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);
  const wrapperRef = useRef(null);

  // diagnostics
  const { hoverTester } = useChartDiagnostics(
    config.library,
    wrapperRef,
    data,
    config
  );

  if (loading || !data) return <div>Loading...</div>;

  const chartData = transformWeatherScatter(data, config.chartSubType);
  const labels = axisLabels[config.chartSubType] || {
    x: 'Category',
    y: 'Value',
  };

  return (
    <div className='w-full h-full'>
      <AutoSizer>
        {({ width, height }) => (
          <ScatterChart
            width={width}
            height={height}
            margin={{ top: 20, right: 30, bottom: 50, left: 10 }}
            onMouseMove={() => {
              hoverTester.measureOnce();
            }}
          >
            {/* Grid */}
            <CartesianGrid stroke='#334155' strokeDasharray='3 3' />

            {/* X axis */}
            <XAxis
              type='number'
              dataKey='x'
              tick={{ fill: '#cbd5e1', fontSize: 12 }}
              tickCount={10}
              axisLine={{ stroke: '#475569' }}
              tickLine={{ stroke: '#475569' }}
              label={{
                value: labels.x,
                position: 'insideBottom',
                offset: -25,
                fill: '#94a3b8',
                fontSize: 16,
              }}
            />

            {/* Y axis */}
            <YAxis
              type='number'
              dataKey='y'
              tick={{ fill: '#cbd5e1', fontSize: 12 }}
              tickCount={8}
              axisLine={{ stroke: '#475569' }}
              tickLine={{ stroke: '#475569' }}
              label={{
                value: labels.y,
                angle: -90,
                position: 'insideLeft',
                offset: 10,
                fill: '#94a3b8',
                fontSize: 16,
              }}
            />

            {/* Tooltip */}
            <Tooltip
              content={<CustomTooltip labels={labels} />}
              cursor={{
                stroke: '#94a3b8',
                strokeWidth: 0.5,
                strokeOpacity: 0.3,
              }}
            />

            {/* Points */}
            <Scatter
              data={chartData}
              fill='#22d3ee'
              shape='circle'
              isAnimationActive={!config.benchmarkMode}
              onAnimationEnd={() => {
                const handler =
                  window.__chartAnimationEndHandlers?.[config.library];
                handler && handler();
              }}
            />
          </ScatterChart>
        )}
      </AutoSizer>
    </div>
  );
}
