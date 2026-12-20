import {
  THEMES,
  circle,
  line,
  measureText,
  rect,
  round,
  smoothPath,
  svgDocument,
  text,
} from "./design.mjs";

export const FLAGSHIP_PROJECTS = [
  {
    slug: "mindmyjob",
    index: "01",
    name: "MindMyJob",
    category: "AI JOB SEARCH PLATFORM",
    titleLabel: "AI job search platform",
    description: [
      "An AI job-hunting platform that turns",
      "an exhausting search into a focused pipeline.",
    ],
    stack: "NEXT.JS  /  PYTHON  /  AI PRODUCT",
    cta: "MINDMYJOB.COM  ↗",
    url: "https://www.mindmyjob.com/",
    figure: "FIG. 01 / MATCH FIELD",
    alt: "MindMyJob — an AI job-hunting platform that turns an exhausting search into a focused pipeline. Open the live system.",
  },
  {
    slug: "ranklens",
    index: "02",
    name: "RankLens",
    category: "AI SEO AGENT",
    titleLabel: "AI SEO agent",
    description: [
      "An AI SEO agent that turns search visibility",
      "into a repeatable growth workflow.",
    ],
    stack: "PYTHON  /  AI AGENT  /  SEO",
    cta: "OPEN LIVE SYSTEM  ↗",
    url: "https://ranklens-lsuj.onrender.com/",
    figure: "FIG. 02 / RANK SIGNAL",
    alt: "RankLens — an AI SEO agent that turns search visibility into a repeatable growth workflow. Open the live system.",
  },
  {
    slug: "code-craft",
    index: "03",
    name: "Code Craft",
    category: "TEXT-TO-WEBSITE BUILDER",
    titleLabel: "text-to-website builder",
    description: [
      "A text-to-website builder that turns a plain prompt",
      "into a working interface.",
    ],
    stack: "NEXT.JS  /  TYPESCRIPT  /  AI",
    cta: "OPEN LIVE SYSTEM  ↗",
    url: "https://code-craft-ankur.vercel.app/",
    figure: "FIG. 03 / PROMPT → UI",
    alt: "Code Craft — a text-to-website builder that turns a plain prompt into a working interface. Open the live system.",
  },
];

function panelBase(theme) {
  const x = 684;
  const y = 72;
  const width = 394;
  const height = 182;
  return {
    x,
    y,
    width,
    height,
    markup: [
      `<defs>
        <pattern id="plate-dots" width="17" height="17" patternUnits="userSpaceOnUse">
          <circle cx="1.2" cy="1.2" r="1.1" fill="${theme.grid}"/>
        </pattern>
        <clipPath id="plate-panel-clip">
          <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="18"/>
        </clipPath>
      </defs>`,
      rect(x, y, width, height, { rx: 18, fill: theme.paperRaised }),
      `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="url(#plate-dots)" clip-path="url(#plate-panel-clip)"/>`,
      rect(x + 0.75, y + 0.75, width - 1.5, height - 1.5, {
        rx: 18,
        fill: "none",
        stroke: theme.line,
        "stroke-width": 1.5,
      }),
    ].join(""),
  };
}

function sparkle(cx, cy, radius, fill) {
  const r = radius;
  return `<path d="M ${round(cx)} ${round(cy - r)} Q ${round(cx)} ${round(cy)} ${round(cx + r)} ${round(cy)} Q ${round(cx)} ${round(cy)} ${round(cx)} ${round(cy + r)} Q ${round(cx)} ${round(cy)} ${round(cx - r)} ${round(cy)} Q ${round(cx)} ${round(cy)} ${round(cx)} ${round(cy - r)} Z" fill="${fill}"/>`;
}

