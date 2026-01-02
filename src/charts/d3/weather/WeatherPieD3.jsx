import * as d3 from 'd3';
import { useEffect, useRef, useState } from 'react';
import { useDataset } from '../../../lib/useDataset';
import { transformWeatherPie } from '../../../utils/weatherTransforms';
import { createTooltip } from '../../../utils/tooltip';
import { RenderTimeMeter } from '../../../utils/performance/meters/renderTimeMeter';
import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';

const COLORS = [
  '#60a5fa',
  '#34d399',
  '#fbbf24',
  '#f87171',
  '#c084fc',
  '#38bdf8',
  '#fb7185',
  '#4ade80',
  '#818cf8',
  '#facc15',
];

export default function WeatherPieD3({ config }) {
  const wrapperRef = useRef(null);
  const svgRef = useRef(null);
  const legendRef = useRef(null);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);

  // diagnostics
  const { hoverTester } = useChartDiagnostics(
    config.library,
    wrapperRef,
    data,
    config
  );

  // responsive
  useEffect(() => {
    if (!wrapperRef.current) return;

    const obs = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setSize({ width, height });
    });

    obs.observe(wrapperRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (loading || !data || !svgRef.current) return;
    if (!size.width || !size.height) return;

    const rows = transformWeatherPie(data);
    const tooltip = createTooltip();
    const svg = d3.select(svgRef.current);
    const legend = d3.select(legendRef.current);

    svg.selectAll('*').remove();
    legend.selectAll('*').remove();

    const points = rows.filter(
      (d) =>
        typeof d.name === 'string' &&
        typeof d.value === 'number' &&
        !Number.isNaN(d.value)
    );

    const width = size.width;
    const height = size.height;

    const cx = width / 2;
    const cy = height / 2;

    const radius = Math.min(width, height) * 0.38;
    const innerR = radius * 0.5;
    const outerR = radius;

    const g = svg.append('g').attr('transform', `translate(${cx}, ${cy})`);

    if (!points.length) {
      svg
        .append('text')
        .attr('x', cx)
        .attr('y', cy)
        .attr('text-anchor', 'middle')
        .style('fill', '#e2e8f0')
        .text('No data');
      return;
    }

    const pie = d3
      .pie()
      .sort(null)
      .padAngle(0.01)
      .value((d) => d.value);

    const arc = d3.arc().innerRadius(innerR).outerRadius(outerR);
    const arcs = pie(points);

    // ==========================
    // SECTORS
    // ==========================
    g.selectAll('path')
      .data(arcs)
      .enter()
      .append('path')
      .attr('fill', (_, i) => COLORS[i % COLORS.length])
      .attr('stroke', '#0f172a')
      .attr('stroke-width', 1)
      .attr('opacity', 1)
      .attr('d', arc)
      .style('cursor', 'pointer')
      .on('mousemove', (event, d) => {
        event.target.style.opacity = 0.8;

        tooltip.show(
          `
          <b>${d.data.name}</b><br/>
          Records: ${d.data.value}
        `,
          event.pageX,
          event.pageY
        );
        hoverTester.measureOnce();
      })
      .on('mouseleave', (event) => {
        tooltip.hide();
        event.target.style.opacity = 1;
      })
      .transition()
      .duration(config.benchmarkMode ? 0 : 700)
      .attrTween('d', function (d) {
        const i = d3.interpolate(d.startAngle, d.endAngle);
        return (t) => {
          d.endAngle = i(t);
          return arc(d);
        };
      });

    // SMART LABELS (Recharts-like)
    const total = d3.sum(points, (p) => p.value);
    const labelOffset = 28;

    g.selectAll('text')
      .data(arcs)
      .enter()
      .append('text')
      .each(function (d, i) {
        const angle = (d.startAngle + d.endAngle) / 2 - Math.PI / 2;

        const x = Math.cos(angle) * (outerR + labelOffset);
        const y = Math.sin(angle) * (outerR + labelOffset);

        const pct = d.data.value / total;
        const label =
          pct > 0.03 ? `${d.data.name} ${Math.round(pct * 100)}%` : '';

        d3.select(this)
          .attr('x', x)
          .attr('y', y)
          .text(label)
          .style('fill', COLORS[i % COLORS.length])
          .style('font-size', '16px')
          .style('text-anchor', x > 0 ? 'start' : 'end')
          .style('alignment-baseline', 'middle')
          .style('pointer-events', 'none')
          .style('opacity', 0)
          .transition()
          .duration(700)
          .style('opacity', 1);
      });

    // ==========================
    // LEGEND RIGHT SIDE
    // ==========================
    legend
      .selectAll('div')
      .data(points)
      .enter()
      .append('div')
      .style('display', 'flex')
      .style('align-items', 'center')
      .style('gap', '8px')
      .style('color', '#cbd5e1')
      .style('font-size', '13px')
      .html(
        (d, i) => `
        <div style="
          width:12px;
          height:12px;
          border-radius:50%;
          background:${COLORS[i % COLORS.length]};
        "></div>
        <span>${d.name}</span>
      `
      );
  }, [data, loading, size, config]);

  return (
    <div ref={wrapperRef} className='w-full h-full relative overflow-hidden'>
      <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />

      <div
        ref={legendRef}
        style={{
          position: 'absolute',
          right: '20px',
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}
      />
    </div>
  );
}
