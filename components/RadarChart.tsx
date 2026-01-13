
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface RadarData {
  axis: string;
  value: number;
}

interface Props {
  data: RadarData[];
  width?: number;
  height?: number;
}

export const RadarChart: React.FC<Props> = ({ data, width = 450, height = 450 }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.length) return;

    // Increased margins significantly to accommodate long labels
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
        .attr('stroke-width', 1);
      
      g.append('text')
        .attr('x', 4)
        .attr('y', -r)
        .attr('fill', '#cbd5e1')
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
      .attr('stroke', '#f1f5f9');

    axis.append('text')
      .attr('x', (d, i) => rScale(5.2) * Math.cos(angleSlice * i - Math.PI / 2))
      .attr('y', (d, i) => rScale(5.2) * Math.sin(angleSlice * i - Math.PI / 2))
      .attr('dy', '0.35em')
      .attr('fill', '#64748b')
      .style('font-size', '10px')
      .style('font-weight', '600')
      .attr('text-anchor', (d, i) => {
        const x = Math.cos(angleSlice * i - Math.PI / 2);
        return x > 0.1 ? 'start' : (x < -0.1 ? 'end' : 'middle');
      })
      .each(function(d) {
        // Handle long labels by wrapping or shortening if needed, but for now we rely on margins
        const words = d.axis.split(/\s+/);
        const el = d3.select(this);
        if (words.length > 2) {
            el.text(words[0] + ' ' + words[1] + '...');
        } else {
            el.text(d.axis);
        }
      });

    const radarLine = d3.lineRadial<RadarData>()
      .radius(d => rScale(d.value))
      .angle((d, i) => i * angleSlice)
      .curve(d3.curveLinearClosed);

    g.append('path')
      .datum(data)
      .attr('d', radarLine)
      .attr('fill', 'rgba(79, 70, 229, 0.15)')
      .attr('stroke', '#4f46e5')
      .attr('stroke-width', 2.5);

    g.selectAll('.dot')
      .data(data)
      .enter()
      .append('circle')
      .attr('cx', (d, i) => rScale(d.value) * Math.cos(angleSlice * i - Math.PI / 2))
      .attr('cy', (d, i) => rScale(d.value) * Math.sin(angleSlice * i - Math.PI / 2))
      .attr('r', 4)
      .attr('fill', '#4f46e5')
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

  }, [data, width, height]);

  return (
    <div className="flex justify-center items-center py-2">
      <svg ref={svgRef} width={width} height={height} className="overflow-visible"></svg>
    </div>
  );
};
