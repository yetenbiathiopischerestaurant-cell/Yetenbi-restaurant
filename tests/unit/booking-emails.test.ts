import { beforeEach, expect, it, vi } from "vitest";

const sendEmail = vi.hoisted(() => vi.fn(async (email: { to: string }) => Boolean(email.to)));
const background = vi.hoisted(() => [] as Promise<unknown>[]);
const reservation = vi.hoisted(() => ({
  id: 1,
  reference: "YT-TEST",
  date: "2027-01-15",
  time: "19:00",
  guests: 2,
  name: "Test Gast",
  email: "guest@example.com",
  phone: "+49 931 000000",
  note: "",
  locale: "de" as const,
  status: "pending" as const,
  staffNote: "",
  source: "website" as const,
  createdAt: "",
  preorder: [],
}));

vi.mock("next/server", () => ({ after: (task: () => Promise<unknown>) => background.push(task()) }));
vi.mock("@/lib/booking", () => ({ validateBooking: () => ({}) }));
vi.mock("@/lib/server/db", () => ({ hasDatabase: () => true }));
vi.mock("@/lib/server/site-sections", () => ({ getSiteSections: async () => ({ menu: true, reservations: true }) }));
vi.mock("@/lib/server/auth", () => ({
  getCurrentUser: async () => ({ id: 1, email: reservation.email, emailVerified: true }),
}));
vi.mock("@/lib/server/closures", () => ({ upcomingClosures: async () => [] }));
vi.mock("@/lib/server/business", () => ({ getBusiness: async () => ({ hours: [] }) }));
vi.mock("@/lib/server/menu", () => ({ getMenu: async () => [] }));
vi.mock("@/lib/server/rate-limit", () => ({
  RATE: {},
  isLimited: async () => false,
  recordHit: async () => {},
  visitorKey: async () => "test",
}));
vi.mock("@/lib/server/reservations", () => ({
  createReservation: async () => reservation,
  recentCount: async () => ({ open: 0, day: 0 }),
}));
vi.mock("@/lib/server/cancel-token", () => ({ cancelUrl: () => "https://example.com/stornieren" }));
vi.mock("@/lib/server/email/send", () => ({
  isMailerConfigured: () => true,
  restaurantInbox: () => "restaurant@example.com",
  sendEmail,
}));

import { POST } from "@/app/api/book/route";
import { sendGuestEmail } from "@/lib/server/email/reservation-emails";

beforeEach(() => {
  sendEmail.mockClear();
});

it("a new request emails only the restaurant, not the guest", async () => {
  const response = await POST(new Request("https://example.com/api/book", { method: "POST", body: "{}" }));
  await Promise.all(background);
  expect(response.status).toBe(201);
  expect(sendEmail.mock.calls.map(([email]) => email.to)).toEqual(["restaurant@example.com"]);
});

it.each(["confirmed", "declined"] as const)("the guest gets one email when the request is %s", async (status) => {
  await sendGuestEmail(status, reservation);
  expect(sendEmail.mock.calls.map(([email]) => email.to)).toEqual([reservation.email]);
});
