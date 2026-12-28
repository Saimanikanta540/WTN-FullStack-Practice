import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  render,
  screen,
  cleanup,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../src/App";
import { api } from "../src/core";
import { checkFiles } from "../src/listings";
import { visitActions } from "../src/portal";

function mount(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(api, "get").mockResolvedValue({
    data: { items: [], totalElements: 0, page: 0, totalPages: 0 },
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
function credentials() {
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "tester@example.test" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: crypto.randomUUID() },
  });
}
it("redirects anonymous users and prevents customer access to moderation", async () => {
  vi.spyOn(api, "post").mockResolvedValue({
    data: {
      account: { role: "CUSTOMER", id: 2 },
      accessToken: crypto.randomUUID(),
      expiresIn: 600,
    },
  });
  mount("/portal/moderation");
  credentials();
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
  expect(await screen.findByText(/Access denied/)).toBeTruthy();
  expect(localStorage.length + sessionStorage.length).toBe(0);
  expect(api.get.mock.calls.some(([url]) => url.startsWith("/admin"))).toBe(
    false,
  );
});
it("handles pending registration without exposing administrator role", async () => {
  vi.spyOn(api, "post").mockResolvedValue({ status: 202 });
  mount("/register");
  expect(screen.queryByRole("option", { name: /admin/i })).toBeNull();
  credentials();
  fireEvent.change(screen.getByLabelText("Full name"), {
    target: { value: "Test User" },
  });
  fireEvent.change(screen.getByLabelText("Phone"), {
    target: { value: "9000000000" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
  expect(await screen.findByText(/Profile pending/)).toBeTruthy();
  expect(await screen.findByText("Welcome back")).toBeTruthy();
});
it("filters for rent by city and property type", async () => {
  mount("/");
  fireEvent.click(screen.getByText("Rent"));
  fireEvent.change(screen.getByLabelText("City"), {
    target: { value: "Vijayawada" },
  });
  fireEvent.change(screen.getByLabelText("Property type"), {
    target: { value: "APARTMENT" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  await waitFor(() =>
    expect(api.get.mock.calls.at(-1)[0]).toContain(
      "city=Vijayawada&propertyType=APARTMENT&purpose=RENT",
    ),
  );
});
it("blocks inverted price ranges", async () => {
  mount("/search");
  fireEvent.change(screen.getByLabelText("Min ₹"), {
    target: { value: "100" },
  });
  fireEvent.change(screen.getByLabelText("Max ₹"), { target: { value: "50" } });
  fireEvent.click(screen.getByText("Apply filters"));
  expect(await screen.findByText(/exceeds maximum/)).toBeTruthy();
});
it("validates aggregate image count, formats and byte limits", () => {
  const f = { size: 5242880, type: "image/webp" };
  expect(() => checkFiles([f], 4)).not.toThrow();
  expect(() => checkFiles([f], 5)).toThrow();
  expect(() => checkFiles([{ ...f, size: f.size + 1 }], 0)).toThrow();
  expect(() => checkFiles([{ ...f, type: "image/svg+xml" }], 0)).toThrow();
});
it("restricts cancellation and completion at IST slot boundaries", () => {
  const row = { startsAt: "2030-10-10T12:30:00+05:30", status: "CONFIRMED" },
    t = Date.parse(row.startsAt);
  expect(visitActions(row, false, t - 1)).toEqual(["CANCELLED"]);
  expect(visitActions(row, false, t)).toEqual([]);
  expect(visitActions(row, true, t + 1799999)).toEqual([]);
  expect(visitActions(row, true, t + 1800000)).toEqual(["COMPLETED"]);
});

it("returns to a protected action after sign in and clears the token on expiry", async () => {
  vi.spyOn(api, "post").mockResolvedValue({
    data: {
      account: { role: "CUSTOMER", id: 5 },
      accessToken: crypto.randomUUID(),
      expiresIn: 0.5,
    },
  });
  mount("/portal/profile");
  credentials();
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
  expect(await screen.findByText("Save profile")).toBeTruthy();
  expect(await screen.findByText(/Session expired/)).toBeTruthy();
  expect(api.defaults.headers.common.Authorization).toBeUndefined();
});
it("shows an unavailable service and allows a retry", async () => {
  api.get.mockRejectedValueOnce({
    isAxiosError: true,
    response: { status: 503 },
  });
  mount("/search");
  fireEvent.click(await screen.findByText("Try again"));
  expect(await screen.findByText("No results here yet.")).toBeTruthy();
});
