import { domains } from "./data.js";

export function isDomain(value) {
  return typeof value === "string" && Object.hasOwn(domains, value);
}

export function flattenVibes(families) {
  return families.flatMap((family) => family.groups.flatMap((group) => group.vibes.map((vibe) => ({
    ...vibe,
    family: { slug: family.slug, label: family.label, color: family.color },
    group: { slug: group.slug, label: group.label },
  }))));
}

export function getVibe(slug, families) {
  return flattenVibes(families).find((vibe) => vibe.slug === slug);
}

export function findVibes(query, families) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];

  return flattenVibes(families)
    .map((vibe) => {
      const fields = [
        vibe.label,
        vibe.meaning,
        vibe.overshoot,
        vibe.undershoot,
        vibe.family.label,
        vibe.group.label,
        ...vibe.keywords,
      ].map((value) => value.toLowerCase());
      const exact = fields.some((value) => value === needle);
      const prefix = fields.some((value) => value.startsWith(needle));
      const includes = fields.some((value) => value.includes(needle));
      return { vibe, score: exact ? 3 : prefix ? 2 : includes ? 1 : 0 };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.vibe.label.localeCompare(b.vibe.label))
    .map(({ vibe }) => vibe);
}

export function normalizeBlend(blend) {
  if (!Array.isArray(blend)) return [];
  const unique = new Map();
  for (const entry of blend) {
    if (!entry || typeof entry !== "object" || typeof entry.slug !== "string") continue;
    const slug = entry.slug.trim();
    const weight = typeof entry.weight === "number" || typeof entry.weight === "string" ? Number(entry.weight) : Number.NaN;
    if (!slug || !Number.isFinite(weight) || weight <= 0 || weight > 1_000_000) continue;
    if (!unique.has(slug) && unique.size >= 3) continue;
    unique.set(slug, (unique.get(slug) || 0) + weight);
  }
  const valid = [...unique].map(([slug, weight]) => ({ slug, weight }));
  if (!valid.length) return [];
  if (valid.length === 1) return [{ slug: valid[0].slug, weight: 100 }];
  const minimum = 5;
  const fixed = new Map();
  let pending = [...valid];
  let available = 100;
  while (pending.length > 1) {
    const pendingTotal = pending.reduce((sum, entry) => sum + entry.weight, 0);
    const belowMinimum = pending.filter((entry) => (entry.weight / pendingTotal) * available < minimum);
    if (!belowMinimum.length) break;
    for (const entry of belowMinimum) fixed.set(entry.slug, minimum);
    available -= belowMinimum.length * minimum;
    const fixedSlugs = new Set(belowMinimum.map((entry) => entry.slug));
    pending = pending.filter((entry) => !fixedSlugs.has(entry.slug));
  }
  const pendingTotal = pending.reduce((sum, entry) => sum + entry.weight, 0);
  const raw = pending.map((entry) => ({ ...entry, raw: (entry.weight / pendingTotal) * available }));
  const allocated = raw.map((entry) => ({ slug: entry.slug, weight: Math.floor(entry.raw) }));
  let remainder = available - allocated.reduce((sum, entry) => sum + entry.weight, 0);
  const order = raw
    .map((entry, index) => ({ index, fraction: entry.raw - Math.floor(entry.raw) }))
    .sort((a, b) => b.fraction - a.fraction);
  for (let index = 0; remainder > 0; index += 1, remainder -= 1) {
    allocated[order[index % order.length].index].weight += 1;
  }
  for (const entry of allocated) fixed.set(entry.slug, entry.weight);
  return valid.map((entry) => ({ slug: entry.slug, weight: fixed.get(entry.slug) }));
}

export function serializeState(state) {
  const params = new URLSearchParams();
  params.set("d", isDomain(state.domain) ? state.domain : "writing");
  params.set("v", normalizeBlend(state.blend || []).map((entry) => `${entry.slug}:${entry.weight}`).join(","));
  for (const value of [...new Set((state.avoid || []).map((item) => item.trim().toLowerCase()).filter(Boolean))]) {
    params.append("a", value);
  }
  return params.toString();
}

export function parseState(serialized) {
  const params = serialized instanceof URLSearchParams ? serialized : new URLSearchParams(String(serialized).replace(/^\?/, ""));
  const requestedDomain = params.get("d");
  const domain = isDomain(requestedDomain) ? requestedDomain : "writing";
  const blend = (params.get("v") || "")
    .split(",")
    .filter(Boolean)
    .map((entry) => {
      const [slug, rawWeight] = entry.split(":");
      return { slug, weight: Number(rawWeight) || 1 };
    });
  const avoid = params.getAll("a").map((value) => value.trim()).filter(Boolean);
  return { domain, blend: normalizeBlend(blend), avoid };
}

