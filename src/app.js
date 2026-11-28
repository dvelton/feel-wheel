import { defaultState, domains, families } from "./data.js";
import { buildPreview, compileFeelFile, findVibes, flattenVibes, getVibe, isDomain, normalizeBlend, parseState, serializeState, setBlendWeight } from "./model.js";

const allVibes = flattenVibes(families);
const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.warn(`Unable to read ${key} from browser storage.`, error);
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.warn(`Unable to save ${key} to browser storage.`, error);
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.warn(`Unable to remove ${key} from browser storage.`, error);
    }
  },
};
const stored = storage.get("feel-wheel-state");
const urlState = sharedStateFromHash();
let storedState = null;
if (stored) {
  try {
    storedState = JSON.parse(stored);
  } catch (error) {
    console.warn("Ignoring invalid saved Feel Wheel state.", error);
    storage.remove("feel-wheel-state");
  }
}
let state = sanitizeState(urlState || storedState || defaultState);
let activeSlug = state.blend[0]?.slug || allVibes[0].slug;

const elements = {
  wheel: document.querySelector("#feel-wheel"),
  wheelStage: document.querySelector("#wheel-stage"),
  vibeList: document.querySelector("#vibe-list"),
  search: document.querySelector("#vibe-search"),
  searchResults: document.querySelector("#search-results"),
  blendList: document.querySelector("#blend-list"),
  detail: document.querySelector("#vibe-detail"),
  avoidList: document.querySelector("#avoid-list"),
  avoidForm: document.querySelector("#avoid-form"),
  avoidInput: document.querySelector("#avoid-input"),
  compiled: document.querySelector("#compiled-output"),
  previewEyebrow: document.querySelector("#preview-eyebrow"),
  previewTitle: document.querySelector("#preview-title"),
  previewBody: document.querySelector("#preview-body"),
  previewDials: document.querySelector("#preview-dials"),
  status: document.querySelector("#status-message"),
};

function sanitizeState(candidate) {
  const validSlugs = new Set(allVibes.map((vibe) => vibe.slug));
  const hasBlend = Array.isArray(candidate?.blend);
  const blend = normalizeBlend((hasBlend ? candidate.blend : []).filter((entry) => entry && typeof entry === "object" && validSlugs.has(entry.slug)));
  const avoid = Array.isArray(candidate?.avoid) ? candidate.avoid.filter((value) => typeof value === "string") : [];
  return {
    domain: isDomain(candidate?.domain) ? candidate.domain : "writing",
    blend: hasBlend ? blend : structuredClone(defaultState.blend),
    avoid: [...new Set(avoid.map((value) => String(value).trim().toLowerCase()).filter(Boolean))].slice(0, 8),
  };
}

