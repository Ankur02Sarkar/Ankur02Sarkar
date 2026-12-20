import {
  THEMES,
  circle,
  line,
  rect,
  round,
  svgDocument,
  text,
} from "./design.mjs";

const HERO_CSS = `
  .hero-spin { animation: heroSpin 46s linear infinite; transform-origin: 0 0; }
  .hero-spin-fast { animation: heroSpin 26s linear infinite; transform-origin: 0 0; }
  .hero-spin-reverse { animation: heroSpin 34s linear infinite reverse; transform-origin: 0 0; }
  .hero-pulse { animation: heroPulse 3.8s ease-in-out infinite; transform-origin: 0 0; }
  .hero-rise { animation: heroRise 0.85s cubic-bezier(0.2, 0.75, 0.25, 1) backwards; }
  .hero-fade { animation: heroLift 1s ease-out backwards; }
  @keyframes heroSpin { to { transform: rotate(360deg); } }
  @keyframes heroPulse {
    0%, 100% { opacity: 0.28; transform: scale(0.86); }
    50% { opacity: 0.9; transform: scale(1.16); }
  }
  @keyframes heroRise {
    from { transform: translateY(22px); }
    to { transform: translateY(0); }
  }
  @keyframes heroLift {
    from { transform: translateY(10px); }
    to { transform: translateY(0); }
  }
  @media (prefers-reduced-motion: reduce) {
    .hero-spin, .hero-spin-fast, .hero-spin-reverse, .hero-pulse, .hero-rise, .hero-fade {
      animation: none !important;
    }
  }
`;

function renderDial(theme, cx, cy, radius) {
  const ticks = [];
  for (let index = 0; index < 72; index += 1) {
    const angle = (index * 5 * Math.PI) / 180;
    const inner = index % 6 === 0 ? radius - 15 : radius - 9;
    const outer = radius - 1;
    ticks.push(
      line(
        Math.sin(angle) * inner,
        -Math.cos(angle) * inner,
        Math.sin(angle) * outer,
        -Math.cos(angle) * outer,
        {
          stroke: theme.ink,
          "stroke-width": index % 6 === 0 ? 1.6 : 1,
          opacity: index % 6 === 0 ? 0.65 : 0.34,
        },
      ),
    );
  }

  const dashedTicks = [];
  for (let index = 0; index < 48; index += 1) {
    const angle = (index * 7.5 * Math.PI) / 180;
    dashedTicks.push(
      line(
        Math.sin(angle) * (radius - 27),
        -Math.cos(angle) * (radius - 27),
        Math.sin(angle) * (radius - 22),
        -Math.cos(angle) * (radius - 22),
        {
          stroke: theme.cobalt,
          "stroke-width": 1.5,
          opacity: 0.65,
        },
      ),
    );
  }

  const comet = (orbitRadius) =>
    [0, 11, 22].map((offset, index) =>
      circle(
        Math.sin((offset * Math.PI) / 180) * orbitRadius,
        -Math.cos((offset * Math.PI) / 180) * orbitRadius,
        index === 0 ? 6 : index === 1 ? 4.2 : 2.6,
        {
          fill: theme.vermilion,
          opacity: index === 0 ? 1 : index === 1 ? 0.48 : 0.22,
        },
      ),
    );

  const outer = radius;
  const innerDashed = radius - 24;
  const orbit = radius - 18;
  const innerOrbit = radius - 46;
  const core = radius * 0.34;

  return `<g transform="translate(${round(cx)} ${round(cy)})">
    <circle r="${outer}" fill="none" stroke="${theme.line}" stroke-width="1.5"/>
    <circle r="${orbit}" fill="none" stroke="${theme.ink}" stroke-width="1" opacity="0.14"/>
    <line x1="${-outer}" y1="0" x2="${outer}" y2="0" stroke="${theme.ink}" stroke-width="1" opacity="0.16"/>
    <line x1="0" y1="${-outer}" x2="0" y2="${outer}" stroke="${theme.ink}" stroke-width="1" opacity="0.16"/>
    <g class="hero-spin">
      ${ticks.join("")}
    </g>
    <g class="hero-spin-reverse">
      ${dashedTicks.join("")}
      <circle r="${innerDashed}" fill="none" stroke="${theme.cobalt}" stroke-width="1.4" stroke-dasharray="2 7" opacity="0.8"/>
    </g>
    <g transform="rotate(32)">
      <ellipse rx="${orbit - 1}" ry="${round(orbit * 0.34)}" fill="none" stroke="${theme.ink}" stroke-width="1.1" opacity="0.36"/>
    </g>
    <g transform="rotate(-38)">
      <ellipse rx="${orbit - 8}" ry="${round(orbit * 0.44)}" fill="none" stroke="${theme.cobalt}" stroke-width="1.6" opacity="0.72"/>
    </g>
    <g class="hero-spin-fast">
      ${comet(orbit).join("")}
    </g>
    <g class="hero-spin-reverse">
      <circle cx="0" cy="${-innerOrbit}" r="4.5" fill="${theme.cobalt}"/>
      <circle cx="0" cy="${innerOrbit}" r="3" fill="${theme.cobalt}" opacity="0.5"/>
    </g>
    <circle r="${core}" fill="none" stroke="${theme.ink}" stroke-width="1.2" opacity="0.55"/>
    <circle r="${round(core * 0.54)}" fill="none" stroke="${theme.ink}" stroke-width="1" opacity="0.24"/>
    <circle r="15" fill="${theme.ink}"/>
    <circle r="25" fill="${theme.vermilion}" opacity="0.28" class="hero-pulse"/>
    <circle r="7.5" fill="${theme.vermilion}"/>
  </g>`;
}

