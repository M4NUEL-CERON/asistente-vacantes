import { expect, test } from "@playwright/test";

const resultado = {
  puntaje: 72,
  resumen: "Buen encaje en backend; falta experiencia con GCP en producción.",
  requisitos: [
    { requisito: "Java 17 y Spring Boot", evidencia: "Microservicios con Spring Boot", estado: "cumple" },
    { requisito: "GCP Cloud Run", evidencia: "Sin evidencia en el CV", estado: "falta" },
  ],
  palabrasClave: ["Spring Boot", "Kafka"],
  sugerencias: ["Desplegar un servicio en Cloud Run y enlazarlo en el CV."],
};

test("analiza el encaje y muestra los requisitos", async ({ page }) => {
  // La IA se simula: la prueba revisa la interfaz, no a Gemini.
  await page.route("**/api/analizar", (route) => route.fulfill({ json: resultado }));
  await page.goto("/");

  await page.getByLabel("Tu CV (texto)").fill("Desarrollador Full Stack con Java, Spring Boot, Kafka y Angular. ".repeat(2));
  await page.getByLabel("La oferta de trabajo").fill("Buscamos Full Stack con Java 17, Spring Boot y GCP Cloud Run. ".repeat(2));
  await page.getByRole("button", { name: "Analizar encaje" }).click();

  await expect(page.getByText("72", { exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "GCP Cloud Run" })).toBeVisible();
  await expect(page.getByText("Falta", { exact: true })).toBeVisible();
});

test("muestra el error del servidor", async ({ page }) => {
  await page.route("**/api/analizar", (route) =>
    route.fulfill({ status: 400, json: { error: "Pega tu CV completo (mínimo 50 caracteres)." } }),
  );
  await page.goto("/");
  await page.getByLabel("Tu CV (texto)").fill("corto");
  await page.getByLabel("La oferta de trabajo").fill("también corto");
  await page.getByRole("button", { name: "Analizar encaje" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "CV" })).toHaveText("Pega tu CV completo (mínimo 50 caracteres).");
});

test("envía el CV en PDF", async ({ page }) => {
  let cuerpo: Record<string, string> = {};
  await page.route("**/api/analizar", (route) => {
    cuerpo = route.request().postDataJSON();
    return route.fulfill({ json: resultado });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Subir PDF" }).click();
  await page.getByLabel("Tu CV (PDF)").setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.7 cv") });
  await expect(page.getByText("cv.pdf")).toBeVisible();
  await page.getByLabel("La oferta de trabajo").fill("Buscamos Full Stack con Java 17, Spring Boot y GCP Cloud Run. ".repeat(2));
  await page.getByRole("button", { name: "Analizar encaje" }).click();

  await expect(page.getByText("72", { exact: true })).toBeVisible();
  expect(cuerpo.cvPdf).toMatch(/^JVBER/);
  expect(cuerpo.cv).toBeUndefined();
});

test("prueba con el ejemplo ficticio en un clic", async ({ page }) => {
  let cuerpo: Record<string, string> = {};
  await page.route("**/api/analizar", (route) => {
    cuerpo = route.request().postDataJSON();
    return route.fulfill({ json: resultado });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Probar con un ejemplo" }).click();

  await expect(page.getByText("72", { exact: true })).toBeVisible();
  expect(cuerpo.cv).toContain("persona ficticia");
  expect(await page.evaluate(() => localStorage.getItem("asistente-vacantes:cv"))).toBeNull();
});
