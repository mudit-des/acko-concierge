import { useState } from "react";
import { Button } from "@acko/button";
import { Tick } from "@acko/icons";
import { Typography } from "@acko/typography";
import { Bubble } from "../components/Bubble";
import { Icon } from "../components/Icon";
import {
  CAR,
  CAR_NUMBERS,
  DELIVERY_DATE,
  INSURANCE_BASE,
  inr,
} from "../data/booking";
import { COVER, DEALER, INSURED_VALUE } from "../data/fullPayment";
import {
  ADDONS,
  ADDON_PRICE,
  DAYS,
  DEALER_AREA,
  PLATE_NUMBER,
  POLICY_NUMBER,
  TENURES,
  WINDOWS,
  insPath,
  type InsStep,
  type Tenure,
} from "../data/insurance";
import { navigate } from "../router";
import { Shell } from "./Finance";

/*
 * Insurance after the quote, one URL per step. Prototype only: see data/insurance.ts. The checkout takes no
 * payment, "Once registered" stands in for the RTO, and nothing here is sent to an insurer.
 */

// What the customer has picked so far, kept while they move between steps.
const addonsOn = new Set<string>();
let tenure: Tenure = "three";
let day: string | null = null;
let win: string | null = null;

const card =
  "flex flex-col rounded-3xl border border-border-default-soft bg-surface-card-default p-16";
const select = (on: boolean) => ({
  borderColor: on ? "var(--brandPrimary600)" : "var(--borderDefaultSoft)",
  backgroundColor: on ? "var(--brandPrimary50)" : "var(--surfaceCardDefault)",
});

function Radio({ on }: { on: boolean }) {
  return (
    <span
      className="grid size-24 shrink-0 place-items-center rounded-full border-2"
      style={{
        borderColor: on
          ? "var(--brandPrimary600)"
          : "var(--borderDefaultMedium)",
      }}
      aria-hidden="true"
    >
      {on && (
        <span
          className="size-12 rounded-full"
          style={{ backgroundColor: "var(--brandPrimary600)" }}
        />
      )}
    </span>
  );
}

