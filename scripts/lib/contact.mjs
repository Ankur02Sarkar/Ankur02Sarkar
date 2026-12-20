import {
  THEMES,
  line,
  measureText,
  rect,
  svgDocument,
  text,
} from "./design.mjs";
import { HERO_CSS, renderDial } from "./hero.mjs";

const EMAIL = "ankur02sarkar@gmail.com";

function sparkle(cx, cy, radius, fill) {
  const r = radius;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z" fill="${fill}"/>`;
}

function arrowButton(theme, cx, cy, radius) {
  const r = radius;
  const arrow = {
    stroke: theme.paper,
    "stroke-width": 2.3,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  };
  return [
    rect(cx - r, cy - r, r * 2, r * 2, { rx: r, fill: theme.vermilion }),
    line(cx - r * 0.34, cy + r * 0.34, cx + r * 0.34, cy - r * 0.34, arrow),
    `<path d="M ${cx - r * 0.16} ${cy - r * 0.34} L ${cx + r * 0.34} ${cy - r * 0.34} L ${cx + r * 0.34} ${cy + r * 0.16}" fill="none" ${Object.entries(arrow).map(([k, v]) => `${k}="${v}"`).join(" ")}/>`,
  ].join("");
}

function contactDescription() {
  return `Contact Ankur Sarkar — let's build something. Email ${EMAIL}. Open to collaboration on AI products, full-stack applications, and developer tools. Based in Bengaluru, India.`;
}

/** Desktop closing poster, bookending the hero with the same signal dial. */
export function renderContact(themeName) {
  const theme = THEMES[themeName];
  const width = 1120;
  const height = 556;
  const left = 44;
  const right = width - left;
  const emailWidth = measureText(EMAIL, "monoBold", 27, 0.2);
  const emailX = 42;
  const emailY = 462;
  const arrowCx = emailX + emailWidth + 26;

  const body = [
    rect(0, 0, width, height, { fill: theme.paper }),
    rect(0.75, 0.75, width - 1.5, height - 1.5, {
      rx: 24,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),

    text("CONTACT", left, 46, 14, {
      style: "monoBold",
      fill: theme.cobalt,
      tracking: 1.6,
    }),
    text("/ LET'S TALK", left + measureText("CONTACT", "monoBold", 14, 1.6) + 13, 46, 13.5, {
      style: "mono",
      fill: theme.ink,
      tracking: 1.2,
      opacity: 0.82,
    }),
    text("BENGALURU, INDIA  ·  IST (UTC+05:30)", right, 46, 12.5, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.05,
      anchor: "end",
    }),
    line(left, 64, right, 64, { stroke: theme.line, "stroke-width": 1 }),

    text("LET'S BUILD", 32, 210, 134, {
      style: "display",
      fill: theme.ink,
    }),
    text("something.", 34, 344, 142, {
      style: "serifItalic",
      fill: theme.vermilion,
    }),
    sparkle(720, 166, 10, theme.cobalt),
    sparkle(746, 192, 5, theme.vermilion),
    renderDial(theme, 930, 204, 94),

    line(left, 398, right, 398, { stroke: theme.line, "stroke-width": 1 }),

    text("EMAIL", left, 424, 12, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.15,
    }),
    text(EMAIL, emailX, emailY, 27, {
      style: "monoBold",
      fill: theme.ink,
      tracking: 0.2,
    }),
    rect(emailX, emailY + 12, emailWidth, 3, { rx: 1.5, fill: theme.cobalt }),
    arrowButton(theme, arrowCx, emailY - 9, 15),

    text("OPEN TO", right, 424, 12, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.15,
      anchor: "end",
    }),
    text("AI products · Full-stack applications", right, 450, 25, {
      style: "serif",
      fill: theme.ink,
      anchor: "end",
    }),
    text("Developer tools", right, 478, 25, {
      style: "serif",
      fill: theme.ink,
      anchor: "end",
    }),

    line(left, 510, right, 510, { stroke: theme.line, "stroke-width": 1 }),
    text("ANKUR SARKAR  /  CONTACT", left, 536, 13, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.0,
    }),
    text("ANKUR.CODES / 2026", right, 536, 13, {
      style: "mono",
      fill: theme.muted,
      tracking: 0.95,
      anchor: "end",
    }),
  ].join("\n  ");

  return svgDocument({
    width,
    height,
    title: "Contact Ankur Sarkar — let's build something",
    description: contactDescription(),
    defs: `<style>${HERO_CSS}</style>`,
    body,
    background: theme.paper,
  });
}

/** Narrow-screen closing poster. */
export function renderContactMobile(themeName) {
  const theme = THEMES[themeName];
  const width = 720;
  const height = 632;
  const left = 34;
  const right = width - left;
  const emailWidth = measureText(EMAIL, "monoBold", 27, 0.2);
  const emailX = 32;
  const emailY = 428;
  const arrowCx = emailX + emailWidth + 24;

  const body = [
    rect(0, 0, width, height, { fill: theme.paper }),
    rect(0.75, 0.75, width - 1.5, height - 1.5, {
      rx: 24,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),

    text("CONTACT", left, 46, 15, {
      style: "monoBold",
      fill: theme.cobalt,
      tracking: 1.5,
    }),
    text("/ LET'S TALK", left + measureText("CONTACT", "monoBold", 15, 1.5) + 13, 46, 13.5, {
      style: "mono",
      fill: theme.ink,
      tracking: 1.1,
      opacity: 0.82,
    }),
    text("BENGALURU, IN", right, 46, 12.5, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.0,
      anchor: "end",
    }),
    line(left, 66, right, 66, { stroke: theme.line, "stroke-width": 1 }),

    text("LET'S BUILD", 26, 186, 108, {
      style: "display",
      fill: theme.ink,
    }),
    text("something.", 28, 304, 124, {
      style: "serifItalic",
      fill: theme.vermilion,
    }),
    renderDial(theme, 624, 192, 64),

    line(left, 360, right, 360, { stroke: theme.line, "stroke-width": 1 }),

    text("EMAIL", left, 390, 14, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.1,
    }),
    text(EMAIL, emailX, emailY, 27, {
      style: "monoBold",
      fill: theme.ink,
      tracking: 0.2,
    }),
    rect(emailX, emailY + 12, emailWidth, 3, { rx: 1.5, fill: theme.cobalt }),
    arrowButton(theme, arrowCx, emailY - 9, 15),

    text("OPEN TO", left, 482, 14, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.1,
    }),
    text("AI products · Full-stack applications", left, 512, 26, {
      style: "serif",
      fill: theme.ink,
    }),
    text("Developer tools", left, 544, 26, {
      style: "serif",
      fill: theme.ink,
    }),

    line(left, 584, right, 584, { stroke: theme.line, "stroke-width": 1 }),
    text("ANKUR SARKAR  /  CONTACT", left, 608, 13, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.0,
    }),
    text("ANKUR.CODES / 2026", right, 608, 13, {
      style: "mono",
      fill: theme.muted,
      tracking: 0.95,
      anchor: "end",
    }),
  ].join("\n  ");

  return svgDocument({
    width,
    height,
    title: "Contact Ankur Sarkar — let's build something",
    description: contactDescription(),
    defs: `<style>${HERO_CSS}</style>`,
    body,
    background: theme.paper,
  });
}
