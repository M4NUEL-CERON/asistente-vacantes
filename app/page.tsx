"use client";

import { useEffect, useRef, useState } from "react";
import type { Resultado } from "@/lib/analisis";
import { MAX_TEXTO } from "@/lib/limites";
import { CargandoConstelacion, COLOR, Constelacion, MarcaGemini } from "./constelacion";

const CLAVE_CV = "asistente-vacantes:cv";
const MAX_PDF = 3 * 1024 * 1024;

const ESTADOS = { cumple: "Cumple", parcial: "Parcial", falta: "Falta" } as const;

const PASOS = [
  "Leyendo la oferta…",
  "Buscando evidencia en tu CV…",
  "Contrastando cada requisito…",
  "Eligiendo palabras clave…",
  "Escribiendo sugerencias…",
];

const ENLACES = [
  { texto: "Portafolio", href: "https://manuelceron.vercel.app" },
  { texto: "GitHub", href: "https://github.com/M4NUEL-CERON" },
  { texto: "LinkedIn", href: "https://www.linkedin.com/in/manuel-cer%C3%B3n-564b52304/" },
  { texto: "Código de esta app", href: "https://github.com/M4NUEL-CERON/asistente-vacantes" },
];

function veredicto(p: number) {
  if (p >= 75) return "Encaje alto";
  if (p >= 50) return "Encaje medio";
  return "Encaje bajo";
}

function leerBase64(archivo: File): Promise<string> {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onload = () => resolver(String(lector.result).split(",")[1] ?? "");
    lector.onerror = () => rechazar(lector.error);
    lector.readAsDataURL(archivo);
  });
}

function Medidor({ largo }: { largo: number }) {
  const lleno = Math.min(largo / MAX_TEXTO, 1);
  return (
    <div className="flex items-center gap-3 text-xs text-apagado">
      <div className="h-px flex-1 bg-borde" aria-hidden="true">
        <div
          className="h-px transition-[width] duration-500 ease-(--ease-salida)"
          style={{ width: `${lleno * 100}%`, background: lleno > 0.95 ? COLOR.falta : "var(--color-gemini-claro)" }}
        />
      </div>
      <span className="font-mono tabular-nums">
        {largo.toLocaleString("es")} / {MAX_TEXTO.toLocaleString("es")}
      </span>
    </div>
  );
}

const campo =
  "max-md:h-52 w-full resize-y rounded-xl border border-borde bg-cielo-hondo/60 p-4 text-[15px] leading-relaxed text-luz placeholder:text-apagado transition-colors hover:border-luz/25 focus:border-gemini-claro/70 focus:outline-none";

const panel = "rounded-2xl border border-borde bg-panel/70";

