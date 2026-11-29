# Otto by ACKO Drive: vision

The central reference for what we are building and why. Read this before adding a feature or changing a screen.

**This is direction, not a rebuild brief.** Keep the existing implementation, visual language, components and working journeys. Change only what a specific improvement needs. Do not implement every idea here at once; use judgement about which principles apply to the task.

Sources: the product vision brief from the product owner (Mudit), plus the business and customer problems taken from the two decks (ACKO's lifecycle deck, and the Figma deck on car buying and maintaining), as pasted in the earlier session. I have the problem list, not the decks themselves.

---

## 1. What Otto is

An AI personal car companion from ACKO Drive: the one place a customer manages owning, buying, selling, maintaining and protecting a car.

Positioning: **"Your car companion. I take care of the annoying car stuff, so you don't have to."**

A personal assistant who happens to be an expert in everything car-related. Not another chatbot.

North star: move from "What can I help you with?" to **"I know what's happening with your car. Here's what we should take care of."**

## 2. Why: the problems we solve

### Business and system
- ACKO owns the whole car lifecycle but is only seen as an insurer.
- The parts are disconnected: no shared record, no single timeline, no owner across parts.
- Fragmented car services, and no way to tell curious users from buyers. Result: low engagement, customers drifting away.
- Auto insurance is a commodity, bought on price once a year.
- Value-added services have little adoption and no loyalty pull.

### Customer: buying
- Car reviews are generic. I want unbiased advice from an expert who knows my needs.
- Haggling is so unappealing that I keep my old car.
- Is going electric worth the sticker shock?
- Can I get finance with a bad credit score?
- I don't understand the loan paperwork and suspect I'm being ripped off.
- I chase the dealer, the bank and partners, resubmit the same documents, and learn about delays late.

### Customer: maintaining
- I can't tell what service is necessary, and I feel ripped off at the garage.
- Is my car's noise a big problem or not?
- "Free" services suddenly cost ₹10k.
- Service is due sooner than I expected.
- A warning light ruins my weekend.
- I have no time to track services, renewals and challans.
- Owning a car in the city is a hassle: traffic, parking, upkeep.
- Challan clearance and compliance only seem to work when it's inconvenient.

### Customer: selling
- What is my car worth? Online estimates are all over the place.
- When is the best time to sell, and at what price?

### Needs underneath
Instant help, peace of mind, value for money, status or pride.

## 3. Three levels of assistant

1. **Conversational:** answers questions.
2. **Context-aware:** knows the customer's car, history, insurance, service records, preferences and ongoing tasks.
3. **Agentic:** does the task for the customer, within permissions and approvals.

**Our ambition is level 3. Optimise for jobs completed, not questions answered.**

Example (renew insurance): fetch the policy, understand coverage, find gaps, compare options, recommend one and say why, get approval, complete the renewal, monitor and update.

## 4. Four pillars

Connected capabilities of one assistant, not separate products.

| Pillar | Covers |
|---|---|
| **OWN** | Buy new, buy used, sell, exchange, financing, valuation and negotiation. (Test drive belongs here; see section 14.) |
| **PROTECT** | Buy insurance, understand policies, compare cover, add-ons, raise and track claims, accident assistance. |
| **MAINTAIN** | Schedule servicing, find garages, understand repair estimates, diagnose issues, maintenance history, predict upcoming maintenance. |
| **DRIVE** | Driving behaviour and score, vehicle health, roadside assistance, safety and emergency support. |

Today's home groups (Cars, Insurance, Care, Emergency) are an early version of this.

## 5. Persistent car profile

Otto should know the car. Build up over time:
- Make, model, variant; registration and ownership.
- Insurance policy and renewal date; previous claims.
- Service and maintenance history; health and diagnostics.
- Driving behaviour and mileage.
- Ongoing purchases and transactions.

Never ask for something the system already knows. Otto should know when insurance is due, service is near, or a claim is unresolved.

## 6. Proactive, not only reactive

Today it is mostly reactive. Move gradually to useful, timely, contextual nudges:
- "Your insurance expires in 15 days. I've reviewed your policy and found two gaps."
- "Your Creta is approaching its first service. Want me to find an authorised centre?"
- "Your claim is approved. I've found the next repair appointment."

No generic marketing pings.

## 7. Tasks have persistent state

The Creta booking is the model. Otto manages the whole journey, not just advice.

Every significant task has a real state, and the customer can always tell: what's done, what's happening now, whether anything is needed from them, and what's next.

- Build task trackers and persistent status cards where they fit.
- They show **actual** state, never decorative progress.
- Tasks run asynchronously: the customer can leave and get an update when something changes.

## 8. Explainable recommendations

Never recommend something important without saying why.

Instead of "I've selected financing through ACKO Drive", write: "I've shortlisted ACKO Drive financing because the estimated EMI is ₹21,833 and approval is expected within two days. You can also arrange your own loan."

Each significant recommendation has: what, why, supporting facts, alternatives, and a way to change it.

## 9. Control and permissions

Four levels: **SUGGEST**, **PREPARE**, **EXECUTE** (after approval), **MONITOR**.

Payments, insurance purchases, financing, document submission and similar actions need clear customer approval. Never make the customer feel an irreversible decision was made for them without their knowledge.

## 10. Adaptive UI: chat orchestrates, it is not the whole UI

| Interaction | UI |
|---|---|
| Questions | Conversational messages |
| Comparing cars | Comparison cards |
| Choosing financing | Structured selection cards |
| KYC | Embedded forms |
| Tracking bookings | Persistent timelines |
| Comparing policies | Comparison tables |
| Damage upload | Camera and upload |
| Repair estimates | Itemised breakdown |
| Confirming transactions | Clear confirmation screens |

Use the right component for the job. Keep ACKO's visual language and Otto's friendly personality.

## 11. Multimodal

Over time: text, voice, images, documents, video. Examples: upload a policy for analysis, photo of damage, a garage estimate, a voice description of a noise, a vehicle document for extraction.

## 12. Memory and continuity

Remember preferences, car details, past recommendations, ongoing tasks, decisions made and relevant past conversations. A customer returning after two weeks should pick up where they left off.

## 13. Design principles

- **A. Simplicity:** fewest steps, questions and mental load.
- **B. Context over navigation:** customers describe the need; they don't learn ACKO's product structure.
- **C. Action over information:** do the task, don't list what they could do.
- **D. Transparency over magic:** explain decisions, progress, outcomes.
- **E. Personalisation:** use their car, history and context.
- **F. Appropriate UI over chat everywhere.**
- **G. Consistency:** Otto's personality, type, colour, illustration, components and ACKO Drive branding.
- **H. Trust:** never present a task as done when it is simulated, pending or awaiting external confirmation.

## 14. Priorities

- **P0 foundations:** persistent customer and car profile; persistent task state; context-aware conversations; explainable recommendations; clear approvals and permissions.
- **P1 intelligence:** proactive notifications; cross-service memory; adaptive response components; multimodal document and image understanding; background task execution.
- **P2 differentiation:** OBD and connected-car; driving behaviour intelligence; personalised insurance; predictive maintenance; accident detection and assistance.

**Noted additions:** a **test drive** angle needs adding to OWN (buying) in the flow, the stories and the home pills. Not designed yet; see `memory/test-drive-angle.md`.

### Flagship experiences
1. **Insurance Expert:** "Am I adequately insured?" Fetch the policy, find exclusions and gaps, compare, recommend.
2. **Car Doctor:** "Strange noise." Ask the right questions, take audio or video, identify likely causes, explain, arrange an inspection.
3. **Driving Coach:** "How good a driver am I?" Score from connected-car and phone sensors, flag risky behaviour, personalised advice, possible insurance rewards.

## 15. Rules for building

Before adding or changing anything:
1. Understand the existing architecture and journeys.
2. Know how it fits this vision.
3. Reuse existing components and patterns.
4. No disconnected experiences.
5. Improve existing flows rather than rebuild.
6. Keep working behaviour and responsive layout.
7. **No fake AI capability, and no claiming an integration works when it is simulated.**
8. Clearly mark demo data, simulated actions and real integrations.
9. Think about the whole customer journey, not just the screen.
10. Customer outcome over visual novelty.

## 16. Where the prototype is today (for honesty)

Everything below is a **prototype with scripted or placeholder behaviour**, not a live integration.

- Chat is a scripted intent engine (`src/data/chat.ts`), not an AI model.
- The buy-car journey (`src/data/booking.ts`) is a fixed sequence of screens per URL; dealer, KYC, payment and EMI figures are placeholders (₹5,000 change fee, ₹21,833 EMI, 2 days / 5 to 7 days approvals, 12 Dec delivery) and need business sign-off.
- The documents screen's Upload button only simulates adding a file.
- Home personalisation (`src/data/context.ts`) reads a `?context=` value, not a real customer profile.
- No persistent car profile, memory or background execution exists yet.

Closest to the vision already: the Creta booking tracker (principle 7), the payment-options step with reasons (principle 8), and the grouped home pills (pillars).

## 17. The vision in one line

The personal AI operating system for car ownership: the customer says what they want, Otto works out what has to happen, coordinates it, asks for approval when needed, does it, and keeps them informed.
