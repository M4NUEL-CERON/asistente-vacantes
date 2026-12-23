import { describe, expect, it } from "vitest";
import { crearPrompt, resultadoJsonSchema, resultadoSchema, solicitudSchema } from "./analisis";

const texto = (s: string) => s.repeat(20);

describe("solicitudSchema", () => {
  it("rechaza textos demasiado cortos", () => {
    const r = solicitudSchema.safeParse({ cv: "hola", oferta: texto("Java ") });
    expect(r.success).toBe(false);
  });

  it("acepta CV y oferta completos", () => {
    expect(solicitudSchema.safeParse({ cv: texto("Spring "), oferta: texto("Java ") }).success).toBe(true);
  });
});

describe("resultadoSchema", () => {
  it("rechaza un estado desconocido y un puntaje fuera de rango", () => {
    const base = { resumen: "ok", palabrasClave: [], sugerencias: [] };
    const malEstado = { ...base, puntaje: 70, requisitos: [{ requisito: "Java", evidencia: "x", estado: "si" }] };
    expect(resultadoSchema.safeParse(malEstado).success).toBe(false);
    expect(resultadoSchema.safeParse({ ...base, puntaje: 120, requisitos: [] }).success).toBe(false);
  });

  it("se convierte en JSON Schema para Gemini", () => {
    expect(resultadoJsonSchema).toMatchObject({ type: "object", required: expect.arrayContaining(["puntaje"]) });
  });
});

describe("crearPrompt", () => {
  it("incluye la oferta, el CV y la regla de no inventar", () => {
    const p = crearPrompt({ cv: "CV con Spring Boot", oferta: "Oferta con Kafka" });
    expect(p).toContain("Oferta con Kafka");
    expect(p).toContain("CV con Spring Boot");
    expect(p).toContain("Nunca supongas experiencia");
  });
});
