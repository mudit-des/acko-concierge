import { Typography } from "@acko/typography";
import type { GridItem } from "../data/context";

/*
 * Every service as a small card: the 3D icon above its label, on a white card with a soft border.
 * Emergency is a soft pink circle with a red label. Used on the home screen and in the menu sheet,
 * so the two always look the same. Tap feedback is a gentle scale; hover only on devices with a mouse;
 * reduced motion turns the movement off.
 */
export function ServiceGrid({
  items,
  picked,
  onPick,
}: {
  items: GridItem[];
  /** The item to show as selected, if any. */
  picked?: string | null;
  onPick: (item: GridItem) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-8">
      {items.map((i) => {
        const urgent = i.id === "emergency";
        const selected = picked === i.id;
        return (
          <button
            key={i.id}
            type="button"
            aria-pressed={picked === undefined ? undefined : selected}
            onClick={() => onPick(i)}
            className="group flex min-h-[44px] flex-col items-center gap-8 rounded-2xl border px-8 pt-16 pb-12 text-center outline-none transition-[transform,background-color,border-color] duration-200 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-selection-default motion-reduce:transition-none motion-reduce:active:scale-100"
            style={{
              backgroundColor: urgent
                ? "color-mix(in srgb, var(--textStatusError) 8%, white)"
                : "var(--surfaceCardDefault)",
              borderColor: urgent
                ? "var(--borderStatusError)"
                : selected
                  ? "var(--brandPrimary600)"
                  : "var(--borderDefaultSoft)",
            }}
          >
            <span className="grid size-[60px] place-items-center">
              <img
                src={i.image}
                alt=""
                decoding="async"
                style={{
                  width: Math.round(60 * (i.fit ?? 1)),
                  height: Math.round(60 * (i.fit ?? 1)),
                }}
                className="pointer-events-none max-w-none object-contain transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </span>
            <Typography
              textStyle="label-md-semibold"
              as="span"
              align="center"
              className="px-2 leading-[18px] tracking-[-0.005em]"
              style={{ color: urgent ? "var(--textStatusError)" : undefined }}
            >
              {i.label}
            </Typography>
          </button>
        );
      })}
    </div>
  );
}
