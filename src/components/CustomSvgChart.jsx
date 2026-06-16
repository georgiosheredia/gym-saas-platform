import React, { useState } from "react";

export default function CustomSvgChart({ data = [], title = "Progress Over Time", unit = "kg", lineColor = "#22d3ee" }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (data.length === 0) {
    return (
      <div className="glass-card flex items-center justify-center h-48 text-gray-500 text-sm">
        No progress data logged yet. Perform workouts to generate charts.
      </div>
    );
  }

  // Dimensions
  const width = 500;
  const height = 200;
  const paddingX = 40;
  const paddingY = 30;

  // Extract min/max values to fit the chart
  const values = data.map(d => d.value);
  const minVal = Math.min(...values) * 0.95; // 5% padding at bottom
  const maxVal = Math.max(...values) * 1.05; // 5% padding at top
  const valRange = maxVal - minVal || 10;

  const getX = (index) => {
    if (data.length <= 1) return width / 2;
    return paddingX + (index * (width - 2 * paddingX)) / (data.length - 1);
  };

  const getY = (val) => {
    return height - paddingY - ((val - minVal) * (height - 2 * paddingY)) / valRange;
  };

  // Build points path
  const points = data.map((d, i) => ({ x: getX(i), y: getY(d.value), val: d.value, label: d.label }));
  
  let pathD = "";
  if (points.length > 0) {
    pathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      pathD += ` L ${points[i].x} ${points[i].y}`;
    }
  }

  // Path for gradient area under line
  const areaD = points.length > 0 
    ? `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
    : "";

  return (
    <div className="glass-card relative">
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-sm font-semibold text-gray-300">{title}</h4>
        {hoveredIndex !== null && (
          <div className="text-xs font-bold px-2 py-0.5 rounded bg-white/10 text-white animate-fade-in">
            {points[hoveredIndex].label}: <span style={{ color: lineColor }}>{points[hoveredIndex].val.toFixed(1)} {unit}</span>
          </div>
        )}
      </div>

      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          <defs>
            <linearGradient id="chart-area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.25" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0.00" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={paddingX} y1={getY(minVal)} x2={width - paddingX} y2={getY(minVal)} stroke="rgba(255,255,255,0.05)" strokeDasharray="3,3" />
          <line x1={paddingX} y1={getY((minVal + maxVal) / 2)} x2={width - paddingX} y2={getY((minVal + maxVal) / 2)} stroke="rgba(255,255,255,0.05)" strokeDasharray="3,3" />
          <line x1={paddingX} y1={getY(maxVal)} x2={width - paddingX} y2={getY(maxVal)} stroke="rgba(255,255,255,0.05)" strokeDasharray="3,3" />

          {/* Gradient Area Fill */}
          {areaD && <path d={areaD} fill="url(#chart-area-grad)" />}

          {/* Trend Line */}
          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke={lineColor}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: `drop-shadow(0px 2px 6px ${lineColor}40)` }}
            />
          )}

          {/* Axis Labels */}
          <text x={paddingX} y={height - 8} fill="rgba(255,255,255,0.4)" fontSize="10" textAnchor="start">
            {data[0]?.label || ""}
          </text>
          <text x={width - paddingX} y={height - 8} fill="rgba(255,255,255,0.4)" fontSize="10" textAnchor="end">
            {data[data.length - 1]?.label || ""}
          </text>

          {/* Interactive Dots */}
          {points.map((pt, i) => (
            <g key={i}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={hoveredIndex === i ? "6" : "4"}
                fill={hoveredIndex === i ? lineColor : "#0f172a"}
                stroke={lineColor}
                strokeWidth="2"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{ cursor: "pointer", transition: "all 0.15s ease" }}
              />
              {hoveredIndex === i && (
                <line
                  x1={pt.x}
                  y1={pt.y}
                  x2={pt.x}
                  y2={height - paddingY}
                  stroke={lineColor}
                  strokeWidth="1"
                  strokeDasharray="2,2"
                  opacity="0.5"
                />
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
