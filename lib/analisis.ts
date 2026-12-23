import { z } from "zod";
import { MAX_PDF_BASE64, MAX_TEXTO } from "./limites";

export { MAX_TEXTO };

export const solicitudSchema = z
  .object({
    cv: z.string().trim().max(MAX_TEXTO).optional(),
    // "JVBER" es "%PDF" en base64: la firma de todo PDF.
    cvPdf: z.string().max(MAX_PDF_BASE64, "El PDF pesa más de 3 MB.").startsWith("JVBER", "El archivo no es un PDF.").optional(),
    oferta: z.string().trim().min(50, "Pega la oferta completa (mínimo 50 caracteres).").max(MAX_TEXTO),
  })
  .refine((s) => s.cvPdf || (s.cv ?? "").length >= 50, {
    message: "Pega tu CV completo (mínimo 50 caracteres) o sube el PDF.",
    path: ["cv"],
  });

export const resultadoSchema = z.object({
  puntaje: z.number().int().min(0).max(100).describe("Encaje del CV con la oferta, de 0 a 100"),
  resumen: z.string().describe("Dos o tres frases con el veredicto"),
  requisitos: z
    .array(
      z.object({
        requisito: z.string().describe("Requisito tal como aparece en la oferta"),
        evidencia: z.string().describe("Lo que el CV dice al respecto, o 'Sin evidencia en el CV'"),
        estado: z.enum(["cumple", "parcial", "falta"]),
      }),
    )
    .describe("Requisitos principales de la oferta"),
  palabrasClave: z.array(z.string()).describe("Palabras clave de la oferta que un ATS buscaría"),
  sugerencias: z.array(z.string()).describe("Cambios concretos al CV o proyectos para cubrir lo que falta"),
});

export type Solicitud = z.infer<typeof solicitudSchema>;
export type Resultado = z.infer<typeof resultadoSchema>;

export const resultadoJsonSchema = z.toJSONSchema(resultadoSchema);

export function crearPrompt({ cv, cvPdf, oferta }: Solicitud): string {
  return `Eres un reclutador técnico. Compara el CV con la oferta de trabajo y responde en español.

Reglas:
- La evidencia sale SOLO del texto del CV. Si el CV no lo menciona, el estado es "falta". Nunca supongas experiencia.
- "parcial" es cuando el CV muestra algo parecido pero no exacto (otra versión, otra nube, solo en un proyecto personal).
- Las sugerencias no pueden pedir que se invente nada: proponen reordenar, usar las palabras de la oferta donde sean verdad, o hacer un proyecto para cubrir lo que falta.

<oferta>
${oferta}
</oferta>

<cv>
${cvPdf ? "El CV es el PDF adjunto." : cv}
</cv>`;
}

/** Prueba los modelos en orden y pasa al siguiente solo si el actual está saturado (503) o sin cuota (429). */
export async function conRespaldo<T>(modelos: string[], llamar: (modelo: string) => Promise<T>): Promise<T> {
  for (const [i, modelo] of modelos.entries()) {
    try {
      return await llamar(modelo.trim());
    } catch (error) {
      const status = (error as { status?: number }).status;
      if (i === modelos.length - 1 || (status !== 503 && status !== 429)) throw error;
    }
  }
  throw new Error("No hay modelos configurados.");
}
