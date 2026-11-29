import { Button } from "@acko/button";
import { CustomerService, Money, Tick } from "@acko/icons";
import { Typography } from "@acko/typography";
import { Bubble } from "../components/Bubble";
import { Icon } from "../components/Icon";
import { STEPS, inr } from "../data/booking";
import {
  CAR_AMOUNT,
  COVER,
  DEALER,
  INSURANCE_PREMIUM,
  INSURED_VALUE,
  PRICE_ROWS,
  fullPath,
  type FullStep,
} from "../data/fullPayment";
import { navigate } from "../router";
import { Shell } from "./Finance";

/*
 * Pay in full, one URL per step: what you're paying, waiting for the dealer, payment confirmed, then the
 * insurance quote. Prototype only: see data/fullPayment.ts.
 */

const AFTER_PAY = STEPS[STEPS.findIndex((s) => s.id === "finance") + 1];

const card =
  "flex flex-col rounded-3xl border border-border-default-soft bg-surface-card-default p-16";

/** A note that something is still ahead, in the warm tone the reference uses for "one thing to know". */
function Note({ title, children }: { title: string; children: string }) {
  return (
    <div
      className="flex flex-col gap-4 rounded-3xl border p-16"
      style={{
        backgroundColor: "var(--surfaceStatusWarningSoft, #FFF6E5)",
        borderColor: "var(--borderStatusWarning, #F2D9A6)",
      }}
    >
      <Typography textStyle="label-md-semibold">{title}</Typography>
      <Typography textStyle="body-md-regular" color="secondary">
        {children}
      </Typography>
    </div>
  );
}

