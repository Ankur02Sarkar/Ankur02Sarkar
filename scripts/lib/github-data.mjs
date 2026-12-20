import { execFileSync } from "node:child_process";

const ENDPOINT = "https://api.github.com/graphql";

function resolveToken(explicitToken) {
  const token = explicitToken || process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) return token;

  if (!process.env.CI) {
    try {
      return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
    } catch {
      // Fall through to the actionable error below.
    }
  }

  throw new Error(
    "No GitHub token available. Set GITHUB_TOKEN (the workflow provides this automatically), or authenticate with `gh auth login` for local generation.",
  );
}

async function graphql(token, query, variables = {}) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "ankur-profile-observatory",
    },
    body: JSON.stringify({ query, variables }),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload || payload.errors?.length) {
    const detail = payload?.errors?.map((error) => error.message).join("; ");
    throw new Error(`GitHub GraphQL request failed (${response.status})${detail ? `: ${detail}` : ""}`);
  }
  return payload.data;
}

export function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(date, amount) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + amount);
  return next;
}

/** 53 calendar weeks, Sunday-first, ending with the week that contains today. */
export function buildWeekWindow(now) {
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const weekStart = addDays(today, -today.getUTCDay() - 52 * 7);
  const weekEnd = addDays(weekStart, 53 * 7 - 1);
  return { today, weekStart, weekEnd };
}

const PROFILE_QUERY = `
  query Profile($login: String!, $from: DateTime!, $to: DateTime!, $cursor: String) {
    user(login: $login) {
      login
      name
      contributionsCollection(from: $from, to: $to) {
        contributionYears
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalRepositoryContributions
      }
      repositories(
        first: 100
        after: $cursor
        ownerAffiliations: OWNER
        isFork: false
        privacy: PUBLIC
        orderBy: { field: PUSHED_AT, direction: DESC }
      ) {
        totalCount
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          name
          stargazerCount
          forkCount
          primaryLanguage {
            name
          }
          languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
            edges {
              size
              node {
                name
              }
            }
          }
        }
      }
    }
  }
`;

function parseCalendar(collection) {
  const days = [];
  for (const week of collection?.contributionCalendar?.weeks ?? []) {
    for (const day of week.contributionDays ?? []) {
      days.push({ date: day.date, count: day.contributionCount });
    }
  }
  return days;
}

/** Pure aggregation over GraphQL data; exported so tests can verify the maths. */
export function aggregateObservatory(raw, now) {
  const { today, weekStart, weekEnd } = buildWeekWindow(now);
  const todayIso = toIsoDate(today);
  const allDays = new Map();

  for (const [date, count] of raw.allTimeDays) {
    if (date <= todayIso) allDays.set(date, (allDays.get(date) ?? 0) + Number(count || 0));
  }

  const orderedDays = [...allDays.entries()].sort(([a], [b]) => a.localeCompare(b));
  const totalAllTime = orderedDays.reduce((sum, [, count]) => sum + count, 0);
  const activeDaysAllTime = orderedDays.filter(([, count]) => count > 0).length;

  const yearTotals = new Map();
  for (const [date, count] of orderedDays) {
    const year = date.slice(0, 4);
    yearTotals.set(year, (yearTotals.get(year) ?? 0) + count);
  }
  const activeYears = [...yearTotals.values()].filter((total) => total > 0).length;

  let longestStreak = 0;
  let longestStreakEnd = null;
  let running = 0;
  let previousDate = null;
  for (const [date, count] of orderedDays) {
    const consecutive = previousDate && toIsoDate(addDays(new Date(`${previousDate}T00:00:00Z`), 1)) === date;
    if (count > 0) {
      running = consecutive ? running + 1 : 1;
      if (running > longestStreak) {
        longestStreak = running;
        longestStreakEnd = date;
      }
    } else {
      running = 0;
    }
    previousDate = date;
  }

  let currentStreak = 0;
  let cursor = countOnDate(allDays, todayIso) > 0 ? today : addDays(today, -1);
  while (countOnDate(allDays, toIsoDate(cursor)) > 0) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  const timeline = [];
  for (let index = 0; index < 53 * 7; index += 1) {
    const date = toIsoDate(addDays(weekStart, index));
    const isFuture = date > todayIso;
    timeline.push({
      date,
      week: Math.floor(index / 7),
      weekday: index % 7,
      count: isFuture ? null : countOnDate(allDays, date),
    });
  }

  const elapsed = timeline.filter((day) => day.count !== null);
  const periodTotal = elapsed.reduce((sum, day) => sum + day.count, 0);
  const activeDays = elapsed.filter((day) => day.count > 0).length;
  const maxDay = elapsed.reduce(
    (best, day) => (day.count > (best?.count ?? -1) ? day : best),
    null,
  );
  const maxCount = Math.max(1, maxDay?.count ?? 0);

  const rollingAverage = timeline.map((day, index) => {
    if (day.count === null) return { ...day, average: null };
    let sum = 0;
    let samples = 0;
    for (let offset = 6; offset >= 0; offset -= 1) {
      const previous = timeline[index - offset];
      if (previous && previous.count !== null) {
        sum += previous.count;
        samples += 1;
      }
    }
    return { ...day, average: samples ? sum / samples : 0 };
  });

  const maxAverage = Math.max(1, ...rollingAverage.map((day) => day.average ?? 0));

  const monthMarkers = [];
  let lastMonth = null;
  for (const day of elapsed) {
    const month = day.date.slice(0, 7);
    if (month !== lastMonth) {
      monthMarkers.push({
        date: day.date,
        month,
        label: new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" })
          .format(new Date(`${day.date}T00:00:00Z`))
          .toUpperCase(),
        index: timeline.findIndex((entry) => entry.date === day.date),
      });
      lastMonth = month;
    }
  }

  const topLanguages = raw.languages
    .filter((language) => language.bytes > 0)
    .sort((a, b) => b.bytes - a.bytes);
  const totalLanguageBytes = topLanguages.reduce((sum, language) => sum + language.bytes, 0);
  const languageSegments = topLanguages.slice(0, 5).map((language) => ({
    ...language,
    share: totalLanguageBytes ? language.bytes / totalLanguageBytes : 0,
  }));
  const otherBytes = topLanguages.slice(5).reduce((sum, language) => sum + language.bytes, 0);
  if (otherBytes > 0) {
    languageSegments.push({
      name: "Other",
      bytes: otherBytes,
      share: otherBytes / totalLanguageBytes,
      other: true,
    });
  }

  return {
    login: raw.login,
    generatedAt: todayIso,
    asOfLabel: new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    })
      .format(today)
      .toUpperCase(),
    period: {
      from: toIsoDate(weekStart),
      to: todayIso,
      weekEnd: toIsoDate(weekEnd),
      total: periodTotal,
      activeDays,
      elapsedDays: elapsed.length,
      activeRate: elapsed.length ? activeDays / elapsed.length : 0,
      maxDay,
      maxCount,
      rollingAverage,
      maxAverage,
      monthMarkers,
    },
    allTime: {
      total: totalAllTime,
      activeDays: activeDaysAllTime,
      activeYears,
      firstYear: orderedDays[0]?.[0].slice(0, 4) ?? null,
      longestStreak,
      longestStreakEnd,
      currentStreak,
    },
    lastYear: {
      commits: raw.lastYear.commits,
      pullRequests: raw.lastYear.pullRequests,
      issues: raw.lastYear.issues,
      reposCreated: raw.lastYear.reposCreated,
    },
    codebase: {
      repoCount: raw.repoCount,
      stars: raw.stars,
      languageBytes: totalLanguageBytes,
      languages: languageSegments,
    },
  };
}