function matchField(theme) {
  const cx = 902;
  const cy = 174;

  const paths = [
    `M 716 128 C 768 128, 808 158, ${cx - 13} ${cy - 3}`,
    `M 738 188 C 792 192, 824 182, ${cx - 14} ${cy + 2}`,
    `M 772 224 C 822 222, 856 198, ${cx - 10} ${cy + 11}`,
    `M 800 108 C 836 118, 864 142, ${cx - 12} ${cy - 8}`,
    `M 748 114 C 794 106, 836 134, ${cx - 12} ${cy - 10}`,
  ];

  const candidates = [
    [716, 128, 4.2, theme.cobalt],
    [738, 188, 3.2, theme.ink],
    [752, 112, 2.6, theme.ink],
    [772, 224, 4, theme.cobalt],
    [784, 154, 3.2, theme.vermilion],
    [800, 108, 2.6, theme.ink],
    [808, 200, 3.4, theme.cobalt],
    [824, 236, 2.4, theme.ink],
    [838, 130, 4, theme.ink],
    [758, 196, 2.4, theme.ink],
  ];

  return [
    ...paths.map(
      (d) =>
        `<path d="${d}" fill="none" stroke="${theme.cobalt}" stroke-width="1.4" stroke-dasharray="2 6" stroke-linecap="round" opacity="0.58"/>`,
    ),
    circle(cx, cy, 68, { fill: "none", stroke: theme.cobalt, "stroke-width": 1.5, "stroke-dasharray": "2 7", opacity: 0.8 }),
    circle(cx, cy, 46, { fill: "none", stroke: theme.ink, "stroke-width": 1.2, opacity: 0.36 }),
    circle(cx, cy, 24, { fill: "none", stroke: theme.ink, "stroke-width": 1.2, opacity: 0.52 }),
    line(cx - 80, cy, cx - 54, cy, { stroke: theme.ink, "stroke-width": 1.2, opacity: 0.34 }),
    line(cx + 54, cy, cx + 80, cy, { stroke: theme.ink, "stroke-width": 1.2, opacity: 0.34 }),
    line(cx, cy - 80, cx, cy - 54, { stroke: theme.ink, "stroke-width": 1.2, opacity: 0.34 }),
    line(cx, cy + 54, cx, cy + 80, { stroke: theme.ink, "stroke-width": 1.2, opacity: 0.34 }),
    circle(cx - 33, cy + 33, 3.2, { fill: theme.cobalt }),
    circle(cx + 37, cy - 26, 2.6, { fill: theme.ink, opacity: 0.55 }),
    circle(cx + 8, cy + 43, 2.4, { fill: theme.vermilion }),
    ...candidates.map(([x, y, r, fill]) => circle(x, y, r, { fill, opacity: fill === theme.ink ? 0.55 : 0.95 })),
    circle(cx, cy, 13, { fill: theme.cobalt }),
    circle(cx, cy, 6, { fill: theme.vermilion }),
  ].join("");
}

