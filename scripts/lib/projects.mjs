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

export const FLAGSHIP_PROJECTS = [
  {
    slug: "framekit",
    index: "01",
    name: "FrameKit",
    category: "AGENTIC VIDEO STUDIO",
    titleLabel: "agentic video studio",
    description: [
      "A local-first desktop studio where coding agents",
      "edit, preview and export videos end to end.",
    ],
    stack: "RUST  /  TYPESCRIPT  /  FFMPEG",
    cta: "FRAMEKIT.ANKUR.CODES  ↗",
    url: "https://framekit.ankur.codes/",
    figure: "FIG. 01 / EDIT TIMELINE",
    alt: "FrameKit — a local-first desktop studio where coding agents edit, preview and export videos end to end. Open the live system.",
  },
  {
    slug: "commit-sniffer",
    index: "02",
    name: "Commit Sniffer",
    category: "PRE-COMMIT POLICY GATE",
    titleLabel: "pre-commit policy gate",
    description: [
      "A deterministic pre-commit gate that catches",
      "secrets, unsafe code and supply-chain risks.",
    ],
    stack: "TYPESCRIPT  /  BUN  /  AST",
    cta: "VIEW ON GITHUB  ↗",
    url: "https://github.com/Ankur02Sarkar/Commit-Sniffer",
    figure: "FIG. 02 / DIFF GATE",
    alt: "Commit Sniffer — a deterministic pre-commit gate that catches secrets, unsafe code and supply-chain risks. Open the repository.",
  },
  {
    slug: "mindmyjob",
    index: "03",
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
    figure: "FIG. 03 / MATCH FIELD",
    alt: "MindMyJob — an AI job-hunting platform that turns an exhausting search into a focused pipeline. Open the live system.",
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

function timelineMotif(theme) {
  // Preview player card
  const preview = [
    rect(712, 110, 182, 90, { rx: 12, fill: theme.paper, stroke: theme.ink, "stroke-width": 1.8 }),
    rect(722, 118, 162, 54, { rx: 6, fill: theme.paperRaised }),
    circle(803, 145, 13, { fill: theme.cobalt }),
    `<path d="M 799 138 L 799 152 L 810 145 Z" fill="${theme.paper}"/>`,
    line(722, 186, 874, 186, { stroke: theme.ink, "stroke-width": 1.4, opacity: 0.22 }),
    line(722, 186, 804, 186, { stroke: theme.cobalt, "stroke-width": 2.4, "stroke-linecap": "round" }),
    circle(804, 186, 3.4, { fill: theme.vermilion }),
  ].join("");

  // Agent prompt card
  const agent = [
    rect(910, 110, 154, 90, { rx: 12, fill: theme.paper, stroke: theme.ink, "stroke-width": 1.8 }),
    circle(926, 126, 4, { fill: theme.vermilion }),
    rect(938, 122, 60, 5, { rx: 2.5, fill: theme.ink, opacity: 0.5 }),
    rect(924, 140, 112, 5, { rx: 2.5, fill: theme.ink, opacity: 0.32 }),
    rect(924, 153, 82, 5, { rx: 2.5, fill: theme.ink, opacity: 0.22 }),
    rect(920, 166, 134, 24, { rx: 8, fill: theme.paper, stroke: theme.cobalt, "stroke-width": 1.4 }),
    sparkle(935, 178, 6, theme.cobalt),
    rect(948, 175.5, 68, 5, { rx: 2.5, fill: theme.ink, opacity: 0.45 }),
    circle(1040, 178, 8, { fill: theme.vermilion }),
    `<path d="M 1037 174 L 1037 182 L 1044 178 Z" fill="${theme.paper}"/>`,
  ].join("");

  // Timeline ruler, clips and audio lane
  const ticks = [];
  for (let x = 712; x <= 1064; x += 44) {
    ticks.push(line(x, 204, x, 208, { stroke: theme.ink, "stroke-width": 1.2, opacity: 0.35 }));
  }
  const waveform = [];
  for (let index = 0; index < 34; index += 1) {
    const x = 715 + index * 10.4;
    const height = 3 + ((index * 7) % 9);
    waveform.push(rect(x, 229 - height / 2, 2.4, height, { rx: 1.2, fill: theme.sand, opacity: 0.85 }));
  }
  const timeline = [
    line(712, 208, 1064, 208, { stroke: theme.ink, "stroke-width": 1.2, opacity: 0.3 }),
    ...ticks,
    rect(712, 214, 70, 8, { rx: 3, fill: theme.cobalt, opacity: 0.92 }),
    rect(788, 214, 58, 8, { rx: 3, fill: theme.vermilion, opacity: 0.88 }),
    rect(852, 214, 90, 8, { rx: 3, fill: theme.cobalt, opacity: 0.42 }),
    rect(948, 214, 44, 8, { rx: 3, fill: theme.ink, opacity: 0.22 }),
    rect(998, 214, 66, 8, { rx: 3, fill: theme.sand, opacity: 0.9 }),
    ...waveform,
    line(846, 204, 846, 243, { stroke: theme.vermilion, "stroke-width": 2.2, "stroke-linecap": "round" }),
    circle(846, 204, 4.2, { fill: theme.vermilion }),
  ].join("");

  return [preview, agent, timeline].join("");
}

function diffGateMotif(theme) {
  const rows = [
    { y: 144, width: 98, pill: { x: 856, w: 76, color: theme.vermilion } },
    { y: 160, width: 136 },
    { y: 176, width: 76, pill: { x: 828, w: 62, color: theme.cobalt } },
    { y: 192, width: 112 },
    { y: 208, width: 88, pill: { x: 840, w: 70, color: theme.vermilion } },
  ];

  const diffRows = rows.flatMap((row) => {
    const items = [
      line(720, row.y + 9, 730, row.y + 9, { stroke: theme.cobalt, "stroke-width": 2.2, "stroke-linecap": "round" }),
      line(725, row.y + 4, 725, row.y + 14, { stroke: theme.cobalt, "stroke-width": 2.2, "stroke-linecap": "round" }),
      rect(738, row.y + 6, row.width, 6, { rx: 3, fill: theme.ink, opacity: 0.32 }),
    ];
    if (row.pill) {
      const { x, w, color } = row.pill;
      items.push(
        rect(x, row.y + 2, w, 15, { rx: 7.5, fill: theme.paperRaised, stroke: color, "stroke-width": 1.2 }),
        circle(x + 10, row.y + 9.5, 2.6, { fill: color }),
        rect(x + 18, row.y + 7, w - 30, 4.5, { rx: 2.25, fill: color, opacity: 0.85 }),
      );
    }
    return items;
  });

  const diffWindow = [
    rect(710, 110, 240, 120, { rx: 12, fill: theme.paper, stroke: theme.ink, "stroke-width": 1.8 }),
    circle(726, 124, 2.8, { fill: theme.vermilion }),
    circle(737, 124, 2.8, { fill: theme.sand }),
    circle(748, 124, 2.8, { fill: theme.cobalt }),
    line(710, 134, 950, 134, { stroke: theme.ink, "stroke-width": 1.2, opacity: 0.25 }),
    ...diffRows,
  ].join("");

  const gate = [
    line(954, 170, 968, 170, { stroke: theme.cobalt, "stroke-width": 1.8, "stroke-dasharray": "2 5", "stroke-linecap": "round" }),
    circle(964, 170, 3.2, { fill: theme.cobalt }),
    rect(972, 110, 96, 120, { rx: 14, fill: theme.paper, stroke: theme.ink, "stroke-width": 1.8 }),
    circle(1020, 151, 21, { fill: theme.cobalt, opacity: 0.14 }),
    circle(1020, 151, 21, { fill: "none", stroke: theme.cobalt, "stroke-width": 1.8 }),
    `<path d="M 1010 151 L 1017 158 L 1031 142" fill="none" stroke="${theme.cobalt}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    line(988, 180, 1052, 180, { stroke: theme.line, "stroke-width": 1 }),
    rect(988, 190, 64, 6, { rx: 3, fill: theme.ink, opacity: 0.36 }),
    rect(998, 203, 44, 6, { rx: 3, fill: theme.ink, opacity: 0.22 }),
    circle(1020, 216, 3, { fill: theme.vermilion }),
  ].join("");

  return [diffWindow, gate].join("");
}

const MOTIFS = {
  framekit: timelineMotif,
  "commit-sniffer": diffGateMotif,
  mindmyjob: matchField,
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
