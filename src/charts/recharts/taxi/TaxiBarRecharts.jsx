import { useRef } from 'react';
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';

import { useDataset } from '../../../lib/useDataset';
import { axisLabels } from '../../../utils/axisLabelMapping';
import { transformTaxiBar } from '../../../utils/taxiTransforms';

import AutoSizer from '../components/AutoSizer';
import { CustomBarShape } from '../components/CustomBarShape';
import CustomTooltip from '../components/CustomTooltip';

import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';

export default function TaxiBarRecharts({ config }) {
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

  const chartData = transformTaxiBar(data, config.chartSubType);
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
              strokeDasharray='3 3'
              vertical={false}
            />

            {/* X Axis */}
            <XAxis
              dataKey='x'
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
                fill: 'rgba(148,163,184,0.1)',
              }}
            />

            {/* Bars */}
            <Bar
              dataKey='y'
              fill='#22d3ee'
              shape={<CustomBarShape />}
              isAnimationActive={!config.benchmarkMode}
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
