import { useMemo } from "react";

interface EnteQrVisualProps {
  code: string;
  size?: number;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

const GRID = 21;

function hashCode(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isInFinder(r: number, c: number): boolean {
  const topLeft = r < 8 && c < 8;
  const topRight = r < 8 && c >= GRID - 8;
  const bottomLeft = r >= GRID - 8 && c < 8;
  return topLeft || topRight || bottomLeft;
}

function isInCenterBadge(r: number, c: number): boolean {
  return r >= 9 && r <= 11 && c >= 9 && c <= 11;
}

export default function EnteQrVisual({
  code,
  size = 240,
  svgRef,
}: EnteQrVisualProps) {
  const modules = useMemo(() => {
    const seed = hashCode(code || "GEOHERITAGE");
    const cells: { r: number; c: number; radius: number }[] = [];

    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        if (isInFinder(r, c) || isInCenterBadge(r, c)) continue;
        // Deterministic pseudo-random pattern with balanced density (~48%)
        const value = hashCode(`${seed}:${r}:${c}`);
        if (value % 100 < 48) {
          cells.push({ r, c, radius: value % 3 === 0 ? 0.44 : 0.38 });
        }
      }
    }
    return cells;
  }, [code]);

  const finderCorners = [
    { x: 0, y: 0 },
    { x: GRID - 7, y: 0 },
    { x: 0, y: GRID - 7 },
  ];

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={`-1.5 -1.5 ${GRID + 3} ${GRID + 3}`}
      role="img"
      aria-label={`Codice QR ${code}`}
      className="block h-full w-full"
    >
      <rect x="-1.5" y="-1.5" width={GRID + 3} height={GRID + 3} fill="#ffffff" />

      {finderCorners.map(({ x, y }) => (
        <g key={`${x}-${y}`} transform={`translate(${x}, ${y})`}>
          <rect
            x="0"
            y="0"
            width="7"
            height="7"
            rx="1.2"
            fill="#16384a"
          />
          <rect
            x="1"
            y="1"
            width="5"
            height="5"
            rx="0.7"
            fill="#ffffff"
          />
          <rect
            x="2"
            y="2"
            width="3"
            height="3"
            rx="0.45"
            fill="#22b8a5"
          />
        </g>
      ))}

      {modules.map(({ r, c, radius }) => (
        <circle
          key={`${r}-${c}`}
          cx={c + 0.5}
          cy={r + 0.5}
          r={radius}
          fill="#16384a"
        />
      ))}

      {/* Punto centrale teal in stile GeoHeritage */}
      <circle cx={GRID / 2} cy={GRID / 2} r="1.45" fill="#22b8a5" />
    </svg>
  );
}

export function downloadQrAsPng(
  svgElement: SVGSVGElement | null,
  filename: string
) {
  if (!svgElement) return;
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svgElement);
  const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pngUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = filename;
      a.click();
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}
