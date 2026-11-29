import { useEffect, useState } from "react";
import { Alert, ArrowRight, ChevronDown } from "@acko/icons";
import { Button } from "@acko/button";
import { Drawer } from "@acko/drawer";
import { Typography } from "@acko/typography";
import { STAGES } from "../data/booking";
import type { MascotMood } from "./Mascot";
import { OttoHeader } from "./OttoHeader";
import { StepsTimeline } from "./StepsTimeline";

/**
 * Header for the car purchase pages: the Otto bar (back, mascot, "Otto by ACKO Drive") on every screen, so the
 * brand stays put. Once the car is booked, a flat row sits under it between two hairlines: the car's round
 * photo, its name and the booking status. Tapping the row opens the full next-steps list.
 */

type Car = {
  name: string;
  image: string;
  status: string;
  busy: boolean;
  stage: number;
  allDone: boolean;
  /**
   * When the customer has to do something. "action" is the calm next step (sage tint, a verb);
   * "problem" is something wrong (red tint, warning icon, "Act now"). Leave it out when nothing is needed.
   */
  attention?: { tier: "action" | "problem"; cta: string; onAct: () => void };
};

export function ChatHeader({
  mood,
  talking = false,
  car,
  onBack,
  onSelectStage,
}: {
  mood: MascotMood;
  talking?: boolean;
  /** The booking's status, once the car is booked. `busy` makes the dot orange (in progress) instead of green (done). */
  car?: Car;
  onBack: () => void;
  /** Called with a step index when a finished or current step in the open panel is tapped. */
  onSelectStage?: (stage: number) => void;
}) {
  const [stepsOpen, setStepsOpen] = useState(false);

  // Close the steps panel when the booking moves on, or on Escape.
  useEffect(() => setStepsOpen(false), [car?.status]);
  useEffect(() => {
    if (!stepsOpen) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setStepsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stepsOpen]);

  const header =
    "sticky top-0 bg-surface-page-primary/95 px-16 pt-[max(8px,env(safe-area-inset-top))] pb-8 backdrop-blur-md";

  if (!car) {
    return (
      <header className={header} style={{ zIndex: "var(--zSticky)" }}>
        <OttoHeader mood={mood} talking={talking} onBack={onBack} />
      </header>
    );
  }

  const att = car.attention;
  const problem = att?.tier === "problem";
  const total = STAGES.length;
  const stepNo = Math.min(car.stage + 1, total);

  return (
    <>
      <header className={header} style={{ zIndex: "var(--zSticky)" }}>
        <OttoHeader mood={mood} talking={talking} onBack={onBack} />

        <div
          className={`relative mt-4 flex min-h-56 w-full items-center ${
            att
              ? "overflow-hidden rounded-2xl border"
              : "border-y border-border-default-soft"
          }`}
          style={
            att
              ? {
                  backgroundColor: problem
                    ? "color-mix(in srgb, var(--textStatusError) 6%, white)"
                    : "var(--brandPrimary50)",
                  borderColor: problem
                    ? "var(--borderStatusError)"
                    : "var(--brandPrimary200)",
                }
              : undefined
          }
        >
          {att && (
            <span
              className="pointer-events-none absolute inset-y-8 left-0 w-3 rounded-r-full"
              style={{
                backgroundColor: problem
                  ? "var(--textStatusError)"
                  : "var(--brandPrimary600)",
              }}
              aria-hidden="true"
            />
          )}
          <button
            type="button"
            onClick={() => setStepsOpen((o) => !o)}
            aria-expanded={stepsOpen}
            aria-controls="booking-steps"
            aria-label={`${car.name}, ${car.status}. Show all steps`}
            className={`flex min-h-56 min-w-0 flex-1 items-center gap-12 py-8 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-selection-default ${att ? "pl-12" : ""}`}
          >
            <span className="relative shrink-0">
              <img
                src={car.image}
                alt=""
                className="size-40 rounded-full bg-surface-page-secondary object-contain p-2"
              />
              {problem && (
                <span
                  className="absolute -top-2 -right-2 grid size-16 place-items-center rounded-full border-2 border-white text-white [&_svg]:size-10"
                  style={{ backgroundColor: "var(--textStatusError)" }}
                  aria-hidden="true"
                >
                  <Alert />
                </span>
              )}
            </span>
            <span className="flex min-w-0 flex-1 flex-col" aria-live="polite">
              <Typography textStyle="label-md-semibold" truncate>
                {car.name}
              </Typography>
              <span className="flex items-center gap-6">
                <Typography
                  textStyle="helper-sm-regular"
                  color="secondary"
                  truncate
                  style={
                    problem ? { color: "var(--textStatusError)" } : undefined
                  }
                >
                  {car.status}
                </Typography>
                <span
                  className={`size-8 shrink-0 rounded-full ${problem ? "" : car.busy ? "bg-surface-status-warning" : "bg-surface-status-success"}`}
                  style={
                    problem
                      ? { backgroundColor: "var(--textStatusError)" }
                      : undefined
                  }
                  aria-hidden="true"
                />
              </span>
            </span>
            {!att && (
              <span
                className="shrink-0 text-text-secondary [&_svg]:size-20"
                aria-hidden="true"
              >
                <ChevronDown />
              </span>
            )}
          </button>
          {att && (
            <span className="mr-8 shrink-0">
              {problem ? (
                <Button
                  variant="primary"
                  size="xs"
                  onClick={att.onAct}
                >
                  Act now
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="xs"
                  iconRight={<ArrowRight aria-hidden="true" />}
                  onClick={att.onAct}
                >
                  {att.cta}
                </Button>
              )}
            </span>
          )}
        </div>
      </header>
      <Drawer
        open={stepsOpen}
        onClose={() => setStepsOpen(false)}
        side="bottom"
        className="mx-auto max-w-480"
        title="Your booking"
        description={`Step ${stepNo} of ${total}`}
      >
        <div id="booking-steps" className="pb-8">
          <StepsTimeline
            compact
            stage={car.stage}
            allDone={car.allDone}
            onSelect={
              onSelectStage &&
              ((i) => {
                setStepsOpen(false);
                onSelectStage(i);
              })
            }
          />
        </div>
      </Drawer>
    </>
  );
}
