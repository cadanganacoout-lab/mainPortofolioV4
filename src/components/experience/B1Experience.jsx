import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import {
  emailAddress,
  skillData,
  skillGroups,
  socialLinks,
  toolList,
} from "../../data/portfolio";
import ContactSection from "../sections/ContactSection";
import B1Header, { scrollToB1Section } from "./b1/B1Header";
import B1Hero from "./b1/B1Hero";
import B1ScrollExpandAbout from "./b1/B1ScrollExpandAbout";
import B1ExperienceTimeline from "./b1/B1ExperienceTimeline";
import B1FlexCarousel from "./b1/B1FlexCarousel";
import B1WorksWheel from "./b1/B1WorksWheel";
import {
  buildB1CertificateItems,
  buildB1ProjectItems,
} from "./b1/projectCards";

const B1_SNAP_SECTIONS_SELECTOR = "#b1-projects, #b1-milestones, #contact";
const B1_SNAP_AREAS_SELECTOR = ".b1-experience main";
const B1_FOOTER_LINKS = [
  { id: "b1-top", label: "Home" },
  { id: "b1-about-scene", label: "About me" },
  { id: "b1-journey", label: "Journey" },
  { id: "b1-projects", label: "Projects" },
  { id: "b1-milestones", label: "Milestones" },
  { id: "b1-skills", label: "Skills" },
];

