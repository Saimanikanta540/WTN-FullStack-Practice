import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import fs from "node:fs";

const pageOf = (items) => ({
  items,
  page: 0,
  totalPages: 1,
  totalElements: items.length,
  size: 10,
});
const listing = {
  id: 1,
  version: 0,
  title: "Riverside apartment",
  description: "A bright apartment near the river.",
  price: "4500000",
  areaSqFt: 950,
  city: "Vijayawada",
  locality: "Benz Circle",
  address: "Example Road",
  propertyType: "APARTMENT",
  purpose: "SALE",
  bhk: 2,
  images: [],
  status: "AVAILABLE",
};
const path = "../screenshots/frontend/";
async function shot(page, name) {
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  if (process.env.CAPTURE) {
    fs.mkdirSync(path, { recursive: true });
    await page.screenshot({
      path: path + name + ".png",
      fullPage: true,
      animations: "disabled",
    });
  }
}
async function mock(page) {
  const requests = [],
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  let p = { ...listing },
    enquiries = [],
    visits = [],
    read = false,
    role = "CUSTOMER",
    token;
  await page.route("http://localhost:8540/api/v1/**", async (route) => {
    const req = route.request(),
      url = new URL(req.url()),
      u = url.pathname.slice(7),
      method = req.method(),
      headers = req.headers();
    const body =
      headers["content-type"]?.includes("json") && req.postData()
        ? req.postDataJSON()
        : {};
    if (!u.startsWith("/auth/"))
      requests.push({ u, method, body, params: url.searchParams });
    const send = (json, status = 200) => route.fulfill({ json, status });
    if (u === "/auth/register") {
      role = body.role;
      return send({ role }, 201);
    }
    if (u === "/auth/login") {
      role = body.email.split("@")[0].toUpperCase();
      token = randomUUID();
      return send({
        accessToken: token,
        expiresIn: 600,
        account: { role, id: 1 },
      });
    }
    if (token && headers.authorization !== "Bearer " + token)
      errors.push("Missing authorization");
    if (u === "/search/properties")
      return send(
        pageOf(
          p.status === "AVAILABLE"
            ? [{ ...p, coverImageUrl: p.images[0]?.url }]
            : [],
        ),
      );
    if (u === "/notifications/unread-count")
      return send({ count: read ? 0 : 1 });
    if (u === "/notifications")
      return send(
        pageOf([
          {
            id: 1,
            title: "Visit confirmed",
            message: "Visit confirmed for property #1",
            occurredAt: new Date().toISOString(),
            readAt: read ? "now" : null,
          },
        ]),
      );
    if (u === "/notifications/1/read") {
      read = true;
      return send({});
    }
    if (u === "/properties/mine" || u === "/admin/properties")
      return send(pageOf([p]));
    if (u === "/properties") {
      p = {
        ...body,
        id: 1,
        version: 0,
        images: [],
        status: "PENDING_APPROVAL",
      };
      return send(p, 201);
    }
    if (u === "/properties/1" && method === "GET") return send(p);
    if (u === "/properties/1/images/1")
      return route.fulfill({
        path: "../backend/property-service/src/test/resources/fixtures/sample.png",
        contentType: "image/png",
      });
    if (
      [
        "/properties/1/images",
        "/properties/1",
        "/properties/1/deal",
        "/admin/properties/1/moderation",
      ].includes(u)
    ) {
      if (headers["if-match"] !== String(p.version)) return send({}, 412);
      p.version++;
      if (u.endsWith("images")) {
        if (!req.postDataBuffer().includes('name="files"'))
          errors.push("Incorrect upload");
        p.images = [
          { id: 1, url: "/api/v1/properties/1/images/1", position: 1 },
        ];
        return send(p.images, 201);
      }
      if (u.endsWith("moderation"))
        p.status = body.decision === "APPROVE" ? "AVAILABLE" : "REJECTED";
      else if (u.endsWith("deal")) p.status = body.status;
      else Object.assign(p, body);
      return send(p);
    }
    if (u === "/admin/accounts/stats")
      return send({ customers: 1, agents: 1, disabled: 0 });
    if (u === "/admin/properties/stats")
      return send({ total: 1, byStatus: { [p.status]: 1 } });
    if (u === "/admin/accounts")
      return send(
        pageOf([
          {
            id: 1,
            role: "CUSTOMER",
            email: "customer@example.test",
            enabled: true,
          },
        ]),
      );
    if (u === "/admin/accounts/1") return send(body);
    if (u === "/profiles/me" || u === "/admin/profiles/1")
      return send({
        displayName: "Demo",
        phone: "9000000000",
        city: "Vijayawada",
        version: 3,
      });
    if (u === "/enquiries") {
      if (method === "GET") return send(pageOf(enquiries));
      enquiries = [
        { ...body, id: 1, createdAt: new Date().toISOString(), status: "OPEN" },
      ];
      return send(enquiries[0], 201);
    }
    if (u === "/enquiries/1/response") {
      Object.assign(enquiries[0], body, { status: "RESPONDED" });
      return send(enquiries[0]);
    }
    if (u === "/visits") {
      if (method === "GET") return send(pageOf(visits));
      visits = [{ ...body, id: 1, status: "REQUESTED" }];
      return send(visits[0], 201);
    }
    if (u === "/visits/1/status") {
      Object.assign(visits[0], body);
      return send(visits[0]);
    }
    errors.push(u);
    return send({}, 404);
  });
  return { requests, errors };
}
for (const width of [360, 390, 768, 1024, 1280, 1440])
  test("marketplace " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const { requests, errors } = await mock(page);
    await page.goto("/");
    await expect(page.getByText(listing.title)).toBeVisible();
    await shot(page, "home-" + width);
    await page.getByLabel("City").fill("Vijayawada");
    await page.getByLabel("Property type").selectOption("APARTMENT");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.getByText(listing.title)).toBeVisible();
    if (width < 921)
      await page.getByRole("button", { name: "Filters", exact: true }).click();
    await page.getByLabel("BHK").filter({ visible: true }).fill("2");
    await page.getByText("Apply filters").filter({ visible: true }).click();
    await expect(page.getByText(listing.title)).toBeVisible();
    await expect.poll(() => requests.at(-1).params.get("bhk")).toBe("2");
    await shot(page, "search-" + width);
    await page.getByText(listing.title).click();
    await page.getByText("Send enquiry").click();
    await expect(page.getByText("Welcome back")).toBeVisible();
    await shot(page, "login-" + width);
    expect(errors).toEqual([]);
  });
