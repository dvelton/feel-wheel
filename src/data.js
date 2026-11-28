const vibe = (slug, label, meaning, overshoot, undershoot, keywords, signatures) => ({
  slug,
  label,
  meaning,
  overshoot,
  undershoot,
  keywords,
  signatures,
});

const group = (slug, label, description, dials, vibes) => ({
  slug,
  label,
  description,
  dials,
  vibes: vibes.map((entry) => ({ ...entry, dials })),
});

export const domains = {
  writing: {
    label: "Writing",
    description: "Voice, cadence, structure, and rhetorical posture",
  },
  interface: {
    label: "Interface",
    description: "Layout, type, color, motion, and information density",
  },
  code: {
    label: "Code",
    description: "Abstraction, naming, control flow, errors, and tests",
  },
  image: {
    label: "Image",
    description: "Composition, light, texture, palette, and visual direction",
  },
};

export const families = [
  {
    slug: "clear",
    label: "Clear",
    description: "Easy to follow, hard to misunderstand",
    color: "#f2c14e",
    groups: [
      group("direct", "Direct", "Moves to the point without ceremony", { warmth: 45, energy: 62, density: 58, formality: 42, novelty: 28 }, [
        vibe("candid", "Candid", "Plainspoken and honest without becoming harsh", "Blunt", "Evasive", ["frank", "plain", "honest"], {
          writing: "Name the point early and use ordinary words; preserve necessary nuance without cushioning every sentence.",
          interface: "Use explicit labels and visible controls; replace clever microcopy with language that says exactly what will happen.",
          code: "Prefer obvious control flow and descriptive names; expose consequential assumptions near the code that relies on them.",
          image: "Use an unembellished composition with direct eye lines, honest materials, and little theatrical staging.",
        }),
        vibe("decisive", "Decisive", "Resolved, directional, and ready to act", "Bossy", "Tentative", ["firm", "action", "resolved"], {
          writing: "Lead with the conclusion, choose active verbs, and separate decisions from background information.",
          interface: "Give the primary action unmistakable hierarchy and reduce competing choices on each screen.",
          code: "Make invariants explicit, reject invalid states early, and avoid branches that preserve obsolete behavior without a reason.",
          image: "Use a strong focal point, clean directional lines, and a composition that reads immediately.",
        }),
      ]),
      group("structured", "Structured", "Organized so the reader can predict the shape", { warmth: 38, energy: 44, density: 72, formality: 66, novelty: 22 }, [
        vibe("ordered", "Ordered", "Neatly sequenced with visible relationships", "Rigid", "Scattered", ["organized", "hierarchy", "sequence"], {
          writing: "Group related ideas, use parallel headings, and make the progression from premise to action visible.",
          interface: "Align elements to a stable grid and use spacing consistently to show hierarchy and grouping.",
          code: "Keep modules cohesive, arrange public behavior before implementation detail, and use one predictable pattern for related operations.",
          image: "Favor balanced geometry, repeated intervals, and a legible foreground-middle-background structure.",
        }),
        vibe("methodical", "Methodical", "Careful, complete, and stepwise", "Laborious", "Haphazard", ["systematic", "complete", "stepwise"], {
          writing: "State the method, move through it in order, and show how each conclusion follows from the evidence.",
          interface: "Break complex work into visible stages with persistent progress and clear completion states.",
          code: "Use small verifiable transformations, explicit error paths, and tests organized around the same sequence as the implementation.",
          image: "Use serial views, measured repetition, or process-oriented composition rather than a single dramatic gesture.",
        }),
      ]),
      group("exact", "Exact", "Specific enough to be checked", { warmth: 28, energy: 48, density: 82, formality: 72, novelty: 18 }, [
        vibe("precise", "Precise", "Specific, bounded, and free of accidental ambiguity", "Fussy", "Vague", ["specific", "bounded", "accurate"], {
          writing: "Replace broad claims with defined terms, quantities, dates, and conditions; keep qualifications next to the claim they limit.",
          interface: "Show units, states, and consequences explicitly; use exact labels instead of generic actions such as Continue.",
          code: "Use narrow types, meaningful units, and contracts that distinguish absent, empty, invalid, and unknown values.",
          image: "Specify lens, angle, material, light source, and spatial relationship rather than relying on mood words alone.",
        }),
        vibe("forensic", "Forensic", "Evidence-led and attentive to small inconsistencies", "Suspicious", "Credulous", ["evidence", "audit", "trace"], {
          writing: "Separate facts from inference, cite the source of each material claim, and identify gaps or conflicting evidence.",
          interface: "Expose provenance, timestamps, state changes, and raw values needed to verify what the system is showing.",
          code: "Preserve traceability through structured logs, deterministic tests, and errors that retain the failed input and operation.",
          image: "Use close observation, documentary lighting, and detail that rewards inspection without glamorizing the subject.",
        }),
      ]),
    ],
  },
  {
    slug: "warm",
    label: "Warm",
    description: "Human, considerate, and emotionally available",
    color: "#ef8354",
    groups: [
      group("human", "Human", "Sounds and feels like a person is present", { warmth: 88, energy: 54, density: 42, formality: 28, novelty: 34 }, [
        vibe("conversational", "Conversational", "Natural and easy to engage with", "Chatty", "Stiff", ["natural", "spoken", "accessible"], {
          writing: "Use contractions, varied sentence lengths, and direct address while keeping the substance intact.",
          interface: "Write labels and help text in familiar language and acknowledge what the user is trying to accomplish.",
          code: "Choose names that read naturally at the call site and comments that explain intent in ordinary language.",
          image: "Use lived-in details, approachable scale, and candid body language rather than polished posing.",
        }),
        vibe("generous", "Generous", "Gives the audience context, credit, and room", "Indulgent", "Withholding", ["helpful", "giving", "context"], {
          writing: "Supply the context needed to act, represent opposing views fairly, and give credit without excessive praise.",
          interface: "Offer useful defaults, reversible actions, and explanations at the moment they become relevant.",
          code: "Design APIs with clear affordances, actionable errors, and safe extension points for likely callers.",
          image: "Use open composition, abundant but purposeful detail, and visual cues that invite exploration.",
        }),
      ]),
      group("reassuring", "Reassuring", "Reduces uncertainty without hiding difficulty", { warmth: 82, energy: 34, density: 46, formality: 44, novelty: 20 }, [
        vibe("steady", "Steady", "Dependable, composed, and consistent under pressure", "Flat", "Erratic", ["stable", "calm", "dependable"], {
          writing: "Use measured language, explain what happens next, and avoid urgency that the facts do not support.",
          interface: "Keep patterns consistent, preserve progress, and make system status visible during delays or errors.",
          code: "Favor deterministic behavior, bounded retries, and recovery paths that leave the system in a known state.",
          image: "Use level horizons, stable framing, soft directional light, and restrained contrast.",
        }),
        vibe("protective", "Protective", "Anticipates harm and helps the audience avoid it", "Paternalistic", "Careless", ["safe", "guarded", "preventive"], {
          writing: "Identify material risks plainly, explain safeguards, and preserve the reader's ability to choose.",
          interface: "Use confirmation for consequential actions, show recoverability, and prevent destructive mistakes without blocking ordinary work.",
          code: "Validate boundaries, minimize privileges, redact sensitive values, and fail closed only where the risk justifies it.",
          image: "Use enclosing shapes, sheltering composition, and visual distance from hazards without implying fear.",
        }),
      ]),
      group("intimate", "Intimate", "Close, personal, and attentive", { warmth: 94, energy: 30, density: 34, formality: 16, novelty: 38 }, [
        vibe("personal", "Personal", "Specific to a person rather than a generic audience", "Overfamiliar", "Impersonal", ["individual", "specific", "close"], {
          writing: "Address the reader's actual situation, use concrete observations, and avoid stock empathy.",
          interface: "Reflect the user's own choices and history without pretending the product knows more than it does.",
          code: "Optimize developer-facing APIs for the real calling context and keep examples close to likely use cases.",
          image: "Use close framing, eye-level perspective, and details that imply an individual history.",
        }),
        vibe("tender", "Tender", "Gentle with something vulnerable or important", "Sentimental", "Cold", ["gentle", "soft", "caring"], {
          writing: "Use simple language, avoid spectacle, and let care show through specificity rather than emotional adjectives.",
          interface: "Reduce visual pressure, avoid celebratory motion in difficult moments, and give sensitive choices room.",
          code: "Treat user data and irreversible states conservatively; make failure messages respectful and useful.",
          image: "Use soft light, tactile detail, and restrained gesture without idealizing pain or vulnerability.",
        }),
      ]),
    ],
  },
  {
    slug: "bold",
    label: "Bold",
    description: "Confident, energetic, and willing to take a position",
    color: "#e63946",
    groups: [
      group("confident", "Confident", "Carries conviction without seeking permission", { warmth: 42, energy: 76, density: 48, formality: 54, novelty: 46 }, [
        vibe("assured", "Assured", "Calm confidence grounded in substance", "Smug", "Unsure", ["premium", "confident", "credible"], {
          writing: "State conclusions without throat-clearing, support them with facts, and remove self-congratulation.",
          interface: "Use restrained hierarchy, strong typography, and few decorative claims; let product evidence carry the message.",
          code: "Use clear contracts and conventional solutions; avoid defensive complexity that signals uncertainty.",
          image: "Use controlled posture, uncluttered framing, and deliberate negative space rather than exaggerated power cues.",
        }),
        vibe("commanding", "Commanding", "High-authority and difficult to ignore", "Domineering", "Forgettable", ["authority", "strong", "leader"], {
          writing: "Use short declarative sentences, imperative verbs where action is required, and a visible order of priority.",
          interface: "Create one dominant focal point with strong scale contrast and unmistakable calls to action.",
          code: "Centralize critical policy, make ownership explicit, and prevent lower-level code from bypassing invariants.",
          image: "Use low angles, strong silhouettes, and concentrated contrast around the primary subject.",
        }),
      ]),
      group("energetic", "Energetic", "Moves quickly and creates momentum", { warmth: 58, energy: 94, density: 52, formality: 24, novelty: 54 }, [
        vibe("punchy", "Punchy", "Compact, rhythmic, and immediately legible", "Gimmicky", "Dull", ["sharp", "snappy", "rhythmic"], {
          writing: "Cut setup, use strong verbs, vary short and medium sentences, and reserve fragments for real emphasis.",
          interface: "Use crisp contrast, compact sections, and fast feedback; avoid filling every surface with motion.",
          code: "Keep the happy path visible, use small functions with strong names, and remove ceremony that adds no safety.",
          image: "Use tight crops, diagonal energy, sharp color contrast, and a clearly timed moment.",
        }),
        vibe("urgent", "Urgent", "Time-sensitive and focused on immediate action", "Alarmist", "Languid", ["immediate", "time", "critical"], {
          writing: "Put the deadline and required action first, explain the consequence accurately, and omit unrelated context.",
          interface: "Surface the time constraint, show the next action, and reserve warning colors for genuinely urgent states.",
          code: "Prioritize the critical path, bound timeouts, and make degraded behavior explicit rather than silently waiting.",
          image: "Use compressed space, directional motion, and time cues without disaster imagery unless it is factual.",
        }),
      ]),
      group("provocative", "Provocative", "Challenges assumptions and invites a reaction", { warmth: 26, energy: 86, density: 48, formality: 34, novelty: 72 }, [
        vibe("defiant", "Defiant", "Openly resists an expectation or constraint", "Hostile", "Compliant", ["rebellious", "resist", "challenge"], {
          writing: "Name the convention being rejected, explain why, and make the alternative concrete rather than relying on attitude.",
          interface: "Break one familiar pattern deliberately while preserving basic usability and accessibility.",
          code: "Reject unnecessary conventions only when the replacement is simpler, tested, and documented at the decision point.",
          image: "Use confrontational framing, unexpected scale, or visual interruption while retaining a readable subject.",
        }),
        vibe("unapologetic", "Unapologetic", "Owns a choice without defensive explanation", "Abrasive", "Apologetic", ["owning", "firm", "unsoftened"], {
          writing: "State the choice and rationale once; remove reflexive apologies and avoid belittling people who disagree.",
          interface: "Commit to a distinct visual decision and avoid hedging it with mismatched decorative styles.",
          code: "Encode the chosen tradeoff clearly, document why it exists, and remove compatibility branches that no longer serve users.",
          image: "Use saturated commitment to a palette, shape, or pose without adding ironic distance.",
        }),
      ]),
    ],
  },
  {
    slug: "calm",
    label: "Calm",
    description: "Measured, spacious, and free of unnecessary pressure",
    color: "#55a6a6",
    groups: [
      group("spacious", "Spacious", "Leaves room for attention and interpretation", { warmth: 54, energy: 20, density: 20, formality: 38, novelty: 34 }, [
        vibe("unhurried", "Unhurried", "Allows ideas and actions to unfold at a humane pace", "Sleepy", "Rushed", ["slow", "patient", "measured"], {
          writing: "Use complete transitions, few imperatives, and enough context to prevent the reader from feeling chased.",
          interface: "Use generous spacing, patient transitions, and progressive disclosure instead of simultaneous demands.",
          code: "Favor readable sequences and explicit intermediate values over compressed expressions or premature optimization.",
          image: "Use broad negative space, long sight lines, and still or gently moving subjects.",
        }),
        vibe("airy", "Airy", "Light, open, and visually or verbally breathable", "Flimsy", "Cramped", ["light", "open", "breathing room"], {
          writing: "Keep paragraphs short, limit parenthetical load, and let key lines stand without repeated explanation.",
          interface: "Reduce simultaneous elements, use light dividers, and preserve open space around the primary content.",
          code: "Keep modules small, separate unrelated responsibilities, and avoid dense configuration objects with hidden coupling.",
          image: "Use high-key light, pale fields, open sky, and minimal overlap among elements.",
        }),
      ]),
      group("restrained", "Restrained", "Uses less and makes each choice count", { warmth: 36, energy: 24, density: 32, formality: 58, novelty: 24 }, [
        vibe("quiet", "Quiet", "Present without demanding attention", "Invisible", "Noisy", ["subtle", "soft", "low-key"], {
          writing: "Prefer understatement, remove promotional emphasis, and use punctuation for clarity rather than performance.",
          interface: "Use muted surfaces, limited accents, and motion only to explain state change.",
          code: "Keep logging proportional, avoid magical abstractions, and let conventional code remain conventional.",
          image: "Use low contrast, soft edges, and small gestures that reward attention rather than demand it.",
        }),
        vibe("minimal", "Minimal", "Reduced to the elements that carry the idea", "Sterile", "Cluttered", ["spare", "essential", "clean"], {
          writing: "Remove repetition and ornamental setup while retaining evidence, caveats, and the connective logic.",
          interface: "Keep only controls needed for the current task and use typography and spacing before adding containers.",
          code: "Minimize dependencies and abstraction layers; preserve explicit error handling and tests.",
          image: "Use few objects, a limited palette, and strong relationships among the remaining forms.",
        }),
      ]),
      group("grounded", "Grounded", "Stable, practical, and connected to reality", { warmth: 48, energy: 32, density: 54, formality: 52, novelty: 18 }, [
        vibe("sober", "Sober", "Clear-eyed and proportionate to the stakes", "Bleak", "Flippant", ["serious", "realistic", "measured"], {
          writing: "Use factual language, distinguish likelihood from possibility, and avoid drama unsupported by the evidence.",
          interface: "Use restrained color and straightforward status language; do not gamify consequential decisions.",
          code: "Choose boring reliable primitives, document operational limits, and handle failure as a normal system state.",
          image: "Use documentary color, natural posture, and context that shows the subject's real environment.",
        }),
        vibe("balanced", "Balanced", "Holds competing considerations without false equivalence", "Noncommittal", "One-sided", ["fair", "proportionate", "tradeoff"], {
          writing: "Present the strongest competing considerations, weigh them explicitly, and still reach a recommendation.",
          interface: "Give related options comparable information while preserving differences in importance or risk.",
          code: "Choose tradeoffs deliberately across clarity, performance, safety, and maintenance; record the deciding constraint.",
          image: "Use visual counterweights and asymmetry with equilibrium rather than perfect mirroring.",
        }),
      ]),
    ],
  },
  {
    slug: "playful",
    label: "Playful",
    description: "Curious, witty, and willing to surprise",
    color: "#8e6ccf",
    groups: [
      group("witty", "Witty", "Finds intelligence and pleasure in the turn", { warmth: 60, energy: 72, density: 44, formality: 22, novelty: 68 }, [
        vibe("dry", "Dry", "Understated humor delivered without signaling the joke", "Snide", "Earnest", ["deadpan", "subtle humor", "wry"], {
          writing: "Keep the joke brief and matter-of-fact; aim it at the situation rather than a vulnerable person.",
          interface: "Use occasional deadpan microcopy in low-risk moments and keep errors or consent language literal.",
          code: "Allow restrained naming humor only in internal examples; keep production APIs and errors unambiguous.",
          image: "Use visual incongruity with neutral framing and no exaggerated reaction from the subject.",
        }),
        vibe("cheeky", "Cheeky", "Lightly irreverent and knowingly mischievous", "Try-hard", "Prim", ["mischief", "irreverent", "sassy"], {
          writing: "Use one playful turn or unexpected verb, then return to the point before the voice becomes a performance.",
          interface: "Add small moments of personality to optional or celebratory states without obscuring controls.",
          code: "Keep playful language to demos and developer tooling; do not sacrifice searchable, descriptive names.",
          image: "Use bright interruption, expressive pose, and a visual wink that remains readable without context.",
        }),
      ]),
      group("curious", "Curious", "Treats uncertainty as an invitation to look closer", { warmth: 64, energy: 64, density: 56, formality: 30, novelty: 72 }, [
        vibe("inquisitive", "Inquisitive", "Asks focused questions and follows evidence", "Nosy", "Assumptive", ["questions", "investigate", "learn"], {
          writing: "Frame the unknown precisely, ask questions that could change the answer, and show what evidence would resolve them.",
          interface: "Make details inspectable and invite exploration without hiding the shortest path to completion.",
          code: "Expose diagnostics and seams for experimentation; write tests that probe boundaries rather than only confirming examples.",
          image: "Use exploratory framing, partial reveals, and subjects engaged in observation rather than posing.",
        }),
        vibe("exploratory", "Exploratory", "Open to several paths before settling", "Aimless", "Premature", ["options", "discovery", "possibility"], {
          writing: "Lay out plausible paths, state what each would teach, and identify the point at which a decision becomes necessary.",
          interface: "Support comparison, reversible trials, and saved alternatives without turning every choice into configuration.",
          code: "Isolate experiments, keep interfaces replaceable, and define the evidence needed before promoting a path to production.",
          image: "Use branching sight lines, varied studies, or a sequence of related possibilities rather than one polished answer.",
        }),
      ]),
      group("whimsical", "Whimsical", "Pleasantly departs from ordinary logic", { warmth: 70, energy: 62, density: 38, formality: 12, novelty: 90 }, [
        vibe("quirky", "Quirky", "Distinctive through small, odd, coherent choices", "Random", "Generic", ["odd", "distinctive", "peculiar"], {
          writing: "Use specific unusual details and an individual cadence; avoid stacking eccentricity into every line.",
          interface: "Choose one recurring visual oddity or interaction motif and keep the rest of the system predictable.",
          code: "Permit unconventional implementation only where it simplifies the domain; explain the local rule clearly.",
          image: "Combine familiar elements in one unexpected but visually coherent relationship.",
        }),
        vibe("surreal", "Surreal", "Dreamlike but governed by an internal logic", "Nonsensical", "Literal", ["dream", "impossible", "uncanny"], {
          writing: "Introduce one impossible premise and describe it with concrete sensory consistency rather than random abstraction.",
          interface: "Use impossible visual relationships as decoration or transition while keeping controls spatially dependable.",
          code: "Keep surrealism in names, examples, or generated content; core behavior must remain deterministic and testable.",
          image: "Render an impossible scene with consistent light, scale, texture, and physical consequences.",
        }),
      ]),
    ],
  },
  {
    slug: "serious",
    label: "Serious",
    description: "Rigorous, formal, and conscious of consequence",
    color: "#4f5d75",
    groups: [
      group("rigorous", "Rigorous", "Earns confidence through disciplined reasoning", { warmth: 24, energy: 48, density: 88, formality: 78, novelty: 26 }, [
        vibe("analytical", "Analytical", "Breaks a problem into evidence, causes, and tradeoffs", "Mechanical", "Intuitive", ["reasoning", "causal", "analysis"], {
          writing: "Define the question, separate variables, test competing explanations, and connect the recommendation to the analysis.",
          interface: "Support comparison with common units, visible assumptions, and controls that expose meaningful variables.",
          code: "Separate policy from mechanism, measure before optimizing, and test the behavior at boundaries and interactions.",
          image: "Use diagrams, comparison, or layered detail that reveals structure and relation.",
        }),
        vibe("exacting", "Exacting", "Sets a high bar and checks whether it was met", "Perfectionist", "Lax", ["standards", "quality", "strict"], {
          writing: "Use explicit criteria, identify deficiencies specifically, and distinguish required corrections from preferences.",
          interface: "Apply consistent alignment, states, and accessibility behavior across every component, including edge cases.",
          code: "Enforce invariants with types and tests, remove flaky behavior, and treat error messages as part of the API.",
          image: "Use controlled craft, clean edges, deliberate material detail, and no accidental visual noise.",
        }),
      ]),
      group("formal", "Formal", "Observes established conventions and roles", { warmth: 18, energy: 34, density: 72, formality: 96, novelty: 14 }, [
        vibe("institutional", "Institutional", "Stable, official, and larger than any one person", "Bureaucratic", "Casual", ["official", "organizational", "policy"], {
          writing: "Use defined terms, consistent headings, neutral attribution, and clear statements of authority and responsibility.",
          interface: "Use durable patterns, restrained branding, complete records, and explicit status or ownership information.",
          code: "Favor documented interfaces, compatibility discipline, auditability, and predictable maintenance over novelty.",
          image: "Use architectural scale, repeated structure, formal alignment, and signs of continuity over time.",
        }),
        vibe("ceremonial", "Ceremonial", "Marks importance through deliberate form and rhythm", "Pompous", "Routine", ["ritual", "occasion", "honor"], {
          writing: "Use elevated but comprehensible language, intentional repetition, and a clear sense of occasion.",
          interface: "Create a distinct transition or confirmation for rare milestones without slowing ordinary tasks.",
          code: "Reserve ceremony for high-risk transitions such as migrations, releases, or key rotation; keep the steps inspectable.",
          image: "Use symmetry, procession, emblematic objects, and light that distinguishes the occasion.",
        }),
      ]),
      group("weighty", "Weighty", "Feels proportionate to matters with lasting consequences", { warmth: 22, energy: 38, density: 70, formality: 82, novelty: 20 }, [
        vibe("grave", "Grave", "Somber and attentive to harm or loss", "Mournful", "Glancing", ["somber", "harm", "loss"], {
          writing: "Name the harm directly, avoid euphemism and spectacle, and keep attention on affected people and necessary action.",
          interface: "Remove celebratory cues, slow consequential confirmation, and provide clear support or recovery information.",
          code: "Prioritize data integrity, explicit rollback, and post-failure evidence preservation in consequential paths.",
          image: "Use restrained color, respectful distance, and contextual detail without aestheticizing suffering.",
        }),
        vibe("consequential", "Consequential", "Makes the stakes and downstream effects visible", "Ominous", "Trivial", ["stakes", "impact", "lasting"], {
          writing: "Trace the practical consequences, identify who bears them, and state which decisions are reversible.",
          interface: "Show downstream effects before commitment and distinguish reversible settings from permanent changes.",
          code: "Model irreversible operations explicitly, require idempotency where possible, and test recovery from partial completion.",
          image: "Use scale, aftermath, or visible chains of cause and effect rather than generic dramatic lighting.",
        }),
      ]),
    ],
  },
  {
    slug: "lush",
    label: "Lush",
    description: "Sensory, expressive, and rich with atmosphere",
    color: "#2a9d8f",
    groups: [
      group("sensory", "Sensory", "Makes texture, sound, light, or material palpable", { warmth: 72, energy: 56, density: 72, formality: 24, novelty: 62 }, [
        vibe("tactile", "Tactile", "Feels material, textured, and close enough to touch", "Sticky", "Abstract", ["texture", "material", "touch"], {
          writing: "Use concrete material details and active sensory verbs; choose a few exact textures instead of cataloging every sense.",
          interface: "Use surface, depth, and responsive states to suggest material without compromising legibility.",
          code: "Make interactions feel immediate through responsive feedback and APIs whose behavior is apparent from use.",
          image: "Prioritize surface detail, grazing light, close focus, and visible material variation.",
        }),
        vibe("atmospheric", "Atmospheric", "Creates a surrounding mood rather than a single statement", "Murky", "Bare", ["mood", "ambient", "environment"], {
          writing: "Establish place through recurring sensory cues and pacing; keep the underlying action readable.",
          interface: "Use color, ambient imagery, and motion as a coherent field while preserving strong content contrast.",
          code: "Use cross-cutting presentation behavior sparingly and centralize it so the atmosphere stays coherent.",
          image: "Use depth, haze, environmental light, and palette continuity to make the air itself visible.",
        }),
      ]),
      group("expressive", "Expressive", "Lets form carry emotion and personality", { warmth: 82, energy: 62, density: 66, formality: 30, novelty: 72 }, [
        vibe("lyrical", "Lyrical", "Musical in cadence and attentive to image", "Purple", "Prosaic", ["poetic", "rhythm", "image"], {
          writing: "Use rhythm, image, and sound with restraint; make each figurative phrase advance meaning rather than decorate it.",
          interface: "Let type, spacing, and transitions create cadence while keeping task labels literal.",
          code: "Use fluent APIs only when the sequence reads naturally and failures remain traceable.",
          image: "Use flowing composition, recurring visual motifs, and light that carries emotional rhythm.",
        }),
        vibe("romantic", "Romantic", "Idealistic, intimate, and drawn to beauty", "Sentimental", "Cynical", ["beauty", "ideal", "intimate"], {
          writing: "Use sincere admiration grounded in specific details and leave room for imperfection.",
          interface: "Use elegant type, soft contrast, and selective ornament without reducing clarity or accessibility.",
          code: "Keep beauty in symmetry and naming rather than cleverness; retain mundane safeguards and tests.",
          image: "Use warm light, graceful lines, and intimate scale with enough imperfection to avoid glossiness.",
        }),
      ]),
      group("cinematic", "Cinematic", "Builds a vivid scene with controlled drama", { warmth: 52, energy: 78, density: 68, formality: 38, novelty: 70 }, [
        vibe("dramatic", "Dramatic", "Heightens contrast and focuses attention on a turning point", "Melodramatic", "Muted", ["theatrical", "contrast", "turning point"], {
          writing: "Build toward one genuine turn, vary pace, and reserve heightened language for the moment that earns it.",
          interface: "Use scale, reveal, and contrast for major state changes rather than making every section a climax.",
          code: "Make critical transitions explicit and observable; do not turn routine operations into elaborate event systems.",
          image: "Use directional light, strong foreground-background separation, and a moment with visible tension.",
        }),
        vibe("immersive", "Immersive", "Creates a coherent world that holds attention", "Overwhelming", "Detached", ["world", "absorbing", "environment"], {
          writing: "Maintain consistent detail, point of view, and rules; reveal context through action instead of explanatory blocks.",
          interface: "Create a coherent visual system and uninterrupted task flow while keeping exits and navigation available.",
          code: "Keep domain language consistent across APIs, logs, tests, and user-facing behavior.",
          image: "Use layered depth, environmental continuity, and edge-to-edge composition with a clear path for the eye.",
        }),
      ]),
    ],
  },
  {
    slug: "strange",
    label: "Strange",
    description: "Offbeat, experimental, and productively unfamiliar",
    color: "#9b5de5",
    groups: [
      group("offbeat", "Offbeat", "Sits a little outside ordinary taste or timing", { warmth: 44, energy: 58, density: 48, formality: 18, novelty: 88 }, [
        vibe("eccentric", "Eccentric", "Individual, coherent, and unconcerned with normal taste", "Affected", "Conventional", ["individual", "unusual", "distinct"], {
          writing: "Use a distinct point of view and recurring preferences; avoid collecting unrelated oddities for effect.",
          interface: "Build one recognizable visual grammar from unusual type, color, or shape while keeping interactions learnable.",
          code: "Allow domain-specific patterns when they fit the problem better than convention; document the local grammar.",
          image: "Use unusual styling or objects united by a consistent personality and visual logic.",
        }),
        vibe("awkward", "Awkward", "Intentionally unpolished in a way that feels honest", "Broken", "Slick", ["raw", "unpolished", "honest"], {
          writing: "Keep slight asymmetry or hesitation where it reveals a real person; remove errors that merely obstruct meaning.",
          interface: "Use blunt edges, unexpected spacing, or anti-polish deliberately while preserving accessibility and feedback.",
          code: "Prefer a plain local solution over a polished framework abstraction when the latter hides the real behavior.",
          image: "Use imperfect framing, direct flash, or unposed gesture while retaining intentional subject placement.",
        }),
      ]),
      group("experimental", "Experimental", "Tests a form rather than assuming it", { warmth: 34, energy: 70, density: 60, formality: 20, novelty: 96 }, [
        vibe("raw", "Raw", "Immediate, exposed, and minimally processed", "Sloppy", "Overproduced", ["immediate", "unfinished", "exposed"], {
          writing: "Preserve direct observations and friction while editing enough that the reader can follow the thought.",
          interface: "Expose structure, state, and system texture; remove cosmetic layers without removing essential guidance.",
          code: "Keep prototypes small and inspectable, label instability clearly, and avoid hardening accidental interfaces.",
          image: "Use available light, visible grain, rough materials, and evidence of the making process.",
        }),
        vibe("fragmented", "Fragmented", "Builds meaning through discontinuity and juxtaposition", "Incoherent", "Linear", ["collage", "pieces", "nonlinear"], {
          writing: "Use fragments with a clear pattern of recurrence or contrast; give the reader enough anchors to assemble the meaning.",
          interface: "Use modular panels or interrupted rhythm while maintaining stable navigation and reading order.",
          code: "Use event or pipeline composition only when the pieces have explicit contracts and observable ordering.",
          image: "Use collage, cropping, reflection, or discontinuous perspective tied together by palette or motif.",
        }),
      ]),
      group("uncanny", "Uncanny", "Familiar enough to recognize, altered enough to unsettle", { warmth: 16, energy: 46, density: 58, formality: 30, novelty: 94 }, [
        vibe("alien", "Alien", "Operates by a coherent logic that is not ours", "Unreadable", "Familiar", ["otherworldly", "foreign", "nonhuman"], {
          writing: "Change one underlying assumption about perception, time, or value and follow its consequences consistently.",
          interface: "Use unfamiliar visual language around familiar tasks, but preserve discoverable controls and accessible labels.",
          code: "Model genuinely unusual domains in their own vocabulary rather than forcing them into familiar but misleading abstractions.",
          image: "Use nonhuman scale, unfamiliar material behavior, and consistent environmental rules.",
        }),
        vibe("haunting", "Haunting", "Lingers through absence, memory, or unresolved detail", "Ghoulish", "Disposable", ["memory", "lingering", "absence"], {
          writing: "Use recurring concrete details, restraint, and unresolved implication rather than explaining the emotional meaning.",
          interface: "Use subtle persistence, traces of prior state, and slow transitions without obstructing completion.",
          code: "Preserve meaningful history and provenance where it aids understanding; avoid invisible state that surprises users.",
          image: "Use empty space, traces of presence, muted light, and one unresolved focal detail.",
        }),
      ]),
    ],
  },
];

export const defaultState = {
  domain: "writing",
  blend: [{ slug: "assured", weight: 60 }, { slug: "conversational", weight: 40 }],
  avoid: ["smug", "salesy"],
};

