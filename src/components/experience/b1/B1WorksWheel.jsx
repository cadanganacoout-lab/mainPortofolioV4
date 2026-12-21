import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowLeftRight, ArrowRight } from "lucide-react";

const STEP_DEG = 40;
const DRUM_RADIUS_FACTOR = 2.22;
const LENS_FACTOR = 2.7;
const RING_RADIUS_FACTOR = 1.14;
const BOW_FACTOR = 1.82;
const CULL_LIMIT = 1.6;
const CARD_RATIO = 1.45;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const toRad = (deg) => (deg * Math.PI) / 180;

function B1WorksWheel({
  items,
  label = "Works '26",
  onSelect,
  reducedMotion,
  clickToExpand = false,
  scrollDriven = false,
}) {
  const stageRef = useRef(null);
  const wheelRef = useRef(null);
  const labelRef = useRef(null);
  const titleRef = useRef(null);
  const cardRefs = useRef([]);
  const [active, setActive] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  const engineRef = useRef({
    turn: 0,
    target: 0,
    active: 0,
    expanded: false,
    dragDelta: 0,
    to: () => {},
  });

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || !items.length) return undefined;

    const last = Math.max(items.length - 1, 0);
    const state = engineRef.current;
    state.turn = scrollDriven ? 1 : 0;
    state.target = scrollDriven ? 1 : 0;
    state.active = 0;
    state.expanded = scrollDriven;
    setActive(0);
    setIsExpanded(scrollDriven);

    let dims = {
      w: stageEl.clientWidth || 800,
      h: stageEl.clientHeight || 600,
    };

    const getMetrics = () => {
      const cardW = Math.min(dims.h * 0.38 * CARD_RATIO, dims.w * 0.34);
      const cardH = cardW / CARD_RATIO;
      const drumR = cardH * DRUM_RADIUS_FACTOR;
      const ringR = cardH * RING_RADIUS_FACTOR;
      const ringScale = clamp(
        (((2 * Math.PI * ringR) / items.length) * 0.82) / (cardW || 1),
        0.16,
        1,
      );
      return {
        cardW,
        cardH,
        drumR,
        ringR,
        ringScale,
        bow: cardH * BOW_FACTOR,
        depth: cardH * LENS_FACTOR,
        titlePx: Math.max(22, cardH * 0.115),
      };
    };

    let metrics = getMetrics();

    const applyLayout = () => {
      metrics = getMetrics();
      stageEl.style.perspective = `${metrics.depth}px`;
      cardRefs.current.forEach((card) => {
        if (!card) return;
        card.style.width = `${metrics.cardW}px`;
        card.style.height = `${metrics.cardH}px`;
        card.style.marginLeft = `${-metrics.cardW / 2}px`;
        card.style.marginTop = `${-metrics.cardH / 2}px`;
      });
      if (labelRef.current) labelRef.current.style.fontSize = `${metrics.titlePx}px`;
      if (titleRef.current) {
        titleRef.current.style.fontSize = `${metrics.titlePx * 0.88}px`;
      }
    };

    applyLayout();

    const ro = new ResizeObserver(() => {
      dims = {
        w: stageEl.clientWidth || 800,
        h: stageEl.clientHeight || 600,
      };
      applyLayout();
    });
    ro.observe(stageEl);

    const to = (next) => {
      state.target = clamp(next, 0, last + 1);
    };
    state.to = to;

    const syncFromScroll = () => {
      if (!scrollDriven) return;
      const section = stageEl.closest("[data-scroll-driven]");
      if (!section) return;
      const scrollRange = section.offsetHeight - window.innerHeight;
      const progress =
        scrollRange > 0
          ? clamp(-section.getBoundingClientRect().top / scrollRange, 0, 1)
          : 0;
      to(1 + progress * last);
    };

    if (scrollDriven) {
      syncFromScroll();
      window.addEventListener("scroll", syncFromScroll, { passive: true });
      window.addEventListener("resize", syncFromScroll, { passive: true });
    }

    let settleTimer = 0;
    const onWheel = (e) => {
      if (clickToExpand) return;
      if (e.ctrlKey) return;
      if (!e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const delta = e.shiftKey ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 1) return;
      const next = state.target + delta / 900;
      if (next <= 0 || next >= last + 1) return;
      e.preventDefault();
      to(next);
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        to(Math.round(state.target));
      }, 140);
    };

    let pointerDown = false;
    let startY = 0;

    const onPointerDown = (e) => {
      if (clickToExpand || scrollDriven) return;
      pointerDown = true;
      startY = e.clientY;
      state.dragDelta = 0;
      try {
        stageEl.setPointerCapture(e.pointerId);
      } catch {
        // ignore capture failure
      }
    };

    const onPointerMove = (e) => {
      if (!pointerDown) return;
      const diff = startY - e.clientY;
      state.dragDelta += Math.abs(diff);
      to(state.target + diff / 420);
      startY = e.clientY;
    };

    const onPointerUp = (e) => {
      if (!pointerDown) return;
      pointerDown = false;
      try {
        stageEl.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (state.target > 1) {
        to(Math.round(state.target));
      }
    };

    const onPointerCancel = (e) => {
      if (!pointerDown) return;
      pointerDown = false;
      state.dragDelta = 0;
      to(state.turn);
      try {
        stageEl.releasePointerCapture(e.pointerId);
      } catch {
        // The browser may already have released the pointer capture.
      }
    };

    const onKeyDown = (e) => {
      if (scrollDriven) return;
      if (clickToExpand) {
        if (!state.expanded) return;
        const direction =
          e.key === "ArrowDown" || e.key === "ArrowRight"
            ? 1
            : e.key === "ArrowUp" || e.key === "ArrowLeft"
              ? -1
              : 0;
        if (!direction) return;
        e.preventDefault();
        const currentIndex = clamp(Math.round(state.target - 1), 0, last);
        to(clamp(currentIndex + direction, 0, last) + 1);
        return;
      }

      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        to(Math.round(state.target) + 1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        to(Math.round(state.target) - 1);
      }
    };

    stageEl.addEventListener("wheel", onWheel, { passive: false });
    stageEl.addEventListener("pointerdown", onPointerDown);
    stageEl.addEventListener("pointermove", onPointerMove);
    stageEl.addEventListener("pointerup", onPointerUp);
    stageEl.addEventListener("pointercancel", onPointerCancel);
    stageEl.addEventListener("keydown", onKeyDown);

    let running = true;
    let rafId = 0;

    const draw = () => {
      if (!running) return;
      rafId = window.requestAnimationFrame(draw);

      const gap = state.target - state.turn;
      if (Math.abs(gap) < 0.0005) {
        state.turn = state.target;
      } else {
        state.turn += gap * (reducedMotion ? 1 : 0.12);
      }

      const t = state.turn;
      const m = clamp(t, 0, 1);
      const expanded = t >= 0.995;
      if (state.expanded !== expanded) {
        state.expanded = expanded;
        setIsExpanded(expanded);
      }
      const pos = Math.max(0, t - 1);
      const { ringR, ringScale, drumR, bow } = metrics;

      if (wheelRef.current) {
        wheelRef.current.style.transform = `translateZ(${-m * drumR}px)`;
      }

      for (let i = 0; i < items.length; i++) {
        const d = i - pos;
        const drumDeg = d * STEP_DEG;
        const ringDeg = d * (360 / items.length);
        const bowX = -bow * (1 - Math.cos(toRad(drumDeg)));
        const titleClearance =
          Math.min(dims.w * 0.14, 220) * clamp(1 - Math.abs(d), 0, 1) * m;
        const card = cardRefs.current[i];
        if (card) {
          card.style.transform =
            `translateX(${m * bowX + titleClearance}px)` +
            ` rotateZ(${(1 - m) * ringDeg}deg) translateY(${-(1 - m) * ringR}px)` +
            ` rotateX(${m * drumDeg}deg) translateZ(${m * drumR}px)`;
          card.style.opacity = m > 0.5 && Math.abs(d) > CULL_LIMIT ? "0" : "1";
          card.style.zIndex = String(Math.round(100 - Math.abs(d) * 2));

          const face = card.firstElementChild;
          if (face) {
            face.style.transform = `scale(${lerp(ringScale, 1, m)})`;
          }
        }
      }

      if (labelRef.current) labelRef.current.style.opacity = String(1 - m);
      if (titleRef.current) titleRef.current.style.opacity = String(m);

      const near = clamp(Math.round(pos), 0, last);
      if (near !== state.active) {
        state.active = near;
        setActive(near);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      running = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      ro.disconnect();
      stageEl.removeEventListener("wheel", onWheel);
      stageEl.removeEventListener("pointerdown", onPointerDown);
      stageEl.removeEventListener("pointermove", onPointerMove);
      stageEl.removeEventListener("pointerup", onPointerUp);
      stageEl.removeEventListener("pointercancel", onPointerCancel);
      stageEl.removeEventListener("keydown", onKeyDown);
      if (scrollDriven) {
        window.removeEventListener("scroll", syncFromScroll);
        window.removeEventListener("resize", syncFromScroll);
      }
    };
  }, [clickToExpand, items, reducedMotion, scrollDriven]);

  const last = Math.max(items.length - 1, 0);
  if (reducedMotion) {
    if (clickToExpand && isExpanded) {
      const currentItem = items[active] || items[0];
      return (
        <section
          aria-label={label}
          className="grid h-full min-h-[24rem] grid-cols-1 place-content-center justify-items-center gap-6 bg-transparent px-6 text-neutral-900"
        >
          <button
            type="button"
            onClick={() => setIsExpanded(false)}
            className="text-xs font-mono uppercase tracking-wider text-neutral-500 underline underline-offset-4"
          >
            All milestones
          </button>
          <button
            type="button"
            onClick={() =>
              setActive((index) => clamp(index - 1, 0, last))
            }
            aria-label="Previous milestone"
            className="absolute left-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-neutral-300 bg-white"
          >
            <ArrowLeft size={16} aria-hidden="true" />
          </button>
          <img
            src={currentItem.image || currentItem.src}
            alt={currentItem.title}
            className="max-h-[55vh] w-full max-w-3xl rounded-xl object-contain shadow-xl"
          />
          <h2 className="text-center text-xl font-black uppercase">
            {currentItem.title}
          </h2>
          <button
            type="button"
            onClick={() =>
              setActive((index) => clamp(index + 1, 0, last))
            }
            aria-label="Next milestone"
            className="absolute right-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-neutral-300 bg-white"
          >
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </section>
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((item, idx) => (
          <button
            key={item.id || item.title}
            type="button"
            onClick={() => {
              setActive(idx);
              if (clickToExpand) setIsExpanded(true);
              onSelect?.(idx, item);
            }}
            className="group text-left rounded-2xl border border-neutral-300 bg-white overflow-hidden hover:border-black transition cursor-pointer"
          >
            <img
              src={item.image || item.src}
              alt={item.title}
              className="w-full aspect-[1.45] object-cover grayscale"
            />
            <div className="p-3.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                {item.category}
              </p>
              <h3 className="text-xs font-bold text-neutral-900 mt-1">
                {item.title}
              </h3>
            </div>
          </button>
        ))}
      </div>
    );
  }

  const currentItem = items[active] || items[0];

  return (
    <section
      aria-label={label}
      className="relative w-full h-full min-h-[24rem] overflow-hidden select-none bg-transparent text-neutral-900"
    >
      <div
        ref={stageRef}
        tabIndex={0}
        role="listbox"
        aria-label={label}
        aria-activedescendant={`b1-wheel-item-${active}`}
        className="absolute inset-0 cursor-grab touch-pan-y outline-none focus-visible:outline-2 focus-visible:outline-neutral-900 focus-visible:-outline-offset-4 active:cursor-grabbing"
      >
        <div
          ref={wheelRef}
          className="absolute top-1/2 left-1/2 pointer-events-none"
          style={{ transformStyle: "preserve-3d" }}
        >
          {items.map((item, idx) => (
            <div
              key={item.id || item.title}
              id={`b1-wheel-item-${idx}`}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              role="option"
              aria-selected={idx === active}
              onClick={() => {
                if (scrollDriven) return;
                if (engineRef.current.dragDelta > 6) return;
                if (clickToExpand) {
                  if (
                    engineRef.current.expanded &&
                    engineRef.current.active === idx
                  ) {
                    engineRef.current.to(0);
                  } else {
                    engineRef.current.to(idx + 1);
                  }
                  return;
                }
                if (engineRef.current.active === idx && engineRef.current.turn > 0.6) {
                  onSelect?.(idx, item);
                } else {
                  engineRef.current.to(idx + 1);
                }
              }}
              className={`group absolute pointer-events-auto [backface-visibility:hidden] ${
                scrollDriven ? "cursor-default" : "cursor-pointer"
              }`}
              style={{
                transformStyle: "preserve-3d",
                willChange: "transform, opacity",
              }}
            >
              <div
                className="relative block w-full h-full overflow-hidden rounded-2xl bg-white border border-neutral-300/80 shadow-[0_20px_45px_-15px_rgba(0,0,0,0.12),0_4px_12px_rgba(0,0,0,0.06)] transition-all duration-300 hover:shadow-[0_28px_50px_-10px_rgba(0,0,0,0.22)] hover:border-neutral-500"
                style={{
                  willChange: "transform",
                  transformOrigin: "center center",
                }}
              >
                <img
                  src={item.image || item.src}
                  alt={item.title}
                  draggable={false}
                  className="w-full h-full object-cover select-none pointer-events-none"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <div className="pointer-events-none absolute left-3.5 bottom-3.5 right-3.5 flex items-center">
                  <span className="text-[11px] font-mono tracking-wider text-white drop-shadow-sm font-semibold truncate max-w-full">
                    {item.title}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        ref={labelRef}
        className={`pointer-events-none absolute inset-0 grid place-items-center tracking-tight font-black uppercase text-center text-neutral-900 select-none z-10 transition-opacity duration-300 ${
          scrollDriven ? "opacity-0" : ""
        }`}
      >
        {label}
      </div>

      <div
        ref={titleRef}
        className={`pointer-events-none absolute top-1/2 left-[5%] md:left-[7%] -translate-y-1/2 tracking-tight font-black uppercase text-neutral-900 select-none z-10 max-w-[38%] leading-[1.05] ${
          scrollDriven ? "opacity-100" : "opacity-0"
        }`}
      >
        {currentItem?.title || ""}
      </div>

      <ol className="text-neutral-500 absolute top-[7%] right-[3%] text-right leading-[1.75] z-20 space-y-0.5 select-none font-mono">
        {items.map((item, idx) => (
          <li key={item.id || item.title}>
            <button
              type="button"
              onClick={() => engineRef.current.to(idx + 1)}
              disabled={scrollDriven}
              className={`cursor-pointer transition-all duration-200 text-[11px] md:text-xs tracking-wider outline-none block ml-auto ${
                idx === active
                  ? "text-neutral-900 font-bold scale-105 underline decoration-2 underline-offset-4"
                  : "text-neutral-400 hover:text-neutral-900"
              }`}
            >
              {item.title}
            </button>
          </li>
        ))}
      </ol>

      {!clickToExpand && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (clickToExpand) {
                const index = clamp(
                  Math.round(engineRef.current.target - 1),
                  0,
                  last,
                );
                engineRef.current.to(clamp(index - 1, 0, last) + 1);
                return;
              }
              engineRef.current.to(
                Math.max(0, Math.round(engineRef.current.target) - 1),
              );
            }}
            aria-label="Previous item"
            className="w-8 h-8 rounded-full bg-white/95 border border-neutral-300 hover:border-black flex items-center justify-center text-neutral-800 shadow-sm cursor-pointer"
          >
            <ArrowLeft size={14} aria-hidden="true" />
          </button>

          <div className="pointer-events-none flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-neutral-200 shadow-sm backdrop-blur-md text-[10px] md:text-[11px] font-mono text-neutral-600 uppercase tracking-wider">
            <ArrowLeftRight size={12} className="text-neutral-500" aria-hidden="true" />
            <span>
              {clickToExpand ? "CLICK A PHOTO TO SWITCH" : "DRAG OR USE ARROWS"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (clickToExpand) {
                const index = clamp(
                  Math.round(engineRef.current.target - 1),
                  0,
                  last,
                );
                engineRef.current.to(clamp(index + 1, 0, last) + 1);
                return;
              }
              engineRef.current.to(
                Math.min(last + 1, Math.round(engineRef.current.target) + 1),
              );
            }}
            aria-label="Next item"
            className="w-8 h-8 rounded-full bg-white/95 border border-neutral-300 hover:border-black flex items-center justify-center text-neutral-800 shadow-sm cursor-pointer"
          >
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}

export default B1WorksWheel;
