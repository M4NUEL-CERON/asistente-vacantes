"use client";

import { useEffect, useRef, useState } from "react";
import type { Resultado } from "@/lib/analisis";
import { Constelacion } from "./constelacion";

/** Resultado de muestra para la vista previa de la portada (no viene de Gemini). */
const MUESTRA: Resultado["requisitos"] = [
  { requisito: "React y TypeScript", evidencia: "", estado: "cumple" },
  { requisito: "Node.js y APIs REST", evidencia: "", estado: "cumple" },
  { requisito: "PostgreSQL", evidencia: "", estado: "cumple" },
  { requisito: "Docker", evidencia: "", estado: "parcial" },
  { requisito: "AWS", evidencia: "", estado: "falta" },
];

export function Contador({ valor, duracion = 1400 }: { valor: number; duracion?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const inicio = performance.now();
    let id = 0;
    const paso = (t: number) => {
      const p = quieto ? 1 : Math.min((t - inicio) / duracion, 1);
      setN(Math.round(valor * (1 - (1 - p) ** 4)));
      if (p < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [valor, duracion]);
  return <>{n}</>;
}

/** Título que entra palabra por palabra; la palabra `resaltar` recibe un subrayado que se dibuja. */
export function TituloAnimado({ texto, resaltar, className }: { texto: string; resaltar?: string; className: string }) {
  return (
    <h1 className={className}>
      {texto.split(" ").map((p, i) => (
        <span key={i}>
          <span className="palabra relative" style={{ animationDelay: `${120 + i * 90}ms` }}>
            {p}
            {p === resaltar && (
              <svg className="subrayado" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="subrayado-degradado" x1="0" x2="1">
                    <stop offset="0" stopColor="#34e5c4" />
                    <stop offset="0.5" stopColor="#7a5cf0" />
                    <stop offset="1" stopColor="#c9568a" />
                  </linearGradient>
                </defs>
                <path
                  d="M2 8C30 4 66 3 98 6"
                  fill="none"
                  stroke="url(#subrayado-degradado)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  pathLength={1}
                  className="trazo"
                  style={{ animationDelay: "900ms", animationDuration: "1.2s" }}
                />
              </svg>
            )}
          </span>{" "}
        </span>
      ))}
    </h1>
  );
}

/** Tarjeta de resultado de ejemplo que flota en 3D, se inclina con el puntero y repite su animación. */
export function VistaPrevia() {
  const caja = useRef<HTMLDivElement>(null);
  const [vuelta, setVuelta] = useState(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setVuelta((v) => v + 1), 8000);
    return () => clearInterval(t);
  }, []);

  function inclinar(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    caja.current?.style.setProperty("--ry", `${x * 16}deg`);
    caja.current?.style.setProperty("--rx", `${-y * 12}deg`);
  }
  function soltar() {
    caja.current?.style.setProperty("--ry", "-8deg");
    caja.current?.style.setProperty("--rx", "6deg");
  }

  return (
    <div className="escena relative py-10" onPointerMove={inclinar} onPointerLeave={soltar} aria-hidden="true">
      <div className="aurora" />
      <div ref={caja} className="tarjeta-3d relative mx-auto max-w-md">
        <div className="flotar">
          <div className="borde-gemini foco rounded-3xl bg-panel p-6">
            <div className="flex items-center justify-between text-xs">
              <span className="rounded-full border border-borde px-2.5 py-1 font-medium text-tenue">Ejemplo</span>
              <span className="font-mono text-apagado">analisis.json</span>
            </div>
            <div className="mt-5 flex items-baseline gap-2" key={`p${vuelta}`}>
              <span className="font-display text-6xl font-semibold tracking-[-0.04em] tabular-nums">
                <Contador valor={84} duracion={1800} />
              </span>
              <span className="text-lg text-apagado">/100</span>
              <span className="ml-auto font-medium text-cumple">Encaje alto</span>
            </div>
            <div className="mt-4" key={`c${vuelta}`}>
              <Constelacion requisitos={MUESTRA} activo={null} onActivo={() => {}} />
            </div>
          </div>
          {/* Capas a distinta profundidad: se separan de la tarjeta al inclinarla. */}
          <span className="capa capa-1 rounded-full border border-cumple/40 bg-cielo-hondo px-3 py-1.5 text-xs font-medium text-cumple">
            PostgreSQL · cumple
          </span>
          <span className="capa capa-2 rounded-full border border-parcial/40 bg-cielo-hondo px-3 py-1.5 text-xs font-medium text-parcial">
            Docker · parcial
          </span>
          <span className="capa capa-3 rounded-xl border border-borde bg-cielo-hondo px-3.5 py-2.5 text-xs text-tenue">
            Sugerencia: <span className="text-luz">despliega un proyecto en AWS</span>
          </span>
        </div>
      </div>
    </div>
  );
}

