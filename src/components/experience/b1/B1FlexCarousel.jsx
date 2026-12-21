import { useEffect, useRef, useState } from "react";
import {
  Mesh,
  Plane,
  Program,
  Renderer,
  RenderTarget,
  Texture,
  Triangle,
} from "ogl";
import "./FlexCarousel.css";

const CARD_VERTEX = `#version 300 es
in vec3 position;
in vec2 uv;
uniform vec4 uRect;
uniform vec2 uResolution;
out vec2 vLocal;

void main() {
  vLocal = vec2(position.x, -position.y) * uRect.zw;
  vec2 px = uRect.xy + vLocal;
  gl_Position = vec4(
    px.x / uResolution.x * 2.0 - 1.0,
    1.0 - px.y / uResolution.y * 2.0,
    0.0,
    1.0
  );
}`;

const CARD_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D tMap;
uniform vec2 uSize;
uniform vec2 uImage;
uniform float uRadius;
uniform float uAlpha;
uniform float uReady;
uniform float uShift;
uniform float uDpr;
in vec2 vLocal;
out vec4 fragColor;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  float d = sdRoundBox(vLocal, uSize * 0.5, min(uRadius, min(uSize.x, uSize.y) * 0.5));
  float mask = clamp(0.5 - d * uDpr, 0.0, 1.0);
  vec2 local = vLocal / uSize + 0.5;
  float cardRatio = uSize.x / max(uSize.y, 1.0);
  float imgRatio = uImage.x / max(uImage.y, 1.0);
  vec2 fit = imgRatio > cardRatio
    ? vec2(cardRatio / imgRatio, 1.0)
    : vec2(1.0, imgRatio / cardRatio);
  fit /= 1.06;
  vec2 texUv = (vec2(local.x, 1.0 - local.y) - 0.5) * fit + 0.5;
  texUv.x += uShift * (1.0 - fit.x) * 0.5;
  vec3 texel = texture(tMap, texUv).rgb;
  vec3 base = mix(vec3(0.16), texel, uReady);
  float a = mask * uAlpha;
  fragColor = vec4(base * a, a);
}`;

const LENS_VERTEX = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const LENS_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D tScene;
uniform vec2 uResolution;
uniform float uDpr;
uniform float uBend;
uniform float uDispersion;
uniform float uStrength;
out vec4 fragColor;

void main() {
  vec2 frag = gl_FragCoord.xy / uDpr;
  vec2 uv = frag / uResolution;
  vec2 centered = (frag - uResolution * 0.5) / (uResolution.x * 0.5);

  float tilt = radians(62.0);
  float c = cos(tilt);
  float s = sin(tilt);
  vec2 rotated = vec2(c * centered.x + s * centered.y, -s * centered.x + c * centered.y);
  float dist = length(rotated * vec2(1.35, 0.85));
  float edge = smoothstep(0.28, 1.05, dist);
  float wave = sin(edge * 3.14159);
  float dir = smoothstep(0.03, 0.35, abs(centered.x)) * sign(centered.x);

  vec2 offset = vec2(0.0, -edge * dir * uBend * uStrength) / uResolution;
  offset += vec2(rotated.y, -rotated.x) * wave * dir * (uBend * 0.14) * uStrength / uResolution;

  vec2 sampleUv = uv + offset;
  vec2 chroma = vec2(0.0, wave * dir * uDispersion * uStrength) / uResolution;

  float r = texture(tScene, sampleUv + chroma).r;
  float g = texture(tScene, sampleUv).g;
  float b = texture(tScene, sampleUv - chroma).b;
  float a = texture(tScene, sampleUv).a;
  fragColor = vec4(r, g, b, a);
}`;

const wrapOffset = (val, loop) => ((((val + loop / 2) % loop) + loop) % loop) - loop / 2;

