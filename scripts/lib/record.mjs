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

export const EXPERIENCE_ROLES = [
  {
    index: "01",
    title: "React Developer",
    company: "RAPHAPLUS",
    dates: "JUL 2024 — PRESENT",
    accent: "vermilion",
    summary: [
      "Built a real-time Firebase chat system and shipped doctor consultation,",
      "health management, and PWA features.",
    ],
    metrics: [
      { value: "15%", label: "FASTER REAL-TIME SYNC" },
      { value: "10%", label: "HIGHER USER RETENTION" },
    ],
  },
  {
    index: "02",
    title: "Software Development Engineer",
    company: "CURATEIT",
    dates: "APR 2023 — MAY 2024",
    accent: "cobalt",
    summary: [
      "Shipped 12+ features, improved AI assistant bot workflows, and",
      "tightened code review and testing practices.",
    ],
    metrics: [
      { value: "18%", label: "MORE USER ENGAGEMENT" },
      { value: "12%", label: "HIGHER USER SATISFACTION" },
      { value: "25%", label: "FEWER PRODUCTION BUG REPORTS" },
    ],
  },
  {
    index: "03",
    title: "SDE Intern",
    company: "TIKAJ TECHNOLOGIES",
    dates: "INTERNSHIP",
    accent: "sky",
    summary: [
      "Built Vue.js and Linux-based solutions and supported deployment",
      "pipelines and workflow improvements.",
    ],
    metrics: [
      { value: "20%", label: "FASTER DEVELOPMENT" },
      { value: "500+", label: "USERS SUPPORTED" },
    ],
  },
];

export const EDUCATION = {
  degreeLines: ["B.Tech in Electronics and", "Communication Engineering"],
  school: "JIS College of Engineering · Kalyani, India",
  dates: "OCT 2020 — MAY 2024",
  cgpa: "8.79",
};

export const AWARDS = [
  {
    title: "Diversion Hackathon",
    tag: "WINNER",
    detail: "Replit × 5ireLabs track",
    accent: "vermilion",
  },
  {
    title: "Wonderathon AR Hackathon",
    tag: "WINNER",
    detail: "Augmented reality hackathon",
    accent: "vermilion",
  },
  {
    title: "Web Development Lead",
    tag: "LEADERSHIP",
    detail: "GDSC JISCE · 200+ students impacted",
    accent: "cobalt",
  },
];

function sparkle(cx, cy, radius, fill) {
  const r = radius;
  return `<path d="M ${round(cx)} ${round(cy - r)} Q ${round(cx)} ${round(cy)} ${round(cx + r)} ${round(cy)} Q ${round(cx)} ${round(cy)} ${round(cx)} ${round(cy + r)} Q ${round(cx)} ${round(cy)} ${round(cx - r)} ${round(cy)} Q ${round(cx)} ${round(cy)} ${round(cx)} ${round(cy - r)} Z" fill="${fill}"/>`;
}

function frame(theme, width, height, { mobile, index, title, meta, footerLeft, footerRight }) {
  const left = mobile ? 34 : 44;
  const right = width - left;
  const word = "TRACK RECORD";
  const wordWidth = measureText(word, "monoBold", mobile ? 15 : 14, 1.5);
  const headerY = mobile ? 44 : 43;
  const dividerY = mobile ? 62 : 60;
  const footerLineY = height - (mobile ? 48 : 40);
  const footerTextY = height - (mobile ? 19 : 16);
  return [
    rect(0, 0, width, height, { fill: theme.paper }),
    rect(0.75, 0.75, width - 1.5, height - 1.5, {
      rx: 24,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),
    text(word, left, headerY, mobile ? 15 : 14, {
      style: "monoBold",
      fill: theme.cobalt,
      tracking: 1.5,
    }),
    text(`/ ${index} — ${title}`, left + wordWidth + 13, headerY, mobile ? 13.5 : 13.5, {
      style: "mono",
      fill: theme.ink,
      tracking: 1.1,
      opacity: 0.82,
    }),
    text(meta, right, headerY, mobile ? 12.5 : 12.5, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.0,
      anchor: "end",
    }),
    line(left, dividerY, right, dividerY, { stroke: theme.line, "stroke-width": 1 }),
    line(left, footerLineY, right, footerLineY, { stroke: theme.line, "stroke-width": 1 }),
    text(footerLeft, left, footerTextY, 13, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.0,
    }),
    text(footerRight, right, footerTextY, 13, {
      style: "mono",
      fill: theme.muted,
      tracking: 0.95,
      anchor: "end",
    }),
  ];
}

