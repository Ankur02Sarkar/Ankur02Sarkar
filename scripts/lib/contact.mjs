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
  const height = 530;
  const left = 44;
  const right = width - left;
  const emailWidth = measureText(EMAIL, "monoBold", 27, 0.2);
  const emailX = 42;
  const emailY = 444;
  const arrowCx = emailX + emailWidth + 26;

  const body = [
    rect(0, 0, width, height, { fill: theme.paper }),
    rect(0.75, 0.75, width - 1.5, height - 1.5, {
      rx: 24,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),

    text("CONTACT", left, 43, 14, {
      style: "monoBold",
      fill: theme.cobalt,
      tracking: 1.6,
    }),
    text("/ LET'S TALK", left + measureText("CONTACT", "monoBold", 14, 1.6) + 13, 43, 13.5, {
      style: "mono",
      fill: theme.ink,
      tracking: 1.2,
      opacity: 0.82,
    }),
    text("BENGALURU, INDIA  ·  IST (UTC+05:30)", right, 43, 12.5, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.05,
      anchor: "end",
    }),
    line(left, 60, right, 60, { stroke: theme.line, "stroke-width": 1 }),

    text("LET'S BUILD", 32, 204, 134, {
      style: "display",
      fill: theme.ink,
    }),
    text("something.", 34, 334, 142, {
      style: "serifItalic",
      fill: theme.vermilion,
    }),
    sparkle(718, 154, 10, theme.cobalt),
    sparkle(744, 180, 5, theme.vermilion),
    renderDial(theme, 930, 196, 94),

    line(left, 384, right, 384, { stroke: theme.line, "stroke-width": 1 }),

    text("EMAIL", left, 408, 12, {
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

    text("OPEN TO", right, 408, 12, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.15,
      anchor: "end",
    }),
    text("AI products · Full-stack applications", right, 434, 25, {
      style: "serif",
      fill: theme.ink,
      anchor: "end",
    }),
    text("Developer tools", right, 462, 25, {
      style: "serif",
      fill: theme.ink,
      anchor: "end",
    }),

    line(left, 490, right, 490, { stroke: theme.line, "stroke-width": 1 }),
    text("ANKUR SARKAR  /  CONTACT", left, 514, 13, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.0,
    }),
    text("ANKUR.CODES / 2026", right, 514, 13, {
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
  const height = 604;
  const left = 34;
  const right = width - left;
  const emailWidth = measureText(EMAIL, "monoBold", 27, 0.2);
  const emailX = 32;
  const emailY = 408;
  const arrowCx = emailX + emailWidth + 24;

  const body = [
    rect(0, 0, width, height, { fill: theme.paper }),
    rect(0.75, 0.75, width - 1.5, height - 1.5, {
      rx: 24,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),

    text("CONTACT", left, 44, 15, {
      style: "monoBold",
      fill: theme.cobalt,
      tracking: 1.5,
    }),
    text("/ LET'S TALK", left + measureText("CONTACT", "monoBold", 15, 1.5) + 13, 44, 13.5, {
      style: "mono",
      fill: theme.ink,
      tracking: 1.1,
      opacity: 0.82,
    }),
    text("BENGALURU, IN", right, 44, 12.5, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.0,
      anchor: "end",
    }),
    line(left, 62, right, 62, { stroke: theme.line, "stroke-width": 1 }),

    text("LET'S BUILD", 26, 178, 108, {
      style: "display",
      fill: theme.ink,
    }),
    text("something.", 28, 292, 124, {
      style: "serifItalic",
      fill: theme.vermilion,
    }),
    renderDial(theme, 624, 184, 64),

    line(left, 344, right, 344, { stroke: theme.line, "stroke-width": 1 }),

    text("EMAIL", left, 372, 14, {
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

    text("OPEN TO", left, 460, 14, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.1,
    }),
    text("AI products · Full-stack applications", left, 488, 26, {
      style: "serif",
      fill: theme.ink,
    }),
    text("Developer tools", left, 518, 26, {
      style: "serif",
      fill: theme.ink,
    }),

    line(left, 556, right, 556, { stroke: theme.line, "stroke-width": 1 }),
    text("ANKUR SARKAR  /  CONTACT", left, 580, 13, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.0,
    }),
    text("ANKUR.CODES / 2026", right, 580, 13, {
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