function countOnDate(map, date) {
  return map.get(date) ?? 0;
}

/** Fetch the public GitHub data that powers both Observatory plates. */
export async function fetchObservatoryData({ login = "Ankur02Sarkar", token, now = new Date() } = {}) {
  const authToken = resolveToken(token);
  const { today, weekStart } = buildWeekWindow(now);
  const from = `${toIsoDate(weekStart)}T00:00:00Z`;
  const to = now.toISOString();

  const first = await graphql(authToken, PROFILE_QUERY, { login, from, to, cursor: null });
  const user = first.user;
  if (!user) throw new Error(`GitHub user "${login}" was not found.`);

  const years = [...(user.contributionsCollection?.contributionYears ?? [])].sort((a, b) => a - b);
  const yearFields = years
    .map(
      (year) => `
        y${year}: contributionsCollection(
          from: "${year}-01-01T00:00:00Z"
          to: "${year}-12-31T23:59:59Z"
        ) {
          contributionCalendar {
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }`,
    )
    .join("\n");

  const history = await graphql(
    authToken,
    `query History($login: String!) { user(login: $login) { ${yearFields} } }`,
    { login },
  );

  // Use the single all-time history query as the day-level source of truth.
  // Merging it with the rolling 12-month collection double-counts contributions
  // that GitHub attributes to an adjacent UTC day in differently bounded queries.
  const allTimeDays = new Map();
  for (const year of years) {
    for (const day of parseCalendar(history.user[`y${year}`])) {
      allTimeDays.set(day.date, day.count);
    }
  }

  const languagesByBytes = new Map();
  let repoCount = user.repositories.totalCount;
  let page = user.repositories;
  let stars = 0;
  let pagesFetched = 0;

  while (page && pagesFetched < 10) {
    for (const repo of page.nodes ?? []) {
      stars += repo.stargazerCount ?? 0;
      for (const edge of repo.languages?.edges ?? []) {
        const name = edge.node?.name;
        if (!name) continue;
        languagesByBytes.set(name, (languagesByBytes.get(name) ?? 0) + (edge.size ?? 0));
      }
    }
    repoCount = page.totalCount ?? repoCount;
    pagesFetched += 1;
    if (!page.pageInfo?.hasNextPage) break;

    const next = await graphql(authToken, PROFILE_QUERY, {
      login,
      from,
      to,
      cursor: page.pageInfo.endCursor,
    });
    page = next.user.repositories;
  }

  const raw = {
    login: user.login,
    allTimeDays,
    lastYear: {
      commits: user.contributionsCollection?.totalCommitContributions ?? 0,
      pullRequests: user.contributionsCollection?.totalPullRequestContributions ?? 0,
      issues: user.contributionsCollection?.totalIssueContributions ?? 0,
      reposCreated: user.contributionsCollection?.totalRepositoryContributions ?? 0,
    },
    repoCount,
    stars,
    languages: [...languagesByBytes.entries()].map(([name, bytes]) => ({ name, bytes })),
  };

  return aggregateObservatory(raw, today);
}
