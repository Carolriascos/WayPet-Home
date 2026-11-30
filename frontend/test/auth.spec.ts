import { expect, test } from "@playwright/test";

// Requiere el backend, PostgreSQL y frontend activos; crea un usuario real de prueba.
const uniqueEmail = `e2e-waypet-${Date.now()}-${Math.floor(Math.random() * 100000)}@example.test`;
const password = "Prueba12345";

test("registro, login, permisos de usuario y cierre de sesión", async ({ page }) => {
  await page.goto("/register");
  await page.locator('input[name="name"]').fill("Prueba Automatizada WayPet");
  await page.locator('input[name="email"]').fill(uniqueEmail);
  await page.locator('input[name="phone"]').fill("3001234567");
  await page.locator('input[name="password"]').fill(password);
  await page.locator('input[name="confirmPassword"]').fill(password);
  await page.getByRole("button", { name: /crear cuenta/i }).click();
  await expect(page).toHaveURL(/\/login\?registered=1/);

  await page.locator('input[name="email"]').fill(uniqueEmail);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: /iniciar sesi[oó]n/i }).click();
  await expect(page.getByRole("link", { name: "Ir a mi perfil" })).toBeVisible();

  await page.goto("/perfil");
  await expect(page.getByRole("heading", { name: "Mi perfil" })).toBeVisible();
  await expect(page.getByText("Usuario", { exact: true })).toBeVisible();

  // El frontend no debe permitir el acceso a /admin a una cuenta normal.
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/perfil");
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/login\?logout=1/);
  await page.goto("/perfil");
  await expect(page).toHaveURL(/\/login/);
});

test("sin sesión, el perfil está protegido", async ({ page }) => {
  await page.goto("/perfil");
  await expect(page).toHaveURL(/\/login/);
});

test("un administrador autorizado puede entrar al panel", async ({ page }) => {
  const email = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!email || !adminPassword, "Requiere E2E_ADMIN_EMAIL y E2E_ADMIN_PASSWORD");
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email!);
  await page.locator('input[name="password"]').fill(adminPassword!);
  await page.getByRole("button", { name: /iniciar sesi[oó]n/i }).click();
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: /panel de administraci[oó]n/i })).toBeVisible();
});