function sharedStateFromHash() {
  const params = new URLSearchParams(location.hash.replace(/^#/, ""));
  return params.has("d") || params.has("v") || params.has("a") ? parseState(params) : null;
}

function polar(radius, angle) {
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
}

function arcPath(innerRadius, outerRadius, startAngle, endAngle) {
  const a = polar(outerRadius, startAngle);
  const b = polar(outerRadius, endAngle);
  const c = polar(innerRadius, endAngle);
  const d = polar(innerRadius, startAngle);
  const large = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${a.x} ${a.y} A ${outerRadius} ${outerRadius} 0 ${large} 1 ${b.x} ${b.y} L ${c.x} ${c.y} A ${innerRadius} ${innerRadius} 0 ${large} 0 ${d.x} ${d.y} Z`;
}

function svg(name, attributes = {}) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

function placeLabel(label, radius, startAngle, endAngle, className) {
  const angle = (startAngle + endAngle) / 2;
  const point = polar(radius, angle);
  const degrees = (angle * 180) / Math.PI;
  const rotation = degrees > 90 && degrees < 270 ? degrees + 180 : degrees;
  const text = svg("text", { x: point.x, y: point.y, class: `wheel-label ${className}`, transform: `rotate(${rotation} ${point.x} ${point.y})`, "aria-hidden": "true" });
  text.textContent = label;
  return text;
}

function renderWheel() {
  elements.wheel.replaceChildren();
  const start = -Math.PI / 2;
  const familyAngle = (Math.PI * 2) / families.length;

  families.forEach((family, familyIndex) => {
    const familyStart = start + familyIndex * familyAngle;
    const familyEnd = familyStart + familyAngle;
    const familyPath = svg("path", { d: arcPath(72, 185, familyStart, familyEnd), fill: family.color, class: "wheel-segment", tabindex: "0", role: "button", "aria-label": `${family.label}: ${family.description}` });
    familyPath.addEventListener("click", () => scrollFamilyIntoView(family.slug));
    familyPath.addEventListener("keydown", activateWithKeyboard(() => scrollFamilyIntoView(family.slug)));
    elements.wheel.append(familyPath, placeLabel(family.label, 130, familyStart, familyEnd, "family"));

    const groupAngle = familyAngle / family.groups.length;
    family.groups.forEach((group, groupIndex) => {
      const groupStart = familyStart + groupIndex * groupAngle;
      const groupEnd = groupStart + groupAngle;
      const groupPath = svg("path", { d: arcPath(187, 315, groupStart, groupEnd), fill: `color-mix(in srgb, ${family.color} 72%, white)`, class: "wheel-segment", tabindex: "0", role: "button", "aria-label": `${group.label}: ${group.description}` });
      groupPath.addEventListener("click", () => selectVibe(group.vibes[0].slug));
      groupPath.addEventListener("keydown", activateWithKeyboard(() => selectVibe(group.vibes[0].slug)));
      elements.wheel.append(groupPath, placeLabel(group.label, 250, groupStart, groupEnd, "group"));

      const vibeAngle = groupAngle / group.vibes.length;
      group.vibes.forEach((vibe, vibeIndex) => {
        const vibeStart = groupStart + vibeIndex * vibeAngle;
        const vibeEnd = vibeStart + vibeAngle;
        const selected = state.blend.some((entry) => entry.slug === vibe.slug);
        const vibePath = svg("path", {
          d: arcPath(317, 492, vibeStart, vibeEnd),
          fill: `color-mix(in srgb, ${family.color} ${vibeIndex ? 42 : 55}%, white)`,
          class: `wheel-segment${selected ? " is-selected" : ""}`,
          tabindex: "0",
          role: "button",
          "aria-pressed": String(selected),
          "aria-label": `${vibe.label}: ${vibe.meaning}. Add to blend.`,
          "data-vibe-slug": vibe.slug,
        });
        vibePath.addEventListener("click", () => selectVibe(vibe.slug));
        vibePath.addEventListener("keydown", activateWithKeyboard(() => selectVibe(vibe.slug, `[data-testid="wheel"] [data-vibe-slug="${vibe.slug}"]`)));
        elements.wheel.append(vibePath, placeLabel(vibe.label, 403, vibeStart, vibeEnd, "vibe"));
      });
    });
  });

  elements.wheel.append(svg("circle", { r: "70", class: "wheel-center" }));
  const feel = svg("text", { y: "-7", class: "wheel-center-label" });
  feel.textContent = "FEEL";
  const wheel = svg("text", { y: "18", class: "wheel-center-label" });
  wheel.textContent = "WHEEL";
  elements.wheel.append(feel, wheel);
}

function updateWheelSelection() {
  elements.wheel.querySelectorAll("[data-vibe-slug]").forEach((segment) => {
    const selected = state.blend.some((entry) => entry.slug === segment.dataset.vibeSlug);
    segment.classList.toggle("is-selected", selected);
    segment.setAttribute("aria-pressed", String(selected));
  });
}

function activateWithKeyboard(action) {
  return (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      action();
    }
  };
}

function renderList() {
  elements.vibeList.replaceChildren();
  for (const family of families) {
    const heading = document.createElement("h3");
    heading.className = "list-family";
    heading.id = `family-${family.slug}`;
    heading.tabIndex = -1;
    heading.textContent = `${family.label} - ${family.description}`;
    elements.vibeList.append(heading);
    for (const group of family.groups) {
      for (const vibe of group.vibes) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "list-vibe";
        button.dataset.vibeSlug = vibe.slug;
        const strong = document.createElement("strong");
        strong.textContent = vibe.label;
        const small = document.createElement("small");
        small.textContent = `${group.label}: ${vibe.meaning}`;
        button.append(strong, small);
        button.addEventListener("click", () => selectVibe(vibe.slug));
        elements.vibeList.append(button);
      }
    }
  }
}

function scrollFamilyIntoView(slug) {
  document.querySelector('[data-view="list"]').click();
  requestAnimationFrame(() => {
    const heading = document.querySelector(`#family-${slug}`);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function selectVibe(slug) {
  activeSlug = slug;
  const existing = state.blend.find((entry) => entry.slug === slug);
  if (!existing) {
    const next = [...state.blend, { slug, weight: state.blend.length ? 35 : 100 }].slice(-3);
    state.blend = normalizeBlend(next);
  }
  elements.search.value = "";
  elements.searchResults.classList.remove("has-results");
  commit();
}

function renderSearch() {
  const matches = findVibes(elements.search.value, families).slice(0, 7);
  elements.searchResults.replaceChildren();
  for (const vibe of matches) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "search-result";
    button.dataset.testid = "search-result";
    button.setAttribute("role", "option");
    const dot = document.createElement("i");
    dot.className = "search-result-dot";
    dot.style.background = vibe.family.color;
    const text = document.createElement("span");
    const strong = document.createElement("strong");
    strong.textContent = vibe.label;
    const meaning = document.createElement("small");
    meaning.textContent = vibe.meaning;
    text.append(strong, meaning);
    const path = document.createElement("small");
    path.textContent = `${vibe.family.label} / ${vibe.group.label}`;
    button.append(dot, text, path);
    button.addEventListener("click", () => selectVibe(vibe.slug));
    elements.searchResults.append(button);
  }
  elements.searchResults.classList.toggle("has-results", matches.length > 0);
}

function renderBlend() {
  elements.blendList.replaceChildren();
  if (!state.blend.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Choose an outer term from the wheel or search for a word.";
    elements.blendList.append(empty);
    return;
  }

  for (const entry of state.blend) {
    const vibe = getVibe(entry.slug, families);
    const row = document.createElement("div");
    row.className = "blend-item";
    row.dataset.testid = "blend-item";
    const dot = document.createElement("i");
    dot.className = "blend-dot";
    dot.style.background = vibe.family.color;
    const meta = document.createElement("div");
    meta.className = "blend-meta";
    const name = document.createElement("strong");
    name.textContent = vibe.label;
    const output = document.createElement("output");
    output.textContent = `${entry.weight}%`;
    meta.append(name, output);
    const slider = document.createElement("input");
    slider.type = "range";
    slider.min = "5";
    slider.max = String(100 - 5 * (state.blend.length - 1));
    slider.value = String(entry.weight);
    slider.setAttribute("aria-label", `${vibe.label} weight`);
    slider.addEventListener("input", () => {
      output.textContent = `${slider.value}%`;
    });
    slider.dataset.weightSlug = entry.slug;
    slider.addEventListener("change", () => {
      state.blend = setBlendWeight(state.blend, entry.slug, Number(slider.value));
      activeSlug = entry.slug;
      commit({ focusSelector: `[data-weight-slug="${entry.slug}"]` });
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-button";
    remove.setAttribute("aria-label", `Remove ${vibe.label}`);
    remove.textContent = "×";
    remove.addEventListener("click", () => {
      state.blend = normalizeBlend(state.blend.filter((item) => item.slug !== entry.slug));
      activeSlug = state.blend[0]?.slug || allVibes[0].slug;
      commit();
    });
    row.append(dot, meta, slider, remove);
    row.addEventListener("click", (event) => {
      if (event.target !== remove && event.target !== slider) {
        activeSlug = entry.slug;
        renderDetail();
      }
    });
    elements.blendList.append(row);
  }
}

function renderDetail() {
  const vibe = getVibe(activeSlug, families) || getVibe(state.blend[0]?.slug, families);
  elements.detail.replaceChildren();
  if (!vibe) return;
  const path = document.createElement("div");
  path.className = "detail-path";
  const dot = document.createElement("i");
  dot.style.background = vibe.family.color;
  path.append(dot, document.createTextNode(`${vibe.family.label} / ${vibe.group.label}`));
  const heading = document.createElement("h3");
  heading.textContent = vibe.label;
  const meaning = document.createElement("p");
  meaning.textContent = vibe.meaning;
  const failures = document.createElement("div");
  failures.className = "failure-pair";
  for (const [label, value] of [["Too much", vibe.overshoot], ["Too little", vibe.undershoot]]) {
    const button = document.createElement("button");
    button.type = "button";
    const span = document.createElement("span");
    span.textContent = label;
    button.append(span, document.createTextNode(value));
    button.title = `Add ${value} to the avoid list`;
    button.addEventListener("click", () => addAvoid(value));
    failures.append(button);
  }
  elements.detail.append(path, heading, meaning, failures);
}

function addAvoid(value) {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return;
  state.avoid = [...new Set([...state.avoid, normalized])].slice(0, 8);
  elements.avoidInput.value = "";
  commit();
}

function renderAvoid() {
  elements.avoidList.replaceChildren();
  for (const value of state.avoid) {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.append(document.createTextNode(value));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Remove ${value}`);
    remove.addEventListener("click", () => {
      state.avoid = state.avoid.filter((item) => item !== value);
      commit();
    });
    chip.append(remove);
    elements.avoidList.append(chip);
  }
}

function renderOutput() {
  const markdown = compileFeelFile(state, families);
  elements.compiled.textContent = markdown;
  const preview = buildPreview(state, families);
  elements.previewEyebrow.textContent = preview.eyebrow;
  elements.previewTitle.textContent = preview.title;
  elements.previewBody.textContent = preview.body;
  elements.previewDials.replaceChildren();
  const blend = state.blend.map((entry) => ({ ...entry, vibe: getVibe(entry.slug, families) })).filter((entry) => entry.vibe);
  for (const name of ["warmth", "energy", "density", "formality", "novelty"]) {
    const value = blend.length ? Math.round(blend.reduce((sum, entry) => sum + entry.vibe.dials[name] * entry.weight / 100, 0)) : 0;
    const dial = document.createElement("div");
    dial.className = "dial";
    const label = document.createElement("span");
    label.textContent = name;
    const track = document.createElement("div");
    track.className = "dial-track";
    const fill = document.createElement("i");
    fill.style.width = `${value}%`;
    track.append(fill);
    dial.append(label, track);
    elements.previewDials.append(dial);
  }
}

function renderDomains() {
  document.querySelectorAll("[data-domain]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.domain === state.domain);
    button.setAttribute("aria-pressed", String(button.dataset.domain === state.domain));
  });
}

function commit({ persist = true, focusSelector = null, preserveShare = false } = {}) {
  state = sanitizeState(state);
  if (elements.wheel.childElementCount === 0) renderWheel();
  else updateWheelSelection();
  renderBlend();
  renderDetail();
  renderAvoid();
  renderDomains();
  renderOutput();
  if (persist) {
    storage.set("feel-wheel-state", JSON.stringify(state));
    if (!preserveShare && hasShareHash()) history.replaceState(null, "", `${location.pathname}${location.search}`);
  }
  if (focusSelector) {
    requestAnimationFrame(() => document.querySelector(focusSelector)?.focus({ preventScroll: true }));
  }
}

function hasShareHash() {
  return Boolean(sharedStateFromHash());
}

function notify(message) {
  elements.status.textContent = message;
  window.setTimeout(() => {
    if (elements.status.textContent === message) elements.status.textContent = "";
  }, 2500);
}

elements.search.addEventListener("input", renderSearch);
elements.search.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    elements.search.value = "";
    renderSearch();
  }
});
elements.avoidForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addAvoid(elements.avoidInput.value);
});
document.querySelectorAll("[data-domain]").forEach((button) => button.addEventListener("click", () => {
  state.domain = button.dataset.domain;
  commit();
}));
document.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener("click", (event) => {
  if (!hasShareHash()) return;
  const target = document.querySelector(link.getAttribute("href"));
  if (!target) return;
  event.preventDefault();
  target.scrollIntoView({ behavior: "smooth", block: "start" });
  if (link.classList.contains("skip-link")) target.focus({ preventScroll: true });
}));
window.addEventListener("hashchange", () => {
  const shared = sharedStateFromHash();
  if (!shared) return;
  state = sanitizeState(shared);
  activeSlug = state.blend[0]?.slug || allVibes[0].slug;
  commit({ persist: false, preserveShare: true });
});
document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => {
  const list = button.dataset.view === "list";
  elements.wheelStage.hidden = list;
  elements.vibeList.hidden = !list;
  document.querySelectorAll("[data-view]").forEach((candidate) => candidate.classList.toggle("is-active", candidate === button));
}));
document.querySelector("#copy-button").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(elements.compiled.textContent);
    notify("FEEL.md copied.");
  } catch {
    notify("Clipboard access is unavailable. Select the FEEL.md text to copy it.");
  }
});
document.querySelector("#download-button").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([elements.compiled.textContent], { type: "text/markdown" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "FEEL.md";
  link.click();
  URL.revokeObjectURL(url);
  notify("FEEL.md downloaded.");
});
document.querySelector("#share-button").addEventListener("click", async () => {
  const url = new URL(location.href);
  url.search = "";
  url.hash = serializeState(state);
  history.replaceState(null, "", url);
  try {
    await navigator.clipboard.writeText(url.href);
    notify("Share link copied.");
  } catch {
    notify("Share link added to the address bar.");
  }
});
document.querySelector("#reset-button").addEventListener("click", () => {
  state = structuredClone(defaultState);
  activeSlug = state.blend[0].slug;
  history.replaceState(null, "", location.pathname);
  commit();
  notify("Reset to the starting blend.");
});

const themeToggle = document.querySelector("#theme-toggle");
const savedTheme = storage.get("feel-wheel-theme");
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  storage.set("feel-wheel-theme", next);
});

renderList();
commit({ persist: false });
document.documentElement.dataset.appReady = "true";

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("service-worker.js").catch((error) => console.warn("Offline support could not be enabled.", error));
}

