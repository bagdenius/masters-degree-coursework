import { useRef } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { useDataset } from '../../../lib/useDataset';
import { axisLabels } from '../../../utils/axisLabelMapping';
import { transformWeatherLine } from '../../../utils/weatherTransforms';
import AutoSizer from '../components/AutoSizer';
import CustomTooltip from '../components/CustomTooltip';

import { formatDate, isValidDateString } from '../../../utils/helpers';
import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';

export default function WeatherLineRecharts({ config }) {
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

  const chartData = transformWeatherLine(data, config.chartSubType);
  const labels = axisLabels[config.chartSubType] || {
    x: 'Category',
    y: 'Value',
  };

  return (
    <div className='w-full h-full'>
      <AutoSizer>
        {({ width, height }) => (
          <LineChart
            width={width}
            height={height}
            data={chartData}
            margin={{ top: 20, right: 30, bottom: 50, left: 10 }}
            onMouseMove={() => {
              hoverTester.measureOnce();
            }}
          >
            <CartesianGrid stroke='#334155' strokeDasharray='3 3' />
            <XAxis
              dataKey='x'
              tickFormatter={(v) => (isValidDateString(v) ? formatDate(v) : v)}
              tick={{ fill: '#cbd5e1', fontSize: 12 }}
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
            <YAxis
              tick={{ fill: '#cbd5e1', fontSize: 12 }}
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
            <Tooltip content={<CustomTooltip labels={labels} />} />
            <Line
              type='monotone'
              dataKey='y'
              stroke='#22d3ee'
              strokeWidth={2}
              dot={{ r: 3, fill: '#22d3ee' }}
              activeDot={{ r: 5 }}
              isAnimationActive={!config.benchmarkMode}
              onAnimationEnd={() => {
                const handler =
                  window.__chartAnimationEndHandlers?.[config.library];
                handler && handler();
              }}
            />
          </LineChart>
        )}
      </AutoSizer>
    </div>
  );
}