function experienceDescription() {
  return (
    EXPERIENCE_ROLES.map(
      (role) =>
        `${role.title} at ${role.company}${role.dates === "INTERNSHIP" ? " (internship)" : ` (${role.dates})`}: ${role.summary.join(" ")} Results: ${role.metrics
          .map((metric) => `${metric.value} ${metric.label.toLowerCase()}`)
          .join(", ")}.`,
    ).join(" ") + " Experience: React Developer at RAPHAPLUS, Software Development Engineer at CURATEIT, and SDE Intern at TIKAJ Technologies."
  );
}

/** Desktop experience ledger: three role bands with quantified outcomes. */
export function renderExperience(themeName) {
  const theme = THEMES[themeName];
  const width = 1120;
  const height = 852;
  const left = 44;
  const bandTop = 78;
  const bandStep = 238;
  const bands = [];

  EXPERIENCE_ROLES.forEach((role, roleIndex) => {
    const top = bandTop + roleIndex * bandStep;
    const accent = theme[role.accent];
    const titleWidth = measureText(role.title, "display", 52);
    const companyX = left + titleWidth + 16;

    bands.push(
      text(role.index, left, top + 20, 14, {
        style: "monoBold",
        fill: accent,
        tracking: 1.3,
      }),
      text(role.dates, width - left, top + 20, 13, {
        style: "mono",
        fill: theme.muted,
        tracking: 1.1,
        anchor: "end",
      }),
      text(role.title, left - 2, top + 78, 52, {
        style: "display",
        fill: theme.ink,
      }),
      text(role.company, companyX, top + 76, 34, {
        style: "serifItalic",
        fill: accent,
      }),
      ...role.summary.map((summaryLine, index) =>
        text(summaryLine, left, top + 113 + index * 29, 25, {
          style: "serifItalic",
          fill: theme.ink,
        }),
      ),
    );

    const columnXs = role.metrics.length === 2 ? [44, 560] : [44, 392, 740];
    role.metrics.forEach((metric, metricIndex) => {
      const x = columnXs[metricIndex];
      bands.push(
        text(metric.value, x - 2, top + 202, 58, {
          style: "display",
          fill: theme.ink,
        }),
        text(metric.label, x, top + 222, 12.5, {
          style: "monoBold",
          fill: theme.muted,
          tracking: 1.05,
        }),
      );
    });

    if (roleIndex < EXPERIENCE_ROLES.length - 1) {
      bands.push(
        line(left, top + bandStep - 3, width - left, top + bandStep - 3, {
          stroke: theme.line,
          "stroke-width": 1,
        }),
      );
    }
  });

  const body = [
    ...frame(theme, width, height, {
      mobile: false,
      index: "01",
      title: "EXPERIENCE",
      meta: "THREE ROLES  /  MEASURED IMPACT",
      footerLeft: "ANKUR SARKAR  /  TRACK RECORD",
      footerRight: "REACT  ·  FULL-STACK  ·  AI",
    }),
    ...bands,
  ].join("\n  ");

  return svgDocument({
    width,
    height,
    title: "Ankur Sarkar — experience and measured impact",
    description: experienceDescription(),
    body,
    background: theme.paper,
  });
}