export default function Insurance({ step }: { step: InsStep }) {
  const [, force] = useState(0);
  const [method, setMethod] = useState<"Card" | "UPI" | "Netbanking">("Card");
  const [note, setNote] = useState(false);
  const rerender = () => force((n) => n + 1);
  const go = (s: InsStep) => navigate(insPath(s));

  const extras = addonsOn.size * ADDON_PRICE;
  const t = TENURES[tenure];
  const baseTotal = INSURANCE_BASE + extras;
  const total = t.price + extras;
  const dayLabel = DAYS.find((d) => d.id === day);
  const winLabel = WINDOWS.find((w) => w.id === win);

  const status = {
    addons: "Choosing your cover",
    tenure: "Choosing your tenure",
    pay: "Paying for your cover",
    covered: "Insured",
    rto: "At the RTO",
    schedule: "Pick a handover slot",
    scheduled: "Handover booked",
  }[step];

  const bar =
    step === "addons" ? (
      <>
        <span className="flex items-baseline justify-between rounded-2xl border border-border-default-soft bg-surface-page-primary px-12 py-8">
          <Typography textStyle="helper-sm-regular" color="secondary">
            Total premium
          </Typography>
          <Typography textStyle="label-lg-semibold">
            {inr(baseTotal)}
          </Typography>
        </span>
        <Button size="md" fullWidth onClick={() => go("tenure")}>
          Choose your tenure
        </Button>
      </>
    ) : step === "tenure" ? (
      <Button size="md" fullWidth onClick={() => go("pay")}>
        {`Pay ${inr(total)}`}
      </Button>
    ) : step === "pay" ? (
      <Button size="md" fullWidth onClick={() => go("covered")}>
        {`Pay ${inr(total)}`}
      </Button>
    ) : step === "covered" ? (
      // Demo: the RTO takes the file after the policy is issued.
      <Button size="md" fullWidth onClick={() => go("rto")}>
        RTO registration
      </Button>
    ) : step === "rto" ? (
      // Demo: stands in for the RTO registering the car.
      <Button size="md" fullWidth onClick={() => go("schedule")}>
        Once registered
      </Button>
    ) : step === "schedule" ? (
      <Button
        size="md"
        fullWidth
        disabled={!day || !win}
        onClick={() => go("scheduled")}
      >
        Lock my pickup slot
      </Button>
    ) : (
      <Button size="md" fullWidth onClick={() => navigate("/chat")}>
        Back to home
      </Button>
    );

  return (
    <Shell
      status={status}
      busy={step !== "covered" && step !== "scheduled"}
      stage={step === "schedule" || step === "scheduled" ? 4 : 3}
      action={<div className="flex flex-col gap-8">{bar}</div>}
    >
      {step === "addons" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-16">
            <Bubble from="concierge" animate>
              Want to add more protection? All optional, so skip anything you
              don't need. Tap Add and your premium updates instantly.
            </Bubble>
          </div>
          <ul className="flex flex-col gap-12 px-16 pt-16">
            {ADDONS.map((a) => {
              const on = addonsOn.has(a.id);
              return (
                <li key={a.id} className={`${card} gap-12`}>
                  <span className="flex flex-col gap-4">
                    <Typography textStyle="label-lg-semibold">
                      {a.headline}
                    </Typography>
                    <Typography textStyle="body-md-regular" color="secondary">
                      {a.body}
                    </Typography>
                  </span>
                  <span
                    className="-mx-16 -mb-16 flex items-center justify-between gap-12 rounded-b-3xl px-16 py-12"
                    style={{ backgroundColor: "var(--brandPrimary50)" }}
                  >
                    <Typography textStyle="label-md-semibold">
                      {`${a.name} · ${inr(ADDON_PRICE)}`}
                    </Typography>
                    <Button
                      size="sm"
                      variant="secondary"
                      iconLeft={on ? <Tick aria-hidden="true" /> : undefined}
                      aria-pressed={on}
                      onClick={() => {
                        if (on) addonsOn.delete(a.id);
                        else addonsOn.add(a.id);
                        rerender();
                      }}
                    >
                      {on ? "Added" : "Add"}
                    </Button>
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {step === "tenure" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-16">
            <Bubble from="concierge" animate>
              How long do you want this locked in? Extended cover locks in your
              premium for 3 years, with no renewals and no rate hikes. This is
              the base ACKO Drive Shield, so you can go back to add protection.
            </Bubble>
          </div>
          <div
            role="radiogroup"
            aria-label="Cover tenure"
            className="flex flex-col gap-12 px-16 pt-16"
          >
            {(Object.keys(TENURES) as Tenure[]).map((k) => {
              const v = TENURES[k];
              const on = tenure === k;
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    tenure = k;
                    rerender();
                  }}
                  className="flex w-full flex-col gap-12 rounded-3xl border p-16 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-selection-default"
                  style={select(on)}
                >
                  <span className="flex items-start gap-12">
                    <span className="flex min-w-0 flex-1 flex-col gap-4">
                      {k === "three" && (
                        <span
                          className="w-fit rounded-full px-8 py-2"
                          style={{ backgroundColor: "var(--brandPrimary100)" }}
                        >
                          <Typography
                            textStyle="helper-sm-medium"
                            color="brand"
                          >
                            Best value
                          </Typography>
                        </span>
                      )}
                      <Typography textStyle="label-lg-semibold">
                        {v.title}
                      </Typography>
                      <Typography textStyle="body-md-regular" color="secondary">
                        {v.note}
                      </Typography>
                    </span>
                    <Radio on={on} />
                  </span>
                  <span className="grid grid-cols-2 gap-16 border-t border-border-default-soft pt-12">
                    <span className="flex flex-col">
                      <Typography textStyle="label-md-semibold">
                        {v.zeroDep}
                      </Typography>
                      <Typography
                        textStyle="helper-sm-regular"
                        color="secondary"
                      >
                        Zero dep cover
                      </Typography>
                    </span>
                    <span className="flex flex-col">
                      <Typography textStyle="label-md-semibold">
                        {v.thirdParty}
                      </Typography>
                      <Typography
                        textStyle="helper-sm-regular"
                        color="secondary"
                      >
                        Third party cover
                      </Typography>
                    </span>
                  </span>
                  <span className="flex flex-wrap items-baseline gap-8 border-t border-dashed border-border-default-soft pt-12">
                    <Typography textStyle="heading-lg" as="span">
                      {inr(v.price + extras)}
                    </Typography>
                    {v.wasPrice && (
                      <>
                        <Typography
                          textStyle="body-md-regular"
                          color="secondary"
                          as="span"
                          className="line-through"
                        >
                          {inr(v.wasPrice + extras)}
                        </Typography>
                        <Typography
                          textStyle="helper-sm-medium"
                          color="brand"
                          as="span"
                        >
                          {`Save ${inr(v.wasPrice - v.price)}`}
                        </Typography>
                      </>
                    )}
                  </span>
                </button>
              );
            })}
            {extras > 0 && (
              <Typography textStyle="helper-sm-regular" color="secondary">
                {`Includes ${addonsOn.size} add-on${addonsOn.size > 1 ? "s" : ""} (${inr(extras)}).`}
              </Typography>
            )}
          </div>
        </>
      )}

      {step === "pay" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-16">
            <Bubble from="concierge" animate>
              {`Last step: ${inr(total)} for ${t.years} year${t.years > 1 ? "s" : ""} of cover. This is a demo checkout, so no payment is taken.`}
            </Bubble>
          </div>
          <div className="flex flex-col gap-16 px-16 pt-16">
            <div className={`${card} items-center gap-4 py-24`}>
              <Typography textStyle="helper-sm-regular" color="secondary">
                Insurance premium
              </Typography>
              <Typography textStyle="heading-xl" as="p">
                {inr(total)}
              </Typography>
              <Typography textStyle="helper-sm-regular" color="secondary">
                Including applicable taxes
              </Typography>
            </div>
            <div className={`${card} gap-12`}>
              <Typography textStyle="label-lg-semibold">
                Payment method
              </Typography>
              <div role="tablist" className="grid grid-cols-3 gap-8">
                {(["Card", "UPI", "Netbanking"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={method === m}
                    onClick={() => setMethod(m)}
                    className="min-h-40 rounded-full border outline-none focus-visible:outline-2 focus-visible:outline-brand-selection-default"
                    style={select(method === m)}
                  >
                    <Typography textStyle="label-md-semibold" as="span">
                      {m}
                    </Typography>
                  </button>
                ))}
              </div>
              <div className="grid min-h-96 place-items-center rounded-2xl bg-surface-page-secondary p-16">
                <Typography textStyle="body-md-regular" color="secondary">
                  {`${method} form (demo)`}
                </Typography>
              </div>
            </div>
          </div>
        </>
      )}

      {step === "covered" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-16">
            <Bubble from="concierge" animate>
              {`Your ${CAR.name.split(" ").pop()} is covered. ${t.years > 1 ? "Zero depreciation cover" : "Your cover"}, active from today. Next, I'll take your registration file to the RTO.`}
            </Bubble>
          </div>
          <div className="px-16 pt-16">
            <div className={`${card} gap-16`}>
              <span className="flex items-start justify-between gap-12">
                <span className="flex flex-col gap-4">
                  <span
                    className="flex w-fit items-center gap-4 rounded-full px-8 py-2"
                    style={{ backgroundColor: "var(--brandPrimary100)" }}
                  >
                    <span className="size-8 rounded-full bg-surface-status-success" />
                    <Typography textStyle="helper-sm-medium" color="brand">
                      Active
                    </Typography>
                  </span>
                  <Typography textStyle="label-lg-semibold">
                    ACKO Drive Shield
                  </Typography>
                  <Typography textStyle="helper-sm-regular" color="secondary">
                    {`${t.years} year Zero depreciation cover for your ${CAR.name.split(" ").pop()}`}
                  </Typography>
                </span>
              </span>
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
              <ul className="flex flex-col">
                {COVER.map((c) => (
                  <li
                    key={c.title}
                    className="flex items-start gap-12 border-t border-dashed border-border-default-soft py-12"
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
              <div className="flex items-center justify-between gap-12 border-t border-border-default-soft pt-16">
                <span className="flex flex-col">
                  <Typography textStyle="helper-sm-regular" color="secondary">
                    Policy number
                  </Typography>
                  <Typography textStyle="label-md-semibold">
                    {POLICY_NUMBER}
                  </Typography>
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setNote(true)}
                >
                  Download policy
                </Button>
              </div>
              {note && (
                <Typography textStyle="helper-sm-regular" color="secondary">
                  Demo: there's no real policy file to download yet.
                </Typography>
              )}
            </div>
          </div>
        </>
      )}

      {step === "rto" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-16">
            <Bubble from="concierge" animate>
              Your file is at the RTO. I've submitted your registration
              paperwork. The RTO usually takes a few working days, and I'll stay
              on it and update you the moment there's news.
            </Bubble>
          </div>
          <div className="px-16 pt-16">
            <div className={`${card} overflow-hidden p-0`}>
              <img
                src={CAR.image}
                alt=""
                className="h-[200px] w-full bg-surface-page-secondary object-contain"
              />
              <div className="flex flex-col gap-12 p-16">
                <span className="flex flex-col gap-2">
                  <Typography textStyle="label-lg-semibold">
                    {CAR.name}
                  </Typography>
                  <Typography textStyle="helper-sm-regular" color="secondary">
                    {`${CAR.model} · Delivery by ${DELIVERY_DATE}`}
                  </Typography>
                </span>
                {CAR_NUMBERS.map((n) => (
                  <span
                    key={n.label}
                    className="flex items-center justify-between gap-12 border-t border-dashed border-border-default-soft pt-12"
                  >
                    <Typography textStyle="body-md-regular" color="secondary">
                      {n.label}
                    </Typography>
                    <Typography textStyle="body-md-medium">
                      {n.value}
                    </Typography>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {step === "schedule" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-16">
            <Bubble from="concierge" animate>
              {`Your ${CAR.name.split(" ").pop()} is ready. Registered, insured and ready to roll. Come collect it: pick a day and a window, and I'll have it waiting.`}
            </Bubble>
          </div>
          <div className="flex flex-col gap-16 px-16 pt-16">
            <div className="grid min-h-56 place-items-center rounded-2xl border border-border-default-soft bg-surface-card-default">
              <Typography
                textStyle="heading-md"
                as="p"
                className="tracking-[0.12em]"
              >
                {PLATE_NUMBER}
              </Typography>
            </div>
            <div className={`${card} gap-16`}>
              <span className="flex flex-col">
                <Typography textStyle="label-md-semibold">{DEALER}</Typography>
                <Typography textStyle="helper-sm-regular" color="secondary">
                  {DEALER_AREA}
                </Typography>
              </span>
              <span className="flex flex-col gap-8">
                <Typography textStyle="label-md-semibold">
                  Pick a day
                </Typography>
                <div
                  role="radiogroup"
                  aria-label="Day"
                  className="grid grid-cols-4 gap-8"
                >
                  {DAYS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      role="radio"
                      aria-checked={day === d.id}
                      onClick={() => {
                        day = d.id;
                        rerender();
                      }}
                      className="flex min-h-56 flex-col items-center justify-center rounded-2xl border outline-none focus-visible:outline-2 focus-visible:outline-brand-selection-default"
                      style={select(day === d.id)}
                    >
                      <Typography
                        textStyle="helper-sm-regular"
                        color="secondary"
                        as="span"
                      >
                        {d.short}
                      </Typography>
                      <Typography textStyle="label-lg-semibold" as="span">
                        {d.date}
                      </Typography>
                    </button>
                  ))}
                </div>
              </span>
              <span className="flex flex-col gap-8">
                <Typography textStyle="label-md-semibold">
                  Pick a window
                </Typography>
                <div
                  role="radiogroup"
                  aria-label="Window"
                  className="flex flex-col gap-8"
                >
                  {WINDOWS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      role="radio"
                      aria-checked={win === w.id}
                      onClick={() => {
                        win = w.id;
                        rerender();
                      }}
                      className="flex min-h-48 items-center justify-between gap-12 rounded-2xl border px-16 outline-none focus-visible:outline-2 focus-visible:outline-brand-selection-default"
                      style={select(win === w.id)}
                    >
                      <Typography textStyle="label-md-semibold" as="span">
                        {w.name}
                      </Typography>
                      <Typography
                        textStyle="body-md-regular"
                        color="secondary"
                        as="span"
                      >
                        {w.time}
                      </Typography>
                    </button>
                  ))}
                </div>
              </span>
            </div>
          </div>
        </>
      )}

      {step === "scheduled" && (
        <>
          <div className="flex flex-col gap-4 px-16 pt-16">
            <Bubble from="customer" animate>
              Lock my pickup slot.
            </Bubble>
            <Bubble from="concierge" animate>
              {`Done. Your slot is locked: ${dayLabel ? `${dayLabel.short} ${dayLabel.date} Dec` : "your day"}, ${winLabel ? winLabel.name.toLowerCase() : "your window"}, at ${DEALER}, ${DEALER_AREA.split(" · ")[0]}. I'll have your car waiting.`}
            </Bubble>
          </div>
          <div className="px-16 pt-16">
            <div className={`${card} gap-12`}>
              <span className="flex items-center justify-between gap-12">
                <Typography textStyle="body-md-regular" color="secondary">
                  Day
                </Typography>
                <Typography textStyle="body-md-medium">
                  {dayLabel ? `${dayLabel.short} ${dayLabel.date} Dec` : "-"}
                </Typography>
              </span>
              <span className="flex items-center justify-between gap-12">
                <Typography textStyle="body-md-regular" color="secondary">
                  Window
                </Typography>
                <Typography textStyle="body-md-medium">
                  {winLabel ? `${winLabel.name}, ${winLabel.time}` : "-"}
                </Typography>
              </span>
              <span className="flex items-center justify-between gap-12">
                <Typography textStyle="body-md-regular" color="secondary">
                  Where
                </Typography>
                <Typography textStyle="body-md-medium">{`${DEALER}, ${DEALER_AREA.split(" · ")[0]}`}</Typography>
              </span>
            </div>
          </div>
        </>
      )}
    </Shell>
  );
}
