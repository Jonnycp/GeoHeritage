import type { EnteDashboard } from "@geoheritage/types";
import { useMemo, useState } from "react";

function WeeklyLineChart({ data }: { data: EnteDashboard["playsLast7Days"] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const chart = useMemo(() => {
    const width = 560;
    const height = 210;
    const padX = 24;
    const padTop = 20;
    const padBottom = 26;
    const usableW = width - padX * 2;
    const usableH = height - padTop - padBottom;
    const maxVal = Math.max(1, ...data.map((item) => item.plays));

    const points = data.map((item, idx) => {
      const x = padX + (idx / Math.max(data.length - 1, 1)) * usableW;
      const y = padTop + usableH - (item.plays / maxVal) * usableH;
      return { ...item, x, y };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
      .join(" ");

    const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padBottom} L ${points[0].x} ${height - padBottom} Z`;

    const gridLines = [0, 0.33, 0.66, 1].map((t) => padTop + usableH * t);

    return { width, height, padBottom, points, linePath, areaPath, gridLines };
  }, [data]);

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        className="h-44 w-full overflow-visible"
        role="img"
        aria-label="Andamento giocate negli ultimi 7 giorni"
      >
        <defs>
          <linearGradient id="enteLineFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22b8a5" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#22b8a5" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {chart.gridLines.map((y, idx) => (
          <line
            key={idx}
            x1="0"
            x2={chart.width}
            y1={y}
            y2={y}
            stroke="#e8f1ef"
            strokeWidth="1.5"
          />
        ))}

        <path d={chart.areaPath} fill="url(#enteLineFill)" />
        <path
          d={chart.linePath}
          fill="none"
          stroke="#22b8a5"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {chart.points.map((p, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={p.day}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 7 : 5.5}
                fill="#ffffff"
                stroke="#22b8a5"
                strokeWidth="3"
              />
              {isHovered && (
                <g transform={`translate(${p.x}, ${p.y - 26})`}>
                  <rect
                    x="-28"
                    y="-14"
                    width="56"
                    height="22"
                    rx="11"
                    fill="#16384a"
                  />
                  <text
                    x="0"
                    y="1"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="700"
                  >
                    {p.plays} gioc.
                  </text>
                </g>
              )}
              <text
                x={p.x}
                y={chart.height - 4}
                textAnchor="middle"
                fill="#5c7c8a"
                fontSize="12"
                fontWeight="600"
              >
                {p.day}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default WeeklyLineChart;