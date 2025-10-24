import { test, expect } from "@playwright/test";

test("escape room clears stages and saves", async ({ page }) => {
  await page.goto("http://localhost:3000/escape-room");

  // Stage 1: format
  await page.getByRole("textbox", { name: "Stage input" })
    .fill("function add(a, b) {\n  return a + b;\n}");
  await page.getByRole("button", { name: "Check" }).click();

  // Debug stage
  await page.getByRole("button", { name: /Debug/i }).click();
  await page.getByRole("button", { name: "Click bug" }).click();
  await page.getByRole("button", { name: "Check" }).click();

  // Numbers stage
  await page.getByRole("button", { name: /Generate 0…1000/i }).click();
  await page.getByRole("textbox", { name: "Stage input" })
    .fill("for (let i=0;i<=1000;i++) { /* output i */ }");
  await page.getByRole("button", { name: "Check" }).click();

  // Save
  await page.getByRole("button", { name: "Save Progress" }).click();
  await expect(page.locator("text=Saved record #")).toBeVisible();
});
