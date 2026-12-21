import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { scrollToB1Section } from "./B1Header";

const ASPECT_RATIO = 1024 / 546;

function B1ScrollExpandAbout({ reducedMotion, onOpenContact }) {
  const sectionRef = useRef(null);
  const bgImgRef = useRef(null);
  const mediaContainerRef = useRef(null);
  const mediaBlurRef = useRef(null);
  const mediaOverlayRef = useRef(null);
  const titleFirstRef = useRef(null);
  const titleRestRef = useRef(null);
  const dateTagRef = useRef(null);
  const scrollPromptRef = useRef(null);
  const mediaContentRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    let isMobile = window.innerWidth < 768;
    let rafId = 0;

    const applyFrame = (progress) => {
      const startW = isMobile ? 320 : 340;
      const startH = isMobile ? 420 : 440;

      const maxWByViewport = window.innerWidth * 0.94;
      const maxWByHeight = window.innerHeight * 0.86 * ASPECT_RATIO;
      const endW = Math.min(maxWByViewport, maxWByHeight);
      const endH = endW / ASPECT_RATIO;

      const currentW = startW + progress * (endW - startW);
      const currentH = startH + progress * (endH - startH);
      const textTranslateX = (progress * (isMobile ? 180 : 150)).toFixed(1);

      const mediaBlur = mediaBlurRef.current;
      if (mediaBlur) {
        if (progress < 0.45) {
          mediaBlur.style.visibility = "visible";
          mediaBlur.style.opacity = Math.max(0, 1 - progress * 2.3).toFixed(3);
        } else {
          mediaBlur.style.opacity = "0";
          mediaBlur.style.visibility = "hidden";
        }
      }

      const mediaContainer = mediaContainerRef.current;
      if (mediaContainer) {
        mediaContainer.style.width = `${currentW.toFixed(1)}px`;
        mediaContainer.style.height = `${currentH.toFixed(1)}px`;
        const borderOpacity = (0.1 + (1 - progress) * 0.25).toFixed(2);
        mediaContainer.style.borderColor = `rgba(255, 255, 255, ${borderOpacity})`;
      }

      if (bgImgRef.current) {
        bgImgRef.current.style.opacity = Math.max(0, 1 - progress * 1.3).toFixed(
          3,
        );
      }

      if (mediaOverlayRef.current) {
        mediaOverlayRef.current.style.opacity = Math.max(
          0.3,
          0.8 - progress * 0.4,
        ).toFixed(3);
      }

      const titleOpacity = Math.max(0, 1 - progress * 1.6).toFixed(3);
      if (titleFirstRef.current) {
        titleFirstRef.current.style.transform = `translateX(-${textTranslateX}vw) translateZ(0)`;
        titleFirstRef.current.style.opacity = titleOpacity;
      }
      if (titleRestRef.current) {
        titleRestRef.current.style.transform = `translateX(${textTranslateX}vw) translateZ(0)`;
        titleRestRef.current.style.opacity = titleOpacity;
      }

      const subOpacity = Math.max(0, 1 - progress * 2.8).toFixed(3);
      if (dateTagRef.current) {
        dateTagRef.current.style.transform = `translateX(-${textTranslateX}vw)`;
        dateTagRef.current.style.opacity = subOpacity;
      }
      if (scrollPromptRef.current) {
        scrollPromptRef.current.style.transform = `translateX(${textTranslateX}vw)`;
        scrollPromptRef.current.style.opacity = subOpacity;
      }

      const mediaContent = mediaContentRef.current;
      if (mediaContent) {
        if (progress >= 0.85) {
          const contentFade = Math.min(1, (progress - 0.85) / 0.15);
          mediaContent.style.opacity = contentFade.toFixed(3);
          mediaContent.style.pointerEvents =
            contentFade > 0.5 ? "auto" : "none";
          mediaContent.style.transform = `translateY(${((1 - contentFade) * 12).toFixed(1)}px)`;
        } else {
          mediaContent.style.opacity = "0";
          mediaContent.style.pointerEvents = "none";
          mediaContent.style.transform = "translateY(15px)";
        }
      }
    };

    const renderFrame = () => {
      rafId = 0;
      if (reducedMotion) {
        applyFrame(1);
        return;
      }

      const rect = section.getBoundingClientRect();
      const totalDist = section.offsetHeight - window.innerHeight;
      if (totalDist <= 0) return;

      const scrolled = -rect.top;
      let target = 0;
      if (scrolled > 0) {
        const rawRatio = scrolled / totalDist;
        target = Math.min(Math.max(rawRatio / 0.9, 0), 1);
      }
      applyFrame(target);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onResize = () => {
      isMobile = window.innerWidth < 768;
      renderFrame();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    renderFrame();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="b1-about-scene"
      aria-label="About Gilang Faid"
      className="relative w-full bg-[#0D0D0D] text-white"
      style={{ minHeight: reducedMotion ? "100dvh" : "200vh" }}
    >
      <div className="b1-about-transition" aria-hidden="true" />
      <div className="sticky top-0 w-full h-[100dvh] overflow-hidden flex flex-col items-center justify-start z-10">
        <div
          ref={bgImgRef}
          className="absolute inset-0 z-0 h-full w-full pointer-events-none transition-opacity duration-150 ease-out"
          style={{ willChange: "opacity", transform: "translateZ(0)" }}
        >
          <img
            src="/images/b1/about-starry-castle.jpg"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/25" />
        </div>

        <div className="container mx-auto flex flex-col items-center justify-start relative z-10 w-full h-full">
          <div className="flex flex-col items-center justify-center w-full h-[100dvh] relative">
            <div
              ref={mediaContainerRef}
              className="absolute z-0 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rounded-2xl overflow-hidden shadow-2xl transition-none bg-[#07090E]"
              style={{
                width: "340px",
                height: "440px",
                maxWidth: "95vw",
                maxHeight: "85vh",
                boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.9)",
                border: "1px solid rgba(255,255,255,0.35)",
                willChange: "width, height",
                backfaceVisibility: "hidden",
              }}
            >
              <div className="relative w-full h-full overflow-hidden rounded-xl flex items-center justify-center bg-[#07090E]">
                <img
                  src="/images/b1/about-floating-light.png"
                  alt="Gilang Faid — Curiosity and digital craft"
                  className="w-full h-full object-cover rounded-xl transition-none"
                  style={{
                    transform: "scale(1.02) translateZ(0)",
                    transformOrigin: "center",
                    backfaceVisibility: "hidden",
                  }}
                />
                <img
                  ref={mediaBlurRef}
                  src="/images/b1/about-floating-light.png"
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover rounded-xl transition-none pointer-events-none"
                  style={{
                    filter: "blur(18px)",
                    transform: "scale(1.08) translateZ(0)",
                    transformOrigin: "center",
                    opacity: 1,
                    willChange: "opacity",
                    backfaceVisibility: "hidden",
                  }}
                />
                <div
                  ref={mediaOverlayRef}
                  className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/85 rounded-xl transition-opacity duration-150 pointer-events-none"
                />

                <div
                  ref={mediaContentRef}
                  className="absolute inset-0 z-20 flex flex-col justify-between p-5 sm:p-7 md:p-9 pointer-events-none opacity-0 transition-all duration-300 select-none"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-white/10 pb-3">
                    <h2 className="text-xs sm:text-sm md:text-base font-extrabold uppercase tracking-tight text-white max-w-xl">
                      CURIOSITY IS WHERE IT ALL BEGINS — BUILDING APPLICATIONS
                      FROM THE GROUND UP
                    </h2>
                    <span className="text-[10px] font-mono tracking-wider uppercase text-neutral-400 shrink-0">
                      PONOROGO, INDONESIA &bull; GRADE 11 RPL
                    </span>
                  </div>

                  <div className="flex-1 pointer-events-none min-h-[120px] md:min-h-[180px]" />

                  <div className="pt-3 border-t border-white/10 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="max-w-xl space-y-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[10px] font-bold tracking-widest uppercase text-neutral-300">
                          THE PERSON BEHIND THE CODE
                        </span>
                        <div className="h-px bg-white/15 w-6" />
                        <span className="text-[10px] font-mono tracking-widest uppercase text-neutral-400">
                          WEB &bull; MOBILE &bull; FRONTEND &bull; PENETRATION
                          TESTING
                        </span>
                      </div>
                      <p className="text-xs sm:text-[12px] font-medium leading-relaxed tracking-wider uppercase text-neutral-300">
                        I BECAME INTERESTED IN COMPUTERS IN JUNIOR HIGH,
                        TINKERING WITH A PERSONAL BLOG AND WONDERING HOW A
                        WEBPAGE COULD FEEL ALIVE. THAT CURIOSITY LED ME TO
                        SOFTWARE ENGINEERING AT SMK PGRI 2 PONOROGO.
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 pt-1 md:pt-0">
                      <button
                        type="button"
                        onClick={onOpenContact}
                        className="pointer-events-auto px-5 py-2.5 rounded-full bg-white text-black hover:bg-neutral-200 text-xs font-bold tracking-wider uppercase transition-all duration-200 inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>GET IN TOUCH</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </button>
                      <a
                        href="#b1-skills"
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToB1Section("b1-skills", reducedMotion);
                        }}
                        className="pointer-events-auto px-5 py-2.5 rounded-full border border-neutral-500 hover:border-white text-white text-xs font-bold tracking-wider uppercase transition-all duration-200 no-underline"
                      >
                        SKILLS
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="flex items-center justify-center text-center gap-2 sm:gap-4 w-full relative z-10 pointer-events-none flex-col"
              style={{
                willChange: "transform",
                backfaceVisibility: "hidden",
              }}
            >
              <span
                ref={titleFirstRef}
                aria-hidden="true"
                className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white uppercase tracking-tight transition-none drop-shadow-2xl"
                style={{ willChange: "transform, opacity" }}
              >
                ABOUT
              </span>
              <span
                ref={titleRestRef}
                aria-hidden="true"
                className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white uppercase tracking-tight transition-none drop-shadow-2xl"
                style={{ willChange: "transform, opacity" }}
              >
                ME
              </span>
            </div>

            <div className="flex flex-col items-center text-center relative z-10 mt-6 pointer-events-none">
              <p
                ref={dateTagRef}
                className="text-lg md:text-xl text-neutral-300 font-semibold tracking-wider uppercase transition-none drop-shadow"
              >
                BACKGROUND &amp; VISION
              </p>
              <p
                ref={scrollPromptRef}
                className="text-neutral-400 font-medium text-xs tracking-widest uppercase transition-none mt-1 drop-shadow"
              >
                SCROLL TO EXPAND
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default B1ScrollExpandAbout;
