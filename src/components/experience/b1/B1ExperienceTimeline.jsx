import { useEffect, useRef, useState } from "react";
import { educationData, languageList, missions } from "../../../data/portfolio";

const CHAPTER_METADATA = [
  {
    key: "mi",
    eyebrow: "EARLY CURIOSITY",
    headingTop: "MI MA'ARIF",
    headingBottom: "MAYAK",
    badge: "ELEMENTARY",
    highlights: [
      { label: "FOUNDATION", text: "Active in computer extracurricular program" },
      { label: "EXPLORATION", text: "First hands-on experience with desktop tools" },
      { label: "MINDSET", text: "Built early curiosity for how software works" },
    ],
  },
  {
    key: "mts",
    eyebrow: "SELF-TAUGHT PRACTICE",
    headingTop: "MTS DARUL",
    headingBottom: "HUDA MAYAK",
    badge: "JUNIOR HIGH",
    highlights: [
      { label: "FIRST SPARK", text: "Tinkered with personal blogs and web markup" },
      { label: "SELF-STUDY", text: "Learned HTML, CSS, and JS via video tutorials" },
      { label: "CHARACTER", text: "Focused on discipline, manners, and teamwork" },
    ],
  },
  {
    key: "smk",
    eyebrow: "FORMAL ENGINEERING",
    headingTop: "SMK PGRI 2",
    headingBottom: "PONOROGO",
    badge: "GRADE 11 RPL",
    highlights: [
      { label: "CORE STACK", text: `Building with ${languageList.join(", ")}` },
      { label: "FOCUS", text: "Frontend craft, mobile apps & penetration testing" },
      { label: "VISION", text: missions[0] },
    ],
  },
];

const JOURNEY_CHAPTERS = [...educationData]
  .reverse()
  .map((item, idx) => ({
    ...item,
    ...(CHAPTER_METADATA[idx] || CHAPTER_METADATA[CHAPTER_METADATA.length - 1]),
  }));

const JUMP_TARGETS = [
  { label: "INTRO", progress: 0 },
  { label: "2016–2022", progress: 0.34 },
  { label: "2022–2025", progress: 0.67 },
  { label: "2025–NOW", progress: 0.98 },
];