function ReelDigits({ value }) {
  return (
    <span className="flex-carousel__digits">
      {String(value)
        .padStart(2, "0")
        .split("")
        .map((digit, index) => (
          <span key={index} className="flex-carousel__digit">
            <span
              className="flex-carousel__reel"
              style={{ transform: `translateY(${-Number(digit) * 10}%)` }}
            >
              {"0123456789".split("").map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ))}
    </span>
  );
}

function B1ScrollDrivenFallback({ items }) {
  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    const section = container?.closest("#b1-projects");
    if (!container || !track || !section) return undefined;

    let frameId = 0;
    const updatePosition = () => {
      frameId = 0;
      const travel = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.max(
        0,
        Math.min(1, -section.getBoundingClientRect().top / travel),
      );
      const maxOffset = Math.max(
        0,
        track.scrollWidth - container.clientWidth,
      );
      track.style.transform = `translate3d(${-maxOffset * progress}px, 0, 0)`;
      const nextActiveIndex = Math.round(progress * (items.length - 1));
      if (nextActiveIndex !== activeIndexRef.current) {
        activeIndexRef.current = nextActiveIndex;
        setActiveIndex(nextActiveIndex);
      }
    };

    const scheduleUpdate = () => {
      if (!frameId) frameId = window.requestAnimationFrame(updatePosition);
    };

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(container);
    resizeObserver.observe(track);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    scheduleUpdate();

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="flex-carousel b1-projects-scroll-fallback"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects"
      style={{
        "--flex-carousel-half": "28%",
        "--b1-project-card-width": "min(74.67dvh, calc(100vw - 2rem))",
      }}
    >
      <div ref={trackRef} className="b1-projects-scroll-track">
        {items.map((item) => (
          <div key={item.id || item.title} className="b1-project-slide">
            <img src={item.src} alt={item.alt || item.title} />
          </div>
        ))}
      </div>
      {items[activeIndex] && (
        <div className="flex-carousel__caption" aria-hidden="true">
          <span key={activeIndex} className="flex-carousel__title">
            {items[activeIndex].title}
            {items[activeIndex].subtitle && (
              <span className="flex-carousel__subtitle">
                {items[activeIndex].subtitle}
              </span>
            )}
          </span>
          <span className="flex-carousel__count">
            <ReelDigits value={activeIndex + 1} />
            <span className="flex-carousel__slash">/</span>
            <span>{String(items.length).padStart(2, "0")}</span>
          </span>
        </div>
      )}
      <div className="flex-carousel__live" aria-live="polite" aria-atomic="true">
        {items[activeIndex]
          ? `${items[activeIndex].title}, ${activeIndex + 1} of ${items.length}`
          : ""}
      </div>
    </div>
  );
}

