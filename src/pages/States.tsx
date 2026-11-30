import type { ReactNode } from "react";
import { Card } from "@acko/card";
import { Typography } from "@acko/typography";
import { Link } from "../components/Link";
import { DOCUMENTS_PATH, STEPS } from "../data/booking";

/*
 * Reviewer index: one link per screen so any state can be opened directly.
 * Temporary, like the style guide.
 */

interface Row {
  path: string;
  title: string;
  summary: string;
}

const DOCUMENTS_ROW: Row = {
  path: DOCUMENTS_PATH,
  title: "Upload documents",
  summary: "Aadhaar and PAN rows, the quick check, the privacy line.",
};

// Documents upload sits between "Booked" and "Documents received".
const ROWS: Row[] = [
  ...STEPS.slice(0, 1).map((s) => ({
    path: s.path,
    title: s.title,
    summary: s.summary,
  })),
  DOCUMENTS_ROW,
  ...STEPS.slice(1).map((s) => ({
    path: s.path,
    title: s.title,
    summary: s.summary,
  })),
];

const EXTRA: Row[] = [
  {
    path: "/buy-car/finance?choice=us",
    title: "Choose how to pay: finance through us",
    summary: "The finance page with the customer's reply shown.",
  },
  {
    path: "/buy-car/finance/bank",
    title: "Finance with ACKO Drive: pick a lender",
    summary: "Otto lists the lenders who are ready, with rates and terms.",
  },
  {
    path: "/buy-car/finance/apply?bank=hdfc",
    title: "Finance with ACKO Drive: start the application",
    summary:
      "The chosen lender and the documents it needs, then Start my loan application.",
  },
  {
    path: "/buy-car/finance/loan/details?bank=hdfc",
    title: "Loan application: your details",
    summary: "Step 1 of 4, prefilled from KYC.",
  },
  {
    path: "/buy-car/finance/loan/amount?bank=hdfc",
    title: "Loan application: your loan",
    summary: "Step 2 of 4, amount, months to repay and the estimated payment.",
  },
  {
    path: "/buy-car/finance/loan/documents?bank=hdfc",
    title: "Loan application: documents",
    summary: "Step 3 of 4, everything already added.",
  },
  {
    path: "/buy-car/finance/loan/documents?bank=hdfc&issue=1",
    title: "Loan application: a document is missing",
    summary:
      "The red Act now state: Form 16 is missing and Continue stays off until it is added.",
  },
  {
    path: "/buy-car/finance/loan/review?bank=hdfc",
    title: "Loan application: review",
    summary: "Step 4 of 4, a summary and the consent tick before submitting.",
  },
  {
    path: "/buy-car/finance/loan/submitted?bank=hdfc",
    title: "Loan application: submitted",
    summary: "Otto confirms it was sent, with what happens next.",
  },
  {
    path: "/buy-car/pay/full",
    title: "Pay in full: what you're paying",
    summary:
      "The amount to the dealer, the price breakdown and Watch for the dealer's call.",
  },
  {
    path: "/buy-car/pay/verifying",
    title: "Pay in full: checking with the dealer",
    summary:
      "After I've transferred the amount. Waiting for the dealer to confirm.",
  },
  {
    path: "/buy-car/pay/confirmed",
    title: "Pay in full: payment confirmed",
    summary: "The dealer has confirmed receipt. Insurance is still ahead.",
  },
  {
    path: "/buy-car/pay/insurance",
    title: "Pay in full: insurance quote",
    summary:
      "The ACKO Drive Shield quote and cover, the last step before delivery.",
  },
  {
    path: "/buy-car/insurance/addons",
    title: "Insurance: optional add-ons",
    summary: "Eight optional covers with Add, and the total premium updating.",
  },
  {
    path: "/buy-car/insurance/tenure",
    title: "Insurance: choose your tenure",
    summary: "Extended 3-year cover against standard 1-year, with the saving.",
  },
  {
    path: "/buy-car/insurance/pay",
    title: "Insurance: checkout (demo)",
    summary: "A demo checkout with payment method tabs. No payment is taken.",
  },
  {
    path: "/buy-car/insurance/covered",
    title: "Insurance: you're covered",
    summary: "The active policy: insured value, cover list, policy number.",
  },
  {
    path: "/buy-car/insurance/rto",
    title: "Insurance: file at the RTO",
    summary:
      "Registration paperwork submitted, with engine and chassis numbers.",
  },
  {
    path: "/buy-car/insurance/schedule",
    title: "Insurance: pick a handover slot",
    summary: "Number plate, dealer, a day and a time window.",
  },
  {
    path: "/buy-car/insurance/scheduled",
    title: "Insurance: slot locked",
    summary: "Confirmation of the chosen day, window and place.",
  },
  {
    path: "/buy-car/finance?choice=full",
    title: "Choose how to pay: pay in full",
    summary: "The finance page with the pay-in-full reply shown.",
  },
  {
    path: "/buy-car/finance?choice=bank",
    title: "Choose how to pay: own bank",
    summary: "The finance page with the own-bank reply shown.",
  },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-12 px-16 pt-32">
      <Typography textStyle="heading-md" as="h2">
        {title}
      </Typography>
      <div className="flex flex-col gap-8">{children}</div>
    </section>
  );
}

