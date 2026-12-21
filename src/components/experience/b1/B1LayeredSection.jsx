import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SCRAMBLE_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const INITIAL_REVEAL_DURATION = 2.4;
const DISASSEMBLE_DURATION = 1.2;
const SCRAMBLED_HOLD_DURATION = 0.35;
const REASSEMBLE_DURATION = 1.2;
const SCRAMBLE_DELAY = 6;

const PANELS = [
  {
    quote: '"A good study habit is built through consistent practice, not occasional bursts of motivation."',
    background: "#09090B",
  },
  {
    quote: '"Don’t wish it was easier, wish you were better."',
    background: "#111113",
  },
  {
    quote: '"I want to know everything, even if it takes every quiet night I have."',
    background: "#19191B",
  },
];

function scrambleText(text, progress, direction, frame) {
  const characters = Array.from(text);
  const letterPositions = characters.reduce((positions, character, index) => {
    if (/[a-z0-9]/i.test(character)) positions.push(index);
    return positions;
  }, []);
  const scrambledCount = Math.floor(progress * letterPositions.length);
  const scrambledPositions =
    direction === "disassemble"
      ? letterPositions.slice(letterPositions.length - scrambledCount)
      : letterPositions.slice(scrambledCount);

  return characters
    .map((character, index) => {
      if (!scrambledPositions.includes(index)) {
        return character;
      }

      return SCRAMBLE_CHARACTERS[
        (frame * 7 + index * 13) % SCRAMBLE_CHARACTERS.length
      ];
    })
    .join("");
}

function B1LayeredSection({ reducedMotion }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return undefined;

    const textLoops = [];
    const highlightObservers = [];
    const context = gsap.context(() => {
      const panels = section.querySelectorAll(".b1-layered-panel");

      panels.forEach((panel) => {
        const surface = panel.querySelector(".b1-layered-panel-surface");
        const text = panel.querySelector(".b1-layered-scramble");

        ScrollTrigger.create({
          trigger: panel,
          start: "top top",
          end: "+=100%",
          pin: panel,
          pinSpacing: false,
          anticipatePin: 1,
        });

        gsap.fromTo(
          surface,
          { yPercent: 12, scale: 1.06 },
          {
            yPercent: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: panel,
              start: "top bottom",
              end: "top top",
              scrub: true,
            },
          },
        );

        if (text) {
          const targetText = text.dataset.scrambleText || "";
          const revealProgress = { value: 0 };
          const disassembleProgress = { value: 0 };
          const loop = {
            active: false,
            tween: null,
            delay: null,
            frame: 0,
            hasPlayed: false,
          };
          const render = (direction, progress) => {
            text.textContent = scrambleText(
              targetText,
              progress.value,
              direction,
              loop.frame++,
            );
          };
          const playCycle = () => {
            if (!loop.active) return;
            const initialCycle = !loop.hasPlayed;
            const timeline = gsap.timeline({
              onComplete: () => {
                loop.tween = null;
                if (!loop.active) return;
                loop.delay = gsap.delayedCall(
                  SCRAMBLE_DELAY,
                  () => {
                    loop.delay = null;
                    playCycle();
                  },
                );
              },
            });

            if (initialCycle) {
              revealProgress.value = 0;
              render("reveal", revealProgress);
              timeline.to(revealProgress, {
                value: 1,
                duration: INITIAL_REVEAL_DURATION,
                ease: "power2.inOut",
                onUpdate: () => render("reveal", revealProgress),
              });
              loop.hasPlayed = true;
            } else {
              disassembleProgress.value = 0;
              revealProgress.value = 0;
              timeline
                .to(disassembleProgress, {
                  value: 1,
                  duration: DISASSEMBLE_DURATION,
                  ease: "none",
                  onUpdate: () =>
                    render("disassemble", disassembleProgress),
                })
                .to(revealProgress, {
                  value: 1,
                  duration: REASSEMBLE_DURATION,
                  ease: "none",
                  onUpdate: () => render("reveal", revealProgress),
                }, `+=${SCRAMBLED_HOLD_DURATION}`);
            }

            loop.tween = timeline;
          };
          const startLoop = () => {
            panel.classList.add("is-open");
            if (loop.active) return;
            loop.active = true;
            playCycle();
          };
          textLoops.push(loop);

          const highlightObserver = new IntersectionObserver(
            ([entry]) => {
              if (entry.intersectionRatio >= 0.5) {
                startLoop();
                const panelTop = entry.boundingClientRect.top;
                if (Math.abs(panelTop) > 2) {
                  window.scrollTo({
                    top: window.scrollY + panelTop,
                    behavior: "smooth",
                  });
                }
              } else if (entry.boundingClientRect.top >= 0) {
                panel.classList.remove("is-open");
              }
            },
            { threshold: [0, 0.5] },
          );
          highlightObserver.observe(panel);
          highlightObservers.push(highlightObserver);
        }
      });
    }, section);

    ScrollTrigger.refresh();
    return () => {
      highlightObservers.forEach((observer) => observer.disconnect());
      textLoops.forEach((loop) => {
        loop.active = false;
        loop.tween?.kill();
        loop.delay?.kill();
      });
      context.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="b1-approach"
      ref={sectionRef}
      aria-label="How I approach building digital products"
      className={`b1-layered-section ${
        reducedMotion ? "is-static" : "has-scroll-motion"
      }`}
    >
      {PANELS.map((panel, index) => (
        <article
          key={panel.quote}
          className="b1-layered-panel"
          style={{ backgroundColor: panel.background, zIndex: index + 1 }}
        >
          <div
            className="b1-layered-panel-surface"
            aria-hidden="true"
            style={{ backgroundColor: panel.background }}
          />
          <div className="b1-layered-panel-content">
            <h2
              className="b1-layered-panel-heading"
              aria-label={panel.quote}
            >
              <span
                className="b1-layered-scramble"
                data-scramble-text={panel.quote}
                aria-hidden="true"
              >
                {panel.quote}
              </span>
            </h2>
          </div>
        </article>
      ))}
    </section>
  );
}

export default B1LayeredSection;
