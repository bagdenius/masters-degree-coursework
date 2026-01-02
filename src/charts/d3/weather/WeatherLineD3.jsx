import * as d3 from 'd3';
import { useEffect, useRef, useState } from 'react';
import { useDataset } from '../../../lib/useDataset';
import { transformWeatherLine } from '../../../utils/weatherTransforms';
import { createTooltip } from '../../../utils/tooltip';
import {
  formatDate,
  isValidDateString,
  formatField,
  formatValue,
} from '../../../utils/helpers';
import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';

const axisLabels = {
  temperature: { x: 'Date', y: 'Temperature (°C)' },
  humidity: { x: 'Date', y: 'Humidity (%)' },
  precipitation: { x: 'Date', y: 'Precipitation (mm)' },
  wind: { x: 'Date', y: 'Wind (km/h)' },
};

export default function WeatherLineD3({ config }) {
  const svgRef = useRef(null);
  const wrapperRef = useRef(null);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);

  // diagnostics
  const { hoverTester } = useChartDiagnostics(
    config.library,
    wrapperRef,
    data,
    config
  );

  // ---- Responsive ----
  useEffect(() => {
    if (!wrapperRef.current) return;

    const obs = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setSize({ width, height });
    });

    obs.observe(wrapperRef.current);
    return () => obs.disconnect();
  }, []);

  // ---- Draw ----
  useEffect(() => {
    if (loading || !data || !svgRef.current) return;
    if (!size.width || !size.height) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const tooltip = createTooltip();

    const rows = transformWeatherLine(data, config.chartSubType);

    // зберігаємо оригінальний x (рядок) + окремо Date для шкали
    const points = rows
      .filter((d) => d.x !== undefined && typeof d.y === 'number')
      .map((d) => ({
        ...d,
        date: isValidDateString(d.x)
          ? new Date(d.x.replace(' ', 'T'))
          : new Date(d.x),
      }))
      .sort((a, b) => a.date - b.date);

    if (!points.length) {
      svg
        .append('text')
        .attr('x', size.width / 2)
        .attr('y', size.height / 2)
        .style('fill', '#e2e8f0')
        .style('text-anchor', 'middle')
        .text('No data');
      return;
    }

    const width = size.width;
    const height = size.height;
    const margin = { top: 25, right: 35, bottom: 80, left: 55 };

    const ys = points.map((d) => d.y);
    const minY = d3.min(ys);
    const maxY = d3.max(ys);
    const padding = (maxY - minY) * 0.1;

    // ---- Scales ----
    const xScale = d3
      .scaleTime()
      .domain(d3.extent(points, (d) => d.date))
      .range([margin.left, width - margin.right]);

    const yScale = d3
      .scaleLinear()
      .domain([minY - padding, maxY + padding])
      .range([height - margin.bottom, margin.top]);

    const line = d3
      .line()
      .x((d) => xScale(d.date))
      .y((d) => yScale(d.y))
      .curve(d3.curveMonotoneX);

    svg.attr('width', width).attr('height', height);

    // ---- Grid ----
    svg
      .append('g')
      .selectAll('line')
      .data(yScale.ticks(6))
      .enter()
      .append('line')
      .attr('x1', margin.left)
      .attr('x2', width - margin.right)
      .attr('y1', (d) => yScale(d))
      .attr('y2', (d) => yScale(d))
      .attr('stroke', '#334155')
      .attr('stroke-dasharray', '3 3')
      .attr('stroke-opacity', 0.75);

    // Vertical grid lines (X grid)
    svg
      .append('g')
      .selectAll('line')
      .data(xScale.ticks(10))
      .enter()
      .append('line')
      .attr('y1', margin.top)
      .attr('y2', height - margin.bottom)
      .attr('x1', (d) => xScale(d))
      .attr('x2', (d) => xScale(d))
      .attr('stroke', '#334155')
      .attr('stroke-dasharray', '3 3')
      .attr('stroke-opacity', 0.75);

    const { x: xLabel, y: yLabel } = axisLabels[config.chartSubType];

    // ---- Line ----
    const path = svg
      .append('path')
      .datum(points)
      .attr('fill', 'none')
      .attr('stroke', '#33b864')
      .attr('stroke-width', 2)
      .attr('d', line);

    const totalLength = path.node().getTotalLength();

    path
      .attr('stroke-dasharray', totalLength)
      .attr('stroke-dashoffset', totalLength)
      .attr('class', 'animated-line')
      .on('animationend', () => {
        const handler = window.__chartAnimationEndHandlers?.[config.library];
        handler && handler();
      });

    // ---- Points + tooltip ----
    svg
      .selectAll('.dot')
      .data(points)
      .enter()
      .append('circle')
      .attr('class', 'dot animated-point')
      .attr('cx', (d) => xScale(d.date))
      .attr('cy', (d) => yScale(d.y))
      .attr('r', 0)
      .attr('fill', '#33b864')
      .attr('stroke-width', 0)
      .on('mousemove', function (event, d) {
        // hover-ефект як activeDot
        d3.select(this)
          .attr('r', 6)
          .attr('stroke', '#33b864')
          .attr('stroke-width', 2);

        let html = '';

        // X field
        const xField = formatField({
          label: xLabel,
          value: d.x,
        });
        html += `<div><b>${xField.label}:</b> ${formatValue(
          xField.value
        )}</div>`;

        // Y field
        const yField = formatField({
          label: yLabel,
          value: d.y,
        });
        html += `<div><b>${yField.label}:</b> ${formatValue(
          yField.value
        )}</div>`;

        // additional fields
        Object.keys(d).forEach((key) => {
          if (key === 'x' || key === 'y' || key === 'date') return;
          if (typeof d[key] === 'object') return;

          const { label, value } = formatField({
            label: key,
            value: d[key],
          });

          html += `<div><b>${label}:</b> ${formatValue(value)}</div>`;
        });

        tooltip.show(html, event.pageX, event.pageY);
        hoverTester.measureOnce();
      })
      .on('mouseleave', function () {
        tooltip.hide();
        d3.select(this).attr('r', 4).attr('stroke-width', 0);
      })
      .transition()
      .duration(config.benchmarkMode ? 0 : 500)
      .delay((_, i) => i * 4)
      .attr('r', 4);

    // ---- X Axis (із форматуванням дат) ----
    const xTicks = xScale.ticks(12);

    svg
      .append('g')
      .attr('transform', `translate(30, ${height - margin.bottom})`)
      .call(
        d3
          .axisBottom(xScale)
          .tickValues(xTicks)
          .tickFormat((d) => formatDate(d.toISOString()))
      )
      .call((g) => g.select('.domain').style('stroke', '#475569'))
      .call((g) => g.selectAll('line').style('stroke', '#475569'))
      .call((g) =>
        g
          .selectAll('text')
          .style('text-anchor', 'end')
          .style('fill', '#cbd5e1')
          .style('font-size', '12px')
      );

    // ---- Y Axis ----
    svg
      .append('g')
      .attr('transform', `translate(${margin.left}, 0)`)
      .call(d3.axisLeft(yScale).ticks(6))
      .call((g) => g.select('.domain').style('stroke', '#475569'))
      .call((g) => g.selectAll('line').style('stroke', '#475569'))
      .call((g) =>
        g.selectAll('text').style('fill', '#cbd5e1').style('font-size', '12px')
      );

    // ---- Axis labels ----
    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', height - 23)
      .attr('text-anchor', 'middle')
      .style('fill', '#94a3b8')
      .style('font-size', '15px')
      .text(xLabel);

    svg
      .append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', 20)
      .attr('text-anchor', 'middle')
      .style('fill', '#94a3b8')
      .style('font-size', '15px')
      .text(yLabel);
  }, [data, loading, size, config]);

  return (
    <div ref={wrapperRef} className='w-full h-full'>
      <svg ref={svgRef} className='w-full h-full' />
    </div>
  );
}
