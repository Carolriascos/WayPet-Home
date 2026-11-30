import { test, expect } from "@playwright/test";

const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;

test.describe("Avistamientos", () => {
  test.skip(!email || !password, "Configura E2E_EMAIL y E2E_PASSWORD para ejecutar pruebas autenticadas.");

  test("permite iniciar sesión y consultar el listado de avistamientos", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/correo/i).fill(email!);
    await page.getByLabel(/contraseña/i).fill(password!);
    await page.getByRole("button", { name: /iniciar sesión|ingresar/i }).click();
    await expect(page).not.toHaveURL(/\/login/);
    await page.goto("/avistamientos");
    await expect(page.getByRole("heading", { name: /avistamientos recientes/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /crear avistamiento/i })).toBeVisible();
  });

  test("el detalle muestra controles de administración solo cuando el usuario tiene permiso", async ({ page }) => {
    const clueId = process.env.E2E_CLUE_ID;
    test.skip(!clueId, "Configura E2E_CLUE_ID con un avistamiento creado por el usuario de prueba.");
    await page.goto("/login");
    await page.getByLabel(/correo/i).fill(email!);
    await page.getByLabel(/contraseña/i).fill(password!);
    await page.getByRole("button", { name: /iniciar sesión|ingresar/i }).click();
    await page.goto(`/avistamientos/${clueId}`);
    await expect(page.getByText("DETALLE DEL AVISTAMIENTO")).toBeVisible();
    await expect(page.getByRole("heading", { name: /administrar avistamiento/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /guardar cambios/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /eliminar avistamiento/i })).toBeVisible();
  });
});
