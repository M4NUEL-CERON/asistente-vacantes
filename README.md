# Asistente de vacantes

**Demo:** https://asistente-vacantes.vercel.app

Pegas tu CV y una oferta de trabajo, y la IA te dice:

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

1. `app/page.tsx` envía `{ cv, oferta }` a `POST /api/analizar`. El CV se guarda solo en tu navegador (`localStorage`).
2. `app/api/analizar/route.ts` valida con Zod (50–15.000 caracteres), arma el prompt y pide a Gemini un JSON con el esquema de `lib/analisis.ts`.
3. La respuesta se vuelve a validar con Zod antes de llegar a la interfaz: si la IA devuelve otra cosa, se muestra un error en vez de datos rotos.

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