function rankSignal(theme) {
  const baseline = 228;
  const bars = [
    { x: 720, height: 28, opacity: 0.24 },
    { x: 768, height: 44, opacity: 0.36 },
    { x: 816, height: 64, opacity: 0.5 },
    { x: 864, height: 88, opacity: 0.68 },
    { x: 912, height: 112, opacity: 0.86 },
    { x: 960, height: 136, opacity: 1 },
  ];

  const trendPoints = [
    [714, 208],
    [748, 197],
    [790, 184],
    [830, 164],
    [872, 144],
    [914, 126],
    [958, 112],
    [1010, 103],
  ];

  const lensX = 932;
  const lensY = 146;
  const lensR = 39;

  return [
    line(706, baseline, 1052, baseline, { stroke: theme.ink, "stroke-width": 1.2, opacity: 0.42 }),
    ...bars.map((bar) =>
      rect(bar.x, baseline - bar.height, 30, bar.height, {
        rx: 4,
        fill: theme.cobalt,
        opacity: bar.opacity,
      }),
    ),
    `<path d="${smoothPath(trendPoints, 0.18)}" fill="none" stroke="${theme.vermilion}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M 1005 94 L 1024 99 L 1013 115 Z" fill="${theme.vermilion}"/>`,
    circle(lensX, lensY, lensR, { fill: theme.paperRaised, "fill-opacity": 0.86, stroke: theme.ink, "stroke-width": 2.2 }),
    circle(lensX, lensY, lensR - 8, { fill: "none", stroke: theme.cobalt, "stroke-width": 1.2, opacity: 0.45 }),
    line(lensX + 28, lensY + 28, lensX + 58, lensY + 58, { stroke: theme.ink, "stroke-width": 4.6, "stroke-linecap": "round" }),
    `<path d="M ${lensX - 23} ${lensY + 8} L ${lensX - 11} ${lensY + 2} L ${lensX - 1} ${lensY - 10} L ${lensX + 11} ${lensY - 14} L ${lensX + 22} ${lensY - 24}" fill="none" stroke="${theme.cobalt}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    circle(lensX + 22, lensY - 24, 3.4, { fill: theme.vermilion }),
  ].join("");
}

function promptToInterface(theme) {
  // Prompt input chip
  const chip = [
    rect(706, 121, 140, 68, { rx: 14, fill: theme.paper, stroke: theme.ink, "stroke-width": 1.7 }),
    line(722, 145, 814, 145, { stroke: theme.ink, "stroke-width": 2.6, "stroke-linecap": "round" }),
    line(722, 161, 784, 161, { stroke: theme.ink, "stroke-width": 2.6, "stroke-linecap": "round", opacity: 0.72 }),
    rect(793, 151, 3, 17, { rx: 1.5, fill: theme.vermilion }),
    text("PROMPT", 710, 110, 10.5, { style: "monoBold", fill: theme.muted, tracking: 1.1 }),
  ].join("");

  // Signal path from prompt to interface
  const connector = [
    line(852, 155, 888, 155, { stroke: theme.cobalt, "stroke-width": 1.8, "stroke-dasharray": "2 6", "stroke-linecap": "round" }),
    circle(896, 155, 3.2, { fill: theme.cobalt }),
    sparkle(872, 126, 5, theme.cobalt),
  ].join("");

  // Wireframe browser window
  const windowMarkup = [
    rect(902, 92, 144, 120, { rx: 12, fill: theme.paper, stroke: theme.ink, "stroke-width": 1.8 }),
    line(902, 114, 1046, 114, { stroke: theme.ink, "stroke-width": 1.3, opacity: 0.45 }),
    circle(916, 103, 2.6, { fill: theme.vermilion }),
    circle(926, 103, 2.6, { fill: theme.sand }),
    circle(936, 103, 2.6, { fill: theme.cobalt }),
    rect(914, 124, 120, 34, { rx: 5, fill: theme.cobalt }),
    rect(924, 135, 54, 3, { rx: 1.5, fill: theme.paper, opacity: 0.92 }),
    rect(924, 143, 34, 3, { rx: 1.5, fill: theme.paper, opacity: 0.62 }),
    circle(1020, 138, 5, { fill: theme.vermilion }),
    rect(914, 168, 35, 14, { rx: 3, fill: theme.ink, opacity: 0.2 }),
    rect(957, 168, 35, 14, { rx: 3, fill: theme.ink, opacity: 0.2 }),
    rect(1000, 168, 34, 14, { rx: 3, fill: theme.ink, opacity: 0.2 }),
    rect(914, 192, 84, 3, { rx: 1.5, fill: theme.ink, opacity: 0.32 }),
    rect(914, 200, 56, 3, { rx: 1.5, fill: theme.ink, opacity: 0.2 }),
  ].join("");

  return [
    chip,
    connector,
    `<g transform="rotate(-3 974 152)">${windowMarkup}</g>`,
    sparkle(1048, 96, 7, theme.vermilion),
    sparkle(900, 214, 4, theme.vermilion),
  ].join("");
}

const MOTIFS = {
  mindmyjob: matchField,
  ranklens: rankSignal,
  "code-craft": promptToInterface,
};

function renderProject(project, themeName) {
  const theme = THEMES[themeName];
  const width = 1120;
  const height = 318;
  const panel = panelBase(theme);
  const motif = MOTIFS[project.slug](theme);

  const header = "SELECTED SYSTEMS";
  const headerWidth = measureText(header, "monoBold", 13.5, 1.6);

  const body = [
    rect(0, 0, width, height, { fill: theme.paper }),
    rect(0.75, 0.75, width - 1.5, height - 1.5, {
      rx: 24,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),
    text(header, 48, 41, 13.5, {
      style: "monoBold",
      fill: theme.cobalt,
      tracking: 1.6,
    }),
    text(`/ ${project.index}`, 48 + headerWidth + 14, 41, 13.5, {
      style: "mono",
      fill: theme.ink,
      tracking: 1.25,
      opacity: 0.8,
    }),
    text(project.category, width - 48, 41, 12.5, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.1,
      anchor: "end",
    }),
    line(48, 58, width - 48, 58, { stroke: theme.line, "stroke-width": 1 }),

    text(project.name, 40, 156, 100, {
      style: "display",
      fill: theme.ink,
    }),
    ...project.description.map((lineText, index) =>
      text(lineText, 44, 210 + index * 33, 31, {
        style: "serifItalic",
        fill: theme.ink,
      }),
    ),
    text(project.stack, 44, 287, 13.5, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.2,
    }),
    text(project.cta, width - 48, 287, 14, {
      style: "monoBold",
      fill: theme.vermilion,
      tracking: 1.25,
      anchor: "end",
    }),

    panel.markup,
    text(project.figure, panel.x + 17, panel.y + 24, 11, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.05,
    }),
    motif,
  ].join("\n  ");

  const title = `${project.name} — ${project.titleLabel} by Ankur Sarkar`;
  const description = `${project.description.join(" ")} Stack: ${project.stack.replaceAll("  /  ", ", ")}.`;

  return svgDocument({
    width,
    height,
    title,
    description,
    body,
    background: theme.paper,
  });
}

export function renderProjectPlate(project, themeName) {
  return renderProject(project, themeName);
}

/** Narrow-screen project plate with the same figure scaled to full panel width. */
export function renderProjectPlateMobile(project, themeName) {
  const theme = THEMES[themeName];
  const width = 720;
  const height = 662;
  const panel = panelBase(theme);
  const motif = MOTIFS[project.slug](theme);

  const header = `SELECTED SYSTEMS  /  ${project.index}`;

  const body = [
    rect(0, 0, width, height, { fill: theme.paper }),
    rect(0.75, 0.75, width - 1.5, height - 1.5, {
      rx: 24,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),
    text(header, 34, 41, 14, {
      style: "monoBold",
      fill: theme.cobalt,
      tracking: 1.35,
    }),
    text(project.category, width - 34, 41, 12.5, {
      style: "mono",
      fill: theme.muted,
      tracking: 0.9,
      anchor: "end",
    }),
    line(34, 60, width - 34, 60, { stroke: theme.line, "stroke-width": 1 }),

    text(project.name, 30, 162, 94, {
      style: "display",
      fill: theme.ink,
    }),
    ...project.description.map((lineText, index) =>
      text(lineText, 36, 218 + index * 36, 31, {
        style: "serifItalic",
        fill: theme.ink,
      }),
    ),

    // Scale the 394x182 artwork panel to 618.6x285.7 and centre it.
    `<g transform="translate(51 284) scale(1.57) translate(-684 -72)">
      ${panel.markup}
      ${text(project.figure, panel.x + 17, panel.y + 24, 11, {
        style: "monoBold",
        fill: theme.muted,
        tracking: 1.05,
      })}
      ${motif}
    </g>`,

    text(project.stack, 36, 626, 14, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.05,
    }),
    text(project.cta, width - 36, 626, 15, {
      style: "monoBold",
      fill: theme.vermilion,
      tracking: 1.1,
      anchor: "end",
    }),
  ].join("\n  ");

  return svgDocument({
    width,
    height,
    title: `${project.name} — ${project.titleLabel} by Ankur Sarkar`,
    description: `${project.description.join(" ")} Stack: ${project.stack.replaceAll("  /  ", ", ")}.`,
    body,
    background: theme.paper,
  });
}
