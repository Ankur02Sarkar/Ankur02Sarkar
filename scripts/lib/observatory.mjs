import {
  LANGUAGE_PALETTE,
  THEMES,
  circle,
  formatNumber,
  formatShare,
  line,
  measureText,
  rect,
  round,
  smoothPath,
  svgDocument,
  text,
} from "./design.mjs";

function shortDate(isoDate) {
  return new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(`${isoDate}T00:00:00Z`))
    .toUpperCase();
}

function plateFrame({ theme, width, height, index, title, meta, footerRight }) {
  const body = [
    rect(0, 0, width, height, { fill: theme.paper }),
    rect(0.75, 0.75, width - 1.5, height - 1.5, {
      rx: 24,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),
    text("OBSERVATORY", 48, 46, 14.5, {
      style: "monoBold",
      fill: theme.cobalt,
      tracking: 1.7,
    }),
    text(`/ ${index} — ${title}`, 196, 46, 13.5, {
      style: "mono",
      fill: theme.ink,
      tracking: 1.2,
      opacity: 0.82,
    }),
    text(meta, width - 48, 46, 13, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.05,
      anchor: "end",
    }),
    line(48, 64, width - 48, 64, { stroke: theme.line, "stroke-width": 1 }),
    line(48, height - 30, width - 48, height - 30, { stroke: theme.line, "stroke-width": 1 }),
    text("ANKUR SARKAR  /  GITHUB OBSERVATORY", 48, height - 10, 12, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.15,
    }),
    text(footerRight, width - 48, height - 10, 12, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.05,
      anchor: "end",
    }),
  ];
  return body;
}

function renderStatColumn(theme, x, label, value, suffix, note) {
  const suffixWidth = suffix
    ? measureText(suffix, "mono", 15.5, 1) + 7
    : 0;
  return [
    text(label, x, 102, 13, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.1,
    }),
    text(String(value), x - 2, 162, 54, {
      style: "display",
      fill: theme.ink,
    }),
    suffix
      ? text(suffix, x + measureText(String(value), "display", 54) + 8, 160, 15.5, {
          style: "monoBold",
          fill: theme.vermilion,
          tracking: 0.8,
        })
      : "",
    text(note, x, 183, 11.5, {
      style: "mono",
      fill: theme.faint,
      tracking: 0.85,
    }),
  ].join("");
}

/**
 * Plate 01: contribution timeline as a field of 371 daily "pulses", with a
 * smooth seven-day rhythm line, streak data and active-day ratio.
 */
