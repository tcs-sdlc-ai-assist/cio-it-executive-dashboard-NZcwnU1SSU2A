'use client';

import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import * as d3 from 'd3';
import { CHART_COLORS, COLORS } from '../../constants/tokens';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { getVisuallyHiddenStyle } from '../../utils/accessibility';

const CHART_TYPES = ['bar', 'groupedBar', 'stackedBar', 'donut', 'line'];

const DEFAULT_MARGIN = { top: 20, right: 20, bottom: 40, left: 60 };
const DONUT_MARGIN = { top: 10, right: 10, bottom: 10, left: 10 };

const resolveColors = (colors) => {
  if (Array.isArray(colors) && colors.length > 0) {
    return colors;
  }
  return [...CHART_COLORS];
};

/**
 * Chart component renders SVG charts using D3.js.
 * Supports bar, groupedBar, stackedBar, donut, and line chart types.
 * Includes ARIA labels, role='img', and a visually hidden data table fallback for screen readers.
 *
 * @param {object} props
 * @param {'bar'|'groupedBar'|'stackedBar'|'donut'|'line'} props.type - Chart type
 * @param {Array<object>} props.data - Chart data array
 * @param {number} [props.width=600] - Chart width in pixels
 * @param {number} [props.height=400] - Chart height in pixels
 * @param {Array<string>} [props.colors] - Array of color strings for chart segments
 * @param {string} [props.xLabel] - X-axis label
 * @param {string} [props.yLabel] - Y-axis label
 * @param {string} [props.ariaLabel] - Accessible label for the chart
 * @param {boolean} [props.responsive=true] - Whether the chart should resize responsively
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} Chart element
 */
