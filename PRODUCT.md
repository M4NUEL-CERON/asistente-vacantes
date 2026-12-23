# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: technical recruiters and hiring managers in Latin America who reach the app from Manuel Cerón's CV, LinkedIn or portfolio. They try it for a minute or two, usually pasting a CV and a job posting, and judge the developer by the quality of what they see. Secondary: job seekers (Manuel and other developers) who use it to check fit before applying.

## Product Purpose
Compares a CV with a job posting and returns a 0–100 fit score, each requirement with the CV evidence and a status (cumple / parcial / falta), ATS keywords, and concrete next steps that never invent experience. Success: a recruiter leaves convinced the author builds careful, production-quality AI features.

## Positioning
A portfolio piece that is also a working tool: structured Gemini output validated with Zod on both sides, model fallback when a model is saturated, unit and E2E tests. Honest by design: evidence comes only from the CV text.

## Operating Context
Opened from links in a CV PDF, LinkedIn or manuelceron.vercel.app, on desktop and phone. Analysis takes roughly 10–40 seconds on Gemini's free models, so the waiting state is part of the experience. Interface in Spanish.

## Capabilities and Constraints
- Next.js 16 App Router, React 19, Tailwind CSS 4, TypeScript. One screen (`app/page.tsx`) plus `POST /api/analizar`.
- Input 50–15,000 characters per field; errors come back as Spanish messages.
- The CV is kept only in the visitor's browser (`localStorage`); the server stores nothing and has no database. The texts are sent to the Gemini API (Google) only to run the analysis.
- Deployed at https://asistente-vacantes.vercel.app; code at github.com/M4NUEL-CERON/asistente-vacantes.

## Brand Commitments
- Gemini appears as an attribution ("Con tecnología de Gemini") using Google's official Gemini mark; the app must not look like a Google product.
- Discreet author credit at the bottom: "Hecho por Manuel Cerón" with links to manuelceron.vercel.app, github.com/M4NUEL-CERON and linkedin.com/in/manuel-cerón-564b52304.
- A short, truthful privacy note: nothing is stored or collected by the app; texts go to Gemini only for the analysis; suggest removing phone and address.

## Evidence on Hand
Real analysis output exists (CV vs. a Complemento 360 posting: 68/100). No users, testimonials or metrics; none may be invented.

## Product Principles
1. Honesty over flattery: never imply experience the CV does not show.
2. Show the engineering: structure, validation and resilience should be visible in how results are presented.
3. Respect the visitor's minute: paste, analyze, understand at a glance.
4. Privacy stated plainly and accurately.
