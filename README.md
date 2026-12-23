# Asistente de vacantes

**Demo:** https://asistente-vacantes.vercel.app

[![Portada de Asistente de vacantes: tarjeta de ejemplo con puntaje 84 y la constelación de requisitos](docs/vista-previa.jpg)](https://asistente-vacantes.vercel.app)

Pegas o subes tu CV (texto o PDF) y pegas una oferta de trabajo, y la IA te dice:

- **Cuánto encajas** (0–100) y por qué.
- **Requisito por requisito:** qué dice tu CV y si cumples, cumples a medias o te falta.
- **Palabras clave** que buscaría un filtro ATS.
- **Qué hacer:** cambios al CV o proyectos para cubrir lo que falta, sin inventar experiencia.

## Stack

| Pieza | Para qué |
|---|---|
| **Next.js 16** (App Router) + **React 19** + **TypeScript** | Interfaz y API en un solo proyecto |
| **Tailwind CSS 4** | Estilos |
| **Gemini API** (`@google/genai`) | Análisis con IA y salida JSON estructurada (`responseJsonSchema`) |
| **Zod 4** | Valida la entrada y la respuesta de la IA; de aquí sale el JSON Schema que recibe Gemini |
| **Vitest** | Pruebas unitarias del esquema y del prompt |
| **Playwright** | Pruebas de punta a punta en el navegador (la IA se simula) |

## Cómo funciona

1. `app/page.tsx` envía `{ cv, oferta }` (o `{ cvPdf, oferta }` con el PDF en base64, hasta 3 MB) a `POST /api/analizar`. El CV en texto se guarda solo en tu navegador (`localStorage`); la app no tiene base de datos.
2. `app/api/analizar/route.ts` valida con Zod (50–15.000 caracteres; el PDF debe empezar con la firma `%PDF`), arma el prompt y pide a Gemini un JSON con el esquema de `lib/analisis.ts`. El PDF va a Gemini como archivo adjunto (`inlineData`), sin extraer el texto en el servidor.
3. La respuesta se vuelve a validar con Zod antes de llegar a la interfaz: si la IA devuelve otra cosa, se muestra un error en vez de datos rotos.
4. Los resultados se dibujan como una constelación (`app/constelacion.tsx`, SVG): cada requisito de la oferta se une con su evidencia en el CV. Sin librerías de gráficos ni de animación: solo CSS.

## Correr en local

```bash
npm install
cp .env.example .env.local   # y pega tu clave de https://aistudio.google.com/apikey
npm run dev
```

## Pruebas

```bash
npm test          # Vitest
npx playwright install chromium
npm run e2e       # Playwright
```
