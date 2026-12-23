import { GoogleGenAI } from "@google/genai";
import { conRespaldo, crearPrompt, resultadoJsonSchema, resultadoSchema, solicitudSchema } from "@/lib/analisis";

export async function POST(request: Request) {
  const cuerpo = await request.json().catch(() => null);
  const solicitud = solicitudSchema.safeParse(cuerpo);
  if (!solicitud.success) {
    const error = cuerpo ? solicitud.error.issues[0].message : "Envía un JSON con cv y oferta.";
    return Response.json({ error }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "Falta GEMINI_API_KEY en el servidor." }, { status: 500 });
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelos = (process.env.GEMINI_MODEL || "gemini-3.5-flash,gemini-3.7-flash,gemini-3.8-flash").split(",");

  try {
    const respuesta = await conRespaldo(modelos, (model) =>
      ai.models.generateContent({
        model,
        contents: solicitud.data.cvPdf
          ? [{ inlineData: { mimeType: "application/pdf", data: solicitud.data.cvPdf } }, { text: crearPrompt(solicitud.data) }]
          : crearPrompt(solicitud.data),
        config: { responseMimeType: "application/json", responseJsonSchema: resultadoJsonSchema },
      }),
    );
    const resultado = resultadoSchema.safeParse(JSON.parse(respuesta.text ?? ""));
    if (!resultado.success) {
      return Response.json({ error: "La IA devolvió un formato inesperado. Inténtalo otra vez." }, { status: 502 });
    }
    return Response.json(resultado.data);
  } catch (error) {
    console.error("Error al llamar a Gemini", error);
    return Response.json({ error: "No se pudo analizar ahora. Inténtalo en un minuto." }, { status: 502 });
  }
}
