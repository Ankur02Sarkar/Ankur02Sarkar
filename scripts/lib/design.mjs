import opentype from "opentype.js";
import { getFonts } from "./fonts.mjs";

/** Shared palette for every repository-hosted profile asset. */
export const THEMES = {
  light: {
    name: "light",
    paper: "#F3EEE4",
    paperRaised: "#EAE3D5",
    ink: "#0C0D10",
    muted: "#625E56",
    faint: "#8C877D",
    line: "#CEC6B6",
    grid: "#D8D0C1",
    cobalt: "#2547FF",
    vermilion: "#FF4D22",
    sky: "#1F8FE8",
    acid: "#9FBE18",
    plum: "#7250E8",
    sand: "#C8A66B",
    white: "#FFFFFF",
  },
  dark: {
    name: "dark",
    paper: "#0D0F13",
    paperRaised: "#15181E",
    ink: "#F3EEE4",
    muted: "#A29D93",
    faint: "#716E68",
    line: "#2B2E35",
    grid: "#23262D",
    cobalt: "#7E9BFF",
    vermilion: "#FF6B3B",
    sky: "#5EBEFF",
    acid: "#C9E95B",
    plum: "#AB90FF",
    sand: "#D9B97E",
    white: "#FFFFFF",
  },
};

export const LANGUAGE_PALETTE = {
  light: ["#2547FF", "#FF4D22", "#1F8FE8", "#9FBE18", "#7250E8", "#C8A66B"],
  dark: ["#7E9BFF", "#FF6B3B", "#5EBEFF", "#C9E95B", "#AB90FF", "#D9B97E"],
};

const FONT_KEYS = {
  display: "display",
  serif: "serif",
  serifItalic: "serifItalic",
  mono: "mono",
  monoBold: "monoBold",
};

/**
 * Convert a single line of text to outlined vector paths. Outlining makes the
 * visual identical on macOS, Windows, Linux, iOS and Android.
 */
export function measureText(text, style, size, tracking = 0) {
  const font = getFonts()[FONT_KEYS[style]];
  const scale = size / font.unitsPerEm;
  const glyphs = Array.from(text).map((ch) => font.charToGlyph(ch));
  let cursor = 0;

  glyphs.forEach((glyph, index) => {
    if (index > 0) {
      cursor += font.getKerningValue(glyphs[index - 1], glyph) * scale + tracking;
    }
    cursor += (glyph.advanceWidth ?? 0) * scale;
  });

  return Math.max(0, cursor);
}

export function textOutline(text, style, size, tracking = 0) {
  const font = getFonts()[FONT_KEYS[style]];
  const scale = size / font.unitsPerEm;
  const glyphs = Array.from(String(text)).map((ch) => font.charToGlyph(ch));
  const path = new opentype.Path();
  let cursor = 0;

  glyphs.forEach((glyph, index) => {
    if (index > 0) {
      cursor += font.getKerningValue(glyphs[index - 1], glyph) * scale + tracking;
    }
    const glyphPath = glyph.getPath(cursor, 0, size);
    path.extend(glyphPath);
    cursor += (glyph.advanceWidth ?? 0) * scale;
  });

  return { d: path.toPathData(2), width: Math.max(0, cursor) };
}

/**
 * Render one line of outlined text. `anchor` supports start | middle | end.
 */
export function text(textValue, x, y, size, options = {}) {
  const {
    style = "mono",
    fill = "currentColor",
    tracking = 0,
    anchor = "start",
    opacity = 1,
    extra = "",
  } = options;
  const content = String(textValue);
  if (!content) return "";

  const { d, width } = textOutline(content, style, size, tracking);
  const offset = anchor === "middle" ? -width / 2 : anchor === "end" ? -width : 0;

  return `<g transform="translate(${round(x + offset)} ${round(y)})" opacity="${opacity}"${extra ? ` ${extra}` : ""}><path d="${d}" fill="${fill}"/></g>`;
}

/** Text inside a pill, sized from the measured label. */
export function pill(
  label,
  x,
  y,
  theme,
  { fill = "none", stroke = theme.line, color = theme.ink, paddingX = 14, height = 30, size = 12, tracking = 1.2 } = {},
) {
  const style = "monoBold";
  const width = measureText(label, style, size, tracking) + paddingX * 2;
  return {
    width,
    svg: `<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${height}" rx="${height / 2}" fill="${fill === "none" ? "none" : fill}" stroke="${stroke}" stroke-width="1"/>${text(label, x + paddingX, y + height / 2 + size * 0.35, size, { style, fill: color, tracking })}`,
  };
}

export function rect(x, y, width, height, attrs = {}) {
  const parts = Object.entries(attrs)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${key}="${value}"`)
    .join(" ");
  return `<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}"${parts ? ` ${parts}` : ""}/>`;
}

export function line(x1, y1, x2, y2, attrs = {}) {
  const parts = Object.entries(attrs)
    .map(([key, value]) => `${key}="${value}"`)
    .join(" ");
  return `<line x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}"${parts ? ` ${parts}` : ""}/>`;
}

export function circle(cx, cy, r, attrs = {}) {
  const parts = Object.entries(attrs)
    .map(([key, value]) => `${key}="${value}"`)
    .join(" ");
  return `<circle cx="${round(cx)}" cy="${round(cy)}" r="${round(r)}"${parts ? ` ${parts}` : ""}/>`;
}

/**
 * Point on a smooth Catmull-Rom spline, represented as cubic Bézier segments.
 */
export function smoothPath(points, tension = 0.2) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${round(points[0][0])} ${round(points[0][1])}`;

  let d = `M ${round(points[0][0])} ${round(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) * tension;
    const c1y = p1[1] + (p2[1] - p0[1]) * tension;
    const c2x = p2[0] - (p3[0] - p1[0]) * tension;
    const c2y = p2[1] - (p3[1] - p1[1]) * tension;
    d += ` C ${round(c1x)} ${round(c1y)}, ${round(c2x)} ${round(c2y)}, ${round(p2[0])} ${round(p2[1])}`;
  }
  return d;
}

export function round(value, digits = 2) {
  return Number(Number(value).toFixed(digits));
}

export function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Validated outer SVG wrapper for a repository-hosted image. */
export function svgDocument({ width, height, title, description, defs = "", body, background = "none" }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">${escapeXml(title)}</title>
  <desc id="desc">${escapeXml(description)}</desc>
  <defs>${defs}</defs>
  ${background !== "none" ? rect(0, 0, width, height, { fill: background }) : ""}
  ${body}
</svg>
`;
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatCompact(value) {
  if (value >= 1_000_000) return `${round(value / 1_000_000, 1)}M`;
  if (value >= 10_000) return `${round(value / 1_000, 1)}k`;
  return formatNumber(value);
}

export function formatShare(ratio) {
  return `${round(ratio * 100, 1)}%`;
}
