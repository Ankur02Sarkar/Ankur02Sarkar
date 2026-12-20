import {
  THEMES,
  circle,
  line,
  measureText,
  rect,
  round,
  svgDocument,
  text,
} from "./design.mjs";

export const STACK_LAYERS = [
  {
    index: "01",
    name: "Core languages",
    accent: "cobalt",
    glyph: "code",
    lines: ["TypeScript · JavaScript · Python", "C · C++"],
    plain: "TypeScript, JavaScript, Python, C, C++",
  },
  {
    index: "02",
    name: "AI & automation",
    accent: "vermilion",
    glyph: "spark",
    lines: ["Generative AI · AI agents", "Automation workflows · Web scraping"],
    plain: "Generative AI, AI agents, automation workflows, web scraping",
  },
  {
    index: "03",
    name: "Frontend",
    accent: "sky",
    glyph: "window",
    lines: ["React · Next.js · React Native · Vue.js", "Tailwind CSS · shadcn/ui · Bootstrap"],
    plain: "React, Next.js, React Native, Vue.js, Tailwind CSS, shadcn/ui, Bootstrap",
  },
  {
    index: "04",
    name: "Backend & data",
    accent: "acid",
    glyph: "server",
    lines: ["Node.js · Express.js · FastAPI · REST APIs", "MongoDB · SQL · Firebase"],
    plain: "Node.js, Express.js, FastAPI, REST APIs, MongoDB, SQL, Firebase",
  },
  {
    index: "05",
    name: "Cloud & product",
    accent: "plum",
    glyph: "network",
    lines: ["AWS deployment pipelines · Stripe · Clerk", "Liveblocks · Convex · Cloudinary"],
    plain: "AWS deployment pipelines, Stripe, Clerk, Liveblocks, Convex, Cloudinary",
  },
  {
    index: "06",
    name: "Craft & systems",
    accent: "sand",
    glyph: "compass",
    lines: ["Git · Figma · Chromium extensions", "Plasmo · WXT · Vite · Vanilla JS", "PWAs · Real-time collaboration"],
    plain: "Git, Figma, Chromium extensions (Plasmo, WXT, Vite, Vanilla JS), PWAs, real-time collaboration",
  },
];

function sparkle(cx, cy, radius, fill) {
  const r = radius;
  return `<path d="M ${round(cx)} ${round(cy - r)} Q ${round(cx)} ${round(cy)} ${round(cx + r)} ${round(cy)} Q ${round(cx)} ${round(cy)} ${round(cx)} ${round(cy + r)} Q ${round(cx)} ${round(cy)} ${round(cx - r)} ${round(cy)} Q ${round(cx)} ${round(cy)} ${round(cx)} ${round(cy - r)} Z" fill="${fill}"/>`;
}

