import { useState } from "react";
import { Button } from "@acko/button";
import { Drawer } from "@acko/drawer";
import {
  ArrowRight,
  Bank,
  Camera,
  ChevronRight,
  Clipboard,
  PolicyDocument,
  Home,
  Identity,
  Money,
} from "@acko/icons";
import { Typography } from "@acko/typography";
import { asset } from "../asset";
import { Bubble } from "../components/Bubble";
import { ChatHeader } from "../components/ChatHeader";
import { HelpButton } from "../components/HelpButton";
import { Icon, type IconType } from "../components/Icon";
import {
  BANKS,
  CAR,
  FINANCE_APPLY_PATH,
  FINANCE_BANK_PATH,
  LOAN_DOCS,
  STEPS,
  type BankId,
  type LoanDoc,
} from "../data/booking";
import { loanPath } from "../data/loan";
import { navigate } from "../router";

/*
 * After "Finance with ACKO Drive": Otto lists the lenders who are ready (rates and terms), the customer picks
 * one, and Otto shows what that lender will need before the application starts.
 * Prototype: lenders, rates and document lists are placeholders, and "Start my loan application" only moves on.
 */

const FINANCE = STEPS.find((s) => s.id === "finance")!;

export const DOC_ICON: Record<LoanDoc["icon"], IconType> = {
  id: Identity,
  money: Money,
  bank: Bank,
  doc: PolicyDocument,
  home: Home,
  photo: Camera,
  business: Clipboard,
};

export function Shell({
  status,
  children,
  action,
  attention,
}: {
  status: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  /** The customer's turn: a calm next step, or a problem. See ChatHeader. */
  attention?: {
    tier: "action" | "problem";
    cta: string;
    onAct: () => void;
  };
}) {
  return (
    <div className="min-h-svh bg-surface-page-secondary">
      <main
        className={`mx-auto min-h-svh w-full max-w-480 bg-surface-page-primary ${action ? "pb-[calc(130px+env(safe-area-inset-bottom))]" : "pb-48"}`}
      >
        <ChatHeader
          mood="asking"
          car={{
            name: CAR.name,
            image: CAR.image,
            status,
            busy: true,
            stage: FINANCE.stage,
            allDone: false,
            attention,
          }}
          onBack={() =>
            window.history.length > 1
              ? window.history.back()
              : navigate(FINANCE.path)
          }
        />
        {children}
      </main>
      {action && (
        <div
          className="pointer-events-none fixed inset-x-0 bottom-0 pt-32"
          style={{
            zIndex: "var(--zSticky)",
            background:
              "linear-gradient(180deg, transparent 0%, var(--surfacePagePrimary) 40%)",
          }}
        >
          <div className="pointer-events-auto mx-auto flex w-full max-w-480 items-end gap-8 px-16 pb-[max(16px,env(safe-area-inset-bottom))]">
            <HelpButton />
            <div className="flex min-w-0 flex-1 flex-col">{action}</div>
          </div>
        </div>
      )}
    </div>
  );
}