function B1FlexCarousel({
  items,
  onSelect,
  reducedMotion,
  scrollDriven = false,
}) {
  const containerRef = useRef(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const [active, setActive] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !items.length || reducedMotion) return undefined;

    let renderer;
    try {
      renderer = new Renderer({
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
      });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    const gl = renderer.gl;
    if (!renderer.isWebgl2) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      setWebglFailed(true);
      return undefined;
    }

    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.setAttribute("aria-hidden", "true");
    container.prepend(canvas);

    const cardProgram = new Program(gl, {
      vertex: CARD_VERTEX,
      fragment: CARD_FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tMap: { value: new Texture(gl) },
        uRect: { value: [0, 0, 1, 1] },
        uResolution: { value: [1, 1] },
        uSize: { value: [1, 1] },
        uImage: { value: [1, 1] },
        uRadius: { value: 18 },
        uAlpha: { value: 1 },
        uReady: { value: 0 },
        uShift: { value: 0 },
        uDpr: { value: 1 },
      },
    });
    cardProgram.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const cardMesh = new Mesh(gl, {
      geometry: new Plane(gl),
      program: cardProgram,
    });

    const target = new RenderTarget(gl, {
      width: 2,
      height: 2,
      depth: false,
      minFilter: gl.LINEAR_MIPMAP_LINEAR,
      magFilter: gl.LINEAR,
    });

    const lensProgram = new Program(gl, {
      vertex: LENS_VERTEX,
      fragment: LENS_FRAGMENT,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tScene: { value: target.texture },
        uResolution: { value: [1, 1] },
        uDpr: { value: 1 },
        uBend: { value: 96 },
        uDispersion: { value: 5 },
        uStrength: { value: 1 },
      },
    });
    const lensMesh = new Mesh(gl, {
      geometry: new Triangle(gl),
      program: lensProgram,
    });

    let alive = true;
    let visible = true;
    let width = Math.max(1, container.clientWidth);
    let height = Math.max(1, container.clientHeight);
    let rafId = 0;
    let lastTime = performance.now();
    let pos = 0;
    let vel = 0;
    let goal = 0;
    let activeIdx = 0;
    let lastSpeedEnergy = 0;
    let instances = [];
    const scrollSection = scrollDriven
      ? container.closest("#b1-projects")
      : null;

    const pointer = {
      down: false,
      dragging: false,
      id: -1,
      startX: 0,
      startPos: 0,
      x: 0,
      samples: [],
    };

    const slots = items.map((item) => {
      const texture = new Texture(gl, {
        generateMipmaps: true,
        minFilter: gl.LINEAR_MIPMAP_LINEAR,
        magFilter: gl.LINEAR,
      });
      const slot = {
        item,
        texture,
        aspect: 4 / 3,
        ready: 0,
        loaded: false,
      };
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (!alive) return;
        texture.image = img;
        texture.update();
        slot.aspect = (img.naturalWidth || 4) / (img.naturalHeight || 3);
        slot.loaded = true;
      };
      img.src = item.src;
      return slot;
    });

    const getMetrics = () => {
      const cardH = Math.max(140, height * 0.56);
      const gap = 14;
      const widths = slots.map((s) => s.aspect * cardH);
      const centers = [];
      let cursor = 0;
      for (let i = 0; i < widths.length; i++) {
        centers.push(cursor + widths[i] / 2);
        cursor += widths[i] + gap;
      }
      return { cardH, widths, centers, gap, loop: Math.max(cursor, 1) };
    };

    let m = getMetrics();
    pos = m.centers[0] || 0;
    goal = pos;

    const nearestIndex = (at) => {
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < m.centers.length; i++) {
        const d = Math.abs(
          scrollDriven
            ? m.centers[i] - at
            : wrapOffset(m.centers[i] - at, m.loop),
        );
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
      return best;
    };

    const snapGoal = (at) => {
      const idx = nearestIndex(at);
      return at + wrapOffset(m.centers[idx] - at, m.loop);
    };

    const stepCard = (delta) => {
      const idx = nearestIndex(goal);
      const next = (idx + delta + items.length) % items.length;
      const dist =
        delta > 0
          ? m.widths[idx] / 2 + m.gap + m.widths[next] / 2
          : -(m.widths[next] / 2 + m.gap + m.widths[idx] / 2);
      goal = snapGoal(goal) + dist;
    };

    const resize = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.dpr = dpr;
      renderer.setSize(width, height);
      target.setSize(
        Math.max(2, Math.round(width * dpr)),
        Math.max(2, Math.round(height * dpr)),
      );
      m = getMetrics();
      goal = snapGoal(goal);
      pos = goal;
    };

    const drawFrame = (now) => {
      if (!alive) return;
      rafId = visible ? window.requestAnimationFrame(drawFrame) : 0;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (scrollSection && m.centers.length > 1) {
        const travel = Math.max(
          1,
          scrollSection.offsetHeight - window.innerHeight,
        );
        const progress = Math.max(
          0,
          Math.min(1, -scrollSection.getBoundingClientRect().top / travel),
        );
        goal =
          m.centers[0] +
          (m.centers[m.centers.length - 1] - m.centers[0]) * progress;
      }

      if (!pointer.dragging) {
        const stiffness = 58;
        const damping = 2 * Math.sqrt(stiffness);
        const acc = stiffness * (goal - pos) - damping * vel;
        vel += acc * dt;
        pos += vel * dt;
        if (Math.abs(goal - pos) < 0.08 && Math.abs(vel) < 0.5) {
          pos = goal;
          vel = 0;
        }
      }

      if (Math.abs(pos) > m.loop * 8) {
        const shift = Math.round(pos / m.loop) * m.loop;
        pos -= shift;
        goal -= shift;
        pointer.startPos -= shift;
      }

      const nearest = nearestIndex(pos);
      if (nearest !== activeIdx) {
        activeIdx = nearest;
        setActive(nearest);
      }

      const energyTarget = Math.min(Math.abs(vel) / 2200, 1);
      lastSpeedEnergy += (energyTarget - lastSpeedEnergy) * Math.min(1, dt * 8);

      for (let i = 0; i < slots.length; i++) {
        if (slots[i].loaded && slots[i].ready < 1) {
          slots[i].ready = Math.min(1, slots[i].ready + dt * 2.5);
        }
      }

      instances = [];
      const dpr = renderer.dpr;
      cardProgram.uniforms.uResolution.value = [width, height];
      cardProgram.uniforms.uDpr.value = dpr;

      const draws = [];
      const scale = 1 - 0.14 * lastSpeedEnergy;
      for (let i = 0; i < slots.length; i++) {
        const w = m.widths[i];
        const baseRel = scrollDriven
          ? m.centers[i] - pos
          : wrapOffset(m.centers[i] - pos, m.loop);
        const copies = scrollDriven ? [0] : [-2, -1, 0, 1, 2];
        for (const k of copies) {
          const rel = scrollDriven ? baseRel : baseRel + k * m.loop;
          const x = width / 2 + rel;
          const cw = w * scale;
          if (x + cw / 2 < -40 || x - cw / 2 > width + 40) continue;
          draws.push({ i, rel, x, cw, ch: m.cardH * scale });
        }
      }

      draws.sort((a, b) => Math.abs(b.rel) - Math.abs(a.rel));
      let first = true;
      for (const d of draws) {
        const slot = slots[d.i];
        cardProgram.uniforms.tMap.value = slot.texture;
        cardProgram.uniforms.uRect.value = [d.x, height / 2, d.cw + 2, d.ch + 2];
        cardProgram.uniforms.uSize.value = [d.cw, d.ch];
        cardProgram.uniforms.uImage.value = [slot.aspect, 1];
        cardProgram.uniforms.uReady.value = slot.ready;
        cardProgram.uniforms.uShift.value = Math.max(
          -1,
          Math.min(1, d.rel / (width * 0.75)),
        );
        renderer.render({ scene: cardMesh, target, clear: first });
        first = false;
        instances.push({
          index: d.i,
          x0: d.x - d.cw / 2,
          x1: d.x + d.cw / 2,
          y0: height / 2 - d.ch / 2,
          y1: height / 2 + d.ch / 2,
        });
      }

      renderer.bindFramebuffer();
      target.texture.bind();
      gl.generateMipmap(gl.TEXTURE_2D);
      lensProgram.uniforms.uResolution.value = [width, height];
      lensProgram.uniforms.uDpr.value = dpr;
      lensProgram.uniforms.uBend.value = width * 0.085;
      lensProgram.uniforms.uStrength.value = 1 + lastSpeedEnergy * 0.45;
      renderer.render({ scene: lensMesh });
    };

    const localX = (e) => e.clientX - container.getBoundingClientRect().left;
    const localY = (e) => e.clientY - container.getBoundingClientRect().top;

    const onPointerDown = (e) => {
      if (scrollDriven || e.button > 0) return;
      pointer.down = true;
      pointer.dragging = false;
      pointer.id = e.pointerId;
      pointer.startX = localX(e);
      pointer.startPos = pos;
      pointer.samples = [{ x: pointer.startX, t: performance.now() }];
    };

    const onPointerMove = (e) => {
      if (!pointer.down || e.pointerId !== pointer.id) return;
      const x = localX(e);
      if (!pointer.dragging && Math.abs(x - pointer.startX) > 6) {
        pointer.dragging = true;
        pointer.startX = x;
        pointer.startPos = pos;
        container.setAttribute("data-dragging", "");
        try {
          container.setPointerCapture(e.pointerId);
        } catch {
          // ignore capture failure
        }
      }
      if (pointer.dragging) {
        pos = pointer.startPos - (x - pointer.startX);
        goal = pos;
        vel = 0;
        const now = performance.now();
        pointer.samples.push({ x, t: now });
        while (pointer.samples.length > 2 && now - pointer.samples[0].t > 100) {
          pointer.samples.shift();
        }
      }
    };

    const onPointerUp = (e) => {
      if (!pointer.down || e.pointerId !== pointer.id) return;
      pointer.down = false;
      container.removeAttribute("data-dragging");
      if (pointer.dragging) {
        pointer.dragging = false;
        const firstSample = pointer.samples[0];
        const lastSample = pointer.samples[pointer.samples.length - 1];
        if (firstSample && lastSample && lastSample.t > firstSample.t) {
          vel =
            -((lastSample.x - firstSample.x) / (lastSample.t - firstSample.t)) *
            1000;
        }
        goal = snapGoal(pos + vel * 0.28);
        return;
      }

      const x = localX(e);
      const y = localY(e);
      const hit = instances.find(
        (inst) => x >= inst.x0 && x <= inst.x1 && y >= inst.y0 && y <= inst.y1,
      );
      if (!hit) return;
      if (hit.index === activeIdx) {
        onSelectRef.current?.(hit.index, items[hit.index]);
      } else {
        const centerOffset = (hit.x0 + hit.x1) / 2 - width / 2;
        goal = snapGoal(pos + centerOffset);
      }
    };

    const onPointerCancel = (e) => {
      if (!pointer.down || e.pointerId !== pointer.id) return;
      pointer.down = false;
      pointer.dragging = false;
      container.removeAttribute("data-dragging");
    };

    let wheelTimer = 0;
    const onWheel = (e) => {
      if (scrollDriven) return;
      if (e.ctrlKey) return;
      if (!e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const delta = e.shiftKey ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 1) return;
      e.preventDefault();
      goal += Math.max(-120, Math.min(120, delta)) * 1.15;
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        goal = snapGoal(goal);
      }, 140);
    };

    const onKeyDown = (e) => {
      if (scrollDriven) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepCard(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepCard(-1);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onSelectRef.current?.(activeIdx, items[activeIdx]);
      }
    };

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerCancel);
    container.addEventListener("wheel", onWheel, { passive: false });
    container.addEventListener("keydown", onKeyDown);

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(drawFrame);
      }
    });
    io.observe(container);

    resize();
    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      alive = false;
      visible = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(wheelTimer);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerCancel);
      container.removeEventListener("wheel", onWheel);
      container.removeEventListener("keydown", onKeyDown);
      slots.forEach((s) => gl.deleteTexture(s.texture.texture));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, [items, reducedMotion]);

  if (reducedMotion || webglFailed) {
    if (scrollDriven && !reducedMotion) {
      return <B1ScrollDrivenFallback items={items} />;
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 p-6">
        {items.map((item, index) => (
          <button
            key={item.id || item.title}
            type="button"
            onClick={() => onSelect?.(index, item)}
            className="group text-left rounded-2xl border border-neutral-300 bg-white overflow-hidden hover:border-black transition cursor-pointer"
          >
            <img
              src={item.src}
              alt={item.alt || item.title}
              className="w-full aspect-[4/3] object-cover"
            />
            <div className="p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                {item.category}
              </p>
              <h3 className="text-sm font-bold text-neutral-900 mt-1">
                {item.title}
              </h3>
            </div>
          </button>
        ))}
      </div>
    );
  }

  const current = items[active] || items[0];

  return (
    <div
      ref={containerRef}
      className="flex-carousel"
      data-scroll-driven={scrollDriven ? "true" : undefined}
      style={{ "--flex-carousel-half": "28%" }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects liquid carousel"
      tabIndex={0}
    >
      {current && (
        <div className="flex-carousel__caption" aria-hidden="true">
          <span key={active} className="flex-carousel__title">
            {current.title}
            {current.subtitle && (
              <span className="flex-carousel__subtitle">{current.subtitle}</span>
            )}
          </span>
          <span className="flex-carousel__count">
            <ReelDigits value={active + 1} />
            <span className="flex-carousel__slash">/</span>
            <span>{String(items.length).padStart(2, "0")}</span>
          </span>
        </div>
      )}
      <div className="flex-carousel__live" aria-live="polite" aria-atomic="true">
        {current ? `${current.title}, ${active + 1} of ${items.length}` : ""}
      </div>
    </div>
  );
}

export default B1FlexCarousel;
