import { useMemo } from "react";
import QRCode from "qrcode";

interface EnteQrVisualProps {
  /** Contenuto codificato nel QR (es. URL completo `/join/:code`). */
  value: string;
  label?: string;
  size?: number;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

/**
 * QR code vettoriale reale conforme allo standard ISO (scansionabile sia da
 * fotocamera nativa sia dallo scanner interno dell'app).
 */
export default function EnteQrVisual({
  value,
  label,
  size = 240,
  svgRef,
}: EnteQrVisualProps) {
  const matrix = useMemo(() => {
    const qr = QRCode.create(value || "GEOHERITAGE", {
      errorCorrectionLevel: "M",
    });
    const moduleCount = qr.modules.size;
    const cells: { r: number; c: number }[] = [];
    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        if (qr.modules.get(r, c)) {
          cells.push({ r, c });
        }
      }
    }
    return { size: moduleCount, cells };
  }, [value]);

  const margin = 2;
  const viewSize = matrix.size + margin * 2;

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={`${-margin} ${-margin} ${viewSize} ${viewSize}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`Codice QR ${label ?? value}`}
      className="block h-full w-full"
    >
      <rect
        x={-margin}
        y={-margin}
        width={viewSize}
        height={viewSize}
        fill="#ffffff"
      />
      {matrix.cells.map(({ r, c }) => (
        <rect
          key={`${r}-${c}`}
          x={c}
          y={r}
          width="1"
          height="1"
          fill="#16384a"
        />
      ))}
    </svg>
  );
}
