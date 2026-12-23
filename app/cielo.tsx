"use client";

import { useEffect, useRef } from "react";

type Estrella = { x: number; y: number; z: number; vx: number; vy: number; fase: number };
type Cometa = { t: number; v: number; ida: boolean; desvio: number; color: string };
type Punto = { x: number; y: number };

const COLORES = ["#4796E3", "#9177C7", "#CA6673", "#8fb2ff"];
const RADIO_PUNTERO = 150;
const ENLACE = 95;

function punto(id: string, borde: "abajo" | "centro"): Punto | null {
  const r = document.getElementById(id)?.getBoundingClientRect();
  if (!r) return null;
  return { x: r.left + r.width / 2, y: borde === "abajo" ? r.bottom : r.top + r.height / 2 };
}

/**
 * Cielo de fondo en canvas 2D: estrellas en paralaje que se unen cerca del puntero y,
 * mientras se analiza, cometas que viajan entre el panel del CV y el de la oferta pasando por la espera.
 */
export function Cielo({ analizando }: { analizando: boolean }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const activo = useRef(analizando);

  useEffect(() => {
    activo.current = analizando;
  }, [analizando]);

  useEffect(() => {
    const canvas = lienzo.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const puntero = { x: -9999, y: -9999 };
    const cometas: Cometa[] = [];
    let estrellas: Estrella[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;

    function crear() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(280, (w * h) / 5000));
      estrellas = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random() ** 2 * 0.9 + 0.1,
        vx: (Math.random() - 0.5) * 0.05,
        vy: (Math.random() - 0.5) * 0.05,
        fase: Math.random() * Math.PI * 2,
      }));
    }

    function cuadro(t: number) {
      const c = ctx!;
      c.clearRect(0, 0, w, h);
      const hayPuntero = puntero.x > -9000;
      const px = hayPuntero ? (puntero.x - w / 2) / w : 0;
      const py = hayPuntero ? (puntero.y - h / 2) / h : 0;
      const pos = (e: Estrella) => ({ x: e.x - px * 24 * e.z, y: e.y - py * 24 * e.z });

      c.fillStyle = "#f4f1ff";
      for (const e of estrellas) {
        if (!quieto) {
          e.x = (e.x + e.vx + w) % w;
          e.y = (e.y + e.vy + h) % h;
        }
        const p = pos(e);
        c.globalAlpha = (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t / 900 + e.fase))) * (0.35 + 0.65 * e.z);
        c.beginPath();
        c.arc(p.x, p.y, 0.35 + e.z * 1.15, 0, Math.PI * 2);
        c.fill();
      }

      // Constelaciones que se forman alrededor del puntero.
      if (hayPuntero) {
        const cerca = estrellas.filter((e) => Math.hypot(e.x - puntero.x, e.y - puntero.y) < RADIO_PUNTERO).map(pos);
        c.strokeStyle = "#8fb2ff";
        c.lineWidth = 0.7;
        for (let i = 0; i < cerca.length; i++) {
          for (let j = i + 1; j < cerca.length; j++) {
            const d = Math.hypot(cerca[i].x - cerca[j].x, cerca[i].y - cerca[j].y);
            if (d > ENLACE) continue;
            c.globalAlpha = (1 - d / ENLACE) * 0.55;
            c.beginPath();
            c.moveTo(cerca[i].x, cerca[i].y);
            c.lineTo(cerca[j].x, cerca[j].y);
            c.stroke();
          }
        }
      }

      // Cometas: del CV a la oferta (y de vuelta) curvando por la constelación de espera.
      if (activo.current && cometas.length < 16 && Math.random() < 0.14) {
        cometas.push({
          t: 0,
          v: 0.005 + Math.random() * 0.006,
          ida: Math.random() < 0.6,
          desvio: (Math.random() - 0.5) * 220,
          color: COLORES[Math.floor(Math.random() * COLORES.length)],
        });
      }
      const cv = punto("panel-cv", "abajo");
      const oferta = punto("panel-oferta", "abajo");
      const espera = punto("espera", "centro");
      if (cv && oferta) {
        for (let i = cometas.length - 1; i >= 0; i--) {
          const m = cometas[i];
          m.t += m.v;
          if (m.t >= 1) {
            cometas.splice(i, 1);
            continue;
          }
          const [a, b] = m.ida ? [cv, oferta] : [oferta, cv];
          const ctrl = { x: (espera?.x ?? (a.x + b.x) / 2) + m.desvio, y: (espera?.y ?? Math.max(a.y, b.y) + 160) + m.desvio * 0.3 };
          c.fillStyle = m.color;
          for (let k = 0; k < 18; k++) {
            const s = Math.max(0, m.t - k * 0.01);
            const x = (1 - s) ** 2 * a.x + 2 * (1 - s) * s * ctrl.x + s * s * b.x;
            const y = (1 - s) ** 2 * a.y + 2 * (1 - s) * s * ctrl.y + s * s * b.y;
            c.globalAlpha = (1 - k / 18) * Math.sin(Math.PI * m.t);
            c.beginPath();
            c.arc(x, y, 2 * (1 - k / 18) + 0.3, 0, Math.PI * 2);
            c.fill();
          }
        }
      }
      c.globalAlpha = 1;
      if (!quieto) raf = requestAnimationFrame(cuadro);
    }

    function iniciar() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(cuadro);
    }
    function mover(e: PointerEvent) {
      puntero.x = e.clientX;
      puntero.y = e.clientY;
      if (quieto) iniciar();
    }
    function salir() {
      puntero.x = puntero.y = -9999;
    }
    function redimensionar() {
      crear();
      iniciar();
    }
    function visibilidad() {
      if (document.hidden) cancelAnimationFrame(raf);
      else iniciar();
    }

    crear();
    iniciar();
    addEventListener("resize", redimensionar);
    addEventListener("pointermove", mover);
    document.addEventListener("pointerleave", salir);
    document.addEventListener("visibilitychange", visibilidad);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", redimensionar);
      removeEventListener("pointermove", mover);
      document.removeEventListener("pointerleave", salir);
      document.removeEventListener("visibilitychange", visibilidad);
    };
  }, []);

  return <canvas ref={lienzo} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
