import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@acko/button";
import { ArrowLeft, ArrowRight } from "@acko/icons";
import { Typography } from "@acko/typography";
import { asset } from "../asset";
import { Bubble, TypingBubble } from "../components/Bubble";
import { Mascot } from "../components/Mascot";
import { OttoHeader } from "../components/OttoHeader";
import { WelcomeArt, WelcomeText } from "../components/WelcomeScene";
import { USE_CASES } from "../data/story";
import { navigate } from "../router";

/*
 * Onboarding: a brand beat, the pills gathering into Otto, then a chat. Otto says hello, then shows what he takes
 * care of as a row of cards you swipe through, and "Let's start" opens the first-time home.
 * The old /story stays as it is. Acts 2 and 3 of the board (the four quick questions, the garage) are not built.
 * "I already have an account" is left out for now.
 */

type Phase = "together" | "morph" | "hi";

const BRAND_HOLD_MS = 1500;
const BRAND_FADE_MS = 700;
// The scattered scene is held for about two seconds before the pills gather.
const GATHER_AT_MS = BRAND_HOLD_MS + BRAND_FADE_MS + 2000;
// After the pills gather and settle, the scene moves on by itself.
const TOGETHER_MS = GATHER_AT_MS + 4300;
const MORPH_MS = 900;
/** How much bigger Otto gets, relative to the disc he rides in, as he settles into the 32px nav avatar (28 of 32 against 88 of 165). */
const MASCOT_K = 0.875 / 0.533;
const DEEP_SAGE = "#2c4a3d";

/** "Let's start": on to the first-time home. */
const done = () => navigate("/chat-new");

/** What Otto says in the chat intro, and how long he "types" before each line. */
const CHAT = [
  { text: "Hi, I’m Otto!", typeMs: 900 },
  { text: "Here’s what I take care of. Swipe through.", typeMs: 1500 },
];

/** The four things Otto takes care of, as swipeable cards inside the chat. */
const CARDS = [
  { title: "Buying a car", image: "/illustrations/story-buying.webp" },
  { title: "Servicing", image: "/illustrations/story-servicing.webp" },
  { title: "Roadside help", image: "/illustrations/story-roadside.webp" },
  {
    title: "Selling or exchanging",
    image: "/illustrations/story-sellexchange.webp",
  },
].map((c, i) => ({
  ...c,
  line: USE_CASES[i].heading,
  alt: USE_CASES[i].imageAlt,
}));

/** A row of cards that moves on by itself, with dots and a quiet "1 of 4" under it. Swipe or use the arrows to take over. */
function CardRow({ reduce }: { reduce: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const step = () => {
    const first = track.current?.firstElementChild as HTMLElement | undefined;
    return first ? first.offsetWidth + 12 : 1;
  };
  const onScroll = () => {
    const el = track.current;
    if (el)
      setI(Math.min(CARDS.length - 1, Math.round(el.scrollLeft / step())));
  };
  // The row moves on by itself, loops back to the first card, and holds still while it is being touched or pointed at.
  const paused = useRef(false);
  const resume = useRef<number | undefined>(undefined);
  const hold = () => {
    paused.current = true;
    window.clearTimeout(resume.current);
  };
  const release = () => {
    window.clearTimeout(resume.current);
    resume.current = window.setTimeout(() => {
      paused.current = false;
    }, 6000);
  };
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      const el = track.current;
      if (!el || paused.current) return;
      if (Math.round(el.scrollLeft / step()) >= CARDS.length - 1)
        el.scrollTo({ left: 0, behavior: "smooth" });
      else el.scrollBy({ left: step(), behavior: "smooth" });
    }, 4500);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(resume.current);
    };
  }, [reduce]);
  const go = (d: number) => {
    hold();
    release();
    track.current?.scrollBy({
      left: d * step(),
      behavior: reduce ? "auto" : "smooth",
    });
  };
  return (
    <div className="flex flex-col gap-8 pt-8">
      <div
        ref={track}
        onScroll={onScroll}
        onPointerDown={hold}
        onPointerUp={release}
        onPointerCancel={release}
        onMouseEnter={hold}
        onMouseLeave={release}
        role="group"
        aria-label="What Otto takes care of"
        className="-mx-16 flex snap-x snap-mandatory scroll-px-16 gap-12 overflow-x-auto px-16 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {CARDS.map((c, n) => (
          <article
            key={c.title}
            aria-label={`${n + 1} of ${CARDS.length}: ${c.title}`}
            className="w-[78%] max-w-[300px] shrink-0 snap-start overflow-hidden rounded-3xl border border-border-default-soft bg-surface-card-default"
          >
            <div
              className="h-[280px]"
              style={{ backgroundColor: "var(--brandPrimary100)" }}
            >
              <img
                src={asset(c.image)}
                alt={c.alt}
                decoding="async"
                className="size-full object-cover"
                style={{ objectPosition: "50% 54%" }}
              />
            </div>
            <div className="flex flex-col gap-4 p-16">
              <Typography textStyle="label-lg-semibold">{c.title}</Typography>
              <Typography textStyle="body-md-regular" color="secondary">
                {c.line}
              </Typography>
            </div>
          </article>
        ))}
      </div>
      <div className="flex items-center gap-12">
        <span className="flex items-center gap-4" aria-hidden="true">
          {CARDS.map((c, n) => (
            <span
              key={c.title}
              className="h-8 rounded-full transition-all duration-200"
              style={{
                width: n === i ? 24 : 8,
                backgroundColor:
                  n === i
                    ? "var(--brandPrimary600)"
                    : "var(--borderDefaultMedium)",
              }}
            />
          ))}
        </span>
        <Typography textStyle="helper-sm-regular" color="secondary">
          {`${i + 1} of ${CARDS.length}`}
        </Typography>
        <span className="ml-auto flex gap-8">
          <Button
            variant="secondary"
            size="xs"
            iconOnly
            iconLeft={<ArrowLeft aria-hidden="true" />}
            aria-label="Previous card"
            onClick={() => go(-1)}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            size="xs"
            iconOnly
            iconLeft={<ArrowRight aria-hidden="true" />}
            aria-label="Next card"
            onClick={() => go(1)}
          >
            Next
          </Button>
        </span>
      </div>
    </div>
  );
}