/** Nubes de color de Gemini que derivan muy lento detrás de las estrellas. */
export function Nebulosa() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
      <div className="nube nube-1" />
      <div className="nube nube-2" />
      <div className="nube nube-3" />
      <div className="nube nube-4" />
    </div>
  );
}

const PASOS = [
  {
    acento: "#4796e3",
    titulo: "Pegas o subes tu CV",
    texto: "Texto o PDF, junto con la oferta completa. Nada se guarda en un servidor.",
    dibujo: (
      <svg viewBox="0 0 120 90" className="h-20 w-auto" aria-hidden="true">
        <rect x="30" y="8" width="60" height="74" rx="6" fill="none" stroke="var(--color-borde-fuerte)" />
        {[22, 32, 42, 52, 62].map((y, i) => (
          <path key={y} d={`M40 ${y}H${i % 2 ? 70 : 80}`} stroke="var(--color-tenue)" strokeWidth="2" strokeLinecap="round" pathLength={1} className="trazo-vista" style={{ animationDelay: `${i * 120}ms` }} />
        ))}
        <path d="M60 86V70M53 77l7-7 7 7" fill="none" stroke="var(--color-gemini-claro)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="subir" />
      </svg>
    ),
  },
  {
    acento: "#7a5cf0",
    titulo: "Gemini busca la evidencia",
    texto: "Lee cada requisito de la oferta y lo contrasta solo con lo que tu CV dice.",
    dibujo: (
      <svg viewBox="0 0 120 90" className="h-20 w-auto" aria-hidden="true">
        <rect x="30" y="8" width="60" height="74" rx="6" fill="none" stroke="var(--color-borde-fuerte)" />
        {[22, 34, 46, 58, 70].map((y) => (
          <path key={y} d={`M40 ${y}H80`} stroke="var(--color-apagado)" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        ))}
        <rect x="26" y="0" width="68" height="3" rx="1.5" fill="var(--color-gemini-claro)" className="escanear" />
      </svg>
    ),
  },
  {
    acento: "#34e5c4",
    titulo: "Ves el encaje y qué hacer",
    texto: "Puntaje, requisito por requisito, palabras clave para el ATS y pasos concretos.",
    dibujo: (
      <svg viewBox="0 0 120 90" className="h-20 w-auto" aria-hidden="true">
        {[
          [20, 18, 100, 30, "var(--color-cumple)"],
          [20, 42, 100, 54, "var(--color-cumple)"],
          [20, 66, 100, 42, "var(--color-parcial)"],
        ].map(([x1, y1, x2, y2, c], i) => (
          <g key={i}>
            <path d={`M${x1} ${y1}H54L${54 + Math.abs(Number(y2) - Number(y1))} ${y2}H${x2}`} fill="none" stroke={String(c)} strokeWidth="1.6" pathLength={1} className="trazo-vista" style={{ animationDelay: `${i * 160}ms` }} />
            <circle cx={Number(x1)} cy={Number(y1)} r="3.5" fill={String(c)} />
            <circle cx={Number(x2)} cy={Number(y2)} r="2.5" fill="var(--color-luz)" />
          </g>
        ))}
      </svg>
    ),
  },
];