/** A bank's logo in a round white badge. */
export function BankLogo({ id, size = 40 }: { id: BankId; size?: 32 | 40 }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full border border-border-default-soft bg-white ${size === 32 ? "size-32" : "size-40"}`}
      aria-hidden="true"
    >
      <img
        src={asset(`/banks/${id}.svg`)}
        alt=""
        className={size === 32 ? "size-20" : "size-24"}
      />
    </span>
  );
}

/** Screen 1: who's ready to finance the car. */
export function FinanceBank() {
  return (
    <Shell
      status="Choosing your lender"
      attention={{
        tier: "action",
        cta: "Choose",
        onAct: () =>
          document
            .querySelector('[aria-label="Lenders"]')
            ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      }}
    >
      <div className="flex flex-col gap-4 px-16 pt-16">
        <Bubble from="customer" animate>
          {FINANCE.gate!.options[0].said}
        </Bubble>
        <Bubble from="concierge" animate>
          Here's who's ready to finance your car. Take a look at the rates and
          terms, then let me know who you'd like to go with.
        </Bubble>
      </div>
      <ul
        className="reveal-up mt-16 flex flex-col gap-12 px-16"
        style={{ animationDelay: "240ms" }}
        aria-label="Lenders"
      >
        {BANKS.map((b) => (
          <li key={b.id}>
            <button
              type="button"
              onClick={() => navigate(`${FINANCE_APPLY_PATH}?bank=${b.id}`)}
              className="flex w-full flex-col gap-12 rounded-3xl border border-border-default-soft bg-surface-card-default p-16 text-left outline-none transition-colors duration-200 hover:bg-surface-page-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-selection-default motion-reduce:transition-none"
            >
              <span className="flex items-center gap-12">
                <BankLogo id={b.id} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <Typography textStyle="label-lg-semibold">
                    {b.name}
                  </Typography>
                  <Typography textStyle="body-md-regular" color="secondary">
                    Interest rate from{" "}
                    <Typography
                      textStyle="body-md-semibold"
                      as="span"
                      color="primary"
                    >
                      {b.rate}
                    </Typography>{" "}
                    per year
                  </Typography>
                </span>
                <span
                  className="shrink-0 self-start rounded-full px-8 py-2"
                  style={{ backgroundColor: "var(--brandPrimary100)" }}
                >
                  <Typography textStyle="helper-sm-medium" color="secondary">
                    {b.kind}
                  </Typography>
                </span>
              </span>
              <span className="flex items-center justify-between gap-12 border-t border-border-default-soft pt-12">
                <Typography textStyle="body-md-regular" color="secondary">
                  No foreclosure for {b.noForeclosure}
                </Typography>
                <span
                  className="shrink-0 text-text-secondary [&_svg]:size-20"
                  aria-hidden="true"
                >
                  <ArrowRight />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

/** Screen 2: what the chosen lender needs, then start the application. */
export function FinanceApply({ search }: { search: string }) {
  const id = new URLSearchParams(search).get("bank");
  const bank = BANKS.find((b) => b.id === (id as BankId)) ?? BANKS[0];
  const [kind, setKind] = useState<"salaried" | "self">("salaried");
  // Prototype: both answers run the same steps; the co-applicant round is not built.
  const [asking, setAsking] = useState(false);
  const [co, setCo] = useState<"no" | "yes">("no");

  return (
    <Shell
      status="Starting your loan"
      attention={{
        tier: "action",
        cta: "Start",
        onAct: () => setAsking(true),
      }}
      action={
        <Button size="md" fullWidth onClick={() => setAsking(true)}>
          Start my loan application
        </Button>
      }
    >
      <div className="flex flex-col gap-4 px-16 pt-16">
        <Bubble from="customer" animate>
          {`Let's finance via ${bank.name}.`}
        </Bubble>
        <Bubble from="concierge" animate>
          Good choice. Let's get your loan application started.
        </Bubble>
      </div>

      <section
        className="reveal-up flex flex-col gap-16 px-16 pt-16"
        style={{ animationDelay: "240ms" }}
        aria-label="Your loan application"
      >
        <div className="flex items-center gap-12 rounded-3xl border border-border-default-soft bg-surface-card-default px-16 py-12">
          <BankLogo id={bank.id} size={32} />
          <span className="flex min-w-0 flex-1 flex-col">
            <Typography textStyle="helper-sm-regular" color="secondary">
              Banking partner
            </Typography>
            <Typography textStyle="label-md-semibold">{bank.short}</Typography>
          </span>
          <button
            type="button"
            onClick={() => navigate(FINANCE_BANK_PATH)}
            className="flex min-h-44 shrink-0 items-center gap-2 rounded-full px-8 text-text-brand outline-none focus-visible:outline-2 focus-visible:outline-brand-selection-default"
          >
            <Typography textStyle="label-md-semibold" color="brand" as="span">
              Change
            </Typography>
            <span className="[&_svg]:size-16" aria-hidden="true">
              <ChevronRight />
            </span>
          </button>
        </div>

        <Bubble from="concierge" animate>
          Keep these ready so we don't lose momentum. Photos or PDFs work fine,
          nothing to print.
        </Bubble>

        <div className="flex flex-col gap-12">
          <Typography textStyle="label-lg-semibold">
            What they'll need from you
          </Typography>
          <div className="flex flex-col gap-4 rounded-3xl border border-border-default-soft bg-surface-card-default p-16">
            <div
              role="tablist"
              aria-label="How you earn"
              className="mb-8 grid grid-cols-2 gap-4 rounded-full bg-surface-page-secondary p-4"
            >
              {(
                [
                  ["salaried", "Salaried"],
                  ["self", "Self-employed"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={kind === value}
                  onClick={() => setKind(value)}
                  className="min-h-40 rounded-full outline-none transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-brand-selection-default motion-reduce:transition-none"
                  style={{
                    backgroundColor:
                      kind === value
                        ? "var(--surfaceCardDefault)"
                        : "transparent",
                  }}
                >
                  <Typography
                    textStyle="label-md-semibold"
                    color={kind === value ? undefined : "secondary"}
                    as="span"
                  >
                    {label}
                  </Typography>
                </button>
              ))}
            </div>
            <ul className="flex flex-col">
              {LOAN_DOCS[kind].map((d, i) => (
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
                  <span className="flex min-w-0 flex-col">
                    <Typography textStyle="label-md-semibold">
                      {d.title}
                    </Typography>
                    <Typography textStyle="helper-sm-regular" color="secondary">
                      {d.why}
                    </Typography>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <Typography textStyle="helper-sm-regular" color="secondary">
            Missing one? Start anyway. You can add it while I keep the rest
            moving.
          </Typography>
        </div>
      </section>
      <Drawer
        open={asking}
        onClose={() => setAsking(false)}
        side="bottom"
        className="mx-auto max-w-480"
        title="Are you applying with a co-applicant?"
        description="You'll complete your details first, then repeat the same steps for your co-applicant."
        footer={
          <Button
            size="md"
            fullWidth
            onClick={() => navigate(loanPath("details", bank.id))}
          >
            Start application
          </Button>
        }
      >
        <div role="radiogroup" className="flex flex-col gap-8 pb-8">
          {(
            [
              ["no", "No, just me"],
              ["yes", "Yes, add co-applicant"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={co === value}
              onClick={() => setCo(value)}
              className="flex min-h-56 items-center justify-between gap-12 rounded-3xl border px-16 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-selection-default"
              style={{
                borderColor:
                  co === value
                    ? "var(--brandPrimary600)"
                    : "var(--borderDefaultSoft)",
                backgroundColor:
                  co === value
                    ? "var(--brandPrimary50)"
                    : "var(--surfaceCardDefault)",
              }}
            >
              <Typography textStyle="label-md-semibold">{label}</Typography>
              <span
                className="grid size-24 shrink-0 place-items-center rounded-full border-2"
                style={{
                  borderColor:
                    co === value
                      ? "var(--brandPrimary600)"
                      : "var(--borderDefaultMedium)",
                }}
                aria-hidden="true"
              >
                {co === value && (
                  <span
                    className="size-12 rounded-full"
                    style={{ backgroundColor: "var(--brandPrimary600)" }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      </Drawer>
    </Shell>
  );
}
