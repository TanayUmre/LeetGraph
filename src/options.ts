function palette(
  bg: string,
  panel: string,
  border: string,
  title: string,
  text: string,
  muted: string,
  zero: string,
  low: string,
  mid: string,
  high: string,
  light = false,
) {
  return {
    bg,
    panel,
    border,
    title,
    text,
    muted,
    heat: [zero, low, mid, high, title],
    easy: light ? "#007568" : "#00B8A3",
    medium: light ? "#946000" : "#FFC01E",
    hard: light ? "#cc2046" : "#FF375F",
    blue: light ? "#205cbb" : "#70A5FD",
    orange: light ? "#aa5300" : "#FFA116",
  };
}
export const themes = {
  radical: palette(
    "#141321",
    "#1A1829",
    "#504158",
    "#FE428E",
    "#A9FEF7",
    "#9CA3AF",
    "#302939",
    "#682947",
    "#a72e62",
    "#d43978",
  ),
  dark: palette(
    "#111316",
    "#191d21",
    "#363d45",
    "#50dfac",
    "#f2f6fb",
    "#adb6c4",
    "#2a3239",
    "#16493f",
    "#19765f",
    "#20ad88",
  ),
  github_dark: palette(
    "#0d1117",
    "#161b22",
    "#30363d",
    "#56d364",
    "#e6edf3",
    "#9da7b3",
    "#21262d",
    "#0e4429",
    "#006d32",
    "#26a641",
  ),
  light: palette(
    "#ffffff",
    "#f6f8fa",
    "#d0d7de",
    "#0969da",
    "#1f2328",
    "#536171",
    "#e1e7ef",
    "#accfff",
    "#75aff8",
    "#398bea",
    true,
  ),
  tokyo_night: palette(
    "#1a1b26",
    "#222436",
    "#414868",
    "#7aa2f7",
    "#c0caf5",
    "#a9b1d6",
    "#303449",
    "#334674",
    "#425e9a",
    "#557fcd",
  ),
  dracula: palette(
    "#282a36",
    "#303340",
    "#555975",
    "#bd93f9",
    "#f8f8f2",
    "#bfc2d8",
    "#414456",
    "#604888",
    "#805bb7",
    "#a276d8",
  ),
  nord: palette(
    "#242933",
    "#2e3440",
    "#4c566a",
    "#88c0d0",
    "#eceff4",
    "#b8c4d8",
    "#394455",
    "#395968",
    "#467b90",
    "#60a1b4",
  ),
  sunset: palette(
    "#251525",
    "#341e30",
    "#674058",
    "#ff996e",
    "#fff0dc",
    "#cfadbb",
    "#472a3d",
    "#75354f",
    "#a34b58",
    "#de6957",
  ),
  ocean: palette(
    "#061927",
    "#0b2436",
    "#24516a",
    "#2de4df",
    "#d8f5ff",
    "#9cbccc",
    "#193b50",
    "#11566a",
    "#087e88",
    "#06b3ae",
  ),
  espresso: palette(
    "#201a18",
    "#2f2521",
    "#62483a",
    "#ffc285",
    "#fff1df",
    "#cdb7a5",
    "#42332c",
    "#70452f",
    "#a46037",
    "#d98a4d",
  ),
  rose: palette(
    "#fff7fa",
    "#ffedf4",
    "#e6bfd0",
    "#ab235c",
    "#472339",
    "#795464",
    "#f2dbe6",
    "#f5adcc",
    "#e47da8",
    "#c84c82",
    true,
  ),
  mint: palette(
    "#f4fdf8",
    "#e7f7ef",
    "#b5d9c9",
    "#006d56",
    "#173c32",
    "#496b62",
    "#d4eae0",
    "#9bdcc3",
    "#5ac29e",
    "#219775",
    true,
  ),
};
export class CardError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export const flags = [
  "hide_border",
  "hide_avatar",
  "hide_rank",
  "hide_streak",
  "hide_heatmap",
] as const;
export const colors = {
  bg_color: "bg",
  title_color: "title",
  text_color: "text",
  border_color: "border",
} as const;
export function options(q: URLSearchParams) {
  const fail = (): never => {
    throw new CardError(400, "Check the username and card settings.");
  };
  const allowed = [
    "username",
    "name",
    "theme",
    "width",
    "radius",
    ...flags,
    ...Object.keys(colors),
  ];
  for (const k of q.keys()) if (!allowed.includes(k) || q.getAll(k).length !== 1) fail();
  const username = q.get("username") ?? "",
    name = q.get("name")?.trim(),
    theme = q.get("theme") ?? "radical";
  if (
    !/^[a-zA-Z0-9_-]{1,40}$/.test(username) ||
    (q.has("name") && (!name || !/^[-\p{L}\p{M}\p{N} .'’&(),_]{1,80}$/u.test(name))) ||
    !Object.hasOwn(themes, theme)
  )
    fail();
  const t = { ...themes[theme as keyof typeof themes] };
  for (const [key, prop] of Object.entries(colors)) {
    const value = q.get(key);
    if (value !== null) {
      if (!/^#?[a-fA-F0-9]{6}$/.test(value)) fail();
      t[prop] = "#" + value.slice(-6);
    }
  }
  const hide = new Set<string>();
  for (const k of flags) {
    const v = q.get(k) ?? "false";
    if (v === "true") hide.add(k);
    else if (v !== "false") fail();
  }
  function dimension(k: string, base: number, min: number, max: number) {
    const v = q.get(k) ?? String(base);
    if (!/^\d{1,4}$/.test(v) || +v < min || +v > max) fail();
    return +v;
  }
  return {
    username,
    name,
    t,
    hide,
    width: dimension("width", 800, 320, 2000),
    radius: dimension("radius", 18, 0, 32),
  };
}
export type Options = ReturnType<typeof options>;
export function escapeXML(s: string) {
  return s
    .replace(/[\p{Cc}\p{Cf}\p{Cs}\uFFFE\uFFFF]/gu, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
