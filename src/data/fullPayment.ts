import {
  BALANCE,
  BOOKING_AMOUNT,
  CAR_PRICE,
  FINANCE_BANK_PATH,
  INSURANCE_BASE,
} from "./booking";

/*
 * Paying in full: the customer transfers the car amount straight to the dealer, and the insurance is paid
 * separately, just before registration. Prototype only: the dealer, the amounts and the cover are placeholders,
 * "I've transferred the amount" is the customer's word, and the dealer's confirmation is a demo button.
 * A real build would match the transfer to the dealer's receipt before showing "Payment confirmed".
 */

export const FULL_BASE = FINANCE_BANK_PATH.replace(/finance\/bank$/, "pay");

export const FULL_STEPS = [
  "full",
  "verifying",
  "confirmed",
  "insurance",
] as const;
export type FullStep = (typeof FULL_STEPS)[number];
export const fullPath = (s: FullStep) => `${FULL_BASE}/${s}`;
export const isFullStep = (v: string): v is FullStep =>
  (FULL_STEPS as readonly string[]).includes(v);

export const DEALER = "Advaith Hyundai";
/** An estimate from the base cover: the final amount depends on the tenure and add-ons the customer picks. */
export const INSURANCE_PREMIUM = INSURANCE_BASE;
/** What goes to the dealer: the balance after the booking amount, less the insurance, which is paid on its own. */
export const CAR_AMOUNT = BALANCE - INSURANCE_PREMIUM;
export const INSURED_VALUE = 954900;

export const PRICE_ROWS = [
  { label: "Locked on-road price", value: CAR_PRICE, sign: "" },
  { label: "Booking amount paid", value: BOOKING_AMOUNT, sign: "− " },
  {
    label: "Insurance amount to be paid",
    value: INSURANCE_PREMIUM,
    sign: "− ",
  },
] as const;

export const COVER = [
  {
    title: "Zero depreciation own damage",
    line: "Replaced parts paid at 100%, no depreciation cut",
  },
  {
    title: "Third-party cover",
    line: "Damage to others or their property, covered",
  },
  {
    title: "Extra car protection",
    line: "24×7 breakdown, key replacement, outstation accommodation",
  },
  {
    title: "₹15 lakh personal accident cover",
    line: "Paid to you or your nominee in case of disability or death",
  },
] as const;
