import { expect, test } from "@playwright/test";

const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;
const clueId = process.env.E2E_CLUE_ID;

async function login(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email!);
  await page.locator('input[name="password"]').fill(password!);
  await page.getByRole("button", { name: /iniciar sesi[oó]n/i }).click();
  await expect(page.getByRole("link", { name: "Ir a mi perfil" })).toBeVisible();
}

test.describe("Avistamientos", () => {
  test.skip(!email || !password, "Requiere E2E_EMAIL y E2E_PASSWORD.");

  test("un usuario autenticado consulta avistamientos", async ({ page }) => {
    await login(page);
    await page.goto("/avistamientos");
    await expect(page.getByRole("heading", { name: /avistamientos recientes/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /crear avistamiento/i })).toBeVisible();
  });

  test("el dueño tiene controles para editar y eliminar", async ({ page }) => {
    test.skip(!clueId, "Requiere E2E_CLUE_ID de un avistamiento propio.");
    await login(page);
    await page.goto(`/avistamientos/${clueId}`);
    await expect(page.getByRole("heading", { name: /administrar avistamiento/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /guardar cambios/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /eliminar avistamiento/i })).toBeVisible();
  });

  test("el dueño puede editar su avistamiento", async ({ page }) => {
    test.skip(!clueId, "Requiere E2E_CLUE_ID de un avistamiento propio.");
    await login(page);
    await page.goto(`/avistamientos/${clueId}`);
    const location = `Parque de prueba E2E ${Date.now()}`;
    await page.getByLabel("Ubicación", { exact: true }).fill(location);
    await page.getByRole("button", { name: /guardar cambios/i }).click();
    await expect(page).toHaveURL(new RegExp(`/avistamientos/${clueId}\\?notice=actualizado`));
    await expect(page.getByText(location)).toBeVisible();
  });

  test("el dueño puede eliminar un avistamiento de prueba", async ({ page }) => {
    const deleteId = process.env.E2E_DELETE_CLUE_ID;
    test.skip(!deleteId, "Eliminación destructiva: requiere E2E_DELETE_CLUE_ID.");
    await login(page);
    await page.goto(`/avistamientos/${deleteId}`);
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: /eliminar avistamiento/i }).click();
    await expect(page).toHaveURL(/\/avistamientos\?notice=eliminado/);
  });

  test("un usuario ajeno no ve los controles de otro avistamiento", async ({ page }) => {
    const otherClueId = process.env.E2E_OTHER_CLUE_ID;
    test.skip(!otherClueId, "Requiere E2E_OTHER_CLUE_ID creado por otra cuenta.");
    await login(page);
    await page.goto(`/avistamientos/${otherClueId}`);
    await expect(page.getByRole("heading", { name: /administrar avistamiento/i })).toHaveCount(0);
  });
});
