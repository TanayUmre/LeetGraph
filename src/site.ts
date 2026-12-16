import { render } from "./render.js";
import { sample } from "./sample.js";
import { themes, colors, flags, options, escapeXML } from "./options.js";
const get = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s) as T;
const form = get<HTMLFormElement>("form"),
  select = get<HTMLSelectElement>("select"),
  status = get("#status"),
  card = get<HTMLImageElement>("#card"),
  copy = get<HTMLButtonElement>("#copy"),
  code = get<HTMLTextAreaElement>("textarea");
const source = get<HTMLAnchorElement>("#source");
const repo = import.meta.env.VITE_SOURCE_URL || "https://github.com/TanayUmre/LeetGraph";
if (/^https:\/\/github\.com\/[\w-]+\/[\w.-]+\/?$/.test(repo)) {
  source.href = repo;
  source.hidden = false;
}
for (const key of Object.keys(themes)) {
  const title = key
    .split("_")
    .map((word) => (word === "github" ? "GitHub" : word[0].toUpperCase() + word.slice(1)))
    .join(" ");
  select.add(new Option(title, key));
}
for (const [i, k] of flags.entries())
  get("#flags").insertAdjacentHTML(
    "beforeend",
    `<label><input type="checkbox" checked name="${k}">${["Border", "Avatar", "Rank", "Streaks", "Heatmap"][i]}</label>`,
  );
for (const [i, k] of Object.keys(colors).entries())
  get("#colors").insertAdjacentHTML(
    "beforeend",
    `<label><input type="color" name="${k}">${["Background", "Title", "Text", "Border"][i]}</label>`,
  );
const theme = () => themes[select.value as keyof typeof themes];
function resetColors() {
  for (const [key, prop] of Object.entries(colors))
    get<HTMLInputElement>("[name=" + key + "]").value = theme()[prop];
}
let kind = "Markdown",
  timer = 0,
  version = 0;
const tabs = document.querySelectorAll<HTMLButtonElement>(".tabs button");
function showCard(blob: Blob) {
  URL.revokeObjectURL(card.src);
  card.src = URL.createObjectURL(blob);
  card.hidden = false;
}
let loadedUrl = "";
function update() {
  const token = ++version;
  clearTimeout(timer);
  copy.disabled = true;
  code.value = "";
  status.textContent = "Check your settings";
  copy.textContent = "Copy " + kind;
  for (const b of tabs) b.setAttribute("aria-pressed", String(kind === b.dataset.kind));
  const empty = !get<HTMLInputElement>('[name="username"]').value.trim();
  get(".output").hidden = empty;
  card.hidden = true;
  if (!form.checkValidity()) return;
  const q = new URLSearchParams();
  for (const [k, v] of new FormData(form)) {
    const s = String(v).trim();
    if (
      k.startsWith("hide_") ||
      !s ||
      (k === "radius" && s === "18") ||
      (k === "width" && s === "800") ||
      (k === "theme" && s === "radical")
    )
      continue;
    if (Object.hasOwn(colors, k)) {
      if (s === theme()[colors[k as keyof typeof colors]].toLowerCase()) continue;
      q.set(k, s.slice(1));
    } else q.set(k, s);
  }
  for (const k of flags)
    if (!form.elements.namedItem(k) || !get<HTMLInputElement>("[name=" + k + "]").checked)
      q.set(k, "true");
  if (empty) q.set("username", sample.username);
  let o: ReturnType<typeof options>;
  try {
    o = options(q);
  } catch {
    status.textContent = "Check username or display name";
    return;
  }
  card.style.width = o.width + "px";
  if (empty) {
    loadedUrl = "";
    showCard(new Blob([render(sample, o)], { type: "image/svg+xml" }));
    status.textContent = "Fictional demo · " + o.width + " px";
    return;
  }
  const url = location.origin + "/api/card?" + q;
  const link = "https://leetcode.com/u/" + o.username + "/";
  const alt = (o.name || o.username) + "'s LeetCode Activity";
  code.value =
    kind === "Markdown"
      ? `[![${alt}](${url})](${link})`
      : kind === "HTML"
        ? `<p align="center"><a href="${link}"><img src="${escapeXML(url)}" alt="${escapeXML(alt)}" width="${o.width}" /></a></p>`
        : url;
  if (url === loadedUrl) {
    card.hidden = false;
    copy.disabled = false;
    status.textContent = "SVG · " + o.width + " px";
    return;
  }
  status.textContent = "Updating…";
  timer = window.setTimeout(async () => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      if (token !== version) return;
      if (!blob.type.startsWith("image/svg+xml")) throw Error();
      showCard(blob);
      loadedUrl = response.ok ? url : "";
      copy.disabled = !response.ok;
      status.textContent = response.ok ? "SVG · " + o.width + " px" : "Unavailable";
    } catch {
      if (token === version) {
        loadedUrl = "";
        card.hidden = true;
        status.textContent = "Connection failed";
      }
    }
  }, 350);
}
for (const b of tabs)
  b.onclick = () => {
    kind = b.dataset.kind || "Markdown";
    update();
  };
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(code.value);
    copy.textContent = "Copied!";
  } catch {
    code.select();
    copy.textContent = "Press Ctrl/Cmd + C";
  }
};
form.oninput = (e) => {
  if (e.target === select) resetColors();
  update();
};
form.onreset = () =>
  setTimeout(() => {
    resetColors();
    update();
  });
form.onsubmit = (e) => e.preventDefault();
resetColors();
update();