export default function OnboardingNew() {
  const reduce = useRef(
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  ).current;
  const [phase, setPhase] = useState<Phase>("together");
  const [gathered, setGathered] = useState(reduce);
  const gatheredRef = useRef(reduce);
  const gatheredAt = useRef(0);
  gatheredRef.current = gathered;
  const [brand, setBrand] = useState(!reduce);
  const [brandFading, setBrandFading] = useState(false);

  // Together to the chat: Otto's circle shrinks and flies up into the small avatar in the top nav, which fades in as it lands.
  // The big profile then fades in underneath and Otto starts to talk.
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
    // Still growing in (an early tap): skip the carry-over rather than fly from a half-size circle.
    // Time since the gather decides this: the ring "breathes", so measuring its size is not reliable.
    if (Date.now() - gatheredAt.current < 2700) {
      setPhase("hi");
      return;
    }
    const rect = disc.getBoundingClientRect();
    fromRect.current = rect;
    setMorphGo(false);
    setFly(null);
    setPhase("morph");
  };
  useLayoutEffect(() => {
    if (phase !== "morph") return;
    const from = fromRect.current;
    const to = document
      .querySelector("[data-otto-avatar]")
      ?.getBoundingClientRect();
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
      window.setTimeout(() => {
        gatheredAt.current = Date.now();
        setGathered(true);
      }, GATHER_AT_MS),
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
            <div
              className="flex flex-col items-center gap-12 overflow-hidden pt-32"
              style={{
                // Once the cards arrive the big profile gives its room up to them.
                maxHeight: chatDone ? 0 : 260,
                paddingTop: chatDone ? 0 : undefined,
                opacity: chatDone ? 0 : 1,
                transition: reduce
                  ? "none"
                  : "max-height 500ms ease, opacity 300ms ease, padding 500ms ease",
              }}
            >
              <span
                ref={profileRef}
                className="grid size-[132px] place-items-center rounded-full"
                style={{
                  backgroundColor: "var(--brandPrimary100)",
                  // Appears once Otto has landed in the nav bar.
                  opacity: phase === "morph" ? 0 : 1,
                  transform: phase === "morph" ? "scale(0.88)" : "none",
                  transition: reduce
                    ? "none"
                    : "opacity 450ms ease, transform 450ms cubic-bezier(.22,.8,.2,1)",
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
                  opacity: phase === "morph" ? 0 : 1,
                  transition: "opacity 450ms ease 150ms",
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
              className="flex min-h-0 flex-1 flex-col justify-end gap-4 overflow-y-auto px-16 pb-[max(24px,env(safe-area-inset-bottom))]"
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
                  {m.text}
                </Bubble>
              ))}
              {typing && <TypingBubble />}
              {chatDone && (
                <div className="reveal-up flex flex-col">
                  <CardRow reduce={reduce} />
                  <div className="flex justify-end pt-12">
                    <Button size="sm" onClick={done}>
                      Let’s start
                    </Button>
                  </div>
                </div>
              )}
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
                transform: morphGo ? `scale(${MASCOT_K})` : "none",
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
