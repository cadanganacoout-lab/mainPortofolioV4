import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { scrollToB1Section } from "./B1Header";

const HERO_DISCIPLINES = [
  { label: "FRONTEND", skillIndex: 0 },
  { label: "BACKEND", skillIndex: 1 },
  { label: "UI & DESIGN", skillIndex: 2, highlight: true },
];

function B1Hero({ reducedMotion, isRevealed, onSelectSkill }) {
  const sectionRef = useRef(null);
  const [titleActive, setTitleActive] = useState(Boolean(reducedMotion));

  useEffect(() => {
    if (reducedMotion) {
      setTitleActive(true);
      return undefined;
    }
    if (!isRevealed) return undefined;

    const section = sectionRef.current;
    if (!section) return undefined;

    setTitleActive(true);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setTitleActive(entry.isIntersecting);
        });
      },
      { threshold: 0.15 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [isRevealed, reducedMotion]);

  const handleDisciplineClick = (skillIndex) => {
    onSelectSkill?.(skillIndex);
    scrollToB1Section("b1-skills", reducedMotion);
  };

  return (
    <section
      ref={sectionRef}
      id="b1-top"
      data-purpose="hero-section"
      aria-labelledby="b1-hero-title"
      className="relative isolate max-w-[1400px] mx-auto px-6 md:px-14 pt-6 md:pt-12 pb-20 bg-[#FAFAFA]"
    >
      <div className="b1-hero-transition" aria-hidden="true" />
      <div className="text-center w-full mb-6 md:mb-10 relative z-0 select-none">
        <h1
          id="b1-hero-title"
          className={`b1-hero-title text-[10vw] md:text-[7.5rem] lg:text-[9.25rem] font-extrabold uppercase leading-[0.85] tracking-tight ${
            titleActive ? "b1-hero-title-active" : ""
          }`}
        >
          <span className="block">
            <span className="b1-hero-word b1-hero-word-left text-[#121212]">
              GILANG
            </span>{" "}
            <span className="b1-hero-word b1-hero-word-right text-[#121212]">
              FAID
            </span>
          </span>
          <span className="block">
            <span className="b1-hero-word b1-hero-word-bottom b1-metallic-title">
              PORTFOLIO
            </span>
          </span>
        </h1>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-12 items-center mt-2 md:-mt-6">
        <div className="md:col-span-3 flex flex-col items-start pl-2 md:pl-6 order-2 md:order-1 pt-6 md:pt-0">
          <span className="text-xs font-bold tracking-wider uppercase text-neutral-800 mb-6">
            SOFTWARE ENG. EST.2025
          </span>
          <a
            className="b1-circle-btn w-14 h-14 md:w-16 md:h-16 border-neutral-300 text-neutral-800"
            href="#b1-about-scene"
            onClick={(e) => {
              e.preventDefault();
              scrollToB1Section("b1-about-scene", reducedMotion);
            }}
            aria-label="Scroll to About section"
          >
            <ArrowRight
              size={20}
              className="transform rotate-45"
              aria-hidden="true"
            />
          </a>
        </div>

        <div className="md:col-span-6 flex justify-center order-1 md:order-2 relative z-10 -mt-12 md:-mt-32">
          <div className="relative w-[300px] h-[380px] md:w-[460px] md:h-[550px] flex items-end justify-center b1-hero-portrait-mask">
            <img
              src="/images/profil/gilangfaid.webp"
              alt="Gilang Faid — Software Engineering student"
              fetchPriority="high"
              className="w-full h-full object-contain object-bottom pointer-events-none select-none grayscale contrast-[1.06] transition-transform duration-700 hover:scale-[1.02]"
            />
          </div>
        </div>

        <div className="md:col-span-3 flex flex-col items-start md:items-end text-left order-3 pt-6 md:pt-0 pr-2 md:pr-6 space-y-10">
          <p className="text-[11px] md:text-xs uppercase font-medium leading-relaxed tracking-wider text-neutral-700 max-w-[230px] text-left md:text-right">
            I WANT TO BUILD USEFUL, INTUITIVE DIGITAL PRODUCTS TO A PROFESSIONAL
            STANDARD.
          </p>

          <div className="flex flex-col md:items-end space-y-3 text-[11px] md:text-xs font-semibold tracking-widest text-neutral-600 uppercase">
            {HERO_DISCIPLINES.map(({ label, skillIndex, highlight }) => (
              <button
                key={label}
                type="button"
                onClick={() => handleDisciplineClick(skillIndex)}
                className={`hover:text-black hover:translate-x-1 md:hover:-translate-x-1 transition-all inline-flex items-center gap-1.5 cursor-pointer uppercase tracking-widest ${
                  highlight ? "font-bold text-black" : ""
                }`}
              >
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default B1Hero;
