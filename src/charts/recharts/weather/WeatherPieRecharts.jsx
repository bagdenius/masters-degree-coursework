import { useRef } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { useDataset } from '../../../lib/useDataset';
import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';
import { transformWeatherPie } from '../../../utils/weatherTransforms';

const COLORS = [
  '#60a5fa', // blue
  '#34d399', // green
  '#fbbf24', // amber
  '#f87171', // red
  '#c084fc', // purple
];

export default function WeatherPieRecharts({ config }) {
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

  const pieData = transformWeatherPie(data);

  return (
    <div className='w-full h-full flex items-center justify-center relative'>
      {/* Графік */}
      <div className='w-3/5 h-full flex items-center justify-center'>
        <ResponsiveContainer width='100%' height='100%'>
          <PieChart
            onMouseMove={() => {
              hoverTester.measureOnce();
            }}
          >
            <Pie
              data={pieData}
              dataKey='value'
              cx='50%'
              cy='50%'
              innerRadius='40%'
              outerRadius='70%'
              paddingAngle={1}
              stroke='#0f172a'
              strokeWidth={1}
              isAnimationActive={!config.benchmarkMode}
              labelLine={false}
              label={({ name, percent }) =>
                `${name} ${Math.round(percent * 100)}%`
              }
              onAnimationEnd={() => {
                const handler =
                  window.__chartAnimationEndHandlers?.[config.library];
                handler && handler();
              }}
            >
              {pieData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={COLORS[i % COLORS.length]}
                  // Без hover-scale → tooltip не стрибає
                  style={{ transition: 'opacity 0.2s' }}
                  onMouseEnter={(e) => (e.target.style.opacity = '0.8')}
                  onMouseLeave={(e) => (e.target.style.opacity = '1')}
                />
              ))}
            </Pie>

            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || !payload[0]) return null;

                const item = payload[0].payload;

                return (
                  <div
                    style={{
                      background: 'rgba(15, 23, 42, 0.95)',
                      border: '1px solid #475569',
                      borderRadius: '6px',
                      padding: '8px 10px',
                      color: '#e2e8f0',
                      fontSize: '14px',
                      pointerEvents: 'none', // виключає курсор
                    }}
                  >
                    <div>
                      <b>{item.name}</b>
                    </div>
                    <div>Records: {item.value}</div>
                  </div>
                );
              }}
              wrapperStyle={{ outline: 'none' }}
              cursor={false} // важливо: не виділяємо сектор сірим
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Легенда справа — НЕ рухає графік */}
      <div className='absolute right-4 top-1/2 -translate-y-1/2 space-y-1 text-slate-300 text-sm'>
        {pieData.map((item, i) => (
          <div key={i} className='flex items-center gap-2'>
            <div
              className='w-3 h-3 rounded-full'
              style={{ backgroundColor: COLORS[i % COLORS.length] }}
            ></div>
            <span>{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