function Item({ row, n }: { row: Row; n?: number }) {
  return (
    <Link to={row.path} className="block rounded-5xl">
      <Card variant="secondary" className="flex items-start gap-12 p-16">
        {n !== undefined && (
          <span className="grid size-24 shrink-0 place-items-center rounded-full bg-brand-surface-subtle">
            <Typography textStyle="label-sm-semibold" color="brand">
              {n}
            </Typography>
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-4">
          <Typography textStyle="body-md-semibold">{row.title}</Typography>
          <Typography textStyle="body-md-regular" color="secondary">
            {row.summary}
          </Typography>
          <Typography
            textStyle="helper-sm-medium"
            color="brand"
            className="break-all"
          >
            {row.path}
          </Typography>
        </div>
      </Card>
    </Link>
  );
}

export default function States() {
  return (
    <div className="min-h-svh bg-surface-page-secondary">
      <main className="mx-auto min-h-svh w-full max-w-480 bg-surface-page-primary pb-64">
        <header className="flex flex-col gap-8 px-16 pt-[max(24px,env(safe-area-inset-top))]">
          <Link to="/chat" className="inline-flex min-h-44 items-center">
            <Typography textStyle="label-md-medium" color="brand">
              Back to home
            </Typography>
          </Link>
          <Typography textStyle="heading-xl" as="h1">
            All screens
          </Typography>
          <Typography textStyle="body-md-regular" color="secondary">
            Every screen of the car purchase has its own address. This page is
            for reviewers.
          </Typography>
        </header>

        <Section title="Buy a car">
          {ROWS.map((row, i) => (
            <Item key={row.path} row={row} n={i + 1} />
          ))}
        </Section>

        <Section title="Variations">
          {EXTRA.map((row) => (
            <Item key={row.path} row={row} />
          ))}
        </Section>

        <Section title="Other">
          <Item
            row={{
              path: "/onboarding",
              title: "Onboarding",
              summary:
                "Brand beat, the pills gather into Otto, Hi I'm Otto, what he does, then four story cards. The new storyboard.",
            }}
          />
          <Item
            row={{
              path: "/onboarding-new",
              title: "Onboarding (new)",
              summary:
                "The same start, then the four things Otto takes care of arrive as a swipeable row of cards inside the chat. Let's start opens the first-time home.",
            }}
          />
          <Item
            row={{
              path: "/story",
              title: "Story",
              summary:
                "The opening animation, then four full-screen stories, with Learn more.",
            }}
          />
          <Item
            row={{
              path: "/chat-new",
              title: "Chat, first time",
              summary:
                "A new user's home: Otto introduces itself, then a grid of every action.",
            }}
          />
          <Item
            row={{
              path: "/chat-1",
              title: "Chat 1",
              summary: "The earlier chat with the 2x2 browse grid.",
            }}
          />
          <Item
            row={{
              path: "/chat",
              title: "Chat",
              summary:
                "Otto welcomes you with task pills, the ongoing booking and a View all services pill. The menu button opens the sheet.",
            }}
          />
          <Item
            row={{
              path: "/home",
              title: "Home tab",
              summary: "Booking in progress, car documents, and what we do.",
            }}
          />
          <Item
            row={{
              path: "/style-guide",
              title: "Style guide",
              summary: "The temporary sage style guide.",
            }}
          />
        </Section>
      </main>
    </div>
  );
}