export default function Home() {
  const cvRef = useRef<HTMLTextAreaElement>(null);
  const estadoRef = useRef<HTMLElement>(null);
  const resultadoRef = useRef<HTMLElement>(null);
  const [modo, setModo] = useState<"texto" | "pdf">("texto");
  const [pdf, setPdf] = useState<File | null>(null);
  const [largoCv, setLargoCv] = useState(0);
  const [largoOferta, setLargoOferta] = useState(0);
  const [cargando, setCargando] = useState(false);
  const [paso, setPaso] = useState(0);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [activo, setActivo] = useState<number | null>(null);

  // El CV se guarda solo en este navegador para no pegarlo cada vez.
  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    cv.value = localStorage.getItem(CLAVE_CV) ?? "";
    cv.dispatchEvent(new Event("input", { bubbles: true }));
  }, []);

  useEffect(() => {
    if (!cargando) return;
    const t = setInterval(() => setPaso((p) => p + 1), 3500);
    return () => clearInterval(t);
  }, [cargando]);

  // Lleva la vista a la espera y luego al resultado, para que se vean en cualquier pantalla.
  useEffect(() => {
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (cargando) estadoRef.current?.scrollIntoView({ behavior, block: "center" });
    else if (resultado) {
      resultadoRef.current?.focus({ preventScroll: true });
      resultadoRef.current?.scrollIntoView({ behavior, block: "start" });
    }
  }, [cargando, resultado]);

  function elegirPdf(archivo: File | undefined) {
    setError("");
    if (!archivo) return setPdf(null);
    if (archivo.type !== "application/pdf") return setError("El archivo no es un PDF.");
    if (archivo.size > MAX_PDF) return setError("El PDF pesa más de 3 MB.");
    setPdf(archivo);
  }

  function borrarCvGuardado() {
    localStorage.removeItem(CLAVE_CV);
    if (cvRef.current) cvRef.current.value = "";
    setLargoCv(0);
  }

  async function analizar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datosForm = new FormData(e.currentTarget);
    const oferta = String(datosForm.get("oferta"));
    setError("");
    if (modo === "pdf" && !pdf) return setError("Sube tu CV en PDF o cambia a «Pegar texto».");

    setCargando(true);
    setPaso(0);
    setResultado(null);
    setActivo(null);
    try {
      let cuerpo: Record<string, string>;
      if (modo === "pdf" && pdf) {
        cuerpo = { cvPdf: await leerBase64(pdf), oferta };
      } else {
        const cv = String(datosForm.get("cv"));
        localStorage.setItem(CLAVE_CV, cv);
        cuerpo = { cv, oferta };
      }
      const res = await fetch("/api/analizar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpo),
      });
      const datos = await res.json();
      if (!res.ok) setError(datos.error ?? "Algo salió mal.");
      else setResultado(datos);
    } catch {
      setError("No hay conexión con el servidor.");
    } finally {
      setCargando(false);
    }
  }

  const conteo = resultado
    ? (["cumple", "parcial", "falta"] as const).map((e) => ({ e, n: resultado.requisitos.filter((r) => r.estado === e).length }))
    : [];

  return (
    <div className="flex min-h-full flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <p className="flex items-center gap-2.5 font-semibold tracking-tight">
          <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
            <path d="M5 7H11L17 13H19" fill="none" stroke="var(--color-gemini-claro)" strokeWidth="1.5" />
            <circle cx="5" cy="7" r="2.25" fill="var(--color-luz)" />
            <circle cx="19" cy="13" r="2.25" fill="var(--color-luz)" />
          </svg>
          Asistente de vacantes
        </p>
        <p className="flex items-center gap-2 text-sm text-tenue">
          <span>
            Con<span className="hidden sm:inline"> tecnología de</span>
          </span>
          <MarcaGemini className="size-[18px]" />
          <span className="font-medium text-luz">Gemini</span>
        </p>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 sm:px-8">
        <section className="pt-10 pb-10 sm:pt-16">
          <h1 className="max-w-3xl text-4xl font-semibold lg:max-w-none tracking-[-0.03em] text-balance sm:text-5xl">
            ¿Cuánto encaja tu CV con la vacante?
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-pretty text-tenue">
            La IA lee la oferta, busca evidencia de cada requisito en tu CV y te dice qué te falta y qué palabras usar. Nunca
            supone experiencia que no escribiste.
          </p>
        </section>

        <form onSubmit={analizar} className="grid gap-5 md:grid-cols-2">
          <div className={`flex flex-col gap-3 p-5 ${panel}`}>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium" id="titulo-cv">
                Tu CV
              </span>
              <div role="group" aria-labelledby="titulo-cv" className="flex rounded-lg border border-borde p-0.5 text-xs">
                {(["texto", "pdf"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={modo === m}
                    onClick={() => {
                      setModo(m);
                      setError("");
                    }}
                    className="rounded-md px-3 py-1.5 font-medium text-tenue transition-colors hover:text-luz aria-pressed:bg-luz/10 aria-pressed:text-luz"
                  >
                    {m === "texto" ? "Pegar texto" : "Subir PDF"}
                  </button>
                ))}
              </div>
            </div>

            <div hidden={modo !== "texto"} className="flex flex-col gap-3">
              <label htmlFor="cv" className="sr-only">
                Tu CV (texto)
              </label>
              <textarea
                id="cv"
                ref={cvRef}
                name="cv"
                rows={13}
                required={modo === "texto"}
                maxLength={MAX_TEXTO}
                onInput={(e) => setLargoCv(e.currentTarget.value.length)}
                className={campo}
                placeholder="Pega aquí tu CV. Te sugerimos quitar teléfono y dirección."
              />
              <Medidor largo={largoCv} />
            </div>

            {modo === "pdf" &&
              (pdf ? (
                <div className="flex min-h-52 md:min-h-[19.5rem] flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-gemini-claro/40 bg-cielo-hondo/60 p-6 text-center">
                  <p className="font-medium break-all">{pdf.name}</p>
                  <p className="font-mono text-xs text-apagado tabular-nums">{(pdf.size / 1024).toFixed(0)} KB · listo para analizar</p>
                  <button type="button" onClick={() => setPdf(null)} className="text-sm text-gemini-claro underline hover:text-luz">
                    Quitar y elegir otro
                  </button>
                </div>
              ) : (
                <label className="group relative flex min-h-52 md:min-h-[19.5rem] flex-1 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-luz/25 bg-cielo-hondo/60 p-6 text-center transition-colors hover:border-gemini-claro/70 has-focus-visible:border-gemini-claro">
                  <svg
                    viewBox="0 0 24 24"
                    className="size-8 text-gemini-claro transition-transform duration-300 ease-(--ease-salida) group-hover:-translate-y-1"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4 14v4.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="font-medium">Arrastra tu CV aquí o haz clic para elegirlo</span>
                  <span className="text-sm text-apagado">PDF de hasta 3 MB</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    aria-label="Tu CV (PDF)"
                    onChange={(e) => elegirPdf(e.target.files?.[0])}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </label>
              ))}
          </div>

          <div className={`flex flex-col gap-3 p-5 ${panel}`}>
            <label htmlFor="oferta" className="py-1.5 text-sm font-medium">
              La oferta de trabajo
            </label>
            <textarea
              id="oferta"
              name="oferta"
              rows={13}
              required
              maxLength={MAX_TEXTO}
              onInput={(e) => setLargoOferta(e.currentTarget.value.length)}
              className={campo}
              placeholder="Pega aquí la descripción completa de la vacante: requisitos, responsabilidades y lo deseable."
            />
            <Medidor largo={largoOferta} />
          </div>

          <div className="flex flex-col items-center gap-3 pt-2 md:col-span-2">
            <button
              type="submit"
              disabled={cargando}
              className="rounded-full bg-gemini px-8 py-3.5 font-semibold text-white transition-[transform,background-color] duration-300 ease-(--ease-salida) hover:-translate-y-0.5 hover:bg-[#3a6ff0] active:translate-y-0 disabled:cursor-wait disabled:opacity-70"
            >
              {cargando ? "Analizando…" : "Analizar encaje"}
            </button>
            {error && (
              <p role="alert" className="text-sm text-falta">
                {error}
              </p>
            )}
          </div>
        </form>

        {cargando && (
          <section ref={estadoRef} role="status" className="surgir mt-14 scroll-mt-8 flex flex-col items-center gap-4 text-center">
            <CargandoConstelacion />
            <p className="font-medium">{PASOS[paso % PASOS.length]}</p>
            <p className="text-sm text-apagado">Suele tardar entre 10 y 40 segundos.</p>
          </section>
        )}

        {resultado && (
          <section ref={resultadoRef} tabIndex={-1} aria-live="polite" className="mt-14 scroll-mt-8 space-y-6 focus:outline-none">
            <h2 className="sr-only">Resultado del análisis</h2>
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div className={`flex flex-col gap-6 p-6 ${panel}`}>
                <div>
                  <p className="flex items-baseline gap-2">
                    <span className="text-7xl font-semibold tracking-[-0.04em] tabular-nums">{resultado.puntaje}</span>
                    <span className="text-xl text-apagado">/100</span>
                  </p>
                  <p className="mt-1 font-medium text-gemini-claro">{veredicto(resultado.puntaje)}</p>
                  <p className="mt-4 leading-relaxed text-pretty text-tenue">{resultado.resumen}</p>
                </div>
                <Constelacion requisitos={resultado.requisitos} activo={activo} onActivo={setActivo} />
                <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-tenue">
                  {conteo.map(({ e, n }) => (
                    <span key={e} className="flex items-center gap-2">
                      <span className="size-2 rounded-full" style={{ background: COLOR[e] }} aria-hidden="true" />
                      <span className="font-mono text-luz tabular-nums">{n}</span> {e}
                    </span>
                  ))}
                </p>
              </div>

              <div className={`overflow-x-auto ${panel}`}>
                <table role="table" className="w-full text-left text-sm sm:min-w-[34rem]">
                  <thead role="rowgroup" className="text-xs text-apagado max-sm:hidden">
                    <tr role="row" className="border-b border-borde">
                      <th role="columnheader" className="px-4 py-3.5 font-medium sm:px-5">Requisito</th>
                      <th role="columnheader" className="px-4 py-3.5 font-medium sm:px-5">Estado</th>
                      <th role="columnheader" className="px-4 py-3.5 font-medium sm:px-5">Evidencia en tu CV</th>
                    </tr>
                  </thead>
                  <tbody role="rowgroup" onMouseLeave={() => setActivo(null)}>
                    {resultado.requisitos.map((r, i) => (
                      <tr
                        key={r.requisito}
                        role="row"
                        onMouseEnter={() => setActivo(i)}
                        className="border-b border-borde align-top max-sm:grid max-sm:grid-cols-[1fr_auto] transition-[opacity,background-color] duration-300 last:border-0"
                        style={{
                          opacity: activo !== null && activo !== i ? 0.4 : 1,
                          background: activo === i ? "rgb(244 241 255 / 0.04)" : undefined,
                        }}
                      >
                        <td role="cell" className="px-4 py-3.5 font-medium sm:px-5">{r.requisito}</td>
                        <td role="cell" className="px-4 py-3.5 sm:px-5">
                          <span className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap" style={{ color: COLOR[r.estado] }}>
                            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                            {ESTADOS[r.estado]}
                          </span>
                        </td>
                        <td role="cell" className="px-4 py-3.5 leading-relaxed text-tenue max-sm:col-span-2 max-sm:pt-0 sm:px-5">{r.evidencia}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div className={`p-6 ${panel}`}>
                <h3 className="mb-4 font-semibold">Palabras clave de la oferta</h3>
                <ul className="flex flex-wrap gap-2">
                  {resultado.palabrasClave.map((p) => (
                    <li key={p} className="rounded-full border border-borde bg-cielo-hondo/60 px-3 py-1 text-sm">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className={`p-6 ${panel}`}>
                <h3 className="mb-4 font-semibold">Qué hacer</h3>
                <ol className="space-y-3">
                  {resultado.sugerencias.map((s, i) => (
                    <li key={s} className="flex gap-3 leading-relaxed text-tenue">
                      <span className="font-mono text-sm text-gemini-claro tabular-nums">{i + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-borde">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-10 text-sm sm:px-8 md:grid-cols-2">
          <div className="max-w-md space-y-2 text-tenue">
            <h2 className="font-semibold text-luz">Tu privacidad</h2>
            <p>
              Esta app no guarda ni recolecta tu información: no tiene base de datos, cuentas ni analítica. Tu CV en texto queda
              solo en este navegador para que no lo pegues cada vez.
            </p>
            <p>
              Para el análisis, el CV y la oferta se envían a la API de Gemini (Google). En su plan gratuito, Google puede usar lo
              enviado para mejorar sus servicios, así que quita teléfono, dirección y documento antes de analizar.
            </p>
            <button type="button" onClick={borrarCvGuardado} className="text-gemini-claro underline hover:text-luz">
              Borrar mi CV de este navegador
            </button>
          </div>
          <div className="space-y-3 md:text-right">
            <p className="text-tenue">
              Hecho por <span className="font-medium text-luz">Manuel Cerón</span>
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 md:justify-end">
              {ENLACES.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-luz underline decoration-luz/30 transition-colors hover:decoration-gemini-claro"
                  >
                    {l.texto}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
