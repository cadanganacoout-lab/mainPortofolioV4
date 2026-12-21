import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { socialLinks } from "../../../data/portfolio";
import ExperienceToggle from "../ExperienceToggle";

const NAV_LINKS = [
  { id: "b1-top", label: "HOME" },
  { id: "b1-about-scene", label: "ABOUT ME" },
  { id: "b1-journey", label: "JOURNEY" },
  { id: "b1-projects", label: "PROJECTS" },
  { id: "b1-milestones", label: "MILESTONES" },
  { id: "b1-approach", label: "APPROACH" },
  { id: "b1-skills", label: "SKILLS" },
];

export function scrollToB1Section(id, reducedMotion) {
  document.getElementById(id)?.scrollIntoView({
    behavior: reducedMotion ? "auto" : "smooth",
    block: "start",
  });
}

function B1Header({
  reducedMotion,
  onOpenContact,
  onToggleExperience,
  isTransitioning,
}) {
  const [activeId, setActiveId] = useState("b1-top");
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const elements = NAV_LINKS.map(({ id }) => document.getElementById(id)).filter(
      Boolean,
    );
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  const handleNavClick = (event, id) => {
    event.preventDefault();
    setDrawerOpen(false);
    scrollToB1Section(id, reducedMotion);
  };

  return (
    <>
      <header
        className="relative z-40 bg-[#FAFAFA] transition-all duration-300 w-full pt-6 pb-4 px-6 md:px-14 max-w-[1400px] mx-auto flex items-center justify-between"
        data-purpose="site-navigation"
      >
        <a
          className="group font-extrabold text-xl tracking-tight text-black flex items-center no-underline"
          href="#b1-top"
          onClick={(e) => handleNavClick(e, "b1-top")}
          aria-label="Gilang Faid, back to top"
        >
          <span>GILANG</span>
          <span
            aria-hidden="true"
            className="inline-block w-2 h-2 bg-black rounded-full ml-1 transition-transform group-hover:scale-150 duration-200"
          />
        </a>

        <nav
          className="hidden lg:flex items-center gap-1 p-1 bg-white/95 border border-[#E2E2E2] rounded-full shadow-sm text-xs font-semibold tracking-wider text-neutral-600"
          aria-label="Portfolio sections"
        >
          {NAV_LINKS.map(({ id, label }) => {
            const isActive = activeId === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                onClick={(e) => handleNavClick(e, id)}
                className={`px-4 py-2 rounded-full border transition whitespace-nowrap no-underline ${
                  isActive
                    ? "border-neutral-300 text-black hover:border-black"
                    : "border-transparent text-neutral-600 hover:border-neutral-200 hover:text-black"
                }`}
              >
                {label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 md:gap-2 p-1.5 bg-white/95 border border-[#E2E2E2] rounded-full shadow-sm">
          <ExperienceToggle
            enabled
            onToggle={onToggleExperience}
            disabled={isTransitioning}
            className="experience-toggle-b1-header"
          />
          {socialLinks.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              title={label}
              aria-label={label}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-neutral-100 transition text-neutral-700 hover:text-black"
            >
              <Icon size={14} aria-hidden="true" />
            </a>
          ))}

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            className="lg:hidden w-8 h-8 rounded-full flex items-center justify-center hover:bg-neutral-100 transition text-neutral-700 ml-1 cursor-pointer"
          >
            <Menu size={16} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 flex justify-end ${
          drawerOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setDrawerOpen(false);
        }}
        aria-hidden={!drawerOpen}
      >
        <div
          className={`w-4/5 max-w-sm bg-white h-full p-8 flex flex-col justify-between transform transition-transform duration-300 shadow-2xl text-[#121212] ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div>
            <div className="flex items-center justify-between pb-6 border-b border-neutral-200">
              <span className="font-extrabold text-lg tracking-tight">
                GILANG•
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-700 hover:border-black cursor-pointer"
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
            <nav className="flex flex-col gap-4 mt-8 text-base font-bold tracking-wider">
              {NAV_LINKS.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => handleNavClick(e, id)}
                  className="py-2 border-b border-neutral-100 hover:text-neutral-500 no-underline text-[#121212]"
                >
                  {label}
                </a>
              ))}
              <ExperienceToggle
                enabled
                onToggle={() => {
                  setDrawerOpen(false);
                  onToggleExperience?.();
                }}
                disabled={isTransitioning}
                className="experience-toggle-b1-menu"
              />
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenContact?.();
                }}
                className="py-2 text-left text-black hover:underline cursor-pointer uppercase font-bold"
              >
                CONTACT
              </button>
            </nav>
          </div>
          <div className="pt-6 border-t border-neutral-200">
            <p className="text-xs uppercase tracking-widest text-neutral-400 mb-2">
              GILANG FAID
            </p>
            <p className="text-xs text-neutral-600">
              Software Engineering Student · Web &amp; Mobile Developer
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default B1Header;
