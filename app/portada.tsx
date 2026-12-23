"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Resultado } from "@/lib/analisis";
import { Constelacion } from "./constelacion";
import { LOGOS } from "./logos";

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

function useMovimiento() {
  return useSyncExternalStore(
    (avisar) => {
      const m = matchMedia("(prefers-reduced-motion: reduce)");
      m.addEventListener("change", avisar);
      return () => m.removeEventListener("change", avisar);
    },
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

const AZUL = "#4796e3";
const VIOLETA = "#7a5cf0";
const TEAL = "#34e5c4";
const ROSA = "#c9568a";

/* ---------- Cómo funciona: cada paso muestra una mini interfaz animada ---------- */

function MockSubir() {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-dashed border-luz/25 px-4 py-5 text-center text-xs text-apagado">
        Arrastra tu CV aquí
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-borde bg-cielo-hondo/70 p-3">
        <svg viewBox="0 0 24 24" className="size-7 shrink-0" aria-hidden="true">
          <path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="none" stroke={AZUL} strokeWidth="1.5" />
          <path d="M14 2v5h5" fill="none" stroke={AZUL} strokeWidth="1.5" />
          <text x="12" y="17" textAnchor="middle" fontSize="5.5" fontWeight="700" fill={AZUL}>PDF</text>
        </svg>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium">CV_Valentina.pdf</p>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-luz/10">
            <div className="carga h-1 rounded-full" style={{ background: `linear-gradient(90deg, ${AZUL}, ${VIOLETA})` }} />
          </div>
        </div>
        <span className="font-mono text-[11px] text-apagado">182 KB</span>
      </div>
    </div>
  );
}

function MockLeer() {
  const marca = (t: string, i: number) => (
    <mark className="resaltar rounded px-1 text-luz" style={{ animationDelay: `${i * 0.7}s` }}>
      {t}
    </mark>
  );
  return (
    <div className="relative overflow-hidden rounded-xl border border-borde bg-cielo-hondo/70 p-4">
      <p className="text-[13px] leading-7 text-tenue">
        Buscamos backend con {marca("Java 17", 0)} y {marca("Spring Boot", 1)}, mensajería con {marca("Kafka", 2)},{" "}
        {marca("Docker", 3)} y despliegues en {marca("AWS", 4)}.
      </p>
      <div className="haz pointer-events-none absolute inset-x-0 top-0 h-10" aria-hidden="true" />
    </div>
  );
}

function MockResultado() {
  const filas = [
    ["Java 17", "cumple", TEAL],
    ["Kafka", "parcial", "#ffb84d"],
    ["AWS", "falta", "#ff6b93"],
  ];
  return (
    <div className="rounded-xl border border-borde bg-cielo-hondo/70 p-4">
      <div className="flex items-baseline gap-1.5">
        <span className="font-display text-4xl font-semibold tracking-[-0.04em]">84</span>
        <span className="text-sm text-apagado">/100</span>
        <span className="ml-auto text-xs font-medium" style={{ color: TEAL }}>Encaje alto</span>
      </div>
      <ul className="mt-3 space-y-2 text-xs">
        {filas.map(([r, e, c], i) => (
          <li key={r} className="fila-bucle flex items-center gap-2" style={{ animationDelay: `${i * 0.35}s` }}>
            <span className="size-2 rounded-full" style={{ background: c }} />
            <span className="text-luz">{r}</span>
            <span className="ml-auto" style={{ color: c }}>{e}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const PASOS = [
  { acento: AZUL, titulo: "Pegas o subes tu CV", texto: "En texto o en PDF, junto con la oferta completa. Nada se guarda en un servidor.", mock: <MockSubir /> },
  { acento: VIOLETA, titulo: "Gemini busca la evidencia", texto: "Lee cada requisito de la oferta y lo contrasta solo con lo que tu CV dice.", mock: <MockLeer /> },
  { acento: TEAL, titulo: "Ves el encaje y qué hacer", texto: "Puntaje, requisito por requisito, palabras clave para el ATS y pasos concretos.", mock: <MockResultado /> },
];

export function ComoFunciona() {
  return (
    <section id="como-funciona" className="scroll-mt-10 py-24">
      <h2 className="revelar max-w-2xl font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
        Tres pasos, menos de un minuto
      </h2>

      {/* Riel de la constelación: une los tres pasos y una luz lo recorre. */}
      <div className="riel revelar relative mt-12 hidden md:block" aria-hidden="true">
        <div className="riel-linea absolute top-1/2 h-px -translate-y-1/2" />
        <div className="riel-luz absolute top-1/2 size-2 -translate-y-1/2 rounded-full" />
        <div className="grid grid-cols-3 gap-5">
          {PASOS.map((p, i) => (
            <div key={p.titulo} className="pl-6">
              <span
                className="relative grid size-11 place-items-center rounded-full border font-display text-base font-semibold"
                style={{ color: p.acento, borderColor: `${p.acento}88`, background: "var(--color-cielo-hondo)", boxShadow: `0 0 0 6px var(--color-cielo-hondo), 0 0 28px -4px ${p.acento}` }}
              >
                {i + 1}
              </span>
            </div>
          ))}
        </div>
      </div>

      <ol className="mt-6 grid gap-5 md:grid-cols-3">
        {PASOS.map((p, i) => (
          <li key={p.titulo} className="foco revelar relative flex flex-col rounded-2xl border border-borde bg-panel/90 p-6" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="halo-suave flex min-h-48 flex-col justify-center rounded-2xl p-4" style={{ "--acento": p.acento } as React.CSSProperties}>
              {p.mock}
            </div>
            <h3 className="mt-6 flex items-center gap-3 text-lg font-semibold">
              <span className="font-display text-sm md:hidden" style={{ color: p.acento }}>{i + 1}</span>
              {p.titulo}
            </h3>
            <p className="mt-2 leading-relaxed text-tenue">{p.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- Cómo está hecho: bento con la ingeniería real ---------- */

function Celda({ className = "", titulo, texto, children, i }: { className?: string; titulo: string; texto: string; children: React.ReactNode; i: number }) {
  return (
    <div className={`foco revelar relative flex flex-col overflow-hidden rounded-2xl border border-borde bg-panel/90 p-6 ${className}`} style={{ animationDelay: `${i * 60}ms` }}>
      <div className="flex flex-1 flex-col justify-center">{children}</div>
      <h3 className="mt-6 font-semibold">{titulo}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-tenue">{texto}</p>
    </div>
  );
}

const RUTA = "M70 52H490Q510 52 510 72V148Q510 168 490 168H70Q50 168 50 148V72Q50 52 70 52Z";

function Arquitectura() {
  const mover = useMovimiento();
  const nodos: [number, number, string, string?][] = [
    [70, 52, "Tu navegador"],
    [210, 52, "API · Next.js"],
    [350, 52, "Zod valida"],
    [490, 52, "Gemini", "gemini"],
    [350, 168, "Zod valida"],
    [210, 168, "Resultado"],
  ];
  const gemini = LOGOS.find((l) => l.nombre === "Gemini API")?.d ?? "";
  return (
    <>
    <ol className="space-y-2 text-sm md:hidden">
      {["Tu navegador", "API · Next.js", "Zod valida", "Gemini", "Zod valida", "Resultado"].map((t, i) => (
        <li key={i} className="flex items-center gap-3">
          <span className="font-mono text-xs text-apagado tabular-nums">{i + 1}</span>
          <span className={`flex-1 rounded-lg border bg-cielo-hondo px-3 py-2 ${t === "Gemini" ? "border-[#7a5cf0]" : "border-borde-fuerte"}`}>{t}</span>
        </li>
      ))}
    </ol>
    <svg viewBox="0 0 560 220" className="hidden w-full md:block" role="img" aria-label="Flujo: tu navegador envía el CV a la API de Next.js, Zod lo valida, Gemini lo analiza, Zod valida la respuesta y vuelve el resultado.">
      <defs>
        <linearGradient id="ruta-degradado" x1="0" x2="1">
          <stop offset="0" stopColor={AZUL} />
          <stop offset="0.6" stopColor={VIOLETA} />
          <stop offset="1" stopColor={ROSA} />
        </linearGradient>
      </defs>
      <path d={RUTA} fill="none" stroke="url(#ruta-degradado)" strokeWidth="1.5" strokeOpacity="0.55" strokeDasharray="4 6" className="ruta" />
      <text x="140" y="28" className="fill-apagado text-[10px]">petición</text>
      <text x="420" y="196" textAnchor="end" className="fill-apagado text-[10px]">JSON validado</text>
      {mover &&
        [0, 1.6, 3.2].map((b, i) => (
          <circle key={i} r="4" fill={[AZUL, VIOLETA, TEAL][i]}>
            <animateMotion dur="4.8s" begin={`${b}s`} repeatCount="indefinite" path={RUTA} />
          </circle>
        ))}
      {nodos.map(([x, y, t, tipo], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x="-56" y="-17" width="112" height="34" rx="11" fill="var(--color-cielo-hondo)" stroke={tipo ? VIOLETA : "var(--color-borde-fuerte)"} />
          {tipo ? (
            <>
              <path d={gemini} transform="translate(-36 -7) scale(0.58)" fill="#8E75B2" />
              <text x="6" y="4" textAnchor="middle" className="fill-luz text-[11.5px] font-medium">{t}</text>
            </>
          ) : (
            <text y="4" textAnchor="middle" className="fill-luz text-[11.5px] font-medium">{t}</text>
          )}
        </g>
      ))}
    </svg>
    </>
  );
}

function Modelos() {
  const filas = [
    ["gemini-3.5-flash", "503 · saturado", "#ff6b93", false],
    ["gemini-3.7-flash", "200 · respondió", TEAL, true],
    ["gemini-3.8-flash", "en espera", "var(--color-apagado)", false],
  ] as const;
  return (
    <ul className="space-y-2 font-mono text-[12px]">
      {filas.map(([m, e, c, activo]) => (
        <li key={m} className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${activo ? "border-cumple/40 bg-cumple/5" : "border-borde"}`}>
          <span className={`size-1.5 rounded-full ${activo ? "titilar" : ""}`} style={{ background: c }} />
          <span className={activo ? "text-luz" : "text-tenue"}>{m}</span>
          <span className="ml-auto" style={{ color: c }}>{e}</span>
        </li>
      ))}
    </ul>
  );
}

function Pruebas() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {[
        ["10", "pruebas unitarias", "Vitest"],
        ["4", "pruebas en navegador", "Playwright"],
      ].map(([n, t, h]) => (
        <div key={t} className="rounded-xl border border-borde bg-cielo-hondo/60 p-4">
          <p className="font-display text-4xl font-semibold" style={{ color: TEAL }}>{n}</p>
          <p className="mt-1 text-xs text-tenue">{t}</p>
          <p className="mt-2 font-mono text-[11px] text-apagado">{h}</p>
        </div>
      ))}
    </div>
  );
}

function Codigo() {
  const k = (t: string) => <span className="text-luz">{t}</span>;
  const f = (t: string) => <span style={{ color: "#b49bff" }}>{t}</span>;
  const s = (t: string) => <span style={{ color: TEAL }}>{t}</span>;
  return (
    <pre className="overflow-x-auto rounded-xl border border-borde bg-cielo-hondo/80 p-4 font-mono text-[12.5px] leading-6 text-apagado">
      <span className="text-apagado">{"// lib/analisis.ts"}</span>
      {"\n"}{k("requisitos")}: {f("z.array")}(
      {"\n  "}{f("z.object")}({"{"}
      {"\n    "}{k("requisito")}: {f("z.string")}(),
      {"\n    "}{k("evidencia")}: {f("z.string")}(),
      {"\n    "}{k("estado")}: {f("z.enum")}([
      {"\n      "}{s('"cumple"')}, {s('"parcial"')}, {s('"falta"')},
      {"\n    "}]),
      {"\n  "}{"}"}),
      {"\n"}),
    </pre>
  );
}

function Privado() {
  return (
    <div className="flex flex-col gap-4">
      <svg viewBox="0 0 48 56" className="h-12 w-auto shrink-0" aria-hidden="true">
        <path d="M12 24v-8a12 12 0 0 1 24 0v8" fill="none" stroke={ROSA} strokeWidth="2.5" />
        <rect x="6" y="24" width="36" height="28" rx="7" fill="none" stroke={ROSA} strokeWidth="2.5" />
        <circle cx="24" cy="37" r="3.5" fill={ROSA} />
        <path d="M24 40v5" stroke={ROSA} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <ul className="flex flex-wrap gap-2 text-xs">
        {["Sin base de datos", "Sin cuentas", "Sin analítica", "CV solo en tu navegador"].map((t) => (
          <li key={t} className="rounded-full border border-borde px-3 py-1.5 text-tenue">{t}</li>
        ))}
      </ul>
    </div>
  );
}

function Logo({ nombre, color, d, oculto }: (typeof LOGOS)[number] & { oculto?: boolean }) {
  return (
    <li aria-hidden={oculto || undefined} className="logo flex items-center gap-2.5 px-5 text-tenue" style={{ "--marca": color } as React.CSSProperties}>
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path d={d} fill="currentColor" />
      </svg>
      <span className="text-sm font-medium whitespace-nowrap">{nombre}</span>
    </li>
  );
}

export function ComoEstaHecho() {
  return (
    <section id="ingenieria" className="scroll-mt-10 py-24">
      <h2 className="revelar max-w-2xl font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
        Cómo está hecho
      </h2>
      <div className="carril revelar mt-10 overflow-hidden py-2">
        <ul className="desfile flex w-max items-center" aria-label="Tecnologías">
          {LOGOS.map((l) => <Logo key={l.nombre} {...l} />)}
          {LOGOS.map((l) => <Logo key={`copia-${l.nombre}`} {...l} oculto />)}
        </ul>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-6">
        <Celda i={0} className="md:col-span-4" titulo="Del navegador a Gemini y de vuelta" texto="La API valida lo que entra con Zod, pide a Gemini un JSON con un esquema fijo y vuelve a validar la respuesta antes de mostrarla.">
          <div className="flex h-full items-center"><Arquitectura /></div>
        </Celda>
        <Celda i={1} className="md:col-span-2" titulo="Respaldo entre modelos" texto="Si un modelo está saturado o sin cuota, el servidor pasa al siguiente. Ejemplo de un respaldo:">
          <Modelos />
        </Celda>
        <Celda i={2} className="md:col-span-2" titulo="Probado de punta a punta" texto="El esquema y el prompt con Vitest; la interfaz en el navegador con Playwright y la IA simulada.">
          <Pruebas />
        </Celda>
        <Celda i={3} className="md:col-span-2" titulo="El contrato con la IA" texto="Este esquema de Zod se convierte en el JSON Schema que Gemini debe cumplir.">
          <Codigo />
        </Celda>
        <Celda i={4} className="md:col-span-2" titulo="Privado por diseño" texto="La app no guarda nada. El análisis lo hace la API de Gemini.">
          <Privado />
        </Celda>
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
