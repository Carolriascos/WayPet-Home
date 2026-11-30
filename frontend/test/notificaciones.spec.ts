import { expect, test } from "@playwright/test";

test("al leer un aviso disminuye el contador de Zustand", async ({ page }) => {
  const email = process.env.E2E_EMAIL;
  const password = process.env.E2E_PASSWORD;
  const notificationId = process.env.E2E_NOTIFICATION_ID;
  test.skip(!email || !password || !notificationId,
    "Requiere E2E_EMAIL, E2E_PASSWORD y E2E_NOTIFICATION_ID sin leer.");

  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email!);
  await page.locator('input[name="password"]').fill(password!);
  await page.getByRole("button", { name: /iniciar sesi[oó]n/i }).click();
  await expect(page.getByRole("link", { name: "Ir a mi perfil" })).toBeVisible();

  await page.goto("/avisos");
  const badge = page.locator('.site-nav a[href="/avisos"] .badge');
  const beforeText = await badge.textContent();
  const before = Number(beforeText);
  test.skip(!Number.isInteger(before) || before < 1 || before > 9,
    "Necesita entre 1 y 9 avisos sin leer para comparar el badge numérico.");

  await page.locator(`[data-notification-id="${notificationId}"]`).click();
  if (before === 1) {
    await expect(page.locator('.site-nav a[href="/avisos"] .badge')).toHaveCount(0);
  } else {
    await expect(page.locator('.site-nav a[href="/avisos"] .badge')).toHaveText(String(before - 1));
  }
});
