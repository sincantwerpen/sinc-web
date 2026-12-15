"use client";

import { useId, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { motion, type MotionValue } from "motion/react";
import { useT } from "../LangProvider";
import { BADGE, BADGE_BOX, FONT_CAP, LETTERS, LOGO_CAP, LOGO_H, LOGO_W, POINTS, SLANT } from "./logoShapes";

const EASE = [0.16, 1, 0.3, 1] as const;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const ramp = (t: number, from: number, to: number) => clamp01((t - from) / (to - from));
/** Starts and ends with no speed and no jolt. */
const smoother = (v: number) => v * v * v * (v * (6 * v - 15) + 10);

/** The logo's letters on screen: its cap height is this many times the title's cap height (capped to the title's width). */
const LOGO_SIZE = 1.45;
/** The whole logo (badge with the letters cut out), for the flight into the top bar. */
const LOGO_PATH = [BADGE, ...LETTERS.map((l) => l.exact)].join(" ");
const [BX, BY, BW, BH] = BADGE_BOX;
/**
 * Set on <html> once the title's logo is in the top bar. Until then the top bar on the homepage has
 * no logo of its own (globals.css) and stays in place (Nav.tsx): there is only ever one logo.
 */
const DOCKED = "data-hero-docked";

type Geometry = {
  /** Per letter: every outline of the font letter, as points in the title (x0, y0, x1, y1, ...). */
  from: Float32Array[][];
  /** Per letter: the logo letter, as points in the title. */
  to: Float32Array[];
  /** Per letter: the middle of the logo letter (where the extra outlines of & shrink to). */
  centre: [number, number][];
  /** Per letter: the middle of the font letter. */
  origin: [number, number][];
  /** The logo in the title: left, top and scale (px per logo px). */
  x: number;
  y: number;
  k: number;
  /** Page position of the logo's top, and the room between the logo and the text below it. */
  top: number;
  gap: number;
};

/**
 * "Students for / Innovation & / Cooperation" with S, I, & and C in blue. On scroll:
 *  1. the other words fade out and the blue letters change shape, point by point, into the letters of
 *     the real SINC logo (the & becomes the N); the badge sweeps in behind them along the logo's slant
 *     and cuts the letters out, exactly like the logo;
 *  2. the finished logo stays where it is for a moment;
 *  3. it flies into the top bar and takes the place of the logo there.
 * The shapes come from scripts/build-logo-morph.py.
 */
export function LogoTitle({ scrollY, enabled }: { scrollY: MotionValue<number>; enabled: boolean }) {
  const { hero } = useT();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const h1 = useRef<HTMLHeadingElement>(null);
  const letters = useRef<(HTMLSpanElement | null)[]>([]);
  const baselines = useRef<(HTMLSpanElement | null)[]>([]);
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const svg = useRef<SVGSVGElement>(null);
  const shapes = useRef<(SVGPathElement | null)[]>([]);
  const badge = useRef<SVGPathElement>(null);
  const cover = useRef<SVGPathElement>(null);
  const uncover = useRef<SVGPathElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  // document.body once in the browser (null while rendering on the server).
  const portal = useSyncExternalStore(
    noop,
    () => document.body,
    () => null,
  );

  useLayoutEffect(() => {
    let geo: Geometry | null = null;
    let exact: boolean | null = null;
    const root = document.documentElement;

    /** Scrolling (px) over which the title turns into the logo: done just below the top bar, or at
     *  30% of the viewport height on tall screens. Between 140px and 420px. */
    const morphRange = (g: Geometry) =>
      Math.min(420, Math.max(140, g.top - Math.max(96, window.innerHeight * 0.3)));

    const draw = () => {
      const g = geo;
      const s = enabled ? scrollY.get() : 0;
      const range = g ? morphRange(g) : 1;
      const t = clamp01(s / range);
      const morphing = t > 0.0005 && g !== null;

      // After the morph: the logo glides into the top bar. It leaves at the speed it had (moving up
      // with the page), slows down while it shrinks, and settles into the bar's logo spot.
      const navLogo = document.querySelector<HTMLElement>("[data-nav-logo]");
      let fly = -1; // < 0: not flying yet; 1: in the top bar
      if (g && morphing && s > range && navLogo && h1.current) {
        const box = h1.current.getBoundingClientRect();
        // Where the badge is on screen at the moment the morph is done.
        const a = { x: box.left + g.x + BX * g.k, y: g.top - range + BY * g.k, w: BW * g.k, h: BH * g.k };
        const n = navLogo.getBoundingClientRect();
        const b = { x: n.left, y: n.top, w: n.width, h: n.height };
        const length = flightLength(a, b, g.gap);
        fly = clamp01((s - range) / length);
        const f = flyer.current;
        if (f && fly < 1) {
          const r = flight(a, b, length, fly);
          f.style.transform = `translate(${r.x}px, ${r.y}px) scale(${r.w / BW}, ${r.h / BH})`;
        }
      }
      const docked = !enabled || fly >= 1;
      if (docked) root.setAttribute(DOCKED, "");
      else root.removeAttribute(DOCKED);
      if (flyer.current) flyer.current.style.visibility = fly >= 0 && !docked ? "visible" : "hidden";

      // At the start the real text shows (sharp, selectable, and it follows the lines' entrance).
      letters.current.forEach((el) => el && (el.style.opacity = morphing ? "0" : "1"));
      if (svg.current) svg.current.style.visibility = morphing && fly < 0 ? "visible" : "hidden";
      words.current.forEach((el) => {
        if (!el) return;
        const v = smooth(ramp(t, 0, 0.35));
        el.style.opacity = String(1 - v);
        el.style.transform = `translateX(${v * 40}px)`;
      });
      if (!morphing || !g || fly >= 0) return;

      // 1. The letters change shape and move to the logo, one shortly after the other.
      const done = t >= 0.999;
      LETTERS.forEach((_, i) => {
        const el = shapes.current[i];
        if (!el) return;
        if (done) {
          if (exact !== true) {
            el.setAttribute("d", LETTERS[i].exact);
            el.setAttribute("transform", `translate(${g.x} ${g.y}) scale(${g.k})`);
          }
          return;
        }
        // Each letter changes shape around its middle while that middle moves to its place. The & (to
        // become the N) starts right of where the N goes and the C left of where it goes, so they
        // swap sides: both first move sideways on their own lines, passing each other with room to
        // spare, and only then move up or down into the logo. No two letters ever cross.
        const a = i * 0.05;
        const b = 0.6 + i * 0.05;
        const u = smooth(ramp(t, a, b));
        const [ux, uy] =
          i === 2
            ? [smooth(ramp(t, 0.08, 0.42)), smooth(ramp(t, 0.4, b))]
            : i === 3
              ? [smooth(ramp(t, 0.1, 0.44)), smooth(ramp(t, 0.42, b))]
              : [u, u];
        const [sx, sy] = g.origin[i];
        const [cx, cy] = g.centre[i];
        const mx = sx + (cx - sx) * ux;
        const my = sy + (cy - sy) * uy;
        let d = "";
        g.from[i].forEach((src, c) => {
          // The extra outlines (the holes in &) close up twice as fast.
          const v = c === 0 ? u : Math.min(1, u * 2);
          const dst = c === 0 ? g.to[i] : null;
          for (let p = 0; p < POINTS; p++) {
            const ox = src[2 * p] - sx;
            const oy = src[2 * p + 1] - sy;
            const x = mx + ox + ((dst ? dst[2 * p] - cx : 0) - ox) * v;
            const y = my + oy + ((dst ? dst[2 * p + 1] - cy : 0) - oy) * v;
            d += `${p ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
          }
          d += "Z";
        });
        el.setAttribute("d", d);
        el.removeAttribute("transform");
      });
      exact = done;

      // 2. The badge sweeps in from the left, its edge at the same slant as the logo.
      const w = smooth(ramp(t, 0.62, 0.97));
      const h = LOGO_H * g.k;
      const from = g.x - 2; // the edge lies on the badge's left side: nothing covered yet
      const to = g.x + LOGO_W * g.k + SLANT * h + 2; // the edge has passed the bottom-right corner
      const top = from + (to - from) * w; // where the edge crosses the logo's top
      const far = 1e5;
      const at = (y: number) => top - SLANT * (y - g.y);
      cover.current?.setAttribute("d", `M${-far} ${-far}H${at(-far)}L${at(far)} ${far}H${-far}Z`);
      uncover.current?.setAttribute("d", `M${far} ${-far}H${at(-far)}L${at(far)} ${far}H${far}Z`);
    };

    const measure = () => {
      const el = h1.current;
      if (!el) return;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      const from: Float32Array[][] = [];
      for (let i = 0; i < LETTERS.length; i++) {
        const letter = letters.current[i];
        const base = baselines.current[i];
        if (!letter || !base) return;
        // Offsets ignore the lines' entrance transform (a transformed line can be the offsetParent).
        const ox = offsetIn(letter, el)[0];
        const oy = offsetIn(base, el)[1];
        from.push(
          LETTERS[i].from.map((c) => {
            const a = new Float32Array(c.length);
            for (let p = 0; p < c.length; p += 2) {
              a[p] = ox + (c[p] * fs) / 1000;
              a[p + 1] = oy + (c[p + 1] * fs) / 1000;
            }
            return a;
          }),
        );
      }
      // The logo: as big as LOGO_SIZE title caps, at most the title's width; left-aligned and
      // vertically in the middle of the three lines.
      const k = Math.min((LOGO_SIZE * FONT_CAP * fs) / LOGO_CAP, el.clientWidth / LOGO_W);
      const x = 0;
      const y = (el.clientHeight - LOGO_H * k) / 2;
      const to = LETTERS.map((l) => {
        const a = new Float32Array(l.to.length);
        for (let p = 0; p < l.to.length; p += 2) {
          a[p] = x + (l.to[p] / 10) * k;
          a[p + 1] = y + (l.to[p + 1] / 10) * k;
        }
        return a;
      });
      const middle = (a: Float32Array): [number, number] => {
        let sx = 0;
        let sy = 0;
        for (let p = 0; p < a.length; p += 2) {
          sx += a[p];
          sy += a[p + 1];
        }
        return [sx / POINTS, sy / POINTS];
      };
      const origin = from.map((outlines) => middle(outlines[0]));
      const box = el.getBoundingClientRect();
      const top = box.top + window.scrollY + y;
      const next = el.nextElementSibling?.getBoundingClientRect();
      const gap = next ? Math.max(0, next.top - (box.top + y + LOGO_H * k)) : 60;
      geo = { from, to, centre: to.map(middle), origin, x, y, k, top, gap };
      exact = null;
      badge.current?.setAttribute("transform", `translate(${x} ${y}) scale(${k})`);
      draw();
    };

    measure();
    const unsub = scrollY.on("change", draw);
    const ro = new ResizeObserver(measure);
    if (h1.current) ro.observe(h1.current);
    document.fonts?.ready.then(measure);
    document.fonts?.addEventListener("loadingdone", measure);
    window.addEventListener("resize", measure);
    return () => {
      unsub();
      ro.disconnect();
      document.fonts?.removeEventListener("loadingdone", measure);
      window.removeEventListener("resize", measure);
      root.removeAttribute(DOCKED);
    };
  }, [scrollY, enabled, portal]);

  const lineIn = (i: number) => ({
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1.1, ease: EASE, delay: 0.25 + i * 0.09 },
  });
  const rest = "inline-block whitespace-pre text-cream will-change-[transform,opacity]";
  const keeper = "inline-block text-blue";
  // A blue letter, with a zero-size box on its baseline to measure where the baseline is.
  const letter = (i: number, ch: string) => (
    <span ref={(el) => { letters.current[i] = el; }} className={keeper}>
      {ch}
      <span ref={(el) => { baselines.current[i] = el; }} className="inline-block h-0 w-0" />
    </span>
  );
  const word = (i: number, text: string) => (
    <span ref={(el) => { words.current[i] = el; }} className={rest}>
      {text}
    </span>
  );

  return (
    <h1
      ref={h1}
      aria-label={hero.title}
      data-hero-title
      className="text-display font-title relative flex flex-col text-[clamp(44px,13.4vw,64px)] sm:text-[clamp(50px,8.2vw,124px)] leading-[0.92]"
    >
      <motion.span className="flex" aria-hidden {...lineIn(0)}>
        {letter(0, "S")}
        {word(0, "tudents for")}
      </motion.span>
      <motion.span className="flex" aria-hidden {...lineIn(1)}>
        {letter(1, "I")}
        {word(1, "nnovation ")}
        {letter(2, "&")}
      </motion.span>
      <motion.span className="flex" aria-hidden {...lineIn(2)}>
        {letter(3, "C")}
        {word(2, "ooperation")}
      </motion.span>

      <svg
        ref={svg}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 size-full overflow-visible"
        style={{ visibility: "hidden" }}
      >
        <defs>
          {LETTERS.map((_, i) => (
            <path key={i} id={`${id}l${i}`} ref={(el) => { shapes.current[i] = el; }} fillRule="evenodd" />
          ))}
          <clipPath id={`${id}cover`}>
            <path ref={cover} />
          </clipPath>
          <clipPath id={`${id}uncover`}>
            <path ref={uncover} />
          </clipPath>
          <mask id={`${id}holes`} maskUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%">
            <rect x="-50%" y="-50%" width="200%" height="200%" fill="#fff" />
            {LETTERS.map((_, i) => (
              <use key={i} href={`#${id}l${i}`} fill="#000" />
            ))}
          </mask>
        </defs>
        {/* Where the badge hasn't come yet: blue letters. */}
        <g clipPath={`url(#${id}uncover)`} className="fill-blue">
          {LETTERS.map((_, i) => (
            <use key={i} href={`#${id}l${i}`} />
          ))}
        </g>
        {/* Where it has: the badge with the letters cut out, like the logo. */}
        <g clipPath={`url(#${id}cover)`}>
          <g mask={`url(#${id}holes)`}>
            <path ref={badge} d={BADGE} className="fill-blue" />
          </g>
        </g>
      </svg>

      {/* The finished logo on its way into the top bar: above everything, so outside this section. */}
      {portal &&
        createPortal(
          <div
            ref={flyer}
            aria-hidden
            className="pointer-events-none fixed left-0 top-0 z-[60] origin-top-left will-change-transform"
            style={{ width: BW, height: BH, visibility: "hidden" }}
          >
            <svg viewBox={`${BX} ${BY} ${BW} ${BH}`} preserveAspectRatio="none" className="size-full">
              <path d={LOGO_PATH} fillRule="evenodd" className="fill-blue" />
            </svg>
          </div>,
          portal,
        )}
    </h1>
  );
}

const noop = () => () => {};

type Rect = { x: number; y: number; w: number; h: number };

/** Where the logo is at progress u (0..1) of its flight from a to b, over `length` px of scrolling. */
function flight(a: Rect, b: Rect, length: number, u: number): Rect {
  const e = smoother(u);
  // Height: leaves moving up with the page (1 px per px scrolled, or slower if the way is short, so
  // it never overshoots), and arrives without speed (a cubic Hermite curve).
  const v = Math.min(1, (2.5 * (a.y - b.y)) / length) * length;
  const u2 = u * u;
  const u3 = u2 * u;
  const y = (2 * u3 - 3 * u2 + 1) * a.y - (u3 - 2 * u2 + u) * v + (3 * u2 - 2 * u3) * b.y;
  return { x: a.x + (b.x - a.x) * e, y, w: a.w + (b.w - a.w) * e, h: a.h + (b.h - a.h) * e };
}

/** The longest flight (in px of scrolling, at most 640) in which the text below the logo, coming up
 *  with the page, never reaches the logo. */
function flightLength(a: Rect, b: Rect, gap: number): number {
  for (let length = 640; length > 160; length -= 20) {
    let clear = true;
    for (let i = 1; i <= 24 && clear; i++) {
      const u = i / 24;
      const r = flight(a, b, length, u);
      const text = a.y + a.h + gap - u * length;
      // Once the text is under the top bar, it no longer matters.
      if (text > b.y + b.h + 8 && r.y + r.h > text - 4) clear = false;
    }
    if (clear) return length;
  }
  return 160;
}

/** Position of el inside root, from offsetLeft/offsetTop: layout only, without transforms. */
function offsetIn(el: HTMLElement, root: HTMLElement): [number, number] {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return [x, y];
}
