import { useState } from "react";
import { Button } from "@acko/button";
import { Tick } from "@acko/icons";
import { TextInput } from "@acko/text-input";
import { Typography } from "@acko/typography";
import { Bubble } from "../components/Bubble";
import { Icon } from "../components/Icon";
import { BANKS, STEPS, inr } from "../data/booking";
import {
  APPLICANT,
  DEFAULT_TENURE,
  LOAN_AMOUNT,
  LOAN_DOCS_ON_FILE,
  LOAN_STEPS,
  TENURES,
  emi,
  loanPath,
  type LoanStepId,
} from "../data/loan";
import { navigate } from "../router";
import { BankLogo, DOC_ICON, Shell } from "./Finance";

/*
 * The loan application, one URL per step. Everything is prefilled so the prototype can be tapped through.
 * Prototype only: the values are demo data and "Submit application" sends nothing to a lender.
 */

// What the customer has edited so far, kept while they move between steps.
let draft = { ...APPLICANT };
let tenure: number = DEFAULT_TENURE;

const AFTER_FINANCE = STEPS[STEPS.findIndex((s) => s.id === "finance") + 1];

const card =
  "flex flex-col rounded-3xl border border-border-default-soft bg-surface-card-default p-16";

function StepLabel({ step }: { step: LoanStepId }) {
  const i = LOAN_STEPS.findIndex((s) => s.id === step);
  if (i < 0) return null;
  return (
    <Typography
      textStyle="label-sm-semibold"
      color="secondary"
      className="px-16 pt-16"
    >
      {`Step ${i + 1} of ${LOAN_STEPS.length} · ${LOAN_STEPS[i].title}`}
    </Typography>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-12">
      <Typography textStyle="body-md-regular" color="secondary" as="span">
        {label}
      </Typography>
      <Typography textStyle="body-md-medium" as="span">
        {value}
      </Typography>
    </div>
  );
}

