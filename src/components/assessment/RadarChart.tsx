
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export interface RadarData {
  axis: string;
  value: number;
}

interface Props {
  data: RadarData[];
  width?: number;
  height?: number;
  showBenchmark?: boolean;
}

export const RadarChart: React.FC<Props> = ({ data, width = 450, height = 450, showBenchmark = false }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.length) return;

    // Increased margins to accommodate labels
    const margin = { top: 80, right: 100, bottom: 80, left: 100 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;
    const radius = Math.min(chartWidth / 2, chartHeight / 2);

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const angleSlice = (Math.PI * 2) / data.length;

    const rScale = d3.scaleLinear()
      .range([0, radius])
      .domain([0, 5]);

    // Circular grid
    const gridLevels = 5;
    for (let j = 0; j < gridLevels; j++) {
      const r = radius / gridLevels * (j + 1);
      g.append('circle')
        .attr('r', r)
        .attr('fill', 'none')
        .attr('stroke', '#f1f5f9')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '4,4'); // Dashed grid

      g.append('text')
        .attr('x', 4)
        .attr('y', -r)
        .attr('fill', '#94a3b8')
        .style('font-size', '9px')
        .text(j + 1);
    }

    // Axes and Labels
    const axis = g.selectAll('.axis')
      .data(data)
      .enter()
      .append('g')
      .attr('class', 'axis');

    axis.append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', (d, i) => rScale(5) * Math.cos(angleSlice * i - Math.PI / 2))
      .attr('y2', (d, i) => rScale(5) * Math.sin(angleSlice * i - Math.PI / 2))
      .attr('stroke', '#e2e8f0');

    axis.append('text')
      .attr('x', (d, i) => rScale(5.4) * Math.cos(angleSlice * i - Math.PI / 2))
      .attr('y', (d, i) => rScale(5.4) * Math.sin(angleSlice * i - Math.PI / 2))
      .attr('dy', '0.35em')
      .attr('fill', '#64748b')
      .style('font-size', '10px')
      .style('font-weight', '600')
      .attr('text-anchor', (d, i) => {
        const x = Math.cos(angleSlice * i - Math.PI / 2);
        return x > 0.1 ? 'start' : (x < -0.1 ? 'end' : 'middle');
      })
      .each(function (d) {
        // Multi-line support for labels
        const el = d3.select(this);
        const words = d.axis.split(/\s+/);
        if (words.length > 2) {
          el.text('');
          el.append('tspan')
            .attr('x', el.attr('x'))
            .attr('dy', '-0.2em')
            .text(words.slice(0, 2).join(' '));
          el.append('tspan')
            .attr('x', el.attr('x'))
            .attr('dy', '1.2em')
            .text(words.slice(2).join(' '));
        } else {
          el.text(d.axis);
        }
      });

    const radarLine = d3.lineRadial<RadarData>()
      .radius(d => rScale(d.value))
      .angle((d, i) => i * angleSlice)
      .curve(d3.curveLinearClosed);

    let benchmarkLine: d3.RadialLine<RadarData>;
    let benchmarkData: RadarData[] = [];
    // [Optional] Benchmark Overlay
    if (showBenchmark) {
      benchmarkData = data.map(d => ({ axis: d.axis, value: 3.5 })); // Simulated "Average Manager Benchmark"
      benchmarkLine = d3.lineRadial<RadarData>()
        .radius(d => rScale(d.value))
        .angle((d, i) => i * angleSlice)
        .curve(d3.curveLinearClosed);

      g.append('path')
        .datum(benchmarkData)
        .attr('d', benchmarkLine)
        .attr('fill', 'rgba(148, 163, 184, 0.1)')
        .attr('stroke', '#cbd5e1')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '4,4');
    }

    // Primary Data Fill & Outline
    g.append('path')
      .datum(data)
      .attr('d', radarLine)
      .attr('fill', 'rgba(79, 70, 229, 0.25)')
      .attr('stroke', '#4f46e5')
      .attr('stroke-width', 3);

    // Value Dots with Tooltips
    const tooltip = d3.select(tooltipRef.current);

    g.selectAll('.dot')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('cx', (d, i) => rScale(d.value) * Math.cos(angleSlice * i - Math.PI / 2))
      .attr('cy', (d, i) => rScale(d.value) * Math.sin(angleSlice * i - Math.PI / 2))
      .attr('r', 6)
      .attr('fill', '#ffffff')
      .attr('stroke', '#4f46e5')
      .attr('stroke-width', 3)
      .style('cursor', 'pointer')
      .on('mouseover', function (event, d) {
        d3.select(this)
          .transition().duration(200)
          .attr('r', 9)
          .attr('fill', '#4f46e5');

        tooltip
          .style('opacity', 1)
          .html(`
            <div class="font-bold text-xs uppercase mb-1">${d.axis}</div>
            <div class="text-xl font-black text-indigo-600">${d.value.toFixed(1)} <span class="text-xs text-slate-400 font-normal">/ 5.0</span></div>
          `)
          .style('left', (event.pageX + 15) + 'px')
          .style('top', (event.pageY - 28) + 'px');
      })
      .on('mouseout', function () {
        d3.select(this)
          .transition().duration(200)
          .attr('r', 6)
          .attr('fill', '#ffffff');

        tooltip.style('opacity', 0);
      });

  }, [data, width, height, showBenchmark]);

  return (
    <div className="relative flex justify-center items-center py-2">
      <svg ref={svgRef} width={width} height={height} className="overflow-visible"></svg>
      {/* Tooltip fixed div, styled with Tailwind */}
      <div
        ref={tooltipRef}
        className="absolute pointer-events-none opacity-0 bg-white p-4 rounded-2xl shadow-2xl border border-slate-100 z-50 text-slate-900 min-w-[150px] transition-opacity duration-200"
        style={{ position: 'fixed', transform: 'translate(-50%, -100%)' }}
      >
      </div>
    </div>
  );
};
