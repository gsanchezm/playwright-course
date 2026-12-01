// Anillo de progreso segmentado (motivo del anillo del isotipo).
// Portado de components/progress/ProgressRing.jsx del handoff.
import { t } from "@/koatl/i18n";

// Geometría del anillo de la cabecera, en unidades del viewBox.
const RING = {
  size: 44,
  segments: 16,
  gapDegrees: 8,
  strokeWidth: 3,
  inset: 4,
} as const;

const FULL_TURN = 360;
const START_ANGLE = -90; // el primer segmento arranca arriba
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Trazo SVG de cada segmento. Función pura: misma geometría, mismos trazos. */
export function ringArcs(ring: typeof RING): readonly string[] {
  const center = ring.size / 2;
  const radius = center - ring.inset;
  const sweep = FULL_TURN / ring.segments;
  const point = (degrees: number) =>
    `${center + radius * Math.cos(toRadians(degrees))} ${center + radius * Math.sin(toRadians(degrees))}`;

  return Array.from({ length: ring.segments }, (_, index) => {
    const from = index * sweep + ring.gapDegrees / 2 + START_ANGLE;
    const to = (index + 1) * sweep - ring.gapDegrees / 2 + START_ANGLE;
    return `M ${point(from)} A ${radius} ${radius} 0 0 1 ${point(to)}`;
  });
}

const ARCS = ringArcs(RING);

type ProgressRingProps = {
  /** De 0 a 1. */
  readonly value: number;
  /** Texto para lectores de pantalla (el número solo no dice qué mide). */
  readonly label: string;
};

export function ProgressRing({ value, label }: ProgressRingProps) {
  const filled = Math.round(value * RING.segments);
  const percent = Math.round(value * 100);

  return (
    <div className="k-ring" role="img" aria-label={label}>
      <svg viewBox={`0 0 ${RING.size} ${RING.size}`} aria-hidden="true">
        {ARCS.map((arc, index) => (
          <path
            key={arc}
            d={arc}
            fill="none"
            strokeWidth={RING.strokeWidth}
            className={index < filled ? "k-ring__seg k-ring__seg--on" : "k-ring__seg"}
          />
        ))}
      </svg>
      {/* Dos líneas: el número y, debajo, su signo. En una sola no cabrían a 11 px. */}
      <span className="k-ring__value" aria-hidden="true">
        <span className="k-ring__number">{percent}</span>
        <span className="k-ring__unit">{t("hub.ring.unit")}</span>
      </span>
    </div>
  );
}
