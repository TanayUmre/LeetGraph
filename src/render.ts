import type { Profile } from "./leetcode.js";
import { escapeXML, options, type Options } from "./options.js";
type Theme = Options["t"];
function label(
  x: number,
  y: number,
  value: string | number,
  size: number,
  color: string,
  weight = 600,
  anchor = "start",
  max = 800,
) {
  const chars = Array.from(String(value));
  let width = 0;
  const end = chars.findIndex((c) => {
    width += size * (/[ilI .,'1]/.test(c) ? 0.55 : /[a-z0-9-]/.test(c) ? 0.93 : 1.1);
    return width > max;
  });
  const s = end < 0 ? chars.join("") : chars.slice(0, Math.max(0, end - 1)).join("") + "…";
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${escapeXML(s)}</text>`;
}
function rect(x: number, y: number, w: number, h: number, r: number, c: string, b = "none") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${b}"/>`;
}
function frame(o: Options, h: number, title: string, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${o.width}" height="${(o.width * h) / 800}" viewBox="0 0 800 ${h}" role="img" font-family="Arial, Helvetica, sans-serif"><title>${escapeXML(title)}</title>${rect(0.5, 0.5, 799, h - 1, o.radius, o.t.bg, o.hide.has("hide_border") ? "none" : o.t.border)}${body}</svg>`;
}
export function errorCard(message: string) {
  const o = options(new URLSearchParams("username=error"));
  return frame(
    o,
    112,
    "LeetCode Activity",
    label(26, 43, "LeetCode Activity", 21, o.t.title, 700) + label(26, 79, message, 16, o.t.text),
  );
}
function icon(x: number, y: number, color: string, d: string) {
  return `<path transform="translate(${x} ${y})" d="${d}" stroke="${color}" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none"/>`;
}
function header(p: Profile, o: Options) {
  const { hide, t } = o,
    name = o.name || p.name || p.username;
  let s = "";
  if (!hide.has("hide_avatar")) {
    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((v) => Array.from(v)[0])
      .join("")
      .toUpperCase();
    s =
      `<circle cx="49" cy="40" r="27" fill="${t.panel}" stroke="${t.title}" stroke-width="2"/>` +
      (p.avatar
        ? `<defs><clipPath id="avatar"><circle cx="49" cy="40" r="24"/></clipPath></defs><image x="25" y="16" width="48" height="48" clip-path="url(#avatar)" xlink:href="${p.avatar}"/>`
        : label(49, 47, initials, 19, t.title, 700, "middle", 42));
  }
  const x = hide.has("hide_avatar") ? 24 : 90;
  s +=
    label(x, 37, name, 23, t.title, 700, "start", 520) +
    label(x, 58, "@" + p.username, 14, t.muted, 500, "start", 520);
  const rank = p.rank && !hide.has("hide_rank") ? p.rank : null;
  const y = rank ? 34 : 46;
  return (
    s +
    icon(665, y - 16, t.orange, "M13 0 3 10Q0 13 3 16L7 20Q10 23 14 19L17 16M8 6Q11 3 15 7L17 9") +
    icon(665, y - 16, t.muted, "M9 13H20") +
    label(691, y, "LeetCode", 19, t.text, 700) +
    (rank
      ? label(777, 57, "Global rank  #" + rank.toLocaleString("en-US"), 13, t.muted, 600, "end")
      : "")
  );
}
function problems(p: Profile, t: Theme) {
  const [all, ...rows] = p.problems;
  const ratio = (row: typeof all) =>
    row.available && row.solved !== null ? Math.min(1, row.solved / row.available) : 0;
  const circle = 'cx="91" cy="148" r="49" fill="none" stroke-width="8"';
  let s = `<circle ${circle} stroke="${t.heat[0]}"/>`;
  if (ratio(all))
    s += `<circle ${circle} stroke="${t.title}" stroke-dasharray="${ratio(all) * Math.PI * 98} 310" stroke-linecap="round" transform="rotate(-90 91 148)"/>`;
  s +=
    label(
      91,
      149,
      all.solved ?? "N/A",
      String(all.solved).length > 5 ? 17 : 26,
      t.text,
      700,
      "middle",
    ) + label(91, 168, "Solved", 13, t.muted, 600, "middle");
  rows.forEach((row, i) => {
    const y = 109 + i * 39,
      c = [t.easy, t.medium, t.hard][i];
    s +=
      label(170, y, row.label, 14, c, 600) +
      label(
        371,
        y,
        (row.solved ?? "N/A") + " / " + (row.available ?? "N/A"),
        13,
        t.text,
        600,
        "end",
      ) +
      rect(170, y + 8, 201, 6, 3, t.heat[0]);
    if (ratio(row)) s += rect(170, y + 8, 201 * ratio(row), 6, 3, c);
  });
  return s;
}
function stats(a: Profile["activity"], o: Options) {
  const { t, hide } = o;
  let s =
    label(432, 105, "Activity", 17, t.text, 700) +
    label(756, 104, "Last 365 days", 13, t.muted, 500, "end");
  const metrics = [
    ["Active days", a?.active, t.blue, "M2 4H16V17H2ZM5 2V6M13 2V6M2 8H16M6 12H8"],
    ["Submissions", a?.total, t.title, "M1 10H5L8 2L11 16L14 10H18"],
    [
      "Best streak",
      a?.best,
      t.orange,
      "M8 1Q16 6 16 11A7 7 0 1 1 2 11L5 6L7 10Q10 6 8 1ZM8 17Q6 14 10 11L12 16",
    ],
    ["Current streak", a?.current, t.easy, "M11 1L3 11H8L7 18L16 7H10Z"],
  ] as const;
  if (!a) return s + label(432, 161, "Calendar unavailable", 15, t.muted);
  const short = hide.has("hide_streak");
  for (const [i, [name, value, color, path]] of metrics.entries()) {
    if (short && i >= 2) break;
    const x = 432 + (i % 2) * 171,
      y = (short ? 173 : 148) + Math.floor(i / 2) * 44;
    s +=
      icon(x, y - 15, color, path) +
      label(x + 26, y, name, 12.5, t.muted, 600) +
      label(
        x + 152,
        y,
        value ?? "N/A",
        Math.min(18, Math.floor(72 / String(value).length)),
        color,
        700,
        "end",
      );
  }
  return s;
}
function heatmap(a: NonNullable<Profile["activity"]>, t: Theme) {
  let s =
    label(23, 245, "Submissions", 16, t.text, 700) +
    label(137, 245, "Last 365 days · UTC", 12, t.muted);
  s += label(610, 244, "Less", 12, t.muted) + label(747, 244, "More", 12, t.muted);
  t.heat.forEach((c, i) => {
    s += rect(645 + i * 19, 233, 14, 12, 3, c);
  });
  const offset = a.days[0].date.getUTCDay();
  const pitch = 728 / Math.ceil((offset + 365) / 7);
  for (const [i, day] of ["Mon", "Wed", "Fri"].entries())
    s += label(22, 293 + 28 * i, day, 12, t.muted);
  let last = -50;
  a.days.forEach(({ date, n }, i) => {
    const x = +(52 + Math.floor((offset + i) / 7) * pitch).toFixed(2);
    if (
      ((!i && date.getUTCDate() <= 10) || date.getUTCDate() === 1) &&
      x - last >= 41 &&
      x <= 753
    ) {
      s += label(
        x,
        264,
        date.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
        12,
        t.muted,
      );
      last = x;
    }
    s += rect(
      x,
      270 + date.getUTCDay() * 14,
      11.5,
      11.5,
      2.5,
      t.heat[n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 9 ? 3 : 4],
    );
  });
  return s;
}
export function render(p: Profile, o: Options) {
  const { t } = o;
  const grid = p.activity && !o.hide.has("hide_heatmap") ? heatmap(p.activity, t) : "";
  return frame(
    o,
    grid ? 380 : 238,
    p.username + " · LeetCode Activity",
    header(p, o) +
      [20, 408].map((x) => rect(x, 78, 372, 140, 13, t.panel, t.border)).join("") +
      problems(p, t) +
      stats(p.activity, o) +
      grid,
  );
}