const Chart = ({
  type,
  data,
  width = 600,
  height = 400,
  colors,
  xLabel,
  yLabel,
  ariaLabel,
  responsive = true,
  className,
  style,
}) => {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(width);

  const resolvedColors = useMemo(() => resolveColors(colors), [colors]);

  const chartWidth = responsive ? containerWidth : width;
  const chartHeight = height;

  const handleResize = useCallback(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      if (rect.width > 0) {
        setContainerWidth(rect.width);
      }
    }
  }, []);

  useEffect(() => {
    if (!responsive) {
      return;
    }

    handleResize();

    const observer = new ResizeObserver(() => {
      handleResize();
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [responsive, handleResize]);

  useEffect(() => {
    if (!svgRef.current || !Array.isArray(data) || data.length === 0) {
      return;
    }

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    switch (type) {
    case 'bar':
      renderBarChart(svg, data, chartWidth, chartHeight, resolvedColors);
      break;
    case 'groupedBar':
      renderGroupedBarChart(svg, data, chartWidth, chartHeight, resolvedColors);
      break;
    case 'stackedBar':
      renderStackedBarChart(svg, data, chartWidth, chartHeight, resolvedColors);
      break;
    case 'donut':
      renderDonutChart(svg, data, chartWidth, chartHeight, resolvedColors);
      break;
    case 'line':
      renderLineChart(svg, data, chartWidth, chartHeight, resolvedColors);
      break;
    default:
      renderBarChart(svg, data, chartWidth, chartHeight, resolvedColors);
      break;
    }
  }, [type, data, chartWidth, chartHeight, resolvedColors]);

  const safeData = Array.isArray(data) ? data : [];
  const chartAriaLabel = ariaLabel || `${type || 'bar'} chart with ${safeData.length} data points`;

  const containerStyle = {
    width: responsive ? '100%' : `${width}px`,
    position: 'relative',
    ...style,
  };

  return (
    <div
      ref={containerRef}
      style={containerStyle}
      className={className || undefined}
      data-testid="chart-container"
    >
      <svg
        ref={svgRef}
        width={chartWidth}
        height={chartHeight}
        role="img"
        aria-label={chartAriaLabel}
        data-testid="chart-svg"
        style={{ display: 'block', maxWidth: '100%' }}
      >
        <title>{chartAriaLabel}</title>
      </svg>
      {xLabel && (
        <div
          style={{
            textAlign: 'center',
            fontSize: 'var(--font-size-xs, 0.75rem)',
            color: 'var(--color-text-secondary, #6C757D)',
            marginTop: '4px',
          }}
          aria-hidden="true"
        >
          {xLabel}
        </div>
      )}
      <div style={getVisuallyHiddenStyle()} data-testid="chart-sr-table">
        <table>
          <caption>{chartAriaLabel}</caption>
          <thead>
            <tr>
              {renderTableHeaders(type, safeData)}
            </tr>
          </thead>
          <tbody>
            {renderTableRows(type, safeData)}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/**
 * Renders table headers for the screen reader fallback table.
 */
const renderTableHeaders = (type, data) => {
  if (!data || data.length === 0) {
    return <th scope="col">No data</th>;
  }

  const firstItem = data[0];

  if (type === 'donut') {
    return (
      <>
        <th scope="col">Label</th>
        <th scope="col">Value</th>
      </>
    );
  }

  if (type === 'groupedBar' || type === 'stackedBar') {
    const keys = Object.keys(firstItem).filter((k) => k !== 'label' && k !== 'category' && k !== 'name');
    return (
      <>
        <th scope="col">Category</th>
        {keys.map((key) => (
          <th scope="col" key={key}>{key}</th>
        ))}
      </>
    );
  }

  return (
    <>
      <th scope="col">Label</th>
      <th scope="col">Value</th>
    </>
  );
};

/**
 * Renders table rows for the screen reader fallback table.
 */
const renderTableRows = (type, data) => {
  if (!data || data.length === 0) {
    return (
      <tr>
        <td>No data available</td>
      </tr>
    );
  }

  if (type === 'donut') {
    return data.map((item, index) => {
      const label = item.label || item.name || item.category || `Item ${index + 1}`;
      const value = item.value !== undefined ? item.value : item.cost || item.spend || 0;
      return (
        <tr key={index}>
          <td>{label}</td>
          <td>{typeof value === 'number' ? formatNumber(value) : value}</td>
        </tr>
      );
    });
  }

  if (type === 'groupedBar' || type === 'stackedBar') {
    const firstItem = data[0];
    const keys = Object.keys(firstItem).filter((k) => k !== 'label' && k !== 'category' && k !== 'name');

    return data.map((item, index) => {
      const label = item.label || item.category || item.name || `Item ${index + 1}`;
      return (
        <tr key={index}>
          <td>{label}</td>
          {keys.map((key) => (
            <td key={key}>{typeof item[key] === 'number' ? formatNumber(item[key]) : item[key]}</td>
          ))}
        </tr>
      );
    });
  }

  if (type === 'line') {
    return data.map((item, index) => {
      const label = item.label || item.month || item.date || item.x || `Point ${index + 1}`;
      const value = item.value !== undefined ? item.value : item.y || item.amount || 0;
      return (
        <tr key={index}>
          <td>{label}</td>
          <td>{typeof value === 'number' ? formatNumber(value) : value}</td>
        </tr>
      );
    });
  }

  return data.map((item, index) => {
    const label = item.label || item.name || item.category || `Item ${index + 1}`;
    const value = item.value !== undefined ? item.value : item.cost || item.spend || item.amount || 0;
    return (
      <tr key={index}>
        <td>{label}</td>
        <td>{typeof value === 'number' ? formatNumber(value) : value}</td>
      </tr>
    );
  });
};

/**
 * Renders a bar chart using D3.
 */
const renderBarChart = (svg, data, width, height, colors) => {
  const margin = { ...DEFAULT_MARGIN };
  const innerWidth = Math.max(width - margin.left - margin.right, 0);
  const innerHeight = Math.max(height - margin.top - margin.bottom, 0);

  if (innerWidth <= 0 || innerHeight <= 0) {
    return;
  }

  const g = svg.append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`);

  const labels = data.map((d) => d.label || d.name || d.category || '');
  const values = data.map((d) => {
    if (d.value !== undefined) return d.value;
    if (d.cost !== undefined) return d.cost;
    if (d.spend !== undefined) return d.spend;
    if (d.amount !== undefined) return d.amount;
    return 0;
  });

  const xScale = d3.scaleBand()
    .domain(labels)
    .range([0, innerWidth])
    .padding(0.3);

  const yMax = d3.max(values) || 0;
  const yScale = d3.scaleLinear()
    .domain([0, yMax * 1.1])
    .nice()
    .range([innerHeight, 0]);

  // X axis
  g.append('g')
    .attr('transform', `translate(0,${innerHeight})`)
    .call(d3.axisBottom(xScale))
    .selectAll('text')
    .style('font-size', '10px')
    .style('fill', COLORS.textSecondary)
    .attr('transform', 'rotate(-30)')
    .style('text-anchor', 'end');

  // Y axis
  g.append('g')
    .call(d3.axisLeft(yScale).ticks(5).tickFormat((d) => {
      if (d >= 1e6) return `${(d / 1e6).toFixed(1)}M`;
      if (d >= 1e3) return `${(d / 1e3).toFixed(0)}K`;
      return d;
    }))
    .selectAll('text')
    .style('font-size', '10px')
    .style('fill', COLORS.textSecondary);

  // Bars
  g.selectAll('.bar')
    .data(data)
    .enter()
    .append('rect')
    .attr('class', 'bar')
    .attr('x', (d) => xScale(d.label || d.name || d.category || '') || 0)
    .attr('y', (d) => {
      const val = d.value !== undefined ? d.value : (d.cost || d.spend || d.amount || 0);
      return yScale(val);
    })
    .attr('width', xScale.bandwidth())
    .attr('height', (d) => {
      const val = d.value !== undefined ? d.value : (d.cost || d.spend || d.amount || 0);
      return Math.max(innerHeight - yScale(val), 0);
    })
    .attr('fill', (d, i) => colors[i % colors.length])
    .attr('rx', 2)
    .attr('ry', 2);
};

/**
 * Renders a grouped bar chart using D3.
 */
const renderGroupedBarChart = (svg, data, width, height, colors) => {
  const margin = { ...DEFAULT_MARGIN };
  const innerWidth = Math.max(width - margin.left - margin.right, 0);
  const innerHeight = Math.max(height - margin.top - margin.bottom, 0);

  if (innerWidth <= 0 || innerHeight <= 0) {
    return;
  }

  const g = svg.append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`);

  const categories = data.map((d) => d.label || d.category || d.name || '');
  const firstItem = data[0];
  const keys = Object.keys(firstItem).filter((k) => k !== 'label' && k !== 'category' && k !== 'name');

  const x0 = d3.scaleBand()
    .domain(categories)
    .range([0, innerWidth])
    .padding(0.2);

  const x1 = d3.scaleBand()
    .domain(keys)
    .range([0, x0.bandwidth()])
    .padding(0.05);

  const allValues = data.flatMap((d) => keys.map((k) => d[k] || 0));
  const yMax = d3.max(allValues) || 0;

  const yScale = d3.scaleLinear()
    .domain([0, yMax * 1.1])
    .nice()
    .range([innerHeight, 0]);

  const colorScale = d3.scaleOrdinal()
    .domain(keys)
    .range(colors);

  // X axis
  g.append('g')
    .attr('transform', `translate(0,${innerHeight})`)
    .call(d3.axisBottom(x0))
    .selectAll('text')
    .style('font-size', '10px')
    .style('fill', COLORS.textSecondary)
    .attr('transform', 'rotate(-30)')
    .style('text-anchor', 'end');

  // Y axis
  g.append('g')
    .call(d3.axisLeft(yScale).ticks(5).tickFormat((d) => {
      if (d >= 1e6) return `${(d / 1e6).toFixed(1)}M`;
      if (d >= 1e3) return `${(d / 1e3).toFixed(0)}K`;
      return d;
    }))
    .selectAll('text')
    .style('font-size', '10px')
    .style('fill', COLORS.textSecondary);

  // Grouped bars
  const groups = g.selectAll('.group')
    .data(data)
    .enter()
    .append('g')
    .attr('transform', (d) => `translate(${x0(d.label || d.category || d.name || '') || 0},0)`);

  groups.selectAll('rect')
    .data((d) => keys.map((key) => ({ key, value: d[key] || 0 })))
    .enter()
    .append('rect')
    .attr('x', (d) => x1(d.key) || 0)
    .attr('y', (d) => yScale(d.value))
    .attr('width', x1.bandwidth())
    .attr('height', (d) => Math.max(innerHeight - yScale(d.value), 0))
    .attr('fill', (d) => colorScale(d.key))
    .attr('rx', 2)
    .attr('ry', 2);

  // Legend
  const legend = g.append('g')
    .attr('transform', `translate(${innerWidth - keys.length * 80}, -10)`);

  keys.forEach((key, i) => {
    const legendItem = legend.append('g')
      .attr('transform', `translate(${i * 80}, 0)`);

    legendItem.append('rect')
      .attr('width', 10)
      .attr('height', 10)
      .attr('fill', colorScale(key))
      .attr('rx', 2);

    legendItem.append('text')
      .attr('x', 14)
      .attr('y', 9)
      .style('font-size', '10px')
      .style('fill', COLORS.textSecondary)
      .text(key);
  });
};

/**
 * Renders a stacked bar chart using D3.
 */
const renderStackedBarChart = (svg, data, width, height, colors) => {
  const margin = { ...DEFAULT_MARGIN };
  const innerWidth = Math.max(width - margin.left - margin.right, 0);
  const innerHeight = Math.max(height - margin.top - margin.bottom, 0);

  if (innerWidth <= 0 || innerHeight <= 0) {
    return;
  }

  const g = svg.append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`);

  const categories = data.map((d) => d.label || d.category || d.name || '');
  const firstItem = data[0];
  const keys = Object.keys(firstItem).filter((k) => k !== 'label' && k !== 'category' && k !== 'name');

  const stackGen = d3.stack().keys(keys);
  const stackedData = stackGen(data.map((d) => {
    const obj = {};
    keys.forEach((k) => {
      obj[k] = d[k] || 0;
    });
    obj._label = d.label || d.category || d.name || '';
    return obj;
  }));

  const xScale = d3.scaleBand()
    .domain(categories)
    .range([0, innerWidth])
    .padding(0.3);

  const yMax = d3.max(stackedData, (layer) => d3.max(layer, (d) => d[1])) || 0;

  const yScale = d3.scaleLinear()
    .domain([0, yMax * 1.1])
    .nice()
    .range([innerHeight, 0]);

  const colorScale = d3.scaleOrdinal()
    .domain(keys)
    .range(colors);

  // X axis
  g.append('g')
    .attr('transform', `translate(0,${innerHeight})`)
    .call(d3.axisBottom(xScale))
    .selectAll('text')
    .style('font-size', '10px')
    .style('fill', COLORS.textSecondary)
    .attr('transform', 'rotate(-30)')
    .style('text-anchor', 'end');

  // Y axis
  g.append('g')
    .call(d3.axisLeft(yScale).ticks(5).tickFormat((d) => {
      if (d >= 1e6) return `${(d / 1e6).toFixed(1)}M`;
      if (d >= 1e3) return `${(d / 1e3).toFixed(0)}K`;
      return d;
    }))
    .selectAll('text')
    .style('font-size', '10px')
    .style('fill', COLORS.textSecondary);

  // Stacked bars
  g.selectAll('.layer')
    .data(stackedData)
    .enter()
    .append('g')
    .attr('fill', (d) => colorScale(d.key))
    .selectAll('rect')
    .data((d) => d)
    .enter()
    .append('rect')
    .attr('x', (d, i) => xScale(categories[i]) || 0)
    .attr('y', (d) => yScale(d[1]))
    .attr('height', (d) => Math.max(yScale(d[0]) - yScale(d[1]), 0))
    .attr('width', xScale.bandwidth())
    .attr('rx', 2)
    .attr('ry', 2);

  // Legend
  const legend = g.append('g')
    .attr('transform', `translate(${innerWidth - keys.length * 80}, -10)`);

  keys.forEach((key, i) => {
    const legendItem = legend.append('g')
      .attr('transform', `translate(${i * 80}, 0)`);

    legendItem.append('rect')
      .attr('width', 10)
      .attr('height', 10)
      .attr('fill', colorScale(key))
      .attr('rx', 2);

    legendItem.append('text')
      .attr('x', 14)
      .attr('y', 9)
      .style('font-size', '10px')
      .style('fill', COLORS.textSecondary)
      .text(key);
  });
};

/**
 * Renders a donut chart using D3.
 */
const renderDonutChart = (svg, data, width, height, colors) => {
  const margin = { ...DONUT_MARGIN };
  const innerWidth = Math.max(width - margin.left - margin.right, 0);
  const innerHeight = Math.max(height - margin.top - margin.bottom, 0);

  if (innerWidth <= 0 || innerHeight <= 0) {
    return;
  }

  const radius = Math.min(innerWidth, innerHeight) / 2;
  const innerRadius = radius * 0.55;

  const g = svg.append('g')
    .attr('transform', `translate(${width / 2},${height / 2})`);

  const values = data.map((d) => {
    if (d.value !== undefined) return d.value;
    if (d.cost !== undefined) return d.cost;
    if (d.spend !== undefined) return d.spend;
    if (d.percentage !== undefined) return d.percentage;
    return 0;
  });

  const labels = data.map((d) => d.label || d.name || d.vendor || d.category || '');

  const pie = d3.pie()
    .value((d, i) => values[i])
    .sort(null)
    .padAngle(0.02);

  const arc = d3.arc()
    .innerRadius(innerRadius)
    .outerRadius(radius)
    .cornerRadius(3);

  const colorScale = d3.scaleOrdinal()
    .domain(labels)
    .range(colors);

  const arcs = g.selectAll('.arc')
    .data(pie(data))
    .enter()
    .append('g')
    .attr('class', 'arc');

  arcs.append('path')
    .attr('d', arc)
    .attr('fill', (d, i) => colorScale(labels[i]))
    .attr('stroke', COLORS.white)
    .attr('stroke-width', 1.5);

  // Labels
  const labelArc = d3.arc()
    .innerRadius(radius * 0.75)
    .outerRadius(radius * 0.75);

  arcs.append('text')
    .attr('transform', (d) => `translate(${labelArc.centroid(d)})`)
    .attr('text-anchor', 'middle')
    .attr('dy', '0.35em')
    .style('font-size', '10px')
    .style('fill', COLORS.textPrimary)
    .style('font-weight', '600')
    .text((d, i) => {
      const total = d3.sum(values);
      const pct = total > 0 ? ((values[i] / total) * 100).toFixed(0) : 0;
      return pct >= 5 ? `${pct}%` : '';
    });

  // Legend
  const legendX = -radius;
  const legendY = radius + 20;

  const legendG = g.append('g')
    .attr('transform', `translate(${legendX},${legendY})`);

  const itemsPerRow = Math.max(Math.floor(innerWidth / 120), 1);

  labels.forEach((label, i) => {
    const row = Math.floor(i / itemsPerRow);
    const col = i % itemsPerRow;

    const item = legendG.append('g')
      .attr('transform', `translate(${col * 120},${row * 16})`);

    item.append('rect')
      .attr('width', 8)
      .attr('height', 8)
      .attr('fill', colorScale(label))
      .attr('rx', 2);

    item.append('text')
      .attr('x', 12)
      .attr('y', 8)
      .style('font-size', '9px')
      .style('fill', COLORS.textSecondary)
      .text(label.length > 14 ? label.substring(0, 14) + '…' : label);
  });
};

/**
 * Renders a line chart using D3.
 */
const renderLineChart = (svg, data, width, height, colors) => {
  const margin = { ...DEFAULT_MARGIN };
  const innerWidth = Math.max(width - margin.left - margin.right, 0);
  const innerHeight = Math.max(height - margin.top - margin.bottom, 0);

  if (innerWidth <= 0 || innerHeight <= 0) {
    return;
  }

  const g = svg.append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`);

  const labels = data.map((d) => d.label || d.month || d.date || d.x || '');
  const values = data.map((d) => {
    if (d.value !== undefined) return d.value;
    if (d.y !== undefined) return d.y;
    if (d.amount !== undefined) return d.amount;
    if (d.cost !== undefined) return d.cost;
    return 0;
  });

  const xScale = d3.scalePoint()
    .domain(labels)
    .range([0, innerWidth])
    .padding(0.5);

  const yMax = d3.max(values) || 0;
  const yMin = d3.min(values) || 0;
  const yPadding = (yMax - yMin) * 0.1 || 1;

  const yScale = d3.scaleLinear()
    .domain([Math.min(yMin - yPadding, 0), yMax + yPadding])
    .nice()
    .range([innerHeight, 0]);

  // X axis
  g.append('g')
    .attr('transform', `translate(0,${innerHeight})`)
    .call(d3.axisBottom(xScale))
    .selectAll('text')
    .style('font-size', '10px')
    .style('fill', COLORS.textSecondary)
    .attr('transform', 'rotate(-30)')
    .style('text-anchor', 'end');

  // Y axis
  g.append('g')
    .call(d3.axisLeft(yScale).ticks(5).tickFormat((d) => {
      if (Math.abs(d) >= 1e6) return `${(d / 1e6).toFixed(1)}M`;
      if (Math.abs(d) >= 1e3) return `${(d / 1e3).toFixed(0)}K`;
      return d;
    }))
    .selectAll('text')
    .style('font-size', '10px')
    .style('fill', COLORS.textSecondary);

  // Grid lines
  g.append('g')
    .attr('class', 'grid')
    .call(
      d3.axisLeft(yScale)
        .ticks(5)
        .tickSize(-innerWidth)
        .tickFormat('')
    )
    .selectAll('line')
    .style('stroke', COLORS.greyLight)
    .style('stroke-opacity', 0.5);

  g.selectAll('.grid .domain').remove();

  // Line
  const line = d3.line()
    .x((d, i) => xScale(labels[i]) || 0)
    .y((d, i) => yScale(values[i]))
    .curve(d3.curveMonotoneX);

  g.append('path')
    .datum(data)
    .attr('fill', 'none')
    .attr('stroke', colors[0])
    .attr('stroke-width', 2.5)
    .attr('d', line);

  // Dots
  g.selectAll('.dot')
    .data(data)
    .enter()
    .append('circle')
    .attr('class', 'dot')
    .attr('cx', (d, i) => xScale(labels[i]) || 0)
    .attr('cy', (d, i) => yScale(values[i]))
    .attr('r', 4)
    .attr('fill', colors[0])
    .attr('stroke', COLORS.white)
    .attr('stroke-width', 1.5);
};

Chart.propTypes = {
  type: PropTypes.oneOf(CHART_TYPES).isRequired,
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  width: PropTypes.number,
  height: PropTypes.number,
  colors: PropTypes.arrayOf(PropTypes.string),
  xLabel: PropTypes.string,
  yLabel: PropTypes.string,
  ariaLabel: PropTypes.string,
  responsive: PropTypes.bool,
  className: PropTypes.string,
  style: PropTypes.object,
};

Chart.defaultProps = {
  width: 600,
  height: 400,
  colors: undefined,
  xLabel: undefined,
  yLabel: undefined,
  ariaLabel: undefined,
  responsive: true,
  className: undefined,
  style: undefined,
};

export default Chart;