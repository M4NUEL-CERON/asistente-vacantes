import { describe, expect, it } from "vitest";
import { conRespaldo, crearPrompt, resultadoJsonSchema, resultadoSchema, solicitudSchema } from "./analisis";

const texto = (s: string) => s.repeat(20);

describe("solicitudSchema", () => {
  it("rechaza textos demasiado cortos", () => {
    const r = solicitudSchema.safeParse({ cv: "hola", oferta: texto("Java ") });
    expect(r.success).toBe(false);
  });

  it("acepta un PDF en lugar del texto del CV y rechaza otros archivos", () => {
    expect(solicitudSchema.safeParse({ cvPdf: "JVBERi0xLjcK", oferta: texto("Java ") }).success).toBe(true);
    expect(solicitudSchema.safeParse({ cvPdf: "iVBORw0KGgo=", oferta: texto("Java ") }).success).toBe(false);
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

  it("remite al PDF adjunto cuando no hay texto", () => {
    expect(crearPrompt({ cvPdf: "JVBER", oferta: "Oferta" })).toContain("El CV es el PDF adjunto.");
  });
});

describe("conRespaldo", () => {
  const saturado = Object.assign(new Error("high demand"), { status: 503 });

  it("pasa al siguiente modelo si el primero está saturado", async () => {
    const usados: string[] = [];
    const r = await conRespaldo(["a", " b"], async (m) => {
      usados.push(m);
      if (m === "a") throw saturado;
      return `respuesta de ${m}`;
    });
    expect(r).toBe("respuesta de b");
    expect(usados).toEqual(["a", "b"]);
  });

  it("no reintenta con otros errores (por ejemplo, clave inválida)", async () => {
    const invalida = Object.assign(new Error("bad key"), { status: 400 });
    let llamadas = 0;
    await expect(conRespaldo(["a", "b"], async () => { llamadas++; throw invalida; })).rejects.toBe(invalida);
    expect(llamadas).toBe(1);
  });

  it("lanza el error del último modelo si todos están saturados", async () => {
    await expect(conRespaldo(["a", "b"], async () => { throw saturado; })).rejects.toBe(saturado);
  });
});