export default function FullPayment({ step }: { step: FullStep }) {
  const go = (s: FullStep) => navigate(fullPath(s));

  const status = {
    full: "Waiting for your payment",
    verifying: "Verifying your payment",
    confirmed: "Payment received",
    insurance: "Insurance to pay",
  }[step];

  const action = (
    {
      full: ["I've transferred the amount", () => go("verifying")],
      // Demo: stands in for the dealer confirming receipt.
      verifying: ["Once dealer confirms", () => go("confirmed")],
      confirmed: ["When your car's nearly ready", () => go("insurance")],
      insurance: ["Continue", () => navigate(`${AFTER_PAY.path}?choice=full`)],
    } as const
  )[step];

  return (
    <Shell
      status={status}
      busy={step !== "confirmed"}
      action={
        <Button size="md" fullWidth onClick={action[1]}>
          {action[0]}
        </Button>
      }
    >
      {step === "full" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-16">
            <Bubble from="customer" animate>
              I'll pay in full.
            </Bubble>
            <Bubble from="concierge" animate>
              Here's what you're paying. Your ₹10,000 booking amount already
              counts toward the price. The dealer will call you to arrange the
              transfer. Pay the car amount directly to them.
            </Bubble>
          </div>
          <div className="flex flex-col gap-16 px-16 pt-16">
            <div className={`${card} gap-16`}>
              <span className="flex items-center gap-12">
                <span
                  className="grid size-40 shrink-0 place-items-center rounded-full text-brand-primary500"
                  style={{ backgroundColor: "var(--brandPrimary100)" }}
                  aria-hidden="true"
                >
                  <Icon icon={Money} size={24} />
                </span>
                <span className="flex flex-col">
                  <Typography textStyle="heading-lg" as="p">
                    {inr(CAR_AMOUNT)}
                  </Typography>
                  <Typography textStyle="helper-sm-regular" color="secondary">
                    Amount to pay
                  </Typography>
                </span>
              </span>
              <div className="flex flex-col gap-8 border-t border-dashed border-border-default-soft pt-16">
                {PRICE_ROWS.map((r) => (
                  <span
                    key={r.label}
                    className="flex items-center justify-between gap-12"
                  >
                    <Typography textStyle="body-md-regular" color="secondary">
                      {r.label}
                    </Typography>
                    <Typography textStyle="body-md-medium">
                      {r.sign}
                      {inr(r.value)}
                    </Typography>
                  </span>
                ))}
              </div>
            </div>
            <div className={`${card} flex-row items-start gap-12`}>
              <span
                className="grid size-40 shrink-0 place-items-center rounded-full text-brand-primary500"
                style={{ backgroundColor: "var(--brandPrimary100)" }}
                aria-hidden="true"
              >
                <Icon icon={CustomerService} size={24} />
              </span>
              <span className="flex flex-col gap-4">
                <Typography textStyle="label-md-semibold">
                  Watch for the dealer's call
                </Typography>
                <Typography textStyle="body-md-regular" color="secondary">
                  They'll share the payment details. Transfer the car amount
                  directly to the dealer.
                </Typography>
              </span>
            </div>
          </div>
        </>
      )}

      {step === "verifying" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-16">
            <Bubble from="customer" animate>
              I've transferred the amount.
            </Bubble>
            <Bubble from="concierge" animate>
              {`Checking with ${DEALER} now. I've let them know about your transfer, and I'll update you here as soon as they confirm receipt.`}
            </Bubble>
          </div>
          <div className="flex flex-col gap-16 px-16 pt-16">
            <div className={`${card} gap-16`}>
              <span className="flex items-center gap-12">
                <span className="grid size-40 shrink-0 place-items-center">
                  <span
                    className="spinner"
                    role="status"
                    aria-label="Verifying"
                  />
                </span>
                <span className="flex flex-col">
                  <Typography textStyle="heading-lg" as="p">
                    {inr(CAR_AMOUNT)}
                  </Typography>
                  <Typography textStyle="helper-sm-regular" color="secondary">
                    Payment · verifying with the dealer
                  </Typography>
                </span>
              </span>
              <span className="flex items-center justify-between gap-12 border-t border-dashed border-border-default-soft pt-16">
                <Typography textStyle="body-md-regular" color="secondary">
                  Sent to
                </Typography>
                <Typography textStyle="body-md-medium">{DEALER}</Typography>
              </span>
            </div>
            <Note title="One thing still ahead">
              {`Your ${inr(INSURANCE_PREMIUM)} insurance. The RTO won't register your car without a live policy, and I'll ask you at exactly the right moment.`}
            </Note>
          </div>
        </>
      )}

      {step === "confirmed" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-16">
            <Bubble from="concierge" animate>
              {`Payment confirmed. ${DEALER} has confirmed receipt. Delivery prep starts now, and nothing more is needed from you until just before the car arrives.`}
            </Bubble>
          </div>
          <div className="flex flex-col gap-16 px-16 pt-16">
            <div className={`${card} gap-16`}>
              <span className="flex items-center gap-12">
                <span
                  className="grid size-40 shrink-0 place-items-center rounded-full bg-brand-selection-default text-text-static-light"
                  aria-hidden="true"
                >
                  <Icon icon={Tick} size={24} />
                </span>
                <span className="flex flex-col">
                  <Typography textStyle="heading-lg" as="p">
                    {inr(CAR_AMOUNT)}
                  </Typography>
                  <Typography textStyle="helper-sm-regular" color="secondary">
                    {`Received by ${DEALER}`}
                  </Typography>
                </span>
              </span>
              <span className="flex items-center justify-between gap-12 border-t border-dashed border-border-default-soft pt-16">
                <Typography textStyle="body-md-regular" color="secondary">
                  Paid to
                </Typography>
                <Typography textStyle="body-md-medium">{DEALER}</Typography>
              </span>
            </div>
            <Note title="One thing still ahead">
              {`Your ${inr(INSURANCE_PREMIUM)} insurance. The RTO won't register your car without a live policy, and I'll ask you at exactly the right moment.`}
            </Note>
          </div>
        </>
      )}

      {step === "insurance" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-16">
            <Bubble from="concierge" animate>
              Your car's nearly ready. One last payment.
            </Bubble>
            <Bubble from="concierge" animate>
              The RTO won't register your car without an active policy, so
              here's your ACKO Drive Shield quote. It's your last step before
              delivery.
            </Bubble>
          </div>
          <div className="flex flex-col gap-16 px-16 pt-16">
            <div className={`${card} gap-16`}>
              <span className="flex flex-col gap-4">
                <Typography textStyle="label-lg-semibold">
                  ACKO Drive Shield
                </Typography>
                <Typography textStyle="helper-sm-regular" color="secondary">
                  Built for your new Creta
                </Typography>
                <Typography textStyle="heading-lg" as="p">
                  {inr(INSURANCE_PREMIUM)}
                </Typography>
              </span>
              <ul className="flex flex-col">
                {COVER.map((c, i) => (
                  <li
                    key={c.title}
                    className={`flex items-start gap-12 py-12 ${i > 0 ? "border-t border-dashed border-border-default-soft" : "border-t border-border-default-soft"}`}
                  >
                    <span
                      className="mt-2 grid size-24 shrink-0 place-items-center rounded-full bg-brand-selection-default text-text-static-light"
                      aria-hidden="true"
                    >
                      <Icon icon={Tick} size={16} />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <Typography textStyle="label-md-semibold">
                        {c.title}
                      </Typography>
                      <Typography
                        textStyle="helper-sm-regular"
                        color="secondary"
                      >
                        {c.line}
                      </Typography>
                    </span>
                  </li>
                ))}
              </ul>
              <div
                className="flex flex-col gap-4 rounded-2xl p-12"
                style={{ backgroundColor: "var(--brandPrimary100)" }}
              >
                <Typography textStyle="helper-sm-medium" color="secondary">
                  Insured declared value
                </Typography>
                <Typography textStyle="label-lg-semibold">
                  {inr(INSURED_VALUE)}
                </Typography>
                <Typography textStyle="helper-sm-regular" color="secondary">
                  Your car's full ex-showroom price. Every claim is valued
                  against this number, with zero depreciation on replaced parts.
                </Typography>
              </div>
            </div>
          </div>
        </>
      )}
    </Shell>
  );
}