for (const width of [390, 1280])
  test("role workflow " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const { requests, errors } = await mock(page);
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    const link = (name) =>
      page.getByRole("link", { name, exact: true }).first().click();
    const fill = (name, value) =>
      page.getByLabel(name, { exact: true }).fill(value);
    async function sign(role, register = false) {
      await page.goto(register ? "/register" : "/login");
      if (register) {
        await page.getByLabel("I am a").selectOption(role.toUpperCase());
        await fill("Full name", "Demo");
        await fill("Phone", "9000000000");
        await fill("Email", role + "@example.test");
        await fill("Password", randomUUID());
        await click("Create account");
      }
      await expect(page.getByText("Welcome back")).toBeVisible();
      await fill("Email", role + "@example.test");
      await fill("Password", randomUUID());
      await click("Sign in");
      await expect(
        page.getByRole("heading", { name: /overview/ }),
      ).toBeVisible();
    }
    await sign("agent", true);
    await link("My listings");
    await link("Add property");
    for (const [key, k] of Object.entries({
      Title: "title",
      Description: "description",
      "Price (₹, monthly for rent)": "price",
      "Area (sq ft)": "areaSqFt",
      City: "city",
      Locality: "locality",
      Address: "address",
      BHK: "bhk",
    }))
      await fill(key, String(listing[k]));
    await shot(page, "editor-" + width);
    await click("Create property");
    await page
      .getByLabel("Select photos")
      .setInputFiles(
        "../backend/property-service/src/test/resources/fixtures/sample.png",
      );
    await click("Upload photos");
    await expect(page.getByText("Delete", { exact: true })).toBeVisible();
    await expect(page.getByAltText("Image 1")).toBeVisible();
    await click("Save & resubmit");
    await expect(page.getByText("Submitted for moderation")).toBeVisible();
    await sign("admin");
    await expect(page.getByText("Pending approval")).toBeVisible();
    await shot(page, "admin-" + width);
    await page.locator("aside").getByText("Moderation").click();
    await click("Review");
    await click("Reject");
    await expect(page.getByLabel("Reason")).toHaveAttribute("required", "");
    await click("Back");
    await click("Approve");
    await click("Confirm approve");
    await expect(page.locator(".badge.AVAILABLE")).toBeVisible();
    await link("Accounts");
    await click("Manage");
    await click("Confirm disable");
    await expect(page.getByText("Account updated")).toBeVisible();
    await sign("customer", true);
    await link("Find properties");
    await page.getByText(listing.title).click();
    await expect(page.getByAltText(listing.title)).toBeVisible();
    await click("Send enquiry");
    await fill("Message", "Does it include parking?");
    await click("Send message");
    await expect(page.getByText("Does it include parking?")).toBeVisible();
    await sign("agent");
    await link("Enquiries");
    await click("Respond");
    await fill("Response", "One space included.");
    await click("Send response");
    await expect(page.getByText(/One space included/)).toBeVisible();
    await sign("customer");
    await link("Find properties");
    await page.getByText(listing.title).click();
    await click("Schedule a visit");
    await page.locator("input[type=datetime-local]").fill("2035-12-30T10:30");
    await click("Request visit");
    await expect(page.locator(".badge.REQUESTED")).toBeVisible();
    expect(
      requests.find((r) => r.u === "/visits" && r.method === "POST").body
        .startsAt,
    ).toBe("2035-12-30T10:30:00+05:30");
    await sign("agent");
    await link("Site visits");
    await click("Confirm");
    await click("Confirm change");
    await expect(page.locator(".badge.CONFIRMED")).toBeVisible();
    await sign("customer");
    await expect(page.getByText(/One space included/)).toHaveCount(0);
    await expect(page.locator(".badge.CONFIRMED")).toBeVisible();
    await shot(page, "customer-" + width);
    await link("Notifications");
    await click("Mark as read");
    await expect(page.locator(".badge.READ")).toBeVisible();
    await link("Site visits");
    await expect(page.locator(".badge.CONFIRMED")).toBeVisible();
    await link("My profile");
    await fill("City", "Hyderabad");
    await click("Save profile");
    await expect(page.getByText("Profile saved")).toBeVisible();
    expect(
      requests.find((r) => r.method === "PUT" && r.u === "/profiles/me").body,
    ).toMatchObject({ version: 3, city: "Hyderabad" });
    await sign("agent");
    await link("My listings");
    await click("Manage");
    await click("Mark sold");
    await click("Confirm sold");
    await expect(page.locator(".badge.SOLD")).toBeVisible();
    expect(errors).toEqual([]);
  });

test("anonymous enquiry redirects through login back to the original listing", async ({
  page,
}) => {
  await mock(page);
  await page.goto("/properties/1");
  await page.getByText("Send enquiry").click();
  await page.getByLabel("Email").fill("customer@example.test");
  await page.getByLabel("Password", { exact: true }).fill(randomUUID());
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