export function setBlendWeight(blend, slug, requestedWeight) {
  const normalized = normalizeBlend(blend);
  const targetIndex = normalized.findIndex((entry) => entry.slug === slug);
  if (targetIndex < 0) return normalized;
  if (normalized.length === 1) return [{ slug, weight: 100 }];

  const minimum = 5;
  const maximum = 100 - minimum * (normalized.length - 1);
  const parsedWeight = typeof requestedWeight === "number" || typeof requestedWeight === "string" ? Number(requestedWeight) : Number.NaN;
  const targetWeight = Math.max(minimum, Math.min(maximum, Math.round(Number.isFinite(parsedWeight) ? parsedWeight : minimum)));
  const others = normalized.filter((entry) => entry.slug !== slug);
  const remaining = 100 - targetWeight - minimum * others.length;
  const othersTotal = others.reduce((sum, entry) => sum + Math.max(1, entry.weight - minimum), 0) || others.length;
  const rawOthers = others.map((entry) => ({
    slug: entry.slug,
    raw: minimum + (Math.max(1, entry.weight - minimum) / othersTotal) * remaining,
  }));
  const allocated = rawOthers.map((entry) => ({ slug: entry.slug, weight: Math.floor(entry.raw) }));
  let remainder = 100 - targetWeight - allocated.reduce((sum, entry) => sum + entry.weight, 0);
  const order = rawOthers
    .map((entry, index) => ({ index, fraction: entry.raw - Math.floor(entry.raw) }))
    .sort((a, b) => b.fraction - a.fraction);
  for (let index = 0; remainder > 0; index += 1, remainder -= 1) {
    allocated[order[index % order.length].index].weight += 1;
  }

  const weights = new Map(allocated.map((entry) => [entry.slug, entry.weight]));
  weights.set(slug, targetWeight);
  return normalized.map((entry) => ({ slug: entry.slug, weight: weights.get(entry.slug) }));
}

function dialRule(name, value, domain) {
  const levels = value < 34 ? "low" : value > 66 ? "high" : "moderate";
  const rules = {
    writing: {
      warmth: { low: "Keep emotional distance and avoid simulated intimacy.", moderate: "Sound human without making familiarity the point.", high: "Use considerate, audience-aware language without stock empathy." },
      energy: { low: "Use a measured pace and reserve emphasis for actual decisions.", moderate: "Vary sentence pace without manufacturing urgency.", high: "Use active verbs and forward motion while keeping claims proportionate." },
      density: { low: "Keep one idea per paragraph and leave visible breathing room.", moderate: "Provide enough context to act without repeating the point.", high: "Carry substantial detail, using structure to prevent overload." },
      formality: { low: "Use ordinary spoken language and contractions where natural.", moderate: "Use professional plain language with a flexible cadence.", high: "Use defined terms, disciplined structure, and a controlled register." },
      novelty: { low: "Prefer familiar language and established forms.", moderate: "Allow a few distinctive turns while preserving immediate comprehension.", high: "Use unexpected language or structure only when it sharpens the idea." },
    },
    interface: {
      warmth: { low: "Use neutral copy and cool, restrained surfaces.", moderate: "Use approachable labels with a balanced palette.", high: "Use welcoming language, humane spacing, and warm accents without cuteness." },
      energy: { low: "Keep motion slow and sparse, with stable visual hierarchy.", moderate: "Use responsive feedback and moderate contrast.", high: "Use crisp contrast and fast feedback, limiting motion to meaningful moments." },
      density: { low: "Show fewer elements at once and preserve generous open space.", moderate: "Balance scannability with useful detail.", high: "Support dense information with alignment, grouping, and persistent labels." },
      formality: { low: "Use flexible shapes and plain conversational labels.", moderate: "Use a consistent product system without institutional stiffness.", high: "Use disciplined alignment, restrained ornament, and explicit status language." },
      novelty: { low: "Use familiar interaction patterns and conventional hierarchy.", moderate: "Add one distinctive visual motif without changing core interactions.", high: "Use an original visual grammar while keeping controls discoverable." },
    },
    code: {
      warmth: { low: "Keep APIs neutral and errors factual.", moderate: "Make names readable and errors actionable.", high: "Optimize developer-facing behavior for clarity, guidance, and recovery." },
      energy: { low: "Favor explicit sequences and conservative change.", moderate: "Keep the happy path visible and remove needless ceremony.", high: "Use direct control flow and fast feedback without compressing away safeguards." },
      density: { low: "Keep modules and interfaces small.", moderate: "Group related behavior without broad utility layers.", high: "Carry complexity through strong types, cohesive modules, and focused tests." },
      formality: { low: "Prefer local conventions and lightweight structure.", moderate: "Document public behavior and keep patterns consistent.", high: "Use explicit contracts, compatibility discipline, and auditable changes." },
      novelty: { low: "Prefer standard-library and repository-native patterns.", moderate: "Introduce a new pattern only when it reduces real complexity.", high: "Isolate experimental patterns behind clear contracts and tests." },
    },
    image: {
      warmth: { low: "Use cool light, distance, and restrained human cues.", moderate: "Use balanced light and approachable scale.", high: "Use warm light, tactile detail, and signs of human presence." },
      energy: { low: "Use still framing and level visual lines.", moderate: "Use a stable composition with one directional cue.", high: "Use dynamic angles, visible motion, and concentrated contrast." },
      density: { low: "Use few elements and broad negative space.", moderate: "Use layered depth with a clear focal path.", high: "Use abundant detail organized by scale, light, and repetition." },
      formality: { low: "Use candid framing and natural imperfection.", moderate: "Use deliberate composition without ceremony.", high: "Use symmetry, controlled posture, and polished material detail." },
      novelty: { low: "Use familiar subjects and realistic relationships.", moderate: "Introduce one unexpected element within a coherent scene.", high: "Use unfamiliar forms or impossible relationships governed by consistent visual logic." },
    },
  };
  return rules[domain][name][levels];
}

