import { ResponsivePie } from '@nivo/pie';
import { useDataset } from '../../../lib/useDataset';
import { transformTaxiPie } from '../../../utils/taxiTransforms';
import NivoTooltip from '../NivoTooltip';
import { useEffect } from 'react';
import { RenderTimeMeter } from '../../../utils/performance/meters/renderTimeMeter';

const COLORS = ['#60a5fa', '#34d399', '#fbbf24', '#f87171', '#c084fc'];

export default function TaxiPieNivo({ config }) {
  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);

  // render time test
  useEffect(() => {
    const timer = new RenderTimeMeter('TaxiPieNivo');
    if (!data) return;
    const token = timer.startMeasure();
    timer.endAfterStableFrame(token);
  }, [data]);

  if (loading || !data) return 'Loading...';

  const processed = transformTaxiPie(data, config.chartSubType);

  const total = processed.reduce((sum, d) => sum + d.value, 0);

  const chartData = processed.map((p, i) => {
    const percent = (p.value / total) * 100;

    return {
      id: p.name,
      label: p.name,
      value: p.value,
      color: COLORS[i % COLORS.length],
      percent: Number.isInteger(percent) ? percent : percent.toFixed(1),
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
      {/* Legend */}
      <div
        style={{
          position: 'absolute',
          right: 15,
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
        {chartData.map((item, i) => (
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

      {/* Chart */}
      <div style={{ width: '60%', height: '85%', minWidth: 350 }}>
        <ResponsivePie
          data={chartData}
          innerRadius={0.4}
          padAngle={1}
          cornerRadius={3}
          activeOuterRadiusOffset={6}
          sortByValue={true}
          colors={{ datum: 'data.color' }}
          /* --- Виправляємо злипання arc link labels --- */
          enableArcLabels={false}
          enableArcLinkLabels={true}
          arcLinkLabelsSkipAngle={10}
          arcLinkLabelsDiagonalLength={15}
          arcLinkLabelsStraightLength={0}
          arcLinkLabelsTextColor={{ from: 'color' }}
          arcLinkLabelsThickness={0}
          arcLinkLabel={(d) => `${d.id} ${d.data.percent}%`}
          margin={{ top: 40, right: 100, bottom: 30, left: 40 }}
          theme={{
            labels: {
              text: {
                fontSize: 16,
                fontWeight: 500,
              },
            },
          }}
          tooltip={({ datum }) => (
            <NivoTooltip
              title={datum.id}
              fields={[
                {
                  label: 'Records',
                  value: `${datum.value} (${datum.data.percent}%)`,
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
