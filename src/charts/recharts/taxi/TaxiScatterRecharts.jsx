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
import { transformTaxiScatter } from '../../../utils/taxiTransforms';

import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';
import AutoSizer from '../components/AutoSizer';
import CustomTooltip from '../components/CustomTooltip';
import { useScatterAnimationWatcher } from '../components/ScatterAnimationWatcher';

export default function TaxiScatterRecharts({ config }) {
  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);
  const wrapperRef = useRef(null);

  // diagnostics
  const { hoverTester } = useChartDiagnostics(
    config.library,
    wrapperRef,
    data,
    config
  );

  useScatterAnimationWatcher(
    config.library,
    wrapperRef,
    !config.benchmarkMode,
    config.chartType,
    config.chartSubType
  );

  if (loading || !data) return <div>Loading...</div>;

  const chartData = transformTaxiScatter(data, config.chartSubType);

  const labels = axisLabels[config.chartSubType] || {
    x: 'Category',
    y: 'Value',
  };

  return (
    <div ref={wrapperRef} className='w-full h-full'>
      <AutoSizer>
        {({ width, height }) => (
          <ScatterChart
            width={width}
            height={height}
            margin={{ top: 20, right: 30, bottom: 50, left: 10 }}
            onMouseMove={() => hoverTester.measureOnce()}
          >
            {/* Grid */}
            <CartesianGrid stroke='#334155' strokeDasharray='3 3' />

            {/* X axis */}
            <XAxis
              type='number'
              dataKey='x'
              tick={{ fill: '#cbd5e1', fontSize: 12 }}
              axisLine={{ stroke: '#475569' }}
              tickLine={{ stroke: '#475569' }}
              domain={[(d) => d - 1, (d) => d + 1]}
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
              tickFormatter={(v) => Number(v.toFixed(1))}
              axisLine={{ stroke: '#475569' }}
              tickLine={{ stroke: '#475569' }}
              domain={[(d) => d - 1, (d) => d + 1]}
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

            {/* Scatter points */}
            <Scatter
              data={chartData}
              fill='#22d3ee'
              animationDuration={10000}
              isAnimationActive={!config.benchmarkMode}
              shape='circle'
            />
          </ScatterChart>
        )}
      </AutoSizer>
    </div>
  );
}