function B1SkillsSection({ reducedMotion }) {
  return (
    <section
      id="b1-skills"
      aria-labelledby="b1-skills-title"
      className="bg-[#F7F7F4] text-[#121212] px-6 pt-20 pb-12 md:px-14 md:pt-28 md:pb-16"
    >
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <p className="text-[10px] font-bold tracking-[0.24em] uppercase text-neutral-500 mb-4">
              Tools &amp; technologies
            </p>
            <h2
              id="b1-skills-title"
              className="text-4xl sm:text-5xl md:text-6xl font-black uppercase leading-[0.92] tracking-tight"
            >
              Things I&apos;m
              <br />
              learning.
            </h2>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-8">
            {skillGroups
              .filter((group) => group.title !== "Tools")
              .map((group) => (
                <div
                  key={group.title}
                  className="border-t border-neutral-300 pt-4"
                >
                  <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500 mb-3">
                    {group.title}
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-800">
                    {group.items.join(" · ")}
                  </p>
                </div>
              ))}

            <div className="sm:col-span-2 border-t border-neutral-300 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500 mb-4">
                Proficiency
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {skillData.map((skill) => (
                  <div key={skill.name}>
                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2">
                      <span>{skill.name}</span>
                      <span>{skill.level}%</span>
                    </div>
                    <div
                      className="h-1 bg-neutral-200"
                      role="progressbar"
                      aria-label={`${skill.name} proficiency`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={skill.level}
                    >
                      <div
                        className="h-full bg-black"
                        style={{
                          width: `${skill.level}%`,
                          transitionDuration: reducedMotion ? "0ms" : undefined,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="sm:col-span-2 text-sm text-neutral-600 border-t border-neutral-300 pt-4">
              <strong className="text-neutral-900">Tools:</strong>{" "}
              {toolList.join(" · ")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function B1ProjectsSection({ reducedMotion }) {
  const items = buildB1ProjectItems();

  return (
    <section
      id="b1-projects"
      aria-labelledby="b1-projects-title"
      className="h-[100dvh] min-h-[560px] bg-[#E9E8E3] text-[#121212] relative overflow-hidden"
    >
      <header className="absolute z-30 top-0 left-0 w-full px-6 md:px-14 py-6 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-neutral-500">
            Selected work
          </p>
          <h2
            id="b1-projects-title"
            className="text-2xl md:text-4xl font-black uppercase tracking-tight"
          >
            Projects
          </h2>
        </div>
      </header>
      <B1FlexCarousel items={items} reducedMotion={reducedMotion} />
    </section>
  );
}

function B1MilestonesSection({ reducedMotion }) {
  const items = buildB1CertificateItems();

  return (
    <section
      id="b1-milestones"
      aria-label="Certificates and milestones"
      className="h-[100dvh] min-h-[560px] bg-[#F5F5F2] text-[#121212] overflow-hidden"
    >
      <B1WorksWheel
        items={items}
        label="Milestones"
        reducedMotion={reducedMotion}
        clickToExpand
      />
    </section>
  );
}

function B1Footer({ reducedMotion }) {
  return (
    <footer className="bg-[#111111] px-3 py-6 text-[#121212] sm:px-5 md:py-8">
      <div className="overflow-hidden rounded-xl bg-[#F5F5F2]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-x-8 gap-y-10 px-6 py-9 sm:px-8 md:grid-cols-4 md:gap-10 md:px-12 md:py-12">
          <div className="col-span-2 md:col-span-1">
            <p className="text-2xl font-black uppercase tracking-tight">
              Gilang Faid<span aria-hidden="true">•</span>
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-neutral-600">
              Software engineering student and web &amp; mobile developer.
            </p>
            <a
              href={`mailto:${emailAddress}`}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
            >
              {emailAddress}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>

          <div>
            <h2 className="mb-4 text-sm font-bold text-neutral-900">Explore</h2>
            <nav aria-label="Footer navigation">
              <ul className="space-y-2.5 text-sm text-neutral-600">
                {B1_FOOTER_LINKS.map(({ id, label }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={(event) => {
                        event.preventDefault();
                        scrollToB1Section(id, reducedMotion);
                      }}
                      className="no-underline transition-colors hover:text-black"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div>
            <h2 className="mb-4 text-sm font-bold text-neutral-900">
              Capabilities
            </h2>
            <ul className="space-y-2.5 text-sm text-neutral-600">
              <li>Frontend</li>
              <li>Backend</li>
              <li>UI &amp; Design</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-sm font-bold text-neutral-900">
              Find me
            </h2>
            <ul className="space-y-2.5 text-sm text-neutral-600">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 no-underline transition-colors hover:text-black"
                  >
                    <Icon size={14} aria-hidden="true" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-neutral-300">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-6 py-4 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 md:px-12">
            <p>
              © {new Date().getFullYear()} Gilang Faid. All rights reserved.
            </p>
            <button
              type="button"
              onClick={() => scrollToB1Section("b1-top", reducedMotion)}
              className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-neutral-700 transition-colors hover:text-black"
            >
              Back to top <ArrowUpRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative h-56 overflow-hidden sm:h-72 md:h-[clamp(18rem,32vw,27rem)]">
          <img
            src="/footer/b1.webp"
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="h-full w-full object-cover object-[center_68%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
        </div>
      </div>
    </footer>
  );
}

function B1Experience({ isRevealed = false, focusOnReady = false }) {
  const rootRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!focusOnReady) return;
    rootRef.current?.focus({ preventScroll: true });
  }, [focusOnReady]);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    let isNavigating = false;
    let navigationTimeoutId;

    const handleWheel = (event) => {
      if (
        event.ctrlKey ||
        event.shiftKey ||
        Math.abs(event.deltaY) < 2 ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.closest(B1_SNAP_AREAS_SELECTOR)) return;
      if (target.closest("input, textarea, select, [contenteditable='true']")) {
        return;
      }

      if (isNavigating) {
        event.preventDefault();
        return;
      }

      const sections = [
        ...document.querySelectorAll(B1_SNAP_SECTIONS_SELECTOR),
      ];
      const viewportCenter = window.innerHeight / 2;
      const currentIndex = sections.findIndex((section) => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= viewportCenter && bounds.bottom > viewportCenter;
      });
      if (currentIndex < 0) return;

      const nextSection = sections[currentIndex + Math.sign(event.deltaY)];
      if (!nextSection) return;

      event.preventDefault();
      isNavigating = true;
      nextSection.scrollIntoView({ behavior: "smooth", block: "start" });
      navigationTimeoutId = window.setTimeout(() => {
        isNavigating = false;
      }, 750);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.clearTimeout(navigationTimeoutId);
    };
  }, [prefersReducedMotion]);

  const openContact = () => {
    scrollToB1Section("contact", prefersReducedMotion);
  };

  return (
    <div
      className={`b1-experience${prefersReducedMotion ? " is-reduced-motion" : ""}`}
      ref={rootRef}
      tabIndex="-1"
      aria-label="Gilang Faid portfolio, B1"
    >
      <B1Header
        reducedMotion={prefersReducedMotion}
        onOpenContact={openContact}
      />
      <main>
        <B1Hero
          reducedMotion={prefersReducedMotion}
          isRevealed={isRevealed}
          onSelectSkill={() => {}}
        />
        <B1ScrollExpandAbout
          reducedMotion={prefersReducedMotion}
          onOpenContact={openContact}
        />
        <B1ExperienceTimeline reducedMotion={prefersReducedMotion} />
        <B1SkillsSection reducedMotion={prefersReducedMotion} />
        <div className="flex flex-col gap-4 bg-[#F5F5F2] md:gap-6">
          <B1ProjectsSection reducedMotion={prefersReducedMotion} />
          <B1MilestonesSection reducedMotion={prefersReducedMotion} />
        </div>
        <ContactSection variant="b1" showFooterBar={false} />
      </main>
      <B1Footer reducedMotion={prefersReducedMotion} />
    </div>
  );
}

export default B1Experience;
