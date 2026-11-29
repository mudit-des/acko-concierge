import { BALANCE, FINANCE_APPLY_PATH, emi } from "./booking";

export { emi };

/*
 * The loan application after "Start my loan application".
 * Prototype: every value is prefilled demo data for a made-up customer, and nothing is sent to a lender.
 * A real build would fill these from the customer's profile and KYC, and submit through the lender integration.
 */

export const LOAN_BASE = FINANCE_APPLY_PATH.replace(/apply$/, "loan");

export const LOAN_STEPS = [
  { id: "details", title: "Your details" },
  { id: "amount", title: "Your loan" },
  { id: "documents", title: "Documents" },
  { id: "review", title: "Review" },
] as const;
export type LoanStepId = (typeof LOAN_STEPS)[number]["id"] | "submitted";
export const loanPath = (id: LoanStepId, bank?: string) =>
  `${LOAN_BASE}/${id}${bank ? `?bank=${bank}` : ""}`;
export const isLoanStep = (v: string): v is LoanStepId =>
  v === "submitted" || LOAN_STEPS.some((s) => s.id === v);

export const APPLICANT = {
  name: "Aarav Mehta",
  dob: "14 Mar 1992",
  pan: "ABCPM1234K",
  mobile: "9876543210",
  email: "aarav.mehta@example.com",
  employment: "Salaried",
  employer: "Northwind Technologies",
  income: "125000",
};

/** Months to repay, and the one preselected. */
export const TENURES = [48, 60, 72, 84] as const;
export const DEFAULT_TENURE = 84;
export const LOAN_AMOUNT = BALANCE;

/** Documents already on file, shown as added. Names are placeholders. */
export const LOAN_DOCS_ON_FILE = [
  { title: "Aadhaar + PAN", file: "From your KYC", icon: "id" },
  { title: "3 months' salary slips", file: "salary-slips.pdf", icon: "money" },
  {
    title: "6 months' bank statement",
    file: "bank-statement.pdf",
    icon: "bank",
  },
  { title: "Form 16 · last 2 years", file: "form-16.pdf", icon: "doc" },
  { title: "Current address proof", file: "From your Aadhaar", icon: "home" },
  { title: "Passport-size photo", file: "photo.jpg", icon: "photo" },
] as const;