/** Narrow-screen experience: stacked bands, metrics in a two-column grid. */
export function renderExperienceMobile(themeName) {
  const theme = THEMES[themeName];
  const width = 720;
  const height = 1090;
  const left = 34;
  const right = width - left;
  const blocks = [];
  let top = 82;

  EXPERIENCE_ROLES.forEach((role, roleIndex) => {
    const accent = theme[role.accent];
    const rows = Math.ceil(role.metrics.length / 2);
    const blockHeight = 268 + (rows - 1) * 80;

    blocks.push(
      text(role.index, left, top + 18, 15, {
        style: "monoBold",
        fill: accent,
        tracking: 1.2,
      }),
      text(role.dates, right, top + 18, 13.5, {
        style: "mono",
        fill: theme.muted,
        tracking: 0.95,
        anchor: "end",
      }),
      text(role.title, left - 2, top + 68, 46, {
        style: "display",
        fill: theme.ink,
      }),
      text(role.company, left, top + 101, 30, {
        style: "serifItalic",
        fill: accent,
      }),
      ...role.summary.map((summaryLine, index) =>
        text(summaryLine, left, top + 139 + index * 32, 26, {
          style: "serifItalic",
          fill: theme.ink,
        }),
      ),
    );

    role.metrics.forEach((metric, metricIndex) => {
      const col = metricIndex % 2;
      const row = Math.floor(metricIndex / 2);
      const x = col === 0 ? 34 : 386;
      const valueY = top + 232 + row * 80;
      blocks.push(
        text(metric.value, x - 2, valueY, 54, {
          style: "display",
          fill: theme.ink,
        }),
        text(metric.label, x, valueY + 22, 15, {
          style: "monoBold",
          fill: theme.muted,
          tracking: 0.55,
        }),
      );
    });

    top += blockHeight;
    if (roleIndex < EXPERIENCE_ROLES.length - 1) {
      blocks.push(
        line(left, top - 2, right, top - 2, { stroke: theme.line, "stroke-width": 1 }),
      );
      top += 24;
    }
  });

  const body = [
    ...frame(theme, width, height, {
      mobile: true,
      index: "01",
      title: "EXPERIENCE",
      meta: "03 ROLES",
      footerLeft: "ANKUR SARKAR  /  TRACK RECORD",
      footerRight: "REACT  ·  FULL-STACK  ·  AI",
    }),
    ...blocks,
  ].join("\n  ");

  return svgDocument({
    width,
    height,
    title: "Ankur Sarkar — experience and measured impact",
    description: experienceDescription(),
    body,
    background: theme.paper,
  });
}

function foundationDescription() {
  return `Education: ${EDUCATION.degreeLines.join(" ")}, ${EDUCATION.school}, ${EDUCATION.dates.replace("—", "to")}, CGPA ${EDUCATION.cgpa}. Awards and leadership: ${AWARDS.map(
    (award) => `${award.title}, ${award.tag.toLowerCase()}${award.detail ? `, ${award.detail}` : ""}`,
  ).join("; ")}.`;
}

/** Desktop foundation plate: education on the left, awards on the right. */
export function renderFoundation(themeName) {
  const theme = THEMES[themeName];
  const width = 1120;
  const height = 420;
  const left = 44;
  const right = width - left;
  const dividerX = 624;
  const awardX = 652;
  const awardTitleX = 678;
  const cgpaWidth = measureText(EDUCATION.cgpa, "display", 92);
  const cgpaLabelX = 42 + cgpaWidth + 20;

  const awardRows = [];
  const rowStarts = [126, 214, 302];
  AWARDS.forEach((award, index) => {
    const y = rowStarts[index];
    const accent = theme[award.accent];
    awardRows.push(
      sparkle(awardX + 9, y + 10, 9, accent),
      text(award.title, awardTitleX, y + 20, 30, {
        style: "display",
        fill: theme.ink,
      }),
      text(award.tag, right, y + 18, 14, {
        style: "monoBold",
        fill: accent,
        tracking: 1.2,
        anchor: "end",
      }),
      text(award.detail, awardTitleX, y + 48, 24, {
        style: "serif",
        fill: theme.muted,
      }),
      ...(index < AWARDS.length - 1
        ? [line(awardTitleX, y + 68, right, y + 68, { stroke: theme.line, "stroke-width": 1 })]
        : []),
    );
  });

  const body = [
    ...frame(theme, width, height, {
      mobile: false,
      index: "02",
      title: "FOUNDATION",
      meta: "EDUCATION  /  AWARDS  /  LEADERSHIP",
      footerLeft: "ANKUR SARKAR  /  TRACK RECORD",
      footerRight: "ENGINEERING  ·  BUILDING  ·  COMMUNITY",
    }),
    line(dividerX, 84, dividerX, 352, { stroke: theme.line, "stroke-width": 1 }),

    text("EDUCATION", left, 94, 13.5, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.2,
    }),
    ...EDUCATION.degreeLines.map((degreeLine, index) =>
      text(degreeLine, left - 2, 148 + index * 45, 44, {
        style: "display",
        fill: theme.ink,
      }),
    ),
    text(EDUCATION.school, left, 234, 27, {
      style: "serif",
      fill: theme.ink,
      opacity: 0.86,
    }),
    text(EDUCATION.dates, left, 263, 14.5, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.1,
    }),
    text(EDUCATION.cgpa, 40, 352, 92, {
      style: "display",
      fill: theme.vermilion,
    }),
    text("CGPA", cgpaLabelX, 328, 15, {
      style: "monoBold",
      fill: theme.ink,
      tracking: 1.15,
    }),
    text("/ 10", cgpaLabelX, 350, 14, {
      style: "mono",
      fill: theme.muted,
      tracking: 0.8,
    }),

    text("AWARDS & LEADERSHIP", awardX, 94, 13.5, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.2,
    }),
    ...awardRows,
  ].join("\n  ");

  return svgDocument({
    width,
    height,
    title: "Ankur Sarkar — education, awards and leadership",
    description: foundationDescription(),
    body,
    background: theme.paper,
  });
}

