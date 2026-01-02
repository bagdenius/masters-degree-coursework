import * as d3 from 'd3';
import { useEffect, useRef, useState } from 'react';
import { useDataset } from '../../../lib/useDataset';
import { transformWeatherScatter } from '../../../utils/weatherTransforms';
import { createTooltip } from '../../../utils/tooltip';
import { formatField } from '../../../utils/helpers';
import { RenderTimeMeter } from '../../../utils/performance/meters/renderTimeMeter';
import { useChartDiagnostics } from '../../../utils/performance/useChartDiagnostics';

const axisLabels = {
  tempVsHumidity: { x: 'Temperature (°C)', y: 'Humidity (%)' },
  windVsPrecipitation: { x: 'Wind Speed (km/h)', y: 'Precipitation (mm)' },
  tempVsWind: { x: 'Temperature (°C)', y: 'Wind Speed (km/h)' },
};

export default function WeatherScatterD3({ config }) {
  const wrapperRef = useRef(null);
  const svgRef = useRef(null);

  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const [_, setHoverPoint] = useState(null);

  // diagnostics
  const { hoverTester } = useChartDiagnostics(
    config.library,
    wrapperRef,
    data,
    config
  );

  // --- Responsive ResizeObserver ---
  useEffect(() => {
    if (!wrapperRef.current) return;

    const obs = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setSize({ width, height });
    });

    obs.observe(wrapperRef.current);
    return () => obs.disconnect();
  }, []);

  // --- Draw chart ---
  useEffect(() => {
    if (loading || !data || !svgRef.current) return;
    if (!size.width || !size.height) return;

    const raw = transformWeatherScatter(data, config.chartSubType);
    const tooltip = createTooltip();

    const points = raw.filter(
      (d) =>
        typeof d.x === 'number' &&
        typeof d.y === 'number' &&
        !Number.isNaN(d.x) &&
        !Number.isNaN(d.y)
    );

    const width = size.width;
    const height = size.height;

    const margin = { top: 30, right: 35, bottom: 80, left: 60 };

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('width', width).attr('height', height);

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

    // --- Scales ---
    const xScale = d3
      .scaleLinear()
      .domain(d3.extent(points, (d) => d.x))
      .nice()
      .range([margin.left, width - margin.right]);

    const yScale = d3
      .scaleLinear()
      .domain(d3.extent(points, (d) => d.y))
      .nice()
      .range([height - margin.bottom, margin.top]);

    // --- GRID (Recharts style) ---
    const gridGroup = svg.append('g');

    // horizontal
    gridGroup
      .selectAll('line.h-grid')
      .data(yScale.ticks(8))
      .enter()
      .append('line')
      .attr('x1', margin.left)
      .attr('x2', width - margin.right)
      .attr('y1', (d) => yScale(d))
      .attr('y2', (d) => yScale(d))
      .attr('stroke', '#334155')
      .attr('stroke-dasharray', '3 3')
      .attr('stroke-opacity', 0.75);

    // vertical
    gridGroup
      .selectAll('line.v-grid')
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

    // --- Axes ---
    svg
      .append('g')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(6))
      .selectAll('text')
      .style('fill', '#cbd5e1')
      .style('font-size', '12px');

    svg
      .append('g')
      .attr('transform', `translate(${margin.left}, 0)`)
      .call(d3.axisLeft(yScale).ticks(6))
      .selectAll('text')
      .style('fill', '#cbd5e1')
      .style('font-size', '12px');

    const { x: xLabel, y: yLabel } = axisLabels[config.chartSubType];

    // X label
    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', height - 23)
      .attr('text-anchor', 'middle')
      .style('fill', '#94a3b8')
      .style('font-size', '16px')
      .text(xLabel);

    // Y label
    svg
      .append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', 18)
      .attr('text-anchor', 'middle')
      .style('fill', '#94a3b8')
      .style('font-size', '16px')
      .text(yLabel);

    // --- Points ---
    const circles = svg
      .selectAll('.dot')
      .data(points)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('cx', (d) => xScale(d.x))
      .attr('cy', (d) => yScale(d.y))
      .attr('r', 0)
      .attr('fill', '#33b864')
      .attr('stroke', '#0f172a')
      .attr('stroke-width', 1)
      .style('cursor', 'pointer')
      .on('mousemove', function (event, d) {
        setHoverPoint(d);

        const xField = formatField({ label: xLabel, value: d.x });
        const yField = formatField({ label: yLabel, value: d.y });

        tooltip.show(
          `
            <b>${xField.label}:</b> ${xField.value}<br/>
            <b>${yField.label}:</b> ${yField.value}
          `,
          event.pageX,
          event.pageY
        );

        d3.select(this)
          .attr('fill', '#33b864')
          .transition()
          .duration(80)
          .attr('r', 6);
        hoverTester.measureOnce();
      })
      .on('mouseleave', function () {
        tooltip.hide();
        setHoverPoint(null);

        d3.select(this)
          .transition()
          .duration(80)
          .attr('r', 4)
          .attr('fill-opacity', 0.8);
      });

    // appear animation
    circles
      .transition()
      .duration(400)
      .delay((_, i) => i * 4)
      .attr('r', 4)
      .attr('fill-opacity', 0.8);
  }, [data, loading, size, config]);

  return (
    <div ref={wrapperRef} className='w-full h-full'>
      <svg ref={svgRef} className='w-full h-full' />
    </div>
  );
}