function renderGlyph(kind, theme, accent, cx, cy) {
  const stroke = { fill: "none", stroke: accent, "stroke-width": 2.4, "stroke-linecap": "round", "stroke-linejoin": "round" };
  const strokes = (d) => `<path d="${d}" ${Object.entries(stroke).map(([k, v]) => `${k}="${v}"`).join(" ")}/>`;

  if (kind === "code") {
    return [
      strokes(`M ${cx - 5} ${cy - 13} L ${cx - 19} ${cy} L ${cx - 5} ${cy + 13}`),
      strokes(`M ${cx + 5} ${cy - 13} L ${cx + 19} ${cy} L ${cx + 5} ${cy + 13}`),
      line(cx + 6, cy - 15, cx - 6, cy + 15, { stroke: theme.ink, "stroke-width": 2.2, "stroke-linecap": "round", opacity: 0.55 }),
    ].join("");
  }
  if (kind === "spark") {
    return [
      sparkle(cx, cy + 1, 16, accent),
      circle(cx + 16, cy - 13, 4, { fill: theme.vermilion }),
      circle(cx - 16, cy + 15, 2.6, { fill: theme.ink, opacity: 0.5 }),
    ].join("");
  }
  if (kind === "window") {
    return [
      rect(cx - 20, cy - 15, 40, 30, { rx: 5, fill: "none", stroke: accent, "stroke-width": 2.2 }),
      line(cx - 20, cy - 6, cx + 20, cy - 6, { stroke: accent, "stroke-width": 1.6, opacity: 0.7 }),
      circle(cx - 14, cy - 10.5, 1.6, { fill: accent }),
      circle(cx - 8.5, cy - 10.5, 1.6, { fill: accent, opacity: 0.55 }),
      rect(cx - 14, cy - 1, 28, 5, { rx: 1.5, fill: accent, opacity: 0.85 }),
      rect(cx - 14, cy + 7, 12, 4, { rx: 1.5, fill: theme.ink, opacity: 0.4 }),
      rect(cx + 2, cy + 7, 12, 4, { rx: 1.5, fill: theme.ink, opacity: 0.22 }),
    ].join("");
  }
  if (kind === "server") {
    return [
      rect(cx - 18, cy - 16, 36, 13, { rx: 4, fill: "none", stroke: accent, "stroke-width": 2.2 }),
      rect(cx - 18, cy + 3, 36, 13, { rx: 4, fill: "none", stroke: accent, "stroke-width": 2.2, opacity: 0.58 }),
      circle(cx - 11, cy - 9.5, 2.2, { fill: accent }),
      circle(cx - 11, cy + 9.5, 2.2, { fill: accent, opacity: 0.65 }),
      line(cx - 3, cy - 9.5, cx + 11, cy - 9.5, { stroke: accent, "stroke-width": 2, "stroke-linecap": "round", opacity: 0.7 }),
      line(cx - 3, cy + 9.5, cx + 11, cy + 9.5, { stroke: accent, "stroke-width": 2, "stroke-linecap": "round", opacity: 0.45 }),
    ].join("");
  }
  if (kind === "network") {
    return [
      line(cx - 14, cy + 9, cx, cy - 13, { stroke: accent, "stroke-width": 1.8, opacity: 0.65 }),
      line(cx, cy - 13, cx + 15, cy + 7, { stroke: accent, "stroke-width": 1.8, opacity: 0.65 }),
      line(cx - 14, cy + 9, cx + 15, cy + 7, { stroke: accent, "stroke-width": 1.8, opacity: 0.4 }),
      circle(cx, cy - 13, 6, { fill: accent }),
      circle(cx - 14, cy + 9, 5, { fill: theme.paperRaised, stroke: accent, "stroke-width": 2.2 }),
      circle(cx + 15, cy + 7, 5, { fill: theme.paperRaised, stroke: accent, "stroke-width": 2.2 }),
    ].join("");
  }
  return [
    line(cx - 18, cy, cx + 18, cy, { stroke: accent, "stroke-width": 2.2, "stroke-linecap": "round" }),
    line(cx, cy - 18, cx, cy + 18, { stroke: accent, "stroke-width": 2.2, "stroke-linecap": "round" }),
    line(cx - 11, cy - 11, cx + 11, cy + 11, { stroke: accent, "stroke-width": 1.8, "stroke-linecap": "round", opacity: 0.6 }),
    line(cx + 11, cy - 11, cx - 11, cy + 11, { stroke: accent, "stroke-width": 1.8, "stroke-linecap": "round", opacity: 0.6 }),
    circle(cx, cy, 4.2, { fill: theme.ink }),
  ].join("");
}

function plateHeader(theme, width, { mobile }) {
  const left = mobile ? 34 : 44;
  const right = width - left;
  const wordWidth = measureText("STACK", "monoBold", mobile ? 15 : 14, 1.6);
  const footerY = mobile ? 1188 : 626;
  const baselineY = mobile ? 1212 : 648;
  return {
    header: [
      text("STACK", left, mobile ? 44 : 43, mobile ? 15 : 14, {
        style: "monoBold",
        fill: theme.cobalt,
        tracking: 1.6,
      }),
      text("/ TOOLKIT", left + wordWidth + 13, mobile ? 44 : 43, mobile ? 13.5 : 13.5, {
        style: "mono",
        fill: theme.ink,
        tracking: 1.2,
        opacity: 0.82,
      }),
      text("06 LAYERS  /  END TO END", right, mobile ? 44 : 43, mobile ? 12.5 : 12.5, {
        style: "mono",
        fill: theme.muted,
        tracking: 1.05,
        anchor: "end",
      }),
      line(left, mobile ? 62 : 60, right, mobile ? 62 : 60, { stroke: theme.line, "stroke-width": 1 }),
      line(left, footerY, right, footerY, { stroke: theme.line, "stroke-width": 1 }),
      text("ANKUR SARKAR  /  TOOLKIT", left, baselineY, 13, {
        style: "mono",
        fill: theme.muted,
        tracking: 1.0,
      }),
      text(mobile ? "ANKUR.CODES / 2026" : "TYPE  ·  MODEL  ·  INTERFACE  ·  INFRASTRUCTURE", right, baselineY, 13, {
        style: "mono",
        fill: theme.muted,
        tracking: mobile ? 0.95 : 0.85,
        anchor: "end",
      }),
    ].join("\n  "),
  };
}

