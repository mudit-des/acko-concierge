import { CarService, Fastag, PollutionCentre, TrafficFines } from "@acko/icons";
import type { IconType } from "../components/Icon";
import { START_PATH } from "./booking";
import type { IntentId } from "./chat";

/**
 * Placeholder account data for the Home tab. Nothing here is real: the booking, the plate and the
 * car documents statuses stand in for what the backend will return.
 */

export const ACTIVE_BOOKING = {
  status: "Complete your KYC",
  /** The stage in progress, as an index into STAGES (0 = paperwork). */
  stage: 0,
  /** Where the tracker for it lives. */
  path: START_PATH,
  /** The customer's turn: a short verb for the next step. Leave out when nothing is needed. */
  cta: "Start KYC" as string | undefined,
};

/**
 * Another car of the customer's, at a service centre. Placeholder: a real one comes from the service booking.
 * `step` is the stage in progress (an index into `steps`).
 */
export const SERVICE_CAR = {
  name: "Maruti Swift",
  image: "/illustrations/car-swift.webp",
  status: "Being serviced · ready by 5 pm",
  steps: ["Checked in", "Servicing", "Ready"],
  step: 1,
};

/** Another car with an insurance claim open. Placeholder: the real status comes from the claims system. */
export const CLAIM_CAR = {
  name: "Tata Harrier",
  image: "/illustrations/car-harrier.webp",
  status: "Claim in progress · survey tomorrow",
  steps: ["Raised", "Survey", "Approved", "Settled"],
  step: 1,
};

export const PLATE = "KA01 AB 1234";

export interface GloveItem {
  label: string;
  icon: IconType;
  value: string;
  tone: "ok" | "warn" | "bad" | "none";
  /** What a tap starts in the chat. */
  intent: IntentId;
}

/** Live status of the things a car owner keeps having to check. */
export const GLOVE_BOX: GloveItem[] = [
  {
    label: "Challans",
    icon: TrafficFines,
    value: "All clear",
    tone: "ok",
    intent: "challans",
  },
  {
    label: "FASTag",
    icon: Fastag,
    value: "₹560",
    tone: "none",
    intent: "fastag",
  },
  {
    label: "PUC",
    icon: PollutionCentre,
    value: "Expiring soon",
    tone: "warn",
    intent: "puc",
  },
  {
    label: "Service",
    icon: CarService,
    value: "Overdue",
    tone: "bad",
    intent: "service",
  },
];
