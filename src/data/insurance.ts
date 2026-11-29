import { INSURANCE_BASE } from "./booking";
import { FULL_BASE } from "./fullPayment";

/*
 * Car insurance after the quote: optional add-ons, a tenure, a checkout, then "you're covered", the RTO and a
 * handover slot. Prototype only: the cover, prices and policy number are placeholders, the checkout takes no
 * payment, and the RTO and slot confirmations are demo steps. A real build would call the insurer and the RTO service.
 */

export const INS_BASE = FULL_BASE.replace(/pay$/, "insurance");

export const INS_STEPS = [
  "addons",
  "tenure",
  "pay",
  "covered",
  "rto",
  "schedule",
  "scheduled",
] as const;
export type InsStep = (typeof INS_STEPS)[number];
export const insPath = (s: InsStep) => `${INS_BASE}/${s}`;
export const isInsStep = (v: string): v is InsStep =>
  (INS_STEPS as readonly string[]).includes(v);

export const ADDONS = [
  {
    id: "engine",
    headline: "Save yourself from costly engine repairs",
    body: "Covers engine and gearbox damage caused by non-accidental events like floods, heavy rains and oil leaks.",
    name: "Engine Protect",
  },
  {
    id: "ncb",
    headline: "Protect your No Claim Bonus",
    body: "Make a claim without losing your No Claim Bonus (NCB). Valid only for 1 claim.",
    name: "NCB Protection",
  },
  {
    id: "rti",
    headline: "Ensure full coverage for total loss",
    body: "Get the complete invoice value of your car or the current on-road price, whichever is lower, if your car is stolen or damaged beyond repair.",
    name: "Return to Invoice Cover",
  },
  {
    id: "consumables",
    headline: "Save on repair extras",
    body: "Covers the cost of consumables like nuts, bolts, brake oil and engine oil that get replaced during repair. These are not covered by your base plan.",
    name: "Consumables Cover",
  },
  {
    id: "electrical",
    headline: "Protect your car accessories",
    body: "Covers theft or damage of items like the music system, speakers and other electrical car accessories.",
    name: "Electrical Accessories Cover",
  },
  {
    id: "nonelectrical",
    headline: "Secure non-electrical items",
    body: "Covers theft or damage of items like alloy wheels, seat covers and other non-electrical accessories.",
    name: "Non-electrical Accessories Cover",
  },
  {
    id: "passenger",
    headline: "For your loved ones",
    body: "Pays up to ₹2 lakh per passenger if they are permanently disabled or die in an accident.",
    name: "Passenger Protection",
  },
  {
    id: "driver",
    headline: "For your driver",
    body: "Pays up to your legal obligation amount if your paid driver is permanently disabled or dies in an accident.",
    name: "Paid Driver Protection",
  },
] as const;
export const ADDON_PRICE = 399;

export type Tenure = "three" | "one";
export const TENURES: Record<
  Tenure,
  {
    title: string;
    years: number;
    price: number;
    wasPrice?: number;
    note: string;
    zeroDep: string;
    thirdParty: string;
  }
> = {
  three: {
    title: "Extended cover",
    years: 3,
    price: 40000,
    wasPrice: 64865,
    note: "I'd lock you in for 3 years: today's rate, no renewal at year one, and nothing creeping up on you.",
    zeroDep: "3 years",
    thirdParty: "3 years",
  },
  one: {
    title: "Standard cover",
    years: 1,
    price: INSURANCE_BASE,
    note: "You'll need to renew after the first year, and premiums typically go up each renewal.",
    zeroDep: "1 year",
    thirdParty: "3 years",
  },
};

/** Sample handover days and windows. */
export const DAYS = [
  { id: "d8", short: "Tue", date: "8" },
  { id: "d9", short: "Wed", date: "9" },
  { id: "d10", short: "Thu", date: "10" },
  { id: "d11", short: "Fri", date: "11" },
] as const;
export const WINDOWS = [
  { id: "morning", name: "Morning", time: "9:00 AM – 12:00 PM" },
  { id: "afternoon", name: "Afternoon", time: "12:00 PM – 4:00 PM" },
  { id: "evening", name: "Evening", time: "4:00 PM – 8:00 PM" },
] as const;

export const PLATE_NUMBER = "KA 05 MJ 4821";
export const DEALER_AREA = "Whitefield · Bengaluru";
export const POLICY_NUMBER = "ADRV-2026-0841927";