function tile(theme, layer, x, y, width, height, { mobile }) {
  const accent = theme[layer.accent];
  const pad = 22;
  const titleSize = mobile ? 42 : 40;
  const toolsSize = mobile ? 19 : 15.5;
  const lineHeight = mobile ? 24.5 : 22;
  const firstToolY = y + (mobile ? 106 : 105);

  return [
    rect(x, y, width, height, { rx: 16, fill: theme.paperRaised }),
    rect(x + 0.75, y + 0.75, width - 1.5, height - 1.5, {
      rx: 16,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),
    rect(x + pad, y + 22, 24, 5, { rx: 2.5, fill: accent }),
    text(layer.index, x + pad + 34, y + 31, mobile ? 14 : 13, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.1,
    }),
    `<g transform="translate(0 0)">${renderGlyph(layer.glyph, theme, accent, x + width - 48, y + 40)}</g>`,
    text(layer.name, x + pad - 2, y + (mobile ? 78 : 78), titleSize, {
      style: "display",
      fill: theme.ink,
    }),
    ...layer.lines.map((entry, index) =>
      text(entry, x + pad, firstToolY + index * lineHeight, toolsSize, {
        style: "mono",
        fill: theme.ink,
        tracking: 0.1,
        opacity: 0.84,
      }),
    ),
  ].join("");
}

/** Stack plate: 2×3 toolkit tiles on desktop. */
export function renderStack(themeName) {
  const theme = THEMES[themeName];
  const width = 1120;
  const height = 664;
  const left = 44;
  const { header } = plateHeader(theme, width, { mobile: false });
  const tileWidth = 512;
  const tileHeight = 164;
  const columns = [34, 574];
  const rowsY = [78, 258, 438];

  const tiles = STACK_LAYERS.map((layer, index) =>
    tile(theme, layer, columns[index % 2], rowsY[Math.floor(index / 2)], tileWidth, tileHeight, {
      mobile: false,
    }),
  );

  const body = [
    rect(0, 0, width, height, { fill: theme.paper }),
    rect(0.75, 0.75, width - 1.5, height - 1.5, {
      rx: 24,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),
    header,
    ...tiles,
  ].join("\n  ");

  return svgDocument({
    width,
    height,
    title: "Ankur Sarkar — stack and toolkit",
    description: STACK_LAYERS.map((layer) => `${layer.name}: ${layer.plain}`).join(". ") + ".",
    body,
    background: theme.paper,
  });
}

/** Stack plate: one readable tile per row on narrow screens. */
export function renderStackMobile(themeName) {
  const theme = THEMES[themeName];
  const width = 720;
  const height = 1232;
  const { header } = plateHeader(theme, width, { mobile: true });
  const tileWidth = 652;
  const tileHeight = 168;
  const gap = 16;
  const firstY = 78;

  const tiles = STACK_LAYERS.map((layer, index) =>
    tile(theme, layer, 34, firstY + index * (tileHeight + gap), tileWidth, tileHeight, {
      mobile: true,
    }),
  );

  const body = [
    rect(0, 0, width, height, { fill: theme.paper }),
    rect(0.75, 0.75, width - 1.5, height - 1.5, {
      rx: 24,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),
    header,
    ...tiles,
  ].join("\n  ");

  return svgDocument({
    width,
    height,
    title: "Ankur Sarkar — stack and toolkit",
    description: STACK_LAYERS.map((layer) => `${layer.name}: ${layer.plain}`).join(". ") + ".",
    body,
    background: theme.paper,
  });
}
