import * as d3 from 'd3';
import { useEffect, useRef, useState } from 'react';
import { useDataset } from '../../../lib/useDataset';
import { transformWeatherBar } from '../../../utils/weatherTransforms';
import { createTooltip } from '../../../utils/tooltip';
import {
  formatField,
  formatValue,
  isValidDateString,
} from '../../../utils/helpers';
import { RenderTimeMeter } from '../../../utils/performance/meters/renderTimeMeter';
import { FPSMeter } from '../../../utils/performance/meters/fpsMeter';
import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';

const axisLabels = {
  avgTempPerLocation: { x: 'Location', y: 'Avg Temperature (°C)' },
  sumPrecipitationPerDay: { x: 'Date', y: 'Precipitation (mm)' },
};

export default function WeatherBarD3({ config }) {
  const wrapperRef = useRef(null);
  const svgRef = useRef(null);

  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);
  const [size, setSize] = useState({ width: 0, height: 0 });

  // diagnostics
  const { hoverTester } = useChartDiagnostics(
    config.library,
    wrapperRef,
    data,
    config
  );

  // Responsive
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

    const rows = transformWeatherBar(data, config.chartSubType);
    const tooltip = createTooltip();

    const points = rows.filter(
      (d) => typeof d.x !== 'undefined' && typeof d.y === 'number'
    );

    const width = size.width;
    const height = size.height;
    const margin = { top: 20, right: 30, bottom: 80, left: 70 };

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('width', width).attr('height', height);

    if (!points.length) {
      svg
        .append('text')
        .attr('x', width / 2)
        .attr('y', height / 2)
        .text('No data')
        .style('fill', '#e2e8f0')
        .style('text-anchor', 'middle');
      return;
    }

    // X scale (format date when category is date)
    const xScale = d3
      .scaleBand()
      .domain(
        points.map((d) =>
          isValidDateString(d.x) ? new Date(d.x).toISOString() : d.x
        )
      )
      .range([margin.left, width - margin.right])
      .padding(0.25);

    // Y scale
    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(points, (d) => d.y)])
      .nice()
      .range([height - margin.bottom, margin.top]);

    // ===== GRID =====
    svg
      .append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(
        d3
          .axisLeft(yScale)
          .tickSize(-(width - margin.left - margin.right))
          .tickFormat('')
          .ticks(6)
      )
      .call((g) => g.select('.domain').remove())
      .call((g) =>
        g
          .selectAll('line')
          .style('stroke', '#334155')
          .style('stroke-dasharray', '3 3')
      );

    // ===== X AXIS with smart tick skipping =====

    // формат для дат
    const formatTick = (v) => (isValidDateString(v) ? formatValue(v) : v);

    // Розрахунок пропуску тік
    const tickCount = Math.floor((width - margin.left - margin.right) / 60);
    // 60px на одну мітку (як Recharts)
    const values = xScale.domain();
    const step = Math.ceil(values.length / tickCount);

    const xTicks = values.filter((_, i) => i % step === 0);

    svg
      .append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(xScale).tickValues(xTicks).tickFormat(formatTick))
      .call((g) => g.select('.domain').style('stroke', '#475569'))
      .call((g) => g.selectAll('line').style('stroke', '#475569'))
      .call((g) =>
        g.selectAll('text').style('fill', '#cbd5e1').style('font-size', '12px')
      );

    // ===== Y AXIS =====
    svg
      .append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(
        d3
          .axisLeft(yScale)
          .ticks(6)
          .tickFormat((v) => formatValue(v))
      )
      .call((g) => g.select('.domain').style('stroke', '#475569'))
      .call((g) => g.selectAll('line').style('stroke', '#475569'))
      .call((g) =>
        g.selectAll('text').style('fill', '#cbd5e1').style('font-size', '12px')
      );

    // ===== LABELS =====
    const { x: xLabel, y: yLabel } = axisLabels[config.chartSubType];

    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', height - 23)
      .style('text-anchor', 'middle')
      .style('fill', '#94a3b8')
      .style('font-size', '16px')
      .text(xLabel);

    svg
      .append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', 25)
      .style('text-anchor', 'middle')
      .style('fill', '#94a3b8')
      .style('font-size', '16px')
      .text(yLabel);

    // ===== Rounded top bar shape =====
    function roundedRect(x, y, w, h, r = 4) {
      return `
        M${x},${y + r}
        A${r},${r} 0 0 1 ${x + r},${y}
        H${x + w - r}
        A${r},${r} 0 0 1 ${x + w},${y + r}
        V${y + h}
        H${x}
        Z
      `;
    }

    // ===== BARS =====
    const bars = svg
      .selectAll('.bar')
      .data(points)
      .enter()
      .append('path')
      .attr('fill', '#33b864')
      .attr('opacity', 1)
      .attr('stroke-width', 0)
      .attr('d', (d) => {
        const x = xScale(
          isValidDateString(d.x) ? new Date(d.x).toISOString() : d.x
        );
        const w = xScale.bandwidth();
        const y0 = yScale(0);
        return roundedRect(x, y0, w, 0);
      })
      .on('mousemove', function (event, d) {
        d3.select(this)
          .attr('opacity', 0.8)
          .attr('stroke', '#33b864')
          .attr('stroke-width', 2);

        const xField = formatField({ label: xLabel, value: d.x });
        const yField = formatField({ label: yLabel, value: d.y });

        tooltip.show(
          `
            <b>${xField.label}:</b> ${formatValue(xField.value)}<br/>
            <b>${yField.label}:</b> ${formatValue(yField.value)}
          `,
          event.pageX,
          event.pageY
        );
        hoverTester.measureOnce();
      })
      .on('mouseleave', function () {
        tooltip.hide();
        d3.select(this).attr('opacity', 1).attr('stroke-width', 0);
      });

    bars
      .attr('class', 'bar-animated')
      .on('animationend', () => {
        const handler = window.__chartAnimationEndHandlers?.[config.library];
        handler && handler();
      })
      .attr('d', (d) => {
        const x = xScale(
          isValidDateString(d.x) ? new Date(d.x).toISOString() : d.x
        );
        const w = xScale.bandwidth();
        const y = yScale(d.y);
        const h = yScale(0) - y;
        return roundedRect(x, y, w, h);
      });
  }, [data, loading, size, config]);

  if (loading) return <div>Loading...</div>;

  return (
    <div
      ref={wrapperRef}
      style={{ width: '100%', height: '100%', position: 'relative' }}
    >
      <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
