import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@acko/button";
import { Typography } from "@acko/typography";
import { asset } from "../asset";
import { Bubble, TypingBubble } from "../components/Bubble";
import { Mascot, type MascotMood } from "../components/Mascot";
import { OttoHeader } from "../components/OttoHeader";
import { WelcomeArt, WelcomeText } from "../components/WelcomeScene";
import { USE_CASES } from "../data/story";
import { navigate } from "../router";

/*
 * Onboarding, from the storyboard: a brand beat, the pills gathering into Otto, "Hi, I'm Otto!", what he does,
 * a chat intro where Otto introduces himself, then four story cards (buying, servicing, roadside, selling) with a top nav (brand, Skip), the progress bar on the picture, and Otto asking and answering in two bubbles.
 * The old /story stays as it is. Acts 2 and 3 of the board (the four quick questions, the garage) are not built,
 * so "Let's get started" and Skip open the chat. "I already have an account" is left out for now.
 */

type Phase = "together" | "morph" | "hi" | "story";

const BRAND_HOLD_MS = 1500;
const BRAND_FADE_MS = 700;
const GATHER_AT_MS = BRAND_HOLD_MS + 700;
// After the pills gather and settle, the scene moves on by itself.
const TOGETHER_MS = GATHER_AT_MS + 4300;
const STORY_MS = 6000;
const MORPH_MS = 750;
const DEEP_SAGE = "#2c4a3d";
/** Otto's mood on each story card. */
const MOODS: MascotMood[] = ["happy", "driving", "working", "happy"];

const done = () => navigate("/chat");

/** What Otto says in the chat intro, and how long he "types" before each line. */
const CHAT = [
  { text: "Hi, I’m Otto!", typeMs: 900 },
  { text: "Your companion for all things car", typeMs: 1200 },
  {
    text: "No more car headaches. I’ll handle the buying, selling, maintenance, and insurance for you.",
    typeMs: 1800,
  },
];