export function renderActivity(data, themeName) {
  const theme = THEMES[themeName];
  const width = 1120;
  const height = 470;
  const { period, allTime } = data;

  const chartX = 48;
  const chartRight = width - 48;
  const chartWidth = chartRight - chartX;
  const step = chartWidth / (53 * 7);
  const barWidth = 1.72;
  const chartBaseline = 398;
  const chartHeight = 166;
  const chartTop = chartBaseline - chartHeight;

  const bars = [];
  const trendPoints = [];
  data.period.rollingAverage.forEach((day) => {
    const slot = day.week * 7 + day.weekday;
    const centerX = chartX + slot * step + step / 2;
    if (day.count !== null) {
      const normalized = period.maxCount > 0 ? day.count / period.maxCount : 0;
      const barHeight = day.count > 0 ? Math.max(2.5, Math.pow(normalized, 0.62) * chartHeight) : 1.2;
      const isPeak = day.count > 0 && day.count === period.maxCount;
      bars.push(
        rect(centerX - barWidth / 2, chartBaseline - barHeight, barWidth, barHeight, {
          rx: 0.8,
          fill: isPeak ? theme.vermilion : day.count > 0 ? theme.cobalt : theme.line,
          opacity: isPeak ? 1 : day.count > 0 ? 0.9 : 0.75,
        }),
      );
    }
    if (day.average !== null) {
      const y =
        chartBaseline -
        Math.pow(period.maxAverage > 0 ? day.average / period.maxAverage : 0, 0.8) *
          chartHeight *
          0.68;
      trendPoints.push([centerX, y]);
    }
  });

  const markers = [];
  for (const marker of period.monthMarkers) {
    const markerX = chartX + marker.index * step;
    if (marker.index > 0) {
      markers.push(
        line(markerX - 2, chartTop - 4, markerX - 2, chartBaseline + 5, {
          stroke: theme.grid,
          "stroke-width": 1,
          "stroke-dasharray": "2 5",
        }),
      );
    }
    const labelWidth = measureText(marker.label, "mono", 13, 1.2);
    const anchorEnd = markerX + labelWidth + 8 > chartRight;
    markers.push(
      text(marker.label, anchorEnd ? chartRight - 2 : markerX, 425, 13, {
        style: "monoBold",
        fill: theme.muted,
        tracking: 1.2,
        anchor: anchorEnd ? "end" : "start",
      }),
    );
  }

  const gridLines = [0.3, 0.62, 1].map((fraction) =>
    line(chartX, chartBaseline - chartHeight * fraction, chartRight, chartBaseline - chartHeight * fraction, {
      stroke: theme.grid,
      "stroke-width": 1,
      "stroke-dasharray": "1 7",
      "stroke-linecap": "round",
      opacity: 0.95,
    }),
  );

  const peak = period.maxDay;
  let peakMarker = "";
  if (peak && period.maxCount >= 5) {
    const slot = period.rollingAverage.findIndex((day) => day.date === peak.date);
    const peakX = chartX + slot * step + step / 2;
    const peakHeight = Math.pow(period.maxCount / period.maxCount, 0.62) * chartHeight;
    const peakY = chartBaseline - peakHeight;
    const label = `PEAK ${formatNumber(period.maxCount)} · ${shortDate(peak.date)}`;
    const labelWidth = measureText(label, "monoBold", 12, 0.8);
    const anchorEnd = peakX + labelWidth + 16 > chartRight;
    const labelX = anchorEnd ? peakX - 10 : peakX + 10;
    peakMarker = [
      circle(peakX, peakY - 1, 5.5, { fill: theme.paper }),
      circle(peakX, peakY - 1, 3.8, { fill: theme.vermilion }),
      text(label, labelX, Math.max(chartTop - 9, peakY - 8), 12, {
        style: "monoBold",
        fill: theme.ink,
        tracking: 0.8,
        anchor: anchorEnd ? "end" : "start",
      }),
    ].join("");
  }

  const trendLine = smoothPath(trendPoints, 0.18);

  const bigNumber = formatNumber(period.total);
  const bigNumberWidth = measureText(bigNumber, "display", 112);
  const labelX = 48 + bigNumberWidth + 26;

  const body = [
    ...plateFrame({
      theme,
      width,
      height,
      index: "01",
      title: "CONTRIBUTION FIELD",
      meta: `LAST 12 MONTHS · THROUGH ${data.asOfLabel}`,
      footerRight: "LIVE FROM GITHUB  ·  REFRESHED DAILY",
    }),
    text(bigNumber, 46, 176, 112, {
      style: "display",
      fill: theme.ink,
    }),
    circle(labelX + 5, 119, 5, { fill: theme.vermilion }),
    line(labelX + 18, 119, labelX + 46, 119, { stroke: theme.vermilion, "stroke-width": 2 }),
    line(labelX + 44, 113, labelX + 44, 125, { stroke: theme.vermilion, "stroke-width": 2 }),
    text("CONTRIBUTIONS", labelX, 149, 15, {
      style: "monoBold",
      fill: theme.ink,
      tracking: 1.25,
    }),
    text("IN THE LAST 12 MONTHS", labelX, 168, 12.5, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.05,
    }),
    line(628, 92, 628, 180, { stroke: theme.line, "stroke-width": 1 }),
    line(778, 92, 778, 180, { stroke: theme.line, "stroke-width": 1 }),
    line(930, 92, 930, 180, { stroke: theme.line, "stroke-width": 1 }),
    renderStatColumn(
      theme,
      650,
      "CURRENT STREAK",
      allTime.currentStreak,
      "D",
      "CONSECUTIVE DAYS",
    ),
    renderStatColumn(
      theme,
      800,
      "LONGEST STREAK",
      allTime.longestStreak,
      "D",
      "PERSONAL BEST",
    ),
    renderStatColumn(
      theme,
      952,
      "ACTIVE DAYS",
      `${Math.round(period.activeRate * 100)}%`,
      "",
      `${period.activeDays} OF ${period.elapsedDays} DAYS`,
    ),
    rect(48, 205, 10, 10, { rx: 2, fill: theme.cobalt }),
    text("DAILY CONTRIBUTIONS", 66, 215, 12.5, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.15,
    }),
    line(chartRight - 134, 209, chartRight - 110, 209, {
      stroke: theme.vermilion,
      "stroke-width": 2.5,
      "stroke-linecap": "round",
    }),
    text("7-DAY RHYTHM", chartRight, 215, 12.5, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.15,
      anchor: "end",
    }),
    ...gridLines,
    ...markers,
    ...bars,
    `<path d="${trendLine}" fill="none" stroke="${theme.vermilion}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    line(chartX, chartBaseline, chartRight, chartBaseline, {
      stroke: theme.ink,
      "stroke-width": 1.2,
      opacity: 0.55,
    }),
    peakMarker,
  ].join("\n  ");

  const title = `GitHub contribution field for ${data.login}: ${bigNumber} contributions in the last 12 months`;
  const dayWord = allTime.currentStreak === 1 ? "day" : "days";
  const description = `${formatNumber(period.total)} contributions across ${period.activeDays} active days, a current streak of ${allTime.currentStreak} ${dayWord} and a longest streak of ${allTime.longestStreak} days. Updated ${data.asOfLabel}.`;

  return svgDocument({ width, height, title, description, body, background: theme.paper });
}

/**
 * Plate 02: a stacked spectrum of languages by bytes written, plus codebase
 * totals and last-year collaboration metrics.
 */
export function renderLanguages(data, themeName) {
  const theme = THEMES[themeName];
  const width = 1120;
  const height = 430;
  const palette = LANGUAGE_PALETTE[themeName];
  const { codebase, allTime, lastYear } = data;

  const ribbonX = 48;
  const ribbonY = 108;
  const ribbonW = 596;
  const ribbonH = 24;

  let cursor = 0;
  const ribbonSegments = codebase.languages.map((language, index) => {
    const segmentWidth = language.share * ribbonW;
    const x = ribbonX + cursor;
    cursor += segmentWidth;
    const fill = language.other ? theme.line : palette[index % palette.length];
    return rect(x, ribbonY, Math.max(0, segmentWidth + 0.4), ribbonH, { fill });
  });

  const rows = codebase.languages.slice(0, 5);
  const rowMarkup = rows.map((language, index) => {
    const baseline = 174 + index * 45;
    const fill = palette[index % palette.length];
    const rowWidth = 596;
    const barWidth = Math.max(8, language.share * rowWidth);
    return [
      text(String(index + 1).padStart(2, "0"), 48, baseline - 3, 12.5, {
        style: "monoBold",
        fill: theme.faint,
        tracking: 0.8,
      }),
      circle(86, baseline - 10, 5.5, { fill }),
      text(language.name, 102, baseline, 31, {
        style: "display",
        fill: theme.ink,
      }),
      text(formatShare(language.share), 644, baseline - 2, 17.5, {
        style: "monoBold",
        fill: theme.ink,
        tracking: 0.2,
        anchor: "end",
      }),
      rect(48, baseline + 13, rowWidth, 1, { fill: theme.grid }),
      rect(48, baseline + 12, barWidth, 3, { fill, rx: 1.5 }),
    ].join("");
  });

  const metric = (x, valueY, value, label) =>
    [
      text(formatNumber(value), x, valueY, 40, {
        style: "display",
        fill: theme.ink,
      }),
      text(label, x, valueY + 20, 12, {
        style: "mono",
        fill: theme.muted,
        tracking: 1.05,
      }),
    ].join("");

  const repoCountWidth = measureText(formatNumber(codebase.repoCount), "display", 96);

  const body = [
    ...plateFrame({
      theme,
      width,
      height,
      index: "02",
      title: "LANGUAGE INDEX",
      meta: "ORIGINAL PUBLIC REPOSITORIES · BY BYTES",
      footerRight: "LIVE FROM GITHUB  ·  REFRESHED DAILY",
    }),
    text("SHARE OF CODEBASE", 48, 94, 13, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.15,
    }),
    `<defs><clipPath id="ribbon-clip"><rect x="${ribbonX}" y="${ribbonY}" width="${ribbonW}" height="${ribbonH}" rx="${ribbonH / 2}"/></clipPath></defs>`,
    `<g clip-path="url(#ribbon-clip)">${ribbonSegments.join("")}</g>`,
    `<rect x="${ribbonX + 0.75}" y="${ribbonY + 0.75}" width="${ribbonW - 1.5}" height="${ribbonH - 1.5}" rx="${ribbonH / 2}" fill="none" stroke="${theme.ink}" stroke-opacity="0.12" stroke-width="1.5"/>`,
    ...rowMarkup,
    line(668, 88, 668, 380, { stroke: theme.line, "stroke-width": 1 }),
    text("CODEBASE", 696, 94, 13, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.15,
    }),
    text(formatNumber(codebase.repoCount), 694, 196, 96, {
      style: "display",
      fill: theme.ink,
    }),
    circle(696 + repoCountWidth + 15, 119, 5, { fill: theme.vermilion }),
    text("ORIGINAL", 696 + repoCountWidth + 28, 123, 12.5, {
      style: "monoBold",
      fill: theme.ink,
      tracking: 1.1,
    }),
    text("PUBLIC REPOS", 696 + repoCountWidth + 28, 141, 12.5, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.1,
    }),
    text("BUILT AND SHIPPED ON GITHUB", 696, 222, 12.5, {
      style: "mono",
      fill: theme.muted,
      tracking: 1.05,
    }),
    line(696, 244, 1072, 244, { stroke: theme.line, "stroke-width": 1 }),
    metric(696, 289, allTime.total, "ALL-TIME CONTRIBUTIONS"),
    metric(900, 289, lastYear.commits, "COMMITS / 12 MO"),
    metric(696, 359, lastYear.pullRequests, "PULL REQUESTS / 12 MO"),
    metric(900, 359, allTime.activeYears, "ACTIVE YEARS"),
  ].join("\n  ");

  const lead = rows[0];
  const title = `GitHub language index for ${data.login}: ${lead ? `${lead.name} leads with ${formatShare(lead.share)}` : "language breakdown"}`;
  const description = `${formatNumber(codebase.repoCount)} original public repositories. ${rows
    .map((language) => `${language.name} ${formatShare(language.share)}`)
    .join(", ")}. ${formatNumber(allTime.total)} all-time contributions. Updated ${data.asOfLabel}.`;

  return svgDocument({ width, height, title, description, body, background: theme.paper });
}

function mobilePlateFrame({ theme, width, height, index, title, meta, footerRight }) {
  const left = 34;
  const right = width - 34;
  const word = "OBSERVATORY";
  const wordWidth = measureText(word, "monoBold", 15, 1.5);
  return [
    rect(0, 0, width, height, { fill: theme.paper }),
    rect(0.75, 0.75, width - 1.5, height - 1.5, {
      rx: 24,
      fill: "none",
      stroke: theme.line,
      "stroke-width": 1.5,
    }),
    text(word, left, 44, 15, {
      style: "monoBold",
      fill: theme.cobalt,
      tracking: 1.5,
    }),
    text(`/ ${index} — ${title}`, left + wordWidth + 13, 44, 13.5, {
      style: "mono",
      fill: theme.ink,
      tracking: 1.05,
      opacity: 0.82,
    }),
    text(meta, right, 44, 12.5, {
      style: "mono",
      fill: theme.muted,
      tracking: 0.95,
      anchor: "end",
    }),
    line(left, 64, right, 64, { stroke: theme.line, "stroke-width": 1 }),
    line(left, height - 48, right, height - 48, { stroke: theme.line, "stroke-width": 1 }),
    text("ANKUR SARKAR  /  GITHUB OBSERVATORY", left, height - 19, 13, {
      style: "mono",
      fill: theme.muted,
      tracking: 0.95,
    }),
    text(footerRight, right, height - 19, 13, {
      style: "mono",
      fill: theme.muted,
      tracking: 0.95,
      anchor: "end",
    }),
  ];
}

function mobileStatColumn(theme, x, label, value, suffix, note) {
  return [
    text(label, x, 252, 17.5, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 0.85,
    }),
    text(String(value), x - 2, 316, 64, {
      style: "display",
      fill: theme.ink,
    }),
    suffix
      ? text(suffix, x + measureText(String(value), "display", 64) + 8, 314, 17, {
          style: "monoBold",
          fill: theme.vermilion,
          tracking: 0.7,
        })
      : "",
    text(note, x, 337, 13.5, {
      style: "mono",
      fill: theme.faint,
      tracking: 0.75,
    }),
  ].join("");
}

/** Narrow-screen contribution plate: same data, larger type and fewer ornaments. */
export function renderActivityMobile(data, themeName) {
  const theme = THEMES[themeName];
  const width = 720;
  const height = 752;
  const { period, allTime } = data;

  const chartX = 34;
  const chartRight = width - 34;
  const chartWidth = chartRight - chartX;
  const step = chartWidth / (53 * 7);
  const barWidth = 1.08;
  const chartBaseline = 636;
  const chartHeight = 238;
  const chartTop = chartBaseline - chartHeight;

  const bars = [];
  const trendPoints = [];
  period.rollingAverage.forEach((day) => {
    const slot = day.week * 7 + day.weekday;
    const centerX = chartX + slot * step + step / 2;
    if (day.count !== null) {
      const normalized = period.maxCount > 0 ? day.count / period.maxCount : 0;
      const barHeight = day.count > 0 ? Math.max(3, Math.pow(normalized, 0.62) * chartHeight) : 1.4;
      const isPeak = day.count > 0 && day.count === period.maxCount;
      bars.push(
        rect(centerX - barWidth / 2, chartBaseline - barHeight, barWidth, barHeight, {
          rx: 0.6,
          fill: isPeak ? theme.vermilion : day.count > 0 ? theme.cobalt : theme.line,
          opacity: isPeak ? 1 : day.count > 0 ? 0.9 : 0.75,
        }),
      );
    }
    if (day.average !== null) {
      const y =
        chartBaseline -
        Math.pow(period.maxAverage > 0 ? day.average / period.maxAverage : 0, 0.8) *
          chartHeight *
          0.68;
      trendPoints.push([centerX, y]);
    }
  });

  // Skip the first partial month when the next label would crowd it on narrow screens.
  const visibleMarkers = [...period.monthMarkers];
  if (visibleMarkers.length > 1 && visibleMarkers[1].index - visibleMarkers[0].index < 24) {
    visibleMarkers.shift();
  }

  const markers = [];
  for (const marker of visibleMarkers) {
    const markerX = chartX + marker.index * step;
    if (marker.index > 0) {
      markers.push(
        line(markerX - 2, chartTop - 4, markerX - 2, chartBaseline + 5, {
          stroke: theme.grid,
          "stroke-width": 1,
          "stroke-dasharray": "2 5",
        }),
      );
    }
    const labelWidth = measureText(marker.label, "monoBold", 17, 0.9);
    const anchorEnd = markerX + labelWidth + 8 > chartRight;
    markers.push(
      text(marker.label, anchorEnd ? chartRight - 2 : markerX, 672, 17, {
        style: "monoBold",
        fill: theme.muted,
        tracking: 0.9,
        anchor: anchorEnd ? "end" : "start",
      }),
    );
  }

  const gridLines = [0.33, 0.66, 1].map((fraction) =>
    line(chartX, chartBaseline - chartHeight * fraction, chartRight, chartBaseline - chartHeight * fraction, {
      stroke: theme.grid,
      "stroke-width": 1,
      "stroke-dasharray": "1 7",
      "stroke-linecap": "round",
      opacity: 0.95,
    }),
  );

  const peak = period.maxDay;
  let peakMarker = "";
  if (peak && period.maxCount >= 5) {
    const slot = period.rollingAverage.findIndex((day) => day.date === peak.date);
    const peakX = chartX + slot * step + step / 2;
    const peakY = chartBaseline - chartHeight;
    const label = `PEAK ${formatNumber(period.maxCount)} · ${shortDate(peak.date)}`;
    const labelWidth = measureText(label, "monoBold", 14, 0.7);
    const anchorEnd = peakX + labelWidth + 16 > chartRight;
    const labelX = anchorEnd ? peakX - 11 : peakX + 11;
    peakMarker = [
      circle(peakX, peakY - 1, 7.5, { fill: theme.paper }),
      circle(peakX, peakY - 1, 5.2, { fill: theme.vermilion }),
      text(label, labelX, Math.max(chartTop - 13, peakY - 9), 14, {
        style: "monoBold",
        fill: theme.ink,
        tracking: 0.7,
        anchor: anchorEnd ? "end" : "start",
      }),
    ].join("");
  }

  const bigNumber = formatNumber(period.total);
  const bigNumberWidth = measureText(bigNumber, "display", 148);
  const labelX = 30 + bigNumberWidth + 20;
  const rhythmLabel = "7-DAY RHYTHM";
  const rhythmWidth = measureText(rhythmLabel, "monoBold", 16.5, 1.0);

  const body = [
    ...mobilePlateFrame({
      theme,
      width,
      height,
      index: "01",
      title: "CONTRIBUTION FIELD",
      meta: `THROUGH ${data.asOfLabel}`,
      footerRight: "LIVE FROM GITHUB  ·  DAILY",
    }),
    text(bigNumber, 28, 204, 148, {
      style: "display",
      fill: theme.ink,
    }),
    circle(labelX + 5, 141, 5, { fill: theme.vermilion }),
    line(labelX + 18, 141, labelX + 46, 141, { stroke: theme.vermilion, "stroke-width": 2.2 }),
    line(labelX + 44, 134, labelX + 44, 148, { stroke: theme.vermilion, "stroke-width": 2.2 }),
    text("CONTRIBUTIONS", labelX, 170, 21, {
      style: "monoBold",
      fill: theme.ink,
      tracking: 1.25,
    }),
    text("IN THE LAST 12 MONTHS", labelX, 193, 15, {
      style: "mono",
      fill: theme.muted,
      tracking: 0.85,
    }),
    line(236, 230, 236, 342, { stroke: theme.line, "stroke-width": 1 }),
    line(466, 230, 466, 342, { stroke: theme.line, "stroke-width": 1 }),
    mobileStatColumn(theme, 34, "CURRENT STREAK", allTime.currentStreak, "D", "CONSECUTIVE DAYS"),
    mobileStatColumn(theme, 258, "LONGEST STREAK", allTime.longestStreak, "D", "PERSONAL BEST"),
    mobileStatColumn(
      theme,
      490,
      "ACTIVE DAYS",
      `${Math.round(period.activeRate * 100)}%`,
      "",
      `${period.activeDays} OF ${period.elapsedDays} DAYS`,
    ),
    rect(34, 366, 11, 11, { rx: 2, fill: theme.cobalt }),
    text("DAILY CONTRIBUTIONS", 54, 377, 16.5, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.0,
    }),
    line(chartRight - rhythmWidth - 38, 371, chartRight - rhythmWidth - 12, 371, {
      stroke: theme.vermilion,
      "stroke-width": 3,
      "stroke-linecap": "round",
    }),
    text(rhythmLabel, chartRight, 377, 16.5, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.0,
      anchor: "end",
    }),
    ...gridLines,
    ...markers,
    ...bars,
    `<path d="${smoothPath(trendPoints, 0.18)}" fill="none" stroke="${theme.vermilion}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    line(chartX, chartBaseline, chartRight, chartBaseline, {
      stroke: theme.ink,
      "stroke-width": 1.4,
      opacity: 0.55,
    }),
    peakMarker,
  ].join("\n  ");

  const dayWord = allTime.currentStreak === 1 ? "day" : "days";
  return svgDocument({
    width,
    height,
    title: `GitHub contribution field for ${data.login}: ${bigNumber} contributions in the last 12 months`,
    description: `${formatNumber(period.total)} contributions across ${period.activeDays} active days, a current streak of ${allTime.currentStreak} ${dayWord} and a longest streak of ${allTime.longestStreak} days. Updated ${data.asOfLabel}.`,
    body,
    background: theme.paper,
  });
}