export default function LoanApplication({
  step,
  search,
}: {
  step: LoanStepId;
  search: string;
}) {
  const bank =
    BANKS.find((b) => b.id === new URLSearchParams(search).get("bank")) ??
    BANKS[0];
  const go = (id: LoanStepId) => navigate(loanPath(id, bank.id));
  const [, force] = useState(0);
  const [agreed, setAgreed] = useState(false);
  // ?issue=1 on the documents step shows the "something is wrong" state: Form 16 is missing until it is added.
  const [form16, setForm16] = useState(
    new URLSearchParams(search).get("issue") !== "1",
  );
  const missing = step === "documents" && !form16;
  const rate = parseFloat(bank.rate);
  const monthly = emi(LOAN_AMOUNT, rate, tenure);
  const totalPay = monthly * tenure;

  const set = (k: keyof typeof draft) => (e: { target: { value: string } }) => {
    draft = { ...draft, [k]: e.target.value };
    force((n) => n + 1);
  };

  const status = {
    details: "Your details",
    amount: "Choosing your loan",
    documents: missing ? "Add a document for your loan" : "Checking documents",
    review: "Ready to submit",
    submitted: "Sent to " + bank.short,
  }[step];

  const action = (
    {
      details: ["Looks right, continue", () => go("amount")],
      amount: ["Continue", () => go("documents")],
      documents: ["Continue", () => go("review")],
      review: ["Submit application", () => go("submitted")],
      submitted: [
        "Back to my booking",
        () => navigate(`${AFTER_FINANCE.path}?choice=us`),
      ],
    } as const
  )[step];

  const attention =
    step === "submitted"
      ? undefined
      : missing
        ? {
            tier: "problem" as const,
            cta: "Act now",
            onAct: () =>
              document
                .querySelector('[aria-label="Loan documents"]')
                ?.scrollIntoView({ behavior: "smooth", block: "center" }),
          }
        : {
            tier: "action" as const,
            cta: "Continue",
            onAct: action[1],
          };

  return (
    <Shell
      status={status}
      attention={attention}
      action={
        <Button
          size="md"
          fullWidth
          disabled={(step === "review" && !agreed) || missing}
          onClick={action[1]}
        >
          {action[0]}
        </Button>
      }
    >
      <StepLabel step={step} />

      {step === "details" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-8">
            <Bubble from="concierge" animate>
              I've filled in what I already have from your KYC. Check it, and
              change anything that's off.
            </Bubble>
          </div>
          <div className="flex flex-col gap-16 px-16 pt-16">
            <div className={`${card} gap-16`}>
              <Typography textStyle="label-lg-semibold">About you</Typography>
              <TextInput
                label="Full name"
                inputType="name"
                value={draft.name}
                onChange={set("name")}
              />
              <TextInput
                label="Date of birth"
                value={draft.dob}
                onChange={set("dob")}
              />
              <TextInput
                label="PAN"
                inputType="pan"
                value={draft.pan}
                onChange={set("pan")}
              />
              <TextInput
                label="Mobile number"
                inputType="phone"
                value={draft.mobile}
                onChange={set("mobile")}
              />
              <TextInput
                label="Email"
                inputType="email"
                value={draft.email}
                onChange={set("email")}
              />
            </div>
            <div className={`${card} gap-16`}>
              <Typography textStyle="label-lg-semibold">Your work</Typography>
              <TextInput
                label="Employment"
                value={draft.employment}
                onChange={set("employment")}
              />
              <TextInput
                label="Employer"
                value={draft.employer}
                onChange={set("employer")}
              />
              <TextInput
                label="Monthly take-home"
                inputType="number"
                prefix="₹"
                value={draft.income}
                onChange={set("income")}
              />
            </div>
          </div>
        </>
      )}

      {step === "amount" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-8">
            <Bubble from="concierge" animate>
              {`Here's the loan I'd suggest: the ${inr(LOAN_AMOUNT)} you still owe after your booking amount. I started you at ${DEFAULT_TENURE} months because it keeps the monthly payment lowest. A shorter loan costs less interest overall, so you can change it.`}
            </Bubble>
          </div>
          <div className="flex flex-col gap-16 px-16 pt-16">
            <div className={`${card} gap-16`}>
              <span className="flex items-center gap-12">
                <BankLogo id={bank.id} size={32} />
                <Typography textStyle="label-md-semibold">
                  {bank.name} · {bank.kind.toLowerCase()}
                </Typography>
              </span>
              <span className="flex flex-col">
                <Typography textStyle="helper-sm-regular" color="secondary">
                  Estimated monthly payment
                </Typography>
                <Typography textStyle="heading-xl" as="p">
                  {inr(monthly)}
                </Typography>
              </span>
              <div
                role="radiogroup"
                aria-label="Months to repay"
                className="grid grid-cols-4 gap-8"
              >
                {TENURES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={tenure === m}
                    onClick={() => {
                      tenure = m;
                      force((n) => n + 1);
                    }}
                    className="flex min-h-48 flex-col items-center justify-center rounded-2xl border outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-selection-default"
                    style={{
                      borderColor:
                        tenure === m
                          ? "var(--brandPrimary600)"
                          : "var(--borderDefaultSoft)",
                      backgroundColor:
                        tenure === m
                          ? "var(--brandPrimary50)"
                          : "var(--surfaceCardDefault)",
                    }}
                  >
                    <Typography textStyle="label-md-semibold" as="span">
                      {m}
                    </Typography>
                    <Typography
                      textStyle="helper-sm-regular"
                      color="secondary"
                      as="span"
                    >
                      months
                    </Typography>
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-8 border-t border-border-default-soft pt-16">
                <Row label="Loan amount" value={inr(LOAN_AMOUNT)} />
                <Row label="Interest rate" value={`${bank.rate} a year`} />
                <Row
                  label="Total interest"
                  value={inr(totalPay - LOAN_AMOUNT)}
                />
                <Row label="Total you'll pay" value={inr(totalPay)} />
              </div>
            </div>
            <Typography textStyle="helper-sm-regular" color="secondary">
              These are estimates. {bank.short} confirms the final rate and
              payment once they approve the loan.
            </Typography>
          </div>
        </>
      )}

      {step === "documents" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-8">
            <Bubble from="concierge" animate>
              {missing
                ? "One thing is missing: your Form 16 for the last 2 years. Add it and I'll send everything on."
                : "I've pulled these together from your KYC and what you've shared already. Nothing is missing."}
            </Bubble>
          </div>
          <div className="px-16 pt-16">
            <ul className={`${card} py-4`} aria-label="Loan documents">
              {LOAN_DOCS_ON_FILE.map((d, i) => (
                <li
                  key={d.title}
                  className={`flex items-center gap-12 py-12 ${i > 0 ? "border-t border-dashed border-border-default-soft" : ""}`}
                >
                  <span
                    className="grid size-40 shrink-0 place-items-center rounded-full text-brand-primary500"
                    style={{ backgroundColor: "var(--brandPrimary100)" }}
                    aria-hidden="true"
                  >
                    <Icon icon={DOC_ICON[d.icon]} size={24} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <Typography textStyle="label-md-semibold">
                      {d.title}
                    </Typography>
                    <Typography
                      textStyle="helper-sm-regular"
                      color="secondary"
                      truncate
                      style={
                        !form16 && d.title.startsWith("Form 16")
                          ? { color: "var(--textStatusError)" }
                          : undefined
                      }
                    >
                      {!form16 && d.title.startsWith("Form 16")
                        ? "Missing"
                        : d.file}
                    </Typography>
                  </span>
                  {!form16 && d.title.startsWith("Form 16") ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setForm16(true)}
                    >
                      Add
                    </Button>
                  ) : (
                    <span
                      className="grid size-24 shrink-0 place-items-center rounded-full bg-brand-selection-default text-text-static-light"
                      aria-label="Added"
                    >
                      <Icon icon={Tick} size={16} />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {step === "review" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-8">
            <Bubble from="concierge" animate>
              {`Here's everything in one place. Nothing goes to ${bank.name} until you submit.`}
            </Bubble>
          </div>
          <div className="flex flex-col gap-16 px-16 pt-16">
            <div className={`${card} gap-12`}>
              <span className="flex items-center justify-between">
                <Typography textStyle="label-lg-semibold">You</Typography>
                <Edit onClick={() => go("details")} />
              </span>
              <Row label="Name" value={draft.name} />
              <Row label="PAN" value={draft.pan} />
              <Row label="Mobile" value={draft.mobile} />
              <Row label="Employer" value={draft.employer} />
            </div>
            <div className={`${card} gap-12`}>
              <span className="flex items-center justify-between">
                <Typography textStyle="label-lg-semibold">The loan</Typography>
                <Edit onClick={() => go("amount")} />
              </span>
              <Row label="Lender" value={bank.name} />
              <Row label="Amount" value={inr(LOAN_AMOUNT)} />
              <Row label="Repay over" value={`${tenure} months`} />
              <Row
                label="Estimated payment"
                value={`${inr(monthly)} a month`}
              />
            </div>
            <div className={`${card} gap-12`}>
              <span className="flex items-center justify-between">
                <Typography textStyle="label-lg-semibold">Documents</Typography>
                <Edit onClick={() => go("documents")} />
              </span>
              <Row
                label="Added"
                value={`${LOAN_DOCS_ON_FILE.length} of ${LOAN_DOCS_ON_FILE.length}`}
              />
            </div>
            <button
              type="button"
              role="checkbox"
              aria-checked={agreed}
              onClick={() => setAgreed((a) => !a)}
              className="flex items-start gap-12 rounded-2xl text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-selection-default"
            >
              <span
                className="mt-2 grid size-24 shrink-0 place-items-center rounded-md border-2"
                style={{
                  borderColor: agreed
                    ? "var(--brandPrimary600)"
                    : "var(--borderDefaultMedium)",
                  backgroundColor: agreed
                    ? "var(--brandPrimary600)"
                    : "transparent",
                }}
                aria-hidden="true"
              >
                {agreed && (
                  <span className="text-text-static-light">
                    <Icon icon={Tick} size={16} />
                  </span>
                )}
              </span>
              <Typography textStyle="body-md-regular" color="secondary">
                {`I agree that ${bank.name} can check my credit profile and use these details to process my loan.`}
              </Typography>
            </button>
          </div>
        </>
      )}

      {step === "submitted" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-16">
            <Bubble from="customer" animate>
              Submit my application.
            </Bubble>
            <Bubble from="concierge" animate>
              {`Done. I've sent your application to ${bank.name}. They usually reply within 2 days, and I'll message you here the moment they do.`}
            </Bubble>
          </div>
          <div className="px-16 pt-16">
            <ol className={`${card} gap-4`}>
              {[
                ["Application sent", "Just now", "done"],
                [`${bank.short} reviews it`, "About 2 days", "now"],
                ["Loan approved", "Next", "todo"],
                ["Paid to the dealer", "After approval", "todo"],
              ].map(([t, sub, state]) => (
                <li key={t} className="flex items-center gap-12 py-8">
                  <span
                    className="grid size-24 shrink-0 place-items-center rounded-full border-2"
                    style={{
                      borderColor:
                        state === "todo"
                          ? "var(--borderDefaultMedium)"
                          : "var(--brandPrimary600)",
                      backgroundColor:
                        state === "done"
                          ? "var(--brandPrimary600)"
                          : "transparent",
                    }}
                    aria-hidden="true"
                  >
                    {state === "done" && (
                      <span className="text-text-static-light">
                        <Icon icon={Tick} size={16} />
                      </span>
                    )}
                    {state === "now" && (
                      <span
                        className="size-8 rounded-full"
                        style={{ backgroundColor: "var(--brandPrimary600)" }}
                      />
                    )}
                  </span>
                  <span className="flex flex-col">
                    <Typography textStyle="label-md-semibold">{t}</Typography>
                    <Typography textStyle="helper-sm-regular" color="secondary">
                      {sub}
                    </Typography>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </>
      )}
    </Shell>
  );
}

function Edit({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-36 rounded-full px-8 outline-none focus-visible:outline-2 focus-visible:outline-brand-selection-default"
    >
      <Typography textStyle="label-md-semibold" color="brand" as="span">
        Edit
      </Typography>
    </button>
  );
}