/** Narrow-screen foundation plate: education first, then awards. */
export function renderFoundationMobile(themeName) {
  const theme = THEMES[themeName];
  const width = 720;
  const height = 760;
  const left = 34;
  const right = width - left;
  const cgpaWidth = measureText(EDUCATION.cgpa, "display", 92);
  const cgpaLabelX = 30 + cgpaWidth + 18;
  const awardTitleX = 66;
  const rows = [];
  const rowStarts = [430, 522, 614];

  AWARDS.forEach((award, index) => {
    const y = rowStarts[index];
    const accent = theme[award.accent];
    rows.push(
      sparkle(left + 10, y + 12, 9, accent),
      text(award.title, awardTitleX, y + 22, 34, {
        style: "display",
        fill: theme.ink,
      }),
      text(award.tag, right, y + 20, 15, {
        style: "monoBold",
        fill: accent,
        tracking: 1.0,
        anchor: "end",
      }),
      text(award.detail, awardTitleX, y + 50, 25, {
        style: "serif",
        fill: theme.muted,
      }),
      ...(index < AWARDS.length - 1
        ? [line(left, y + 68, right, y + 68, { stroke: theme.line, "stroke-width": 1 })]
        : []),
    );
  });

  const body = [
    ...frame(theme, width, height, {
      mobile: true,
      index: "02",
      title: "FOUNDATION",
      meta: "EDUCATION  /  AWARDS",
      footerLeft: "ANKUR SARKAR  /  TRACK RECORD",
      footerRight: "ENGINEERING  ·  BUILDING  ·  COMMUNITY",
    }),

    text("EDUCATION", left, 98, 15, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.1,
    }),
    ...EDUCATION.degreeLines.map((degreeLine, index) =>
      text(degreeLine, left - 2, 146 + index * 42, 42, {
        style: "display",
        fill: theme.ink,
      }),
    ),
    text(EDUCATION.school, left, 226, 26, {
      style: "serif",
      fill: theme.ink,
      opacity: 0.86,
    }),
    text(EDUCATION.dates, left, 256, 15, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 0.95,
    }),
    text(EDUCATION.cgpa, 28, 350, 92, {
      style: "display",
      fill: theme.vermilion,
    }),
    text("CGPA", cgpaLabelX, 322, 16, {
      style: "monoBold",
      fill: theme.ink,
      tracking: 1.1,
    }),
    text("/ 10", cgpaLabelX, 346, 15, {
      style: "mono",
      fill: theme.muted,
      tracking: 0.8,
    }),

    line(left, 376, right, 376, { stroke: theme.line, "stroke-width": 1 }),
    text("AWARDS & LEADERSHIP", left, 412, 15, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.1,
    }),
    ...rows,
  ].join("\n  ");

  return svgDocument({
    width,
    height,
    title: "Ankur Sarkar — education, awards and leadership",
    description: foundationDescription(),
    body,
    background: theme.paper,
  });
}