export function ComoFunciona() {
  return (
    <section id="como-funciona" className="scroll-mt-10 py-24">
      <h2 className="revelar max-w-2xl font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
        Tres pasos, menos de un minuto
      </h2>
      <ol className="mt-12 grid gap-5 md:grid-cols-3">
        {PASOS.map((p, i) => (
          <li key={p.titulo} className="foco revelar relative rounded-2xl border border-borde bg-panel/90 p-6" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex items-start justify-between">
              <div className="halo grid size-28 place-items-center rounded-2xl" style={{ "--acento": p.acento } as React.CSSProperties}>
                {p.dibujo}
              </div>
              <span className="font-display text-2xl font-semibold tabular-nums" style={{ color: p.acento }}>
                {i + 1}
              </span>
            </div>
            <h3 className="mt-6 text-lg font-semibold">{p.titulo}</h3>
            <p className="mt-2 leading-relaxed text-tenue">{p.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const STACK = ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "Gemini API", "Zod 4", "Vitest", "Playwright", "Canvas 2D", "Vercel"];

const ACENTOS = ["#4796e3", "#7a5cf0", "#34e5c4", "#c9568a"];

const HECHOS = [
  { titulo: "Salida estructurada", texto: "Gemini responde JSON con un esquema generado desde Zod, y la respuesta se valida otra vez antes de mostrarse." },
  { titulo: "Respaldo entre modelos", texto: "Si un modelo de Gemini está saturado, el servidor pasa al siguiente sin que lo notes." },
  { titulo: "Probado de punta a punta", texto: "Pruebas unitarias con Vitest y de navegador con Playwright, con la IA simulada." },
  { titulo: "Privado por diseño", texto: "Sin base de datos, cuentas ni analítica. Tu CV en texto queda solo en tu navegador." },
];

export function ComoEstaHecho() {
  return (
    <section id="ingenieria" className="scroll-mt-10 py-24">
      <h2 className="revelar max-w-2xl font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
        Cómo está hecho
      </h2>
      <div className="carril revelar mt-10 overflow-hidden" aria-label="Tecnologías">
        <ul className="desfile flex w-max gap-3">
          {[...STACK, ...STACK].map((t, i) => (
            <li key={i} aria-hidden={i >= STACK.length} className="rounded-full border border-borde bg-cielo-hondo/70 px-4 py-2 font-mono text-sm whitespace-nowrap text-tenue">
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {HECHOS.map((h, i) => (
          <div key={h.titulo} className="foco revelar relative rounded-2xl border border-borde bg-panel/90 p-6" style={{ animationDelay: `${i * 60}ms` }}>
            <h3 className="flex items-center gap-2.5 font-semibold">
              <svg viewBox="-8 -8 16 16" className="size-4" aria-hidden="true">
                <path d="M0 -7Q0.6 -0.6 7 0Q0.6 0.6 0 7Q-0.6 0.6 -7 0Q-0.6 -0.6 0 -7Z" fill={ACENTOS[i]} />
              </svg>
              {h.titulo}
            </h3>
            <p className="mt-2 leading-relaxed text-tenue">{h.texto}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Pasa la posición del puntero a cada `.foco` para la luz que lo sigue. */
export function useLuzCursor() {
  useEffect(() => {
    let id = 0;
    function mover(e: PointerEvent) {
      cancelAnimationFrame(id);
      id = requestAnimationFrame(() => {
        for (const el of document.querySelectorAll<HTMLElement>(".foco")) {
          const r = el.getBoundingClientRect();
          el.style.setProperty("--mx", `${e.clientX - r.left}px`);
          el.style.setProperty("--my", `${e.clientY - r.top}px`);
        }
      });
    }
    addEventListener("pointermove", mover);
    return () => {
      cancelAnimationFrame(id);
      removeEventListener("pointermove", mover);
    };
  }, []);
}
