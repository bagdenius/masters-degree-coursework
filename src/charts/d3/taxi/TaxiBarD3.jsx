import * as d3 from 'd3';
import { useEffect, useRef, useState } from 'react';
import { useDataset } from '../../../lib/useDataset';
import { transformTaxiBar } from '../../../utils/taxiTransforms';
import { axisLabels } from '../../../utils/axisLabelMapping';
import { formatField, formatValue } from '../../../utils/helpers';
import { createTooltip } from '../../../utils/tooltip';
import { RenderTimeMeter } from '../../../utils/performance/meters/renderTimeMeter';
import { FPSMeter } from '../../../utils/performance/meters/fpsMeter';

export default function TaxiBarD3({ config }) {
  const wrapperRef = useRef(null);
  const svgRef = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { data, loading } = useDataset(config.datasetKind, config.datasetSize);

  // render time test
  useEffect(() => {
    const timer = new RenderTimeMeter('TaxiBarD3');
    if (!data) return;
    const token = timer.startMeasure();
    timer.endAfterStableFrame(token);
  }, [data]);

  // fps meter
  const fps = new FPSMeter('TaxiBarD3');
  useEffect(() => {
    fps.start();
    return () => fps.stop();
  }, []);

  // ResizeObserver
  useEffect(() => {
    if (!wrapperRef.current) return;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setSize({ width, height });
    });

    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (loading || !data || !svgRef.current) return;
    if (!size.width || !size.height) return;

    const rows = transformTaxiBar(data, config.chartSubType);
    const labels = axisLabels[config.chartSubType] || {
      x: 'Category',
      y: 'Value',
    };

    const tooltip = createTooltip();

    const points = rows.filter(
      (d) => typeof d.x !== 'undefined' && typeof d.y === 'number'
    );

    const width = size.width;
    const height = size.height;
    const margin = { top: 40, right: 30, bottom: 80, left: 60 };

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
        .text('No data for this subtype');
      return;
    }

    // ===== SCALES =====
    const xScale = d3
      .scaleBand()
      .domain(points.map((d) => d.x))
      .range([margin.left, width - margin.right])
      .padding(0.25);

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
          .ticks(6)
          .tickSize(-(width - margin.left - margin.right))
          .tickFormat('')
      )
      .call((g) => g.select('.domain').remove())
      .call((g) =>
        g
          .selectAll('line')
          .style('stroke', '#334155')
          .style('stroke-dasharray', '3 3')
      );

    // ===== AXIS X =====
    svg
      .append('g')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(d3.axisBottom(xScale))
      .call((g) =>
        g.selectAll('text').style('fill', '#cbd5e1').style('font-size', '12px')
      )
      .call((g) => g.select('.domain').style('stroke', '#475569'));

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

    // ===== AXIS LABELS =====
    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', height - 23)
      .attr('text-anchor', 'middle')
      .style('fill', '#94a3b8')
      .style('font-size', '16px')
      .text(labels.x);

    svg
      .append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', 20)
      .attr('text-anchor', 'middle')
      .style('fill', '#94a3b8')
      .style('font-size', '16px')
      .text(labels.y);

    // ===== HOVER RECT =====
    const hoverRect = svg
      .append('rect')
      .attr('fill', 'rgba(148,163,184,0.1)')
      .attr('height', height - margin.top - margin.bottom)
      .attr('y', margin.top)
      .attr('visibility', 'hidden')
      .style('pointer-events', 'none');

    // ===== BARS =====
    svg
      .selectAll('.bar')
      .data(points)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', (d) => xScale(d.x))
      .attr('width', xScale.bandwidth())
      .attr('y', yScale(0))
      .attr('height', 0)
      .attr('fill', '#33b864')
      .attr('rx', 4)
      .on('mousemove', (event, d) => {
        hoverRect
          .attr('x', xScale(d.x))
          .attr('width', xScale.bandwidth())
          .attr('visibility', 'visible');

        let html = '';

        // X field
        if (labels?.x && d.x !== undefined) {
          const { label, value } = formatField({
            label: labels.x,
            value: d.x,
          });
          html += `<div><b>${label}:</b> ${value}</div>`;
        }

        // Y field
        if (labels?.y && d.y !== undefined) {
          const { label, value } = formatField({
            label: labels.y,
            value: d.y,
          });
          html += `<div><b>${label}:</b> ${value}</div>`;
        }

        // Additional fields
        Object.keys(d).forEach((key) => {
          if (key === 'x' || key === 'y') return;
          if (typeof d[key] === 'object') return;

          const { label, value } = formatField({
            label: key,
            value: d[key],
          });

          html += `<div><b>${label}:</b> ${value}</div>`;
        });

        tooltip.show(html, event.pageX, event.pageY);
      })
      .on('mouseleave', () => {
        hoverRect.attr('visibility', 'hidden');
        tooltip.hide();
      })
      .transition()
      .duration(config.benchmarkMode ? 0 : 500)
      .delay((_, i) => i * 25)
      .attr('y', (d) => yScale(d.y))
      .attr('height', (d) => yScale(0) - yScale(d.y));
  }, [data, loading, size, config]);

  return (
    <div
      ref={wrapperRef}
      style={{ width: '100%', height: '100%', position: 'relative' }}
    >
      <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
