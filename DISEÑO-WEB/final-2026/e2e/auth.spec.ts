import { expect, test } from "@playwright/test";

test("registro y login funcionan en viewport móvil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const email = `alumno-movil-${Date.now()}@example.test`;
  const password = "Clave-segura-123";

  await page.goto("/register");
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByLabel("Contraseña", { exact: true }).fill(password);
  await page.getByLabel("Confirmar contraseña").fill("Otra-clave-123");
  await page.getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page.locator("#auth-error")).toHaveText(
    "Las contraseñas no coinciden. Revisalas e intentá nuevamente.",
  );
  await page.getByLabel("Confirmar contraseña").fill(password);
  const registration = page.waitForResponse((response) =>
    response.url().endsWith("/api/auth/register"),
  );
  await page.getByRole("button", { name: "Crear mi cuenta" }).click();
  expect((await registration).status()).toBe(201);
  await expect(page).toHaveURL("/");

  await page.goto("/register");
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByLabel("Contraseña", { exact: true }).fill(password);
  await page.getByLabel("Confirmar contraseña").fill(password);
  const duplicate = page.waitForResponse((response) =>
    response.url().endsWith("/api/auth/register"),
  );
  await page.getByRole("button", { name: "Crear mi cuenta" }).click();
  expect((await duplicate).status()).toBe(409);
  await expect(page.locator("#auth-error")).toHaveText(
    "Ese correo ya tiene una cuenta. Probá iniciar sesión.",
  );

  await page.goto("/tickets");
  await expect(
    page.getByRole("heading", { name: "Mis entradas" }),
  ).toBeVisible();

  await page.request.post("/api/auth/logout");
  await page.goto("/login");
  await expect(page.getByText("QUÉ BUENO VERTE")).toHaveCount(0);
  await expect(page.locator(".auth-card-icon")).toHaveCount(0);
  await page.getByLabel("Correo electrónico").fill(email);
  await page
    .getByLabel("Contraseña", { exact: true })
    .fill("Clave-incorrecta-123");
  const invalidLogin = page.waitForResponse((response) =>
    response.url().endsWith("/api/auth/login"),
  );
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  expect((await invalidLogin).status()).toBe(401);
  await expect(page.locator("#auth-error")).toHaveText(
    "El correo o la contraseña no son correctos.",
  );
  await expect(
    page.getByRole("button", { name: "Iniciar sesión" }),
  ).toBeEnabled();

  await page.getByLabel("Contraseña", { exact: true }).fill(password);
  const login = page.waitForResponse((response) =>
    response.url().endsWith("/api/auth/login"),
  );
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  expect((await login).status()).toBe(200);
  await expect(page).toHaveURL("/");
  await page.goto("/tickets");
  await expect(
    page.getByRole("heading", { name: "Mis entradas" }),
  ).toBeVisible();
});

test("alumno compra una entrada y ve su QR en el historial", async ({
  page,
}) => {
  await page.goto("/register");
  await page
    .getByLabel("Correo electrónico")
    .fill(`alumno-${Date.now()}@example.test`);
  await page.getByLabel("Contraseña", { exact: true }).fill("Clave-segura-123");
  await page.getByLabel("Confirmar contraseña").fill("Clave-segura-123");
  const registration = page.waitForResponse((response) =>
    response.url().endsWith("/api/auth/register"),
  );
  await page.getByRole("button", { name: "Crear mi cuenta" }).click();
  const result = await registration;
  expect(result.status()).toBe(201);
  await expect(page).toHaveURL("/");

  const hold = await page.request.post("/api/reservations", {
    data: { showtimeId: "e2e-showtime", seatIds: ["A01"] },
  });
  expect(hold.status(), await hold.text()).toBe(201);
  const holdBody = (await hold.json()) as {
    reservation: { id: string };
  };
  const purchase = await page.request.post("/api/reservations/confirm", {
    data: { reservationId: holdBody.reservation.id },
  });
  expect(purchase.status(), await purchase.text()).toBe(200);

  await page.goto("/tickets");
  await expect(page).toHaveURL("/tickets");
  await expect(
    page.getByRole("heading", { name: "Mis entradas" }),
  ).toBeVisible();
  await expect(page.getByText("ENTRADA CONFIRMADA")).toBeVisible();
  await expect(
    page.getByRole("img", { name: /Código QR para la entrada/ }),
  ).toBeVisible();
});
