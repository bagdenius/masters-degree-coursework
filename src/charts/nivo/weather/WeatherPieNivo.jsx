import { ResponsivePie } from '@nivo/pie';
import { useRef } from 'react';
import { useDataset } from '../../../lib/useDataset';
import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';
import { transformWeatherPie } from '../../../utils/weatherTransforms';
import NivoTooltip from '../NivoTooltip';

const COLORS = [
  '#60a5fa',
  '#34d399',
  '#fbbf24',
  '#f87171',
  '#c084fc',
  '#3b82f6',
  '#0ea5e9',
  '#22d3ee',
  '#93c5fd',
  '#d8b4fe',
];

export default function WeatherPieNivo({ config }) {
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

  const processed = transformWeatherPie(data);
  const total = processed.reduce((s, d) => s + d.value, 0);

  const nivoData = processed.map((d, i) => {
    const rawPercent = (d.value / total) * 100;

    const percent = Number.isInteger(rawPercent)
      ? rawPercent
      : rawPercent.toFixed(1);

    return {
      id: d.name,
      label: d.name,
      value: d.value,
      color: COLORS[i % COLORS.length],
      percent,
    };
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minHeight: 420,
        display: 'flex',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      {/* Legend (absolute) */}
      <div
        style={{
          position: 'absolute',
          right: 10,
          top: '50%',
          transform: 'translateY(-50%)',
          color: '#cbd5e1',
          fontSize: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          zIndex: 10,
        }}
      >
        {nivoData.map((item, i) => (
          <div
            key={i}
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: item.color,
              }}
            />
            {item.id}
          </div>
        ))}
      </div>

      {/* Pie Chart */}
      <div style={{ width: '60%', height: '85%', minWidth: 350 }}>
        <ResponsivePie
          onMouseMove={() => {
            hoverTester.measureOnce();
          }}
          data={nivoData}
          margin={{ top: 40, right: 100, bottom: 30, left: 40 }}
          innerRadius={0.4}
          padAngle={1}
          cornerRadius={3}
          activeOuterRadiusOffset={5}
          colors={{ datum: 'data.color' }}
          /* ---------------- LABELS ---------------- */
          enableArcLabels={false}
          enableArcLinkLabels={true}
          arcLinkLabelsSkipAngle={3}
          arcLinkLabelsTextColor={{ from: 'color' }}
          arcLinkLabelsThickness={0}
          arcLinkLabelsDiagonalLength={20}
          arcLinkLabelsStraightLength={0}
          arcLinkLabelsColor={{ from: 'color' }}
          arcLinkLabel={(d) => `${d.id} ${d.data.percent}%`}
          /* ---------------- ANIMATION ---------------- */
          animate={!config.benchmarkMode}
          /* ---------------- THEME ---------------- */
          theme={{
            labels: {
              text: {
                fontSize: 16,
                fontWeight: 500,
              },
            },
          }}
          /* ---------------- TOOLTIP ---------------- */
          tooltip={({ datum }) => (
            <NivoTooltip
              title={datum.id}
              fields={[
                { label: 'Records', value: datum.value },
                { label: 'Share', value: `${datum.data.percent}%` },
              ]}
            />
          )}
        />
      </div>
    </div>
  );
}
