"use client";

import { useEffect, useRef, useState } from "react";
import type { Resultado } from "@/lib/analisis";

const CLAVE_CV = "asistente-vacantes:cv";

const ESTADOS = {
  cumple: { texto: "Cumple", clase: "bg-emerald-100 text-emerald-800" },
  parcial: { texto: "Parcial", clase: "bg-amber-100 text-amber-800" },
  falta: { texto: "Falta", clase: "bg-rose-100 text-rose-800" },
} as const;

export default function Home() {
  const cvRef = useRef<HTMLTextAreaElement>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState<Resultado | null>(null);

  // El CV se guarda solo en este navegador para no pegarlo cada vez.
  useEffect(() => {
    if (cvRef.current) cvRef.current.value = localStorage.getItem(CLAVE_CV) ?? "";
  }, []);

  async function analizar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datosForm = new FormData(e.currentTarget);
    const cv = String(datosForm.get("cv"));
    const oferta = String(datosForm.get("oferta"));
    setCargando(true);
    setError("");
    setResultado(null);
    localStorage.setItem(CLAVE_CV, cv);
    try {
      const res = await fetch("/api/analizar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv, oferta }),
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

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Asistente de vacantes</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Pega tu CV y una oferta: la IA te dice cuánto encajas, qué te falta y qué palabras usar.
        </p>
      </header>

      <form onSubmit={analizar} className="grid gap-5 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-medium">
          Tu CV (texto)
          <textarea
            ref={cvRef}
            name="cv"
            rows={14}
            required
            className="rounded-lg border border-zinc-300 bg-transparent p-3 font-normal dark:border-zinc-700"
            placeholder="Pega aquí tu CV. Quita teléfono y dirección."
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium">
          La oferta de trabajo
          <textarea
            name="oferta"
            rows={14}
            required
            className="rounded-lg border border-zinc-300 bg-transparent p-3 font-normal dark:border-zinc-700"
            placeholder="Pega aquí la descripción completa de la vacante."
          />
        </label>
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={cargando}
            className="rounded-lg bg-zinc-900 px-5 py-2.5 font-medium text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {cargando ? "Analizando…" : "Analizar encaje"}
          </button>
          {error && (
            <p role="alert" className="mt-3 text-rose-600">
              {error}
            </p>
          )}
        </div>
      </form>

      {resultado && (
        <section aria-live="polite" className="mt-10 space-y-8">
          <div className="flex items-center gap-5">
            <p className="text-5xl font-semibold tabular-nums">
              {resultado.puntaje}
              <span className="text-xl text-zinc-500">/100</span>
            </p>
            <p className="text-zinc-700 dark:text-zinc-300">{resultado.resumen}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-300 dark:border-zinc-700">
                <tr>
                  <th className="py-2 pr-4">Requisito</th>
                  <th className="py-2 pr-4">Evidencia en tu CV</th>
                  <th className="py-2">Estado</th>
                </tr>
              </thead>
              <tbody>
                {resultado.requisitos.map((r) => (
                  <tr key={r.requisito} className="border-b border-zinc-200 align-top dark:border-zinc-800">
                    <td className="py-2 pr-4 font-medium">{r.requisito}</td>
                    <td className="py-2 pr-4 text-zinc-600 dark:text-zinc-400">{r.evidencia}</td>
                    <td className="py-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ESTADOS[r.estado].clase}`}>
                        {ESTADOS[r.estado].texto}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h2 className="mb-2 font-semibold">Palabras clave de la oferta</h2>
            <ul className="flex flex-wrap gap-2">
              {resultado.palabrasClave.map((p) => (
                <li key={p} className="rounded-full border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700">
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold">Qué hacer</h2>
            <ul className="list-disc space-y-1 pl-5">
              {resultado.sugerencias.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