export function compileRules(state, families) {
  const domain = isDomain(state.domain) ? state.domain : "writing";
  const selected = normalizeBlend(state.blend)
    .map((entry) => ({ ...entry, vibe: getVibe(entry.slug, families) }))
    .filter((entry) => entry.vibe);
  if (!selected.length) return [];

  const dials = ["warmth", "energy", "density", "formality", "novelty"].map((name) => {
    const value = selected.reduce((sum, entry) => sum + entry.vibe.dials[name] * (entry.weight / 100), 0);
    return { name, value: Math.round(value) };
  });
  return [
    ...selected.map((entry) => `${entry.vibe.label} (${entry.weight}%): ${entry.vibe.signatures[domain]}`),
    ...dials.map(({ name, value }) => dialRule(name, value, domain)),
  ];
}

export function compileFeelFile(state, families) {
  const domain = isDomain(state.domain) ? state.domain : "writing";
  const selected = normalizeBlend(state.blend)
    .map((entry) => ({ ...entry, vibe: getVibe(entry.slug, families) }))
    .filter((entry) => entry.vibe);
  const avoid = [...new Set((state.avoid || []).map((value) => value.trim()).filter(Boolean))];
  const rules = compileRules({ ...state, domain }, families);
  const targetLines = selected.length
    ? selected.map((entry) => `- **${entry.vibe.label} (${entry.weight}%)**: ${entry.vibe.meaning}`).join("\n")
    : "- No target selected.";
  const ruleLines = rules.length ? rules.map((rule) => `- ${rule}`).join("\n") : "- Select at least one vibe.";
  const avoidLines = avoid.length ? avoid.map((item) => `- ${item}`).join("\n") : "- No exclusions selected.";
  const watchLines = selected.length
    ? selected.map((entry) => `- ${entry.vibe.label} can overshoot into **${entry.vibe.overshoot}** or fall short as **${entry.vibe.undershoot}**.`).join("\n")
    : "- No target selected.";

  return `# FEEL.md\n\n## Target feel\n\n${targetLines}\n\n## Domain\n\n${domains[domain].label}: ${domains[domain].description}.\n\n## Direction\n\n${ruleLines}\n\n## Avoid\n\n${avoidLines}\n\n## Watch for\n\n${watchLines}\n\n---\nGenerated with [Feel Wheel](https://github.com/dvelton/feel-wheel). Review these directions against the actual audience and task.\n`;
}

export function buildPreview(state, families) {
  const domain = isDomain(state.domain) ? state.domain : "writing";
  const selected = normalizeBlend(state.blend)
    .map((entry) => ({ ...entry, vibe: getVibe(entry.slug, families) }))
    .filter((entry) => entry.vibe);
  const labels = selected.map((entry) => entry.vibe.label).join(" + ") || "Unspecified";
  const primary = selected[0]?.vibe;
  const avoid = state.avoid?.length ? state.avoid.join(", ") : "generic defaults";

  if (!primary) return { eyebrow: "Preview", title: "Choose a vibe", body: "Select one or more precise terms to see how the direction changes." };
  const previews = {
    writing: {
      eyebrow: `${labels} writing`,
      title: "The recommendation comes first.",
      body: `Adopt the change, with two safeguards. The evidence supports moving now; the remaining uncertainty is narrow enough to manage. Keep the final draft ${primary.meaning.toLowerCase()}, and avoid ${avoid}.`,
    },
    interface: {
      eyebrow: `${labels} interface`,
      title: "Review complete",
      body: `Three material changes are ready. The hierarchy, spacing, and interaction language follow a ${primary.label.toLowerCase()} direction without drifting into ${primary.overshoot.toLowerCase()}.`,
    },
    code: {
      eyebrow: `${labels} code`,
      title: "saveReview(review)",
      body: `Validate the review at the boundary, persist it once, and return a typed result. Keep the flow ${primary.label.toLowerCase()}; avoid ${avoid}.`,
    },
    image: {
      eyebrow: `${labels} image direction`,
      title: "A workspace at the point of decision",
      body: `${primary.signatures.image} Keep the subject legible and avoid ${avoid}.`,
    },
  };
  return previews[domain];
}