/** Narrow-screen language plate, stacked into a readable single column. */
export function renderLanguagesMobile(data, themeName) {
  const theme = THEMES[themeName];
  const width = 720;
  const height = 900;
  const palette = LANGUAGE_PALETTE[themeName];
  const { codebase, allTime, lastYear } = data;

  const ribbonX = 34;
  const ribbonY = 116;
  const ribbonW = 652;
  const ribbonH = 28;

  let cursor = 0;
  const ribbonSegments = codebase.languages.map((language, index) => {
    const segmentWidth = language.share * ribbonW;
    const x = ribbonX + cursor;
    cursor += segmentWidth;
    const fill = language.other ? theme.line : palette[index % palette.length];
    return rect(x, ribbonY, Math.max(0, segmentWidth + 0.4), ribbonH, { fill });
  });

  const rows = codebase.languages.slice(0, 5);
  const rowMarkup = rows.map((language, index) => {
    const baseline = 194 + index * 54;
    const fill = palette[index % palette.length];
    return [
      text(String(index + 1).padStart(2, "0"), 34, baseline - 4, 14, {
        style: "monoBold",
        fill: theme.faint,
        tracking: 0.7,
      }),
      circle(80, baseline - 14, 7, { fill }),
      text(language.name, 100, baseline, 44, {
        style: "display",
        fill: theme.ink,
      }),
      text(formatShare(language.share), 686, baseline - 3, 22, {
        style: "monoBold",
        fill: theme.ink,
        tracking: 0.2,
        anchor: "end",
      }),
      rect(34, baseline + 16, 652, 1, { fill: theme.grid }),
      rect(34, baseline + 15, Math.max(10, language.share * 652), 4, { fill, rx: 2 }),
    ].join("");
  });

  const metric = (x, valueY, value, label) =>
    [
      text(formatNumber(value), x, valueY, 54, {
        style: "display",
        fill: theme.ink,
      }),
      text(label, x, valueY + 24, 16.5, {
        style: "mono",
        fill: theme.muted,
        tracking: 0.95,
      }),
    ].join("");

  const repoCountWidth = measureText(formatNumber(codebase.repoCount), "display", 112);
  const repoLabelX = 30 + repoCountWidth + 20;

  const body = [
    ...mobilePlateFrame({
      theme,
      width,
      height,
      index: "02",
      title: "LANGUAGE INDEX",
      meta: "ORIGINAL PUBLIC REPOS · BY BYTES",
      footerRight: "LIVE FROM GITHUB  ·  DAILY",
    }),
    text("SHARE OF CODEBASE", 34, 100, 16.5, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.05,
    }),
    `<defs><clipPath id="ribbon-clip"><rect x="${ribbonX}" y="${ribbonY}" width="${ribbonW}" height="${ribbonH}" rx="${ribbonH / 2}"/></clipPath></defs>`,
    `<g clip-path="url(#ribbon-clip)">${ribbonSegments.join("")}</g>`,
    `<rect x="${ribbonX + 0.75}" y="${ribbonY + 0.75}" width="${ribbonW - 1.5}" height="${ribbonH - 1.5}" rx="${ribbonH / 2}" fill="none" stroke="${theme.ink}" stroke-opacity="0.12" stroke-width="1.5"/>`,
    ...rowMarkup,
    line(34, 454, 686, 454, { stroke: theme.line, "stroke-width": 1 }),
    text("CODEBASE", 34, 488, 16.5, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.05,
    }),
    text(formatNumber(codebase.repoCount), 30, 598, 112, {
      style: "display",
      fill: theme.ink,
    }),
    circle(repoLabelX + 5, 530, 6, { fill: theme.vermilion }),
    text("ORIGINAL", repoLabelX + 20, 537, 19, {
      style: "monoBold",
      fill: theme.ink,
      tracking: 1.0,
    }),
    text("PUBLIC REPOS", repoLabelX + 20, 561, 19, {
      style: "monoBold",
      fill: theme.muted,
      tracking: 1.0,
    }),
    text("BUILT AND SHIPPED ON GITHUB", 34, 636, 16.5, {
      style: "mono",
      fill: theme.muted,
      tracking: 0.95,
    }),
    line(34, 660, 686, 660, { stroke: theme.line, "stroke-width": 1 }),
    metric(34, 716, allTime.total, "ALL-TIME CONTRIBUTIONS"),
    metric(382, 716, lastYear.commits, "COMMITS / 12 MO"),
    metric(34, 800, lastYear.pullRequests, "PULL REQUESTS / 12 MO"),
    metric(382, 800, allTime.activeYears, "ACTIVE YEARS"),
  ].join("\n  ");

  const lead = rows[0];
  return svgDocument({
    width,
    height,
    title: `GitHub language index for ${data.login}: ${lead ? `${lead.name} leads with ${formatShare(lead.share)}` : "language breakdown"}`,
    description: `${formatNumber(codebase.repoCount)} original public repositories. ${rows
      .map((language) => `${language.name} ${formatShare(language.share)}`)
      .join(", ")}. ${formatNumber(allTime.total)} all-time contributions. Updated ${data.asOfLabel}.`,
    body,
    background: theme.paper,
  });
}
