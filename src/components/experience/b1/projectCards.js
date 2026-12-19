import { certificates, projectData } from "../../../data/portfolio";

const CARD_PALETTES = {
  class: { bg: "#111113", surface: "#1A1A1E", ink: "#FAFAFA", muted: "#9A9AA0", border: "rgba(255,255,255,0.16)" },
  portfolio: { bg: "#EAE9E4", surface: "#F5F4F0", ink: "#121212", muted: "#666560", border: "rgba(18,18,18,0.16)" },
  mobile: { bg: "#171719", surface: "#222226", ink: "#F8F8FA", muted: "#9E9EA6", border: "rgba(255,255,255,0.18)" },
  gateway: { bg: "#DFDED9", surface: "#ECEBE6", ink: "#121212", muted: "#62615C", border: "rgba(18,18,18,0.18)" },
  edufuture: { bg: "#141416", surface: "#1F1F23", ink: "#FAFAFA", muted: "#9A9AA0", border: "rgba(255,255,255,0.16)" },
  dilt: { bg: "#0D0D0F", surface: "#18181C", ink: "#FFFFFF", muted: "#9999A1", border: "rgba(255,255,255,0.18)" },
};

const cardDataUrlCache = new Map();

/**
 * Renders a crisp monochrome editorial preview card on an offscreen canvas
 * so WebGL textures and 3D drum cards always have high-DPI project artwork.
 */
export function getProjectArtworkUrl(project) {
  if (typeof document === "undefined") return "";
  if (cardDataUrlCache.has(project.number)) {
    return cardDataUrlCache.get(project.number);
  }

  const width = 960;
  const height = 720;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (!ctx) return "";

  const palette = CARD_PALETTES[project.visual] || CARD_PALETTES.portfolio;

  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle radial ambient glow
  const glow = ctx.createRadialGradient(width * 0.5, height * 0.45, 40, width * 0.5, height * 0.45, width * 0.65);
  glow.addColorStop(0, palette.surface);
  glow.addColorStop(1, palette.bg);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Architectural dot grid
  ctx.fillStyle = palette.border;
  for (let x = 48; x < width; x += 48) {
    for (let y = 48; y < height; y += 48) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Inner editorial frame
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 44, width - 88, height - 88);

  // Top metadata row
  ctx.fillStyle = palette.muted;
  ctx.font = '700 20px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textBaseline = "top";
  ctx.fillText(project.category.toUpperCase(), 80, 78);

  const indexLabel = `${project.number} / ${String(projectData.length).padStart(2, "0")}`;
  const indexMetrics = ctx.measureText(indexLabel);
  ctx.fillText(indexLabel, width - 80 - indexMetrics.width, 78);

  // Top divider rule
  ctx.strokeStyle = palette.border;
  ctx.beginPath();
  ctx.moveTo(80, 118);
  ctx.lineTo(width - 80, 118);
  ctx.stroke();

  // Giant display label
  ctx.fillStyle = palette.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const labelText = (project.visualLabel || project.title).toUpperCase();
  const fontSize = labelText.length > 8 ? 104 : labelText.length > 6 ? 124 : 148;
  ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText(labelText, width / 2, height * 0.44);

  // Subtitle / note
  ctx.fillStyle = palette.muted;
  ctx.font = '500 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(project.visualNote || project.title, width / 2, height * 0.59, width - 180);

  // Bottom metadata & tech stack pills
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.strokeStyle = palette.border;
  ctx.beginPath();
  ctx.moveTo(80, height - 134);
  ctx.lineTo(width - 80, height - 134);
  ctx.stroke();

  ctx.fillStyle = palette.ink;
  ctx.font = '700 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(project.title, 80, height - 92, 460);

  // Tech pills aligned right
  const techs = project.technologies.slice(0, 4);
  ctx.font = '700 16px "Plus Jakarta Sans", Arial, sans-serif';
  let cursorX = width - 80;
  for (let i = techs.length - 1; i >= 0; i--) {
    const label = techs[i].toUpperCase();
    const tw = ctx.measureText(label).width + 28;
    cursorX -= tw;
    ctx.strokeStyle = palette.border;
    ctx.strokeRect(cursorX, height - 109, tw, 34);
    ctx.fillStyle = palette.muted;
    ctx.fillText(label, cursorX + 14, height - 92);
    cursorX -= 10;
  }

  const dataUrl = canvas.toDataURL("image/png");
  cardDataUrlCache.set(project.number, dataUrl);
  return dataUrl;
}

export function buildB1ProjectItems() {
  return projectData.map((project) => {
    const src = getProjectArtworkUrl(project);
    return {
      id: `project-${project.number}`,
      number: project.number,
      src,
      image: src,
      alt: project.title,
      title: project.title,
      subtitle: `${project.category} · ${project.number}`,
      category: project.category,
      description: project.description,
      tools: project.technologies,
      deliverables: [
        `${project.category} Architecture`,
        "Responsive Interface & UX",
        `Built with ${project.technologies.join(", ")}`,
      ],
      stats: `Project ${project.number} of ${String(projectData.length).padStart(2, "0")} · ${project.visualNote}`,
      link: project.href,
      href: project.href,
    };
  });
}

export function buildB1CertificateItems() {
  return certificates.map((cert) => ({
    id: `cert-${cert.number}`,
    number: cert.number,
    src: cert.image,
    image: cert.image,
    alt: cert.title,
    title: cert.title,
    subtitle: `${cert.issuer} · ${cert.year}`,
    category: `MILESTONE ${cert.number}`,
    description: `Recognized participation and practical achievement issued by ${cert.issuer} in ${cert.year}.`,
    tools: [cert.issuer, cert.year, "Verified Milestone"],
    deliverables: [
      `Issuer: ${cert.issuer}`,
      `Year Completed: ${cert.year}`,
      `Archive Index: #${cert.number}`,
    ],
    stats: `${cert.issuer} · ${cert.year}`,
    link: "",
    href: "",
  }));
}