/**
 * Editorial cover for the profile README. The name is rendered as outlined
 * display type; a compass-like "signal" dial adds restrained motion.
 */
export function renderHero(themeName) {
  const theme = THEMES[themeName];
  const width = 1120;
  const height = 700;
  const left = 42;
  const right = width - 42;

  const name1 = "ANKUR";
  const name2 = "SARKAR";
  const nameSize = 264;

  const taglineSize = 66;
  const taglineX = 836;

  const body = [
    rect(0, 0, width, height, { fill: theme.paper }),
    rect(0.75, 0.75, width - 1.5, height - 1.5, {
      rx: 24,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),

    // Masthead
    text("ANKUR SARKAR  /  PROFILE 2026", left + 6, 44, 13, {
      style: "monoBold",
      fill: theme.cobalt,
      tracking: 1.55,
    }),
    text("AI ENGINEER × FULL-STACK DEVELOPER", width / 2 + 12, 44, 12, {
      style: "mono",
      fill: theme.ink,
      tracking: 1.25,
      anchor: "middle",
      opacity: 0.8,
    }),
    text("BENGALURU, IN  ·  12.97°N / 77.59°E", right - 6, 44, 12, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.1,
      anchor: "end",
    }),
    line(left + 6, 64, right - 6, 64, { stroke: theme.line, "stroke-width": 1 }),

    // Oversized outlined name
    `<g class="hero-rise" style="animation-delay:0.04s">${text(name1, left - 2, 298, nameSize, {
      style: "display",
      fill: theme.ink,
    })}</g>`,
    `<g class="hero-rise" style="animation-delay:0.14s">${text(name2, left - 2, 526, nameSize, {
      style: "display",
      fill: theme.cobalt,
    })}</g>`,

    // Signal dial
    renderDial(theme, 896, 186, 108),

    // Tagline
    `<g class="hero-rise" style="animation-delay:0.26s">${text("ideas,", taglineX, 386, taglineSize, {
      style: "serifItalic",
      fill: theme.ink,
    })}</g>`,
    `<g class="hero-rise" style="animation-delay:0.34s">${text("shipped.", taglineX, 450, taglineSize, {
      style: "serifItalic",
      fill: theme.vermilion,
    })}</g>`,

    // Short thesis
    `<g class="hero-fade" style="animation-delay:0.5s">
      ${text("I design and engineer AI products end to end —", left + 4, 586, 34, {
        style: "serifItalic",
        fill: theme.ink,
      })}
      ${text("from the model, to the interface, to the systems underneath.", left + 4, 624, 34, {
        style: "serifItalic",
        fill: theme.ink,
      })}
    </g>`,

    // Mini table of contents / footer
    line(left + 6, 652, right - 6, 652, { stroke: theme.line, "stroke-width": 1 }),
    text("01  SELECTED SYSTEMS  ↓", left + 6, 678, 12.5, {
      style: "monoBold",
      fill: theme.ink,
      tracking: 1.25,
    }),
    text("02  GITHUB OBSERVATORY  ↓", left + 328, 678, 12.5, {
      style: "monoBold",
      fill: theme.ink,
      tracking: 1.25,
    }),
    text("LET'S BUILD SOMETHING  ↗", right - 6, 678, 12.5, {
      style: "monoBold",
      fill: theme.vermilion,
      tracking: 1.25,
      anchor: "end",
    }),
  ].join("\n  ");

  const title = "Ankur Sarkar — AI engineer and full-stack developer. Ideas, shipped.";
  const description =
    "Editorial cover for Ankur Sarkar: AI engineer and full-stack developer based in Bengaluru. I design and engineer AI products end to end, from the model to the interface to the systems underneath.";

  return svgDocument({
    width,
    height,
    title,
    description,
    defs: `<style>${HERO_CSS}</style>`,
    body,
    background: theme.paper,
  });
}
