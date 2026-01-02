import { useRef, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';

import { useDataset } from '../../../lib/useDataset';
import { axisLabels } from '../../../utils/axisLabelMapping';
import { transformWeatherBar } from '../../../utils/weatherTransforms';

import AutoSizer from '../components/AutoSizer';
import { CustomBarShape } from '../components/CustomBarShape';
import CustomTooltip from '../components/CustomTooltip';

import { formatDate, isValidDateString } from '../../../utils/helpers';
import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';

export default function WeatherBarRecharts({ config }) {
  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);
  const [hoverIndex, setHoverIndex] = useState(null);
  const wrapperRef = useRef(null);

  // diagnostics
  const { hoverTester } = useChartDiagnostics(
    config.library,
    wrapperRef,
    data,
    config
  );

  if (loading || !data) return <div>Loading...</div>;

  const chartData = transformWeatherBar(data, config.chartSubType);
  const labels = axisLabels[config.chartSubType] || {
    x: 'Category',
    y: 'Value',
  };

  return (
    <div className='w-full h-full'>
      <AutoSizer>
        {({ width, height }) => (
          <BarChart
            width={width}
            height={height}
            data={chartData}
            margin={{ top: 20, right: 30, bottom: 50, left: 10 }}
            onMouseMove={() => {
              hoverTester.measureOnce();
            }}
          >
            {/* Grid */}
            <CartesianGrid
              stroke='#334155'
              vertical={false}
              strokeDasharray='3 3'
            />

            {/* X Axis */}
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

            {/* Y Axis */}
            <YAxis
              tick={{ fill: '#cbd5e1', fontSize: 12 }}
              tickCount={7}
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
              cursor={false}
              content={<CustomTooltip labels={labels} />}
            />

            {/* Bar */}
            <Bar
              dataKey='y'
              fill='#38bdf8'
              radius={[4, 4, 0, 0]}
              isAnimationActive={!config.benchmarkMode}
              shape={(props) => (
                <CustomBarShape
                  {...props}
                  hovered={hoverIndex === props.index}
                />
              )}
              onMouseMove={(data, index) => setHoverIndex(index)}
              onMouseLeave={() => setHoverIndex(null)}
              onAnimationEnd={() => {
                const handler =
                  window.__chartAnimationEndHandlers?.[config.library];
                handler && handler();
              }}
            />
          </BarChart>
        )}
      </AutoSizer>
    </div>
  );
}
