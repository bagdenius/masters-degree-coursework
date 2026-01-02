import * as d3 from 'd3';
import { useEffect, useRef, useState } from 'react';
import { useDataset } from '../../../lib/useDataset';
import { transformTaxiScatter } from '../../../utils/taxiTransforms';
import { createTooltip } from '../../../utils/tooltip';
import { formatField, formatValue } from '../../../utils/helpers';
import { RenderTimeMeter } from '../../../utils/performance/meters/renderTimeMeter';
import { FPSMeter } from '../../../utils/performance/meters/fpsMeter';

const axisLabelMap = {
  distanceVsFare: { x: 'Distance (km)', y: 'Fare ($)' },
  distanceVsDuration: { x: 'Distance (km)', y: 'Duration (min)' },
  fareVsDuration: { x: 'Fare ($)', y: 'Duration (min)' },
};

export default function TaxiScatterD3({ config }) {
  const wrapperRef = useRef(null);
  const svgRef = useRef(null);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);

  // render time test
  useEffect(() => {
    const timer = new RenderTimeMeter('TaxiScatterD3');
    if (!data) return;
    const token = timer.startMeasure();
    timer.endAfterStableFrame(token);
  }, [data]);

  // fps meter
  const fps = new FPSMeter('TaxiScatterD3');
  useEffect(() => {
    fps.start();
    return () => fps.stop();
  }, []);

  // ---------- ResizeObserver ----------
  useEffect(() => {
    if (!wrapperRef.current) return;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setSize({ width, height });
    });

    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, []);

  // ---------- DRAWING ----------
  useEffect(() => {
    if (loading || !data || !svgRef.current) return;
    if (!size.width || !size.height) return;

    const points = transformTaxiScatter(data, config.chartSubType).filter(
      (d) => typeof d.x === 'number' && typeof d.y === 'number'
    );

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('width', size.width).attr('height', size.height);

    const tooltip = createTooltip();

    const width = size.width;
    const height = size.height;
    const margin = { top: 20, right: 30, bottom: 80, left: 70 };

    if (!points.length) {
      svg
        .append('text')
        .attr('x', width / 2)
        .attr('y', height / 2)
        .text('No data')
        .attr('fill', '#e2e8f0')
        .style('text-anchor', 'middle');
      return;
    }

    // ------- Domains with padding (Recharts-style) -------
    const xMin = d3.min(points, (d) => d.x) - 1;
    const xMax = d3.max(points, (d) => d.x) + 1;
    const yMin = d3.min(points, (d) => d.y) - 1;
    const yMax = d3.max(points, (d) => d.y) + 1;

    const xScale = d3
      .scaleLinear()
      .domain([xMin, xMax])
      .range([margin.left, width - margin.right]);
    const yScale = d3
      .scaleLinear()
      .domain([yMin, yMax])
      .range([height - margin.bottom, margin.top]);

    const { x: xLabel, y: yLabel } = axisLabelMap[config.chartSubType];

    // ---------- GRID ----------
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

    svg
      .append('g')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(
        d3
          .axisBottom(xScale)
          .ticks(16)
          .tickSize(-(height - margin.top - margin.bottom))
          .tickFormat('')
      )
      .call((g) => g.select('.domain').remove()) // ховаємо вісь
      .call((g) =>
        g
          .selectAll('line')
          .style('stroke', '#334155')
          .style('stroke-dasharray', '3 3')
          .style('opacity', 1)
      );

    // ---------- X Axis ----------
    svg
      .append('g')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(12))
      .call((g) => g.select('.domain').style('stroke', '#475569'))
      .call((g) => g.selectAll('line').style('stroke', '#475569'))
      .call((g) =>
        g.selectAll('text').style('fill', '#cbd5e1').style('font-size', '12px')
      );

    // ---------- Y Axis ----------
    svg
      .append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(
        d3
          .axisLeft(yScale)
          .ticks(6)
          .tickFormat((v) => Number(v.toFixed(1)))
      )
      .call((g) => g.select('.domain').style('stroke', '#475569'))
      .call((g) => g.selectAll('line').style('stroke', '#475569'))
      .call((g) =>
        g.selectAll('text').style('fill', '#cbd5e1').style('font-size', '12px')
      );

    // ---------- Axis Labels ----------
    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', height - 23)
      .style('fill', '#94a3b8')
      .style('font-size', '16px')
      .style('text-anchor', 'middle')
      .text(xLabel);

    svg
      .append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', 25)
      .style('fill', '#94a3b8')
      .style('font-size', '16px')
      .style('text-anchor', 'middle')
      .text(yLabel);

    // ---------- Hover cursor lines ----------
    const hoverV = svg
      .append('line')
      .attr('stroke', '#94a3b8')
      .attr('stroke-opacity', 0.3)
      .attr('stroke-width', 0.5)
      .style('visibility', 'hidden');

    const hoverH = svg
      .append('line')
      .attr('stroke', '#94a3b8')
      .attr('stroke-opacity', 0.3)
      .attr('stroke-width', 0.5)
      .style('visibility', 'hidden');

    // ---------- POINTS ----------
    svg
      .selectAll('.dot')
      .data(points)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('cx', (d) => xScale(d.x))
      .attr('cy', (d) => yScale(d.y))
      .attr('r', 0)
      .attr('fill', '#33b864')
      .attr('opacity', 0.9)
      .attr('stroke-width', 0)
      .on('mousemove', function (event, d) {
        const [cx, cy] = [xScale(d.x), yScale(d.y)];

        // enlarge point
        d3.select(this)
          .attr('stroke', '#33b864')
          .attr('stroke-width', 2)
          .transition()
          .duration(70)
          .attr('r', 6);

        // update hover cursor lines
        hoverV
          .attr('x1', cx)
          .attr('x2', cx)
          .attr('y1', margin.top)
          .attr('y2', height - margin.bottom)
          .style('visibility', 'visible');

        hoverH
          .attr('x1', margin.left)
          .attr('x2', width - margin.right)
          .attr('y1', cy)
          .attr('y2', cy)
          .style('visibility', 'visible');

        // Tooltip (same style as CustomTooltip)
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
      })
      .on('mouseleave', function () {
        tooltip.hide();

        d3.select(this)
          .transition()
          .duration(70)
          .attr('r', 4)
          .attr('stroke-width', 0);

        hoverV.style('visibility', 'hidden');
        hoverH.style('visibility', 'hidden');
      })
      .transition()
      .duration(config.benchmarkMode ? 0 : 500)
      .delay((_, i) => i * 2)
      .attr('r', 4);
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