export default function Onboarding() {
  const reduce = useRef(
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  ).current;
  const [phase, setPhase] = useState<Phase>("together");
  const [story, setStory] = useState(0);
  const [gathered, setGathered] = useState(reduce);
  const gatheredRef = useRef(reduce);
  gatheredRef.current = gathered;
  const [brand, setBrand] = useState(!reduce);
  const [brandFading, setBrandFading] = useState(false);

  // Together to the chat: Otto's circle shrinks and slides up into the profile spot while the header arrives.
  const profileRef = useRef<HTMLSpanElement>(null);
  const fromRect = useRef<DOMRect | null>(null);
  const [fly, setFly] = useState<{ from: DOMRect; to: DOMRect } | null>(null);
  const [morphGo, setMorphGo] = useState(false);
  const goHi = () => {
    // Only once the pills have gathered: before that there is no Otto to carry over.
    const disc = document.querySelector("[data-otto-disc]");
    if (reduce || !disc || !gatheredRef.current) {
      setPhase("hi");
      return;
    }
    const rect = disc.getBoundingClientRect();
    // Still growing in (an early tap): skip the carry-over rather than fly from a half-size circle.
    if (rect.width < (disc as HTMLElement).offsetWidth * 0.98) {
      setPhase("hi");
      return;
    }
    fromRect.current = rect;
    setMorphGo(false);
    setFly(null);
    setPhase("morph");
  };
  useLayoutEffect(() => {
    if (phase !== "morph") return;
    const from = fromRect.current;
    const to = profileRef.current?.getBoundingClientRect();
    if (!from || !to) {
      setPhase("hi");
      return;
    }
    setFly({ from, to });
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => setMorphGo(true)),
    );
    const done = window.setTimeout(() => {
      setPhase("hi");
      setFly(null);
    }, MORPH_MS + 150);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(done);
    };
  }, [phase]);

  // 01 and 02: the brand holds, fades, then the pills gather and the scene moves on by itself.
  useEffect(() => {
    if (phase !== "together") return;
    if (reduce) {
      setGathered(true);
      return;
    }
    setGathered(false);
    setBrand(true);
    setBrandFading(false);
    const t = [
      window.setTimeout(() => setBrandFading(true), BRAND_HOLD_MS),
      window.setTimeout(() => setBrand(false), BRAND_HOLD_MS + BRAND_FADE_MS),
      window.setTimeout(() => setGathered(true), GATHER_AT_MS),
      window.setTimeout(() => goHi(), TOGETHER_MS),
    ];
    return () => t.forEach(window.clearTimeout);
  }, [phase, reduce]);

  // The chat intro: Otto types, says a line, types again, and so on. Tap anywhere to skip the waiting.
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    if (phase !== "hi") return;
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    if (reduce) {
      setShown(CHAT.length);
      setTyping(false);
      return;
    }
    setShown(0);
    let at = 500;
    CHAT.forEach((m, i) => {
      timers.current.push(window.setTimeout(() => setTyping(true), at));
      at += m.typeMs;
      timers.current.push(
        window.setTimeout(() => {
          setShown(i + 1);
          setTyping(i + 1 < CHAT.length);
        }, at),
      );
      at += 350;
    });
    return () => timers.current.forEach(window.clearTimeout);
  }, [phase, reduce]);
  const skipTyping = () => {
    timers.current.forEach(window.clearTimeout);
    setShown(CHAT.length);
    setTyping(false);
  };
  const chatDone = shown >= CHAT.length;

  const nextStory = () =>
    story + 1 < USE_CASES.length ? setStory(story + 1) : done();

  // Swipe: left for the next card, right for the previous one.
  const touch = useRef<number | null>(null);

  const bg = "var(--surfacePagePrimary)";

  return (
    <div className="min-h-svh bg-surface-page-secondary">
      <main
        className="relative mx-auto flex h-svh w-full max-w-480 flex-col overflow-hidden"
        style={{ backgroundColor: bg }}
      >
        {(phase === "together" || phase === "morph") && (
          <div
            className="absolute inset-0 z-10"
            style={{
              opacity: phase === "morph" && morphGo ? 0 : 1,
              transition: "opacity 450ms ease",
              pointerEvents: phase === "morph" ? "none" : undefined,
            }}
            onClick={goHi}
            role="presentation"
          >
            <div className="absolute inset-x-0 top-0 h-[84%]">
              <WelcomeArt gathered={gathered} />
            </div>
            <WelcomeText gathered={gathered} center />
            {brand && (
              <div
                className="absolute inset-0 grid place-items-center"
                style={{
                  backgroundColor: DEEP_SAGE,
                  opacity: brandFading ? 0 : 1,
                  transition: `opacity ${BRAND_FADE_MS}ms ease`,
                }}
              >
                <img
                  src={asset("/brand/acko-drive-wide-white.svg")}
                  alt="ACKO Drive"
                  className="h-40 w-auto"
                />
              </div>
            )}
          </div>
        )}

        {(phase === "hi" || phase === "morph") && (
          <div
            className="flex h-full flex-col"
            onClick={() => phase === "hi" && !chatDone && skipTyping()}
          >
            <header
              className="border-b border-border-default-soft px-16 pt-[max(8px,env(safe-area-inset-top))] pb-8"
              style={{
                opacity: phase === "morph" && !morphGo ? 0 : 1,
                transition: "opacity 400ms ease 350ms",
              }}
            >
              <OttoHeader
                mood={typing ? "thinking" : "happy"}
                talking={typing}
                onBack={() => setPhase("together")}
              />
            </header>

            {/* Profile: the first look at Otto */}
            <div className="flex flex-col items-center gap-12 pt-32">
              <span
                ref={profileRef}
                className="grid size-[132px] place-items-center rounded-full"
                style={{
                  backgroundColor: "var(--brandPrimary100)",
                  // Hidden while the flying copy lands here, so there is only ever one Otto.
                  opacity: phase === "morph" ? 0 : 1,
                }}
                aria-hidden="true"
              >
                <Mascot
                  mood={typing ? "asking" : "happy"}
                  talking={typing}
                  size={106}
                />
              </span>
              <span
                className="flex flex-col items-center gap-2"
                style={{
                  opacity: phase === "morph" && !morphGo ? 0 : 1,
                  transition: "opacity 450ms ease 500ms",
                }}
              >
                <Typography textStyle="heading-lg" as="p">
                  Otto
                </Typography>
                <Typography textStyle="body-md-regular" color="secondary">
                  Your car companion
                </Typography>
              </span>
            </div>

            <div
              className="flex flex-1 flex-col justify-end gap-4 px-16 pb-[max(24px,env(safe-area-inset-bottom))]"
              aria-live="polite"
            >
              <Typography
                textStyle="helper-sm-regular"
                color="secondary"
                align="center"
                className="pb-8"
              >
                Today
              </Typography>
              {CHAT.slice(0, shown).map((m) => (
                <Bubble key={m.text} from="concierge" fit animate={!reduce}>
                  <span style={{ fontSize: 17, lineHeight: 1.4 }}>
                    {m.text}
                  </span>
                </Bubble>
              ))}
              {typing && <TypingBubble />}
              {chatDone && (
                <div className="reveal-up flex justify-end pt-12">
                  <Button
                    size="sm"
                    onClick={() => {
                      setStory(0);
                      setPhase("story");
                    }}
                  >
                    Show me how
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {phase === "story" && (
          <div
            className="flex h-full flex-col"
            onPointerDown={(e) => (touch.current = e.clientX)}
            onPointerUp={(e) => {
              if (touch.current === null) return;
              const dx = e.clientX - touch.current;
              touch.current = null;
              if (dx < -50) nextStory();
              else if (dx > 50 && story > 0) setStory(story - 1);
            }}
          >
            <header className="flex items-center border-b border-border-default-soft px-16 pt-[max(8px,env(safe-area-inset-top))] pb-8">
              <div className="min-w-0 flex-1">
                <OttoHeader mood={MOODS[story]} />
              </div>
              <button
                type="button"
                onClick={done}
                className="min-h-36 shrink-0 rounded-full px-12 text-text-primary/70 outline-none focus-visible:outline-2 focus-visible:outline-brand-selection-default"
              >
                <Typography
                  textStyle="label-lg-semibold"
                  as="span"
                  style={{ color: "inherit" }}
                >
                  Skip
                </Typography>
              </button>
            </header>
            <div className="flex min-h-0 flex-1 flex-col px-20 pt-16 pb-[max(32px,env(safe-area-inset-bottom))]">
              {/* The picture, with the progress bars on top of it */}
              <div
                key={story}
                className="reveal-up relative min-h-0 flex-1 overflow-hidden rounded-[28px] bg-brand-surface-subtle"
              >
                <img
                  src={asset(USE_CASES[story].image)}
                  alt={USE_CASES[story].imageAlt}
                  decoding="async"
                  className="absolute inset-0 size-full object-cover"
                  style={{ objectPosition: "50% 52%" }}
                />
                {/* A soft shade at the top, so the bars read on light pictures too */}
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-[96px]"
                  style={{
                    background:
                      "linear-gradient(to bottom, rgba(20,34,27,0.34), rgba(20,34,27,0))",
                  }}
                  aria-hidden="true"
                />
                <div className="absolute inset-x-12 top-12 flex items-center">
                  <ol
                    className="flex flex-1 gap-6"
                    aria-label={`Story ${story + 1} of ${USE_CASES.length}`}
                  >
                    {USE_CASES.map((u, i) => (
                      <li
                        key={u.id}
                        className="relative h-3 flex-1 overflow-hidden rounded-full bg-white/45"
                      >
                        {i < story || (reduce && i === story) ? (
                          <span className="absolute inset-0 bg-white" />
                        ) : (
                          i === story && (
                            <span
                              key={story}
                              className="story-fill absolute inset-y-0 left-0 bg-white"
                              style={{
                                ["--storyDuration" as string]: `${STORY_MS}ms`,
                              }}
                              onAnimationEnd={nextStory}
                            />
                          )
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Otto: the question, then the answer, as two messages */}
              <div
                key={`t${story}`}
                className="reveal-up mt-16 flex items-end gap-8"
                style={{ animationDelay: "120ms" }}
              >
                <span className="grid size-36 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-surface-subtle">
                  <Mascot mood={MOODS[story]} size={32} className="mt-2" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col items-start gap-4">
                  <Bubble from="concierge" fit>
                    <Typography
                      textStyle="body-md-regular"
                      as="span"
                      style={{ fontSize: 17, lineHeight: 1.4, fontWeight: 400 }}
                    >
                      {USE_CASES[story].topic}
                    </Typography>
                  </Bubble>
                  <Bubble from="concierge" fit>
                    <Typography
                      textStyle="body-md-regular"
                      as="span"
                      role="heading"
                      aria-level={1}
                      className="text-balance"
                      style={{ fontSize: 17, lineHeight: 1.4, fontWeight: 400 }}
                    >
                      {USE_CASES[story].heading}
                    </Typography>
                  </Bubble>
                </div>
              </div>

              {/* Previous and Next, as small as "Show me how": Previous only once there is one to go back to */}
              <div className="flex items-center justify-end gap-8 pt-16">
                {story > 0 && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setStory(story - 1)}
                  >
                    Previous
                  </Button>
                )}
                <Button size="sm" onClick={nextStory}>
                  {story + 1 === USE_CASES.length
                    ? "Let’s get started"
                    : "Next"}
                </Button>
              </div>
            </div>
          </div>
        )}
        {fly && (
          <span
            aria-hidden="true"
            className="pointer-events-none fixed z-20 grid place-items-center rounded-full"
            style={{
              left: fly.from.left,
              top: fly.from.top,
              width: fly.from.width,
              height: fly.from.height,
              transformOrigin: "0 0",
              transform: morphGo
                ? `translate(${fly.to.left - fly.from.left}px, ${fly.to.top - fly.from.top}px) scale(${fly.to.width / fly.from.width})`
                : "none",
              backgroundColor: "var(--brandPrimary100)",
              transition: `transform ${MORPH_MS}ms cubic-bezier(.22,.8,.2,1)`,
            }}
          >
            {/* The white badge Otto sits on in the scene fades away as he settles into the profile */}
            <span
              className="absolute top-1/2 left-1/2 size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full border"
              style={{
                backgroundColor: "var(--surfaceCardDefault)",
                borderColor: "var(--borderDefaultSoft)",
                boxShadow: "0 4px 14px rgba(0,0,0,.08)",
                opacity: morphGo ? 0 : 1,
                transition: `opacity ${MORPH_MS * 0.7}ms ease`,
              }}
            />
            <span
              className="relative grid place-items-center"
              style={{
                transform: morphGo ? "scale(1.5)" : "none",
                transition: `transform ${MORPH_MS}ms cubic-bezier(.22,.8,.2,1)`,
              }}
            >
              <Mascot mood="happy" size={fly.from.width * 0.533} />
            </span>
          </span>
        )}
      </main>
    </div>
  );
}
