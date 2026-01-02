import * as d3 from 'd3';
import { useEffect, useRef, useState } from 'react';
import { useDataset } from '../../../lib/useDataset';
import { formatField } from '../../../utils/helpers';
import { transformTaxiPie } from '../../../utils/taxiTransforms';
import { createTooltip } from '../../../utils/tooltip';
import { RenderTimeMeter } from '../../../utils/performance/meters/renderTimeMeter';
import { FPSMeter } from '../../../utils/performance/meters/fpsMeter';

const COLORS = [
  '#60a5fa', // blue
  '#34d399', // green
  '#fbbf24', // amber
  '#f87171', // red
  '#c084fc', // purple
];

export default function TaxiPieD3({ config }) {
  const wrapperRef = useRef(null);
  const svgRef = useRef(null);
  const legendRef = useRef(null);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);

  // render time test
  useEffect(() => {
    const timer = new RenderTimeMeter('TaxiPieD3');
    if (!data) return;
    const token = timer.startMeasure();
    timer.endAfterStableFrame(token);
  }, [data]);

  // fps meter
  const fps = new FPSMeter('TaxiPieD3');
  useEffect(() => {
    fps.start();
    return () => fps.stop();
  }, []);

  // Responsive container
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

    const rows = transformTaxiPie(data, config.chartSubType);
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

    const radius = Math.min(width, height) * 0.4;
    const innerR = radius * 0.55;
    const outerR = radius;

    const g = svg
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    if (!points.length) {
      svg
        .append('text')
        .attr('x', width / 2)
        .attr('y', height / 2)
        .attr('text-anchor', 'middle')
        .style('fill', '#e2e8f0')
        .text('No data');
      return;
    }

    // ==== PIE ====
    const pie = d3
      .pie()
      .sort(null)
      .padAngle(0.01)
      .value((d) => d.value);

    const arc = d3.arc().innerRadius(innerR).outerRadius(outerR);

    const arcs = pie(points);

    // ==== SECTORS ====
    g.selectAll('path')
      .data(arcs)
      .enter()
      .append('path')
      .attr('fill', (_, i) => COLORS[i % COLORS.length])
      .attr('stroke', '#0f172a')
      .style('cursor', 'pointer')
      .attr('stroke-width', 1)
      .attr('opacity', 1)
      .on('mousemove', (event, d) => {
        event.target.style.opacity = 0.85;

        // Tooltip content (like Recharts)
        const { label, value } = formatField({
          label: 'Records',
          value: d.data.value,
        });

        tooltip.show(
          `
            <b>${d.data.name}</b><br/>
            <b>${label}:</b> ${value}
          `,
          event.pageX,
          event.pageY
        );
      })
      .on('mouseleave', (event) => {
        tooltip.hide();
        event.target.style.opacity = 1;
      })
      .transition()
      .duration(config.benchmarkMode ? 0 : 650)
      .attrTween('d', function (d) {
        const i = d3.interpolate(d.startAngle, d.endAngle);
        return (t) => {
          d.endAngle = i(t);
          return arc(d);
        };
      });

    // ==== OUTSIDE LABELS (compact Recharts-style, close to arc, no lines) ====

    const labelArc = d3
      .arc()
      .innerRadius(outerR * 1.05) // ближче, ніж попередній варіант
      .outerRadius(outerR * 1.1);

    g.selectAll('.label')
      .data(arcs)
      .enter()
      .append('text')
      .attr('class', 'label')
      .attr('transform', (d) => {
        const [x, y] = labelArc.centroid(d);
        return `translate(${x}, ${y})`;
      })
      .style('font-size', '16px')
      .style('font-weight', '500')
      .style('fill', (d, i) => COLORS[i % COLORS.length]) // колір тексту = колір сектора
      .style('text-anchor', (d) => {
        const [x] = labelArc.centroid(d);
        return x >= 0 ? 'start' : 'end';
      })
      .attr('dy', '0.35em')
      .text((d) => {
        const total = d3.sum(points, (p) => p.value);
        const pct = d.data.value / total;

        if (pct < 0.03) return ''; // не підписуємо дрібні сектори

        return `${d.data.name} ${Math.round(pct * 100)}%`;
      })
      .style('opacity', 0)
      .transition()
      .duration(350)
      .style('opacity', 1);

    // ==== LEGEND ====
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
    <div
      ref={wrapperRef}
      className='w-full h-full flex items-center justify-center relative'
      style={{ position: 'relative' }}
    >
      <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />

      {/* Legend — styled like Recharts */}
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
