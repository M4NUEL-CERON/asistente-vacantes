import type { Resultado } from "@/lib/analisis";

type Requisito = Resultado["requisitos"][number];

export const COLOR = { cumple: "var(--color-cumple)", parcial: "var(--color-parcial)", falta: "var(--color-falta)" } as const;

/** Marca oficial de Gemini (destello de cuatro puntas) con su degradado. Solo como atribución. */
export function MarcaGemini({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gemini-degradado" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4796E3" />
          <stop offset="0.55" stopColor="#9177C7" />
          <stop offset="1" stopColor="#CA6673" />
        </linearGradient>
      </defs>
      <path
        fill="url(#gemini-degradado)"
        d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"
      />
    </svg>
  );
}

/** Destello de cuatro puntas centrado en (0,0). */
const DESTELLO = "M0 -7Q0.6 -0.6 7 0Q0.6 0.6 0 7Q-0.6 0.6 -7 0Q-0.6 -0.6 0 -7Z";

const ORDEN = { cumple: 0, parcial: 1, falta: 2 } as const;

function recortar(t: string, max = 26) {
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

/**
 * Cada requisito de la oferta (izquierda, en su orden) llega a su evidencia en el CV (derecha),
 * donde las evidencias se agrupan por estado: primero las que cumplen, luego las parciales.
 * Los trazos solo giran a 45° y 90°. Lo que falta no llega al CV.
 */
export function Constelacion({
  requisitos,
  activo,
  onActivo,
}: {
  requisitos: Requisito[];
  activo: number | null;
  onActivo: (i: number | null) => void;
}) {
  const paso = 34;
  const arriba = 40;
  const alto = arriba + requisitos.length * paso + paso / 2;
  const xo = 14;
  const xc = 304;
  const y = (i: number) => arriba + i * paso + paso / 2;
  const destino = requisitos
    .map((r, i) => ({ r, i }))
    .sort((a, b) => ORDEN[a.r.estado] - ORDEN[b.r.estado] || a.i - b.i)
    .map(({ i }) => i);
  const cumplidos = requisitos.filter((r) => r.estado === "cumple").length;

  return (
    <svg
      viewBox={`0 0 320 ${alto}`}
      className="w-full"
      role="img"
      aria-label={`Constelación: ${cumplidos} de ${requisitos.length} requisitos tienen evidencia completa en tu CV`}
      onMouseLeave={() => onActivo(null)}
    >
      <text x={xo - 6} y="14" className="fill-apagado text-[10px] font-medium tracking-[0.12em]">OFERTA</text>
      <text x={xc + 6} y="14" textAnchor="end" className="fill-apagado text-[10px] font-medium tracking-[0.12em]">TU CV</text>

      {requisitos.map((r, i) => {
        const y1 = y(i);
        // Media fila más abajo: ningún tramo del CV corre sobre la fila de otro requisito.
        const y2 = y(destino.indexOf(i)) + paso / 2;
        const s = Math.sign(y2 - y1);
        const k = Math.min(Math.abs(y2 - y1) / 2, 14);
        const xm = 150 + (i % 4) * 22;
        // Horizontal, 45°, vertical, 45°, horizontal: el lenguaje de un plano de metro.
        const trazo = `M${xo} ${y1}H${xm}L${xm + k} ${y1 + s * k}V${y2 - s * k}L${xm + 2 * k} ${y2}H${xc}`;
        const atenuado = activo !== null && activo !== i;
        const retraso = { animationDelay: `${i * 110}ms` };
        return (
          <g
            key={i}
            onMouseEnter={() => onActivo(i)}
            onClick={() => onActivo(activo === i ? null : i)}
            className="cursor-default transition-opacity duration-300"
            style={{ opacity: atenuado ? 0.18 : 1 }}
          >
            <text x={xo + 12} y={y1 - 7} className="fill-tenue text-[10.5px]">
              {recortar(r.requisito)}
            </text>
            {r.estado === "falta" ? (
              <path d={`M${xo} ${y1}H${xm - 30}`} fill="none" stroke={COLOR.falta} strokeWidth={1.25} strokeDasharray="1 5" strokeLinecap="round" />
            ) : (
              <path
                d={trazo}
                pathLength={1}
                fill="none"
                stroke={COLOR[r.estado]}
                strokeWidth={activo === i ? 2 : 1.25}
                className="trazo"
                style={retraso}
              />
            )}
            {/* El grupo posiciona; la animación de escala va en el path para no pisar el translate. */}
            <g transform={`translate(${xo} ${y1})`}>
              <path
                d={DESTELLO}
                fill={r.estado === "falta" ? "var(--color-cielo)" : COLOR[r.estado]}
                stroke={COLOR[r.estado]}
                strokeWidth={r.estado === "falta" ? 1.25 : 0}
                className="encender"
                style={retraso}
              />
            </g>
            {r.estado !== "falta" && (
              <circle cx={xc} cy={y2} r={3} fill="var(--color-luz)" className="encender" style={{ animationDelay: `${i * 110 + 600}ms` }} />
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** La constelación de Géminis (Cástor y Pólux) en bucle mientras Gemini trabaja; sus ángulos son los del cielo, no los del plano. */
export function CargandoConstelacion() {
  const castor: [number, number][] = [[62, 18], [58, 52], [50, 88], [38, 124], [26, 148]];
  const polux: [number, number][] = [[104, 12], [108, 48], [118, 84], [134, 118], [150, 142]];
  const lineas = [castor, polux, [castor[1], polux[1]] as [number, number][]];
  return (
    <svg viewBox="0 0 176 160" className="h-36 w-auto" aria-hidden="true">
      {lineas.map((l, i) => (
        <polyline
          key={i}
          points={l.map((p) => p.join(",")).join(" ")}
          pathLength={1}
          fill="none"
          stroke="var(--color-gemini-claro)"
          strokeWidth={1.25}
          className="trazo-bucle"
          style={{ animationDelay: `${i * 350}ms` }}
        />
      ))}
      {[...castor, ...polux].map(([cx, cy], i) => (
        <path
          key={i}
          d={DESTELLO}
          transform={`translate(${cx} ${cy}) scale(${i === 0 || i === 5 ? 0.9 : 0.55})`}
          fill="var(--color-luz)"
          className="titilar"
          style={{ animationDelay: `${(i * 270) % 2400}ms` }}
        />
      ))}
    </svg>
  );
}