function B1ExperienceTimeline({ reducedMotion }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const tickerTopRef = useRef(null);
  const tickerBottomRef = useRef(null);
  const hudProgressRef = useRef(null);
  const dateBgRefs = useRef([]);
  const [phaseLabel, setPhaseLabel] = useState("ORIGIN & FOUNDATIONS");
  const [activeJump, setActiveJump] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return undefined;

    if (reducedMotion) {
      stage.style.transform = "none";
      return undefined;
    }

    let totalDist = Math.max(1, section.offsetHeight - window.innerHeight);
    let maxTranslate = Math.max(0, stage.scrollWidth - window.innerWidth);
    let currentX = 0;
    let targetX = 0;
    let currentP = 0;
    let targetP = 0;
    let rafId = 0;

    const recalc = () => {
      totalDist = Math.max(1, section.offsetHeight - window.innerHeight);
      maxTranslate = Math.max(0, stage.scrollWidth - window.innerWidth);
    };

    const tick = () => {
      rafId = 0;
      currentP += (targetP - currentP) * 0.09;
      currentX += (targetX - currentX) * 0.09;

      stage.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;

      dateBgRefs.current.forEach((el) => {
        if (!el) return;
        const offset = -currentX * 0.14;
        el.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      });

      if (tickerTopRef.current) {
        tickerTopRef.current.style.transform = `translate3d(${(currentX * 0.32).toFixed(2)}px, 0, 0)`;
      }
      if (tickerBottomRef.current) {
        tickerBottomRef.current.style.transform = `translate3d(${(-currentX * 0.24).toFixed(2)}px, 0, 0)`;
      }
      if (hudProgressRef.current) {
        hudProgressRef.current.style.width = `${(currentP * 100).toFixed(1)}%`;
      }

      if (currentP < 0.22) {
        setPhaseLabel("ORIGIN & FOUNDATIONS");
        setActiveJump(0);
      } else if (currentP < 0.52) {
        setPhaseLabel("2016 — 2022 · ELEMENTARY");
        setActiveJump(1);
      } else if (currentP < 0.82) {
        setPhaseLabel("2022 — 2025 · JUNIOR HIGH");
        setActiveJump(2);
      } else {
        setPhaseLabel("2025 — PRESENT · VOCATIONAL HIGH");
        setActiveJump(3);
      }

      if (
        Math.abs(targetX - currentX) > 0.15 ||
        Math.abs(targetP - currentP) > 0.001
      ) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const scrolled = -rect.top;
      targetP = Math.min(Math.max(scrolled / totalDist, 0), 1);
      targetX = -targetP * maxTranslate;
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      recalc();
      onScroll();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    recalc();
    onScroll();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [reducedMotion]);

  const handleJump = (progress) => {
    const section = sectionRef.current;
    if (!section) return;
    const totalDist = Math.max(0, section.offsetHeight - window.innerHeight);
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: sectionTop + progress * totalDist,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="b1-journey"
      data-purpose="experience-section"
      aria-label="Learning journey"
      className="b1-journey-section relative w-full bg-[#070709] text-white overflow-visible"
      style={{ height: reducedMotion ? "auto" : "300vh" }}
    >
      <div className="b1-exp-sticky-viewport sticky top-0 w-full h-[100dvh] overflow-hidden bg-[#070709] flex flex-col justify-between select-none">
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
        </div>

        <div className="absolute inset-0 flex flex-col justify-around pointer-events-none overflow-hidden opacity-[0.035]">
          <div
            ref={tickerTopRef}
            className="whitespace-nowrap font-black uppercase text-[14vw] tracking-tighter will-change-transform leading-none"
          >
            SOFTWARE ENGINEERING &nbsp;&nbsp; FRONTEND &amp; MOBILE &nbsp;&nbsp;
            SOFTWARE ENGINEERING &nbsp;&nbsp; FRONTEND &amp; MOBILE
          </div>
          <div
            ref={tickerBottomRef}
            className="whitespace-nowrap font-black uppercase text-[14vw] tracking-tighter will-change-transform leading-none"
          >
            2016 — PRESENT &nbsp;&nbsp; CURIOSITY TO PRACTICE &nbsp;&nbsp; 2016
            — PRESENT &nbsp;&nbsp; CURIOSITY TO PRACTICE
          </div>
        </div>

        <header className="relative z-30 w-full px-6 md:px-14 pt-6 pb-4 flex items-center justify-between border-b border-white/[0.08] backdrop-blur-md bg-[#070709]/80">
          <span className="text-[11px] font-semibold tracking-widest uppercase text-neutral-400">
            {phaseLabel}
          </span>
          <div className="flex items-center gap-3">
            <div className="w-24 sm:w-36 h-[2px] bg-white/10 rounded-full overflow-hidden">
              <div
                ref={hudProgressRef}
                className="h-full bg-white transition-all duration-75 w-0"
              />
            </div>
          </div>
        </header>

        <div className="relative z-20 flex-1 w-full overflow-hidden flex items-center">
          <div
            ref={stageRef}
            className="b1-exp-horizontal-stage flex items-center h-full will-change-transform transition-none"
            style={{ width: reducedMotion ? "100%" : "380vw" }}
          >
            <div className="b1-exp-panel flex-shrink-0 w-[95vw] md:w-[85vw] px-8 md:px-16 lg:px-24 flex flex-col justify-center">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-white/[0.04] text-[10px] font-semibold tracking-widest uppercase text-neutral-300 mb-6">
                  <span>LEARNING IN PROGRESS</span>
                </div>
                <h2 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black uppercase tracking-tight text-white leading-[0.88] mb-8">
                  THE PATH
                  <br />
                  SO FAR
                </h2>
                <p className="text-base sm:text-lg md:text-xl text-neutral-300 leading-relaxed max-w-xl font-normal">
                  From early computer curiosity in elementary school to
                  software engineering projects in Ponorogo.
                </p>
              </div>
            </div>

            {JOURNEY_CHAPTERS.map((chapter, index) => (
              <div
                key={chapter.school}
                className="b1-exp-panel relative flex-shrink-0 w-[100vw] md:w-[98vw] px-8 md:px-16 lg:px-24 flex flex-col justify-center"
              >
                <div
                  ref={(el) => {
                    dateBgRefs.current[index] = el;
                  }}
                  className="b1-exp-date-bg absolute -top-8 right-10 md:right-24 text-[11vw] md:text-[13vw] font-black uppercase text-white/[0.04] tracking-tighter select-none pointer-events-none will-change-transform"
                >
                  {chapter.period}
                </div>

                <div className="relative z-10 max-w-4xl">
                  <div className="flex flex-wrap items-center gap-4 mb-4">
                    <span className="text-xs font-semibold tracking-widest uppercase text-neutral-400">
                      {chapter.period}
                    </span>
                    <span className="h-[1px] w-12 bg-white/20" />
                    <span className="text-xs font-bold tracking-widest uppercase text-white">
                      {chapter.eyebrow}
                    </span>
                    <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full border border-white/20 text-[10px] font-semibold uppercase text-neutral-300">
                      {chapter.badge}
                    </span>
                  </div>

                  <h3 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tight text-white leading-[0.92] mb-6">
                    {chapter.headingTop}
                    <br />
                    {chapter.headingBottom}
                  </h3>

                  <p className="text-sm sm:text-base md:text-lg text-neutral-300 leading-relaxed max-w-2xl mb-8">
                    {chapter.detail}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-white/10 max-w-3xl mb-6">
                    {chapter.highlights.map((item) => (
                      <div key={item.label}>
                        <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">
                          {item.label}
                        </div>
                        <div className="text-xs sm:text-sm text-neutral-200 font-medium leading-snug">
                          {item.text}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <footer className="relative z-30 w-full px-6 md:px-14 py-4 flex items-center justify-between border-t border-white/[0.08] backdrop-blur-md bg-[#070709]/80">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {JUMP_TARGETS.map((btn, idx) => {
              const isCurrent = activeJump === idx;
              return (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => handleJump(btn.progress)}
                  className={`text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-md border transition-all cursor-pointer ${
                    isCurrent
                      ? "text-white bg-white/20 border-white/40"
                      : "text-neutral-500 border-white/10 hover:text-white hover:border-white/25"
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
          <span className="hidden sm:inline text-[10px] font-mono tracking-widest uppercase text-neutral-500">
            SCROLL TO NAVIGATE
          </span>
        </footer>
      </div>
    </section>
  );
}

export default B1ExperienceTimeline;
